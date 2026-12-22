# IMPLEMENTATION RECORD - plan-502-shadow-genome-ledger-ref (iteration 3)

**Phase**: IMPLEMENT (native /qor-implement, frozen qor-logic 0.176.1)
**Session**: `2026-12-22T0013-6a76de`
**Branch**: `fix/502-shadow-genome-ledger-ref` (worktree `failsafe-502-sg`; not pushed)
**Plan**: `.failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md` (iteration 3, sha256 `88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271`)
**Gate in**: audit PASS, ledger #1158 (branch-local), `.qor/gates/2026-12-22T0013-6a76de/audit-iter3.json`, report `AUDIT-PLAN-iter3.md` (copy `.agent/staging/AUDIT_REPORT.md`)
**Author**: Specialist (AI, Claude). No human reviewed this implementation. It authorizes no merge or release.

## Entry checks

| Check | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| Step 0 `check_prior_artifact('implement')` | found, valid (`audit-iter3.json`) |
| Step 0.6 `workspace_fragility_check` | fragility high, action `branch_only` (repository-wide signals); this pass stayed inside the audited scope |
| `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0013-6a76de/audit.json` | 0 findings |
| `intent_lock capture` | LOCKED at head `17bde872`; plan hash `88239e1b...`, audit hash `e64177d7...` (LF-normalized). `current_phase_plan_path()` refuses this non-phase branch name, so the plan path was taken from `plan.json` |
| R1 red test | byte-identical to `red-ShadowGenomeLedgerRef.test.ts.txt` (sha256 `bb30195f611b4db1ed02d9c3fd42d8ca2e891726b9c25c9466259969944ac7a1`); 1 passing, 3 failing, each `SqliteError: no such table: main.soa_ledger` (`implement/red-r1-rerun.out.txt`) |

## Commits

| Commit | Content |
|---|---|
| `b0aa1c34` | Merge of main `d06c666b` (plan Q1): #749 glob, #751 cross-spawn, #752 serialize-javascript; `FailSafe/extension/package.json` and `package-lock.json` only, byte-equal to main after the merge. `npm ci` re-run. Merge commit, no rebase. |
| `bbe5fd57` | Phase 1: the three test files, no source change. Red on the baseline source: 1 passing (guard), 15 failing, each on behaviour (`implement/red-phase1.out.txt`). |
| `0570bba5` | Phases 2 and 3: the fix, the checksum guard, the LD5 test edits, the activation test, FEATURE_INDEX, run evidence. |

## What was built (LD2-LD6)

- `ShadowGenomeMigration130.ts` (NEW): `SHADOW_GENOME_V1_3_DDL` (the 20 baseline columns in order, same types, `NOT NULL`, defaults, both `CHECK` lists, `INTEGER PRIMARY KEY AUTOINCREMENT`, no foreign key), built from one column-definition constant that also gives the insert and select column list; `rebuildShadowGenome` (reads `seq`, creates, copies, drops, renames, recreates the five indexes, restores `seq` and throws unless `changes === 1`, then requires `integrity_check` = `ok`; foreign keys left on); `MIGRATION_1_3_0` (`up` and `down` both rebuild; checksum `99b8dddfdc15` = `computeChecksum(SHADOW_GENOME_V1_3_DDL)`, pinned by a test); `reportMigrations` (the same log lines `initialize()` printed, then throws `Shadow Genome migration <version> failed: <error>` for the first failure). Imports only types from `SchemaVersionManager.ts`.
- `ledgerReference.ts` (NEW): `LedgerReferenceSource`, `ShadowGenomeLedgerReferenceError` (`ledgerRef`, `reason` `invalid` / `unavailable` / `unknown`), `assertLedgerReference` (undefined and null return; non-positive or unsafe integers `invalid`; `!isAvailable()` `unavailable`; `getEntryById` null `unknown`; its errors propagate).
- `SchemaVersionManager.ts`: imports and registers `MIGRATION_1_3_0` after 1.2.0; `applyMigration` runs `transaction.immediate()` and returns inside the transaction when `schema_version` already records the version.
- `ShadowGenomeManager.ts`: `initialize()` calls `reportMigrations(this.schemaVersionManager.migrate())` inside the existing `try`, so a failed migration closes the database and reports `initialization-error`; `archiveFailure` calls `assertLedgerReference(this.ledgerManager, verdict.ledgerEntryId)` after the persona check and before any derivation or insert; the comment `// Determine failure mode from verdict patterns` removed.
- `VerdictEngine.ts:313`: `if (entry.id > 0) { verdict.ledgerEntryId = entry.id; }`.
- Tests: `ShadowGenomeManager.test.ts` loses the `soa_ledger` stub; `SchemaVersionManager.test.ts` takes the latest version from `MIGRATIONS` and asserts `'1.3.0'`, and the FX331 0.0.0 rollback asserts four successful down steps, no applied migrations and tables `schema_version`, `sqlite_sequence`.
- Exclusions honoured: no `PRAGMA foreign_keys` write, no `ATTACH`, no `soa_ledger` object in `src/qorelogic/shadow/` or in any changed test; no workflow, version, tag, CHANGELOG, publication or credential change; no dependency.

## Advisories

- **AD1** applied. `repeated initialization is idempotent` asserts, after each of three cycles, the exact version list `1.0.0, 1.1.0, 1.2.0, 1.3.0`, an empty `foreign_key_list`, rows, ids, indexes and sequence unchanged, and 0 pending. On the baseline source it fails at cycle 1 on the version list (`implement/red-phase1.out.txt`, failure 11).
- **AD2** applied. Judge probe J1 (`iter3/judge/manual-audit-arbiter-probe.cjs`, sha256 `9f32c8cf...`) re-run at `0570bba5` after `npx tsc -p ./`: output `iter3/judge/manual-audit-arbiter-probe.implement.out.txt` is byte-identical to the Judge's `manual-audit-arbiter-probe.out.txt` (credential file ESCALATE, `did:myth:system:watcher`, `SHADOW_ARCHIVE` failed at the persona check; two PASS files, no archive; hardening default true; 0 rows). With the foreign key gone, the manual-audit route still archives nothing.

## Implementation note: the 1.2.0 fixture rows (disclosed)

`ShadowGenomeMigration130.test.ts` needs rows in a 1.2.0 table that still declares the dangling `soa_ledger` foreign key, but with foreign keys on, any insert into that table fails at prepare (the defect itself), and the plan forbids `PRAGMA foreign_keys` writes, `ATTACH` and `soa_ledger` creation in the changed tests. The fixture is built by `SCHEMA_VERSION_DDL`, `SHADOW_GENOME_V1_DDL` and the 1.0.0-1.2.0 `up` steps with their `schema_version` rows, as planned. To insert rows, a separate fixture-only connection (closed before the unit under test opens the file) uses SQLite's documented `writable_schema` procedure (`unsafeMode(true)` is required because better-sqlite3 runs in defensive mode) to drop the clause from the stored table SQL, the rows are inserted on a fresh connection with foreign keys on, and the exact baseline text is written back. `build120` then asserts that the sha256 of the R4-format schema dump equals the sha256 of `baseline-1.2.0-schema.txt` (`e5a076dc...`), so every fixture, rows included, has the schema main writes. No connection in the suite ever has foreign keys off.

## Verification

Host: Windows 11, Node 24.19.0, npm 11.17.0, better-sqlite3 13.0.3 (N-API prebuild), SQLite 3.53.4.

| Command | Result |
|---|---|
| `npx tsc -p ./` | rc 0 |
| `npm run lint` | 0 errors, 148 warnings repository-wide; every touched file 0 problems |
| Focused Node-host regression (the seven files in CI Commands) | 85 passing, 0 failing (`implement/green-focused.out.txt`) |
| Phase 1 files at `0570bba5` | 17 passing: all 16 Phase 1 tests plus the checksum guard (`implement/green-phase1.out.txt`) |
| `QorLogicManager.test.js`, `sentinel/VerdictEngine.test.js` | 50 passing, 0 failing |
| `npm run bundle` + `bundle-probe.cjs` | both sessions schema 1.3.0, all four archive attempts `ok` (ids 1-4) (`implement/bundle-probe.out.txt`; baseline R2 gave four `SqliteError`) |
| `npm run test:node` | 1610 tests: 1598 pass, 0 fail, 12 skipped (all POSIX-only or symlink-privilege rows) (`implement/test-node.out.txt`) |
| `npm run test:runner-coverage` | PASS, 807 files claimed (architecture-index configuration 6, including the new activation test) |
| `node --test src/test/docs/pro-retirement.test.cjs` | 4 pass, 0 fail |
| `npm test` (vscode-test, both configurations) | **not run to completion on this host**: each configuration exits 1 before any test with `checkInnoSetupMutex: vscode-updating is held ... Error: Code is currently being updated`. A VS Code user-setup updater process on the host holds the mutex. The same error occurred at the baseline source (Phase 1 tree plus the activation test) when running `vscode-test --label architecture-index`. (`implement/npm-test.out.txt`, `implement/red-activation-baseline.out.txt`) |

Consequences of the blocked host: the extension-host activation test was compiled, bundled and is claimed by the runner, but neither its red run on baseline nor its green run was observed here. The other known host-only vscode-test failures (GNU vs Windows tar voice tests, pip blocked by Application Control, containmentMatrix on Node 22) live inside the vscode-test run that never started, so they were not observed at either revision. Substantiation should run `npm test` on a host without a pending VS Code update, or the owner's native qualification should.

## Section 4 (LD7), measured with `razor736.cjs` and `wc -l`

| Unit | Before (17bde872) | After (0570bba5) | Bound |
|---|---|---|---|
| `ShadowGenomeManager.ts` file | 724 | 716 | <= 716 |
| `ShadowGenomeManager.initialize` | 87 | 77 | <= 77 |
| `ShadowGenomeManager.archiveFailure` | 91 | 91 | <= 91 |
| `classifyFailureMode` / `generateNegativeConstraint` | 43 / 46 | 43 / 46 | untouched |
| `SchemaVersionManager.ts` file | 566 | 566 | <= 566 |
| `SchemaVersionManager.applyMigration` | 35 | 33 | <= 33 |
| `VerdictEngine.ts` file | 402 | 402 | 402 |
| `VerdictEngine.executeActions` | 126 | 126 | 126 (nested ternary at the trust outcome untouched; count 1 -> 1) |
| `ShadowGenomeManager.test.ts` file | 375 | 361 | <= 362 |
| `SchemaVersionManager.test.ts` file | 197 | 201 | <= 250; largest test body 26 (the #414 test gained the planned `'1.3.0'` assertion, 25 -> 26) |
| `ShadowGenomeMigration130.ts` (NEW) | - | 107; largest function 20 (`rebuildShadowGenome`); nesting 2 | <= 250 / 40 / 3 |
| `ledgerReference.ts` (NEW) | - | 41; largest function 15; nesting 1 | <= 250 / 40 / 3 |
| `ShadowGenomeLedgerRef.test.ts` | 112 (R1) | 146; largest body 19 | <= 250 / 40 |
| `ShadowGenomeMigration130.test.ts` (NEW) | - | 237; largest body 20; nesting 2 | <= 250 / 40 |
| `ShadowGenomeVerdictPath.test.ts` (NEW) | - | 90; largest body 14 | <= 250 / 40 |
| `shadow-genome-activation.extensionHost.test.ts` (NEW) | - | 69; largest body 17 (`suiteSetup`); nesting 2 | <= 250 / 40 |

No new violation; no over-limit unit grew. Mocha `suite(...)` wrappers are reported by the tool and excluded per LD7. Outputs: `implement/razor-before.txt`, `implement/razor-after.txt`, `implement/razor-functions-after.txt` (with `implement/razor-fnlen.cjs`).

## Step 9.5 simplification pass

Reviewed the changeset for redundancy and unjustified abstraction. One refinement applied before commit: an extra exported type alias for the refusal reasons in `ledgerReference.ts` was inlined to match LD3 exactly. No other justified refinement.

## Records

- FEATURE_INDEX: FX329 (+`ShadowGenomeLedgerRef.test.ts`), FX331 (+`ShadowGenomeMigration130.test.ts`, +`shadow-genome-activation.extensionHost.test.ts`), FX405 (+`ShadowGenomeVerdictPath.test.ts`); paths added beside the existing ones, descriptors extended, status `verified` kept.
- Doc sync (Step 8.5, `doc_tier: standard`): `docs/ARCHITECTURE_PLAN.md` and the architecture docs do not describe the Shadow Genome module files or schema, so no tree or contract text needed changing. `docs/SYSTEM_STATE.md` is left to substantiation.
- Gate: `.qor/gates/2026-12-22T0013-6a76de/implement-iter1.json` (ai_provenance implement / claude / human_oversight absent), written by `implement-gate.py`.
- Ledger: Entry #1159 (branch-local), appended by `.failsafe/governance/evidence/issue-699/append_entry.py` from tail #1158.
- Not done here: no seal, no push, no PR, no merge.

## Deviations from the plan

1. The fixture technique above (no plan text says how rows enter the 1.2.0 fixture; the chosen route keeps foreign keys on everywhere).
2. The plan's activation test and full `npm test` could not be observed on this host (VS Code updater mutex, shown at baseline too).
3. The intent-lock plan path came from `plan.json`, because the helper refuses this branch name.
