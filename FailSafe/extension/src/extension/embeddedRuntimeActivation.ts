/**
 * #463 PR-2: activation wiring for the embedded Qor-logic runtime.
 * Resolves and verifies the runtime once (LD1), creates the activation's
 * readiness (LD6) and its one `EmbeddedSpawner` (LD2), contributes the
 * launcher directory to PATH (LD8), shows the `pythonPath` deprecation notice
 * once per machine (LD9) and registers `failsafe.qorlogic.restoreSkills` (LD5).
 */

import * as path from 'path';
import * as vscode from 'vscode';
import { resolveEmbeddedRuntime, type EmbeddedRuntime, type ExtensionModeName } from '../qorlogic/embeddedRuntime';
import { createRuntimeReadiness } from '../qorlogic/embeddedReadiness';
import { createEmbeddedRun, type EmbeddedSpawner } from '../qorlogic/embeddedRun';
import { applyRuntimePath } from '../qorlogic/runtimePathContribution';
import { newestBackup, planRestore, restoreBackup, type RestoreResult } from '../qorlogic/skillBackups';
import { authorizeWrites, type WriteGate } from '../qorlogic/writeAuthorization';
import { HOST_INSTALL_LAYOUTS, type QorLogicHost } from '../qorlogic/hostLayouts';

const DEPRECATION_SHOWN_KEY = 'failsafe.qorlogic.pythonPathDeprecationNoticeShown';
let activeContext: vscode.ExtensionContext | undefined;
let hubRefresh: ((reason: string) => void) | undefined;
let writeGate: WriteGate | undefined;

function modeName(mode: vscode.ExtensionMode): ExtensionModeName {
  if (mode === vscode.ExtensionMode.Development) return 'development';
  if (mode === vscode.ExtensionMode.Test) return 'test';
  return 'production';
}

async function resolveOnce(context: vscode.ExtensionContext): Promise<{ runtime?: EmbeddedRuntime; reason?: string }> {
  try {
    const runtime = await resolveEmbeddedRuntime({
      extensionPath: context.extensionPath,
      mode: modeName(context.extensionMode),
      env: process.env,
      workspaceFolders: (vscode.workspace.workspaceFolders ?? []).map((f) => f.uri.fsPath),
    });
    return { runtime };
  } catch (err) {
    return { reason: err instanceof Error ? err.message : String(err) };
  }
}

function showDeprecationOnce(context: vscode.ExtensionContext): void {
  const value = vscode.workspace.getConfiguration('failsafe').get<string>('qorlogic.pythonPath');
  if (!value || context.globalState.get<boolean>(DEPRECATION_SHOWN_KEY)) return;
  void context.globalState.update(DEPRECATION_SHOWN_KEY, true);
  void vscode.window.showInformationMessage(
    'FailSafe: failsafe.qorlogic.pythonPath is ignored for governance. FailSafe runs its own embedded Qor-logic runtime.',
  );
}

function reportFailure(reason: string): void {
  void vscode.window.showErrorMessage(
    `FailSafe: the embedded governance runtime is unavailable (${reason}). Reinstall the FailSafe extension.`,
  );
}

/** Builds the activation's one spawner; never falls back to another interpreter. */
export async function activateEmbeddedRuntime(context: vscode.ExtensionContext): Promise<EmbeddedSpawner> {
  activeContext = context;
  const readiness = createRuntimeReadiness();
  const { runtime, reason } = await resolveOnce(context);
  readiness.fromResolution(runtime ? { ok: true, version: runtime.qorLogic } : { ok: false, reason: reason ?? 'embedded-runtime-missing' });
  if (!runtime) reportFailure(reason ?? 'embedded-runtime-missing');
  applyRuntimePath(context.environmentVariableCollection, runtime);
  showDeprecationOnce(context);
  context.subscriptions.push(vscode.commands.registerCommand('failsafe.qorlogic.restoreSkills', restoreSkillsCommand));
  return { runtime, run: createEmbeddedRun(runtime, readiness), readiness };
}

/** bootstrapServers points this at the Console's hub.refresh broadcast. */
export function setEmbeddedHubRefresh(cb: (reason: string) => void): void {
  hubRefresh = cb;
}

/** main.ts sets this once bootstrapGovernance returns; until then restore, backup and install are refused (LD5, LD14). */
export function setEmbeddedWriteGate(gate: WriteGate | undefined): void {
  writeGate = gate;
}

/** The activation's write gate, read at each install (the ingestor's fifth argument). */
export function getEmbeddedWriteGate(): WriteGate | undefined {
  return writeGate;
}

export function deactivateEmbeddedRuntime(): void {
  if (activeContext) applyRuntimePath(activeContext.environmentVariableCollection, undefined);
  activeContext = undefined;
  hubRefresh = undefined;
  writeGate = undefined; // N44
}

function hostsWithBackups(workspaceRoot: string): { host: QorLogicHost; dir: string; timestamp: string; fileCount: number }[] {
  return (Object.keys(HOST_INSTALL_LAYOUTS) as QorLogicHost[])
    .map((host) => ({ host, b: newestBackup(workspaceRoot, host) }))
    .filter((x): x is { host: QorLogicHost; b: NonNullable<ReturnType<typeof newestBackup>> } => !!x.b)
    .map(({ host, b }) => ({ host, ...b }));
}

/** LD5: restore the newest backup for a chosen host after a modal confirmation. */
export async function restoreSkillsCommand(): Promise<void> {
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  if (!workspaceRoot) {
    void vscode.window.showWarningMessage('FailSafe: open a workspace folder to restore skills.');
    return;
  }
  const candidates = hostsWithBackups(workspaceRoot);
  if (candidates.length === 0) {
    void vscode.window.showInformationMessage('FailSafe: no Qor-logic skill backup was found in this workspace.');
    return;
  }
  const pick = candidates.length === 1 ? candidates[0] : await pickHost(candidates);
  if (!pick) return;
  const detail = `Host ${pick.host}, backup ${pick.timestamp}, ${pick.fileCount} file(s) under ${path.relative(workspaceRoot, pick.dir)}.`;
  const confirmed = await vscode.window.showWarningMessage(
    'Restore the previous Qor-logic skills? Current files for this host will be replaced.',
    { modal: true, detail },
    'Restore',
  );
  if (confirmed !== 'Restore') return;
  const result = await authorizedRestore(workspaceRoot, pick.host, pick.dir);
  if (!result.ok) {
    void vscode.window.showErrorMessage(`FailSafe: restore refused (${result.error}). Nothing was written.`);
    return;
  }
  void vscode.window.showInformationMessage(`FailSafe: restored ${result.restored} file(s) for ${pick.host}.`);
  hubRefresh?.('skills-restored');
}

/** LD5 Restore authorization: plan (verify, no write), ask EnforcementEngine about every destination, then restore exactly that set. */
async function authorizedRestore(workspaceRoot: string, host: QorLogicHost, dir: string): Promise<RestoreResult> {
  const plan = planRestore(workspaceRoot, host, dir);
  if (!plan.ok) return plan;
  const auth = await authorizeWrites(writeGate, 'skill-restore', plan.destinations, () => new Date().toISOString());
  return auth.ok ? restoreBackup(workspaceRoot, host, dir, { authorized: auth.authorized }) : auth;
}

async function pickHost<T extends { host: string; timestamp: string }>(candidates: T[]): Promise<T | undefined> {
  const chosen = await vscode.window.showQuickPick(
    candidates.map((c) => ({ label: c.host, description: c.timestamp, c })),
    { placeHolder: 'Restore Qor-logic skills for which host?' },
  );
  return chosen?.c;
}
