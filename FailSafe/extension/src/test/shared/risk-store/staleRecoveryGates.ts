/**
 * B224 forced-interleaving gates for riskStoreChild's `gated-mutate` mode (#528; not a suite).
 *
 * Two children recover the same stale risk-store lock. Each gate patches one `fs` function on
 * the module object every importer resolves through, fires once, and waits by polling
 * `<ws>/<name>.sig`. A wait that reaches `timeoutMs` is recorded in `gateTimeouts` and then
 * proceeds. Every wait happens inside the patched call, so any check the code makes before
 * that call has already passed when the real operation runs. "In the lock" means the lock
 * path itself or a path under it.
 *
 * G0 queue off; G1 removal (A waits for B, B waits for A's progress); G2 creation; G3 ready
 * (empty-fresh, A); G4 rename into risks.json; G5 B's marker create (empty-fresh); G6 A's
 * listing (empty-fresh). freshRemoved / removalRefused record B's first rmdir of the lock
 * path at or after its G1 gate, one call only.
 */

import * as path from 'path';

type FsFn = (...args: any[]) => any;
type Patchable = Record<string, FsFn>;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const realFs = require('fs') as Patchable;

export type GateRole = 'A' | 'B';
export type GateCell = 'empty-fresh' | 'empty-held' | 'marked';

export interface GateState {
  reachedRemoval: boolean;
  g1Signal: boolean | null;
  freshRemoved: boolean;
  removalRefused: boolean;
  readyWaited: boolean;
  gateTimeouts: string[];
}

const RAW_NAMES = ['writeFileSync', 'existsSync', 'mkdirSync', 'rmdirSync', 'unlinkSync',
  'lstatSync', 'openSync', 'readdirSync', 'renameSync'];

function sleepSync(ms: number): void { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

class Gates {
  readonly state: GateState = {
    reachedRemoval: false, g1Signal: null, freshRemoved: false, removalRefused: false, readyWaited: false, gateTimeouts: [],
  };
  private readonly raw: Patchable = {};
  private readonly seen = new Set<string>();
  private readonly risks: string;
  private readonly lockDir: string;
  private readonly queueDir: string;
  private readonly other: GateRole;

  constructor(private readonly ws: string, private readonly role: GateRole, private readonly cell: GateCell,
    private readonly timeoutMs: number) {
    this.risks = path.resolve(ws, '.failsafe', 'risks', 'risks.json');
    this.lockDir = `${this.risks}.lock`;
    this.queueDir = `${this.risks}.queue`;
    this.other = role === 'A' ? 'B' : 'A';
    for (const name of RAW_NAMES) this.raw[name] = realFs[name];
  }

  private signal(name: string): void { this.raw.writeFileSync(path.join(this.ws, `${name}.sig`), ''); }

  private waitFor(name: string): boolean {
    const deadline = Date.now() + this.timeoutMs;
    while (!this.raw.existsSync(path.join(this.ws, `${name}.sig`))) {
      if (Date.now() > deadline) { this.state.gateTimeouts.push(name); return false; }
      sleepSync(1);
    }
    return true;
  }

  /** Fires the named gate once; false when it already fired. */
  private once(name: string): boolean {
    if (this.seen.has(name)) return false;
    this.seen.add(name);
    return true;
  }

  isLock(p: unknown): boolean { return path.resolve(String(p)) === this.lockDir; }
  inLock(p: unknown): boolean { return path.resolve(String(p)).startsWith(this.lockDir + path.sep); }

  /** G1: A waits for B to reach its removal; B waits for A's progress. */
  g1(): void {
    if (!this.once('g1')) return;
    this.state.reachedRemoval = true;
    if (this.role === 'A') { this.state.g1Signal = this.waitFor('B-at-remove'); return; }
    this.signal('B-at-remove');
    this.state.g1Signal = this.waitFor(this.cell === 'empty-fresh' ? 'A-ready' : 'A-at-rename');
  }

  /** G3: A's first lstat or open in the lock after A-mk (empty-fresh). */
  ready(p: unknown): void {
    if (this.role !== 'A' || this.cell !== 'empty-fresh' || !this.seen.has('mk')) return;
    if (!(this.isLock(p) || this.inLock(p)) || !this.once('ready')) return;
    this.signal('A-ready');
    this.state.readyWaited = this.waitFor('B-mk');
  }

  /** G5: B's first marker create in the lock waits for A's listing (empty-fresh). */
  markerCreate(p: unknown, flags: unknown): void {
    if (this.role !== 'B' || this.cell !== 'empty-fresh' || flags !== 'wx' || !this.inLock(p)) return;
    if (this.once('g5')) this.waitFor('A-listed');
  }

  /** G6: A's first listing of the lock path after G3 (empty-fresh). */
  listed(p: unknown): void {
    if (this.role !== 'A' || this.cell !== 'empty-fresh' || !this.seen.has('ready') || !this.isLock(p)) return;
    if (this.once('listed')) this.signal('A-listed');
  }

  /** G2: the first successful mkdir of the lock path. */
  created(p: unknown): void {
    if (this.isLock(p) && this.once('mk')) this.signal(`${this.role}-mk`);
  }

  /** G4: the first rename into risks.json meets the other child's. */
  renaming(to: unknown): void {
    if (path.resolve(String(to)) !== this.risks || !this.once('rename')) return;
    this.signal(`${this.role}-at-rename`);
    this.waitFor(`${this.other}-at-rename`);
  }

  /** The lock-path rmdir: G1, then B's flagged first call at or after it (V9). */
  rmdir(self: unknown, args: unknown[]): unknown {
    if (!this.isLock(args[0])) return this.raw.rmdirSync.apply(self, args);
    this.g1();
    if (this.role !== 'B' || !this.once('flagged')) return this.raw.rmdirSync.apply(self, args);
    try {
      const out = this.raw.rmdirSync.apply(self, args);
      this.state.freshRemoved = true;
      return out;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOTEMPTY') this.state.removalRefused = true;
      throw error;
    }
  }

  install(): void {
    const g = this.raw;
    const queueRefused = (): never => { throw Object.assign(new Error('EACCES (G0)'), { code: 'EACCES' }); };
    realFs.lstatSync = (p: unknown, ...r: unknown[]) => {
      if (path.resolve(String(p)) === this.queueDir) queueRefused();
      this.ready(p);
      return g.lstatSync(p, ...r);
    };
    realFs.openSync = (p: unknown, flags: unknown, ...r: unknown[]) => {
      this.ready(p);
      this.markerCreate(p, flags);
      return g.openSync(p, flags, ...r);
    };
    realFs.readdirSync = (p: unknown, ...r: unknown[]) => { const out = g.readdirSync(p, ...r); this.listed(p); return out; };
    realFs.unlinkSync = (p: unknown, ...r: unknown[]) => { if (this.inLock(p)) this.g1(); return g.unlinkSync(p, ...r); };
    realFs.rmdirSync = (...args: unknown[]) => this.rmdir(undefined, args);
    realFs.mkdirSync = (p: unknown, ...r: unknown[]) => { const out = g.mkdirSync(p, ...r); this.created(p); return out; };
    realFs.renameSync = (from: unknown, to: unknown, ...r: unknown[]) => { this.renaming(to); return g.renameSync(from, to, ...r); };
  }
}

/** Installs the gates on the shared `fs` module object; returns the live state. */
export function installGates(ws: string, role: GateRole, cell: GateCell, timeoutMs: number): GateState {
  const gates = new Gates(ws, role, cell, timeoutMs);
  gates.install();
  return gates.state;
}
