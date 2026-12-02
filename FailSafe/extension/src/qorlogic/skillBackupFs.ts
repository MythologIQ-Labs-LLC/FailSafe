/**
 * #463 PR-2 (LD5, V8): the link-safe filesystem writes behind skill backup
 * and restore. Directories are created one level at a time and never
 * followed through a link; files are created exclusively (O_CREAT|O_EXCL),
 * so a path planted in advance is refused, never followed or overwritten.
 */

import * as fs from 'fs';
import * as path from 'path';

/** Every existing ancestor from the workspace down to `dir` is a real directory. */
export function realDirChain(workspaceRoot: string, dir: string): boolean {
  const rel = path.relative(workspaceRoot, dir);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return false;
  let cur = workspaceRoot;
  for (const part of rel.split(path.sep).filter(Boolean)) {
    cur = path.join(cur, part);
    if (!fs.existsSync(cur)) continue;
    const st = fs.lstatSync(cur);
    if (st.isSymbolicLink() || !st.isDirectory()) return false;
  }
  return true;
}

/** Non-recursive mkdir: true when this call created `p`, false when something already exists there. */
export function mkdirOne(p: string): boolean {
  try { fs.mkdirSync(p); return true; } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw err;
  }
}

/**
 * Create `rel` under `root` one level at a time. An existing component must be a
 * real directory (never a link); with `fresh`, it must also have been created in
 * this run (its path is in the set), so nothing planted in advance is reused.
 */
export function makeDirs(root: string, rel: string, fresh?: Set<string>): boolean {
  let cur = root;
  for (const part of rel.split(/[\\/]/).filter((p) => p && p !== '.')) {
    cur = path.join(cur, part);
    if (mkdirOne(cur)) { fresh?.add(cur); continue; }
    if (fresh && !fresh.has(cur)) return false;
    const st = fs.lstatSync(cur);
    if (st.isSymbolicLink() || !st.isDirectory()) return false;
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
