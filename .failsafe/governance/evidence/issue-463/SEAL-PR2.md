# SUBSTANTIATE: #463 PR-2 embedded runtime consumption (plan iteration 8)

## Verdict: SUBSTANTIATION FAILED (VETO); session NOT sealed

**Date**: 2026-12-02
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits or the implementation.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 8, sha256 `2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af` (equal to `plan.json` `plan_sha256` and `implement.json` `plan_sha256`)
**Audit**: PASS L3 #1063 (`AUDIT-PR2-PLAN-iter8.md`)
**Implement record**: #1064 (`IMPLEMENTATION-PR2.md`; commits adc96932, 4cc8af4d, 99444444, 7b74766e, 0e5fe90b, d0b9030a)
**Target**: branch `feat/463-pr2-embedded-consumption`, base main d851947c, local HEAD 99a45870 (clean tree)
**Ledger**: Entry #1065 (SUBSTANTIATE VETO). Shadow Genome Failure Entry #394.
**Host**: Windows 11, Node v24.19.0, CPython 3.11 with qor-logic 0.176.1 run through `python -m`, Smart App Control enforcing (`VerifiedAndReputablePolicyState` = 1). Local paths and user names are redacted.

## Blocking grounds

| ID | Type | Details | Required action |
|---|---|---|---|
| S1 | VIOLATION (Section 4 Razor, LD12 "nesting 3") | NEW `src/qorlogic/legacyInstalls.ts` `detectExternalInstall` nests four blocks: `for (dir)` > `for (name)` > `for (sp of sitePackagesCandidates(...))` > `if (version) return ...` at line 67. ESLint `max-depth: 3` (run by the Judge with `--no-eslintrc`) reports `67:9 error Blocks are nested too deeply (4)`; the Judge's TypeScript-AST count agrees. No other new or changed source file exceeds depth 3. Repository precedent treats depth 4 as a Section 4 violation (Shadow Genome entry on `qorHostReceiptVerify.ts`, PR #633). The skill forbids sealing with a Section 4 violation. | Extract the inner site-packages loop into a helper (for example `versionBeside(realEntry)`) so the maximum depth is 3. Re-run test:node (T2.6, T2.14). |
| S2 | VIOLATION (LD12 bounded delta on an over-250 file) | `src/test/extension/substrate-command.test.cjs` grows 254 -> 267 lines (+13) against the plan's "net delta at most +3". The implement record discloses it, but the Judge cannot approve a deviation from a locked decision. The added content is the planned content (a fake `EmbeddedSpawner` with a real readiness, the two-module marker assertion and a zero-spawn check), so the overrun is a size problem, not a scope problem. | Bring the file within +3, for example by requiring the existing `fakeEmbeddedSpawner` helper from `out/` instead of defining a local fake, or amend LD12 through /qor-plan and re-audit. |
| S3 | DoD D2 / LD12 record clause not met | LD12 requires that "the implement record lists measured sizes and function metrics". `IMPLEMENTATION-PR2.md` lists sizes only and no function length or nesting metrics. A measured nesting column would have exposed S1. | Add the measured per-file function-length and nesting table to the implement record (amended or iteration 2). |

## Reality = Promise (code): verified apart from S1-S3

- **Planned files**: all NEW modules exist with the LD sizes the record claims (`embeddedRuntime.ts` 109, `embeddedRuntimeVerify.ts` 72, `embeddedReadiness.ts` 71, `embeddedRun.ts` 82, `embeddedStatus.ts` 46, `legacyInstalls.ts` 127, `skillBackups.ts` 211, `runtimePathContribution.ts` 20, `qorRunTypes.ts` 30, `qorVersion.ts` 26, `embeddedRuntimeActivation.ts` 124, `governance-readiness.js` 77). The five NEW suites exist. None is MISSING.
- **Deleted modules**: the six resolver, installer, wheel and preflight modules and five suites are deleted. `grep` over `src/` and `scripts/` finds no importer; the remaining mentions are two comments and two test strings that assert the absence.
- **Spawn sites (LD2)**: exactly four `embeddedArgv(` call sites (`QorScriptInvoker.ts`, `QorLogicSkillIngestor.ts`, `qorCliRun.ts`, `shadow-genome-client.ts`); each calls `spawnerUnavailable` first and returns its own result type; no `'-P'` remains; `createEmbeddedRun` is called only in `embeddedRuntimeActivation.ts`; `QorScriptInvoker` has no default spawner. The ingestor's backup runs inside `runQorInstall` after the availability check.
- **Security properties**: argv `[command, '-I', '-B', '-X', 'utf8', ...]` is built only in `embeddedArgv`. `isolatedPythonEnv` drops every `PYTHON*` key case-insensitively from both the base and the caller additions, then applies PR-1's four `ISOLATION` values (T2.4 asserts equality with `launchers.cjs`). `shell: false`, argv array, timeout kill. `trustedCommandPath` is re-checked before every spawn, and a command other than `runtime.command` is refused. Manifest verification runs once in `activateEmbeddedRuntime`. Readiness classifies Code Integrity exits and `EPERM`/`EACCES`/`UNKNOWN` on win32 only, stays sticky, and is never a governance decision. There is no fallback interpreter: failed resolution yields `runtime: undefined` and a refusing spawner. PATH gets only `launcherDir` + delimiter, with no `PYTHON*` contribution. Backup and restore reuse `within`, `loadReceipt` and the three `MAX_*` bounds, check `lstat` bounds before any stored byte is read, compare digests and the exact file set, recompute the host root from `HOST_INSTALL_LAYOUTS`, require real directory chains, and write through a temporary file and rename.
- **Release block**: `git diff d851947c..HEAD` touches nothing under `.github/`, `FailSafe/extension/scripts/` or `.vscodeignore`.
- **UNPLANNED (WARNING)**: `src/test/qorlogic/fakeEmbeddedSpawner.ts` (disclosed) and `src/test/qorlogic/embeddedRuntimeFixtures.cjs` (43 lines, a fixture helper the record does not disclose).
- **Note (not a ground)**: LD5 says restore "verifies the restored hashes". The code verifies every stored digest before writing but does not re-hash the written destinations. T2.8 checks the restored bytes. Disclose this or add the post-write check when S1-S3 are fixed.
- **Pre-existing long functions**: these functions are touched in files the plan scoped: `operationLines` 65 -> 66 (the planned FX1006 consent line), `activate` 235 -> 236 (file net -2), `QorScriptInvoker.invoke` 54 -> 51, `registerSubstrateCommand` 59 -> 58, `buildApiRouteDeps` 69 -> 67 and `bootstrapServers` 306 -> 277. No nested ternary anywhere.

## Disclosed departures: judgment

1. Re-anchoring line citations in 19 integration docs and the portfolio: a necessary consequence (the `integration-contracts` test enforces them). Word-diff shows only line numbers, plus the qor-logic portfolio row covered by item 2. Acceptable.
2. Wiki command-title sync and README/wiki wheel-install wording: necessary (`doc-command-titles` fails otherwise, and LD9 renames the title). Acceptable.
3. `junctionOrder.source.test.cjs` (the removed `kVenv` link) and FX165's note: necessary, because the plan deletes case (k). FX165's Test cell still names `tickers-xss.test.ts` instead of the plan's `governanceReadiness.test.cjs`. This is minor drift; record it.
4. FX362 `removed` with a RETIRED note: acceptable, because the index has no `retired` status.
5. `fakeEmbeddedSpawner.ts` (40 lines): an acceptable de-duplication helper, not a scope expansion.
6. `qorFrozenConsumerIntegration.test.ts` case changes: necessary, because the preflight module is deleted. The replacement case asserts a real behavior.
7. Shadow-genome `timeoutMs: 60_000`: necessary, because `InstallerRun` requires a timeout. The call stays disabled. Acceptable.
8. UTF-8 restoration in `qorCliRun.ts`: corrective. Acceptable.
9. `substrate-command.test.cjs` +13 against +3: **blocking** (S2). The disclosure does not substitute for a plan amendment.

TDD order: T2.4-T2.6, T2.8, T2.9 and T2.12-T2.14 were written after their units. This is disclosed. Each invokes its unit and asserts named outputs; none is presence-only. It is not a seal ground, but it weakens the red-first evidence.

## Verification commands

| Check | Result |
|---|---|
| governance-health skill-entry | 8/8 OK |
| `npm run compile` | exit 0 |
| `npm run lint` | exit 0; 0 errors, 136 warnings |
| `npm run test:node` | 1300 tests, 1289 pass, 0 fail, 11 skipped (POSIX-only and symlink-privilege rows). T2.1-T2.6, T2.8-T2.14, T3.1, T3.2 all pass |
| `npm test` (vscode-test, PowerShell, system PATH) | default configuration 6228 passing, 34 pending, 0 failing (census 591/591); architecture-index configuration 19 passing (census 5/5); exit 0 |
| `npm run test:runner-coverage` | PASS, 781 files |
| `npm run governance:ledger-fork` | exit 0 (1082 entries) |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| intent_lock verify | VERIFIED |
| skill_admission / gate_skill_matrix / substantiate_gates (installed SKILL.md) | ADMITTED / 0 broken / 10 gates, order verified |
| secret_scanner (`--files` on changed source, and `--staged`) | exit 0 |
| procedural_fidelity, dod_check, session_id_lint, ledger_commitment, plan_text_consistency_lint `--check` | exit 0 |
| merge_velocity | exit 0 (strained) |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no migrations) |
| install_drift | OK |
| doc_integrity strict (Step 4.7, plan gate, `standard`) | PASS |
| doc currency (Step 6.5) | WARN: README.md and CHANGELOG.md are not in implement `files_touched` (no release in scope) |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 814, verified 774, unverified 0, n/a 40; rc 0. FX1017-FX1022 present and verified; FX362 removed |
| publication_boundary_lint | 688 findings, structural (pre-existing illustrative paths) |
| Razor (ESLint `max-depth` 3 and `no-nested-ternary`; TS-AST function length) | **FAIL**: S1 |
| LD10 re-run (Judge) | win32-x64 runtime rebuilt offline from the committed lock and cache: manifest `dda0dcc4...` equal to the lock. Production-mode `resolveEmbeddedRuntime` gave `verified 0.176.1`. `QorScriptInvoker` (`plan_text_consistency_lint --check` on a fixture plan) used a cwd that held a planted `qor/__init__.py` sentinel writer, with the parent env setting `PYTHONPATH`/`PYTHONSTARTUP` to that cwd. Result: exit 0, readiness stayed `verified`, no sentinel was written, and the tree verified with 0 problems after the run. Smart App Control was enforcing and allowed the runtime on this host today. |

## Disposition

The session is NOT sealed. No version bump, CHANGELOG stamp, tag, commit, push or dispatch was made. The session gate `.qor/gates/2026-12-02T0315-a147ec/substantiate.json` records verdict FAIL. Required:

1. Fix S1 (extract the helper) and S2 (shrink the suite or amend LD12 and re-audit).
2. Add the function-metrics table to the implement record (S3), disclose `embeddedRuntimeFixtures.cjs`, and record a new implement entry.
3. Re-run /qor-substantiate.
