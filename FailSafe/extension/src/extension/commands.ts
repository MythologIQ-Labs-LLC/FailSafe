import * as vscode from "vscode";
import { GenesisManager } from "../genesis/GenesisManager";
import { QorLogicManager } from "../qorelogic/QorLogicManager";
import { SentinelDaemon } from "../sentinel/SentinelDaemon";
import { FeedbackManager } from "../genesis/FeedbackManager";
import { IntentService } from "../governance/IntentService";
import { IntentType } from "../governance/types/IntentTypes";
import { DetectedSystem, FrameworkSync } from "../qorelogic/FrameworkSync";
import { sanitizeConsoleRoute } from "../roadmap/sidebarInitializeLogic";
import { WorkspaceMigration } from "../qorelogic/WorkspaceMigration";
import { RiskManager } from "../qorelogic/risk";
import type { PlanManager } from "../qorelogic/planning/PlanManager";
import { ProjectOverviewPanel } from "../genesis/panels/ProjectOverviewPanel";
import { EventBus } from "../shared/EventBus";
import * as http from "http";

// Workspace isolation: dynamic port and workspace root
let serverPort = 9376;
let workspaceRoot = "";
/** #601: authorizes the Console page VS Code opens to change the shared theme. */
let consoleThemeKey = "";

export function setServerPort(port: number, wsRoot: string): void {
  serverPort = port;
  workspaceRoot = wsRoot;
}

export function setConsoleThemeKey(key: string): void {
  consoleThemeKey = key;
}

function getBaseUrl(): string {
  return `http://localhost:${serverPort}`;
}

function checkConsoleServerReady(timeoutMs = 1200): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get(`${getBaseUrl()}/api/roadmap`, (res) => {
      res.resume();
      resolve((res.statusCode || 500) >= 200 && (res.statusCode || 500) < 400);
    });

    req.setTimeout(timeoutMs, () => {
      req.destroy();
      resolve(false);
    });

    req.on("error", () => resolve(false));
  });
}

async function waitForConsoleServerReady(
  attempts = 6,
  delayMs = 250,
): Promise<boolean> {
  for (let i = 0; i < attempts; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const ready = await checkConsoleServerReady(900);
    if (ready) return true;
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return false;
}

async function openRoadmapExternal(view?: string, hash?: string): Promise<void> {
  // Open the new Console UI
  const targetUrl = new URL(getBaseUrl());
  // Add workspace identity for multi-workspace support
  if (workspaceRoot) {
    targetUrl.searchParams.set("workspace", workspaceRoot);
  }
  targetUrl.searchParams.set("ui", "console");
  // The page moves this key to its tab's session storage and removes it from the address bar.
  if (consoleThemeKey) targetUrl.searchParams.set("fsThemeKey", consoleThemeKey);
  if (view) {
    targetUrl.searchParams.set("view", view);
  }
  if (hash) {
    // Console hash-route deep link (FX916), e.g. governance:audit?verdict=<ts>.
    targetUrl.hash = hash;
  }

  const themeKind = vscode.window.activeColorTheme.kind;
  const themeParam =
    themeKind === vscode.ColorThemeKind.Light ||
    themeKind === vscode.ColorThemeKind.HighContrastLight
      ? "light"
      : themeKind === vscode.ColorThemeKind.HighContrast
        ? "high-contrast"
        : "dark";
  targetUrl.searchParams.set("theme", themeParam);

  const target = targetUrl.toString();
  const ready = await waitForConsoleServerReady();
  if (!ready) {
    vscode.window.showWarningMessage(
      "FailSafe Console is starting. Opening browser now; refresh in a moment if needed.",
    );
  }
  try {
    const opened = await vscode.env.openExternal(vscode.Uri.parse(target));
    if (!opened) {
      throw new Error("openExternal returned false");
    }
  } catch {
    vscode.window.showErrorMessage(
      "Could not open FailSafe Console in browser. Check your system browser configuration.",
    );
  }
}

async function openRoadmapCompactEditor(): Promise<void> {
  const targetUrl = new URL(getBaseUrl());
  targetUrl.searchParams.set("ui", "compact");

  const themeKind = vscode.window.activeColorTheme.kind;
  const themeParam =
    themeKind === vscode.ColorThemeKind.Light ||
    themeKind === vscode.ColorThemeKind.HighContrastLight
      ? "light"
      : themeKind === vscode.ColorThemeKind.HighContrast
        ? "high-contrast"
        : "dark";
  targetUrl.searchParams.set("theme", themeParam);

  const ready = await waitForConsoleServerReady();
  if (!ready) {
    vscode.window.showWarningMessage(
      "FailSafe webpanel is starting. Opened compact hub in editor; refresh shortly if needed.",
    );
  }

  const target = targetUrl.toString();
  try {
    await vscode.commands.executeCommand("simpleBrowser.show", target);
  } catch {
    // Fallback to external browser if Simple Browser is unavailable.
    await vscode.env.openExternal(vscode.Uri.parse(target));
  }
}

async function openDevelopmentTracker(): Promise<void> {
  const base = getBaseUrl().replace(/\/$/, "");
  const target = `${base}/console/tracker`;
  const ready = await waitForConsoleServerReady();
  if (!ready) {
    vscode.window.showWarningMessage(
      "FailSafe Console is starting. Opening the Development Tracker now; refresh in a moment if needed.",
    );
  }
  try {
    const opened = await vscode.env.openExternal(vscode.Uri.parse(target));
    if (!opened) {
      throw new Error("openExternal returned false");
    }
  } catch {
    vscode.window.showErrorMessage(
      "Could not open the Development Tracker in browser. Check your system browser configuration.",
    );
  }
}

export function registerCommands(
  context: vscode.ExtensionContext,
  genesis: GenesisManager,
  qorelogic: QorLogicManager,
  sentinel: SentinelDaemon,
  feedback: FeedbackManager,
  riskManager: RiskManager,
  intentService: IntentService,
  eventBus: EventBus,
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openSidebar", async () => {
      await vscode.commands.executeCommand(
        "workbench.view.extension.failsafe-sidebar-container",
      );
      try {
        await vscode.commands.executeCommand("failsafe.sidebarView.focus");
      } catch {
        // Best-effort focus; container open is the primary action.
      }
    }),
  );

  // Project Overview Panel command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openProjectOverview", () => {
      ProjectOverviewPanel.createOrShow(
        context.extensionUri,
        sentinel,
        qorelogic,
        riskManager,
        intentService,
        eventBus,
      );
    }),
  );

  // Risk Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openRiskRegister", async () => {
      await vscode.commands.executeCommand(
        "workbench.view.extension.failsafe-sidebar-container",
      );
      // Focus the risk register view if available
      try {
        await vscode.commands.executeCommand("failsafe.riskRegister.focus");
      } catch {
        // Fall back to sidebar
      }
    }),
  );

  // Note: failsafe.addRisk was removed in v5.1.0. Risks are now sourced via
  // the coding model — MCP tool failsafe.create_risk, the @failsafe /risk
  // chat subcommand, or auto-derivation from SHIELD lifecycle events.
  // See plan-qor-model-sourced-risks.md.

  // Chat-side button confirm for /risk draft. Per plan Phase 4.
  context.subscriptions.push(
    vscode.commands.registerCommand(
      "failsafe.confirmDraftedRisk",
      async (payload: { draft: import("../qorelogic/risk/types").Risk; sourceAgent: string }) => {
        try {
          const { confirmRisk } = await import("../genesis/chat/handlers/RiskChatHandler");
          const risk = confirmRisk(
            payload.draft as any,
            payload.sourceAgent || "claude-code-chat",
            riskManager,
          );
          vscode.window.showInformationMessage(`Risk "${risk.title}" created (source: mcp).`);
        } catch (err) {
          vscode.window.showErrorMessage(`Failed to create risk: ${err instanceof Error ? err.message : String(err)}`);
        }
      },
    ),
  );

  // Legacy UI command shims: keep command ids valid, route to compact hub.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showDashboard", () => {
      return openRoadmapCompactEditor();
    }),
    vscode.commands.registerCommand("failsafe.openDevelopmentTracker", () => {
      return openDevelopmentTracker();
    }),
  );
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showLivingGraph", () => {
      return openRoadmapCompactEditor();
    }),
  );
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.focusCortex", () => {
      return openRoadmapCompactEditor();
    }),
  );

  // Sentinel status command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.sentinelStatus", () => {
      const status = sentinel.getStatus();
      vscode.window.showInformationMessage(
        `Sentinel: ${status.running ? "Active" : "Stopped"} (${status.mode}) | ` +
          `Files: ${status.filesWatched} | Queue: ${status.queueDepth}`,
      );
      return status;
    }),
  );

  // Audit file command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.auditFile", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showWarningMessage("No file is currently open");
        return;
      }

      const filePath = editor.document.uri.fsPath;
      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: `Auditing ${filePath}...`,
          cancellable: false,
        },
        async () => {
          const verdict = await sentinel.auditFile(filePath);
          genesis.showVerdictNotification(verdict);
        },
      );
    }),
  );

  // Legacy UI command shim.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.viewLedger", () => {
      return openRoadmapCompactEditor();
    }),
  );

  // Legacy UI command shim.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.approveL3", () => {
      return openRoadmapCompactEditor();
    }),
  );

  // Generate feedback command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.generateFeedback", async () => {
      const entry = await feedback.createFeedbackEntry();
      if (entry) {
        try {
          await feedback.saveFeedback(entry);
          vscode.window
            .showInformationMessage(
              `Feedback saved. ID: ${entry.id}`,
              "View Feedback",
            )
            .then((action) => {
              if (action === "View Feedback") {
                feedback.showFeedbackPanel();
              }
            });
        } catch (error) {
          vscode.window.showErrorMessage(`Failed to save feedback: ${error}`);
        }
      }
    }),
  );

  // Legacy UI command shim.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.viewFeedback", () => {
      return openRoadmapCompactEditor();
    }),
  );

  // V3 REMEDIATION: Register roadmap focus command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showRoadmap", () => {
      vscode.commands.executeCommand("failsafe.roadmap.focus");
    }),
  );

  // External popout console actions.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openPlannerHub", () => {
      return openRoadmapExternal();
    }),
  );
  // Compatibility alias for previously misspelled command id observed in some hosts.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openPlannnerHub", () => {
      return openRoadmapExternal();
    }),
  );
  // Console deep link at a hash route (FX916); relayed from the sidebar
  // Monitor's sentinel alert via FailSafeSidebarProvider. The provider already
  // sanitizes, but the command is publicly executable, so it re-applies the
  // same allowlist fail-closed.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openConsoleRoute", (route?: unknown) => {
      const safe = sanitizeConsoleRoute(route);
      if (!safe) return;
      return openRoadmapExternal(undefined, safe);
    }),
  );
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openRoadmap", () => {
      return vscode.commands.executeCommand("failsafe.openPlannerHub");
    }),
  );
  // Explicit in-editor tab variant of the Console.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openPlannerHubEditor", () => {
      return openRoadmapCompactEditor();
    }),
  );
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openRoadmapTimeline", () => {
      return openRoadmapExternal("timeline");
    }),
  );
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openRoadmapActiveSprint", () => {
      return openRoadmapExternal("current-sprint");
    }),
  );
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.openRoadmapLiveActivity", () => {
      return openRoadmapExternal("live-activity");
    }),
  );

  // v3.0.0: Full-screen Planning Roadmap Window
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showRoadmapWindow", () => {
      return openRoadmapCompactEditor();
    }),
  );

  // Legacy UI command shim.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showAnalytics", () => {
      return openRoadmapCompactEditor();
    }),
  );

  // Token Economics ROI Dashboard (v4.0.0)
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showEconomics", () => {
      genesis.showEconomics();
    }),
  );

  // Time-Travel Rollback (v4.1.0)
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.revertToCheckpoint", async () => {
      const checkpointId = await vscode.window.showInputBox({
        prompt: "Checkpoint ID to revert to",
        placeHolder: "Enter checkpoint ID",
      });
      if (checkpointId) {
        genesis.showRevert(checkpointId);
      }
    }),
  );

  // Export feedback command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.exportFeedback", async () => {
      const saveUri = await vscode.window.showSaveDialog({
        defaultUri: vscode.Uri.file("failsafe-feedback-export.json"),
        filters: {
          "JSON Files": ["json"],
        },
      });

      if (saveUri) {
        try {
          await feedback.exportFeedback(saveUri.fsPath);
          vscode.window.showInformationMessage(
            `Feedback exported to: ${saveUri.fsPath}`,
          );
        } catch (error) {
          vscode.window.showErrorMessage(`Failed to export feedback: ${error}`);
        }
      }
    }),
  );

  // Secure Workspace command (Manual Hygiene)
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.secureWorkspace", async () => {
      await WorkspaceMigration.checkAndRepair(context);
      vscode.window.showInformationMessage(
        "🛡️ Workspace hygiene check complete.",
      );
    }),
  );
  // Panic stop command (B59): immediate stop of active monitoring loop.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.panicStop", async () => {
      const choice = await vscode.window.showWarningMessage(
        "Panic Stop will halt active FailSafe monitoring for this session. Continue?",
        { modal: true },
        "Stop Now",
      );
      if (choice !== "Stop Now") {
        return;
      }

      sentinel.stop();
      vscode.window.showWarningMessage(
        "FailSafe Panic Stop executed. Sentinel daemon halted. Re-run activation to resume monitoring.",
      );
    }),
  );

  // Resume monitoring command: restart Sentinel after panic stop.
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.resumeMonitoring", async () => {
      if (sentinel.isRunning()) {
        vscode.window.showInformationMessage(
          "FailSafe monitoring is already running.",
        );
        return;
      }
      await sentinel.start();
      vscode.window.showInformationMessage(
        "FailSafe monitoring resumed successfully.",
      );
    }),
  );
}

const SWITCH_MODE_ITEM = "$(arrow-swap) No plan yet — switch governance mode instead";

/** B66 funnel fix: resolve a planId before intent creation in enforce mode.
 *  Returns undefined when the user escapes (mode picker opened) or dismisses.
 *  Exported for direct unit coverage in create-intent-enforce.test.ts. */
export async function pickPlanIdForEnforce(
  planManager: PlanManager | undefined,
): Promise<string | undefined> {
  const plans = planManager?.getAllPlans() ?? [];
  const items = [
    ...plans.map((p) => ({ label: p.title, description: p.id, planId: p.id })),
    { label: SWITCH_MODE_ITEM, description: "", planId: undefined },
  ];
  const chosen = await vscode.window.showQuickPick(items, {
    placeHolder: "Enforce mode requires a plan. Select the plan this intent serves:",
  });
  if (!chosen) return undefined;
  if (!chosen.planId) {
    vscode.commands.executeCommand("failsafe.setGovernanceMode");
    return undefined;
  }
  return chosen.planId;
}

export function registerGovernanceCommands(
  context: vscode.ExtensionContext,
  intentService: IntentService,
  workspaceRoot: string,
  planManager?: PlanManager,
) {
  // Set Governance Mode Command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.setGovernanceMode", async () => {
      const currentMode = vscode.workspace
        .getConfiguration("failsafe")
        .get<string>("governance.mode", "enforce");

      const modes = [
        {
          label: "$(lock) Enforce",
          description:
            "Default. Policy checks and L3 approvals on supported paths. Editor saves are observed, not prevented by FailSafe.",
          value: "enforce",
        },
        {
          label: "$(lightbulb) Assist",
          description:
            "Smart defaults, auto-intent creation, gentle prompts.",
          value: "assist",
        },
        {
          label: "$(eye) Observe",
          description:
            "No blocking, just visibility and logging. Zero friction.",
          value: "observe",
        },
      ];

      const choice = await vscode.window.showQuickPick(modes, {
        placeHolder: `Current mode: ${currentMode}. Select a new governance mode:`,
      });

      if (choice) {
        await vscode.workspace
          .getConfiguration("failsafe")
          .update(
            "governance.mode",
            choice.value,
            vscode.ConfigurationTarget.Workspace,
          );
        vscode.window.showInformationMessage(
          `FailSafe governance mode set to: ${choice.value}`,
        );
      }
    }),
  );

  // Create Intent Command
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.createIntent", async () => {
      // B66: enforce mode requires a planId — resolve it FIRST so the
      // command cannot dead-end in IntentService's planId throw.
      let planId: string | undefined;
      const mode = vscode.workspace
        .getConfiguration("failsafe")
        .get<string>("governance.mode", "enforce");
      if (mode === "enforce") {
        planId = await pickPlanIdForEnforce(planManager);
        if (!planId) return; // escape item or dismissal already handled
      }

      // 1. Select Type
      const type = await vscode.window.showQuickPick(
        ["feature", "bugfix", "refactor", "security", "docs"] as IntentType[],
        { placeHolder: "Select Intent Type" },
      );
      if (!type) return;

      // 2. Input Purpose
      const purpose = await vscode.window.showInputBox({
        prompt: "Enter Intent Purpose (Why are you doing this?)",
        placeHolder: "Short, descriptive sentence",
      });
      if (!purpose) return;

      // 3. Define Scope (Simulated Wizard)
      const scopeInput = await vscode.window.showInputBox({
        prompt: "Enter Scope (File paths, comma separated)",
        placeHolder: "src/main.ts, src/utils.ts",
      });
      const files = scopeInput
        ? scopeInput.split(",").map((s) => s.trim())
        : [];

      try {
        await intentService.createIntent({
          type: type as IntentType,
          purpose,
          scope: { files, modules: [], riskGrade: "L1" }, // Default L1 for now
          metadata: { author: "user", tags: [] },
          planId,
        });
        vscode.window.showInformationMessage("Intent Created Successfully");
        vscode.commands.executeCommand("failsafe.showMenu"); // Update UI
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        vscode.window.showErrorMessage(`Failed to create Intent: ${message}`);
      }
    }),
  );

  // Show Menu / Status
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.showMenu", async () => {
      // B340: in enforce mode the menu shows the effective status, never the file's.
      const active = await intentService.getEnforcedActiveIntent();
      if (!active) {
        const choice = await vscode.window.showInformationMessage(
          "FailSafe: No Active Intent. Policy may deny actions on supported paths. Editor saves are observed, not prevented by FailSafe.",
          "Create Intent",
          "Set Governance Mode",
        );
        if (choice === "Create Intent") {
          vscode.commands.executeCommand("failsafe.createIntent");
        } else if (choice === "Set Governance Mode") {
          vscode.commands.executeCommand("failsafe.setGovernanceMode");
        }
        return;
      }

      const choice = await vscode.window.showInformationMessage(
        `Active Intent: ${active.purpose} [${active.status}]`,
        "Approve or Veto",
        "Seal Intent",
      );

      // B340 (plan-b340 LD6): both go through their confirmed commands; the seal command checks
      // the effective status itself and refuses without a dialog when the intent is not approved.
      if (choice === "Approve or Veto") {
        await vscode.commands.executeCommand("failsafe.intent.decide");
      } else if (choice === "Seal Intent") {
        await vscode.commands.executeCommand("failsafe.intent.seal");
      }
    }),
  );

  // Sync Framework Command
  const frameworkSync = new FrameworkSync(workspaceRoot);
  context.subscriptions.push(
    vscode.commands.registerCommand("failsafe.syncFramework", async () => {
      const systems = await frameworkSync.detectSystems();
      const items = systems.map((system: DetectedSystem) => ({
        label: system.name,
        description: system.description,
        detail: system.hasGovernance
          ? "Governed"
          : system.isInstalled
            ? "Ungoverned"
            : "Not Detected",
        system,
      }));

      const choice = await vscode.window.showQuickPick(items, {
        placeHolder: "Select a system to propagate Qor-Logic Governance",
      });

      if (choice) {
        if (choice.system.isInstalled) {
          const result = await frameworkSync.propagate(choice.system.id);
          const parts: string[] = [];
          if (result.dirCopied) parts.push("framework dir copied");
          if (result.injectedPath) parts.push(`updated ${result.injectedPath}`);
          if (result.skipped) {
            vscode.window.showWarningMessage(
              `Qor-Logic: no changes made for ${choice.label} (${result.skipReason ?? "no propagation steps available"}).`,
            );
          } else {
            vscode.window.showInformationMessage(
              `Qor-Logic propagated to ${choice.label}: ${parts.join(", ")}.`,
            );
          }
        } else {
          vscode.window.showWarningMessage(
            `${choice.label} is not detected in this workspace.`,
          );
        }
      }
    }),
  );
}
