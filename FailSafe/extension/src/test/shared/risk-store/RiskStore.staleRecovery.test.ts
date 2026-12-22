// #528 B224 FX972: two processes recovering one crashed risk-store lock at once never lose an
// acknowledged update. Each round stages the race with staleRecoveryGates (riskStoreChild
// `gated-mutate`) and reads risks.json from disk. Assertions per round, in order:
// 1. every acknowledged id is on disk; 2. at least one child acknowledged; 3. the race was
// staged (both reached the removal gate and were released by signal); 4. empty-fresh: B removed
// A's fresh directory and A's first claim step ran after B's replacement existed; empty-held and
// marked: B's removal met a held directory and rmdir refused it.

import { strict as assert } from 'assert';
import { spawn } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

const CHILD = path.join(__dirname, 'riskStoreChild.js');
const ROUNDS = 5;
const STALE_MARKER = 'owner-4242-00112233445566aa';

type Cell = 'empty-fresh' | 'empty-held' | 'marked';
interface GatedResult {
  tag: string; ok: boolean; code?: string; reachedRemoval: boolean; g1Signal: boolean | null;
  freshRemoved: boolean; removalRefused: boolean; readyWaited: boolean; gateTimeouts: string[];
}

function runChild(ws: string, role: 'A' | 'B', cell: Cell): { ready: Promise<void>; done: Promise<GatedResult> } {
  const proc = spawn(process.execPath, [CHILD, 'gated-mutate', ws, role, '0', '5000', cell], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  let err = '';
  let markReady: () => void = () => undefined;
  const ready = new Promise<void>((resolve) => { markReady = resolve; });
  proc.stdout!.on('data', (d) => { out += String(d); if (out.includes('ready\n')) markReady(); });
  proc.stderr!.on('data', (d) => { err += String(d); });
  const done = new Promise<GatedResult>((resolve, reject) => proc.on('exit', (code) => {
    markReady();
    const line = out.split('\n').find((l) => l.startsWith('{'));
    if (line) resolve(JSON.parse(line) as GatedResult);
    else reject(new Error(`child ${role} exited ${code} with no result: ${err.slice(0, 400)}`));
  }));
  return { ready, done };
}

/** A crashed holder's lock, 60 s old: empty (pre-fix crash) or with one stale marker. */
function makeFixture(ws: string, cell: Cell): string {
  const risks = path.join(ws, '.failsafe', 'risks', 'risks.json');
  fs.mkdirSync(path.dirname(risks), { recursive: true });
  fs.writeFileSync(risks, JSON.stringify({ risks: [] }));
  const lockDir = `${risks}.lock`;
  fs.mkdirSync(lockDir);
  const old = new Date(Date.now() - 60000);
  if (cell === 'marked') {
    const marker = path.join(lockDir, STALE_MARKER);
    fs.writeFileSync(marker, '');
    fs.utimesSync(marker, old, old);
  }
  fs.utimesSync(lockDir, old, old);
  return risks;
}

function checkRound(cell: Cell, k: number, results: GatedResult[], onDisk: string[]): void {
  const at = `${cell} round ${k}: ${JSON.stringify(results)} on disk ${JSON.stringify(onDisk)}`;
  for (const r of results) {
    if (r.ok) assert.ok(onDisk.includes(r.tag), `assertion 1 (acknowledged ${r.tag} is on disk) failed; ${at}`);
  }
  assert.ok(results.some((r) => r.ok), `assertion 2 (at least one child acknowledged) failed; ${at}`);
  assert.ok(results.every((r) => r.reachedRemoval && r.g1Signal === true), `assertion 3 (race staged) failed; ${at}`);
  const [a, b] = results;
  if (cell === 'empty-fresh') {
    assert.ok(b.freshRemoved && a.readyWaited, `assertion 4 (B removed A's fresh directory; A waited) failed; ${at}`);
  } else {
    assert.ok(b.removalRefused, `assertion 4 (B's removal refused by a held directory) failed; ${at}`);
  }
}

async function round(cell: Cell, k: number): Promise<void> {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'b224-stale-'));
  try {
    const risks = makeFixture(ws, cell);
    const children = [runChild(ws, 'A', cell), runChild(ws, 'B', cell)];
    await Promise.all(children.map((c) => c.ready));
    fs.writeFileSync(path.join(ws, 'go'), '');
    const results = await Promise.all(children.map((c) => c.done));
    const onDisk = (JSON.parse(fs.readFileSync(risks, 'utf8')).risks as Array<{ id: string }>).map((r) => r.id);
    checkRound(cell, k, results, onDisk);
  } finally {
    try { fs.rmSync(ws, { recursive: true, force: true }); } catch { /* best effort */ }
  }
}

suite('B224 stale-lock recovery across processes (#528 FX972)', function () {
  this.timeout(60000);
  for (const cell of ['empty-fresh', 'empty-held', 'marked'] as const) {
    test(`B224 simultaneous stale-lock recovery never loses an acknowledged update (${cell})`, async () => {
      for (let k = 0; k < ROUNDS; k++) await round(cell, k);
    });
  }
});
