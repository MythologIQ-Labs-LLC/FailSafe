/**
 * #463 PR-2 (LD18): the one containment primitive for every write site PR-2 introduces and the reads that feed
 * a write. Raw prefixes select a remainder (ASCII-insensitive on win32 only); the canonical prefix and the
 * remainder below it decide containment ordinally. Sites act on the returned `path` only. Read-only; no `vscode`.
 */

import * as fs from 'fs';
import * as path from 'path';

export type ContainmentReason = 'outside-root' | 'unsafe-name' | 'stat-failed' | 'link-in-chain' | 'not-a-directory'
  | 'not-a-file' | 'exists' | 'hardlinked' | 'canonicalization-failed' | 'case-mismatch' | 'redirected';
export interface Identity { dev: bigint; ino: bigint; size: bigint; mtimeNs: bigint }
export type Contained =
  | { ok: true; path: string; exists: boolean; identity?: Identity }
  | { ok: false; reason: ContainmentReason; onDisk?: string };
export type Rebased = { ok: true; rel: string } | { ok: false; reason: 'outside-root' | 'link-in-chain' | 'case-mismatch'; onDisk?: string };
type Kind = 'file' | 'new-file' | 'dir';

const WIN = process.platform === 'win32';
const asciiUpper = (s: string): string => s.replace(/[a-z]/g, (c) => c.toUpperCase());
const withSep = (p: string): string => (p.endsWith(path.sep) ? p : p + path.sep);
const slash = (p: string): string => p.split(path.sep).join('/');

/** `fs.realpathSync.native`: resolves junctions, volume-GUID junctions, 8.3 names and subst or mapped drives on win32. */
export const canonical = (p: string): string => fs.realpathSync.native(p);

/** Absent only on ENOENT; every other lstat error is rethrown for the caller's refusal. */
export function lstatOrAbsent(p: string): fs.Stats | undefined {
  try { return fs.lstatSync(p); } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw err;
  }
}

/** Raw prefix rule: the remainder of `target` strictly below `root`, or undefined. */
function rawRemainder(root: string, target: string): string | undefined {
  const prefix = withSep(path.resolve(root));
  const t = path.resolve(target);
  const matches = WIN ? asciiUpper(t).startsWith(asciiUpper(prefix)) : t.startsWith(prefix);
  return matches && t.length > prefix.length ? t.slice(prefix.length) : undefined;
}

const driveNorm = (s: string): string => (WIN && /^[A-Za-z]:/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);

/** Canonical prefix rule: '' when equal, the remainder when strictly below, else undefined (ordinal). */
function canonicalRemainder(canonRoot: string, canonPath: string): string | undefined {
  const a = driveNorm(canonRoot), b = driveNorm(canonPath);
  if (a === b) return '';
  const prefix = withSep(a);
  return b.startsWith(prefix) ? canonPath.slice(prefix.length) : undefined;
}

export const isWithinOrEqual = (canonRoot: string, canonPath: string): boolean => canonicalRemainder(canonRoot, canonPath) !== undefined;

/** Folded containment (path.win32.relative on win32); used only by the scanner's inverse check (S7). */
export function isWithinFolded(canonRoot: string, canonPath: string): boolean {
  const rel = path.relative(canonRoot, canonPath);
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));
}

const DEVICE = /^(CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|COM[1-9\u00B9\u00B2\u00B3]|LPT[1-9\u00B9\u00B2\u00B3])$/i;
const unsafeName = (c: string): boolean => c.includes(':') || /[. ]$/.test(c) || DEVICE.test(c.split('.')[0].replace(/ +$/, ''));

/** Step (4) remainder rule: equal ordinally, else case-mismatch (ASCII case only) or redirected. */
function compareRemainder(rem: string, raw: string): Contained | undefined {
  if (rem === raw) return undefined;
  if (asciiUpper(rem) === asciiUpper(raw)) return { ok: false, reason: 'case-mismatch', onDisk: slash(rem) };
  return { ok: false, reason: 'redirected' };
}

/** Step (2): lstat every component; returns the target's stat (or undefined) and the deepest present index. */
function walk(r: string, comps: string[]): { st?: fs.BigIntStats; deepest: number } | Contained {
  let st: fs.BigIntStats | undefined;
  for (let i = 0; i < comps.length; i++) {
    try { st = fs.lstatSync(path.join(r, ...comps.slice(0, i + 1)), { bigint: true }); } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return { deepest: i - 1 };
      return { ok: false, reason: 'stat-failed' };
    }
    if (i === comps.length - 1) return { st, deepest: i };
    if (st.isSymbolicLink()) return { ok: false, reason: 'link-in-chain' };
    if (!st.isDirectory()) return { ok: false, reason: 'not-a-directory' };
  }
  return { st, deepest: comps.length - 1 };
}

/** Step (3): the present target against its kind. */
function checkKind(st: fs.BigIntStats, kind: Kind): Contained | undefined {
  if (kind === 'new-file') return { ok: false, reason: 'exists' };
  if (kind === 'dir') {
    if (st.isSymbolicLink()) return { ok: false, reason: 'link-in-chain' };
    return st.isDirectory() ? undefined : { ok: false, reason: 'not-a-directory' };
  }
  if (st.isSymbolicLink() || !st.isFile()) return { ok: false, reason: 'not-a-file' };
  return st.nlink === 1n ? undefined : { ok: false, reason: 'hardlinked' };
}

/** Step (4): canonical containment of the nearest present component. */
function checkCanonical(r: string, comps: string[], deepest: number): Contained | undefined {
  const nearRel = comps.slice(0, deepest + 1).join(path.sep);
  let canonRoot: string;
  let canonNearest: string;
  try {
    canonRoot = canonical(r);
    canonNearest = canonical(deepest >= 0 ? path.join(r, nearRel) : r);
  } catch { return { ok: false, reason: 'canonicalization-failed' }; }
  const rem = canonicalRemainder(canonRoot, canonNearest);
  if (rem === undefined) return { ok: false, reason: 'outside-root' };
  return compareRemainder(rem, nearRel);
}

/** LD18: decide whether `target` is contained in `root` (and `scope`), and return the path to act on. */
export function checkContained(root: string, target: string, kind: Kind, scope?: string): Contained {
  const r = path.resolve(root);
  const rel = rawRemainder(r, target);
  if (rel === undefined) return { ok: false, reason: 'outside-root' };
  const comps = rel.split(path.sep);
  if (comps.some((c) => c === '' || c === '.' || c === '..')) return { ok: false, reason: 'outside-root' };
  if (scope !== undefined && rawRemainder(scope, target) === undefined) return { ok: false, reason: 'outside-root' };
  if (WIN && comps.some(unsafeName)) return { ok: false, reason: 'unsafe-name' };
  const walked = walk(r, comps);
  if ('ok' in walked) return walked;
  const present = walked.deepest === comps.length - 1 && walked.st !== undefined;
  const kindRefusal = present ? checkKind(walked.st as fs.BigIntStats, kind) : undefined;
  if (kindRefusal) return kindRefusal;
  const canonRefusal = checkCanonical(r, comps, walked.deepest);
  if (canonRefusal) return canonRefusal;
  const examined = path.join(r, rel);
  const st = walked.st as fs.BigIntStats;
  if (!present || kind !== 'file') return { ok: true, path: examined, exists: present };
  return { ok: true, path: examined, exists: true, identity: { dev: st.dev, ino: st.ino, size: st.size, mtimeNs: st.mtimeNs } };
}

/** `rebase` (ii): the old spelling's remainder below its shortest root-equal ancestor must equal the canonical one. */
function oldSpellingRel(t: string, canonRoot: string, crem: string): Rebased {
  const parts = t.split(path.sep);
  for (let i = 1; i < parts.length; i++) {
    const ancestor = i === 1 ? parts[0] + path.sep : parts.slice(0, i).join(path.sep);
    let canonAncestor: string;
    try { canonAncestor = canonical(ancestor); } catch { continue; }
    if (canonicalRemainder(canonRoot, canonAncestor) !== '') continue;
    const old = parts.slice(i).join(path.sep);
    if (old === crem) return { ok: true, rel: crem };
    if (asciiUpper(old) === asciiUpper(crem)) return { ok: false, reason: 'case-mismatch', onDisk: slash(crem) };
    return { ok: false, reason: 'link-in-chain' };
  }
  return { ok: false, reason: 'outside-root' };
}

/** LD18 root-relative key of a receipt-listed absolute path; names a candidate, never decides containment. */
export function rebase(root: string, p: string): Rebased {
  const rel = rawRemainder(root, p);
  if (rel !== undefined) return { ok: true, rel };
  let canonRoot: string;
  let canonPath: string;
  try { canonRoot = canonical(path.resolve(root)); canonPath = canonical(path.resolve(p)); } catch { return { ok: false, reason: 'outside-root' }; }
  const crem = canonicalRemainder(canonRoot, canonPath);
  if (crem === undefined || crem === '') return { ok: false, reason: 'outside-root' };
  return oldSpellingRel(path.resolve(p), canonRoot, crem);
}

/** `<rel>` for an entry `rebase` refused (N103): the listed string with `\` as `/`. */
export const listedLabel = (p: unknown): string => String(p).replace(/\\/g, '/');

/** A site's reason-to-code table (LD18): `<rel>` and `<onDisk>` are filled in; unlisted reasons use the shared forms. */
export type CodeTable = Partial<Record<ContainmentReason | 'absent', string>>;
const SHARED: CodeTable = { 'canonicalization-failed': 'canonicalization-failed:<rel>', 'stat-failed': 'stat-failed:<rel>',
  'unsafe-name': 'unsafe-name:<rel>', 'case-mismatch': 'case-mismatch:<rel>:<onDisk>' };
export function siteCode(table: CodeTable, reason: ContainmentReason | 'absent', rel: string, onDisk = ''): string {
  return (table[reason] ?? SHARED[reason] ?? reason).replace('<rel>', rel).replace('<onDisk>', onDisk);
}
