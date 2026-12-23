/** #463 PR-2 (LD16; LD18 S1, S2, S2-receipt): the backup half of skill backups. `planBackup` takes the receipt-listed files and
 * every existing file the install will replace (B417), and checks every source and target with no write; `writePlannedBackup`
 * writes exactly the authorized set, re-checking every source before its first mkdir and again immediately before reading it (N64, N70). */

import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { HOST_INSTALL_LAYOUTS, type QorLogicHost } from './hostLayouts';
import { loadReceipt, MAX_FILES, MAX_FILE_BYTES, MAX_TOTAL_BYTES } from './qorHostReceiptVerify';
import { checkContained, listedLabel, lstatOrAbsent, rebase, siteCode, type CodeTable, type Identity } from './containment';
import { backupsRoot, manifestDigest, type BackupEntry, type BackupManifest, type BackupResult } from './skillBackups';
import { makeDirs, mkdirOne, writeExclusive } from './skillBackupFs';
import { sameDestinationSet, type WriteDestination } from './writeAuthorization';

export interface BackupSource { path: string; identity: Identity }
export interface BackupPlan { workspaceRoot: string; host: string; layoutBase: string; base: string; dir: string; files: BackupEntry[]; sources: BackupSource[]; destinations: WriteDestination[] }
/** Test seams (like `tempSuffix`): after each directory level is made, and before each source's pre-read re-check. */
export interface BackupSeams { onAfterMkdir?: (dir: string) => void; onBeforeSourceRead?: (rel: string, index: number) => void }
export type PlannedBackup = { ok: true; plan?: BackupPlan; skipped: string[] } | { ok: false; error: string };
const LINKED = 'receipt-parent-linked:<rel>', REDIRECTED = 'receipt-redirected:<rel>', UNREADABLE = 'receipt-unreadable';
const RECEIPT: CodeTable = { hardlinked: 'receipt-hardlinked:<rel>', 'not-a-file': 'receipt-not-a-file:<rel>', 'link-in-chain': LINKED, 'not-a-directory': LINKED, 'outside-root': REDIRECTED,
  redirected: REDIRECTED, 'case-mismatch': 'receipt-case-mismatch:<rel>:<onDisk>', 'stat-failed': UNREADABLE, 'canonicalization-failed': UNREADABLE, 'unsafe-name': UNREADABLE, exists: UNREADABLE };
const SOURCE: CodeTable = { 'link-in-chain': 'source-parent-linked:<rel>', 'not-a-directory': 'source-parent-linked:<rel>', 'not-a-file': 'not-a-regular-file', hardlinked: 'source-hardlinked', 'outside-root': 'outside-host-root', redirected: 'outside-host-root' };
const DIR: CodeTable = { 'link-in-chain': 'backup-dir-linked', 'not-a-directory': 'backup-dir-linked', 'not-a-file': 'backup-dir-linked', hardlinked: 'backup-dir-linked', 'outside-root': 'backup-dir-redirected', redirected: 'backup-dir-redirected', exists: 'exists' };
const refuse = (code: string): { ok: false; error: string } => ({ ok: false, error: `skill-backup-refused:${code}` });
const wsRel = (ws: string, p: string): string => path.relative(ws, p).split(path.sep).join('/');
const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
/** The pure destination list planning and writing share (N58): each file in manifest order, then backup.json. */
export function backupDestinations(dir: string, files: readonly BackupEntry[]): WriteDestination[] {
  return [...files.map((f) => ({ path: path.join(dir, ...f.rel.split('/')), exists: false, rel: f.rel })), { path: path.join(dir, 'backup.json'), exists: false, rel: 'backup.json' }];
}
/** S2 source (and the receipt as the last source): an entry, 'skip' when absent, or a refusal code. */
function checkSource(ws: string, base: string, p: unknown, total: number): { entry: BackupEntry; src: BackupSource } | string {
  if (typeof p !== 'string' || !path.isAbsolute(p)) return 'not-absolute';
  const rb = rebase(ws, p); if (!rb.ok) return siteCode(SOURCE, rb.reason, listedLabel(p), rb.onDisk);
  const c = checkContained(ws, path.join(ws, rb.rel), 'file', base);
  if (!c.ok) return siteCode(SOURCE, c.reason, wsRel(ws, path.join(path.resolve(ws), rb.rel)), c.onDisk);
  if (!c.exists || !c.identity) return 'skip';
  const size = Number(c.identity.size); if (size > MAX_FILE_BYTES || total + size > MAX_TOTAL_BYTES) return `too-large:${wsRel(ws, c.path)}`;
  const rel = path.relative(base, c.path).split(path.sep).join('/');
  return rel.split('/').includes('..') ? 'outside-host-root' : { entry: { rel, size, sha256: '' }, src: { path: c.path, identity: c.identity } };
}
/** I2a and I2b: the receipt's contained path, 'absent', or a refusal code. */
function checkReceipt(ws: string, base: string, rp: string): { path: string } | string {
  try { if (!lstatOrAbsent(rp)) return 'absent'; } catch { return UNREADABLE; }
  const c = checkContained(ws, rp, 'file', base); if (!c.ok) return siteCode(RECEIPT, c.reason, wsRel(ws, rp), c.onDisk);
  return c.exists ? { path: c.path } : 'absent';
}
/** The receipt's entries; none when it is absent or has no `files` array (N105: I8b refuses that one post-install). */
function listedEntries(ws: string, layoutBase: string, receipt: { path: string } | string): unknown[] | string {
  if (typeof receipt === 'string') return receipt === 'absent' ? [] : receipt;
  const loaded = loadReceipt(ws, layoutBase, receipt.path);
  if (!loaded.ok) return loaded.error === 'install-receipt-missing' ? [] : UNREADABLE;
  return loaded.record?.files ?? [];
}
/** I2d: every receipt-listed source in order, every other file the install replaces (B417), then the receipt itself (last, so restore writes it after every skill file). */
function collectSources(ws: string, base: string, listed: unknown[], replaced: readonly string[], rp: string): { files: BackupEntry[]; sources: BackupSource[]; skipped: string[] } | string {
  const out = { files: [] as BackupEntry[], sources: [] as BackupSource[], skipped: [] as string[] };
  const listedPaths = listed.map((item) => (item as { path?: unknown } | null)?.path);
  const planned = new Set([path.resolve(rp)]);
  let total = 0;
  for (const [i, p] of [...listedPaths, ...replaced].entries()) {
    // Left out: a destination planned already, compared exactly (folded case could match a look-alike name); a repeated receipt entry still refuses at authorization.
    if (i >= listed.length && planned.has(String(p))) continue;
    const r = checkSource(ws, base, p, total);
    if (r === 'skip') { out.skipped.push(String(p)); continue; }
    if (typeof r === 'string') return r;
    total += r.entry.size; out.files.push(r.entry); out.sources.push(r.src); planned.add(r.src.path);
  }
  const rec = out.files.length > 0 ? checkSource(ws, base, rp, total) : 'skip';
  if (typeof rec === 'string') return rec === 'skip' ? out : `receipt-${rec}`;
  out.files.push(rec.entry); out.sources.push(rec.src); return out;
}
/** I2e and the pre-pass: S1 on `plan.dir` and S2 on every backup file; a code or undefined. */
function checkTargets(plan: BackupPlan): string | undefined {
  const d = checkContained(plan.workspaceRoot, plan.dir, 'dir', backupsRoot(plan.workspaceRoot, plan.host));
  if (!d.ok) return siteCode(DIR, d.reason, wsRel(plan.workspaceRoot, plan.dir), d.onDisk);
  if (d.exists) return 'exists';
  for (const dest of plan.destinations) { const c = checkContained(plan.workspaceRoot, dest.path, 'new-file', plan.dir); if (!c.ok) return siteCode(DIR, c.reason, wsRel(plan.workspaceRoot, dest.path), c.onDisk); }
  return undefined;
}
/** LD16: the receipt-listed files, the existing files in `replaced` (absolute install destinations) and the backup targets, checked with no write. */
export function planBackup(workspaceRoot: string, host: QorLogicHost, now: Date = new Date(), replaced: readonly string[] = []): PlannedBackup {
  const layout = HOST_INSTALL_LAYOUTS[host]; if (!layout) return { ok: true, skipped: [] };
  const base = path.join(workspaceRoot, layout.base);
  const recordPath = path.join(workspaceRoot, layout.recordPath);
  const listed = listedEntries(workspaceRoot, layout.base, checkReceipt(workspaceRoot, base, recordPath));
  if (typeof listed === 'string') return refuse(listed);
  if (listed.length + 1 > MAX_FILES) return refuse('too-many-files'); // +1: the receipt
  const found = collectSources(workspaceRoot, base, listed, replaced, recordPath);
  if (typeof found === 'string') return refuse(found);
  if (found.files.length > MAX_FILES) return refuse('too-many-files'); // restore refuses more
  if (found.files.length === 0) return { ok: true, skipped: found.skipped };
  const dir = path.join(backupsRoot(workspaceRoot, host), now.toISOString().replace(/[:.]/g, '-'));
  const plan: BackupPlan = { workspaceRoot, host, layoutBase: layout.base, base, dir, files: found.files, sources: found.sources, destinations: backupDestinations(dir, found.files) };
  const bad = checkTargets(plan); return bad ? refuse(bad) : { ok: true, plan, skipped: found.skipped };
}
/** The re-check of one source against its plan (present, regular, not linked, nlink 1, real chain, planned size). */
function sourceChanged(plan: BackupPlan, i: number): string | undefined {
  const c = checkContained(plan.workspaceRoot, plan.sources[i].path, 'file', plan.base);
  return c.ok && c.exists && c.identity?.size === plan.sources[i].identity.size ? undefined : `source-changed:${wsRel(plan.workspaceRoot, plan.sources[i].path)}`;
}
/** The pre-read re-check, then exactly the planned bytes through a descriptor whose identity equals the planned one (N70). */
function readSource(plan: BackupPlan, i: number): Buffer | string {
  const { path: src, identity: id } = plan.sources[i], changed = `source-changed:${wsRel(plan.workspaceRoot, src)}`;
  if (sourceChanged(plan, i)) return changed; // pre-read re-check
  let fd: number; try { fd = fs.openSync(src, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0)); } catch { return changed; }
  try {
    const st = fs.fstatSync(fd, { bigint: true });
    if (st.size !== id.size || (id.ino === 0n ? st.mtimeNs !== id.mtimeNs : st.dev !== id.dev || st.ino !== id.ino)) return changed; // identity
    const buf = Buffer.alloc(Number(id.size)); let off = 0;
    for (let n = 1; off < buf.length && n > 0; off += n) n = fs.readSync(fd, buf, off, buf.length - off, off);
    return off === buf.length ? buf : changed; // the file got shorter while it was read
  } finally { fs.closeSync(fd); }
}
/** A per-level re-check (N84) of `dir` and the remaining `target`; the first failure's code is kept in `fail`. */
function levelCheck(plan: BackupPlan, seams: BackupSeams, target: string, kind: 'dir' | 'new-file', fail: { code?: string }) {
  return (dir: string): boolean => {
    seams.onAfterMkdir?.(dir);
    for (const [p, k] of [[dir, 'dir'], [target, kind]] as const) {
      const c = checkContained(plan.workspaceRoot, p, k); if (!c.ok) { fail.code = siteCode(DIR, c.reason, wsRel(plan.workspaceRoot, p), c.onDisk); return false; }
    }
    return true;
  };
}
/** S1: the backups root one level at a time, then the fresh timestamp directory; a code or undefined. */
function createBackupDir(plan: BackupPlan, seams: BackupSeams): string | undefined {
  const fail: { code?: string } = {}, rel = path.relative(plan.workspaceRoot, backupsRoot(plan.workspaceRoot, plan.host));
  if (!makeDirs(plan.workspaceRoot, rel, undefined, levelCheck(plan, seams, plan.dir, 'dir', fail))) return fail.code ?? 'backup-dir-linked';
  if (!mkdirOne(plan.dir)) return 'exists'; // a fresh directory only, never one planted in advance
  return levelCheck(plan, seams, plan.dir, 'dir', fail)(plan.dir) ? undefined : fail.code;
}
/** Copy every planned source into the fresh directory, nested levels re-checked; a refusal or failure, else undefined. */
function copySources(plan: BackupPlan, dests: WriteDestination[], seams: BackupSeams): BackupResult | undefined {
  const fresh = new Set([plan.dir]);
  for (const [i, f] of plan.files.entries()) {
    seams.onBeforeSourceRead?.(f.rel, i);
    const data = readSource(plan, i); if (typeof data === 'string') return refuse(data);
    f.sha256 = sha(data); const fail: { code?: string } = {};
    if (!makeDirs(plan.dir, path.posix.dirname(f.rel), fresh, levelCheck(plan, seams, dests[i].path, 'new-file', fail))) return refuse(fail.code ?? 'nested-path-exists');
    if (writeExclusive(dests[i].path, data)) return { ok: false, error: 'skill-backup-failed' };
  }
  return undefined;
}
/** LD16: write exactly the authorized set; refuses before its first mkdir unless the re-derived set is authorized. */
export function writePlannedBackup(plan: BackupPlan, authorized: ReadonlySet<string> | undefined, seams: BackupSeams = {}): BackupResult {
  const dests = backupDestinations(plan.dir, plan.files);
  if (!(authorized instanceof Set) || !sameDestinationSet(authorized, dests.map((d) => d.path))) return refuse('unauthorized-destination');
  const pre = checkTargets(plan) ?? plan.sources.map((_, i) => sourceChanged(plan, i)).find((x) => x); if (pre) return refuse(pre); // pre-pass
  try {
    const made = createBackupDir(plan, seams); if (made) return refuse(made);
    const copied = copySources(plan, dests, seams); if (copied) return copied;
    const manifest: BackupManifest = { host: plan.host, base: plan.layoutBase, files: plan.files, manifestSha256: manifestDigest(plan.files) };
    if (writeExclusive(path.join(plan.dir, 'backup.json'), Buffer.from(JSON.stringify(manifest, null, 1)))) return { ok: false, error: 'skill-backup-failed' };
    return { ok: true, dir: plan.dir, skipped: [] };
  } catch { return { ok: false, error: 'skill-backup-failed' }; }
}
