# AUDIT REPORT

**Date**: 2026-12-02
**Phase**: GATE (/qor-audit)
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` iteration 2 (sha256 598042a3e99df8736d7c425ea1d7a434b1b00d42145f6daf61b0f8b9df27a65d, equal to `.qor/gates/2026-12-02T0315-a147ec/plan-iter2.json` `plan_sha256`; branch `feat/463-pr2-embedded-consumption` HEAD 14098dd7, baseline `main@d851947c`)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, flag high-citation-surface). Solo: Codex is not installed on this host (codex-plugin capability shortfall emitted).

## Verdict: VETO

## Preflight and lints

- governance-health `--profile skill-entry`: all OK. Step 0 prior artifact found and valid. Step 0.3 iteration lint: pass. Step 0.4 unchanged-plan: no (hash differs from iteration 1). Step 0.5 cycle-count and session-total: no escalation. Prompt-injection canaries: WARN only (the `<script` code span in T2.12), exit 0.
- `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `plan_feature_tdd_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`: no findings. `plan_grep_lint`: 8 WARNs on LD citations. Each was reproduced by hand with `git show d851947c:<path> | grep -n` and holds (escaped-quote false positives).

## Re-walk at d851947c (confirmations)

Every LD1-LD12 citation reproduces, including the new ones: `QorLogicSkillIngestor.ts:171`, `bootstrapWorkspace.ts:169`, `qorLogicInstallRecord.ts:113`, `HubSnapshotService.ts:194`, `WorkspaceArtifactBuilder.ts:104`, `hub-payload-assembler.ts:106`, `installAuthorization.ts:34`, `installSkillsReport.ts:4`, `install-skills-modal.js:14`, `install-skills-progress.js:8`, `install-skills-card.js:134`, `main.ts:233`, `substrate-command.ts:56`, `bootstrapServers.ts:323`. All 19 FEATURE_INDEX rows match their cited lines. The LD12 sizes match.

Iteration-1 dispositions:
- **V1 closed.** Restore is the command `failsafe.qorlogic.restoreSkills` only. The panel shows a text hint, and T2.12 asserts there is no button, link or `/api/actions/` reference.
- **V2 closed for the `runtime` field.** `getQorLogicInstallStatus` is the only place that copies version fields (`:112-118`). `HubSnapshotService` passes the verifier result unchanged into `WorkspaceArtifactBuilder`, which calls `getQorLogicInstallStatus` (`:104`). `assembleHubPayload` passes the whole object through as `bootstrapState.qorLogicInstall` (`:106`), so the assembler needs no change. T2.13 drives this path end to end. The `legacy` field is not closed (see V6).
- **V3 closed.** Both `ingest` (`runHosts` -> `installSingleHost` -> `runQorInstall`, `:244`) and `installHost` (`:121`) reach `runQorInstall`. `bootstrapWorkspace.ts:169` goes through `ingest`. No other `qor.cli install` launch exists in `src`.
- **V4 closed.** The three pip layouts and pipx `realpath` are correct. A real Windows install has `Lib/site-packages/qor/dist/variants/<host>/`.
- **V5 closed.** Every non-Bicameral `python-probe`/`pip-install` consumer in `src` is declared, and `installAuthorization.routes.test.ts` is bounded.

Notes:
- **N3 verified.** `python -I -B -X utf8` gives `utf8_mode=1`, `isolated=1`, `safe_path=True` and stdout `utf-8`. Without `-X utf8` the encoding is `cp1252`. `PYTHONUTF8=1` under `-I` is ignored.
- **N8 is safe.** The override depends on `context.extensionMode`, which is Production for any installed VSIX. A workspace cannot set the extension host environment, and production ignores the variable.

## Findings (grounds)

**V6 (ghost-ui)**: two LD7 inputs have no declared producer. LD4 adds `legacy?: { external, hosts }`. LD7 renders from the payload the per-host `equal/below/above/unknown` lines, the external-install line and "when a backup exists for that host" the restore hint. The only producer named for `QorLogicVersionStatus` is `getQorLogicVerifier` -> `embeddedRuntimeStatus(runtime, readiness.snapshot())` (LD6), which takes no legacy classification and no workspace. No plan line calls `legacyInstalls.ts` from any production path. No payload field carries backup presence. T2.6 tests the classifier in isolation, and T2.12 tests rendering from hand-built payloads. This is the same pattern as iteration-1 V2.
*Remediation*: name the caller that runs the LD5 classification for the workspace (and when it runs), and the field that carries per-host backup presence (for example `legacy.hosts[].backup`). Extend T2.13 or add a case that runs from fixture receipts or backups to `bootstrapState.qorLogicInstall.legacy`.

**V7 (specification-drift)**: the readiness-bound run is not threaded to the spawn sites. LD6 says activation builds `createEmbeddedRun(readiness)`, so that every spawn (invoker, CLI, shadow-genome, install) passes `observeSpawn`. LD2 defines `embeddedRunCommand` as a module constant over the unbound `embeddedRun`, and that is what `main.ts` passes to `registerSubstrateCommand`. Today `QorScriptInvoker` ignores that argument and spawns through its own `run` field, which defaults to `defaultInstallerRun` (`QorScriptInvoker.ts:40`). Substrate spawns would therefore bypass readiness. A 2-argument `RunCommand` also cannot carry the invoker's `timeoutMs`/`cwd`. In addition, LD12 says the `main.ts` import becomes `embeddedRun` while LD2 says `embeddedRunCommand`. `createEmbeddedRun` has no declared home module. `shadow-genome-client.ts` "takes EmbeddedRuntime", but its only caller (`ConsoleRouteRegistrar.ts:291`) is undeclared.
*Remediation*: declare `createEmbeddedRun` in `embeddedRun.ts`. State which bound run each spawn site receives (the invoker through `substrate-command.ts`, `runCli` through `bootstrapServers.ts`, the ingestor, shadow-genome) and remove the module-level defaults. Reconcile the LD2 and LD12 wording for `main.ts`. Declare or exclude `ConsoleRouteRegistrar.ts`. Add one spawn-site case to T2.13.

**V8 (owasp-violation, A01/A04, L3)**: backup and restore paths come from workspace files and have no containment rule. `backupReceiptFiles` "copies every receipt-listed file that exists". Receipt paths are absolute, and legacy, unverifiable receipts are exactly the reinstall case. A planted receipt could copy files from outside the workspace into `.failsafe/backups/`. Restore writes to the paths in `backup.json`, which also lives in the workspace and can be planted. After one modal confirmation it could write outside the workspace. Containment exists only in `verifyHostInstallReceipt` (`qorHostReceiptVerify.ts:29-80`), and the plan does not apply it to backup or restore.
*Remediation*: back up only entries that pass that rule (realpath inside the host layout base, no symlink, bounded record). Restore only to destinations inside the host layout base, from sources inside the backup directory, with a bounded `backup.json`. Add T2.8 cases in which an outside-path receipt entry and an outside-path `backup.json` entry are refused, and nothing is copied or written.

## Notes (non-blocking)

- **N11**: LD1 rejects on failure, yet T2.9 and FX710 speak of an "unverified runtime". State the type callers receive when resolution fails (for example `EmbeddedRuntime | undefined`).
- **N12**: LD4 omits `meetsFloor`, a required field of `QorLogicVersionStatus`. `DEFAULT_RUN_TIMEOUT_MS` does not exist at the baseline; declare it as new.
- **N13**: D4 and the CI line say "T2.1-T3.2" and leave out T2.13, the V2 test.
- **N14**: the iteration history still says "Iteration 1 (this document)".
- **N15**: Debian `dist-packages` layouts will classify `version: unknown`. That is acceptable, but should be stated. The `METADATA` read should be bounded. `docs/wiki/Skills-System.md` keeps the removed phases (PR-4 docs).

## Section 4 Razor

The declared sizes and bounds reproduce. New files are capped at 250 lines. No violation can be determined at plan level.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend V6-V8 and re-run /qor-audit as iteration 3. Findings categories: ghost-ui, specification-drift, owasp-violation.
