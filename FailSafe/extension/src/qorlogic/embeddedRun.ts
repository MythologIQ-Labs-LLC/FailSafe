/**
 * #463 PR-2 (LD2): the one spawn path for Qor-logic. `createEmbeddedRun`
 * binds the activation's runtime and readiness; there is no unbound
 * module-level spawner, so no caller can bypass readiness. The child env is
 * the isolated env (no PYTHON* from the parent), the argv is an array with no
 * shell, the interpreter must be the embedded one and pass the trusted-path
 * check, and every result passes `readiness.observeSpawn` before it returns.
 */

import { spawn } from 'child_process';
import { trustedCommandPath } from '../shared/exec/trustedExecutable';
import { isolatedPythonEnv, type EmbeddedRuntime } from './embeddedRuntime';
import type { RuntimeReadiness } from './embeddedReadiness';
import type { InstallerRun, InstallerRunOptions, InstallerRunResult } from './qorRunTypes';

export interface EmbeddedSpawner {
  readonly runtime: EmbeddedRuntime | undefined;
  readonly run: InstallerRun;
  readonly readiness: RuntimeReadiness;
}

type SpawnChild = (exe: string, args: ReadonlyArray<string>, opts: InstallerRunOptions & { env: Record<string, string> }) => Promise<InstallerRunResult>;

export interface EmbeddedRunDeps {
  platform?: NodeJS.Platform;
  /** Trusted-path re-check before every spawn; returns the path to spawn. */
  checkPath?: (exe: string, cwd?: string) => string;
  spawnChild?: SpawnChild;
}

export function unavailableResult(reason: string): InstallerRunResult {
  return { code: -1, stdout: '', stderr: `embedded-runtime-unavailable:${reason}`, timedOut: false };
}

const REFUSING = new Set(['blocked-by-policy', 'launch-refused']);

/** The readiness reason when the spawner must not spawn, else undefined. */
export function spawnerUnavailable(spawner: Pick<EmbeddedSpawner, 'runtime' | 'readiness'>): string | undefined {
  const snap = spawner.readiness.snapshot();
  if (!spawner.runtime || REFUSING.has(snap.state)) return snap.reason || 'embedded-runtime-unresolved';
  return undefined;
}

const nodeSpawnChild: SpawnChild = (exe, args, opts) => new Promise((resolve) => {
  let stdout = '';
  let stderr = '';
  let settled = false;
  const child = spawn(exe, [...args], { shell: false, cwd: opts.cwd, env: opts.env }); // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- the verified embedded interpreter's trusted absolute path, argv array, no shell
  const finish = (r: InstallerRunResult): void => { if (!settled) { settled = true; clearTimeout(timer); resolve(r); } };
  const timer = setTimeout(() => {
    try { child.kill(); } catch { /* already gone */ }
    finish({ stdout, stderr, code: null, timedOut: true });
  }, opts.timeoutMs);
  child.stdout?.on('data', (c) => { stdout += c.toString(); });
  child.stderr?.on('data', (c) => { stderr += c.toString(); });
  child.on('error', (err: NodeJS.ErrnoException) => finish({ stdout, stderr, code: null, timedOut: false, spawnError: err.message, spawnErrorCode: err.code }));
  child.on('close', (code) => finish({ stdout, stderr, code, timedOut: false }));
});

export function createEmbeddedRun(
  runtime: EmbeddedRuntime | undefined,
  readiness: RuntimeReadiness,
  deps: EmbeddedRunDeps = {},
): InstallerRun {
  const platform = deps.platform ?? process.platform;
  const checkPath = deps.checkPath ?? ((exe: string, cwd?: string) => trustedCommandPath(exe, cwd));
  const spawnChild = deps.spawnChild ?? nodeSpawnChild;
  return async (cmd, args, options) => {
    const reason = spawnerUnavailable({ runtime, readiness });
    if (reason) return unavailableResult(reason);
    if (!runtime || cmd !== runtime.command) {
      return { stdout: '', stderr: '', code: null, timedOut: false, spawnError: 'not-the-embedded-interpreter' };
    }
    let exe: string;
    try { exe = checkPath(cmd, options.cwd); } catch (err) {
      return { stdout: '', stderr: '', code: null, timedOut: false, spawnError: err instanceof Error ? err.message : String(err) };
    }
    const env = isolatedPythonEnv(process.env, options.env ?? {});
    const result = await spawnChild(exe, args, { ...options, env });
    return readiness.observeSpawn(result, platform);
  };
}
