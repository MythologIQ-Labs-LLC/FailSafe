import type { InstallerRunResult, OutputChannelLike } from './qorRunTypes';
import { embeddedArgv, type EmbeddedRuntime } from './embeddedRuntime';
import { spawnerUnavailable, type EmbeddedSpawner } from './embeddedRun';
import { backupReceiptFiles } from './skillBackups';
import { frozenHostSelectionError, type QorLogicHost } from './hostLayouts';
import { type HostInstallStatus } from './qorLogicInstallRecord';
import { verifyHostInstallReceipt } from './qorHostReceiptVerify';
import { qualifyQorHostExit } from './qorHostInstallOutput';

export type { QorLogicHost } from './hostLayouts';
export type QorLogicScope = 'repo' | 'global';

export interface QorLogicIngestOptions {
  hosts: QorLogicHost[];
  scope: QorLogicScope;
}

export interface QorLogicIngestFailure {
  host: QorLogicHost;
  error: string;
}

export interface QorLogicIngestResult {
  ok: boolean;
  installedHosts: QorLogicHost[];
  /** Total file count across hosts, sourced from each host's install record. */
  skillCount: number;
  failures: QorLogicIngestFailure[];
  /**
   * Per-host install status, read from `<base>/.qorlogic-installed.json` after
   * the CLI completes successfully. The record is the canonical source of truth
   * for "what did qor-logic write?" — do NOT infer from directory listings or
   * synthesize per-skill provenance.
   */
  hostStatuses: HostInstallStatus[];
}
export interface HostInstallSuccess {
  ok: true;
  host: QorLogicHost;
  scope: QorLogicScope;
  destination: string;
  installedCount: number;
  command: string;
}

export interface HostInstallError {
  ok: false;
  host: QorLogicHost;
  scope: QorLogicScope;
  error: string;
  stderrTail?: string;
  command: string;
}

export type HostInstallResult = HostInstallSuccess | HostInstallError;

const INSTALL_TIMEOUT_MS = 180_000;

export class QorLogicSkillIngestor {
  constructor(
    private readonly workspaceRoot: string,
    private readonly spawner: EmbeddedSpawner,
    private readonly rescan: (workspaceRoot: string) => Promise<void>,
    private readonly output: OutputChannelLike,
  ) {}

  async ingest(options: QorLogicIngestOptions): Promise<QorLogicIngestResult> {
    const hostError = frozenHostSelectionError(options.hosts);
    if (hostError) return this.failAll(Array.isArray(options.hosts) ? options.hosts : [], hostError);
    if (options.scope !== 'repo') return this.failAll(options.hosts, 'global-scope-receipt-unverified');
    const rt = this.availableRuntime();
    if (typeof rt === 'string') return this.failAll(options.hosts, rt);
    const aggregate = await this.runHosts(rt, options);
    await this.rescan(this.workspaceRoot);
    return aggregate;
  }

  /** LD2: the embedded runtime, or `embedded-runtime-unavailable:<reason>`. */
  private availableRuntime(): EmbeddedRuntime | string {
    const reason = spawnerUnavailable(this.spawner);
    if (reason || !this.spawner.runtime) return `embedded-runtime-unavailable:${reason ?? 'embedded-runtime-unresolved'}`;
    return this.spawner.runtime;
  }

  /**
   * Workspace root accessor — used by orchestrator's `runProvenanceStep`.
   */
  getWorkspaceRoot(): string {
    return this.workspaceRoot;
  }

  /**
   * Trigger workspace rescan (broadcast hub.refresh). Used by orchestrator's
   * `runRefreshStep`.
   */
  async rescanWorkspace(): Promise<void> {
    await this.rescan(this.workspaceRoot);
  }

  /** Single-host install for the Console; requires verified package and receipt. */
  async installHost(host: QorLogicHost, scope: QorLogicScope, skillFilter?: ReadonlyArray<string>): Promise<HostInstallResult> {
    const ready = await this.prepareHostInstall(host, scope, skillFilter);
    if (!ready.ok) return ready;
    const { command, result, backupError } = await this.runQorInstall(ready.rt, host, scope);
    if (backupError) return { ok: false, host, scope, command: '', error: backupError };
    const mapped = qualifyQorHostExit(result, host, this.output);
    if (!mapped.ok) {
      return {
        ok: false, host, scope, command,
        error: mapped.error,
        stderrTail: result.stderr ? result.stderr.slice(-512) : undefined,
      };
    }
    const verified = verifyHostInstallReceipt(this.workspaceRoot, host);
    if (!verified.ok) return { ok: false, host, scope, command, error: verified.error };
    const status = verified.status;
    if (mapped.installedCount !== status.fileCount) {
      return { ok: false, host, scope, command, error: 'install-output-receipt-count-mismatch' };
    }
    const destination = status.destinations[0] ?? '';
    return {
      ok: true, host, scope, command,
      destination,
      installedCount: status.fileCount,
    };
  }

  /** Refuse before any process launch; the runtime is checked only once all gates pass. */
  private async prepareHostInstall(
    host: QorLogicHost,
    scope: QorLogicScope,
    skillFilter?: ReadonlyArray<string>,
  ): Promise<{ ok: true; rt: EmbeddedRuntime } | HostInstallError> {
    const hostError = frozenHostSelectionError([host]);
    if (hostError) return { ok: false, host, scope, command: '', error: hostError };
    // #463: frozen qor-logic 0.176.1 has no --include. Even an empty, explicitly
    // supplied filter is an ambiguous selection request; never install all.
    if (skillFilter !== undefined) {
      return { ok: false, host, scope, command: '',
        error: 'selective-skill-install-unsupported-by-frozen-qor-logic-0.176.1' };
    }
    if (scope !== 'repo') return { ok: false, host, scope, command: '', error: 'global-scope-receipt-unverified' };
    const rt = this.availableRuntime();
    if (typeof rt === 'string') return { ok: false, host, scope, command: '', error: rt };
    return { ok: true, rt };
  }

  /**
   * The one `qor.cli install` launch (embedded interpreter, -I -B: never imports
   * qor from the workspace, this run's cwd). LD5: every consented install backs
   * up the receipt-listed files first; a failed backup stops it before any spawn.
   */
  private async runQorInstall(
    rt: EmbeddedRuntime,
    host: QorLogicHost,
    scope: QorLogicScope,
  ): Promise<{ command: string; result: InstallerRunResult; backupError?: string }> {
    const backup = backupReceiptFiles(this.workspaceRoot, host);
    const none: InstallerRunResult = { stdout: '', stderr: '', code: null, timedOut: false };
    if (!backup.ok) return { command: '', result: none, backupError: backup.error };
    const [exe, ...args] = embeddedArgv(rt, ['-m', 'qor.cli', 'install', '--host', host, '--scope', scope]);
    const command = `${exe} ${args.join(' ')}`;
    this.output.appendLine(`[qor-logic] ${command}`);
    const result = await this.spawner.run(exe, args, {
      timeoutMs: INSTALL_TIMEOUT_MS,
      cwd: this.workspaceRoot,
      env: { QORLOGIC_PROJECT_DIR: this.workspaceRoot },
    });
    return { command, result };
  }

  private failAll(hosts: QorLogicHost[], error: string): QorLogicIngestResult {
    return {
      ok: false,
      installedHosts: [],
      skillCount: 0,
      failures: hosts.map((host) => ({ host, error })),
      hostStatuses: [],
    };
  }

  private async runHosts(
    rt: EmbeddedRuntime,
    options: QorLogicIngestOptions,
  ): Promise<QorLogicIngestResult> {
    const installedHosts: QorLogicHost[] = [];
    const failures: QorLogicIngestFailure[] = [];
    const hostStatuses: HostInstallStatus[] = [];
    let skillCount = 0;
    for (const host of options.hosts) {
      const result = await this.installSingleHost(rt, host, options.scope);
      if (!result.ok) {
        failures.push({ host, error: result.error });
        continue;
      }
      const verified = verifyHostInstallReceipt(this.workspaceRoot, host);
      if (!verified.ok) { failures.push({ host, error: verified.error }); continue; }
      if (verified.status.fileCount !== result.installedCount) {
        failures.push({ host, error: 'install-output-receipt-count-mismatch' }); continue;
      }
      installedHosts.push(host);
      hostStatuses.push(verified.status);
      const status = verified.status;
      skillCount += status.fileCount;
    }
    return {
      ok: failures.length === 0 && installedHosts.length > 0,
      installedHosts,
      skillCount,
      failures,
      hostStatuses,
    };
  }

  private async installSingleHost(
    rt: EmbeddedRuntime,
    host: QorLogicHost,
    scope: QorLogicScope,
  ): Promise<{ ok: true; installedCount: number } | { ok: false; error: string }> {
    const { result, backupError } = await this.runQorInstall(rt, host, scope);
    if (backupError) return { ok: false, error: backupError };
    return qualifyQorHostExit(result, host, this.output);
  }
}

