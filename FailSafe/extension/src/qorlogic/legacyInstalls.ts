/**
 * #463 PR-2 (LD5, program LD15): classify existing Qor-logic installs without
 * executing, importing or writing anything. External detection reads
 * `qor_logic-<v>.dist-info/METADATA` from the site-packages beside a
 * `qor-logic` entry point, as pip lays them out; host receipts are compared
 * with the embedded (or external) package's variant files by sha256.
 */

import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { HOST_INSTALL_LAYOUTS, MIN_QOR_LOGIC_VERSION, type QorLogicHost } from './hostLayouts';
import { verifyHostInstallReceipt } from './qorHostReceiptVerify';
import { readInstallRecord } from './qorLogicInstallRecord';
import { compareVersions } from './qorVersion';
import type { EmbeddedRuntime } from './embeddedRuntime';

export interface ExternalInstall { path: string; version: string; sitePackages?: string }
export interface HostLegacy {
  state: 'equal' | 'below' | 'above' | 'unknown' | 'not-installed';
  version?: string;
  reason?: string;
  backup?: { timestamp: string; fileCount: number };
}
export interface LegacyClassification { external: ExternalInstall | null; hosts: Record<string, HostLegacy> }
export interface DetectOptions { pathEnv?: string; pythonPathHint?: string; platform?: NodeJS.Platform }

const METADATA_MAX = 64 * 1024;
const sha = (p: string): string => createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function sitePackagesCandidates(binDir: string): string[] {
  const up = path.dirname(binDir);
  const lib = path.join(up, 'lib');
  const posix = fs.existsSync(lib) ? fs.readdirSync(lib).filter((d) => /^python3(\.\d+)?$/.test(d))
    .flatMap((d) => [path.join(lib, d, 'site-packages'), path.join(lib, d, 'dist-packages')]) : [];
  return [path.join(up, 'Lib', 'site-packages'), path.join(up, 'site-packages'), ...posix];
}

function readMetadataVersion(sitePackages: string): string | undefined {
  let dirs: string[];
  try { dirs = fs.readdirSync(sitePackages).filter((d) => /^qor_logic-.+\.dist-info$/.test(d)); } catch { return undefined; }
  for (const d of dirs) {
    const file = path.join(sitePackages, d, 'METADATA');
    try {
      const st = fs.statSync(file);
      if (!st.isFile() || st.size > METADATA_MAX) return 'unknown';
      const m = /^Version:\s*(\S+)/m.exec(fs.readFileSync(file, 'utf8'));
      if (m) return m[1];
    } catch { /* unreadable: keep looking */ }
  }
  return undefined;
}

/** The install an existing entry point belongs to, from the site-packages beside it. */
function installFor(entry: string): ExternalInstall {
  for (const sp of sitePackagesCandidates(path.dirname(fs.realpathSync(entry)))) {
    const version = readMetadataVersion(sp);
    if (version) return { path: entry, version, sitePackages: sp };
  }
  return { path: entry, version: 'unknown' };
}

/** First `qor-logic` entry point on PATH (or beside the pythonPath hint), never executed. */
export function detectExternalInstall(opts: DetectOptions = {}): ExternalInstall | null {
  const platform = opts.platform ?? process.platform;
  const names = platform === 'win32' ? ['qor-logic.exe', 'qor-logic'] : ['qor-logic'];
  const dirs = (opts.pathEnv ?? process.env.PATH ?? '').split(platform === 'win32' ? ';' : ':').filter(Boolean);
  if (opts.pythonPathHint) dirs.push(path.dirname(opts.pythonPathHint));
  for (const dir of dirs) {
    const name = names.find((n) => fs.existsSync(path.join(dir, n)));
    if (name) return installFor(path.join(dir, name));
  }
  return null;
}

export function embeddedSitePackages(runtime: EmbeddedRuntime): string {
  return runtime.target.startsWith('win32')
    ? path.join(runtime.root, 'Lib', 'site-packages')
    : path.join(runtime.root, 'lib', 'python3.11', 'site-packages');
}

/** True when every receipt-listed file equals the same relative file in the variant dir. */
function matchesVariant(base: string, files: { path: string; sha256: string }[], variantDir: string): boolean {
  if (!fs.existsSync(variantDir) || files.length === 0) return false;
  return files.every((f) => {
    const rel = path.relative(base, f.path);
    const candidate = path.join(variantDir, rel);
    return !rel.startsWith('..') && fs.existsSync(candidate) && sha(candidate) === f.sha256;
  });
}

function classifyHost(workspaceRoot: string, host: QorLogicHost, runtime: EmbeddedRuntime | undefined, external: ExternalInstall | null): HostLegacy {
  const layout = HOST_INSTALL_LAYOUTS[host];
  if (!fs.existsSync(path.join(workspaceRoot, layout.recordPath))) return { state: 'not-installed' };
  if (!verifyHostInstallReceipt(workspaceRoot, host).ok) return { state: 'unknown', reason: 'receipt-unverifiable' };
  const record = readInstallRecord(workspaceRoot, host);
  const base = fs.realpathSync(path.join(workspaceRoot, layout.base));
  const files = (record?.files ?? []).map((f) => ({ path: f.path, sha256: f.sha256 }));
  if (runtime && matchesVariant(base, files, path.join(embeddedSitePackages(runtime), 'qor', 'dist', 'variants', host))) {
    return { state: 'equal', version: runtime.qorLogic };
  }
  if (external?.sitePackages && external.version !== 'unknown'
    && matchesVariant(base, files, path.join(external.sitePackages, 'qor', 'dist', 'variants', host))) {
    if (compareVersions(external.version, MIN_QOR_LOGIC_VERSION) < 0) {
      return { state: 'below', version: external.version, reason: 'below-readable-floor' };
    }
    const cmp = compareVersions(external.version, runtime?.qorLogic ?? external.version);
    if (cmp === 0) return { state: 'equal', version: external.version };
    return { state: cmp < 0 ? 'below' : 'above', version: external.version };
  }
  return { state: 'unknown' };
}

let memoExternal: { key: string; value: ExternalInstall | null } | undefined;

/** Classify every built-in host; external detection is memoized per activation. */
export function classifyLegacyInstalls(
  workspaceRoot: string, runtime: EmbeddedRuntime | undefined, opts: DetectOptions = {},
): LegacyClassification {
  const key = JSON.stringify([opts.pathEnv ?? process.env.PATH ?? '', opts.pythonPathHint ?? '']);
  if (!memoExternal || memoExternal.key !== key) memoExternal = { key, value: detectExternalInstall(opts) };
  const external = memoExternal.value;
  const hosts: Record<string, HostLegacy> = {};
  for (const host of Object.keys(HOST_INSTALL_LAYOUTS) as QorLogicHost[]) {
    try { hosts[host] = classifyHost(workspaceRoot, host, runtime, external); } catch { hosts[host] = { state: 'unknown', reason: 'receipt-unverifiable' }; }
  }
  return { external, hosts };
}
