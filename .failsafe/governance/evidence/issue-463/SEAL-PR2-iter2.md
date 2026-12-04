# SUBSTANTIATE: #463 PR-2 embedded runtime consumption (plan iteration 8), re-run after the seal VETO

## Verdict: PASS; session SEALED

**Date**: 2026-12-02
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation or the fixes.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 8, sha256 `2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af` (equal to `plan.json` and `implement.json` `plan_sha256`)
**Audit**: PASS L3 #1063 (`AUDIT-PR2-PLAN-iter8.md`)
**Implement records**: #1064 (`IMPLEMENTATION-PR2.md`) and #1066 (`IMPLEMENTATION-PR2-fix1.md`, fixes at `ad30c375`)
**Prior seal**: VETO #1065 (`SEAL-PR2.md`, S1-S3), Shadow Genome #394
**Target**: branch `feat/463-pr2-embedded-consumption`, base main d851947c, local HEAD b64c7e01 (clean tree)
**Ledger**: Entry #1067 (SESSION SEAL)
**Host**: Windows 11, Node v24.19.0, CPython 3.11 with qor-logic 0.176.1 run through `python -m`. Local paths and user names are redacted.

## Prior grounds: disposition (by measurement)

| ID | Prior ground | Measurement at b64c7e01 | Disposition |
|---|---|---|---|
| S1 | `legacyInstalls.ts` `detectExternalInstall` nesting 4 | ESLint 8.57.1 `--no-eslintrc --no-inline-config`, `max-depth: [error, 3]` and `no-nested-ternary` over all 63 added or modified `.ts`/`.js`/`.cjs` files under `src/` (33 non-test sources, the six changed UI `.js` modules included): 0 errors in 61 files. The 23 errors reported are in `integration-contracts.test.cjs` and `installAuthorization.routes.test.ts`, and the same 23 errors appear in the d851947c versions of both files; PR-2 changes one data line in each. The Judge's TypeScript-AST count: `detectExternalInstall` 11 lines / depth 2, new helper `installFor` 7 / 2. | CLOSED |
| S2 | `substrate-command.test.cjs` +13 against the LD12 +3 bound | `git diff --numstat d851947c`: 13 added, 17 deleted; 254 -> 250 lines (net -4). The suite now uses the shared `fakeEmbeddedSpawner`. | CLOSED |
| S3 | implement record lacked LD12 function metrics | `IMPLEMENTATION-PR2-fix1.md` has the table. The Judge's own AST count over the 33 changed non-test sources (532 functions) agrees with every row: no new or changed function is over 40 effective lines or depth 3; the largest new function is `restoreSkillsCommand` (28); `readMetadataVersion` is the only depth-3 function. The eight functions over 40 lines all exceed it at d851947c too, and none grew: `bootstrapServers` 306 -> 277, `activate` 235 -> 235, `registerSubstrateCommand` 59 -> 58, `QorScriptInvoker.invoke` 54 -> 51, `buildApiRouteDeps` 69 -> 67, `operationLines` 65 -> 65, `parseGenomeGraph` 42 -> 42, `setupConsoleRoutes` 42 -> 42. No function over 40 lines or depth 3 in the seven new test files. | CLOSED |
| W1 | restore did not re-hash the written files (LD5 wording) | `skillBackups.ts` `writeRestored` writes a temporary file, renames it, then compares `sha(readFileSync(dest))` with the manifest digest; a mismatch or a write exception returns `skill-restore-failed:written-digest-mismatch:<rel> (i of n restored)`. New T2.8 case passes. Mutation check by the Judge: with the compiled comparison replaced by `return true`, that case fails (7 pass, 1 fail); restored, 8 pass. | CLOSED |
| W2 | `embeddedRuntimeFixtures.cjs` undisclosed | `git log --follow` shows `src/test/qorlogic/embeddedRuntimeFixtures.cjs` was added by PR-2 commit adc96932 (after base d851947c). It is NOT the PR-1 file, which is `src/test/scripts/embeddedRuntimeFixtures.cjs` (disclosed in #1026). The fix record still does not disclose it. The skill classifies an UNPLANNED file as a WARNING documented in the ledger; it is a 43-line test fixture helper, so this seal records it. | WARNING, documented here and in #1067 |
| W3 | two pre-existing long functions grew | `operationLines` and `activate` are now equal to d851947c (the two consent lines were merged into one; the `spawner` property was folded onto the `configManager` line). | CLOSED |

Notes (not grounds):

- The fix removed one assertion from the "restore refuses hostile or oversized backups" T2.8 case: `assert.ok(fs.existsSync(backupsRoot(ws, 'claude')))`. That was a presence check; the case keeps the exact refusal reason and the unchanged host-tree hash for every hostile variant.
- `writeRestored` reports any write exception with the `written-digest-mismatch` reason. Restore still verifies every stored digest before the first write.
- The FX1006 consent is now one line naming the embedded runtime and the backup directory; `installAuthorization.routes.test.ts` asserts both substrings and passes.
- FX165's Test cell drift noted by the prior seal remains.

## Reality = Promise

Unchanged since the prior seal apart from the fix commit. `git diff --stat 99a45870..HEAD -- FailSafe/extension/src`: six files (`legacyInstalls.ts`, `skillBackups.ts`, `main.ts`, `installAuthorization.ts`, `substrate-command.test.cjs`, `legacyInstallClassify.test.cjs`). All planned NEW modules and suites exist; none MISSING. LD12 sizes: every touched file over 250 lines stays within its bound (`main.ts` 508 -> 505, `bootstrapServers.ts` 561 -> 527, `ConsoleRouteRegistrar.ts` 588 -> 586, `QorLogicSkillIngestor.test.ts` 520 -> 333, `pythonResolution.adversarial.test.cjs` 389 -> 341, `integration-contracts.test.cjs`, `commands-state.test.ts` and `installAuthorization.routes.test.ts` net 0, `substrate-command.test.cjs` 254 -> 250); every new file is at most 250 (`legacyInstallClassify.test.cjs` 250, `embeddedRuntime.test.cjs` 228, `skillBackups.ts` 219). UNPLANNED (WARNING): `fakeEmbeddedSpawner.ts` (disclosed), `src/test/qorlogic/embeddedRuntimeFixtures.cjs` (see W2). Release block: nothing under `.github/`, `FailSafe/extension/scripts/` or `.vscodeignore` changed.

## Security properties (re-checked, no regression)

Exactly four `embeddedArgv(` call sites (`QorScriptInvoker.ts`, `QorLogicSkillIngestor.ts`, `qorCliRun.ts`, `shadow-genome-client.ts`); argv `[command, '-I', '-B', '-X', 'utf8', ...tail]` only in `embeddedArgv`; no `'-P'` in non-test sources; `isolatedPythonEnv` drops every `PYTHON*` key case-insensitively and applies the four PR-1 `ISOLATION` values; spawn uses `shell: false` with an argv array; `createEmbeddedRun` is called only in `embeddedRuntimeActivation.ts`. The fix commit does not touch any spawn, readiness, verification or PATH module. The restore path keeps `verifyRestore` (containment, `lstat` bounds, digests, exact file set) before any write and now also re-hashes each written file.

## Verification commands

| Check | Result |
|---|---|
| governance-health skill-entry | 8/8 OK |
| `npm run compile` | exit 0 |
| `npm run lint` | exit 0; 0 errors, 136 warnings |
| `npm run test:node` | 1301 tests, 1290 pass, 0 fail, 11 skipped; T2.6 (2) and T2.8 (6, new re-hash case included) pass |
| `npm test` (vscode-test, PowerShell, System32 first on PATH, Windows tar) | default configuration 6228 passing, 34 pending, 0 failing (census 591/591); architecture-index configuration 19 passing (census 5/5); exit 0; `tar` resolved to the System32 copy |
| `npm run test:runner-coverage` | PASS, 781 files |
| `npm run governance:ledger-fork` | exit 0 (1084 entries; disclosed pre-anchor residuals only) |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| intent_lock verify | VERIFIED |
| skill_admission / gate_skill_matrix / substantiate_gates (installed SKILL.md) | ADMITTED / 32 skills, 0 broken / 10 gates, order verified |
| secret_scanner `--staged` and `--files` (changed sources) | exit 0 |
| procedural_fidelity, dod_check, session_id_lint, ledger_commitment, plan_text_consistency_lint `--check` | exit 0 |
| merge_velocity | exit 0 |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no migrations) |
| install_drift | OK |
| Step 4.7 doc_integrity strict (plan gate, `standard`) | PASS |
| Step 6.5 doc currency | WARN: README.md and CHANGELOG.md not in implement `files_touched` (no release in scope) |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 814, verified 774, unverified 0, n/a 40; rc 0 |
| feature_index surface lint | WARN only (FX922 untagged; one `degradation` event appended to `docs/PROCESS_SHADOW_GENOME.md`) |
| seal_artifacts `--check` | not resolvable: no `.claude/agents` root in this repository; SKIP, as in #1049 (no release artifact in scope) |
| Razor (ESLint max-depth 3, no-nested-ternary; TS-AST function length) | PASS (see S1, S3) |

## Disposition

SEALED at Entry #1067. SKIP: version bump, CHANGELOG stamp and tag (`change_class: feature`, but no root version manifest and owner decisions 9 and 12; version stays 6.0.13), dist_compile (no skill change), session rotation (left at `2026-12-02T0315-a147ec` for the Governor). Not claimed: merge, release, signing, exact-head CI, GitHub Codex review, or behavior on Smart App Control or WDAC hosts beyond the prior seal's LD10 re-run. No commit, push, dispatch, comment, merge or release by the Judge.
