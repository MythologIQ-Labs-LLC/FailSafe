/**
 * #463 PR-2 test helper: a fake `EmbeddedSpawner` over a recording `run`.
 * `runtime: undefined` (via `{ unavailable: true }`) gives a spawner that
 * `spawnerUnavailable` refuses, as an activation without a verified runtime.
 */
import * as path from 'path';
import type { EmbeddedRuntime } from '../../qorlogic/embeddedRuntime';
import type { EmbeddedSpawner } from '../../qorlogic/embeddedRun';
import { createRuntimeReadiness } from '../../qorlogic/embeddedReadiness';
import type { InstallerRun, InstallerRunResult } from '../../qorlogic/qorRunTypes';

export interface RecordedSpawn { cmd: string; args: string[]; timeoutMs: number; cwd?: string }

export const FAKE_RUNTIME_ROOT = path.join(path.sep, 'fake-ext', 'runtime');

export function fakeRuntime(root: string = FAKE_RUNTIME_ROOT): EmbeddedRuntime {
  return {
    root,
    command: path.join(root, process.platform === 'win32' ? 'python.exe' : path.join('bin', 'python3.11')),
    launcherDir: path.join(root, 'launchers'),
    python: '3.11.18',
    qorLogic: '0.176.1',
    target: `${process.platform}-${process.arch}`,
  };
}

export function fakeSpawner(
  respond: InstallerRun | InstallerRunResult = { stdout: '', stderr: '', code: 0, timedOut: false },
  opts: { unavailable?: boolean; runtime?: EmbeddedRuntime } = {},
): { spawner: EmbeddedSpawner; calls: RecordedSpawn[] } {
  const calls: RecordedSpawn[] = [];
  const readiness = createRuntimeReadiness();
  const runtime = opts.unavailable ? undefined : (opts.runtime ?? fakeRuntime());
  readiness.fromResolution(runtime ? { ok: true, version: runtime.qorLogic } : { ok: false, reason: 'embedded-runtime-missing' });
  const run: InstallerRun = async (cmd, args, o) => {
    calls.push({ cmd, args: [...args], timeoutMs: o.timeoutMs, cwd: o.cwd });
    return typeof respond === 'function' ? respond(cmd, args, o) : respond;
  };
  return { spawner: { runtime, run, readiness }, calls };
}
