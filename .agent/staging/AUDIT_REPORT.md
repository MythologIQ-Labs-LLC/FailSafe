# AUDIT REPORT

**Date**: 2026-12-02
**Phase**: GATE (/qor-audit)
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` iteration 1 (sha256 b16cd34b5226db04545ced245d7ae79191b41ad864dc4599b112fcfd09d1b498, equal to `.qor/gates/2026-12-02T0315-a147ec/plan-iter1.json` `plan_sha256`; branch `feat/463-pr2-embedded-consumption` HEAD 13b219c6, baseline `main@d851947c`)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, flag high-citation-surface). Solo: Codex is not installed on this host (codex-plugin capability shortfall emitted); the owner uses the GitHub Codex PR reviewer at the final head.

## Verdict: VETO

## Preflight and lints

- governance-health `--profile skill-entry`: all OK. Step 0 prior artifact found and valid. Step 0.3 iteration lint: pass. Step 0.5 cycle-count and session-total: no escalation. Prompt-injection canaries: WARN only (`<script` code spans in T2.12 and the ledger), exit 0.
- `plan_text_consistency_lint`, `plan_test_lint`, `plan_feature_tdd_lint`, `plan_enumeration_lint`: no findings. `plan_grep_lint`: 7 WARNs on LD citations; each was reproduced manually with `git show d851947c:<path> | grep -n` and holds (N1).
- Gate payload: phases, doc_tier, terms, boundaries (limitations split per clause), 25 Feature Inventory rows, CI commands, iteration and sha all agree with the plan text.

## Verified at d851947c (confirmations)

Every LD1-LD11 line citation reproduces: allowlist interpreters (14, 23), `native-targets.cjs:20`, `runtime-manifest.cjs:57/65` (exports `createManifest`, `verifyTree`), `.vscodeignore:28`, `tsconfig.json:8`, `launchers.cjs:14` (exports `ISOLATION`), `QorLogicPackageInstaller.ts:194/208`, the four `-P` sites, `no-bare-exec.test.cjs:57/132`, resolver `:110`, `installSkillsHandler.ts:53`, `bootstrapWorkspace.ts:124`, `installAuthorization.ts:86/94`, `qorLogicInstallRecord.ts:41`, `bootstrapServers.ts:170/320-337`, `hostLayouts.ts:80/83/103`, `hub-payload-assembler.ts:102`, `tickers.js:26/40`, `package.json:215/406` (scope `machine`), `integration-contracts.test.cjs:67`. All 19 FEATURE_INDEX rows exist at the cited lines with the cited ids. Glossary homes exist and `qor/references/glossary.md` carries all three terms. Every importer of the six deleted modules (`git grep` over `src`, `scripts`, including multi-line `from` lines and `.cjs` `req(...)` loads) is in the caller dispositions; `unknownVersionStatus` and `defaultRun` have no caller outside those files. Security of the spawn path is sound as written: `-I -B` only via `embeddedArgv`, `PYTHON*` stripped then the PR-1 values set, caller env cannot re-add `PYTHON*`, `checkTrustedPath` before each spawn, manifest verification once per activation with TOCTOU stated, no fallback interpreter, Smart App Control mapped to readiness states never decisions. PATH contribution is `launcherDir` only. Scope matches program Phases 2-3; no provider, Qortara, conformance, release or workflow item.

## Findings (grounds)

**V1 (ghost-ui)**: LD7 gives the readiness panel a "restore" action, but restore exists only as the VS Code command `failsafe.qorlogic.restoreSkills` (LD5, LD9). Console actions run only through the `InstallOperation` allowlist in `installAuthorization.ts:34-41` and `ActionsRoute.ts`. The plan changes only the consent text there and declares no operation kind, route, handler or test for restore. The panel button has no backend.
*Remediation*: declare a gated restore operation (kind, `confirmBoundOperation` text, route, handler calling `skillBackups.ts`) with a route test, or render restore as a command hint with no button.

**V2 (ghost-ui)**: the LD6 policy states have no declared producer. Activation only resolves and verifies (LD1, `embeddedRuntimeActivation.ts`). `embeddedReadiness.ts` "maps the first spawn result", but no plan line routes an `embeddedRun` result from any spawn site into state that `hub-payload-assembler.ts` or `getQorLogicVerifier` reads. T2.10 tests the mapping function in isolation. The panel's `blocked-by-policy` and `launch-refused` lines (LD7, T2.12) are therefore unreachable in the product.
*Remediation*: name the per-activation readiness owner, the spawn(s) that feed it and the payload path. Add a test that drives a spawn site with a fake spawner returning `3236495362` / `EPERM` and asserts the hub payload state.

**V3 (specification-drift, backup safety)**: LD5 puts the backup only in `installSkillsHandler.ts`. `bootstrapWorkspace.ts:169` calls `deps.ingestor.ingest({ hosts: ["claude","codex"], scope: "repo" })` whenever `hasVerifiedBootstrapHosts` is false, which covers the legacy, unverifiable and below cases LD5 targets. That call overwrites receipt-listed files with no backup, so LD5's invariant ("before a consented reinstall overwrites a receipt-listed file") is not met.
*Remediation*: place the backup at a single choke point every consented install passes through (the ingestor install path, within LD12's budget, or a wrapper both callers use). Extend T2.8 to the bootstrap path.

**V4 (infrastructure-mismatch)**: LD5 detects an external install by "a `qor-logic`/`qor-logic.exe` entry point with a sibling `qor_logic-<version>.dist-info`". pip puts entry points in `Scripts\`/`bin/` and dist-info in `Lib\site-packages`/`lib/python3.*/site-packages`, so they are never siblings. The audited program LD15 (plan-iter13.md:227) reads `../Lib/site-packages` and `../lib/python3.*/site-packages`. As written, real external installs report `version: unknown`, and receipts can never classify `below`/`above`. No rule says how the external variant files are located.
*Remediation*: restore program LD15's lookup for both families. State the external variant path (`<site-packages>/qor/dist/variants/<host>/`). Build T2.6 fixtures on the real layouts.

**V5 (infrastructure-mismatch)**: removing the python/pip install phases touches files the plan does not declare:
- `src/extension/installSkillsReport.ts:4` (phase union);
- `src/roadmap/ui/modules/install-skills-modal.js:14-15` and `install-skills-progress.js:8-17` (both listed by program Phase 2 and dropped here);
- the suites `install-skills-report.test.ts`, `install-skills-card-status.test.ts`, `install-skills-card.test.ts` and `installSkillsProgressContract.test.ts`, which assert `python-probe`/`pip-install`.

FX1006's test `installAuthorization.routes.test.ts` (542 lines) is also cited in the Feature Inventory, but it appears neither in Affected Files nor in LD12's oversize list.
*Remediation*: declare each file with its disposition and add the 542-line test to LD12 with a delta bound.

## Notes (non-blocking)

- **N1**: the 7 `plan_grep_lint` WARNs are false positives (escaped quoting). All 7 reproduce.
- **N2**: LD4 says the payload "gains one field" and then names two (`embeddedRuntime`, `legacy`).
- **N3**: under `-I` the interpreter ignores `PYTHONIOENCODING`, so on Windows piped stdout uses the locale encoding. This matches the PR-1 launchers. Parsers of child stdout must not assume UTF-8.
- **N4**: by trace the `no-bare-exec` guarded inventory becomes 4 (ingestor, `qorCliRun`, shadow-genome, invoker). Its `RESOLVERS` set must drop the deleted resolver.
- **N5**: program T3.3 and T2.7 are not carried over. The launcher set rests on PR-1 `launcherEntries` plus manifest verification (no extra file), which is adequate. The iteration history should name both omissions.
- **N6 (LD10)**: on this Smart App Control host, LD10 (2) will foreseeably end `blocked-by-policy`. The extension's own direct `python.exe -I -B` spawn then never runs on a real interpreter. Real-runtime proof would rest on equivalence between T2.4 and probe steps 9/10/12, which exercise the launchers. This is honest, declared under "Not claimed" and within owner decisions 11/19. No new infrastructure is needed.
- **N7**: program D3's per-test disposition list for deleted and rewritten suites is not carried. Alias and `py` coverage for AdapterService remains in `trustedExecutable.test.cjs`.
- **N8**: in Development mode the default `<extensionPath>/runtime` sits inside the open workspace, and `checkTrustedPath` refuses it. Use `FAILSAFE_EMBEDDED_RUNTIME_DIR`.
- **N9**: `main.ts:233` passes `defaultRun` (2-argument `RunCommand`) to `registerSubstrateCommand`. `InstallerRun` requires `options`, so "becomes `embeddedRun`" is not type-compatible as stated.
- **N10**: the comment in `commands-state.test.ts` FX003 (wheel picker) and the step names in `bootstrapWorkspaceAssembleReport.test.cjs` will be stale.

## Section 4 Razor

New files are declared ≤250 lines. Oversize touched files are limited to call-site edits with bounded deltas. No nesting or ternary issues can be determined at plan level. OK, apart from the V5 omission.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend V1-V5 and re-run /qor-audit as iteration 2. Findings categories: ghost-ui, specification-drift, infrastructure-mismatch.
