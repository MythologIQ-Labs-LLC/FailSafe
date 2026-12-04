import { embeddedArgv } from '../embeddedRuntime';
import { spawnerUnavailable, type EmbeddedSpawner } from '../embeddedRun';
import type { ModuleResult } from './types';

export interface InvokeOptions {
  module: string;
  args: string[];
  timeoutMs?: number;
  cwd?: string;
}

export interface InvokeResult {
  ok: boolean;
  code: number | null;
  stdout: string;
  stderr: string;
  durationMs: number;
  error?: ModuleResult['error'];
}

/**
 * QorScriptInvoker — invoke `python -m qor.scripts.<module>` and shape the
 * subprocess outcome into a discriminable result.
 *
 * #463 PR-2 (LD2): the activation's one `EmbeddedSpawner` is its only spawn
 * path (no default spawner): argv from `embeddedArgv` (`-I -B -X utf8`), spawn
 * through `spawner.run`, readiness checked first by `spawnerUnavailable`.
 * InstallerRunResult has no `ok`; ok = (code === 0 && !timedOut && !spawnError).
 */
export class QorScriptInvoker {
  constructor(private readonly spawner: EmbeddedSpawner) {}

  async invoke(opts: InvokeOptions): Promise<InvokeResult> {
    const startedAt = Date.now();
    const unavailable = spawnerUnavailable(this.spawner);
    if (unavailable || !this.spawner.runtime) {
      return {
        ok: false,
        code: null,
        stdout: '',
        stderr: '',
        durationMs: Date.now() - startedAt,
        error: { kind: 'spawn-error', message: `embedded-runtime-unavailable:${unavailable ?? 'embedded-runtime-unresolved'}` },
      };
    }

    const timeoutMs = opts.timeoutMs ?? 60_000;
    const [command, ...args] = embeddedArgv(this.spawner.runtime, ['-m', `qor.scripts.${opts.module}`, ...opts.args]);
    const result = await this.spawner.run(command, args, {
      timeoutMs,
      cwd: opts.cwd,
    });
    const durationMs = Date.now() - startedAt;

    const ok = result.code === 0 && !result.timedOut && !result.spawnError;
    if (ok) {
      return {
        ok: true,
        code: result.code,
        stdout: result.stdout,
        stderr: result.stderr,
        durationMs,
      };
    }

    let errorKind: NonNullable<ModuleResult['error']>['kind'] = 'other';
    let errorMsg = result.stderr.slice(0, 200) || 'unknown';
    if (result.timedOut) {
      errorKind = 'timeout';
      errorMsg = `process timed out after ${timeoutMs}ms`;
    } else if (result.spawnError) {
      errorKind = 'spawn-error';
      errorMsg = result.spawnError;
    } else if (/ModuleNotFoundError|No module named/i.test(result.stderr)) {
      errorKind = 'module-missing';
      errorMsg = `qor.scripts.${opts.module} not installed`;
    }
    return {
      ok: false,
      code: result.code,
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs,
      error: { kind: errorKind, message: errorMsg },
    };
  }
}
