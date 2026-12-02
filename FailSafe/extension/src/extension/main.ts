/**
 * FailSafe (feat. QorLogic)
 *
 * Main extension entry point.
 * Decomposed into bootstrap modules for Section 4 Simplicity.
 */

import * as path from "path";
import * as vscode from "vscode";
import { Logger } from "../shared/Logger";
import { VscodeLogSink } from "../core/adapters/vscode/VscodeLogSink";
import { FeedbackManager } from "../genesis/FeedbackManager";
import { FailSafeMCPServer } from "../mcp/FailSafeServer";
import { FailSafeChatParticipant } from "../genesis/chat/FailSafeChatParticipant";
import { WorkspaceMigration } from "../qorelogic/WorkspaceMigration";
import { GenesisManager } from "../genesis/GenesisManager";
import { QorLogicManager } from "../qorelogic/QorLogicManager";
import { SentinelDaemon } from "../sentinel/SentinelDaemon";
import { EventBus } from "../shared/EventBus";
import { GovernanceStatusBar } from "../governance/GovernanceStatusBar";
import { LedgerManager } from "../qorelogic/ledger/LedgerManager";
import { ShadowGenomeManager } from "../qorelogic/shadow/ShadowGenomeManager";
import { ConsoleServer } from "../roadmap";
import { AgentHealthIndicator } from "../sentinel/AgentHealthIndicator";

// Bootstrap Modules
import { bootstrapCore } from "./bootstrapCore";
import { bootstrapGovernance } from "./bootstrapGovernance";
import { bootstrapQorLogic } from "./bootstrapQorLogic";
import { bootstrapSentinel } from "./bootstrapSentinel";
import { bootstrapGenesis } from "./bootstrapGenesis";
import { bootstrapMCP } from "./bootstrapMCP";
import { bootstrapOpenDesignMcp } from "./bootstrapOpenDesignMcp";
import { bootstrapAcpProxy } from "./bootstrapAcpProxy";
import { bootstrapServers } from "./bootstrapServers";
import { bootstrapIdeActivity } from "./bootstrapIdeActivity";
import { registerAdvancedCommands } from "./bootstrapAdvancedCommands";
import { registerCommands, setConsoleThemeKey, setServerPort } from "./commands";
import { createVscodeFeatureGate } from "../core/adapters/vscode";
import { bootstrapStartupChecks } from "./bootstrapStartupChecks";
import { registerWorkspaceFolderChangeGuard } from "./workspaceFolderChangeGuard";
import { configureTrustedGitFromVscode } from "./trustedGitActivation";
import { registerSubstrateCommand } from "./substrate-command";
import { registerSarifImportCommand } from "./sarif-command";
import { registerGenerateTrackerManifestCommand } from "./tracker-manifest-command";
import { registerGovernanceSidecarCommand, wireGovernanceSidecarAutoEmit } from "./tracker-sidecar-command";
import { registerMcpInstallCommand } from "./mcp-install-command";
import { registerLinearImportCommand } from "./linear-command";
import { registerJiraImportCommand } from "./jira-command";
import { registerGitHubChecksCommand } from "./github-checks-command";
import { registerSentryImportCommand } from "./sentry-command";
import { registerAgentCliCommands } from "./agent-cli-command";
import { registerAgentObserveCommands } from "./agent-observe-command";
import { wireIntegrationEvidence } from "./integrationEvidenceWiring";
import { bootstrapCredentials } from "./credentials-command";
import { notifierConfig, notifyFailureText } from "../integrations/credentials/credentialGates";
import { SlackNotifier } from "../integrations/slack/SlackNotifier";
import { TeamsNotifier } from "../integrations/teams/TeamsNotifier";
import { activateEmbeddedRuntime, deactivateEmbeddedRuntime, setEmbeddedRestoreGate } from "./embeddedRuntimeActivation";
import { disposeResources } from "./disposeResources";
import { buildTeardownResources } from "./teardownResources";

let genesisManager: GenesisManager;
let qorelogicManager: QorLogicManager;
let sentinelDaemon: SentinelDaemon;
let eventBus: EventBus;
let logger: Logger;
let feedbackManager: FeedbackManager;
let governanceStatusBar: GovernanceStatusBar;
let ledgerManager: LedgerManager;
let shadowGenomeManager: ShadowGenomeManager;
let mcpServer: FailSafeMCPServer | undefined;
let consoleServer: ConsoleServer | undefined;
// #388 F2: these own WorkspaceMutationBus watchers and are constructed EARLY,
// long before `consoleServer` exists. `context.subscriptions` alone cannot
// release them on an activation failure — VS Code disposes that store on
// extension unload, and a rejected `activate()` never unloads — so they need
// module-level handles reachable from teardownActivatedResources().
let planManager: import("../qorelogic/planning/PlanManager").PlanManager | undefined;
let trustEngine: import("../qorelogic/trust/TrustEngine").TrustEngine | undefined;
let featureGate:
  | import("../core/FeatureGateService").FeatureGateService
  | undefined;

// Test-harness re-entry guard: vscode-test occasionally racing two
// workspace-folder updates can trigger two parallel activate() invocations
// (sometimes across two extension-host PIDs sharing the same workbench
// command registry). Without the guard, the second activate fails on
// duplicate `failsafe.breakGlass` registration. Module-level flag is reset
// at deactivate; the duplicate-command catch covers the cross-process case.
let __failsafeActivated = false;

// Tears down every long-lived resource `activate()` may have already
// acquired, independently of whether the others succeed or fail. Shared by
// `deactivate()` (normal teardown) and `activate()`'s catch block
// (crash-during-activation teardown) so a partial-activation failure does
// not leak the resources it already started, and so a broken resource's
// teardown failure is logged instead of aborting every subsequent one.
async function teardownActivatedResources(): Promise<void> {
  await disposeResources(
    buildTeardownResources({
      consoleServer,
      planManager,
      ledgerManager,
      shadowGenomeManager,
      sentinelDaemon,
      mcpServer,
      qorelogicManager,
      trustEngine,
      genesisManager,
      governanceStatusBar,
      eventBus,
    }),
    logger,
  );
}

export async function activate(
  context: vscode.ExtensionContext,
): Promise<void> {
  if (__failsafeActivated) {
    return;
  }
  __failsafeActivated = true;
  const logSink = new VscodeLogSink("FailSafe");
  logger = new Logger("FailSafe", undefined, logSink);
  logger.info("Activating FailSafe...");

  try {
    // 0. Workspace-folder-change guard (GH #240): FailSafe binds
    // workspaceRoot and every downstream watcher/server to
    // workspaceFolders[0] once, here, at activation. Register the guard
    // before anything else captures that snapshot so an in-place folder
    // add/remove afterward is surfaced instead of silently ignored.
    registerWorkspaceFolderChangeGuard(context, logger);

    // 0.5. Trusted git (v6.0.7 lane E): every git subprocess resolves an
    // absolute git outside the workspace folders. Synchronous, and before
    // bootstrapCore, the first git consumer.
    configureTrustedGitFromVscode(context);

    // 1. Core
    const core = await bootstrapCore(context, logger, logSink);
    const spawner = await activateEmbeddedRuntime(context); // #463 PR-2: the embedded Qor-logic runtime
    // #388 F2: publish the handle immediately so an activation failure below
    // still releases the plans/roadmap watchers via teardownActivatedResources().
    planManager = core.planManager;
    eventBus = core.eventBus;
    featureGate = createVscodeFeatureGate(core.configManager);

    // Hygiene Automation
    await WorkspaceMigration.checkAndRepair(context);

    // 1.5 IDE Activity (task/debug lifecycle → EventBus)
    bootstrapIdeActivity(context, core);

    // 1.6 Integration credentials (#482): Secret Storage only, loaded (with a
    // bounded wait) before any command, notifier or snapshot can ask for one.
    const credentials = await bootstrapCredentials(
      context, { appendLine: (line) => logger.info(line) }, logger,
    );

    // 2. Governance
    const gov = await bootstrapGovernance(context, core, logger);
    setEmbeddedRestoreGate({ evaluateAction: (a) => gov.enforcementEngine.evaluateAction(a), getActiveIntentId: async () => (await gov.intentService.getActiveIntent())?.id ?? null });
    governanceStatusBar = gov.governanceStatusBar;

    // 3. QorLogic
    // #388: publish trustEngine AT CONSTRUCTION (inside bootstrapQorLogic),
    // not from the resolved value — TrustEngine is built near the top of that
    // function and several throw sites precede its return.
    const qor = await bootstrapQorLogic(context, core, gov, logger, (te) => {
      trustEngine = te;
    });
    qorelogicManager = qor.qorelogicManager;
    ledgerManager = qor.ledgerManager;
    shadowGenomeManager = qor.shadowGenomeManager;

    // 3.4 Late-bind ledger to governance services created before QorLogic
    gov.releasePipelineGate.setLedgerManager(qor.ledgerManager);
    // B340 (plan-b340 LD4): the effective intent status reads the SOA ledger; until now it read PULSE.
    gov.intentService.setLedgerGetter(() => qor.ledgerManager);
    gov.governanceStatusBar.update(await gov.intentService.getEnforcedActiveIntent());
    gov.complianceExporter.setLedgerManager(qor.ledgerManager);
    gov.complianceExporter.setShadowGenomeManager(qor.shadowGenomeManager);
    gov.provenanceTracker.setLedgerManager(qor.ledgerManager);

    // B-EM-2: hydrate the mode-transition ring from the persistent ledger so
    // the Governance tab transition feed survives extension reload. Non-fatal
    // on ledger query failure (logger.warn + continue with empty ring).
    if (qor.ledgerManager.isAvailable()) {
      try {
        await core.modeTransitionHistory.hydrateFromLedger(qor.ledgerManager);
      } catch (err) {
        logger.warn("ModeTransitionHistory.hydrateFromLedger failed", {
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    // Wire RBAC persistence (deferred — ledgerManager not available at governance bootstrap)
    if (qor.ledgerManager.isAvailable()) {
      gov.rbacManager.setDatabase(
        qor.ledgerManager.getDatabase() as unknown as import('../shared/types/database').CheckpointDb,
      );
    }

    // 3.5-3.11 Gap commands, ceremony, commit hooks (extracted to bootstrapAdvancedCommands)
    registerAdvancedCommands(
      context,
      {
        ledgerManager: qor.ledgerManager,
        policyEngine: qor.policyEngine,
        breakGlass: qor.breakGlass,
        systemRegistry: qor.systemRegistry,
        commitGuard: gov.commitGuard,
        configManager: core.configManager,
        workspaceRoot: core.workspaceRoot,
        showRevert: (checkpointId) => genesisManager.showRevert(checkpointId),
        eventBus: core.eventBus,
      },
      logger,
    );

    // 3.12 Substrate runner command (qor.scripts WARN-only governance checks),
    // spawning only through the activation's embedded-runtime spawner (#463 PR-2).
    registerSubstrateCommand(
      context,
      core.eventBus,
      spawner,
      core.mutationBus, // B-SUBSTRATE-3: enables the seal auto-hook
    );

    // 3.13 SARIF offline import (B-INT-9 / #99): parse a SARIF file → upsert
    // findings as WARN-only risk records.
    registerSarifImportCommand(context, core.workspaceRoot);

    // 3.13b Tracker manifest generator (GH #174): scaffold docs/roadmap/programs.yaml
    // from merged PRs + CHANGELOG (+ the Bicameral decision graph when connected)
    // so any repo gets a detailed Development Tracker.
    registerGenerateTrackerManifestCommand(
      context, core.workspaceRoot,
      () => consoleServer?.getBicameralClient() ?? null,
    );

    // 3.13c Governance tracker sidecar (GH #194; A.2): emit a Development Tracker manifest
    // PROJECTED from the governance ledger (META_LEDGER + FEATURE_INDEX) to a generated
    // sidecar (docs/roadmap/programs.generated.yaml) — the governed-repo authoritative
    // source, distinct from the operator's hand-curated programs.yaml (FX859, never
    // clobbered). On-demand command + opt-in auto-emit on governance writes.
    registerGovernanceSidecarCommand(context, core.workspaceRoot);
    wireGovernanceSidecarAutoEmit(context, core.workspaceRoot, core.mutationBus);

    // 3.14 Governed MCP install (B-INT-13/14): risk-scored install of catalog
    // MCP integrations (Context7, Mermaid Chart) into .mcp.json.
    registerMcpInstallCommand(context, core.workspaceRoot);

    // 3.14a Read-only issue → intent-preview imports (Linear #97, Jira #98).
    registerLinearImportCommand(context, credentials.creds);
    registerJiraImportCommand(context, credentials.creds, credentials.endpoints);

    // 3.14b GitHub Checks publish (#96): post SHIELD verdicts as Check Runs.
    registerGitHubChecksCommand(context, credentials.creds, credentials.endpoints);

    // 3.14c Sentry runtime-regression import (#102): pull a project's unresolved
    // issues read-only → upsert as risk records.
    registerSentryImportCommand(context, core.workspaceRoot, credentials.creds, credentials.endpoints);

    // 3.14d Governed CLI agent wrappers (Group B — #104 Continue, #107 Aider):
    // run a headless coding-agent CLI in a disposable worktree (#475); its
    // changes are quarantined until the operator applies them in the same
    // invocation. Risk is classified with the live PolicyEngine.
    registerAgentCliCommands(context, {
      workspaceRoot: core.workspaceRoot,
      policyEngine: qor.policyEngine,
      ledger: qor.ledgerManager,
      auditDir: path.join(context.globalStorageUri.fsPath, "agent-runs"),
      creds: credentials.creds,
      credentialUi: credentials.ui,
    });

    // 3.14e Agent observe/audit (Group C — #106 Cline/Roo/Kilo MCP-policy audit,
    // #105 OpenHands run observer). Read-only; no spawning, no mutation.
    registerAgentObserveCommands(context, core.workspaceRoot);

    // 3.15 Slack + Teams notify-only (#100 / #101): post governance enforcement
    // events to a configured incoming webhook. Disabled by default; non-blocking.
    // Delivery failures never block, but they are logged every time and warned
    // once per channel per session — an undelivered VETO alert must not look
    // like an absence of vetoes.
    const notifyFailureWarned = new Set<string>();
    const reportNotifyFailure =
      (channel: 'Slack' | 'Teams') =>
      (failure: { kind: string; status?: number; error?: string }) => {
        logger.warn(`${channel} governance notification not delivered`, failure);
        if (notifyFailureWarned.has(channel)) return;
        notifyFailureWarned.add(channel);
        const reason = failure.error ?? `HTTP ${failure.status ?? 'unknown'}`;
        void vscode.window.showWarningMessage(notifyFailureText(channel, reason));
      };
    const notifyCredentialWarned = new Set<string>();
    const notifierEnabled = (key: string): boolean =>
      vscode.workspace.getConfiguration('failsafe').get<boolean>(key, false);

    new SlackNotifier(
      core.eventBus,
      () => notifierConfig(credentials.creds, 'Slack', notifierEnabled('integrations.slack.enabled'), credentials.ui, notifyCredentialWarned),
      undefined,
      reportNotifyFailure('Slack'), undefined, core.workspaceRoot,
    ).register();
    new TeamsNotifier(
      core.eventBus,
      () => notifierConfig(credentials.creds, 'Teams', notifierEnabled('integrations.teams.enabled'), credentials.ui, notifyCredentialWarned),
      undefined,
      reportNotifyFailure('Teams'), undefined, core.workspaceRoot,
    ).register();

    // 4. Sentinel
    const sentinel = await bootstrapSentinel(context, core, qor, logger);
    sentinelDaemon = sentinel.sentinelDaemon;

    // 4.1. v6.0.8 integration evidence (#479 health store, #480 tracker intent
    //      drafts, #477 OpenHands evidence key + timeline provider). Its own
    //      try/catch: a failure here is logged and never stops activation; the
    //      commands then report the evidence as unavailable.
    try {
      wireIntegrationEvidence(context, {
        intentService: gov.intentService,
        planManager: core.planManager,
        timeline: sentinel.agentTimelineService,
        governanceMode: () => gov.enforcementEngine.getGovernanceMode(),
      });
    } catch (err) {
      logger.error("Integration evidence wiring failed", err);
    }

    // 6. Genesis
    genesisManager = await bootstrapGenesis(
      context,
      core,
      qor,
      sentinel,
      logger,
    );

    // 7. Feedback
    feedbackManager = new FeedbackManager(context);

    // 8. Servers (Roadmap + Webview providers) - single server on port 9376
    const servers = await bootstrapServers(
      context,
      {
        planManager: core.planManager,
        qorelogicManager,
        sentinelDaemon,
        eventBus,
        workspaceRoot: core.workspaceRoot,
        systemRegistry: qor.systemRegistry,
        configManager: core.configManager, spawner,
        mutationBus: core.mutationBus,
        modeTransitionHistory: core.modeTransitionHistory,
        getGovernanceMode: () => gov.enforcementEngine.getGovernanceModeState(),
        // B151: back the universal governance interceptor for bicameral routes.
        enforcementEngine: gov.enforcementEngine,
        // #83A: commit-check route token gate + live hook port.
        commitGuard: gov.commitGuard,
        commitGuardPortSource: gov.commitGuardPortSource,
        credentials,
        // #532 part B: delivery routes, commit-check active-intent read, assessment command.
        intentService: gov.intentService,
        // B340: refresh the status bar with the effective status after a decision or seal.
        onIntentDecided: () => {
          void gov.intentService.getEnforcedActiveIntent().then((intent) => gov.governanceStatusBar.update(intent), () => undefined);
        },
      },
      logger,
    );
    consoleServer = servers.consoleServer;

    // 8.1. MCP Server (deferred from step 5 to step 8.1 so RiskManager
    //      constructed by bootstrapServers can be wired into the
    //      failsafe.create_risk tool. Per plan-qor-model-sourced-risks Phase 2.
    //      mcpServer is otherwise unused by Genesis/chat/server steps.)
    mcpServer = await bootstrapMCP(context, sentinel, qor, gov, logger, servers.riskManager);

    // 8.1b. Open Design v1.1 MCP + SSE + daemon-probe bootstrap.
    //       Registers the `failsafe.openDesign.registerMcp` operator wizard.
    //       Per plan-open-design-integration-v1.1.md Phase 2.
    // B-OD-8: wire the Open Design create_artifact L3 path — push the live
    // client to ConsoleServer (for the open-design-create-artifact route) and
    // construct the Buffer & auto-execute listener (eventBus + ledger).
    bootstrapOpenDesignMcp(context, core.workspaceRoot, {
      eventBus,
      ledgerManager,
      onClient: (c) => consoleServer?.setOpenDesignClient(c),
    });

    // 8.1c. ACP enforce-proxy install UX (GH #172 Part 2). Registers the
    //       failsafe.acp.install/uninstallGovernedProxy operator commands that
    //       register a FailSafe-governed twin in Devin Desktop's ACP registry.
    bootstrapAcpProxy(context, core.workspaceRoot);

    // 8.2. Chat participant (deferred so RiskManager is available for the
    //      /risk subcommand. Per plan-qor-model-sourced-risks Phase 4.)
    try {
      const chatParticipant = new FailSafeChatParticipant(
        gov.intentService,
        sentinelDaemon,
        qorelogicManager,
        servers.riskManager,
      );
      context.subscriptions.push({ dispose: () => chatParticipant.dispose() });
    } catch (e) {
      logger.error("Failed to register chat participant", e);
    }

    // Wire dynamic port for workspace isolation
    setServerPort(servers.actualPort, core.workspaceRoot);
    // #601: Console links opened by VS Code carry the key that lets that page change the theme.
    setConsoleThemeKey(servers.consoleServer.getThemeKey());

    // 8.5. Agent Health Indicator (needs sentinelDaemon + riskManager + trustEngine)
    const agentHealthIndicator = new AgentHealthIndicator(
      eventBus,
      servers.riskManager,
      qor.trustEngine,
      sentinelDaemon,
    );
    context.subscriptions.push(agentHealthIndicator);

    // 8.6. Wire agent services to ConsoleServer for Command Center API
    consoleServer.setAgentTimelineService(sentinel.agentTimelineService);
    consoleServer.setAgentHealthIndicator(agentHealthIndicator);
    consoleServer.setAgentRunRecorder(sentinel.agentRunRecorder);

    // 8.7. Wire file edit detection for external agent capture (B182)
    context.subscriptions.push(
      vscode.workspace.onWillSaveTextDocument((event) => {
        sentinel.agentRunRecorder.handleFileEdit(event.document.uri.fsPath, "vscode-user");
      }),
    );

    // 9. Commands
    registerCommands(
      context,
      genesisManager,
      qorelogicManager,
      sentinelDaemon,
      feedbackManager,
      servers.riskManager,
      gov.intentService,
      eventBus,
    );

    // 10. Startup Checks (extracted to bootstrapStartupChecks.ts — B97)
    bootstrapStartupChecks(context, core, qor);

    eventBus.emit("failsafe.ready", {
      timestamp: new Date().toISOString(),
      components: {
        genesis: true,
        qorelogic: true,
        sentinel: sentinelDaemon.isRunning(),
      },
    });

    vscode.window.showInformationMessage(
      "FailSafe is now protecting your workspace",
    );

    // #482: plain-text credentials are offered for the move once FailSafe is up.
    credentials.offerMigration();
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    // Cross-process duplicate-registration race: when vscode-test spawns a
    // parallel extension-host on the same workbench (multi-fixture suites),
    // both hosts try to register `failsafe.*` commands. The second host hits
    // "command 'failsafe.X' already exists". Treat this as a benign no-op
    // (the existing host's handlers remain wired) rather than throwing —
    // throwing here trips vscode-test's commands-not-found cascade across
    // all subsequent test assertions.
    if (/command '.*' already exists/.test(msg) || /EADDRINUSE/.test(msg)) {
      logger.info("FailSafe already activated in a sibling extension host; skipping duplicate bootstrap.");
      // Best-effort cleanup of anything this partial activate did start.
      await teardownActivatedResources();
      __failsafeActivated = false;
      return;
    }
    logger.error("Activation failed", error);
    // Crash during activation: whatever was already acquired above (server,
    // ledger connection, sentinel daemon, ...) is otherwise leaked forever,
    // and the module-level re-entry guard would otherwise stay stuck `true`
    // for the lifetime of this extension host, silently no-op'ing any retry
    // that doesn't go through a full window reload.
    await teardownActivatedResources();
    __failsafeActivated = false;
    throw error;
  }
}

export async function deactivate(): Promise<void> {
  logger?.info("Deactivating FailSafe...");
  deactivateEmbeddedRuntime();
  await teardownActivatedResources();
  __failsafeActivated = false;
}
