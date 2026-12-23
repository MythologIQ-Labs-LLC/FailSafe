/**
 * lockOwner - who holds a cross-process lock directory (#528, B224).
 *
 * An empty lock directory says that a lock is held but not by whom, so two
 * processes that recovered the same stale lock could remove each other's new
 * lock and both go on. Each holder therefore keeps one file with a random
 * name in the lock directory. That name decides everything:
 *
 * - A directory with a file in it cannot be removed, so no late rmdir takes a
 *   lock whose owner file is in place.
 * - A taker writes its file first and lists the directory after. Of two
 *   takers in one directory, the later one always sees the other's file, so
 *   at most one goes on.
 * - Every attempt draws a new name, and stale recovery deletes only the names
 *   it listed before it judged the directory stale. So a late delete never
 *   hits a newer holder's file, not even one of the same process.
 * - The owner file also carries the new contents, and the rename onto the
 *   target is the commit. Once a holder's file has been deleted, its rename
 *   fails: a replaced holder cannot write, however long it was paused.
 *
 * Deleting or adding an entry renews the directory's mtime, so a removal that
 * stops half way would make waiters wait out a whole stale time again. Every
 * removal here is therefore repeated when it is refused for a moment.
 */

import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import { Logger } from "../Logger";
import { commitStagedFileSync } from "../writeFileAtomic";

interface LockIdentity { dev: bigint; ino: bigint; mtimeNs: bigint; birthtimeNs: bigint }

const OWNER_NAME = /^owner-\d+-[0-9a-f]{24}$/;
const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
/** ENOTEMPTY: Windows can list a just deleted owner file for a moment. */
const RMDIR_RETRY = new Set([...TRANSIENT, "ENOTEMPTY"]);
const ATTEMPTS = 3;
const PROBE_RETRY_MS = 10;
const REMOVE_RETRY_MS = 20;
const logger = new Logger("LockOwner");

function codeOf(error: unknown): string {
  return (error as NodeJS.ErrnoException | undefined)?.code ?? "UNKNOWN";
}

function failure(message: string, code: string): Error {
  return Object.assign(new Error(message), { code });
}

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function quietly(step: () => void): void {
  try { step(); } catch { /* the caller's own outcome is the one that counts */ }
}

/** Run one removal, and again when it is refused with a code that can pass. */
function removeWithRetry(step: () => void, retryOn: Set<string>): void {
  for (let attempt = 1; ; attempt++) {
    try {
      step();
      return;
    } catch (error) {
      if (attempt >= ATTEMPTS || !retryOn.has(codeOf(error))) throw error;
      sleepSync(REMOVE_RETRY_MS);
    }
  }
}

export class LockOwner {
  private name = "";
  private file = "";

  constructor(private readonly lockDir: string) {}

  /** Create the lock directory and own it, or throw EEXIST when another process has it. */
  take(): void {
    fs.mkdirSync(this.lockDir);
    // A new name each time: a recovery that listed an earlier attempt's name may still delete it.
    this.name = `owner-${process.pid}-${crypto.randomBytes(12).toString("hex")}`;
    this.file = path.join(this.lockDir, this.name);
    let alone = false;
    try {
      fs.writeFileSync(this.file, "", { flag: "wx" });
      const owners = fs.readdirSync(this.lockDir).filter((name) => OWNER_NAME.test(name));
      alone = owners.length === 1 && owners[0] === this.name;
    } catch (error) {
      // ENOENT: a late stale recovery removed the still empty directory.
      if (codeOf(error) !== "ENOENT") { this.drop(); throw error; }
    }
    if (alone) return;
    this.drop();
    throw failure("the lock is being taken by another process", "EEXIST");
  }

  /** True while this holder's file is in the lock directory. */
  holds(): boolean {
    for (let attempt = 1; ; attempt++) {
      try {
        return fs.lstatSync(this.file).isFile();
      } catch (error) {
        if (attempt >= ATTEMPTS || !TRANSIENT.has(codeOf(error))) return false;
        sleepSync(PROBE_RETRY_MS);
      }
    }
  }

  /** Write data over target. Throws ENOENT, and writes nothing, once this holder was replaced. */
  commit(target: string, data: string): void {
    commitStagedFileSync(this.file, target, data);
  }

  /** Delete this holder's file; the directory itself is the caller's to remove. */
  forget(): void {
    quietly(() => removeWithRetry(() => fs.unlinkSync(this.file), TRANSIENT));
  }

  /** Give up at once: never removes a directory that holds another owner's file. */
  drop(): void {
    this.forget();
    quietly(() => removeWithRetry(() => fs.rmdirSync(this.lockDir), TRANSIENT));
  }
}

/** Null when lockDir is a link or no directory; otherwise whether nobody refreshed it for staleMs. */
function isStale(lockDir: string, staleMs: number): boolean | null {
  const st = fs.lstatSync(lockDir);
  return st.isDirectory() && !st.isSymbolicLink() ? st.mtimeMs < Date.now() - staleMs : null;
}

/** On Windows a refusal can pass; elsewhere it means another account's folder, and waiting is no use. */
function refusedForGood(error: unknown): boolean {
  return process.platform !== "win32" && (codeOf(error) === "EACCES" || codeOf(error) === "EPERM");
}

function otherAccount(): Error {
  return failure("another account left this lock", "left by another account");
}

/** The entries of a lock directory, or null when another account keeps them unreadable. */
function listEntries(lockDir: string): string[] | null {
  try {
    return fs.readdirSync(lockDir);
  } catch (error) {
    if (refusedForGood(error)) return null;
    throw error;
  }
}

/** A stale lock that cannot be listed: remove it if it is empty, which rmdir decides. */
function clearUnreadable(lockDir: string, staleMs: number): boolean {
  try {
    fs.rmdirSync(lockDir);
    return true;
  } catch (error) {
    if (codeOf(error) === "ENOENT") return true;
    if (!isStale(lockDir, staleMs)) return false;
    throw otherAccount();
  }
}

function removeStaleOwner(file: string): void {
  try {
    removeWithRetry(() => fs.unlinkSync(file), process.platform === "win32" ? TRANSIENT : new Set(["EBUSY"]));
  } catch (error) {
    if (codeOf(error) === "ENOENT") return;
    throw refusedForGood(error) ? otherAccount() : error;
  }
}

/**
 * Remove a lock directory whose holder stopped refreshing it. True when the
 * caller should try the lock again at once. The names are listed before the
 * age is judged: a name that is still there is then as old as the directory.
 */
export function clearStaleLock(lockDir: string, staleMs: number): boolean {
  if (isStale(lockDir, staleMs) === null) return false;
  const names = listEntries(lockDir);
  if (!isStale(lockDir, staleMs)) return false;
  if (names === null) return clearUnreadable(lockDir, staleMs);
  if (names.some((name) => !OWNER_NAME.test(name))) {
    throw failure("the lock directory holds other files", "ENOTEMPTY");
  }
  for (const name of names) removeStaleOwner(path.join(lockDir, name));
  try {
    removeWithRetry(() => fs.rmdirSync(lockDir), RMDIR_RETRY);
  } catch (error) {
    // ENOTEMPTY: a new holder is already in. ENOENT: another waiter removed it.
    if (codeOf(error) !== "ENOENT" && codeOf(error) !== "ENOTEMPTY") throw error;
  }
  return true;
}

function readIdentity(lockDir: string): LockIdentity | null {
  for (let attempt = 1; ; attempt++) {
    try {
      const st = fs.lstatSync(lockDir, { bigint: true });
      if (!st.isDirectory() || st.isSymbolicLink()) return null;
      return { dev: st.dev, ino: st.ino, mtimeNs: st.mtimeNs, birthtimeNs: st.birthtimeNs };
    } catch (error) {
      if (attempt >= ATTEMPTS || !TRANSIENT.has(codeOf(error))) return null;
      sleepSync(PROBE_RETRY_MS);
    }
  }
}

function sameIdentity(a: LockIdentity | null, b: LockIdentity | null): boolean {
  return !!a && !!b && a.dev === b.dev && a.ino === b.ino &&
    a.mtimeNs === b.mtimeNs && a.birthtimeNs === b.birthtimeNs;
}

/** Remove the now empty lock directory, only while it is the one this holder left behind. */
export function removeEmptyLockDir(lockDir: string, budgetLeft: () => boolean): void {
  let identity: LockIdentity | null = null;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const current = readIdentity(lockDir);
    if (!budgetLeft() || !sameIdentity(identity ?? current, current)) {
      logger.warn(`Left ${lockDir} in place: it may now belong to another process`);
      return;
    }
    identity = current;
    try {
      fs.rmdirSync(lockDir);
      return;
    } catch (error) {
      const code = codeOf(error);
      if (code === "ENOENT") return;
      if (!RMDIR_RETRY.has(code) || attempt === ATTEMPTS) {
        logger.warn(`Could not remove ${lockDir} (${code}); stale recovery will clear it`);
        return;
      }
      // The deleted owner file leaves the listing late here and renews the mtime when it does.
      if (code === "ENOTEMPTY") identity = null;
      sleepSync(REMOVE_RETRY_MS);
    }
  }
}
