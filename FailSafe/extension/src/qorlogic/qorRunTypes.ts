/**
 * #463 PR-2 (LD2): the spawn-result types every Qor-logic call site shares.
 * Moved out of the deleted QorLogicPackageInstaller so no caller depends on it.
 */

export interface InstallerRunResult {
  stdout: string;
  stderr: string;
  code: number | null;
  timedOut: boolean;
  spawnError?: string;
  /** `err.code` of a failed spawn (for example `EPERM`); LD6 classifies it. */
  spawnErrorCode?: string;
}

export interface InstallerRunOptions {
  timeoutMs: number;
  cwd?: string;
  env?: Record<string, string | undefined>;
}

export type InstallerRun = (
  cmd: string,
  args: ReadonlyArray<string>,
  options: InstallerRunOptions,
) => Promise<InstallerRunResult>;

export interface OutputChannelLike {
  appendLine(line: string): void;
}
