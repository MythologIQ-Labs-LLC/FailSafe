/**
 * #463 PR-2 (LD5, LD18): the filesystem writes behind skill backup and
 * restore. Directories are created one level at a time; containment is not
 * decided here but by the caller's `onLevel` re-check (LD18), run after every
 * level created or accepted. Files are created exclusively (O_CREAT|O_EXCL),
 * so a path planted in advance is refused, never followed or overwritten.
 */

import * as fs from 'fs';
import * as path from 'path';

/** Non-recursive mkdir: true when this call created `p`, false when something already exists there. */
export function mkdirOne(p: string): boolean {
  try { fs.mkdirSync(p); return true; } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw err;
  }
}

/**
 * Create `rel` under `root` one level at a time. With `fresh`, an existing level must
 * have been created in this run (its path is in the set), so nothing planted in advance
 * is reused. `onLevel` runs after each level created or accepted (N84); returning false
 * stops here and creates nothing deeper.
 */
export function makeDirs(root: string, rel: string, fresh?: Set<string>, onLevel?: (dir: string) => boolean): boolean {
  let cur = root;
  for (const part of rel.split(/[\\/]/).filter((p) => p && p !== '.')) {
    cur = path.join(cur, part);
    if (mkdirOne(cur)) fresh?.add(cur);
    else if (fresh && !fresh.has(cur)) return false;
    if (onLevel && !onLevel(cur)) return false;
  }
  return true;
}

/** Create a file exclusively (O_CREAT|O_EXCL never follows or reuses a planted path) and write it. */
export function writeExclusive(file: string, data: Buffer): 'temp-exists' | 'write-failed' | undefined {
  let fd: number;
  try { fd = fs.openSync(file, 'wx', 0o644); } catch (err) {
    return (err as NodeJS.ErrnoException).code === 'EEXIST' ? 'temp-exists' : 'write-failed';
  }
  try { fs.writeSync(fd, data); fs.fsyncSync(fd); return undefined; } catch { return 'write-failed'; } finally { fs.closeSync(fd); }
}

export function removeIfPresent(p: string): void {
  try { fs.lstatSync(p); } catch { return; }
  try { fs.unlinkSync(p); } catch { /* left for the operator; the caller already reported failure */ }
}
