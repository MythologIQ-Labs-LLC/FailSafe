# AUDIT REPORT

**Date**: 2026-12-02T03:49:36Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` iteration 3 (sha256 79374ea49597441212297f4aefc2b32662ab8626646d81609ee4457c97a00241, equal to plan-iter3.json plan_sha256)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B; audit_risk_score option_b_required: true, high-citation-surface). Solo: Codex is not installed on this host, so the codex-plugin capability shortfall was emitted.

## Verdict: VETO

Categories: infrastructure-mismatch, specification-drift, coverage-gap.

## Preflight and step results

- governance-health skill-entry: all OK.
- Step 0: the prior plan artifact was found and is valid.
- Step 0.3 plan_iteration_status_lint: rc 0.
- Step 0.4: the hash differs from iteration 2 (598042a3...), so there is no short-circuit.
- Step 0.5: `check` and `check_session_total` both returned None.
- Prompt injection: rc 0. The one `<script` code-span WARN in the plan is T2.12's escaping fixture, which is benign. The ledger WARNs were already there.
- Step 0.6 lints (WARN-only): plan_test_lint, plan_text_consistency_lint and plan_feature_tdd_lint are clean. plan_grep_lint reports 8 WARNs, all attributed to line 61. I re-checked each by hand (`qorHostReceiptVerify.ts:29`, `tickers.js:40`, `package.json:406`, `integration-contracts.test.cjs:67`, `stdlib-allowlist.json:14`, `launchers.cjs:14`, `PythonInterpreterResolver.ts:110`, `qorLogicInstallRecord.ts:41`), and every cited line holds the quoted text. These are lint false positives.
- Citation re-walk: I checked all 52 `git show d851947c:... | grep -n` citations by script. 51 reproduce. The exception is `installAuthorization.ts` `export type InstallOperation`, which is at `:34`, not `:33` (N16).
- Plan gate boundaries: the limitations are split at the top level only, with no split inside a parenthesis.
- verify-ledger `--post-anchor --boundary 382`: clean.
- Diff against pr2-plan-iter2.md: the changes are limited to the V6-V8 and N11-N15 dispositions. Decisions 9-11 are not reopened. No VM or credential dependency is added.

## Prior grounds

- **V6 closed in LD4.** The `getQorLogicVerifier` closure (`bootstrapServers.ts:170-174`) runs on every hub rebuild (`HubSnapshotService.ts:194`). In the plan it returns `embeddedRuntimeStatus(..., collectLegacy(...))`, and `legacy.hosts[host].backup` carries backup presence. Install refresh (`:347/:355/:494`) and the restore `onHubRefresh` both reach it. T2.14 drives the path from fixtures to `bootstrapState.qorLogicInstall.legacy` and the hint. LD6 still contradicts this (V10).
- **V7 mostly closed.** I grepped `spawn|execFile|exec` and `-m`/`-c`/`qor.cli`/`qor.scripts` across non-test `src`. The only live Qor-logic Python spawn sites are QorScriptInvoker (`:64`), the ingestor (`:178`), `qorCliRun.ts:19` and `shadow-genome-client.ts` (`-c`). The other `-P` sites are in the deleted modules. `DependencyAdmissionLintModule.ts` spawns only git. All four sites are threaded. The `:40` fallback is removed, `ConsoleRouteRegistrar.ts:291` is declared and stays disabled, LD2 and LD12 agree on `main.ts`, and T2.13 has a substrate case. However, one existing suite of the changed signature is undeclared (V9), and the threading text disagrees with itself (V10).
- **V8 closed for containment.** `within()` (`qorHostReceiptVerify.ts:29`) and the host-root rule (`:50`) are reused. The manifest uses relative paths with a digest. Restore verifies everything before any temp+rename write. T2.8 covers absolute-outside-root, `..`, absolute `rel`, a symlink or junction source, a symlink destination, digest mismatch, extra and missing files, and a tampered manifest. Oversized input is not covered (V12).

## Findings (grounds)

**V9 (infrastructure-mismatch)**: `src/test/extension/substrate-command.test.cjs` (FX715, a `test:node` suite) is undeclared, and so is FX715 in Feature Inventory Touches. At `d851947c` it calls `registerSubstrateCommand(ctx, bus, config, fakeRun, ...)` seven times (`:108-238`) with a two-argument `RunCommand` that makes "the resolver return ok=false" (`:89-93`). LD2 changes that parameter to `spawner: EmbeddedSpawner` and deletes the resolver. As written, the suite would break, so D4's `test:node` 0 failures cannot be reached without editing an undeclared file. This is the same class as iteration-1 V5.
*Remediation*: declare the suite with a disposition (a disabled or unverified spawner stub, with the same four cases) and add the FX715 row.

**V10 (specification-drift)**: the threading contract states three different things:
1. LD6 says `getQorLogicVerifier` returns `embeddedRuntimeStatus(runtime, readiness.snapshot())`, the two-argument form that has no `legacy`. That is the V6 defect, and it contradicts LD4.
2. LD12 ("replaced by the `EmbeddedRuntime` parameter") and the Affected Files caller line say `main.ts`, `bootstrapServers.ts`, `bootstrapWorkspace.ts` and `substrate-command.ts` "take `EmbeddedRuntime`". LD2 and LD4 require the `spawner` (run plus readiness).
3. `EmbeddedSpawner` has no declared home. `embeddedRun.ts` "only export is `createEmbeddedRun`".

*Remediation*: make LD6 match LD4, make the callers and LD12 take the `spawner`, and name the module that exports `EmbeddedSpawner`.

**V11 (specification-drift)**: version comparison has no home. LD4 defines `meetsFloor` as `installed >= MIN_QOR_LOGIC_VERSION`. Read as written, this is a string comparison: `"0.176.1" >= "0.31.1"` is false. The only `compareVersions` (`QorLogicPackageInstaller.ts:180`, used at `:134`) is in a deleted module. `meetsFloor` reaches the payload (`qorLogicInstallRecord.ts:115`), and `consumer-adapter.ts:60` would mark the verified runtime "below the required minimum". LD5's below/above and `below-readable-floor` also need this comparison. T2.9 does not assert `meetsFloor`.
*Remediation*: name where `compareVersions` lives (moved, not deleted), define `meetsFloor` with it, and assert `meetsFloor: true` for 0.176.1 in T2.9.

**V12 (coverage-gap)**: T2.8 has no oversized case. LD5 bounds backup sources by the verifier's file and byte limits and bounds `backup.json` at 1 MiB, but no test exercises either bound. Restore has no count or size bound on stored files. It hashes and copies whatever a planted `backup.json` lists.
*Remediation*: state restore's file-count, per-file and total byte bounds (the verifier's), and add T2.8 cases for an oversized backup source, an oversized `backup.json` and an oversized stored file. Each must be refused and write nothing.

## Notes (non-blocking)

- **N16**: `InstallOperation` is at `installAuthorization.ts:34`, not `:33`.
- **N17**: the refused-spawn result `{ code, stdout, stderr }` omits `InstallerRunResult.timedOut`, which is required. Callers need `runtime` to build `embeddedArgv` and must check for `undefined` first. FX710's "spawn error" kind needs `spawnError` set; with `code -1` alone it falls to `other`.
- **N18**: `RunCommand` has no non-Qor users after PR-2 (only `substrate-command.ts`, the resolver and `shadow-genome-client.ts` use it today). `qorRunTypes.ts` also needs `InstallerRunOptions`.
- **N19**: `loadReceipt` and the `MAX_*` bounds are private in `qorHostReceiptVerify.ts`, so either export them or duplicate them, and state which. The newest-backup directory itself should be `lstat`-checked. `manifestSha256` detects corruption only, because a planter can recompute it.
- **N20**: T2.14 is in `governanceReadiness.test.cjs`, but that file's Affected Files line lists only T2.12-T2.13, and the "legacy install classification" row cites `legacyInstallClassify.test.cjs`. T2.13's "type error" clause cannot be asserted at runtime in a `.cjs` test.

## Section 4 Razor

The declared sizes reproduce: main 508, bootstrapServers 561, ConsoleRouteRegistrar 588, ingestor 248, substrate-command 152, receipt verifier 126 and install record 148. New files are capped at 250 lines.

## Documentation Drift

The drift section is empty (the glossary is clean).

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend V9-V12 and re-run /qor-audit as iteration 4.
