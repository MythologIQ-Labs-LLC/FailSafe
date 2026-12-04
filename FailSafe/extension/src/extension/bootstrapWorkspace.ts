import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { WorkspaceMigration } from "../qorelogic/WorkspaceMigration";
import type { EmbeddedSpawner } from "../qorlogic/embeddedRun";
import type { QorLogicSkillIngestor } from "../qorlogic/QorLogicSkillIngestor";
import { hasVerifiedBootstrapHosts, summarizeBootstrapIngestion } from "./bootstrapSkillOutcome";
import { FROZEN_QOR_LOGIC_VERSION } from "../qorlogic/hostLayouts";
import { assembleReport, type BootstrapStep, type BootstrapReport } from "./bootstrapAssembleReport";
export { assembleReport, type BootstrapStep, type BootstrapReport };

export interface BootstrapDeps {
  context: vscode.ExtensionContext;
  workspaceRoot: string;
  spawner: EmbeddedSpawner;
  ingestor: QorLogicSkillIngestor;
  output: vscode.OutputChannel;
}

export type BootstrapMode = "auto" | "interactive" | "silent";

/**
 * Idempotent workspace bootstrap. Runs on every startup; each step skips
 * itself when the infrastructure it provisions is already present.
 *
 *   1. WorkspaceMigration.checkAndRepair — `.failsafe/` dirs, `.gitignore`,
 *      intent schema, etc. (existing).
 *   2. Ensure governance directory shape (`.failsafe/governance/`).
 *   3. #463 PR-2: report the embedded runtime's verification and readiness
 *      (LD1, LD6); nothing is downloaded or installed, no user Python runs.
 *   4. Qor-logic skill ingestion requires interactive approval; installation
 *      success requires on-disk receipt and actual file SHA-256 verification.
 *
 * Silent/auto never install skills. The workspace migration and governance
 * directory steps may still write in non-silent modes. Interactive mode asks
 * before skill installation.
 */
export async function runWorkspaceBootstrap(
  deps: BootstrapDeps,
  mode: BootstrapMode = "auto",
): Promise<BootstrapReport> {
  const steps: BootstrapStep[] = [];
  steps.push(await stepWorkspaceMigration(deps, mode));
  steps.push(stepGovernanceDirs(deps, mode));
  const runtimeStep = stepEmbeddedRuntime(deps);
  steps.push(runtimeStep);
  if (runtimeStep.status === "ok") {
    steps.push(await stepSkillIngestion(deps, mode));
  } else {
    steps.push({ name: "skill-ingestion", status: "deferred", detail: "embedded governance runtime unavailable" });
  }
  return assembleReport(steps);
}

async function stepWorkspaceMigration(
  deps: BootstrapDeps,
  mode: BootstrapMode,
): Promise<BootstrapStep> {
  if (mode === "silent") {
    return { name: "workspace-migration", status: "skipped", detail: "silent mode" };
  }
  try {
    await WorkspaceMigration.checkAndRepair(deps.context);
    return { name: "workspace-migration", status: "ok" };
  } catch (err) {
    return { name: "workspace-migration", status: "failed", detail: (err as Error).message };
  }
}

function stepGovernanceDirs(deps: BootstrapDeps, mode: BootstrapMode): BootstrapStep {
  const required = [
    path.join(deps.workspaceRoot, ".failsafe"),
    path.join(deps.workspaceRoot, ".failsafe", "governance"),
    path.join(deps.workspaceRoot, ".failsafe", "governance", "plans"),
  ];
  if (mode === "silent") {
    const missing = required.filter((dir) => !fs.existsSync(dir));
    return { name: "governance-dirs", status: missing.length ? "deferred" : "ok",
      detail: missing.length ? `${missing.length} directory(s) missing; silent mode never creates them`
        : "all directories present" };
  }
  let created = 0;
  for (const dir of required) {
    if (fs.existsSync(dir)) continue;
    fs.mkdirSync(dir, { recursive: true });
    created += 1;
  }
  return {
    name: "governance-dirs",
    status: created === 0 ? "ok" : "performed",
    detail: created === 0 ? "all directories present" : `created ${created} dir(s)`,
  };
}

/** #463 PR-2: the embedded runtime's state (LD1/LD6); never installs or falls back. */
export function stepEmbeddedRuntime(deps: Pick<BootstrapDeps, "spawner">): BootstrapStep {
  const snap = deps.spawner.readiness.snapshot();
  if (snap.state === "verified" && deps.spawner.runtime) {
    return { name: "embedded-runtime", status: "ok",
      detail: `embedded Qor-logic ${FROZEN_QOR_LOGIC_VERSION} runtime verified; conformance separate` };
  }
  return { name: "embedded-runtime", status: "failed",
    detail: `${snap.state}: ${snap.reason || "unresolved"}; reinstall the FailSafe extension` };
}

async function stepSkillIngestion(
  deps: BootstrapDeps,
  mode: BootstrapMode,
): Promise<BootstrapStep> {
  if (hasVerifiedBootstrapHosts(deps.workspaceRoot)) {
    return { name: "skill-ingestion", status: "ok", detail: "qor-* skills present with provenance" };
  }
  if (mode !== "interactive") {
    return { name: "skill-ingestion", status: "deferred", detail: "requires explicit operator approval; auto installs disabled" };
  }
  const approve = await vscode.window.showWarningMessage(
    "Install Qor-logic skills to the Claude and Codex workspace directories? This writes to agent configuration directories.",
    { modal: true }, "Install skills",
  );
  if (approve !== "Install skills") return { name: "skill-ingestion", status: "deferred", detail: "operator declined" };
  deps.output.appendLine("[bootstrap] running qorlogic install for claude+codex");
  const result = await deps.ingestor.ingest({ hosts: ["claude", "codex"], scope: "repo" });
  return summarizeBootstrapIngestion(result);
}

