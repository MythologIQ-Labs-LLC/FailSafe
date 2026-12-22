# AUDIT REPORT - plan-502-shadow-genome-ledger-ref, iteration 1

**Date**: 2026-12-22
**Phase**: GATE (native /qor-audit, frozen qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md` (iteration 1, sha256 `1f0c8e77a5b50df5006cd083561bc538af0d5d324cd7532d4c48ac73084a93cc`, verified)
**Branch / head**: `fix/502-shadow-genome-ledger-ref` at `0001d125` (worktree `failsafe-502-sg`), base protected main `9c70ad92`
**Session**: `2026-12-22T0013-6a76de` (plan gate `plan-iter1.json`, plan_sha256 matches; `plan.json` byte-identical)
**Risk Grade**: L2
**Reviewer**: independent fresh-context AI Judge (Option B; `audit_risk_score` reports `option_b_required: true`, flag high-citation-surface). It wrote none of the research, plan, red test or probes. No human reviewed this audit.

## Verdict: VETO

Findings categories: `specification-drift`, `test-failure`, `coverage-gap`.

Diagnosis and the forward-migration design are sound. Three grounds survive: the rollback design cannot run, the ledger-id-0 producer was missed, and LD4 adds an undisclosed availability failure under concurrent initialization. Each ground is plan text. None needs a source change by the Judge.

## Step 0 and preflight

| Check | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK (META_LEDGER: disclosed pre-anchor residuals tolerated, post-anchor band clean) |
| Step 0.3 `plan_iteration_status_lint` | rc 0 (plan is audit-ready) |
| `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `delivery_branch_lint` | rc 0, no output |
| `plan_grep_lint` | 21 citations truth-checked, 0 warnings |
| `plan_text_consistency_lint --check` | no findings |
| `ci_coverage_lint` | 1 WARN, `oss-sast.yml::semgrep` pip install. This is a pre-existing workflow step and does not bear on this plan. |
| `gate_schema_freeze_lint` | 0 unjustified new schemas |
| `workspace_fragility_check`, `plan_live_progress_lint`, `publication_boundary_lint` | Repository-wide advisory counts. The plan adds nothing in scope beyond `FailSafe#502` issue-shape notices in the evidence files, which is normal for this repo. |
| `sg_closure_lint` | Tool error: `FileNotFoundError qor\references\doctrine-shadow-genome-countermeasures.md`, a cwd-relative path in the frozen runtime. WARN-only step, so not held against the plan. |
| `audit_risk_score` | `option_b_required: true` (high-citation-surface). Satisfied by this independent review. |
| Merkle | `ledger_hash chain 1f0c8e77... ed09dffc...` = `4e1e6b095bb1c5edebeb6312cfe9a0e453ec695310798a506a76fe6669f0fce5`, which equals #1153's chain hash. `ed09dffc...` is main `9c70ad92`'s tail (#1152). `ledger_hash verify` reports only the historic #340/#382 breaks and duplicate numbers, which are disclosed residuals. |

## Reproduction (independent)

Run in the worktree with `npx tsc -p ./` (rc 0), then `npx mocha --ui tdd out/test/qorelogic/ShadowGenomeLedgerRef.test.js`. The uncommitted test is byte-identical (`cmp`) to `red-ShadowGenomeLedgerRef.test.ts.txt`, sha256 `bb30195f...7ac1`, matching the plan. Result: 1 passing, 3 failing. Each failure is verbatim:

```
SqliteError: no such table: main.soa_ledger
    at Database.prepare (node_modules\better-sqlite3\lib\methods\wrappers.js:5:21)
    at ShadowGenomeManager.archiveFailure (out\qorelogic\shadow\ShadowGenomeManager.js:228:30)
```

The three failures are: no reference, a real reference, and write/close/reopen. The guard test passes, with schema 1.2.0, 0 pending, integrity valid. Host: better-sqlite3 13.0.3, SQLite 3.53.4. **Defect reproduced.**

## Citation check against 9c70ad92

Every `git show 9c70ad92:... | grep -n` in LD1-LD6 returns the cited line, 24 of 24:

- SchemaVersionManager.ts 130, 209, 239 and 338
- ShadowGenomeManager.ts 97, 127, 154, 172, 226 and 705
- LedgerManager.ts 134, 318 and 514; line 126 is `getLedgerPath`, as the plan says
- ShadowGenomeManager.test.ts 53, with the stub block at 57-66
- SchemaVersionManager.test.ts 139
- VerdictEngine.ts 313 and 347
- QorLogicManager.ts 192
- bootstrapQorLogic.ts 58 and 83
- RetentionPolicy.ts 61

`git grep REFERENCES` over src finds only line 130. The `wc -l` values 724, 566 and 375 are confirmed (`razor736.cjs` prints +1 for the trailing newline).

## Migration design: what holds

The Judge probed with scratch scripts on the compiled baseline (no source change):

- **Up (LD2).** Inside a transaction with foreign keys on, create, copy the 20 columns, drop, rename, restore `seq`, then `integrity_check`. It succeeds on an empty fresh table and on a populated 1.2.0 table. `foreign_key_list` is empty afterwards and inserts work.
- **DROP TABLE.** The `shadow_genome` FK is immediate, so DROP performs no implicit child DELETE and does not trip the missing parent.
- **sqlite_sequence.** After the copy, `shadow_genome_rebuild` holds seq 4. DROP removes the `shadow_genome` row, RENAME moves the rebuild row, and the plan's UPDATE restores 5; the next id is 6. With an empty table and seq 5, seq 5 is kept and the next id is 6.
- **Index recreation.** The plan's list of five indexes and columns matches the R4 baseline dump.
- **CHECK constraints.** Copied verbatim from R4.
- **Fault injection.** The Proxy pattern (`exec` throws on DROP) rolls back cleanly under better-sqlite3 `transaction`, provided methods are bound to the target.
- **SchemaVersionManager bookkeeping.** `applyMigration` wraps `up` and the `schema_version` insert in one transaction. The lexicographic version comparisons (`>` in `validateOnInit` and `rollback`) order `1.3.0` correctly. The literal checksum pinned by a test is the right choice against an accidental DDL edit. A downgraded 1.2.0 runtime reports `unsupported-schema`, the #414 behaviour, as the plan states.
- **Legacy non-null `ledger_ref` values.** Copied verbatim, unvalidated. In practice none can exist: every production insert has failed since 1.0.0, because better-sqlite3 enables foreign keys. Disclosure is advisory (N2).

## Grounds

### V1 (specification-drift, test-failure): the 1.3.0 `down` step cannot run, so the rollback limitation and the rollback test are false

LD2 defines `down: (db) => rebuildShadowGenome(db, SHADOW_GENOME_V1_2_SHAPE_DDL)`, which creates `shadow_genome_rebuild` **with** `FOREIGN KEY (ledger_ref) REFERENCES soa_ledger(id)` and then runs `INSERT INTO shadow_genome_rebuild ... SELECT ...`. R3 is the plan's own probe, and it says an insert into a table carrying this FK fails at prepare "whatever the value". The Judge reproduced this for the rebuild procedure:

```
B down (rows present, fk on): THROWS no such table: main.soa_ledger
C down (empty, fk on):        THROWS no such table: main.soa_ledger
E pragma foreign_keys inside txn is no-op: 1
```

Rollback therefore fails every time, with or without rows. The exclusion forbids disabling foreign keys, and inside `rollbackMigration`'s transaction `PRAGMA foreign_keys = OFF` is a no-op anyway. As a result:

- The limitation "`SchemaVersionManager.rollback('1.2.0')` restores the 1.2.0 table shape, including the foreign key" is false.
- The Phase 1 test `rollback to 1.2.0 restores the 1.2.0 table shape and keeps rows` cannot pass after Phase 2, so D4 ("Phase 1 tests ... pass after Phase 2") cannot be met.
- The plan says the scratch prototype covered only `up` and an injected failure, not `down`.
- Every `rollback(target < 1.3.0)` now stops at a failed 1.3.0 `down`. The existing `FX331 rollback - to "0.0.0"` test (SchemaVersionManager.test.ts:172-183) still passes, because it asserts only `direction === 'down'`. The plan's claim that the existing suites pass therefore hides a failing rollback.

**Required:** redefine `down` so that it can run with foreign keys on and is honest about what it restores. Option (a): `down` rebuilds to the 1.2.0 **column set, indexes and sequence without the FK**. The 1.2.0 runtime never inspects foreign keys and its `verifyMigrationIntegrity` checks only `schema_version`, so the rolled-back file opens and works under 1.2.0 code. This does not bring the defect back, unlike a fresh 1.2.0 install. Option (b): `down` throws an explicit named refusal. With (b), the plan must state and test its effect on `rollback()` (stop on first failure) and on the FX331 0.0.0 test. In either case:

- correct the limitation text;
- rewrite the rollback test against the real outcome (table_xinfo, index list, rows, seq, `schema_version` tip 1.2.0, and under (a) `foreign_key_list` empty);
- strengthen or re-describe the FX331 0.0.0 test so that it asserts `success`.

### V2 (specification-drift, coverage-gap): ledger id 0 is a live production value, the stub-mode sentinel, and LD3/LD6 miss it

LD3 says "A value of 0 used to be stored as NULL ...; it is now refused as `invalid`, because ledger ids start at 1." That ignores the producer:

- `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | sed -n 233,236p`: `if (this.isDisabled || !this.db) { // Return a stub entry instead of throwing; return { id: 0, ...`
- VerdictEngine.ts:313: `verdict.ledgerEntryId = entry.id;`, which runs after a stub append because it does not throw.

So whenever the ledger runs in stub mode (secret unavailable, ledger DB unavailable), every non-PASS `VerdictEngine` verdict reaches `archiveFailure` with `ledgerEntryId === 0`. Under LD3, every one of them is refused with reason `invalid`, while the Shadow Genome itself is available. That is a total loss of failure archives in that mode, and the reason misdescribes the cause (the ledger is unavailable, the reference is not malformed). The loss is loud, not silent: VerdictEngine records `SHADOW_ARCHIVE` failed with the error text, and QorLogicManager logs and returns null (Q3). It is still an undisclosed behaviour change on a production path.

LD6's caller enumeration says nothing about this producer. Its only statement about non-real references concerns test doubles ("never set `ledgerEntryId`"). No planned test covers a stub-mode ledger end to end. Mapping 0 to NULL inside ShadowGenomeManager would be the concealing fallback the owner forbade, so the fix belongs at the producer, or must be an explicit, tested refusal.

**Required:** enumerate the stub-entry producer in LD6 and decide it explicitly. One option: VerdictEngine assigns `ledgerEntryId` only for a real appended entry (for example, only when `ledgerManager.isAvailable()` or `entry.id > 0`) and records the LOG action as not logged in stub mode. That adds VerdictEngine to scope and to the E-list if it grows. The alternative is to keep the refusal deliberately, map it to reason `unavailable` rather than `invalid`, and disclose the archive loss in boundaries. Add a functionality test that drives `VerdictEngine` (or `QorLogicManager.archiveFailedVerdict`) with a stub-mode `LedgerManager` and asserts the chosen outcome: a row with NULL `ledger_ref`, or a named refusal with no row.

### V3 (specification-drift): LD4 makes concurrent first initialization an undisclosed unavailability

`migrate()` computes `getPendingMigrations()` outside the transaction, and `applyMigration` opens a deferred transaction. The shadow DB runs in WAL mode with better-sqlite3's default 5 s busy timeout. Two hosts on the same workspace file can initialize together, as with two VS Code windows. The repository already designs for this: LedgerManager sets `busy_timeout` because "A second window's IMMEDIATE append blocks". When they do, the second host fails the pending migration. The Judge reproduced both mechanisms on 9c70ad92 code:

```
stale pending after another connection migrated:
  [["1.0.0",false,"UNIQUE constraint failed: schema_version.version"],
   ["1.1.0",false,"UNIQUE constraint failed: schema_version.version"],
   ["1.2.0",false,"duplicate column name: created_by"]]
WAL read-then-write after a concurrent commit: SQLITE_BUSY_SNAPSHOT database is locked
```

For 1.3.0, `rebuildShadowGenome` reads `sqlite_sequence` first and then writes, so the second host gets `SQLITE_BUSY_SNAPSHOT` or, after A commits, a UNIQUE failure on `schema_version`. Today that is logged and the manager stays available on a correctly migrated file. Under LD4, the second window's Shadow Genome becomes `initialization-error` for the whole session, although the file is healthy. The plan's boundaries say nothing about concurrency.

**Required:** either (a) make 1.3.0 safe against a concurrent winner. For example, `up` returns without change when `schema_version` already records `1.3.0` or the table has no FK, checked inside the transaction. `assertMigrationsSucceeded` then re-reads `getPendingMigrations()` and fails only if 1.3.0 is still pending. A test uses two connections on one file. Or (b) disclose the behaviour as a limitation, with a test that pins it. Option (a) is preferred because it keeps LD4's loud failure for real migration failures.

## Rulings

- **Razor exceptions E1-E3: legitimate under native audit; owner authority not required.** `docs/ARCHITECTURE_PLAN.md:107` binds 250 lines per touched file and 40 per function, and AGENTS.md repeats it. This repo's native precedent (#736, AUDIT-PLAN-iter1 G3, closed in iter2) accepts growth of files already over the limit on main when each item is listed as a named exception with its cause and an upper bound. #736 E1 and E3 had no owner authority; only E2 rested on an owner blob. The Judge's measurements (razor736 at 9c70ad92) match the plan: ShadowGenomeManager.ts 724 lines, `initialize` 87, `archiveFailure` 91; SchemaVersionManager.ts 566, no function over 40; ShadowGenomeManager.test.ts 375, with only `suite()` wrappers over 40; SchemaVersionManager.test.ts 198, within limits. One condition: the V2 and V3 remedies must stay inside the E1 bounds (`initialize` <= 88, `archiveFailure` <= 92). Otherwise they need new named exceptions, or an extraction into the new modules, which is preferable. Any VerdictEngine change must be measured and, if that file is over the limit on main, listed as E4.
- **Q2 (watcher persona refuses writes): correctly out of scope, and it does not by itself defeat "verify actual production activation where available".** Whether system verdicts are archived is a persona policy question for the owner. With hardening on, `did:myth:system:watcher` fails `extractPersonaFromDID` (ShadowGenomeManager.ts:669-671) before any insert. Production activation proof is therefore split in three: the bundled extension host proves the migrated schema and the separate files; `bundle-probe.cjs` proves the bundled archive path; the Node-host tests prove write, close, reopen and read. That split is acceptable only if no host-reachable archive path exists. The plan asserts this without enumerating it. The Judge found `SentinelDaemon.validateClaim` / `VerdictArbiter.validateClaim` (an AGENT_CLAIM with `payload.agentDid`) as the only route by which a persona-valid DID reaches `archiveFailure`, and no non-test caller of `SentinelDaemon.validateClaim` in src. The next iteration must record that enumeration as evidence (callers and producers of AGENT_CLAIM events reachable from the activated extension). If a reachable surface exists, the activation test must archive through it.

## Test functionality

The tests are functionality tests, not presence checks: real files, real managers, sinks read back through separate connections, fault injection by Proxy. The red-first count of 12 of 13 is consistent with the 7 + 6 listed. Gaps: the rollback test (V1), the stub-ledger path (V2) and concurrent initialization (V3) as above.

## doc_tier, Definition of Done, CI Commands, FEATURE_INDEX

- doc_tier `standard` and change_class `hotfix` are appropriate. No architecture or wiki doc describes the FK; the wiki mentions only `shadow_genome.db` as a path. There is no documentation drift.
- D4 cannot be met until V1 is fixed.
- CI Commands are complete for the change. The semgrep WARN is unrelated.
- **N1 (advisory, fix with the revision):** FEATURE_INDEX FX329 (`qorelogic/ShadowGenomeManager.test.ts`, 10 cases) and FX331 (`qorelogic/SchemaVersionManager.test.ts`, 14 cases) are re-pointed by the plan to the new test files. Replacing the paths would orphan the existing mapped suites. State that the new paths are **added** alongside the existing ones.
- **N2 (advisory):** state in boundaries that legacy non-null `ledger_ref` values, if any, are carried over unvalidated.
- **N3 (advisory):** `UPDATE sqlite_sequence` relies on the row existing after RENAME. That holds empirically in both cases, but an assertion of `changes === 1` when a `seq` was read would make it fail-closed.

## Required Actions (iteration 2)

1. V1: redefine 1.3.0 `down`, correct the limitation, rewrite the rollback test and harden the FX331 rollback test.
2. V2: enumerate the id-0 stub producer, choose and scope the behaviour, and add the stub-ledger functionality test.
3. V3: make 1.3.0 tolerate a concurrent winner, re-check pending before failing (or disclose and pin), and add a two-connection test.
4. Q2 evidence: enumerate host-reachable archive callers.
5. N1-N3 as above. Keep E1-E3 within bounds or extend the list with causes.

## Process note

On owner authorization 7 (`.failsafe/governance/evidence/issue-502/shadow/OWNER-OVERRIDE-AUTHORIZATION-7.md`), this gate's ai_provenance records `human_oversight: override`. The override covers only the attribution of the gate. No human reviewed this audit, and the VETO stands.
