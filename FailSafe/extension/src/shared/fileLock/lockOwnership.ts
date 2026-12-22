/**
 * lockOwnership - verifiable ownership of a crossProcessLock directory (#528 B224).
 *
 * A held lock directory holds exactly one marker, `owner-<pid>-<16 hex>`, empty, created
 * by its claimant with `wx` and never reused. A claim holds only when its own marker was
 * the only entry it listed (LD4), so two fixed-build processes can never both hold one
 * directory, and a held directory is never empty, so `rmdir` cannot remove it. Ownership
 * is "this claim's exact marker is a regular file inside a real directory at the lock
 * path" (LD6); no directory identity, inode number or timestamp enters the check.
 *
 * Release renames the held directory, marker inside, to a per-claim tombstone
 * `<lock>.<marker>` under one guard run before every rename attempt and before the
 * fallback (LD7). When every rename is refused, the fallback unlinks the marker and makes
 * exactly one `rmdir`. A tombstone can be left holding only empty marker-named files.
 */

import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import { Logger } from "../Logger";

export interface Claim { readonly lockDir: string; readonly marker: string; readonly origin: number }

export const MARKER_PATTERN = /^owner-\d+-[0-9a-f]{16}$/;
export const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
export const RELEASE_ATTEMPTS = 3;
export const RELEASE_RETRY_MS = 20;

const logger = new Logger("CrossProcessLock");

export function errorCode(error: unknown): string {
  return (error as NodeJS.ErrnoException | undefined)?.code ?? "UNKNOWN";
}

export function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** `lstat` shows a directory that is not a link; any error is false. */
export function isRealDir(p: string): boolean {
  try {
    const st = fs.lstatSync(p);
    return st.isDirectory() && !st.isSymbolicLink();
  } catch {
    return false;
  }
}

/** Runs `op` up to RELEASE_ATTEMPTS times; ENOENT counts as done; true on success. */
function retryTransient(op: () => void, extraCodes: readonly string[] = []): boolean {
  for (let attempt = 1; attempt <= RELEASE_ATTEMPTS; attempt++) {
    try {
      op();
      return true;
    } catch (error) {
      const code = errorCode(error);
      if (code === "ENOENT") return true;
      if (!(TRANSIENT.has(code) || extraCodes.includes(code)) || attempt === RELEASE_ATTEMPTS) return false;
      sleepSync(RELEASE_RETRY_MS);
    }
  }
  return false;
}

/** Unlinks this process's own marker by exact name (LD4, LD7 step 2). */
export function discardMarker(lockDir: string, marker: string): boolean {
  return retryTransient(() => fs.unlinkSync(path.join(lockDir, marker)));
}

function listing(lockDir: string): string[] | null {
  try {
    return fs.readdirSync(lockDir);
  } catch {
    return null;
  }
}

/** LD4: origin, real-directory check, marker create, sole-entry listing, re-check. */
export function claimOwnership(lockDir: string, now: () => number): Claim | null {
  const origin = now();
  if (!isRealDir(lockDir)) return null;
  const marker = `owner-${process.pid}-${crypto.randomBytes(8).toString("hex")}`;
  try {
    fs.closeSync(fs.openSync(path.join(lockDir, marker), "wx"));
  } catch {
    return null;
  }
  const names = listing(lockDir);
  const sole = names !== null && names.length === 1 && names[0] === marker;
  if (!sole || !isRealDir(lockDir)) {
    discardMarker(lockDir, marker);
    return null;
  }
  return { lockDir, marker, origin };
}

/** LD6: the claim's exact marker is a regular file inside a real directory at the lock path. */
export function isOwned(claim: Claim): boolean {
  try {
    if (!isRealDir(claim.lockDir)) return false;
    return fs.lstatSync(path.join(claim.lockDir, claim.marker)).isFile();
  } catch {
    return false;
  }
}

export function tombstonePath(claim: Claim): string {
  return `${claim.lockDir}.${claim.marker}`;
}

/** LD7 step 3: remove only this claim's marker and then the tombstone, if empty. */
function removeTombstone(claim: Claim): void {
  const tombstone = tombstonePath(claim);
  const cleaned = retryTransient(() => fs.unlinkSync(path.join(tombstone, claim.marker))) &&
    retryTransient(() => fs.rmdirSync(tombstone), ["ENOTEMPTY"]);
  if (!cleaned) logger.warn(`Left the released lock tombstone ${tombstone} in place`);
}

/** LD7 step 2: unlink the marker, then exactly one rmdir, never retried. */
function fallbackRemove(claim: Claim): void {
  if (!discardMarker(claim.lockDir, claim.marker)) {
    logger.warn(`Could not remove the marker in ${claim.lockDir}; stale recovery will clear it`);
    return;
  }
  try {
    fs.rmdirSync(claim.lockDir);
  } catch (error) {
    const code = errorCode(error);
    if (code !== "ENOENT") logger.warn(`Could not remove ${claim.lockDir} (${code}); stale recovery will clear it`);
  }
}

/** One rename attempt: "done" (renamed and cleaned up, or ended), or "retry". */
function renameAway(claim: Claim): "done" | "retry" {
  try {
    fs.renameSync(claim.lockDir, tombstonePath(claim));
  } catch (error) {
    const code = errorCode(error);
    if (TRANSIENT.has(code)) return "retry";
    logger.warn(`Could not release ${claim.lockDir} (${code}); stale recovery will clear it`);
    return "done";
  }
  removeTombstone(claim);
  return "done";
}

/**
 * LD7: slots 1..RELEASE_ATTEMPTS run "guard, then rename"; the final slot runs "guard, then
 * fallback". A failed guard at any slot ends the release and leaves the lock as it is.
 */
export function releaseOwnership(claim: Claim, budgetLeft: () => boolean): void {
  for (let slot = 1; slot <= RELEASE_ATTEMPTS + 1; slot++) {
    if (!(budgetLeft() && isOwned(claim))) {
      logger.warn(`Left ${claim.lockDir} in place: it may now belong to another process`);
      return;
    }
    if (slot > RELEASE_ATTEMPTS) {
      fallbackRemove(claim);
      return;
    }
    if (renameAway(claim) === "done") return;
    if (slot < RELEASE_ATTEMPTS) sleepSync(RELEASE_RETRY_MS);
  }
}
