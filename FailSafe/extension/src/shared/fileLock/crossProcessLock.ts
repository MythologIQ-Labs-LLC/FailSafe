/**
 * crossProcessLock - an exclusive lock on one file, shared by every FailSafe
 * process (v6.0.8 LD-3). Moved without behavior change from the #517 risk
 * register lock so the replay-nonce store can use it too; each store passes
 * its own typed errors.
 *
 * The lock is proper-lockfile's mkdir lock at `<file>.lock`. The caller, not
 * the library, decides what counts as contention, and the library never
 * removes anything (#528 B224): its stale removal is refused and replaced by
 * a verified reap (staleLockReap.ts), and its state is cleared as soon as
 * `lockSync` returns.
 *
 * Marker protocol (lockOwnership.ts): a holder owns the lock only when its own
 * marker, `owner-<pid>-<16 hex>`, was the only entry it listed in a real
 * directory at the lock path, and it keeps owning it only while that exact
 * marker is still there and the budget (counted from before the marker) has
 * not run out. Release renames the held directory to a per-claim tombstone
 * under that guard, run before every rename attempt and before the fallback
 * (unlink the marker, then one rmdir), so a holder that stalled never deletes
 * a lock another process has since taken. No guard uses directory identity.
 *
 * B224 closure scope: on a workspace where every FailSafe process runs a build
 * with this protocol, simultaneous stale-lock recovery cannot let two processes
 * hold the lock. A build older than this protocol on the same workspace keeps
 * the pre-fix double-hold exposure (plan LD11).
 *
 * Waiters queue first-come, first-served (lockQueue.ts, #528): a writer
 * making back-to-back updates queues behind a waiter that arrived earlier.
 * A holder that crashed or stalled still blocks waiters until stale recovery.
 */

import * as fs from "fs";
import * as path from "path";
import * as lockfile from "proper-lockfile";
import { Logger } from "../Logger";
import { LockQueue, QueueSeams } from "./lockQueue";
import { Claim, TRANSIENT, claimOwnership, errorCode, isOwned, releaseOwnership, sleepSync } from "./lockOwnership";
import { STALE_LOCK, reapStale, refuseRemoval } from "./staleLockReap";

/** The store-specific failures; each store words them for its own file. */
export interface LockErrors {
  /** `lockPresent`: whether a lock directory existed when the wait ran out. */
  timeout(lastCode: string, staleMs: number, lockPresent: boolean): Error;
  blocked(code: string): Error;
  lost(): Error;
  reentrant(): Error;
}

export interface FileLockOptions {
  timeoutMs: number;
  staleMs: number;
  errors: LockErrors;
  /** Names the store in log lines. */
  label: string;
  /** Internal test seam: the monotonic clock (default performance.now). */
  now?: () => number;
  /** Re-runs the store's path check when mkdir reports ENOENT. */
  ensureParent?: () => void;
  /** @internal Queue test seam (LD-4.8); production passes none. */
  queueSeams?: QueueSeams;
}

export interface FileLock {
  /** Throws the store's "lost" error unless this holder still owns the lock. */
  assertHeld(): void;
  /** Never throws. */
  release(): void;
}

const CONTENTION = new Set(["ELOCKED", "EPERM", "EACCES", "EBUSY"]);
const LOCK_MARGIN_MS = 1000;
const HEAD_POLL_MS = 5;
const held = new Set<string>();
const logger = new Logger("CrossProcessLock");

/** Same file, same key: the real directory path, case-folded where usual. */
export function reentryKey(file: string): string {
  let resolved = path.resolve(file);
  try {
    resolved = path.join(fs.realpathSync.native(path.dirname(resolved)), path.basename(resolved));
  } catch {
    // An unresolvable directory keeps the resolved path as its key.
  }
  return process.platform === "win32" || process.platform === "darwin"
    ? resolved.toLowerCase()
    : resolved;
}

/** Is a failed acquire waiting on a real lock, or blocked for good? */
function isContention(lockDir: string): boolean {
  try {
    const st = fs.lstatSync(lockDir);
    return st.isDirectory() && !st.isSymbolicLink();
  } catch (error) {
    const code = errorCode(error);
    return code === "ENOENT" || TRANSIENT.has(code);
  }
}

function lockPresent(lockDir: string): boolean {
  try {
    fs.lstatSync(lockDir);
    return true;
  } catch {
    return false;
  }
}

function tryLock(file: string, opts: FileLockOptions): (() => void) | string {
  try {
    return lockfile.lockSync(file, {
      realpath: false,
      stale: opts.staleMs,
      fs: { ...fs, rmdirSync: refuseRemoval },
      onCompromised: (err) => logger.warn(`${opts.label} lock compromised`, err),
    });
  } catch (error) {
    return errorCode(error);
  }
}

/** One acquire attempt: a claim, or the code to wait on or refuse (LD9). */
function attempt(file: string, lockDir: string, opts: FileLockOptions, now: () => number): Claim | string {
  const outcome = tryLock(file, opts);
  if (outcome === STALE_LOCK) return reapStale(lockDir, opts.staleMs);
  if (typeof outcome === "string") return outcome;
  clearLibraryState(file, opts.label);
  return claimOwnership(lockDir, now) ?? "ELOCKED";
}

function waitForLock(file: string, opts: FileLockOptions, now: () => number): Claim {
  const lockDir = `${file}.lock`;
  const startedAt = now();
  const deadline = startedAt + opts.timeoutMs;
  const patientAt = startedAt + opts.timeoutMs / 2;
  const queue = new LockQueue(`${file}.queue`, opts.staleMs, opts.label, opts.queueSeams);
  let wait = 5;
  let lastCode = "ELOCKED";
  let parentRetried = false;
  try {
    queue.arrive();
    for (;;) {
      if (queue.mayAttempt(now() >= patientAt)) {
        const outcome = attempt(file, lockDir, opts, now);
        if (typeof outcome !== "string") return outcome;
        if (outcome === "ENOENT" && !parentRetried && opts.ensureParent) {
          parentRetried = true;
          opts.ensureParent();
          continue;
        }
        if (!CONTENTION.has(outcome) || !isContention(lockDir)) throw opts.errors.blocked(outcome);
        lastCode = outcome;
        queue.join();
      }
      if (now() >= deadline) throw opts.errors.timeout(lastCode, opts.staleMs, lockPresent(lockDir));
      queue.refresh();
      if (queue.isHead()) {
        sleepSync(HEAD_POLL_MS + Math.random() * HEAD_POLL_MS);
      } else {
        sleepSync(wait + Math.random() * wait);
        wait = Math.min(wait * 2, 100);
      }
    }
  } finally {
    queue.leave();
  }
}

export function acquireFileLock(target: string, opts: FileLockOptions): FileLock {
  const file = path.resolve(target);
  const key = reentryKey(file);
  if (held.has(key)) throw opts.errors.reentrant();
  const now = opts.now ?? (() => performance.now());
  const claim = waitForLock(file, opts, now);
  held.add(key);
  const budgetLeft = (): boolean => now() - claim.origin < opts.staleMs - LOCK_MARGIN_MS;
  const stillOurs = (): boolean => budgetLeft() && isOwned(claim);
  return {
    assertHeld(): void {
      if (!stillOurs()) throw opts.errors.lost();
    },
    release(): void {
      held.delete(key);
      try {
        releaseOwnership(claim, budgetLeft);
      } catch (error) {
        logger.warn(`${opts.label} lock release failed`, error);
      }
    },
  };
}

/** Forget the lock in proper-lockfile without letting it rmdir anything. */
function clearLibraryState(file: string, label: string): void {
  try {
    lockfile.unlockSync(file, { realpath: false, fs: { ...fs, rmdirSync: () => undefined } });
  } catch (error) {
    logger.warn(`Could not clear the ${label} lock state`, error);
  }
}
