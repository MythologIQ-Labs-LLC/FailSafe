# IMPLEMENTATION - #463 PR-2, embedded runtime consumption (plan iteration 8)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` iteration 8, sha256 2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af
**Audit**: PASS L3, Entry #1063 (`AUDIT-PR2-PLAN-iter8.md`); `verdict_reconcile` 0 findings; intent lock captured
**Base**: main `d851947c`
**Commits**: `adc96932`, `4cc8af4d`, `99444444`, `7b74766e`, `0e5fe90b`, `d0b9030a`

## Source

New under `FailSafe/extension/src/qorlogic/` and `src/extension/`: `embeddedRuntime.ts` (109 lines), `embeddedRuntimeVerify.ts` (72), `embeddedReadiness.ts` (71), `embeddedRun.ts` (82), `embeddedStatus.ts` (46), `legacyInstalls.ts` (127), `skillBackups.ts` (211), `runtimePathContribution.ts` (20), `qorRunTypes.ts` (30), `qorVersion.ts` (26), `embeddedRuntimeActivation.ts` (124); UI `governance-readiness.js` (77). The six resolver, installer, wheel and preflight modules and five of their suites are deleted. Every Qor-logic spawn site (`QorScriptInvoker`, the ingestor, `runQorlogicCli`, `loadShadowGenome`) takes the activation's one `EmbeddedSpawner` and checks `spawnerUnavailable` before argv or any backup (LD2); the readiness owner records the two Smart App Control states (LD6); backup and restore enforce containment, digests and bounds (LD5); `PATH` gains only `runtime/launchers` (LD8).

## Tests

- `test:node`: 1300 tests, 1289 pass, 0 fail, 11 skipped (the Smart App Control allowance was not needed).
- vscode-test (full, from PowerShell, at `d0b9030a`): 6228 passing, 34 pending, 0 failing; architecture configuration 19 passing.
- `npm run lint`: 0 errors (136 warnings, existing). `npm run test:runner-coverage`: PASS (781 files). `integration-contracts` and `doc-command-titles`: green. `no-bare-exec`: exactly 4 `embeddedArgv`-built sites.
- Strict Step 4.7 `doc_integrity` with the iteration-8 gate: PASS. `plan_text_consistency_lint`: rc 0.
- TDD order, disclosed: T2.1-T2.3, T2.10, T2.11, T3.1 and T3.2 were observed red then green. T2.4-T2.6, T2.8, T2.9 and T2.12-T2.14 were written after their units and were not observed red; all pass. T2.8 caught a real defect during implementation (restore read digests before checking the total-size bound); restore now checks every bound by `lstat` before reading stored bytes.

## LD10 real-runtime evidence

On the development host (Smart App Control enforcing), the win32-x64 VSIX built with `--with-runtime` from the local runtime cache resolved `verified 0.176.1`, and `QorScriptInvoker` ran `qor.scripts.secret_scanner --help` through the embedded runtime with exit 0; readiness stayed `verified`. A first attempt using the extension folder as the working directory was correctly refused by the trusted-path rule ("inside an excluded folder"). Smart App Control now allows this runtime on this host; it blocked it on 2026-11-30, so a block remains possible and is reported as `blocked-by-policy`.

## Razor

Files over 250 lines, net delta from `d851947c`: `bootstrapServers.ts` -34, `main.ts` -2, `ConsoleRouteRegistrar.ts` -2; `substrate-command.test.cjs` +13 (267 lines; the plan's bound was +3, exceeded and disclosed here). New and rewritten source files are at or under 250 lines.

## Departures from the plan (disclosed)

1. Line shifts broke line citations in 19 integration docs and `INTEGRATION_PORTFOLIO.md` (whose `scan-2-files` count went 7 -> 6); re-anchored line numbers only.
2. Three wiki pages named the old bootstrap command title rejected by `doc-command-titles`; updated. README, three wiki pages and the portfolio's qor-logic row synced away from the removed wheel install.
3. Two suites outside the plan's list edited: `junctionOrder.source.test.cjs` (the removed `kVenv` junction) and FX165's Notes citing `governanceReadiness.test.cjs` instead of its Test cell (the classifier-override staleness test).
4. FX362 marked `removed` with a RETIRED note (the index has no `retired` status).
5. Test helper `fakeEmbeddedSpawner.ts` (41 lines) added to avoid six copies of the same fake.
6. `qorFrozenConsumerIntegration.test.ts`: the dependency-preflight case left with its deleted module; the broken-dependency case became "an unverified runtime is never ready".
7. The shadow-genome client passes `timeoutMs: 60_000`.
8. Restored valid UTF-8 in `qorCliRun.ts` after an earlier rewrite left cp1252 bytes.
9. `substrate-command.test.cjs` grew 13 lines against a +3 bound.

## Not run on this host

The POSIX-only adversarial rows (positive control and attacker-writable folder) skip on Windows; exact-head CI on ubuntu covers them.

## Ledger coordination

This branch continues from #1049 (program and PR-2 entries #1050-#1064 here). The #682 branch also continues from #1049. Whichever merges second re-chains its own entries after the other's tip, as at `a1922f6b` (#731). FEATURE_INDEX: this branch uses FX1017-FX1022; #682 uses FX1023-FX1024.

## Outstanding

Independent substantiation; push of the sealed head as a draft PR; GitHub Codex review at that head; exact-head CI; owner GO. Not a seal, merge or release.
