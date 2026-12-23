/**
 * #463 PR-2 (LD15; LD18 S3, S4, S3/S4-post): install authorization. The installer's write set is predicted as the
 * frozen `qor/install.py` computes it, every destination is contained (S3/S4) and evaluated before the first write,
 * and after the child exits every receipt-listed path must be contained (S3/S4-post) and inside the authorized set.
 * No `vscode` import (`test:node` loads it).
 */

import * as fs from 'fs';
import * as path from 'path';
import type { EmbeddedRuntime } from './embeddedRuntime';
import { HOST_INSTALL_LAYOUTS, type QorLogicHost } from './hostLayouts';
import { embeddedSitePackages } from './legacyInstalls';
import { loadReceipt, MAX_FILES } from './qorHostReceiptVerify';
import { checkContained, listedLabel, rebase, siteCode, type CodeTable } from './containment';
import { relIsSafe } from './skillBackups';
import { planBackup, type BackupPlan } from './skillBackupPlan';
import { authorizeWrites, destinationKey, sameDestinationSet, type WriteDestination, type WriteGate } from './writeAuthorization';

export type InstallPlan = { ok: true; destinations: WriteDestination[] } | { ok: false; error: string };
export type SkillInstallAuthorization =
  | { ok: true; backupPlan?: BackupPlan; backupAuthorized?: ReadonlySet<string>; installDestinations: WriteDestination[]; installAuthorized: ReadonlySet<string> }
  | { ok: false; error: string };

const MANIFEST_MAX = 1024 * 1024;
const INVALID = 'skill-install-refused:variant-manifest-invalid';
const S3: CodeTable = { 'link-in-chain': 'destination-parent-linked:<rel>', 'not-a-directory': 'destination-parent-linked:<rel>',
  'not-a-file': 'destination-not-a-file:<rel>', hardlinked: 'destination-hardlinked:<rel>', 'outside-root': 'destination-redirected:<rel>', redirected: 'destination-redirected:<rel>' };
const POST: CodeTable = { hardlinked: 'skill-install-hardlinked-write:<rel>', 'link-in-chain': 'skill-install-linked-write:<rel>', 'not-a-directory': 'skill-install-linked-write:<rel>',
  'not-a-file': 'skill-install-not-a-file-write:<rel>', 'outside-root': 'skill-install-redirected-write:<rel>', redirected: 'skill-install-redirected-write:<rel>',
  'unsafe-name': 'skill-install-redirected-write:<rel>', 'canonicalization-failed': 'skill-install-failed:canonicalization-failed:<rel>',
  'stat-failed': 'skill-install-failed:stat-failed:<rel>', 'case-mismatch': 'skill-install-case-mismatch-write:<rel>:<onDisk>', absent: 'skill-install-missing-write:<rel>' };
const wsRel = (ws: string, p: string): string => path.relative(ws, p).split(path.sep).join('/');

/** The variant manifest's `install_rel_path`s (bounded, regular file, safe paths), or undefined when invalid. */
function variantPaths(vdir: string): string[] | undefined {
  try {
    const file = path.join(vdir, 'manifest.json');
    const st = fs.lstatSync(file);
    if (st.isSymbolicLink() || !st.isFile() || st.size > MANIFEST_MAX) return undefined;
    const files = (JSON.parse(fs.readFileSync(file, 'utf8')) as { files?: unknown })?.files;
    if (!Array.isArray(files) || files.length > MAX_FILES) return undefined;
    const rels = files.map((f) => (f as { install_rel_path?: unknown } | null)?.install_rel_path);
    return rels.every((r) => relIsSafe(r)) ? (rels as string[]) : undefined;
  } catch { return undefined; }
}

/** S3/S4 on one predicted destination: its returned path and planning-time existence, or a refusal. */
function containDestination(ws: string, base: string, dest: string): WriteDestination | string {
  const c = checkContained(ws, dest, 'file', base);
  const rel = wsRel(ws, path.resolve(dest));
  return c.ok ? { path: c.path, exists: c.exists, rel } : `skill-install-refused:${siteCode(S3, c.reason, rel, c.onDisk)}`;
}

/** LD15 step (3): the predicted write set in manifest order, the receipt last when anything is installed. */
export function planInstallDestinations(rt: EmbeddedRuntime, workspaceRoot: string, host: QorLogicHost): InstallPlan {
  const layout = HOST_INSTALL_LAYOUTS[host];
  const vdir = path.join(embeddedSitePackages(rt), 'qor', 'dist', 'variants', host);
  const rels = layout ? variantPaths(vdir) : undefined;
  if (!rels) return { ok: false, error: INVALID };
  const base = path.join(workspaceRoot, layout.base);
  const targets: string[] = [];
  for (const rel of rels) {
    const prefix = Object.keys(layout.installMap).find((p) => rel.startsWith(p));
    if (!prefix || !fs.existsSync(path.join(vdir, ...rel.split('/')))) continue; // skipped as qor/install.py line 78 skips it
    targets.push(path.join(workspaceRoot, layout.installMap[prefix], ...rel.slice(prefix.length).split('/')));
  }
  if (targets.length > 0) targets.push(path.join(workspaceRoot, layout.recordPath));
  const destinations: WriteDestination[] = [];
  for (const target of targets) {
    const d = containDestination(workspaceRoot, base, target);
    if (typeof d === 'string') return { ok: false, error: d };
    destinations.push(d);
  }
  return { ok: true, destinations };
}

/** LD15 steps (2)-(5): plan the install and the backup of every file it replaces (B417; a backup refusal is reported first), then evaluate the backup set and the install set; no write. */
export async function authorizeSkillInstall(
  gate: WriteGate, workspaceRoot: string, rt: EmbeddedRuntime, host: QorLogicHost, now: () => string, timeoutMs?: number,
): Promise<SkillInstallAuthorization> {
  const install = planInstallDestinations(rt, workspaceRoot, host);
  const replaced = install.ok ? install.destinations.filter((d) => d.exists).map((d) => d.path) : [];
  const backup = planBackup(workspaceRoot, host, new Date(), replaced);
  if (!backup.ok) return backup;
  if (!install.ok) return install;
  let backupAuthorized: ReadonlySet<string> | undefined;
  if (backup.plan) {
    const auth = await authorizeWrites(gate, 'skill-backup', backup.plan.destinations, now, timeoutMs);
    if (!auth.ok) return auth;
    backupAuthorized = auth.authorized;
  }
  const auth = await authorizeWrites(gate, 'skill-install', install.destinations, now, timeoutMs);
  if (!auth.ok) return auth;
  return { ok: true, backupPlan: backup.plan, backupAuthorized, installDestinations: install.destinations, installAuthorized: auth.authorized };
}

/** LD15 step (6a): the re-plan's refusal, `destination-set-changed` when its set or any `exists` differs, else undefined. */
export function destinationSetChanged(rt: EmbeddedRuntime, workspaceRoot: string, host: QorLogicHost, granted: { installDestinations: WriteDestination[]; installAuthorized: ReadonlySet<string> }): string | undefined {
  const replan = planInstallDestinations(rt, workspaceRoot, host);
  if (!replan.ok) return replan.error;
  const planned = new Map(granted.installDestinations.map((d) => [destinationKey(d.path), d.exists]));
  const same = sameDestinationSet(granted.installAuthorized, replan.destinations.map((d) => d.path))
    && replan.destinations.every((d) => planned.get(destinationKey(d.path)) === d.exists);
  return same ? undefined : 'skill-install-refused:destination-set-changed';
}

/** (8c) S3-post on one receipt-listed entry: its returned path, or the host's failure code. */
function postEntry(ws: string, base: string, p: string): { path: string; rel: string } | string {
  const rb = rebase(ws, p);
  if (!rb.ok) return siteCode(POST, rb.reason, listedLabel(p), rb.onDisk);
  const target = path.join(ws, rb.rel);
  const rel = wsRel(ws, path.resolve(target));
  const c = checkContained(ws, target, 'file', base);
  if (!c.ok) return siteCode(POST, c.reason, rel, c.onDisk);
  return c.exists ? { path: c.path, rel } : siteCode(POST, 'absent', rel);
}

/** LD15 (8b)-(8c): S4-post on the receipt, its bounded load, S3-post on every entry, then membership over all entries. */
export function unauthorizedWrite(workspaceRoot: string, host: QorLogicHost, authorized: ReadonlySet<string>): string | undefined {
  const layout = HOST_INSTALL_LAYOUTS[host];
  if (!layout) return 'install-receipt-integrity-failed';
  const base = path.join(workspaceRoot, layout.base);
  const recordPath = path.join(workspaceRoot, layout.recordPath);
  const rc = checkContained(workspaceRoot, recordPath, 'file', base);
  if (!rc.ok) return siteCode(POST, rc.reason, wsRel(workspaceRoot, recordPath), rc.onDisk);
  if (!rc.exists) return 'install-receipt-missing';
  const loaded = loadReceipt(workspaceRoot, layout.base, recordPath);
  if (!loaded.ok) return loaded.error;
  const files: unknown[] | undefined = loaded.record?.files;
  const paths = (files ?? []).map((e) => (e && typeof e === 'object' ? (e as { path?: unknown }).path : undefined));
  if (!files || files.length > MAX_FILES || paths.some((p) => typeof p !== 'string' || !path.isAbsolute(p))) return 'install-receipt-integrity-failed';
  const written: { path: string; rel: string }[] = [];
  for (const p of paths as string[]) {
    const entry = postEntry(workspaceRoot, base, p);
    if (typeof entry === 'string') return entry;
    written.push(entry);
  }
  const outside = written.filter((w) => !authorized.has(destinationKey(w.path))).map((w) => w.rel);
  return outside.length > 0 ? `skill-install-unauthorized-write:${outside.join(',')}` : undefined;
}
