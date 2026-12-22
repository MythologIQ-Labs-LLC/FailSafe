# Plan: Shadow Genome persistence without a cross-database ledger foreign key (#502 unit B)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@9c70ad9281997b853aa7f2d074ee887a7f0f8b53`
**Branch**: `fix/502-shadow-genome-ledger-ref` (isolated worktree `failsafe-502-sg`; not pushed)
**originating_remediation**: FailSafe #502 unit B (owner native qualification run 46471074706, Linux x64, better-sqlite3 13.0.3, SQLite 3.53.4, Node 24.24.0: `ShadowGenomeManager.archiveFailure` always throws `SqliteError: no such table: main.soa_ledger`)
**Scope**: unit B (Shadow Genome persistence) only. Unit A (packaging and target binding, branch `fix/502-package-target-binding`) is a separate governance cycle. #502 stays open until its platform acceptance requirements are met.

**boundaries**:
- limitations: the ledger reference is checked once, at archive time, against the SOA ledger file through the already injected `LedgerManager`; the two files share no transaction, so a later ledger rotation (`startNewLedger`, which moves rows into a retired file) can leave a stored `ledger_ref` that no longer resolves in the live ledger, exactly as a reference into a retired ledger behaves today for every other consumer; a downgraded FailSafe that knows only schema 1.2.0 reports the 1.3.0 database as `unsupported-schema` (the existing #414 behaviour) and does not open it; `SchemaVersionManager.rollback('1.2.0')` restores the 1.2.0 table shape, including the foreign key, and with it the defect; the extension-host activation test runs the bundled `dist/extension/main.js` in the pinned VS Code host on this Windows host only, and other platforms are covered by the owner's native qualification workflow, not by this plan; the Sentinel file-watcher path cannot write a Shadow Genome row in production because its agent DID `did:myth:system:watcher` fails the existing persona check (Q2), so the activation test proves the migrated schema and the separate files, and the archive write is proven by the Node-host integration tests
- non_goals: changing the persona or DID policy (Q2); changing `LedgerManager`, `LedgerWriter`, the ledger schema or ledger rotation; making `QorLogicManager.archiveFailedVerdict` stop returning null after logging an error (pre-existing, Q3); fixing the 1.1.0 and 1.2.0 `down` steps that rebuild with `CREATE TABLE AS` and drop constraints (pre-existing, rollback-only, Q4); replacing placeholder checksums of 1.0.0-1.2.0; wiring `RetentionPolicy.executeRetentionMaintenance` into activation; packaging, target binding or anything in unit A
- exclusions: disabling `PRAGMA foreign_keys` anywhere (globally or per connection); creating any `soa_ledger` table, view or stub in `shadow_genome.db`; `ATTACH`ing the ledger database; swallowing, downgrading or retrying the archive error; any change under `.github/workflows/`; version bump, tag, CHANGELOG stamp, publication configuration or credential change; any new dependency

## Reproduction (independent, before planning)

Host: Windows 11, Node v24.19.0, better-sqlite3 13.0.3 (N-API prebuild `win32-x64.node`), SQLite 3.53.4. Dependencies installed with `npm ci` in this worktree; TypeScript compiled with `npx tsc -p ./`. Raw outputs are in `.failsafe/governance/evidence/issue-502/shadow/`.

- **R1 Red test, Node host, no stub.** `.failsafe/governance/evidence/issue-502/shadow/red-ShadowGenomeLedgerRef.test.ts.txt` (sha256 `bb30195f611b4db1ed02d9c3fd42d8ca2e891726b9c25c9466259969944ac7a1`; a byte copy of the uncommitted `FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts`). It opens a real `LedgerManager` and a real `ShadowGenomeManager` on one temp workspace with the production layout (`.failsafe/ledger/soa_ledger.db` and `.failsafe/ledger/shadow_genome.db`). Command (from `FailSafe/extension`): `npx mocha --ui tdd out/test/qorelogic/ShadowGenomeLedgerRef.test.js`. Result: 1 passing (both managers available, schema 1.2.0, 0 pending), 3 failing, each `SqliteError: no such table: main.soa_ledger` thrown from `Database.prepare` in `ShadowGenomeManager.archiveFailure`: without a ledger reference, with a real ledger reference, and in the write, close, reopen sequence. Output: `red-test.out.txt`.
- **R2 Bundled form.** `bundle-probe.cjs` bundles `bundle-probe-entry.ts` with the same esbuild options as `scripts/bundle.cjs` (cjs, node, node20, externals `vscode` and `better-sqlite3`) and runs it under Node with in-memory secret storage and a temp workspace. Two sessions, each: ledger available, Shadow Genome `{"available":true}`, schema `1.2.0`, 0 pending, integrity valid; archive with a real ledger reference and without one both give `SqliteError: no such table: main.soa_ledger [code SQLITE_ERROR]`. This matches the owner's report. Output: `bundle-probe.out.txt`. `npm run bundle` also emits `dist/extension/main.js` containing the `REFERENCES soa_ledger` clause once.
- **R3 Foreign-key state.** `fk-probe.cjs`: better-sqlite3 opens with `PRAGMA foreign_keys` = 1 by default; `PRAGMA foreign_key_list(shadow_genome)` lists `soa_ledger(id)` from `ledger_ref`; inserting with `ledger_ref` NULL or 1 fails with `no such table: main.soa_ledger` (SQLite resolves the parent table when it prepares the foreign-key check, whatever the value); with foreign keys off (diagnostic only, not a design option) the insert succeeds. A separate check showed `DELETE FROM shadow_genome` fails the same way, so the unwired `RetentionPolicy.pruneOldEntries` would fail too; `UPDATE` of non-key columns succeeds. Output: `fk-probe.out.txt`.
- **R4 Baseline schema.** `baseline-schema-dump.cjs` records the exact `sqlite_master` SQL, `schema_version` rows and foreign keys the baseline manager writes on a fresh install: `baseline-1.2.0-schema.txt` (sha256 `e5a076dcb21168dca779aaa9f3bdbf101c1c9eb96d913894fae8d1eed20f41aa`).
- **R5 Existing test hides it.** `FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts` creates a `soa_ledger` table inside `shadow_genome.db` after `initialize()`, so its archive tests pass while production fails.

## Open Questions

- **Q1 Merge order with other lanes** (disclosed, non-blocking): ledger numbering is branch-local from #1153. If main moves before merge, this branch merges main, re-chains its own entries after main's tail and returns through implement and substantiate with a new pre-seal head (the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`).
- **Q2 Persona policy for system verdicts** (disclosed, non-blocking, owner decision outside this unit): `VerdictEngine` gives file-watcher verdicts the DID `did:myth:system:watcher`, and `extractPersonaFromDID` accepts only `did:myth:(scrivener|sentinel|judge|overseer):<hex>`, so with security hardening on those verdicts are refused before the insert ("Persona validation failed"). Whether system verdicts should be archived is a policy question; this plan does not change it and reports it.
- **Q3 Null return after a logged error** (disclosed, non-blocking): `QorLogicManager.archiveFailedVerdict` logs and returns null when `archiveFailure` throws. It is pre-existing, its only caller-visible failure path, and unchanged here; `VerdictEngine` records a failed `SHADOW_ARCHIVE` action with the error text.
- **Q4 Older down steps** (disclosed, non-blocking): the 1.1.0 and 1.2.0 `down` steps rebuild with `CREATE TABLE AS`, which drops constraints and `AUTOINCREMENT`. They run only on an explicit rollback below 1.2.0 and are unchanged.

## Locked Decisions

- **LD1 The defect.** `shadow_genome` declares a foreign key to a table that only exists in another database file. Evidence:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n 'REFERENCES soa_ledger' -> 130:    FOREIGN KEY (ledger_ref) REFERENCES soa_ledger(id)`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n "'shadow_genome.db'" -> 127:        this.dbPath = path.join(failsafeDir, 'ledger', 'shadow_genome.db');`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'this.db = new Database(this.ledgerPath)' -> 134:            this.db = new Database(this.ledgerPath);`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'async archiveFailure' -> 226:    async archiveFailure(request: ArchiveRequest): Promise<ShadowGenomeEntry> {`
  - `git show 9c70ad92:FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts | grep -n 'Create the soa_ledger stub' -> 53:  // Create the soa_ledger stub the FK in shadow_genome references; without it`

  The stub's `CREATE TABLE IF NOT EXISTS soa_ledger` statement follows at line 57.

  The owner's report cites LedgerManager "~126": line 126 is `this.ledgerPath = this.configProvider.getLedgerPath();` and the open is line 134. No other table in `src` declares a foreign key (`grep -rn REFERENCES` over `FailSafe/extension/src` finds only line 130).
- **LD2 Migration 1.3.0 rebuilds the table without the foreign key.** NEW `FailSafe/extension/src/qorelogic/shadow/ShadowGenomeMigration130.ts` exports:
  - `SHADOW_GENOME_COLUMNS_DDL` (string): the 20 column definitions of the 1.2.0 table in their baseline order (`id` ... `resolved_by`, then `did_hash`, `signature`, `signature_timestamp`, `created_by`, `updated_by`), with the same types, `NOT NULL`, `DEFAULT (datetime('now'))`, `DEFAULT 'UNRESOLVED'`, both `CHECK` lists and `INTEGER PRIMARY KEY AUTOINCREMENT`, copied from `baseline-1.2.0-schema.txt`.
  - `SHADOW_GENOME_V1_3_DDL` = `CREATE TABLE shadow_genome_rebuild (` + columns + `)`, no foreign key.
  - `SHADOW_GENOME_V1_2_SHAPE_DDL` = the same with `, FOREIGN KEY (ledger_ref) REFERENCES soa_ledger(id)` (used only by `down`).
  - `rebuildShadowGenome(db: Database.Database, createSql: string): void`, the SQLite "other kinds of table schema changes" procedure inside the caller's transaction, with foreign keys left on: read `seq` from `sqlite_sequence` for `shadow_genome`; run `createSql`; `INSERT INTO shadow_genome_rebuild (<20 columns>) SELECT <20 columns> FROM shadow_genome`; `DROP TABLE shadow_genome`; `ALTER TABLE shadow_genome_rebuild RENAME TO shadow_genome`; recreate `idx_shadow_agent`, `idx_shadow_failure_mode`, `idx_shadow_status`, `idx_shadow_created` and `idx_shadow_did_hash` on their baseline columns; when a `seq` was read, `UPDATE sqlite_sequence SET seq = ? WHERE name = 'shadow_genome'` so pruned top identifiers are never reused; then `PRAGMA integrity_check` must return `ok`, else throw. The column list is one constant shared by the create, insert and select.
  - `MIGRATION_1_3_0: Migration` with `version: '1.3.0'`, `description: 'Remove cross-database soa_ledger foreign key from shadow_genome (#502)'`, `up: (db) => rebuildShadowGenome(db, SHADOW_GENOME_V1_3_DDL)`, `down: (db) => rebuildShadowGenome(db, SHADOW_GENOME_V1_2_SHAPE_DDL)`, `checksum` a 12-hex literal equal to `computeChecksum(SHADOW_GENOME_V1_3_DDL)`, pinned by a test (a literal, so an accidental DDL edit fails a test rather than every installed database's integrity check).

  The migration imports only the `Migration` and `MigrationResult` types from `SchemaVersionManager.ts` (`import type`, erased at runtime, so no module cycle). `SchemaVersionManager.ts` imports `MIGRATION_1_3_0` and appends it after the 1.2.0 element:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n "version: '1.2.0'" -> 209:        version: '1.2.0',`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n '^];' -> 239:];`

  `applyMigration` already wraps `up` and the `schema_version` insert in one `db.transaction`, so a failure anywhere leaves the 1.2.0 table, rows, indexes, sequence and `schema_version` untouched:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n 'const transaction = this.db.transaction' -> 338:            const transaction = this.db.transaction(() => {`

  `SHADOW_GENOME_V1_DDL` is unchanged, so fresh installs and existing 1.2.0 databases take one path: base DDL, 1.1.0, 1.2.0, then 1.3.0. A scratch prototype of this procedure on a 1.2.0 table with foreign keys on (rows 1-4, row 5 pruned, `seq` 5) showed: no foreign key after, rows and audit columns identical, the five indexes present, `seq` 5 kept and the next id 6, `integrity_check` ok, `CHECK` still enforced, and an error thrown after the copy left the foreign key, the four rows and no rebuild table behind.
- **LD3 Ledger reference validated at archive time, explicitly.** NEW `FailSafe/extension/src/qorelogic/shadow/ledgerReference.ts` exports:
  - `type LedgerReferenceSource = Pick<LedgerManager, 'isAvailable' | 'getEntryById'>` (`import type`).
  - `class ShadowGenomeLedgerReferenceError extends Error` with `readonly ledgerRef: unknown` and `readonly reason: 'invalid' | 'unavailable' | 'unknown'`, `name = 'ShadowGenomeLedgerReferenceError'`.
  - `async function assertLedgerReference(source: LedgerReferenceSource, ledgerRef: number | undefined | null): Promise<void>`: `undefined` and `null` return (no reference, as the nullable column allowed); a value that is not a positive safe integer throws `invalid`; `!source.isAvailable()` throws `unavailable` ("ledger reference #N cannot be verified: the SOA ledger is unavailable"); `await source.getEntryById(n)` returning null throws `unknown` ("ledger reference #N does not exist in the SOA ledger"). Errors from `getEntryById` propagate unchanged.

  `ShadowGenomeManager.archiveFailure` calls `await assertLedgerReference(this.ledgerManager, verdict.ledgerEntryId);` after the persona check and before any derivation or insert, so a refused reference writes nothing. The constructor already receives the activated `LedgerManager`, which was unused until now:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'private ledgerManager: LedgerManager' -> 97:    private ledgerManager: LedgerManager;`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'async getEntryById' -> 318:    async getEntryById(entryId: number): Promise<LedgerEntry | null> {`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'isAvailable(): boolean' -> 514:    isAvailable(): boolean {`

  This keeps what the foreign key was meant to give (a stored reference names a real ledger entry when written) and drops what it never gave across files (parent-side delete protection). A value of 0 used to be stored as NULL through `verdict.ledgerEntryId || null`; it is now refused as `invalid`, because ledger ids start at 1.
- **LD4 A failed migration is not concealed.** Today `initialize()` logs a failed migration and still reports `{ available: true }`:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'const migrationResults = this.schemaVersionManager.migrate()' -> 154:            const migrationResults = this.schemaVersionManager.migrate();`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'this.availability = { available: true }' -> 172:            this.availability = { available: true };`

  `ShadowGenomeMigration130.ts` also exports `assertMigrationsSucceeded(results: MigrationResult[]): void`, which throws `Error('Shadow Genome migration <version> failed: <error>')` for the first unsuccessful result. `initialize()` calls it immediately after the existing logging block, inside the existing `try`, so the existing `catch` closes the database and records `{ available: false, reason: 'initialization-error', message }`. The database file is left as the transaction left it (1.2.0, intact).
- **LD5 Remove the substitute table from the test.** Delete the comment and the `CREATE TABLE IF NOT EXISTS soa_ledger` block (baseline lines 53-66) from `newManager` in `ShadowGenomeManager.test.ts`. Its archive tests then run against the real migrated schema. `SchemaVersionManager.test.ts` line 139 asserts `latestVersion` `'1.2.0'`; it becomes `MIGRATIONS[MIGRATIONS.length - 1].version` and a separate assertion that it equals `'1.3.0'`:
  - `git show 9c70ad92:FailSafe/extension/src/test/qorelogic/SchemaVersionManager.test.ts | grep -n "latestVersion, '1.2.0'" -> 139:        assert.equal((err as UnsupportedShadowGenomeSchemaError).latestVersion, '1.2.0');`
- **LD6 Callers and readers (enumerated; none changes).** `archiveFailure` callers: `VerdictEngine` (catches, records `SHADOW_ARCHIVE` failed with the error text) and `QorLogicManager.archiveFailedVerdict` (Q3). `ledger_ref` readers: `mapRowToEntry` only (`ledgerRef: row.ledger_ref || undefined`); no UI or route reads `ledgerRef`. Activation order already opens the ledger first:
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/engines/VerdictEngine.ts | grep -n 'verdict.ledgerEntryId = entry.id' -> 313:            verdict.ledgerEntryId = entry.id;`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/engines/VerdictEngine.ts | grep -n 'const entry = await this.shadowGenomeManager.archiveFailure' -> 347:                const entry = await this.shadowGenomeManager.archiveFailure({`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/QorLogicManager.ts | grep -n 'const entry = await this.shadowGenomeManager.archiveFailure' -> 192:            const entry = await this.shadowGenomeManager.archiveFailure({`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'ledgerRef: row.ledger_ref || undefined' -> 705:            ledgerRef: row.ledger_ref || undefined,`
  - `git show 9c70ad92:FailSafe/extension/src/extension/bootstrapQorLogic.ts | grep -n 'await ledgerManager.initialize()' -> 58:  await ledgerManager.initialize();`
  - `git show 9c70ad92:FailSafe/extension/src/extension/bootstrapQorLogic.ts | grep -n 'await shadowGenomeManager.initialize()' -> 83:  await shadowGenomeManager.initialize();`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/RetentionPolicy.ts | grep -n 'DELETE FROM shadow_genome' -> 61:        DELETE FROM shadow_genome `

  `RetentionPolicy` deletes (unwired in activation) start working after 1.3.0; its test builds its own table and is unchanged. Test doubles that pass `{} as LedgerManager` never set `ledgerEntryId`, so `assertLedgerReference` returns before touching them.
- **LD7 Section 4.** Scope: every file this plan adds or modifies under `FailSafe/extension/src/`. Measured with `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension <files>` (tracked on main; Mocha `suite(...)` wrappers are reported and excluded; `test(...)` bodies and helpers count) and `wc -l`. Every NEW file is at most 250 lines, every function or test body at most 40 lines, nesting at most 3, no nested ternary. Named exceptions (over-limit on main, `wc -l` / razor counts at 9c70ad92):
  - **E1** `qorelogic/shadow/ShadowGenomeManager.ts`: file 724 grows to at most 728 (two imports, two call lines); `initialize` 87 to at most 88; `archiveFailure` 91 to at most 92. Other functions unchanged.
  - **E2** `qorelogic/shadow/SchemaVersionManager.ts`: file 566 grows to at most 568 (one import, one array element). No function changes.
  - **E3** `test/qorelogic/ShadowGenomeManager.test.ts`: file 375 shrinks by the removed stub (at most 362). No test body grows.

## Phase 1: Red tests first

### Affected Files

- `FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts` - NEW; the R1 file byte-identical to the evidence copy, plus the reference-validation tests below
- `FailSafe/extension/src/test/qorelogic/ShadowGenomeMigration130.test.ts` - NEW; migration tests below

### Changes

One commit with the two test files and no source change, run red against the baseline source.

### Unit Tests

`ShadowGenomeLedgerRef.test.ts` (real `LedgerManager` and `ShadowGenomeManager` on one temp workspace, production file layout, security hardening off as in the existing suite):

- `both managers are available and use separate database files`: passes on baseline (guard).
- `archiveFailure without a ledger reference persists a row`: red on baseline (`no such table: main.soa_ledger`).
- `archiveFailure with a real ledger reference persists the reference`: red on baseline.
- `write, close, reopen, write again and read both rows from the file`: second session reads both rows through a separate read-only connection, ids and `ledger_ref` exact. Red on baseline.
- `an unknown ledger reference is refused and nothing is written`: ref = last ledger id + 1000; rejects with `ShadowGenomeLedgerReferenceError`, `reason` `unknown`; row count unchanged. Red on baseline (SqliteError, wrong type).
- `a reference cannot be verified while the ledger is unavailable`: the ledger is closed before archiving; `reason` `unavailable`, nothing written. Red on baseline.
- `invalid references are refused`: 0, -1, 1.5 and `Number.MAX_SAFE_INTEGER + 2`; each `reason` `invalid`, nothing written. Red on baseline.

`ShadowGenomeMigration130.test.ts` (file databases in a temp dir; the 1.2.0 fixture is built by `SCHEMA_VERSION_DDL`, `SHADOW_GENOME_V1_DDL` and the 1.0.0-1.2.0 `up` steps with their `schema_version` rows, and the test first asserts its `sqlite_master` SQL equals the baseline text in R4, so the fixture is what main writes):

- `an existing 1.2.0 database migrates to 1.3.0 keeping rows, ids, audit fields, indexes and sequence`: five rows with every column set (including `created_by`, `updated_by`, `resolved_*`, `did_hash`, `signature*`), the top row deleted; after `ShadowGenomeManager.initialize()`, `SELECT *` deep-equals the before image, index names and columns equal, `sqlite_sequence.seq` equal, `foreign_key_list` empty, schema 1.3.0, and the next archive gets id `seq + 1`. Red on baseline (no 1.3.0).
- `a fresh install reaches 1.3.0 with no foreign key and foreign keys still enforced`: `PRAGMA foreign_keys` reads 1 on the manager's connection. Red on baseline.
- `a failure mid-migration leaves the 1.2.0 database intact`: a `SchemaVersionManager` on a `Proxy` of the connection whose `exec` throws on `DROP TABLE shadow_genome` (after the create and copy); `migrate()` returns `success: false` for 1.3.0, and the file still has the foreign key, the same rows, sequence and indexes, no `shadow_genome_rebuild`, and `schema_version` tip 1.2.0. Red on baseline (no 1.3.0 result).
- `a failed migration makes the manager unavailable instead of claiming success`: the 1.2.0 fixture file also holds a table named `shadow_genome_rebuild`, so the create fails; `getAvailability()` is `initialization-error` with a message naming `1.3.0`, and reopening the file shows 1.2.0 intact. Red on baseline.
- `repeated initialization is idempotent`: three `initialize()` cycles on one file; one `schema_version` row per version, rows and ids unchanged, 0 pending. Red on baseline.
- `rollback to 1.2.0 restores the 1.2.0 table shape and keeps rows`: after `rollback('1.2.0')`, `PRAGMA table_xinfo(shadow_genome)` (name, type, notnull, default, pk), `foreign_key_list` and the index list with columns equal those of the R4 fixture (structure, not SQL text, because `RENAME` rewrites the stored statement), rows and `seq` unchanged, `schema_version` tip 1.2.0. Red on baseline (no 1.3.0 to roll back; the test first asserts a 1.3.0 tip).
Import rule for Phase 1: both files import only modules that exist at baseline (`ShadowGenomeManager`, `SchemaVersionManager`, `LedgerManager`, `ledgerTestKit`). They identify the new error by `name === 'ShadowGenomeLedgerReferenceError'` and `reason`, and the new migration by `MIGRATIONS.find((m) => m.version === '1.3.0')`, so `npx tsc -p ./` compiles cleanly at the Phase 1 commit and every red test fails on behaviour, not on a missing module.

Red on baseline, each on behaviour: 12 of the 13 Phase 1 tests, all except `both managers are available and use separate database files` (a guard that passes on baseline). The red run is recorded in the evidence directory.

## Phase 2: Correction

### Affected Files

- `FailSafe/extension/src/qorelogic/shadow/ShadowGenomeMigration130.ts` - NEW (LD2, LD4)
- `FailSafe/extension/src/qorelogic/shadow/ledgerReference.ts` - NEW (LD3)
- `FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts` - import and register `MIGRATION_1_3_0` (LD2)
- `FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts` - two imports; `assertMigrationsSucceeded(migrationResults)` in `initialize` (LD4); `await assertLedgerReference(this.ledgerManager, verdict.ledgerEntryId)` in `archiveFailure` (LD3)
- `FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts` - remove the `soa_ledger` stub (LD5)
- `FailSafe/extension/src/test/qorelogic/SchemaVersionManager.test.ts` - latest version from `MIGRATIONS`, equal to `'1.3.0'` (LD5)

### Changes

As LD2-LD5. No other behaviour changes. Section 4 per LD7.

### Unit Tests

- `ShadowGenomeMigration130.test.ts` gains, with the source, `the 1.3.0 checksum pins its DDL`: `MIGRATION_1_3_0.checksum === computeChecksum(SHADOW_GENOME_V1_3_DDL)` (a guard; it imports the new module, so it is not part of the red run).
- All Phase 1 tests pass. The existing `ShadowGenomeManager.test.ts`, `SchemaVersionManager.test.ts` and `ShadowRetentionPolicy.test.ts` suites pass without the stub. `Engines.test.ts` and `QorLogicManager.test.ts` pass unchanged.

## Phase 3: Production activation and records

### Affected Files

- `FailSafe/extension/src/test/extension-arch/shadow-genome-activation.extensionHost.test.ts` - NEW; runs in the `architecture-index` vscode-test configuration (temp git workspace, bundled `dist/extension/main.js`)
- `docs/FEATURE_INDEX.md` - FX329, FX331 and FX405 rows: test paths and descriptors updated
- `.failsafe/governance/evidence/issue-502/shadow/` - red run, implementation, Razor and activation records
- `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed line), `docs/SYSTEM_STATE.md` as the native lifecycle requires

### Changes

The activation test activates `MythologIQ.mythologiq-failsafe`, waits (bounded, 60 s) until `<workspace>/.failsafe/ledger/shadow_genome.db` exists and its `schema_version` tip is `1.3.0`, then, through a read-only connection, asserts `foreign_key_list(shadow_genome)` is empty, `sqlite_master` has no `soa_ledger` object in that file, and `soa_ledger.db` is a different existing file holding `soa_ledger`. It does not archive through the watcher (Q2).

### Unit Tests

- `shadow-genome-activation.extensionHost.test.ts` - the activated, bundled extension migrates the real workspace database to 1.3.0 with no cross-database foreign key. Red on baseline (tip 1.2.0, foreign key present).

## Definition of Done

### Deliverable: Shadow Genome persistence

- **D1**: On a fresh install and on an existing 1.2.0 database, `archiveFailure` persists a row with or without a ledger reference, across close and reopen, with foreign-key enforcement on, no `soa_ledger` object in `shadow_genome.db`, and existing rows, ids, audit fields, indexes and sequence preserved; an unknown, unverifiable or invalid reference is refused with `ShadowGenomeLedgerReferenceError` and writes nothing; a failed migration leaves the 1.2.0 database intact and the manager reports `initialization-error`.
- **D2**: `ShadowGenomeMigration130.ts` (`SHADOW_GENOME_COLUMNS_DDL`, `SHADOW_GENOME_V1_3_DDL`, `SHADOW_GENOME_V1_2_SHAPE_DDL`, `rebuildShadowGenome`, `MIGRATION_1_3_0`, `assertMigrationsSucceeded`) and `ledgerReference.ts` (`LedgerReferenceSource`, `ShadowGenomeLedgerReferenceError`, `assertLedgerReference`) under `FailSafe/extension/src/qorelogic/shadow/`; `MIGRATIONS` ends with 1.3.0; Section 4 per LD7 with E1-E3 within bounds; no `PRAGMA foreign_keys` write, `ATTACH` or `soa_ledger` creation anywhere in `src/qorelogic/shadow/` or the changed tests.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch (branch-local from #1153), each chained from the previous tail; Governance Index Last Reviewed refreshed at each governance write; FEATURE_INDEX FX329, FX331, FX405 updated; no workflow, version, tag, publication or credential change.
- **D4**: The Phase 1 tests fail on the baseline source as marked and pass after Phase 2; the focused Node-host run of `ShadowGenomeLedgerRef`, `ShadowGenomeMigration130`, `ShadowGenomeManager`, `SchemaVersionManager` and `ShadowRetentionPolicy` passes with 0 failures; `bundle-probe.cjs` at the implementation head prints `ok` for all four archive attempts across two sessions; `npm test` passes both vscode-test configurations on this host, including the activation test; `npm run lint`, `npm run test:node` and `npm run test:runner-coverage` pass or any failure is shown to be host-environmental and identical at the baseline.

## Feature Inventory Touches

- FX329 (MODIFIED): `FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts` - archiveFailure persists with and without a real ledger reference and across close and reopen, with no soa_ledger stub
- FX405 (MODIFIED): `FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts` - archiveFailure persists a row and assigns an id against the real migrated schema (stub removed)
- FX331 (MODIFIED): `FailSafe/extension/src/test/qorelogic/ShadowGenomeMigration130.test.ts` - migration 1.3.0 removes the cross-database foreign key, preserves data, rolls back on failure and is idempotent

## CI Commands

- `npm --prefix FailSafe/extension ci` - install pinned dependencies in the worktree
- `cd FailSafe/extension && npx tsc -p ./` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd out/test/qorelogic/ShadowGenomeLedgerRef.test.js out/test/qorelogic/ShadowGenomeMigration130.test.js out/test/qorelogic/ShadowGenomeManager.test.js out/test/qorelogic/SchemaVersionManager.test.js out/test/qorelogic/ShadowRetentionPolicy.test.js` - focused Node-host regression
- `cd FailSafe/extension && npm run bundle && node ../../.failsafe/governance/evidence/issue-502/shadow/bundle-probe.cjs` - bundled-form archive across two sessions
- `npm --prefix FailSafe/extension test` - full vscode-test run, both configurations, including the extension-host activation test
- `npm --prefix FailSafe/extension run lint` - ESLint over src
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
- `npm --prefix FailSafe/extension run test:runner-coverage` - every test file is claimed by a runner
- `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension <changed src files>` - Section 4 measurement (LD7)
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
