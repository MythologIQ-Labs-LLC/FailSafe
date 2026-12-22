# SUBSTANTIATION REPORT: plan-502-shadow-genome-ledger-ref (iteration 3, #502 unit B)

**Timestamp**: 2026-12-22T02:28:56Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audits, probes, code, tests or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T0013-6a76de`
**Target**: branch `fix/502-shadow-genome-ledger-ref` (isolated worktree; never pushed, no PR)
**Pre-seal head**: `9a36d10402a22dc424afe3707356963c65de463c`
**Base**: main `d06c666b` (merged at `b0aa1c34` per plan Q1; the merge brings only `FailSafe/extension/package.json` and `package-lock.json`, byte-equal to main). Plan baseline `9c70ad92`; no file the plan cites differs between the two.
**Plan**: `.failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md` iteration 3, sha256 `88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271` (recomputed; equals #1157, #1158, #1159 and the intent lock)
**Authority chain**: #1153/#1155/#1157 PLAN; #1154 and #1156 GATE TRIBUNAL VETO (stand); #1158 GATE TRIBUNAL PASS L2 (`AUDIT-PLAN-iter3.md`, byte-equal to `.agent/staging/AUDIT_REPORT.md`); #1159 IMPLEMENT (`IMPLEMENTATION.md`)
**Risk Grade**: L2
**change_class**: hotfix (plan exclusions forbid any version bump, tag, CHANGELOG stamp, publication or credential change)
**Oversight**: `human_oversight: override`, under owner authorization 7 (`OWNER-OVERRIDE-AUTHORIZATION-7.md` in this folder, sha256 `41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819`, recomputed; the scratch copy is byte-identical). Scope: the audit and substantiation gates of #502 unit A and unit B. It overrides no technical finding, independent review, VETO, failed test, release control or merge authorization. This is an AI review. No human reviewed this gate.
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; Node 24.19.0 and npm 11.17.0 (CI uses Node 22); better-sqlite3 13.0.3, SQLite 3.53.4; Windows 11 Pro; Git Bash

## VERDICT: PASS (SESSION SEAL, Entry #1160), with one unmet local check

Reality = Promise for LD1-LD8 and D1-D3. For D4, every element was reproduced except `npm test`. It could not run on this host (see "npm test" below) and is not claimed. The plan's new extension-host activation test has never been observed red or green by anyone. A hosted "Full Test Suite (test:all)" run on the exact sealed head, with that test observed passing, is a mandatory admission condition (A1).

## Reality vs Promise

| Promise | Reality (verified by the Judge) |
|---|---|
| LD2 `ShadowGenomeMigration130.ts`: `SHADOW_GENOME_V1_3_DDL` (20 baseline columns, types, `NOT NULL`, defaults, both `CHECK` lists, `AUTOINCREMENT`, no FK) from one column constant; `rebuildShadowGenome` (seq read, create, copy, drop, rename, 5 indexes, seq restore with `changes === 1`, `integrity_check` = ok; FKs left on); `MIGRATION_1_3_0` up = down = rebuild, checksum literal pinned; type-only import | Matches on reading. Checksum `99b8dddfdc15` = `computeChecksum(SHADOW_GENOME_V1_3_DDL)` (guard test passes). Rollback test: `table_xinfo` and index list equal a 1.2.0 reference built by the baseline steps |
| LD3 `ledgerReference.ts`: `LedgerReferenceSource`, `ShadowGenomeLedgerReferenceError` (`ledgerRef`, `reason`), `assertLedgerReference` (undefined/null return; not a positive safe integer `invalid`; `!isAvailable()` `unavailable`; null entry `unknown`; errors propagate); called after the persona check, before derivation or insert | Matches. 41 lines. Call at `archiveFailure` replaces the one removed comment line |
| LD4a `applyMigration` IMMEDIATE + in-transaction re-check | Matches: `transaction.immediate()`; first statement returns when `schema_version` holds the version. Stale-connection test passes |
| LD4b `reportMigrations` logs as before, throws for the first failure; `initialize()` uses it inside the existing `try` | Matches. The two `console.log` lines are the relocated baseline logs (net count unchanged) |
| LD5 stub removed; latest version from `MIGRATIONS` and `'1.3.0'`; FX331 0.0.0 rollback asserts outcomes | Matches. `soa_ledger` stub gone from `ShadowGenomeManager.test.ts`; rollback asserts four `[version, 'down', true]`, no applied migrations, tables `schema_version` and `sqlite_sequence` |
| LD6 `VerdictEngine` assigns `ledgerEntryId` only for `entry.id > 0` | Matches (line 313, one line) |
| LD7 Section 4 zero net growth | Re-measured (table below) |
| LD8 no persona-valid archive path from the host | J1 re-run at the head: byte-identical to the audit Judge's output |
| D2 exclusions | No `PRAGMA foreign_keys` write, `ATTACH`, or `soa_ledger` table/view creation in any added line under `FailSafe/`; no `writable_schema` or `unsafeMode` outside `src/test/`; no change under `.github/`, to `package.json`, `package-lock.json` or any CHANGELOG after the Q1 merge |
| D3 FEATURE_INDEX FX329, FX331 (two paths), FX405 added beside existing paths | Present, status `verified` kept (see N5 on the activation path) |
| Intent lock | `intent_lock verify --session 2026-12-22T0013-6a76de` -> `VERIFIED`; plan and audit hashes in the lock equal the current files; plan snapshot byte-equal |

**UNPLANNED**: none. Commits since `b0aa1c34` touch exactly the plan's affected files plus evidence and governance records.

## Section 4 Razor (re-measured by the Judge with `razor736.cjs`, `wc -l` and `razor-fnlen.cjs`; base = the `b0aa1c34` source in the scratch worktree)

| Unit | Base | Head | Bound |
|---|---|---|---|
| `ShadowGenomeManager.ts` file | 724 | 716 | <= 716 |
| `initialize` | 87 | 77 | <= 77 |
| `archiveFailure` | 91 | 91 | <= 91 |
| `classifyFailureMode` / `generateNegativeConstraint` | 43 / 46 | 43 / 46 | untouched |
| `SchemaVersionManager.ts` file / `applyMigration` | 566 / 35 | 566 / 33 | <= 566 / <= 33 |
| `VerdictEngine.ts` file / `executeActions` | 402 / 126 | 402 / 126 | unchanged; nested ternary count 1 -> 1 (pre-existing, untouched) |
| `ShadowGenomeManager.test.ts` file | 375 | 361 | <= 362 |
| `SchemaVersionManager.test.ts` file / largest test body | 197 / 25 | 201 / 26 | <= 250 / <= 40 |
| `ShadowGenomeMigration130.ts` (new) | - | 107; max fn 20; nesting 2 | 250 / 40 / 3 |
| `ledgerReference.ts` (new) | - | 41; max fn 15; nesting 1 | 250 / 40 / 3 |
| `ShadowGenomeLedgerRef.test.ts` / `ShadowGenomeMigration130.test.ts` / `ShadowGenomeVerdictPath.test.ts` / activation test | - | 146 / 237 / 90 / 69; max bodies 19 / 20 / 14 / 17 | 250 / 40 |

No new violation; no over-limit unit grew; no new nested ternary. Mocha `suite(...)` wrappers excluded per LD7.

## Tests

Raw logs stay in local scratch. Their sha256 prefixes are listed.

| Run | Tree | Result | Log sha256 prefix |
|---|---|---|---|
| `npx tsc -p ./` | head | rc 0 | - |
| focused regression (the seven CI-Commands files) | head | 85 passing, 0 failing | `85f5c2ca11a12371` |
| Phase 1 files + checksum guard | head | 17 passing | - |
| Phase 1 files, red | Judge scratch worktree at `bbe5fd57` (source equal to `b0aa1c34`, only the three test files added), dependencies linked by junction and unlinked afterwards; worktree removed | 16 tests: 1 passing (the guard), 15 failing, each on behaviour: 3 `SqliteError: no such table: main.soa_ledger`; 3 refusal-type mismatches (SqliteError or no throw for 0); 7 migration assertions (version list lacks `1.3.0`, `[1.3.0,false]` absent, `undefined` vs `initialization-error`, stale-connection UNIQUE/duplicate-column failures); stub-mode `0 !== undefined`; live `Failed to archive: SqliteError`. 0 module-load errors; the R4 fixture assertion never failed | `ad4ab8266ef94657` |
| AD1 `repeated initialization is idempotent` | red / head | red at cycle 1 on the exact version list (`1.3.0` missing); green at the head with `ALL_VERSIONS` = 1.0.0-1.3.0 and empty `foreign_key_list` asserted on every cycle | - |
| J1 `manual-audit-arbiter-probe.cjs` (sha256 `9f32c8cf...`) | head | byte-identical to the audit Judge's output: credential file ESCALATE, `did:myth:system:watcher`, `SHADOW_ARCHIVE` failed at persona; two PASS files; hardening default true; 0 rows | `b6f3e4cce4941f7d` |
| `npm run bundle` + `bundle-probe.cjs` | head | rc 0; both sessions schema 1.3.0, 0 pending, integrity valid; 4 of 4 archives `ok` (ids 1-4); identical to the implement record. `dist/extension/main.js` contains migration 1.3.0 and `ShadowGenomeLedgerReferenceError` | `e03bb025d92e2225` |
| vscode-test suites reaching a changed module, run under direct mocha | head | 23 files, 276 passing, 0 failing (sentinel Engines, VerdictEngine, VerdictArbiter x4, SentinelDaemon watcher, QorLogicManager, ShadowGenome x5, SchemaVersionManager, governance routers, console route suites and others). Not runnable outside the host: `securityHardening.test.ts` (fakes both managers), `ConfigManager.llm-source.test.ts`, and the activation test | `63a2b7cd04e89912` |
| `npm run test:node` | head | tests 1610, pass 1597, fail 1, skipped 12 (see below) | `b44ddf5713a06174` |
| `npm run lint` | head | 0 errors, 148 warnings (= implement record); 0 problems in every touched file | `2407117559f0aae8` |
| `npm run test:runner-coverage` | head | PASS, 807 files claimed (architecture-index 6, including the activation test) | `58b14eb1f625a623` |
| `npm test` | head | NOT RUN: host-blocked (see below) | `3f851cfb84460bb5` |

**Presence-only gate**: no added test is presence-only. Each drives the real unit (real `LedgerManager`, `ShadowGenomeManager`, `SchemaVersionManager`, `VerdictEngine`) and asserts rows, ids, `ledger_ref`, schema, pragmas or refusal reason read back from the database files. The red run shows 15 of them fail on the unchanged source.

**test:node failure (host timing, not this change)**: `T7: resolvePrNumber(ws) never runs the planted gh` (`trustedExecutable.adversarial.test.cjs`, 5344 ms against the 5000 ms probe timeout), the same failure the unit A Judge recorded on this host under load. It passed 3 of 3 in isolation (322-533 ms). Neither the test nor `github-checks-command` or `shared/exec/trustedExecutable` is touched or reached by this branch.

**npm test (unmet local check)**: one attempt. `pretest` (tsc, bundle, voice pack) completed. VS Code 1.122.1 then refused to start for both configurations: `checkInnoSetupMutex: vscode-updating still held after 31320ms, giving up` / `Error: Code is currently being updated. Please wait for the update to complete before launching.` The mutex is held by a VS Code installer (`CodeSetup-stable-5333c1dd...`, PID 42456) that is not part of this work. The Judge did not touch it.

## Ruling on sealing with the activation test unobserved

The activation test (`shadow-genome-activation.extensionHost.test.ts`) needs the `vscode` API and has never been observed red or green. The Judge rules that sealing with an open admission condition is legitimate, and that the test is not a refusal ground:

1. The defect and its fix are proven without the host. Real managers on the production file layout persist with and without a reference across close and reopen (red 3/3 at baseline, green at head). The bundled form from the same sources archives 4 of 4 across two sessions. The shipped `dist/extension/main.js` contains migration 1.3.0.
2. The activation path is unchanged. No bootstrap, activation or configuration file changed. `bootstrapQorLogic` already initializes the ledger and then the Shadow Genome, and `initialize()` runs `migrate()`, which the Node-host tests prove reaches 1.3.0 on fresh and 1.2.0 files.
3. The test's logic was read and is not presence-only. It waits for tip 1.3.0, then asserts the exact version list, an empty `foreign_key_list`, no `soa_ledger` object, and a separate ledger file holding `soa_ledger`. It loads better-sqlite3 in the host the way the existing `delivery-assessment.extensionHost.test.ts` does.
4. D4's red requirement covers the 15 Phase 1 tests, all reproduced. The activation test's own red run is not a D4 element. Its passing is, through `npm test`, and stays open as A1, following seal #1150 (a host-unrunnable test held as an owner condition) and the unit A seal (A1, the same host mutex).

The residual risk is a defect in the test or its host wiring, not in the product path. It is not claimed. A1 must close it before merge.

## Declared deviations (Judge rulings)

1. **Fixture rows through SQLite `writable_schema` with `unsafeMode(true)`**: ACCEPTED as sound and within the plan.
   - The exclusions forbid `PRAGMA foreign_keys` writes, `ATTACH`, and creating `soa_ledger` in `shadow_genome.db`. None is used: no connection in the suite turns foreign keys off, and the fixture creates no `soa_ledger` object.
   - The exclusions exist so that no unit under test runs with the defect masked, which is what the removed stub did. The technique edits only the stored DDL text, on a fixture-only connection that is closed before the unit opens the file. It then restores the exact baseline text, and `build120` pins it to the R4 digest (sqlite_master SQL, `schema_version` rows, `foreign_key_list`).
   - Judge probe (scratch, `fixture-probe.cjs`): the fixture equals a reference built with foreign keys off in `integrity_check` (ok), `sqlite_master` (type, name, tbl_name, rootpage, sql), all rows, `sqlite_sequence`, `foreign_key_list` and index use. On the restored file, a fresh connection with foreign keys on fails the insert with `no such table: main.soa_ledger`, so the unit under test sees the real defect. Log `94bcae5bd7657f66`.
   - The red run confirms that the fixture does not weaken the tests: every migration test fails at baseline on behaviour, and the R4 assertion holds.
   - The plan requires five fully populated rows in a 1.2.0 table, which cannot be inserted with foreign keys on by any other means the plan allows. The plan did not say how to insert them, and the implementer disclosed the choice.
   - Main already uses the same technique in `LedgerManager.test.ts` and `intentDecision.test.ts`. It appears nowhere in `src/` outside tests.
2. **Intent-lock plan path taken from `plan.json`**: ACCEPTED. `plan.json`'s `plan_path` is the audited plan. The lock's plan hash `88239e1b...` and audit hash `e64177d7...` equal the current files, the plan snapshot is byte-equal, and `verify` returns VERIFIED. `current_phase_plan_path()` refuses this non-phase branch name, so there was no other path.
3. **Path redaction in committed outputs**: ACCEPTED.
   - Worktree, home, temp and dev roots are replaced by `<worktree>`, `<home>`, `<tmp>` and `<dev>`. `git grep` finds no user name or profile path in the committed #502 evidence, the session gates or the branch's commit messages.
   - The committed logs are therefore redacted copies, not raw bytes. The Judge's reproduction does not depend on them.
   - Residual (N3): one line of `implement/test-node-records-rerun.out.txt` lists the gh candidate search path (system folders and `<home>`-relative WinGet package folders). The boundary lint counts it as 22 `absolute local path` findings. It discloses installed-tool names, not identity, and is the same class main already carries (for example the Git for Windows install path quoted in the g4-freetsa evidence).
4. **SYSTEM_STATE left for the seal**: ACCEPTED. Step 6 of the skill assigns it to substantiation, and plan Phase 3 defers to the native lifecycle. It is updated with this seal.

## Ledger and records

- #1145-#1159 recomputed with frozen `chain_hash`: every Previous Hash links, and every Chain Hash recomputes. The tail before this seal is `9679a6ccc1bee8625dfc50922d3d5fdf59d7197f323d318912a885ee26f4c642`.
- Content hashes recomputed: #1158 `e64177d7...` = `AUDIT-PLAN-iter3.md`; #1159 `f8e12943...` = `IMPLEMENTATION.md`.
- `.agent/staging/AUDIT_REPORT.md` is byte-identical to `AUDIT-PLAN-iter3.md` (`## Verdict: PASS`). Step 0 `check_prior_artifact('substantiate')`: found, valid.

## Validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `intent_lock verify`; `skill_admission qor-substantiate`; `gate_skill_matrix` | VERIFIED; ADMITTED; 32 skills, 0 broken |
| `qor-logic scripts substantiate_gates` | crashes reading `qor/skills/governance/qor-substantiate/SKILL.md` (Qor-logic source layout absent in this consumer; as at #984 and the unit A seal). The ladder rows were run individually |
| `secret_scanner` | the row's `--staged` form on the seal commit: recorded in the commit message. `--files` over the 37 files added or modified since `b0aa1c34`: rc 0. Over every file added or modified since `d06c666b`: 1 finding, a synthetic fixture credential (`hunter2-very-secret-value`) in the audit Judge's J1 probe `iter3/judge/manual-audit-arbiter-probe.cjs` line 18, committed at #1158 to trigger the credential heuristic; not a secret (N4) |
| `procedural_fidelity`; `dod_check`; `merge_velocity_check --window-days 7` | rc 0; rc 0; rc 0 |
| `skill_size_budget_lint` | rc 0 (WARN: installed substantiate skill 37.0 KB, under the 40 KB abort) |
| `data_api_acl_lint` | `SKIP: no SQL migrations found` (the gate's own disclosed path; module present) |
| `install_drift_check --host claude --scope auto` | local claude install matches repo source |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS |
| `check_documentation_currency(implement, plan)` | no warnings |
| `feature_index_verify --snapshot 2026-12-09T2210-f2fdcc` | total 823, verified 783, unverified 0, n/a 40; rc 0 |
| `feature_index_verify --surface-lint` | WARN only: FX922 missing surface tag (pre-existing); its degradation event is appended to `docs/PROCESS_SHADOW_GENOME.md` and committed with this seal |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `npm run governance:ledger-fork` | rc 0 (1177 entries) |
| `npm run test:citation-parity` | rc 0 (61 tracked plans) |
| BACKLOG | no open Security or Development Blockers |
| Step 2.5 version | highest tag `v6.0.13`; `package.json` 6.0.13; hotfix, no bump |
| Step 7.4 `ssdf_tagger --change-class hotfix --base-ref d06c666b` | `**SSDF Practices**: PS.2.1, RV.2.1` |
| Step 7.5 / 7.6 / 9.5.5 | SKIP: no root version manifest, and the plan forbids any bump, CHANGELOG stamp or tag |
| Step 7.7 `seal_entry_check`, Step 7.8 `gate_chain_completeness` | run after the append; results in the seal commit message |
| Step 7.7.5 / 8.5 / 7.9 | not applicable: no numeric phase (hotfix exempt from `--check`), no `qor/skills` in this consumer, no spec deltas |

## Publication boundary (Step 4.6.14)

Scope structural (no identity overlay present). The lint exits 1 repository-wide (806 findings), as main does (724 pre-existing). Per-file delta against `d06c666b` with frozen `scan_text`:
- Modified files keep main's counts (META_LEDGER 28/28, SHADOW_GENOME 5/5, FEATURE_INDEX 1/1, VerdictEngine.ts 1/1, the two test files 2/2 and 1/1), except `.agent/staging/AUDIT_REPORT.md` 0 -> 2, which is the audit report copy.
- Added files (88): 94 findings. 72 are the `cross-repo issue shape` rule matching this repository's own issue 502 in its repository-prefixed form, in titles, headers and test output. Main's `src` has the same shape in 50 files. The other 22 are the N3 path line.
- Commit messages: 0.

No finding is a user identity, credential or foreign-repository leak.

## Open admission conditions (not claimed by this seal)

- **A1 Extension-host suite**: `npm test` was not run (host updater mutex). A hosted "Full Test Suite (test:all)" run on the exact sealed head, or a local `npm test` on a host without the held mutex, must pass before merge. Its log must show both tests of `#502 Shadow Genome activation` passing in the architecture-index configuration, not skipped or filtered. Until then, the activation path cited under FX331 is unverified.
- **A2 Ledger numbering**: entries #1153-#1160 are branch-local. Unit A's branch uses the same numbers. Whichever branch merges second merges main and re-chains its entries after main's tail, then runs implement and substantiate again with a new pre-seal head (plan Q1).
- **A3 Node 22**: local runs used Node 24.19.0 and npm 11.17.0. CI runs Node 22.
- **A4 Platform**: Linux and macOS persistence are covered by the owner's native qualification, not by this seal. #502 stays open.

## Non-blocking disclosures

- **N1**: test:node T7 host-timing failure (above).
- **N2**: `substantiate_gates` crashes in this consumer layout. The ladder rows were run individually.
- **N3**: the redacted gh candidate-path line (deviation 3).
- **N4**: the synthetic fixture credential in the audit Judge's J1 probe (validation table). It is not a secret, and it is outside the implementation scope.
- **N5**: FEATURE_INDEX FX331 lists the activation test beside verified paths, but the test has not been observed (A1).
- **N6**: the substantiate gate's `ai_provenance.human_oversight` is `override`, under owner authorization 7. It records no human review, and it overrides no technical finding, test, release control or merge authorization.
- **N7**: Q2-Q6 of the plan stay as disclosed, unchanged by this seal.

## Disposition

Sealed at Entry #1160 (branch-local). Not pushed, merged, released or tagged. No version bump.
