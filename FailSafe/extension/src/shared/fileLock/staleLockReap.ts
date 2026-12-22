/**
 * staleLockReap - verified stale-lock removal for crossProcessLock (#528 B224, LD5).
 *
 * proper-lockfile removes a stale lock by path with no ownership check. crossProcessLock
 * hands it an `fs` whose `rmdirSync` is `refuseRemoval`, so the library never removes
 * anything, and on STALE_LOCK runs `reapStale` instead:
 *   1. `lstat` the lock path: missing is ELOCKED; a link or non-directory is ENOTDIR and
 *      nothing behind it is listed, opened or removed; a directory not older than staleMs
 *      is ELOCKED.
 *   2. list it: any name that is not a marker is ENOTEMPTY.
 *   3. `lstat` each marker: a non-file is ENOTEMPTY; a marker not older than staleMs is
 *      ELOCKED and nothing is removed.
 *   4. re-check the path is a real directory before each unlink of a listed stale marker.
 *   5. the same re-check, then one `rmdir`; success, ENOENT and ENOTEMPTY are ELOCKED.
 * It never throws: every `fs` error maps to a code (ENOENT as each step states; EPERM,
 * EACCES and EBUSY as themselves, which the caller treats as contention; anything else as
 * itself, which the caller turns into the store's typed `blocked` error).
 */

import * as fs from "fs";
import * as path from "path";
import { MARKER_PATTERN, errorCode, isRealDir } from "./lockOwnership";

export const STALE_LOCK = "FAILSAFE_STALE_LOCK";

/** proper-lockfile's rmdir: refuse, so only reapStale removes a stale lock. */
export function refuseRemoval(): never {
  throw Object.assign(new Error("stale lock removal is verified by FailSafe"), { code: STALE_LOCK });
}

type Step<T> = { value: T; code?: undefined } | { value?: undefined; code: string };

function step<T>(op: () => T): Step<T> {
  try {
    return { value: op() };
  } catch (error) {
    return { code: errorCode(error) };
  }
}

const isOld = (mtimeMs: number, staleMs: number): boolean => mtimeMs < Date.now() - staleMs;

/** Steps 4 and 5 re-check: null while the lock path is a real directory. */
function recheck(lockDir: string): string | null {
  if (isRealDir(lockDir)) return null;
  return step(() => fs.lstatSync(lockDir)).code === undefined ? "ENOTDIR" : "ELOCKED";
}

/** Step 1, then the step 2 listing; a string is the reap's result. */
function staleListing(lockDir: string, staleMs: number): string[] | string {
  const dir = step(() => fs.lstatSync(lockDir));
  if (dir.code !== undefined) return dir.code === "ENOENT" ? "ELOCKED" : dir.code;
  if (!dir.value.isDirectory() || dir.value.isSymbolicLink()) return "ENOTDIR";
  if (!isOld(dir.value.mtimeMs, staleMs)) return "ELOCKED";
  const names = step(() => fs.readdirSync(lockDir));
  if (names.code !== undefined) return names.code === "ENOENT" ? "ELOCKED" : names.code;
  if (names.value.some((name) => !MARKER_PATTERN.test(name))) return "ENOTEMPTY";
  return names.value;
}

/** Step 3: null when every listed marker is a stale regular file (or gone). */
function markersStale(lockDir: string, names: readonly string[], staleMs: number): string | null {
  for (const name of names) {
    const marker = step(() => fs.lstatSync(path.join(lockDir, name)));
    if (marker.code === "ENOENT") continue;
    if (marker.code !== undefined) return marker.code;
    if (!marker.value.isFile()) return "ENOTEMPTY";
    if (!isOld(marker.value.mtimeMs, staleMs)) return "ELOCKED";
  }
  return null;
}

/** Steps 4 and 5: unlink the listed markers, then one rmdir, each behind the re-check. */
function removeStale(lockDir: string, names: readonly string[]): string {
  for (const name of names) {
    const refused = recheck(lockDir);
    if (refused) return refused;
    const unlinked = step(() => fs.unlinkSync(path.join(lockDir, name)));
    if (unlinked.code !== undefined && unlinked.code !== "ENOENT") return unlinked.code;
  }
  const refused = recheck(lockDir);
  if (refused) return refused;
  const removed = step(() => fs.rmdirSync(lockDir));
  if (removed.code === undefined || removed.code === "ENOENT" || removed.code === "ENOTEMPTY") return "ELOCKED";
  return removed.code;
}

/** LD5: verify and remove a stale lock; never throws; returns the attempt's code. */
export function reapStale(lockDir: string, staleMs: number): string {
  const names = staleListing(lockDir, staleMs);
  if (typeof names === "string") return names;
  return markersStale(lockDir, names, staleMs) ?? removeStale(lockDir, names);
}
