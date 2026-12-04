/**
 * #463 PR-2 (LD1): the packaged port of PR-1's `verifyTree`
 * (scripts/embedded-runtime/runtime-manifest.cjs). `scripts/` is not packaged,
 * so the extension carries this copy; T2.11 holds the two to the same results.
 * Rules: every manifest file present with equal size and sha256, no extra file,
 * no symlink or junction, modes checked only when asked (POSIX hosts).
 */

import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export const MANIFEST_NAME = 'MANIFEST.json';

export interface ManifestFile { path: string; size: number; sha256: string; mode: number }
export interface RuntimeManifest {
  target: string;
  python: string;
  qorLogic: string;
  signed: boolean;
  files: ManifestFile[];
}

const sha256 = (buf: Buffer): string => crypto.createHash('sha256').update(buf).digest('hex');

export function normalizeMode(mode: number): number {
  return (mode & 0o111) ? 0o755 : 0o644;
}

function walkFiles(dir: string, base: string, out: { rel: string; link: boolean }[]): void {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    const rel = path.relative(base, full).split(path.sep).join('/');
    if (d.isSymbolicLink()) out.push({ rel, link: true });
    else if (d.isDirectory()) walkFiles(full, base, out);
    else out.push({ rel, link: false });
  }
}

function checkFile(dir: string, f: ManifestFile, checkModes: boolean): string | null {
  const full = path.join(dir, ...f.path.split('/'));
  let st: fs.Stats;
  try { st = fs.lstatSync(full); } catch { return `missing:${f.path}`; }
  if (st.isSymbolicLink() || !st.isFile()) return `not-a-file:${f.path}`;
  if (st.size !== f.size) return `size:${f.path}`;
  if (sha256(fs.readFileSync(full)) !== f.sha256) return `sha256:${f.path}`;
  if (checkModes && normalizeMode(st.mode) !== f.mode) return `mode:${f.path}`;
  return null;
}

/** Returns the problems found; an empty list means the tree matches exactly. */
export function verifyTree(dir: string, manifest: RuntimeManifest, opts: { checkModes?: boolean } = {}): string[] {
  const problems: string[] = [];
  const listed = new Set(manifest.files.map((f) => f.path));
  for (const f of manifest.files) {
    const p = checkFile(dir, f, opts.checkModes === true);
    if (p) problems.push(p);
  }
  const found: { rel: string; link: boolean }[] = [];
  walkFiles(dir, dir, found);
  for (const f of found) {
    if (f.link) problems.push(`link:${f.rel}`);
    else if (f.rel !== MANIFEST_NAME && !listed.has(f.rel)) problems.push(`extra:${f.rel}`);
  }
  return problems;
}

/** The path named by a problem string (`sha256:lib/x.py` -> `lib/x.py`). */
export function problemPath(problem: string): string {
  const i = problem.indexOf(':');
  return i >= 0 ? problem.slice(i + 1) : problem;
}
