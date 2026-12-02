/**
 * #463 PR-2 (LD5, V8, V12): back up the receipt-listed skill files before a
 * consented install, and restore them only after verifying everything.
 * Containment reuses the receipt verifier's rule (`within`, `loadReceipt` and
 * its bounds). Backups live under `.failsafe/backups/qor-skills/<host>/<ts>/`
 * inside the workspace; `manifestSha256` detects corruption only, so restore's
 * defenses are containment in the workspace's own host root, the digest and
 * exact-set check of every stored file, the bounds and the user's confirmation.
 */

import { createHash, randomBytes } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { HOST_INSTALL_LAYOUTS, type QorLogicHost } from './hostLayouts';
import { loadReceipt, within, MAX_FILES, MAX_FILE_BYTES, MAX_TOTAL_BYTES } from './qorHostReceiptVerify';
import { makeDirs, mkdirOne, realDirChain, removeIfPresent, writeExclusive } from './skillBackupFs';
import type { RestoreDestination } from './restoreAuthorization';

export interface BackupEntry { rel: string; size: number; sha256: string }
export interface BackupManifest { host: string; base: string; files: BackupEntry[]; manifestSha256: string }
export type BackupResult = { ok: true; dir?: string; skipped: string[] } | { ok: false; error: string };
export type RestoreResult = { ok: true; restored: number } | { ok: false; error: string };

const BACKUP_JSON_MAX = 1024 * 1024;
const TS = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;
const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const manifestDigest = (files: BackupEntry[]): string =>
  sha(Buffer.from(JSON.stringify(files.map((f) => ({ rel: f.rel, size: f.size, sha256: f.sha256 })))));

export function backupsRoot(workspaceRoot: string, host: string): string {
  return path.join(workspaceRoot, '.failsafe', 'backups', 'qor-skills', host);
}

function hostRootFor(workspaceRoot: string, host: QorLogicHost): string | undefined {
  try {
    const root = fs.realpathSync(path.join(workspaceRoot, HOST_INSTALL_LAYOUTS[host].base));
    return within(fs.realpathSync(workspaceRoot), root) ? root : undefined;
  } catch { return undefined; }
}

/** Check one receipt-listed source; returns its entry, 'skip' when absent, or a refusal reason. */
function checkSource(p: unknown, base: string, total: number): BackupEntry | 'skip' | string {
  if (typeof p !== 'string' || !path.isAbsolute(p)) return 'not-absolute';
  if (!fs.existsSync(p)) return 'skip';
  const st = fs.lstatSync(p);
  if (st.isSymbolicLink() || !st.isFile()) return 'not-a-regular-file';
  if (!within(base, fs.realpathSync(p))) return 'outside-host-root';
  if (st.size > MAX_FILE_BYTES || total + st.size > MAX_TOTAL_BYTES) return 'too-large';
  return { rel: path.relative(base, fs.realpathSync(p)).split(path.sep).join('/'), size: st.size, sha256: '' };
}

/** LD5: copy the receipt-listed files before an install; refuse on any hostile entry. */
export function backupReceiptFiles(workspaceRoot: string, host: QorLogicHost, now: Date = new Date()): BackupResult {
  const layout = HOST_INSTALL_LAYOUTS[host];
  if (!layout || !fs.existsSync(path.join(workspaceRoot, layout.recordPath))) return { ok: true, skipped: [] };
  const loaded = loadReceipt(workspaceRoot, layout.base, path.join(workspaceRoot, layout.recordPath));
  if (!loaded.ok) return loaded.error === 'install-receipt-missing' ? { ok: true, skipped: [] } : { ok: false, error: 'skill-backup-refused:receipt-unreadable' };
  const listed = loaded.record?.files ?? [];
  if (listed.length + 1 > MAX_FILES) return { ok: false, error: 'skill-backup-refused:too-many-files' }; // +1: the receipt
  const files: BackupEntry[] = [];
  const skipped: string[] = [];
  let total = 0;
  for (const item of listed) {
    const r = checkSource(item?.path, loaded.base, total);
    if (r === 'skip') { skipped.push(String(item.path)); continue; }
    if (typeof r === 'string') return { ok: false, error: `skill-backup-refused:${r}` };
    total += r.size;
    files.push(r);
  }
  const rec = files.length > 0 ? checkSource(path.resolve(workspaceRoot, layout.recordPath), loaded.base, total) : 'skip';
  if (typeof rec === 'string' && rec !== 'skip') return { ok: false, error: `skill-backup-refused:receipt-${rec}` };
  if (typeof rec !== 'string') files.push(rec); // the receipt last, so restore writes it after every skill file
  return writeBackup(workspaceRoot, host, layout.base, loaded.base, files, skipped, now);
}

function writeBackup(
  workspaceRoot: string, host: string, layoutBase: string, base: string,
  files: BackupEntry[], skipped: string[], now: Date,
): BackupResult {
  if (files.length === 0) return { ok: true, skipped };
  const root = backupsRoot(workspaceRoot, host);
  const dir = path.join(root, now.toISOString().replace(/[:.]/g, '-'));
  try {
    if (!makeDirs(workspaceRoot, path.relative(workspaceRoot, root)) || !realDirChain(workspaceRoot, root)) return { ok: false, error: 'skill-backup-failed' };
    if (!mkdirOne(dir)) return { ok: false, error: 'skill-backup-refused:exists' }; // a fresh directory only, never one planted in advance
    const fresh = new Set([dir]);
    for (const f of files) {
      const data = fs.readFileSync(path.join(base, ...f.rel.split('/')));
      f.sha256 = sha(data);
      if (!makeDirs(dir, path.posix.dirname(f.rel), fresh)) return { ok: false, error: 'skill-backup-refused:nested-path-exists' };
      if (writeExclusive(path.join(dir, ...f.rel.split('/')), data)) return { ok: false, error: 'skill-backup-failed' };
    }
    const manifest: BackupManifest = { host, base: layoutBase, files, manifestSha256: manifestDigest(files) };
    if (writeExclusive(path.join(dir, 'backup.json'), Buffer.from(JSON.stringify(manifest, null, 1)))) return { ok: false, error: 'skill-backup-failed' };
    return { ok: true, dir, skipped };
  } catch { return { ok: false, error: 'skill-backup-failed' }; }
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

function relIsSafe(rel: unknown): rel is string {
  return typeof rel === 'string' && rel.length > 0 && !path.isAbsolute(rel) && !/^[A-Za-z]:/.test(rel)
    && !rel.split(/[\\/]/).some((seg) => seg === '..');
}

/** Shape and bounds of one stored file from `lstat` alone (V12: no byte read); a reason or undefined. */
function checkStored(dir: string, realDir: string, f: BackupEntry, total: number): string | undefined {
  if (!relIsSafe(f.rel)) return 'unsafe-path';
  const stored = path.join(dir, ...f.rel.split('/'));
  if (!fs.existsSync(stored)) return 'stored-file-missing';
  const st = fs.lstatSync(stored);
  if (st.isSymbolicLink() || !st.isFile()) return 'stored-not-a-file';
  if (st.size > MAX_FILE_BYTES || total + st.size > MAX_TOTAL_BYTES) return 'too-large';
  if (!within(realDir, fs.realpathSync(stored))) return 'stored-outside-backup';
  return st.size === f.size ? undefined : 'digest-mismatch';
}

const digestMatches = (dir: string, f: BackupEntry): boolean => sha(fs.readFileSync(path.join(dir, ...f.rel.split('/')))) === f.sha256;

function listStored(dir: string, base = dir, out: string[] = []): string[] {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    if (d.isDirectory() && !d.isSymbolicLink()) listStored(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

/** Destination is a regular file or absent, under a real parent within the host root. */
function checkDestination(hostRoot: string, rel: string): string | undefined {
  const dest = path.join(hostRoot, ...rel.split('/'));
  let parent = path.dirname(dest);
  while (!fs.existsSync(parent) && within(hostRoot, parent)) parent = path.dirname(parent);
  const pst = fs.lstatSync(parent);
  if (pst.isSymbolicLink() || !pst.isDirectory()) return 'destination-parent-linked';
  const real = fs.realpathSync(parent);
  if (real !== hostRoot && !within(hostRoot, real)) return 'destination-outside-host-root';
  if (fs.existsSync(dest)) {
    const st = fs.lstatSync(dest);
    if (st.isSymbolicLink() || !st.isFile()) return 'destination-not-a-file';
  }
  return undefined;
}

function verifyRestore(workspaceRoot: string, host: QorLogicHost, dir: string): { hostRoot: string; m: BackupManifest } | string {
  const hostRoot = hostRootFor(workspaceRoot, host);
  if (!hostRoot) return 'host-root-unresolved';
  if (!realDirChain(workspaceRoot, dir) || !fs.existsSync(dir)) return 'backup-dir-linked';
  const m = readManifest(dir);
  if (typeof m === 'string') return m;
  if (m.base !== HOST_INSTALL_LAYOUTS[host].base) return 'base-mismatch';
  if (m.files.length > MAX_FILES) return 'too-many-files';
  if (m.manifestSha256 !== manifestDigest(m.files)) return 'manifest-digest-mismatch';
  const realDir = fs.realpathSync(dir);
  let total = 0;
  for (const f of m.files) {
    const bad = checkStored(dir, realDir, f, total) ?? checkDestination(hostRoot, f.rel);
    if (bad) return bad;
    total += f.size;
  }
  const listed = new Set(m.files.map((f) => f.rel));
  if (listStored(dir).some((r) => r !== 'backup.json' && !listed.has(r))) return 'stored-file-not-listed';
  return m.files.every((f) => digestMatches(dir, f)) ? { hostRoot, m } : 'digest-mismatch';
}

/** Test seam: the temp-name suffix source (default: 96 random bits); `authorized`: the evaluated destination set. */
export interface RestoreOptions { tempSuffix?: () => string; authorized?: ReadonlySet<string> }
export type RestorePlan = { ok: true; destinations: RestoreDestination[] } | { ok: false; error: string };
const randomSuffix = (): string => randomBytes(12).toString('hex');

function verifiedRestore(workspaceRoot: string, host: QorLogicHost, dir: string): { hostRoot: string; m: BackupManifest } | string {
  try { return verifyRestore(workspaceRoot, host, dir); } catch { return 'unreadable'; }
}

const destinationsOf = (hostRoot: string, m: BackupManifest): RestoreDestination[] => m.files.map((f) => {
  const dest = path.join(hostRoot, ...f.rel.split('/'));
  return { path: dest, exists: fs.existsSync(dest), rel: f.rel };
});

/** The re-verified destination set must equal the evaluated set (it may not change between authorization and write). */
const sameSet = (authorized: ReadonlySet<string>, dests: RestoreDestination[]): boolean =>
  new Set(dests.map((d) => d.path)).size === authorized.size && dests.every((d) => authorized.has(d.path));

/** LD5 Restore authorization: verify (no write) and list each absolute destination in manifest order. */
export function planRestore(workspaceRoot: string, host: QorLogicHost, dir: string): RestorePlan {
  const checked = verifiedRestore(workspaceRoot, host, dir);
  if (typeof checked === 'string') return { ok: false, error: `skill-restore-refused:${checked}` };
  return { ok: true, destinations: destinationsOf(checked.hostRoot, checked.m) };
}

/**
 * Restore a backup after verifying everything; writes nothing on any refusal.
 * The receipt is the manifest's last entry, so it is restored after every skill file.
 */
export function restoreBackup(workspaceRoot: string, host: QorLogicHost, dir: string, opts: RestoreOptions = {}): RestoreResult {
  const checked = verifiedRestore(workspaceRoot, host, dir);
  if (typeof checked === 'string') return { ok: false, error: `skill-restore-refused:${checked}` };
  const { hostRoot, m } = checked;
  if (opts.authorized && !sameSet(opts.authorized, destinationsOf(hostRoot, m))) return { ok: false, error: 'skill-restore-refused:unauthorized-destination' };
  const suffix = opts.tempSuffix ?? randomSuffix;
  for (const [i, f] of m.files.entries()) {
    const bad = writeRestored(hostRoot, dir, f, suffix());
    if (bad) return { ok: false, error: `skill-restore-failed:${bad}:${f.rel} (${i} of ${m.files.length} restored)` };
  }
  return { ok: true, restored: m.files.length };
}

/** LD5: exclusive temp file, rename, refuse a linked result, then re-hash against the manifest digest. */
function writeRestored(hostRoot: string, dir: string, f: BackupEntry, suffix: string): string | undefined {
  const dest = path.join(hostRoot, ...f.rel.split('/'));
  const tmp = `${dest}.failsafe-restore-${suffix}`;
  try { if (!makeDirs(hostRoot, path.posix.dirname(f.rel))) return 'destination-parent-linked'; } catch { return 'write-failed'; }
  const created = writeExclusive(tmp, fs.readFileSync(path.join(dir, ...f.rel.split('/'))));
  if (created === 'temp-exists') return created; // a planted path is left exactly as found
  try {
    if (created) return created;
    fs.renameSync(tmp, dest);
    const st = fs.lstatSync(dest);
    if (st.isSymbolicLink() || !st.isFile()) return 'destination-linked';
    return sha(fs.readFileSync(dest)) === f.sha256 ? undefined : 'written-digest-mismatch';
  } catch { return 'write-failed'; } finally { removeIfPresent(tmp); }
}
