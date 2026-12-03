/**
 * #463 PR-2 (LD1, LD2): find and verify the embedded Qor-logic runtime that
 * the platform VSIX ships under `runtime/`, and build its isolated argv.
 * Nothing here spawns; spawns go through embeddedRun.ts.
 */

import * as fs from 'fs';
import * as path from 'path';
import { MANIFEST_NAME, problemPath, verifyTree, type RuntimeManifest } from './embeddedRuntimeVerify';

export interface EmbeddedRuntime {
  readonly root: string;
  readonly command: string;
  readonly launcherDir: string;
  readonly python: string;
  readonly qorLogic: string;
  readonly target: string;
}

export type ExtensionModeName = 'production' | 'development' | 'test';

export interface ResolveEmbeddedRuntimeOptions {
  extensionPath: string;
  mode: ExtensionModeName;
  env: Record<string, string | undefined>;
  workspaceFolders: ReadonlyArray<string>;
  platform?: NodeJS.Platform;
  arch?: string;
}

export const RUNTIME_DIR_VARIABLE = 'FAILSAFE_EMBEDDED_RUNTIME_DIR';
const BUILD_HINT = 'node scripts/package-target.cjs <target> --with-runtime';

/** PR-1 targets: win32-*, darwin-*, linux-* (glibc) and alpine-* (musl). */
export function hostTarget(platform: NodeJS.Platform = process.platform, arch: string = process.arch): string {
  if (platform !== 'linux') return `${platform}-${arch}`;
  const report = process.report?.getReport() as { header?: { glibcVersionRuntime?: string } } | undefined;
  return `${report?.header?.glibcVersionRuntime ? 'linux' : 'alpine'}-${arch}`;
}

function insideAny(candidate: string, folders: ReadonlyArray<string>, platform: NodeJS.Platform): boolean {
  const fold = (p: string): string => (platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));
  const c = fold(candidate);
  return folders.some((f) => {
    const rel = path.relative(fold(f), c);
    return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));
  });
}

const real = (p: string): string => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };

/** Development/test roots only: the real root and launcher dir must lie outside every real workspace folder. */
function realOutside(root: string, o: ResolveEmbeddedRuntimeOptions, platform: NodeJS.Platform): string {
  const folders = o.workspaceFolders.map(real);
  if ([root, path.join(root, 'launchers')].some((p) => insideAny(real(p), folders, platform))) {
    throw new Error(`embedded-runtime-override-inside-workspace: ${RUNTIME_DIR_VARIABLE} resolves into a workspace folder`);
  }
  if (fs.existsSync(root) && fs.lstatSync(root).isSymbolicLink()) throw new Error('embedded-runtime-override-linked');
  return root;
}

function runtimeRoot(o: ResolveEmbeddedRuntimeOptions, platform: NodeJS.Platform): string {
  const fallback = path.join(o.extensionPath, 'runtime');
  if (o.mode === 'production') return fallback;
  const fromEnv = o.env[RUNTIME_DIR_VARIABLE];
  if (fromEnv && !insideAny(fromEnv, o.workspaceFolders, platform)) return realOutside(fromEnv, o, platform);
  if (!fromEnv && fs.existsSync(fallback) && !insideAny(fallback, o.workspaceFolders, platform)) return realOutside(fallback, o, platform);
  throw new Error(`embedded-runtime-missing: development mode needs ${RUNTIME_DIR_VARIABLE} naming a runtime outside every workspace folder (build one with ${BUILD_HINT})`);
}

function readManifest(root: string): RuntimeManifest {
  const file = path.join(root, MANIFEST_NAME);
  if (!fs.existsSync(root) || !fs.existsSync(file)) throw new Error('embedded-runtime-missing');
  return JSON.parse(fs.readFileSync(file, 'utf8')) as RuntimeManifest;
}

/** Verified runtime for this host; rejects with a named reason, never falls back. */
export async function resolveEmbeddedRuntime(o: ResolveEmbeddedRuntimeOptions): Promise<EmbeddedRuntime> {
  const platform = o.platform ?? process.platform;
  const root = runtimeRoot(o, platform);
  const manifest = readManifest(root);
  const target = hostTarget(platform, o.arch ?? process.arch);
  if (manifest.target !== target) throw new Error(`embedded-runtime-target-mismatch: ${manifest.target} on ${target}`);
  const problems = verifyTree(root, manifest, { checkModes: platform !== 'win32' });
  if (problems.length > 0) throw new Error(`embedded-runtime-corrupt:${problemPath(problems[0])}`);
  const interp = target.startsWith('win32') ? ['python.exe'] : ['bin', 'python3.11'];
  return {
    root,
    command: path.join(root, ...interp),
    launcherDir: path.join(root, 'launchers'),
    python: manifest.python,
    qorLogic: manifest.qorLogic,
    target,
  };
}

/** The only place `-I -B` is written (plus `-X utf8`, N3). */
export function embeddedArgv(runtime: EmbeddedRuntime, tail: ReadonlyArray<string>): string[] {
  return [runtime.command, '-I', '-B', '-X', 'utf8', ...tail];
}

/** PR-1's launcher isolation values (launchers.cjs ISOLATION). */
export const ISOLATION: Readonly<Record<string, string>> = Object.freeze({
  PYTHONSAFEPATH: '1',
  PYTHONNOUSERSITE: '1',
  PYTHONDONTWRITEBYTECODE: '1',
  PYTHONIOENCODING: 'utf-8',
});

const isPythonVar = (k: string): boolean => k.toUpperCase().startsWith('PYTHON');

/** `base` without any PYTHON* variable (any case), plus the isolation values. */
export function isolatedPythonEnv(
  base: Record<string, string | undefined>,
  additions: Record<string, string | undefined> = {},
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(base)) if (v !== undefined && !isPythonVar(k)) out[k] = v;
  for (const [k, v] of Object.entries(additions)) if (v !== undefined && !isPythonVar(k)) out[k] = v;
  return { ...out, ...ISOLATION };
}
