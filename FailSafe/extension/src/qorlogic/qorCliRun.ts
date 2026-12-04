/**
 * runQorlogicCli — the Console skill-enumeration runner (`qor.cli …` with the
 * workspace as cwd), testable without VS Code (v6.0.8 lane A, LD11).
 * #463 PR-2 (LD2): the embedded interpreter through the activation spawner,
 * `-I -B -X utf8`, so Python never imports a `qor/cli.py` planted in the workspace.
 */

import { embeddedArgv } from './embeddedRuntime';
import { spawnerUnavailable, type EmbeddedSpawner } from './embeddedRun';

export async function runQorlogicCli(
  spawner: EmbeddedSpawner,
  workspaceRoot: string,
  extra: ReadonlyArray<string>,
): Promise<{ stdout: string; stderr: string; code: number | null }> {
  // LD17: only the read-only subcommands of 0.176.1 (`_do_list`, `_do_info`); `install` runs only through LD15.
  if (extra[0] !== 'list' && extra[0] !== 'info') return { stdout: '', stderr: `qor-cli-refused:not-read-only:${extra[0] ?? 'none'}`, code: -1 };
  const unavailable = spawnerUnavailable(spawner);
  if (unavailable || !spawner.runtime) {
    return { stdout: '', stderr: `embedded-runtime-unavailable:${unavailable ?? 'embedded-runtime-unresolved'}`, code: -1 };
  }
  const [command, ...args] = embeddedArgv(spawner.runtime, ['-m', 'qor.cli', ...extra]);
  const r = await spawner.run(command, args, {
    timeoutMs: 180_000, cwd: workspaceRoot, env: { QORLOGIC_PROJECT_DIR: workspaceRoot },
  });
  return { stdout: r.stdout, stderr: r.stderr, code: r.code };
}
