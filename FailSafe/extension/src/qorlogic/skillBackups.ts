/**
 * #463 PR-2 (LD5, V8, V12; LD16, LD18 S5, S6): the restore half of skill backups (the backup half is
 * `skillBackupPlan.ts`). Backups live under `.failsafe/backups/qor-skills/<host>/<ts>/` inside the workspace;
 * `manifestSha256` detects corruption only, so restore's defenses are the containment primitive on the backup
 * chain (S6) and on every destination under the raw host base (S5), the digest and exact-set check of every
 * stored file, the bounds, the user's confirmation and the evaluated destination set (LD14).
 */

import { createHash, randomBytes } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { HOST_INSTALL_LAYOUTS, type QorLogicHost } from './hostLayouts';
import { MAX_FILES, MAX_FILE_BYTES, MAX_TOTAL_BYTES } from './qorHostReceiptVerify';
import { checkContained, siteCode, type CodeTable } from './containment';
import { makeDirs, removeIfPresent, writeExclusive } from './skillBackupFs';
import { sameDestinationSet, type WriteDestination } from './writeAuthorization';

export interface BackupEntry { rel: string; size: number; sha256: string }
export interface BackupManifest { host: string; base: string; files: BackupEntry[]; manifestSha256: string }
export type BackupResult = { ok: true; dir?: string; skipped: string[] } | { ok: false; error: string };
export type RestoreResult = { ok: true; restored: number } | { ok: false; error: string };

const BACKUP_JSON_MAX = 1024 * 1024;
const TS = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;
const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
export const manifestDigest = (files: BackupEntry[]): string =>
  sha(Buffer.from(JSON.stringify(files.map((f) => ({ rel: f.rel, size: f.size, sha256: f.sha256 })))));

/** LD18 reason-to-code tables: S6 backup directory, S6 stored file, S5 destination. */
const S6_DIR: CodeTable = { 'link-in-chain': 'backup-dir-linked', 'not-a-directory': 'backup-dir-linked', 'outside-root': 'backup-dir-redirected', redirected: 'backup-dir-redirected' };
const S6_FILE: CodeTable = { ...S6_DIR, 'not-a-file': 'stored-not-a-file', hardlinked: 'stored-hardlinked' };
const S5: CodeTable = { 'link-in-chain': 'destination-parent-linked', 'not-a-directory': 'destination-parent-linked', 'not-a-file': 'destination-not-a-file',
  hardlinked: 'destination-hardlinked', 'outside-root': 'destination-outside-host-root', redirected: 'destination-outside-host-root' };
const wsRel = (ws: string, p: string): string => path.relative(ws, p).split(path.sep).join('/');

export function backupsRoot(workspaceRoot: string, host: string): string {
  return path.join(workspaceRoot, '.failsafe', 'backups', 'qor-skills', host);
}

/** The newest backup for a host: its directory, timestamp and file count. */
export function newestBackup(workspaceRoot: string, host: string): { dir: string; timestamp: string; fileCount: number } | undefined {
  const root = backupsRoot(workspaceRoot, host);
  let names: string[];
  try { names = fs.readdirSync(root).filter((n) => TS.test(n)).sort(); } catch { return undefined; }
  for (const name of names.reverse()) {
    const manifest = readManifest(path.join(root, name));
    if (typeof manifest !== 'string') return { dir: path.join(root, name), timestamp: name, fileCount: manifest.files.length };
  }
  return undefined;
}

function readManifest(dir: string): BackupManifest | string {
  const file = path.join(dir, 'backup.json');
  try {
    const st = fs.lstatSync(file);
    if (st.isSymbolicLink() || !st.isFile()) return 'manifest-not-a-file';
    if (st.size > BACKUP_JSON_MAX) return 'manifest-too-large';
    const m = JSON.parse(fs.readFileSync(file, 'utf8')) as BackupManifest;
    if (!m || !Array.isArray(m.files)) return 'manifest-invalid';
    return m;
  } catch { return 'manifest-unreadable'; }
}

export function relIsSafe(rel: unknown): rel is string {
  return typeof rel === 'string' && rel.length > 0 && !path.isAbsolute(rel) && !/^[A-Za-z]:/.test(rel)
    && !rel.split(/[\\/]/).some((seg) => seg === '..');
}

/** S6 on one stored file, shape and bounds from `lstat` alone (V12: no byte read); its returned path or a reason. */
function checkStored(ws: string, dir: string, f: BackupEntry, total: number): { path: string } | string {
  if (!relIsSafe(f.rel)) return 'unsafe-path';
  const c = checkContained(ws, path.join(dir, ...f.rel.split('/')), 'file', dir);
  if (!c.ok) return siteCode(S6_FILE, c.reason, f.rel, c.onDisk);
  if (!c.exists || !c.identity) return 'stored-file-missing';
  const size = Number(c.identity.size);
  if (size > MAX_FILE_BYTES || total + size > MAX_TOTAL_BYTES) return 'too-large';
  return size === f.size ? { path: c.path } : 'digest-mismatch';
}

/** S5 on one destination under the raw host base: a regular file or absent, every parent a real directory inside it. */
function checkDestination(ws: string, base: string, rel: string): WriteDestination | string {
  const c = checkContained(ws, path.join(base, ...rel.split('/')), 'file', base);
  return c.ok ? { path: c.path, exists: c.exists, rel } : siteCode(S5, c.reason, rel, c.onDisk);
}

function listStored(dir: string, base = dir, out: string[] = []): string[] {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    if (d.isDirectory() && !d.isSymbolicLink()) listStored(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

interface Verified { m: BackupManifest; base: string; stored: string[]; dests: WriteDestination[] }

/** S6 on the backup directory, then the `backup.json` checks; the manifest and the directory's returned path, or a reason. */
function verifyManifest(ws: string, host: QorLogicHost, dir: string): { m: BackupManifest; dir: string } | string {
  const d = checkContained(ws, dir, 'dir', backupsRoot(ws, host));
  if (!d.ok) return siteCode(S6_DIR, d.reason, wsRel(ws, dir), d.onDisk);
  if (!d.exists) return 'backup-dir-linked';
  const m = readManifest(d.path);
  if (typeof m === 'string') return m;
  if (m.base !== HOST_INSTALL_LAYOUTS[host].base) return 'base-mismatch';
  if (m.files.length > MAX_FILES) return 'too-many-files';
  if (m.manifestSha256 !== manifestDigest(m.files)) return 'manifest-digest-mismatch';
  return { m, dir: d.path };
}

/** R3: per file `relIsSafe`, S6 stored file, S5 destination; then the stored-set check and every digest. */
function verifyRestore(ws: string, host: QorLogicHost, dir: string): Verified | string {
  const checked = verifyManifest(ws, host, dir);
  if (typeof checked === 'string') return checked;
  const { m } = checked;
  const out: Verified = { m, base: path.join(ws, HOST_INSTALL_LAYOUTS[host].base), stored: [], dests: [] };
  let total = 0;
  for (const f of m.files) {
    const st = checkStored(ws, checked.dir, f, total);
    if (typeof st === 'string') return st;
    const dest = checkDestination(ws, out.base, f.rel);
    if (typeof dest === 'string') return dest;
    total += f.size; out.stored.push(st.path); out.dests.push(dest);
  }
  const listed = new Set(m.files.map((f) => f.rel));
  if (listStored(checked.dir).some((r) => r !== 'backup.json' && !listed.has(r))) return 'stored-file-not-listed';
  return out.stored.every((p, i) => sha(fs.readFileSync(p)) === m.files[i].sha256) ? out : 'digest-mismatch';
}

/** Test seams: the temp-name suffix source (default: 96 random bits) and a hook after each level made (N84). */
export interface RestoreOptions { tempSuffix?: () => string; authorized: ReadonlySet<string>; onAfterMkdir?: (dir: string) => void }
export type RestorePlan = { ok: true; destinations: WriteDestination[] } | { ok: false; error: string };
const randomSuffix = (): string => randomBytes(12).toString('hex');

function verifiedRestore(workspaceRoot: string, host: QorLogicHost, dir: string): Verified | string {
  try { return verifyRestore(workspaceRoot, host, dir); } catch { return 'unreadable'; }
}

/** LD5 Restore authorization: verify (no write) and list each absolute destination in manifest order. */
export function planRestore(workspaceRoot: string, host: QorLogicHost, dir: string): RestorePlan {
  const checked = verifiedRestore(workspaceRoot, host, dir);
  if (typeof checked === 'string') return { ok: false, error: `skill-restore-refused:${checked}` };
  return { ok: true, destinations: checked.dests };
}

/**
 * Restore exactly the authorized set after re-verifying everything; writes nothing on any refusal.
 * The receipt is the manifest's last entry, so it is restored after every skill file.
 */
export function restoreBackup(workspaceRoot: string, host: QorLogicHost, dir: string, opts?: RestoreOptions): RestoreResult {
  if (!(opts?.authorized instanceof Set)) return { ok: false, error: 'skill-restore-refused:unauthorized-destination' };
  const checked = verifiedRestore(workspaceRoot, host, dir);
  if (typeof checked === 'string') return { ok: false, error: `skill-restore-refused:${checked}` };
  if (!sameDestinationSet(opts.authorized, checked.dests.map((d) => d.path))) return { ok: false, error: 'skill-restore-refused:unauthorized-destination' };
  const suffix = opts.tempSuffix ?? randomSuffix;
  for (const [i, f] of checked.m.files.entries()) {
    const target = { ws: workspaceRoot, base: checked.base, baseRel: HOST_INSTALL_LAYOUTS[host].base, dest: checked.dests[i].path, stored: checked.stored[i] };
    const bad = writeRestored(target, f, suffix(), opts.onAfterMkdir);
    if (bad && typeof bad !== 'string') return { ok: false, error: `skill-restore-refused:${bad.refused}` };
    if (bad) return { ok: false, error: `skill-restore-failed:${bad}:${f.rel} (${i} of ${checked.m.files.length} restored)` };
  }
  return { ok: true, restored: checked.m.files.length };
}

interface RestoreTarget { ws: string; base: string; baseRel: string; dest: string; stored: string }

/** S5 per level (N84): the level (`dir`) and the destination (`file`, scope the raw host base); a refusal code or undefined. */
function levelRefusal(t: RestoreTarget, rel: string, dir: string): string | undefined {
  const lvl = checkContained(t.ws, dir, 'dir');
  if (!lvl.ok) return siteCode(S5, lvl.reason, rel, lvl.onDisk);
  const c = checkContained(t.ws, t.dest, 'file', t.base);
  return c.ok ? undefined : siteCode(S5, c.reason, rel, c.onDisk);
}

/** LD5: the host base and its parents one level at a time from the workspace root (each re-checked), exclusive temp file, rename, refuse a linked result, re-hash. */
function writeRestored(t: RestoreTarget, f: BackupEntry, suffix: string, onAfterMkdir?: (dir: string) => void): string | { refused: string } | undefined {
  const tmp = `${t.dest}.failsafe-restore-${suffix}`;
  let refused: string | undefined;
  const onLevel = (dir: string): boolean => { onAfterMkdir?.(dir); refused = levelRefusal(t, f.rel, dir); return refused === undefined; };
  try {
    if (!makeDirs(t.ws, `${t.baseRel}/${path.posix.dirname(f.rel)}`, undefined, onLevel)) return { refused: refused ?? 'destination-parent-linked' };
    refused = levelRefusal(t, f.rel, path.dirname(t.dest)); // before the temporary file is created
    if (refused) return { refused };
  } catch { return 'write-failed'; }
  const created = writeExclusive(tmp, fs.readFileSync(t.stored));
  if (created === 'temp-exists') return created; // a planted path is left exactly as found
  try {
    if (created) return created;
    fs.renameSync(tmp, t.dest);
    const st = fs.lstatSync(t.dest);
    if (st.isSymbolicLink() || !st.isFile()) return 'destination-linked';
    return sha(fs.readFileSync(t.dest)) === f.sha256 ? undefined : 'written-digest-mismatch';
  } catch { return 'write-failed'; } finally { removeIfPresent(tmp); }
}
