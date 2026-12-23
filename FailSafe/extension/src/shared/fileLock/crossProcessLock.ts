/**
 * crossProcessLock - an exclusive lock on one file, shared by every FailSafe
 * process (v6.0.8 LD-3). Moved without behavior change from the #517 risk
 * register lock so the replay-nonce store can use it too; each store passes
 * its own typed errors.
 *
 * The lock is proper-lockfile's mkdir lock at `<file>.lock`, with one file in
 * it that names its holder (lockOwner.ts). This module, not the library,
 * decides what counts as contention, clears a stale lock and removes the lock
 * directory, so no process deletes a lock that another one has since taken.
 *
 * Waiters queue first-come, first-served (lockQueue.ts, #528): a writer
 * making back-to-back updates queues behind a waiter that arrived earlier.
 * A holder that crashed or stalled still blocks waiters until stale recovery.
 */

import * as fs from "fs";
import * as path from "path";
import * as lockfile from "proper-lockfile";
import { Logger } from "../Logger";
import { clearStaleLock, LockOwner, removeEmptyLockDir } from "./lockOwner";
import { LockQueue, QueueSeams } from "./lockQueue";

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
  /** Replaces the locked file, or throws "lost" with nothing written once another process took over. */
  commit(data: string): void;
  /** Never throws. */
  release(): void;
}

const CONTENTION = new Set(["ELOCKED", "EPERM", "EACCES", "EBUSY"]);
const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
const LOCK_MARGIN_MS = 1000;
const HEAD_POLL_MS = 5;
const held = new Set<string>();
const logger = new Logger("CrossProcessLock");

function errorCode(error: unknown): string {
  return (error as NodeJS.ErrnoException | undefined)?.code ?? "UNKNOWN";
}

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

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

/**
 * One attempt. proper-lockfile never judges the lock stale here (stale:
 * Infinity): it would remove the directory by path alone. clearStaleLock does.
 */
function tryLock(file: string, opts: FileLockOptions, owner: LockOwner): (() => void) | string {
  const attempt = (): (() => void) => lockfile.lockSync(file, {
    realpath: false,
    stale: Infinity,
    update: opts.staleMs / 2,
    fs: { ...fs, mkdirSync: () => owner.take(), rmdirSync: () => owner.drop() },
    onCompromised: (err) => logger.warn(`${opts.label} lock compromised`, err),
  });
  try {
    return attempt();
  } catch (error) {
    if (errorCode(error) !== "ELOCKED") return errorCode(error);
  }
  try {
    return clearStaleLock(`${file}.lock`, opts.staleMs) ? attempt() : "ELOCKED";
  } catch (error) {
    return errorCode(error) === "ENOENT" ? "ELOCKED" : errorCode(error);
  }
}

function waitForLock(file: string, opts: FileLockOptions, now: () => number, owner: LockOwner): void {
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
        const outcome = tryLock(file, opts, owner);
        if (typeof outcome === "function") return;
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
  const lockDir = `${file}.lock`;
  const owner = new LockOwner(lockDir);
  waitForLock(file, opts, now, owner);
  const acquiredAt = now();
  let committed = false;
  held.add(key);
  const budgetLeft = (): boolean => now() - acquiredAt < opts.staleMs - LOCK_MARGIN_MS;
  const stillOurs = (): boolean => budgetLeft() && (committed || owner.holds());
  const assertHeld = (): void => { if (!stillOurs()) throw opts.errors.lost(); };
  return {
    assertHeld,
    commit(data: string): void {
      try {
        owner.commit(file, data);
        committed = true;
      } catch (error) {
        throw errorCode(error) === "ENOENT" ? opts.errors.lost() : error;
      }
    },
    release(): void {
      held.delete(key);
      try {
        clearLibraryState(file, opts.label);
        if (stillOurs()) {
          owner.forget();
          removeEmptyLockDir(lockDir, budgetLeft);
        } else {
          logger.warn(`Left ${lockDir} in place: it may now belong to another process`);
        }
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
