# Qor-logic consumer integration contract

Contract id: `qor-logic-consumer` (registry row `integration-contract-qor-logic-consumer`). Recorded against main `c36b9ee2`, updated for #463 and rewritten for #463 PR-2: FailSafe runs Qor-logic 0.176.1 only through the verified Python runtime bundled with the extension, never through a user Python or pip; conformance with 0.176.1 is not attested (the tested-against version is still 0.169.0). Feature states use the five states defined in [the integration portfolio](../INTEGRATION_PORTFOLIO.md); the disposition is the owner's work-queue decision of 2026-10-18 (#538); COMPLETE means finish the named gaps, not that the integration is complete.

No legacy contract review exists for this integration.

**Owned files:**
- `FailSafe/extension/src/qorlogic/consumer/`
- `FailSafe/extension/src/qorlogic/embeddedRun.ts`

Shared modules it uses (not owned here): the embedded runtime modules under `FailSafe/extension/src/qorlogic/` (`embeddedRuntime.ts`, `embeddedRuntimeVerify.ts`, `embeddedReadiness.ts`, `embeddedStatus.ts`, `legacyInstalls.ts`, `skillBackups.ts`, `skillBackupFs.ts`, `runtimePathContribution.ts`), `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts`, `FailSafe/extension/src/qorlogic/hostLayouts.ts`, `qorHostInstallOutput.ts`, `qorHostReceiptVerify.ts`, `skillEnumeration.ts`, `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts`, `FailSafe/extension/src/extension/installSkillsHandler.ts`, `FailSafe/extension/src/extension/bootstrapWorkspace.ts`.

## Customer job

A developer who governs work with the Qor-logic cycle wants FailSafe to run a known, verified Qor-logic without installing or upgrading anything on the machine, to keep their existing skills recoverable when it installs new ones, and to read the cycle's file artifacts (ledger, feature index, tracker manifest, audit gate) without silently treating a broken or too-old artifact as an empty one.

## Measurable value

Metric: every artifact read through the adapter returns one of five explicit states instead of an indistinguishable empty value `FailSafe/extension/src/qorlogic/consumer/types.ts:9-10` (`Explicit artifact classification`).
Metric: a Qor-logic process starts only from the bundled interpreter after its tree verifies against the runtime manifest `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:85` (`embedded-runtime-corrupt:`).
Baseline: how often an artifact is malformed or below the version floor in real workspaces is not measured (unverified).

## Why not simply ask an agent

An agent can run `pip install`, but it does not verify every file of the interpreter it starts against a manifest, does not strip inherited `PYTHON*` variables, does not back up the host's skill files before replacing them, and cannot give the Console a classified, provenance-carrying view of every artifact on each hub refresh. The adapter and the embedded runtime path do those locally and never write the artifacts they read.

## API documentation

`docs/integrations/INTEGRATION_DOCS_INDEX.md` has no row for the Qor-logic package or PyPI (unverified: searched the index for "qor-logic" and "PyPI" at c36b9ee2).
The runtime is resolved from `<extension>/runtime` and its `MANIFEST.json`; the manifest's target must equal this host's target `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:83` (`embedded-runtime-target-mismatch`).
In development mode an override directory is honored only outside every workspace folder `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:68` (`development mode needs`).
The override is refused when its real path, or its launcher directory's, resolves into a workspace folder through a link, or when it is itself a link `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:56` (`embedded-runtime-override-inside-workspace`).

## Privileges and scopes

Credential: none; FailSafe runs no pip and contacts no package index for Qor-logic `FailSafe/extension/src/qorlogic/embeddedRun.ts:72` (`not-the-embedded-interpreter`).
The setting `failsafe.qorlogic.pythonPath` is deprecated and only a detection hint `FailSafe/extension/package.json:415` (`"markdownDeprecationMessage": "Ignored for governance`).
The spawned interpreter is the verified embedded one, re-checked by the trusted-path rule on every spawn, with an argv array and no shell `FailSafe/extension/src/qorlogic/embeddedRun.ts:75` (`exe = checkPath(cmd, options.cwd)`).
Every Qor-logic argv is `-I -B -X utf8`, built in one place `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:99` (`return [runtime.command, '-I', '-B', '-X', 'utf8', ...tail];`).
The child environment drops every inherited `PYTHON*` variable and sets PR-1's isolation values `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:104` (`PYTHONSAFEPATH: '1',`).
The artifact adapter is read-only by contract `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:7-8` (`Read-only by contract: the adapter never writes or repairs canonical`).

## Feature state

| Capability | State | Symbol | Reached from | Test (depth) | Notes |
|---|---|---|---|---|---|
| embedded-runtime-resolution | main-unreleased | `resolveEmbeddedRuntime` `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:78` (`export async function resolveEmbeddedRuntime(`) | `FailSafe/extension/src/extension/main.ts:144` (`const spawner = await activateEmbeddedRuntime(context);`) | `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs` (unit) | Rejects missing, target-mismatch and corrupt trees; never falls back |
| isolated-embedded-spawn | main-unreleased | `createEmbeddedRun` `FailSafe/extension/src/qorlogic/embeddedRun.ts:60` (`export function createEmbeddedRun(`) | `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts:60` (`export async function activateEmbeddedRuntime(`) | `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs` (unit) | One activation spawner threaded to the invoker, ingestor, Console CLI runner and shadow-genome client |
| runtime-readiness | main-unreleased | `createRuntimeReadiness` `FailSafe/extension/src/qorlogic/embeddedReadiness.ts:55` (`export function createRuntimeReadiness(`) | `FailSafe/extension/src/extension/bootstrapServers.ts:168` (`getQorLogicVerifier: async () => embeddedRuntimeStatus`) | `FailSafe/extension/src/test/roadmap/governanceReadiness.test.cjs` (unit) | Code Integrity exits and launch refusals are sticky for the activation `FailSafe/extension/src/qorlogic/embeddedReadiness.ts:35` (`const CODE_INTEGRITY_EXITS`) |
| legacy-install-classification | main-unreleased | `classifyLegacyInstalls` `FailSafe/extension/src/qorlogic/legacyInstalls.ts:116` (`export function classifyLegacyInstalls(`) | `FailSafe/extension/src/qorlogic/embeddedStatus.ts:39` (`export function collectLegacy(`) | `FailSafe/extension/src/test/qorlogic/legacyInstallClassify.test.cjs` (unit) | Reads METADATA and receipts only; nothing is executed |
| skill-backup-restore | main-unreleased | `backupReceiptFiles` `FailSafe/extension/src/qorlogic/skillBackups.ts:53` (`export function backupReceiptFiles(`) | `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts:158` (`const backup = backupReceiptFiles(this.workspaceRoot, host);`) | `FailSafe/extension/src/test/qorlogic/legacyInstallClassify.test.cjs` (unit) | Restore through `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts:68` (`registerCommand('failsafe.qorlogic.restoreSkills'`) |
| runtime-path-contribution | main-unreleased | `applyRuntimePath` `FailSafe/extension/src/qorlogic/runtimePathContribution.ts:14` (`export function applyRuntimePath(`) | `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts:66` (`applyRuntimePath(context.environmentVariableCollection, runtime);`) | `FailSafe/extension/src/test/qorlogic/runtimePathContribution.test.cjs` (unit) | Prepends only the launcher directory |
| version-floor-check | main-unreleased | `embeddedRuntimeStatus` `FailSafe/extension/src/qorlogic/embeddedStatus.ts:17` (`export function embeddedRuntimeStatus(`) | `FailSafe/extension/src/extension/bootstrapServers.ts:168` (`getQorLogicVerifier: async () => embeddedRuntimeStatus`) | `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs` (unit) | Floor constant `FailSafe/extension/src/qorlogic/hostLayouts.ts:80` (`export const MIN_QOR_LOGIC_VERSION`) |
| host-install-receipt-verification | main-unreleased | `verifyHostInstallReceipt` `FailSafe/extension/src/qorlogic/qorHostReceiptVerify.ts:96` (`export function verifyHostInstallReceipt(`) | `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts:114` (`const verified = verifyHostInstallReceipt(this.workspaceRoot, host);`) | `FailSafe/extension/src/test/qorlogic/qorHostReceiptVerify.test.ts` (unit) | A zero exit needs one positive "Installed N files to HOST" line whose N equals the verified receipt's file count `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts:118` (`install-output-receipt-count-mismatch`) |
| artifact-classification | verified-shipped | `readMetaLedgerArtifact` `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:199` (`export function readMetaLedgerArtifact(`) | `FailSafe/extension/src/roadmap/services/ConsoleRouteRegistrar.ts:297` (`readMetaLedgerEnvelope: () => readMetaLedgerArtifact(h.workspaceRoot)`) | `FailSafe/extension/src/test/qorlogic/consumer/consumer-adapter.test.ts` (unit) | Also read by the tracker route `FailSafe/extension/src/roadmap/routes/TrackerRoute.ts:73` (`const ledger = readMetaLedgerArtifact(workspaceRoot);`) |
| compatibility-diagnostics | verified-shipped | `buildConsumerDiagnostics` `FailSafe/extension/src/qorlogic/consumer/diagnostics.ts:41` (`export function buildConsumerDiagnostics(`) | `FailSafe/extension/src/roadmap/services/WorkspaceArtifactBuilder.ts:108` (`qorConsumer: buildConsumerDiagnostics(this.workspaceRoot, {`) | `FailSafe/extension/src/test/qorlogic/consumer/consumer-diagnostics.test.ts` (unit) | Carried in the hub payload `FailSafe/extension/src/roadmap/services/hub-payload-assembler.ts:63` (`qorConsumer: input.artifacts.qorConsumer,`) |

## Inbound fields

From the extension package: the runtime's `MANIFEST.json` (target, Python and Qor-logic versions, per-file digests) `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:85` (`problemPath(problems[0])`).
From the qor CLI: the "Installed N files to HOST" line and the host's install receipt with per-file SHA-256 `FailSafe/extension/src/qorlogic/qorHostInstallOutput.ts:10` (`const INSTALLED = /^Installed ([1-9][0-9]{0,5}) files to`).
From an existing external install: the `Version:` line of `qor_logic-<v>.dist-info/METADATA`, read with a 64 KiB bound and never executed `FailSafe/extension/src/qorlogic/legacyInstalls.ts:28` (`const METADATA_MAX = 64 * 1024;`).
From a spawn: the exit code and spawn error code, classified for Windows Code Integrity and launch refusals `FailSafe/extension/src/qorlogic/embeddedReadiness.ts:35-36` (`const LAUNCH_REFUSED_CODES`).
From the workspace: the ledger, feature index, tracker manifest and audit gate artifacts, read from disk `FailSafe/extension/src/qorlogic/consumer/diagnostics.ts:45-50` (`readFeatureIndexArtifact(root, opts),`).

## Outbound fields and egress

Repository content: no; the install argv carries only the host and scope, with the workspace as `QORLOGIC_PROJECT_DIR` `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts:167` (`env: { QORLOGIC_PROJECT_DIR: this.workspaceRoot },`).
Metadata: none from FailSafe; no pip or index is used, and whether the upstream `qor.cli install` process contacts a network is unverified.
Graph relationships: no `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:7-8` (`envelopes are views`).
Governance evidence: no; the adapter never writes the artifacts it classifies `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:7` (`the adapter never writes or repairs canonical`).
Consent for the install: the bootstrap command installs skills only after a modal confirmation in interactive mode `FailSafe/extension/src/extension/bootstrapWorkspace.ts:118` (`{ modal: true }, "Install skills",`).
Consent for the install: activation runs bootstrap in silent mode, which never installs `FailSafe/extension/src/extension/bootstrapServers.ts:479` (`void runWorkspaceBootstrap(bootstrapDeps, "silent")`), and every non-interactive mode defers skill installs `FailSafe/extension/src/extension/bootstrapWorkspace.ts:114` (`auto installs disabled`).
Consent for the install: the Console scaffold route shows the validated hosts, scope and skills, the embedded runtime and the backup in a modal VS Code dialog and runs the install steps only after approval `FailSafe/extension/src/roadmap/routes/installAuthorization.ts:86` (`bundled with the extension`).

## Transformations

The installed version shown to the hub is the verified manifest's, and only while the readiness is `verified` `FailSafe/extension/src/qorlogic/embeddedStatus.ts:17` (`export function embeddedRuntimeStatus(`).
The floor no longer authorizes installs; the frozen target is an intended release, not a conformance pass `FailSafe/extension/src/qorlogic/hostLayouts.ts:82` (`Intended frozen upstream release. NOT a conformance PASS.`).
An existing host install is classified equal, below, above or unknown by comparing its receipt digests with the embedded or external variant files; an external version under the floor is `below-readable-floor` `FailSafe/extension/src/qorlogic/legacyInstalls.ts:104` (`below-readable-floor`).
An installed version that differs from the tested-against version is reported as untested, advisory only `FailSafe/extension/src/qorlogic/consumer/types.ts:53-56` (`installed is not the tested-against version. Advisory.`); the tested-against version is still 0.169.0 `FailSafe/extension/src/qorlogic/hostLayouts.ts:103` (`export const TESTED_AGAINST_QOR_LOGIC_VERSION = "0.169.0";`).
A below-floor version makes every artifact `unsupported`; a missing file is `unavailable`; an unreadable or unparsable one is `malformed` `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:102-113` (`return { artifact, state: 'unavailable', data: null, provenance`).
An `ok` artifact older than `maxAgeMs` becomes `stale` with its data kept `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:26-27` (`artifact older than this downgrades to`).

## Persisted artifacts

Before each consented install the receipt-listed skill files, and the receipt itself as the last entry, are copied to `.failsafe/backups/qor-skills/<host>/<timestamp>/` `FailSafe/extension/src/qorlogic/skillBackups.ts:31` (`return path.join(workspaceRoot, '.failsafe', 'backups', 'qor-skills', host);`), with a `backup.json` of relative paths, sizes and digests `FailSafe/extension/src/qorlogic/skillBackups.ts:93` (`manifestSha256: manifestDigest(files)`).
The terminal PATH contribution holds only the runtime's launcher directory and is removed on deactivation `FailSafe/extension/src/qorlogic/runtimePathContribution.ts:14` (`export function applyRuntimePath(`).
The adapter persists nothing; each envelope carries the source path, mtime and installed version as provenance `FailSafe/extension/src/qorlogic/consumer/types.ts:12-19` (`export interface ArtifactProvenance {`).

## Graph links

Implemented: none; envelopes name their source path but link nothing `FailSafe/extension/src/qorlogic/consumer/types.ts:13-14` (`Absolute path of the artifact the envelope was classified from.`).
Proposed (not built): ledger-entry-to-receipt and plan-to-intent edges, specified in `docs/architecture/INTEGRATION_SCENARIOS.md` (unverified: no code exists).

## Customer UI and actions

Command palette: "FailSafe: Bootstrap Workspace (verify governance runtime + scaffold)" `FailSafe/extension/package.json:215` (`"title": "FailSafe: Bootstrap Workspace (verify governance runtime + scaffold)"`).
Command palette: "FailSafe: Restore Qor-logic Skills from Backup" restores the newest backup for a host after a modal confirmation naming the host, timestamp and files `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts:113` (`{ modal: true, detail },`), and only when EnforcementEngine allows every destination (see Governance policy below).
Console: the governance readiness panel shows the runtime state, per-host skills, workspace governance and any external install `FailSafe/extension/src/roadmap/ui/modules/governance-readiness.js:62` (`export function renderGovernanceReadiness(bs) {`); a host with a backup gets a plain-text restore hint `FailSafe/extension/src/roadmap/ui/modules/governance-readiness.js:7` (`export const RESTORE_HINT`).
Console: the Install Skills modal posts to the scaffold route, which installs skills per host through the embedded runtime after you confirm in the VS Code dialog `FailSafe/extension/src/roadmap/ui/modules/install-skills-modal.js:227` (`settleGated(fetch('/api/actions/scaffold-skills', jsonPost(body)))`).
Console: selected-skill installs and global scope are refused before any process starts `FailSafe/extension/src/extension/installSkillsHandler.ts:154` (`Selected-skill installation is unavailable with frozen qor-logic 0.176.1`).
Console: the install preview answers 501 without running anything `FailSafe/extension/src/roadmap/routes/QorlogicRoute.ts:61-65` (`frozen-qor-logic-install-preview-unavailable`), and the skill list is empty and degraded without launching Python `FailSafe/extension/src/qorlogic/skillEnumeration.ts:34-37` (`frozen-qor-logic-selective-enumeration-unavailable`).
An unavailable runtime is reported once at activation `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts:55` (`the embedded governance runtime is unavailable`).

## Governance policy and enforceability limits

Enforced: only the embedded interpreter is spawned; any other command is refused `FailSafe/extension/src/qorlogic/embeddedRun.ts:72` (`spawnError: 'not-the-embedded-interpreter'`).
Enforced: an unverified runtime or a sticky policy state refuses every spawn site with `embedded-runtime-unavailable:<reason>` `FailSafe/extension/src/qorlogic/embeddedRun.ts:38` (`export function spawnerUnavailable(`).
Enforced: a changed, extra, missing or linked runtime file rejects the runtime `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:85` (`embedded-runtime-corrupt:`).
Enforced: a backup refuses receipt entries outside the host root, links and oversized files before any spawn, and a restore verifies containment, bounds, the exact file set and every digest before writing `FailSafe/extension/src/qorlogic/skillBackups.ts:217` (`export function restoreBackup(`).
Enforced: before the first restore write, every final destination is evaluated through `EnforcementEngine.evaluateAction` `FailSafe/extension/src/extension/main.ts:165` (`setEmbeddedRestoreGate({ evaluateAction: (a) => gov.enforcementEngine.evaluateAction(a)`), with the `ProposedAction` shape `GovernanceRouter` builds for editor saves (`file_write` or `file_create`, the active intent read just before each evaluation, `proposedBy` `vscode-user`) `FailSafe/extension/src/qorlogic/restoreAuthorization.ts:50` (`proposedBy: 'vscode-user'`). Only the `ProposedAction` shape is shared: restore does not run the router's evaluation-routing decision or its `GovernanceAdapter` preflight, so it always asks the engine. Only an all-`ALLOW` result proceeds, and `restoreBackup` refuses if its re-verified destination set differs from the evaluated set `FailSafe/extension/src/qorlogic/skillBackups.ts:221` (`skill-restore-refused:unauthorized-destination`). The temporary sibling files and the parent directories created under the host root are not evaluated separately.
Enforced: a skill install succeeds only with a positive host-specific confirmation line and a verified receipt whose files lie under the host base and match their SHA-256 `FailSafe/extension/src/qorlogic/qorHostReceiptVerify.ts:88` (`sha256OfFd(fd) !== item.sha256`); an empty or missing receipt is refused `FailSafe/extension/src/qorlogic/qorHostReceiptVerify.ts:65` (`return { ok: false, error: 'install-receipt-missing' };`).
Enforced: a below-floor version makes consumers see `unsupported` instead of data `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:57-61` (`is below the required minimum`).
Advisory: `untested` never blocks a read `FailSafe/extension/src/qorlogic/consumer/types.ts:45-49` (`deliberately does NOT feed this`).
Not attested: the frozen version is an intended target, not a conformance pass `FailSafe/extension/src/qorlogic/hostLayouts.ts:82` (`Intended frozen upstream release. NOT a conformance PASS.`); the unsigned runtime may be blocked on a host that enforces Smart App Control (unverified on such hosts).

## Failure, offline, stale and permission semantics

Missing runtime: resolution rejects `embedded-runtime-missing` and nothing starts `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:68` (`embedded-runtime-missing`).
Wrong platform: `embedded-runtime-target-mismatch` `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:83` (`embedded-runtime-target-mismatch`).
Windows Code Integrity: exit 0xC0E90002 (unsigned or signed) becomes `blocked-by-policy`; EPERM, EACCES or UNKNOWN become `launch-refused`; both stay for the activation and stop further spawns `FailSafe/extension/src/qorlogic/embeddedReadiness.ts:35-36` (`const CODE_INTEGRITY_EXITS`).
Bootstrap: an unavailable runtime fails the `embedded-runtime` step and defers skill ingestion `FailSafe/extension/src/extension/bootstrapWorkspace.ts:50` (`embedded governance runtime unavailable`).
Offline: nothing needs a network; the runtime ships inside the extension `FailSafe/extension/src/qorlogic/embeddedRuntime.ts:63` (`const fallback = path.join(o.extensionPath, 'runtime');`).
Backup failure: an unwritable backup returns `skill-backup-failed` and the install does not start `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts:158` (`backupReceiptFiles`).
Restore refused by governance: with no engine yet (the command is registered before governance starts) restore answers `skill-restore-refused:enforcement-unavailable` `FailSafe/extension/src/qorlogic/restoreAuthorization.ts:65` (`enforcement-unavailable`); the first `BLOCK` or `ESCALATE` answers `skill-restore-refused:enforcement:<relative destination>:<violation or reason>`, and one whose violation or reason is missing, not a string, empty or whitespace-only answers `verdict-malformed` `FailSafe/extension/src/qorlogic/restoreAuthorization.ts:56` (`return refusalText(verdict.violation);`); only a status exactly `ALLOW` proceeds, and any other verdict (null, no status, an unknown or differently cased status) or a throwing or rejecting evaluation or intent read answers `evaluation-failed` `FailSafe/extension/src/qorlogic/restoreAuthorization.ts:58` (`return 'evaluation-failed';`). In every case nothing is written.
Restore timeout: each destination's intent read and evaluation together are bounded at 10 s, and a timeout answers `evaluation-timeout` with nothing written `FailSafe/extension/src/qorlogic/restoreAuthorization.ts:54` (`evaluation-timeout`). The bound is per evaluation, not per restore: the worst case before a refusal is the number of destinations (at most 2048) times 10 s. Nothing is written while it waits, and a verdict that arrives after a timeout cannot cause a write.
Stale or no-op host install: a zero exit without exactly one positive confirmation line for the requested host is refused `FailSafe/extension/src/qorlogic/qorHostInstallOutput.ts:34` (`install-confirmation-missing-or-invalid`).
Stale artifact: data is kept and the state says `stale` `FailSafe/extension/src/qorlogic/consumer/consumer-adapter.ts:26-27` (`artifact older than this downgrades to`).

## End-to-end scenario and measurable acceptance

Scenario: in a workspace with existing Claude skills from an older Qor-logic, open the Console, see the readiness panel report the runtime `verified 0.176.1` and the host `below`, run Install Skills and confirm, and find the old files backed up and the new receipt verified `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts:158` (`const backup = backupReceiptFiles(this.workspaceRoot, host);`).
Metric: every recorded Qor-logic argv starts with the embedded interpreter and `-I -B -X utf8`, and a set `pythonPath` interpreter is never spawned (threshold: zero non-embedded spawns) `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs:142` (`T2.4 every spawn site passes the embedded argv`).
Existing tests: `FailSafe/extension/src/test/qorlogic/legacyInstallClassify.test.cjs:219` (`T2.8 restore refuses hostile or oversized backups`) (unit); `FailSafe/extension/src/test/qorlogic/skillBackupRestore.test.cjs:152` (`T2.15 (a) no restore gate refuses with enforcement-unavailable`) (unit); `FailSafe/extension/src/test/roadmap/governanceReadiness.test.cjs:132` (`T2.13 a Code Integrity exit or launch refusal on win32`) (unit); `FailSafe/extension/src/test/qorlogic/qorHostReceiptVerify.test.ts:38` (`zero-exit with absent, empty or malformed receipt is not success`) (unit); `FailSafe/extension/src/test/qorlogic/consumer/consumer-adapter.test.ts:67` (`const env = readMetaLedgerArtifact(materialize('supported'));`) (unit).
Installed-extension test: none runs the packaged runtime inside an installed VS Code (unverified).

## Recommended disposition

Owner decision 2026-10-18 (#538), accepting the recommendation: **MAINTAIN**. Since #463 PR-2 the integration runs only the verified bundled runtime with isolated argv and environment, backs up skills before installing and classifies existing installs without executing them; the five-state adapter is tested. The open item is conformance: 0.176.1 is the frozen target but the probe has not been re-run against it, so the tested-against version stays 0.169.0.

## Open defects

Fixed in #538: [B274] the scaffold route installed the package without a server-side VS Code confirmation and without a remote-request check (observed outside the LD3 list); it now runs the Console request guard, a rate limit and the dialog `FailSafe/extension/src/roadmap/routes/ActionsRoute.ts:104` (`app.post("/api/actions/scaffold-skills", consoleRequestGuard(`).
The runtime is unsigned until a signed release; on a host enforcing Smart App Control it reports `blocked-by-policy` `FailSafe/extension/src/roadmap/ui/modules/governance-readiness.js:12` (`a signed runtime is required`).
Conformance of the frozen 0.176.1 consumer is not attested; the tested-against version is 0.169.0 `FailSafe/extension/src/qorlogic/hostLayouts.ts:103` (`TESTED_AGAINST_QOR_LOGIC_VERSION = "0.169.0"`).
