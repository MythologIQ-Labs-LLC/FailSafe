/**
 * #463 PR-2 test helper: a fake `EmbeddedSpawner` over a recording `run`.
 * `runtime: undefined` (via `{ unavailable: true }`) gives a spawner that
 * `spawnerUnavailable` refuses, as an activation without a verified runtime.
 */
import * as fs from 'fs';
import * as path from 'path';
import type { EmbeddedRuntime } from '../../qorlogic/embeddedRuntime';
import { embeddedSitePackages } from '../../qorlogic/legacyInstalls';
import type { WriteGate } from '../../qorlogic/writeAuthorization';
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

/** #463 PR-2 (LD15): a runtime at `root` whose variant manifest for each host lists `files`, each source present. */
export function variantRuntime(root: string, files: string[], hosts: string[] = ['claude', 'codex']): EmbeddedRuntime {
  const runtime = fakeRuntime(root);
  for (const host of hosts) {
    const vdir = path.join(embeddedSitePackages(runtime), 'qor', 'dist', 'variants', host);
    for (const rel of files) {
      fs.mkdirSync(path.dirname(path.join(vdir, rel)), { recursive: true });
      fs.writeFileSync(path.join(vdir, rel), `# ${rel}
`);
    }
    fs.writeFileSync(path.join(vdir, 'manifest.json'), JSON.stringify({ files: files.map((r) => ({ install_rel_path: r })) }));
  }
  return runtime;
}

/** #463 PR-2 (LD14): an all-ALLOW write gate recording every evaluated path in `allowGate.evaluated`. */
export const allowGate: WriteGate & { evaluated: string[] } = {
  evaluated: [],
  async evaluateAction(action) { allowGate.evaluated.push(action.targetPath); return { status: 'ALLOW' } as never; },
  async getActiveIntentId() { return null; },
};
