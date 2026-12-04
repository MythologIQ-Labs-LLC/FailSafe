/** #710/#736: failure-atomic replacement of an already-validated optional Voice Pack.
 * Call only after extraction to private staging and full content/provenance checks.
 * It removes, promotes or restores only directories whose identity it holds (LD5-LD8);
 * after its commit every step is best-effort (LD14); after a failure the primary error
 * is never replaced (LD15). */
import * as fs from 'fs';
import * as path from 'path';
import { randomBytes } from 'crypto';
import { assertRemovableVoicePack } from './uninstall-boundary';
import { copyPayload, verifyPrepared } from './prepared-pack';
import {
  createOwnedChildDir, DirIdentity, holdsIdentity, identifyRealDir, IdentityState, OwnedDirOps, removeOwnedDir,
} from './owned-dir';

export type VoiceSwapOps = Pick<typeof fs, 'existsSync' | 'lstatSync' | 'readFileSync' | 'readdirSync' |
  'mkdirSync' | 'copyFileSync' | 'renameSync' | 'rmSync' | 'rmdirSync'>;
export interface VoiceSwapResult { staleBackup?: string; cleanupWarnings: string[] }
export interface VoiceSwapRequest { staging: DirIdentity; storageRoot: DirIdentity; stagingTarball: string }
export type VoiceRecovery = { state: 'untouched' } | { state: 'restored'; path: string } |
  { state: 'retained'; path: string } | { state: 'unverified' | 'indeterminate'; movedTo: string };

/** The primary error is errors[0]; secondaries follow in occurrence order (LD15). */
export class VoiceSwapError extends AggregateError {
  constructor(errors: Error[], message: string, readonly recovery: VoiceRecovery) {
    super(errors, message); this.name = 'VoiceSwapError';
  }
}

const TOKEN = /^[a-zA-Z0-9_-]{1,64}$/;
const LEFTOVER = /^voice-pack\.old-[A-Za-z0-9_-]{1,64}$/;
const UNACQUIRED = ' path left untouched (not acquired by this transaction): ';
const PREVIOUS_REFUSAL = 'voice pack destination no longer holds the previous voice pack identity';

interface SwapTx { io: VoiceSwapOps; req: VoiceSwapRequest; final: string; backup: string; prepared: string;
  previous?: DirIdentity; moved: boolean; postMove?: IdentityState; promoted: boolean }

/** Always a primitive string, whatever was thrown (N18). */
export function describeError(e: unknown): string {
  try {
    const m: unknown = e instanceof Error ? e.message : e;
    return typeof m === 'string' ? m : String(m);
  } catch { return 'unknown error'; }
}

/** Normalize without letting a hostile prototype trap throw (N21). */
function asError(e: unknown): Error {
  try { if (e instanceof Error) return e; } catch { /* fall through to a plain Error */ }
  return new Error(describeError(e));
}

/** LD14: a post-commit step's failure is one warning; the commit stands. */
export function afterCommit(warnings: string[], label: string, step: () => void): void {
  try { step(); } catch (e) { warnings.push(label + ': ' + describeError(e)); }
}

/** LD15: a failure-path step's exception is a secondary error; this cannot throw. */
function duringFailure<T>(secondaries: Error[], step: () => T): T | undefined {
  try { return step(); } catch (e) { secondaries.push(asError(e)); return undefined; }
}

function entryExists(file: string, io: VoiceSwapOps): boolean {
  try { io.lstatSync(file); return true; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
}

function requireHeld(id: DirIdentity, what: string, io: VoiceSwapOps): void {
  const state = holdsIdentity(id, id.path, io);
  if (state !== 'match') throw new Error('voice pack ' + what + ' directory changed during installation');
}

function checkSwapPaths(req: VoiceSwapRequest): string {
  if (!path.isAbsolute(req.staging.path) || !path.isAbsolute(req.storageRoot.path)) {
    throw new Error('voice pack installation requires absolute paths');
  }
  const staging = path.resolve(req.staging.path);
  const final = path.join(path.resolve(req.storageRoot.path), 'voice-pack');
  if (staging === final || staging.startsWith(final + path.sep) || final.startsWith(staging + path.sep)) {
    throw new Error('staging and destination must be disjoint');
  }
  if (path.resolve(req.stagingTarball) !== path.join(staging, path.basename(req.stagingTarball))) {
    throw new Error('voice pack tarball must be directly within staging');
  }
  return final;
}

function identifyPrevious(final: string, io: VoiceSwapOps): DirIdentity {
  const stat = io.lstatSync(final);
  if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error('voice pack destination must be a real directory');
  return identifyRealDir(final, io);
}

/** LD7/LD9 order: identify, validate, then recheck immediately before the move (G1). */
function displacePrevious(tx: SwapTx, prepared: DirIdentity): void {
  const { io, final } = tx;
  if (!entryExists(final, io)) return;
  const previous = identifyPrevious(final, io);
  assertRemovableVoicePack(final, io);
  requireHeld(tx.req.storageRoot, 'storage root', io);
  if (holdsIdentity(previous, final, io) !== 'match') throw new Error(PREVIOUS_REFUSAL);
  requireHeld(prepared, 'prepared', io);
  io.renameSync(final, tx.backup);
  tx.previous = previous;
  tx.moved = true;
  tx.postMove = holdsIdentity(previous, tx.backup, io); // W1: a throw is the primary
  if (tx.postMove !== 'match') throw new Error(PREVIOUS_REFUSAL);
}

function promote(tx: SwapTx, prepared: DirIdentity): VoiceSwapResult {
  const { io, req } = tx;
  const seen = new Set<string>();
  copyPayload(req.staging.path, tx.prepared, path.resolve(req.stagingTarball), io, seen);
  requireHeld(prepared, 'prepared', io);
  verifyPrepared(tx.prepared, seen, io, req.stagingTarball);
  displacePrevious(tx, prepared);
  requireHeld(req.storageRoot, 'storage root', io); // W2
  requireHeld(prepared, 'prepared', io);
  io.renameSync(tx.prepared, tx.final); // W3, the commit point
  tx.promoted = true;
  return finishCommitted(tx);
}

function listLeftoverBackups(tx: SwapTx, warnings: string[]): void {
  const own = path.basename(tx.backup);
  const earlier = 'previous voice pack backup from an earlier install left untouched: ';
  for (const name of tx.io.readdirSync(tx.req.storageRoot.path)) {
    if (LEFTOVER.test(name) && name !== own) warnings.push(earlier + path.join(tx.req.storageRoot.path, name));
  }
}

/** LD14 S1-S3: everything after rename(prepared, final) is best-effort. */
function finishCommitted(tx: SwapTx): VoiceSwapResult {
  const warnings: string[] = [];
  let staleBackup: string | undefined;
  const previous = tx.previous;
  if (previous) {
    const moved = { ...previous, path: tx.backup };
    afterCommit(warnings, 'previous voice pack backup cleanup failed', () => {
      const removal = removeOwnedDir(moved, tx.io);
      if (removal === 'foreign') warnings.push('previous voice pack backup' + UNACQUIRED + tx.backup);
    });
    afterCommit(warnings, 'previous voice pack backup verification failed', () => {
      if (holdsIdentity(previous, tx.backup, tx.io) === 'match') staleBackup = tx.backup;
    });
  }
  afterCommit(warnings, 'voice pack storage listing failed for ' + tx.req.storageRoot.path,
    () => listLeftoverBackups(tx, warnings));
  return { staleBackup, cleanupWarnings: warnings };
}

/** LD15 W1 and R1-R4: decide rollback and classify recovery; never rolls back on doubt. */
function recoverPrevious(tx: SwapTx, secondaries: Error[]): VoiceRecovery {
  const { backup: movedTo, previous } = tx;
  if (!tx.moved || !previous) return { state: 'untouched' };
  if (tx.postMove === undefined) return { state: 'indeterminate', movedTo };
  if (tx.postMove !== 'match') return { state: 'unverified', movedTo };
  const r1 = duringFailure(secondaries, () => holdsIdentity(previous, movedTo, tx.io));
  if (r1 === undefined) return { state: 'indeterminate', movedTo };
  if (r1 !== 'match') return { state: 'unverified', movedTo };
  const finalAbsent = duringFailure(secondaries, () => !entryExists(tx.final, tx.io));
  if (finalAbsent !== true) return { state: 'retained', path: movedTo };
  const restored = duringFailure(secondaries, () => { tx.io.renameSync(movedTo, tx.final); return true; });
  if (restored) return { state: 'restored', path: tx.final };
  const r4 = duringFailure(secondaries, () => holdsIdentity(previous, movedTo, tx.io));
  if (r4 === undefined) return { state: 'indeterminate', movedTo };
  return r4 === 'match' ? { state: 'retained', path: movedTo } : { state: 'unverified', movedTo };
}

/** LD8: one fixed phrase per state; the consumers show the message verbatim. */
function recoveryPhrase(r: VoiceRecovery): string {
  if (r.state === 'untouched') return 'no previous voice pack was moved';
  if (r.state === 'restored') return 'previous voice pack restored at ' + r.path;
  if (r.state === 'retained') return 'previous voice pack retained at ' + r.path + '; restore failed';
  const nothing = '; nothing was restored or deleted';
  const moved = 'the directory moved to ' + r.movedTo;
  if (r.state === 'unverified') return moved + ' no longer has the previous voice pack identity' + nothing;
  return 'whether ' + r.movedTo + ' still holds the previous voice pack could not be checked' + nothing;
}

/** LD15 C1 and C2: guarded prepared cleanup, then one composition. */
function failSwap(tx: SwapTx, prepared: DirIdentity, primary: unknown): unknown {
  const secondaries: Error[] = [];
  const recovery = recoverPrevious(tx, secondaries);
  const cleanup = tx.promoted ? undefined : duringFailure(secondaries, () => removeOwnedDir(prepared, tx.io));
  if (cleanup === 'foreign') secondaries.push(new Error('prepared voice pack' + UNACQUIRED + prepared.path));
  const bare = recovery.state === 'untouched' || recovery.state === 'restored';
  if (bare && secondaries.length === 0) return primary;
  return new VoiceSwapError([asError(primary), ...secondaries],
    'Voice pack installation failed: ' + describeError(primary) + '; ' + recoveryPhrase(recovery), recovery);
}

/** Recoverably install a validated staging directory, acting only on held identities. */
export function atomicSwapVoicePack(
  req: VoiceSwapRequest, options: { ops?: VoiceSwapOps; token?: string } = {},
): VoiceSwapResult {
  const io: VoiceSwapOps = options.ops ?? fs;
  const final = checkSwapPaths(req);
  const token = options.token ?? randomBytes(12).toString('hex');
  if (!TOKEN.test(token)) throw new Error('invalid transaction token');
  const tx: SwapTx = { io, req, final, backup: final + '.old-' + token,
    prepared: final + '.new-' + token, moved: false, promoted: false };
  requireHeld(req.staging, 'staging', io);
  requireHeld(req.storageRoot, 'storage root', io);
  const collision = entryExists(tx.backup, io) || entryExists(tx.prepared, io);
  if (collision) throw new Error('voice pack transaction path collision; refusing overwrite');
  const prepared = createOwnedChildDir(tx.prepared, io);
  try { return promote(tx, prepared); }
  catch (error) { throw failSwap(tx, prepared, error); }
}

/** LD15 IF2: keep both installer and staging-cleanup errors; delete only held staging. */
export function preserveVoiceInstallFailure(
  staging: DirIdentity, original: unknown, io: Omit<OwnedDirOps, 'mkdtempSync'> = fs,
): Error {
  const primary = asError(original);
  const secondaries: Error[] = [];
  if (duringFailure(secondaries, () => removeOwnedDir(staging, io)) === 'foreign') {
    secondaries.push(new Error('voice pack staging' + UNACQUIRED + staging.path));
  }
  if (secondaries.length === 0) return primary;
  return new AggregateError([primary, ...secondaries],
    'Voice pack install and cleanup failed: ' + describeError(primary));
}

/** Diagnostic channels may be disposed while an upgrade completes. Never misreport success. */
export function reportVoiceCleanupWarning(
  output: { appendLine(message: string): void } | undefined, warning: string,
): void {
  try { output?.appendLine('[voice-pack] install cleanup warning: ' + warning); }
  catch { /* a disposed output channel cannot undo a committed installation */ }
}
