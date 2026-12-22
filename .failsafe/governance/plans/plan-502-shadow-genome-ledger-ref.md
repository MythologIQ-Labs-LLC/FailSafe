# Plan: Shadow Genome persistence without a cross-database ledger foreign key (#502 unit B)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L2
**Baseline**: protected `main@9c70ad9281997b853aa7f2d074ee887a7f0f8b53`. Main has since moved to `0b33a832` (#749: glob 14.0.2 -> 14.0.6 in `FailSafe/extension/package.json` and `package-lock.json` only; no ledger, governance or `src/` change). No file this plan cites or touches differs, so every citation below holds at both commits. The branch takes main at implement time and runs `npm ci` again then.
**Branch**: `fix/502-shadow-genome-ledger-ref` (isolated worktree `failsafe-502-sg`; not pushed)
**originating_remediation**: FailSafe #502 unit B (owner native qualification run 46471074706, Linux x64, better-sqlite3 13.0.3, SQLite 3.53.4, Node 24.24.0: `ShadowGenomeManager.archiveFailure` always throws `SqliteError: no such table: main.soa_ledger`)
**Scope**: unit B (Shadow Genome persistence) only. Unit A (packaging and target binding, branch `fix/502-package-target-binding`) is a separate governance cycle. #502 stays open until its platform acceptance requirements are met.

**boundaries**:
- limitations: the ledger reference is checked once, at archive time, against the SOA ledger file through the already injected `LedgerManager`; the two files share no transaction, so a later ledger rotation (`startNewLedger`, which moves rows into a retired file) can leave a stored `ledger_ref` that no longer resolves in the live ledger, exactly as a reference into a retired ledger behaves today for every other consumer; legacy non-null `ledger_ref` values already in a 1.2.0 table are copied by the 1.3.0 rebuild without validation (in practice none exist, because every production insert has failed since 1.0.0 with foreign keys on); a downgraded FailSafe that knows only schema 1.2.0 reports the 1.3.0 database as `unsupported-schema` (the existing #414 behaviour) and does not open it; `SchemaVersionManager.rollback('1.2.0')` restores the 1.2.0 columns, `CHECK` constraints, defaults, indexes, rows and sequence, and the restored table differs from a 1.2.0 install only by the missing `soa_ledger` foreign key, so a 1.2.0 runtime opens it (0 pending, integrity valid) and can insert, and the defect does not return; while the ledger runs in stub mode, Sentinel failure archives are written without a ledger reference (there is no ledger entry to reference), and an ESCALATE verdict's `sourceLedgerEntryId` is undefined rather than 0; two hosts creating a brand-new `shadow_genome.db` at the same moment can still get `SQLITE_BUSY` at `PRAGMA journal_mode = WAL`, before any migration, which the existing initialization catch reports as `initialization-error` for that session, unchanged from baseline (an existing file is already in WAL mode and is not affected); the extension-host activation test runs the bundled `dist/extension/main.js` in the pinned VS Code host on this Windows host only, and other platforms are covered by the owner's native qualification workflow; no archive path reachable from the activated extension, including the manual-audit routes, carries a persona-valid DID (LD8), so the activation test proves the migrated schema and the separate files, `bundle-probe.cjs` proves the bundled archive path, and the Node-host tests prove write, close, reopen and read
- non_goals: changing the persona or DID policy (Q2); changing `LedgerManager`, `LedgerWriter`, the ledger schema or ledger rotation; making `QorLogicManager.archiveFailedVerdict` stop returning null after logging an error (pre-existing, Q3); fixing the 1.1.0 and 1.2.0 `down` steps that rebuild with `CREATE TABLE AS` and drop constraints (pre-existing, rollback-only, Q4); the `VerdictEngine` LOG action text "Logged to ledger entry #0" in stub mode (pre-existing, Q5); the brand-new-file `journal_mode` race (pre-existing, outside the migration); replacing placeholder checksums of 1.0.0-1.2.0; wiring `RetentionPolicy.executeRetentionMaintenance` into activation; packaging, target binding or anything in unit A
- exclusions: disabling `PRAGMA foreign_keys` anywhere (globally or per connection); creating any `soa_ledger` table, view or stub in `shadow_genome.db`; `ATTACH`ing the ledger database; mapping a ledger id of 0 to NULL inside `ShadowGenomeManager`; swallowing, downgrading or retrying the archive error; any change under `.github/workflows/`; version bump, tag, CHANGELOG stamp, publication configuration or credential change; any new dependency

## Iteration history

Iteration 1 (sha256 `1f0c8e77a5b50df5006cd083561bc538af0d5d324cd7532d4c48ac73084a93cc`, preserved at `.failsafe/governance/evidence/issue-502/shadow/plan-iter1.md`) received an independent VETO L2, ledger Entry #1154 (this branch), report `.failsafe/governance/evidence/issue-502/shadow/AUDIT-PLAN-iter1.md`. The auditor confirmed the diagnosis and the forward migration. This iteration answers the grounds and adds nothing else:

- **V1** (1.3.0 `down` cannot run): `down` now rebuilds to the 1.2.0 columns without the foreign key (LD2). The limitation is corrected, the rollback test asserts the real outcome, and the existing FX331 0.0.0 rollback test asserts `success`, the four results and the remaining tables (LD5). No other `down` path fails the same way: baseline 1.0.0-1.2.0 downs succeed with foreign keys on (probe P3), and the full chain from 1.3.0 succeeds (P3b).
- **V2** (stub-mode ledger id 0): `VerdictEngine` assigns `ledgerEntryId` only for a real entry (`entry.id > 0`) (LD6). VerdictEngine is now an affected file and a listed producer, and a functionality test drives a real VerdictEngine with a real stub-mode LedgerManager.
- **V3** (concurrent first initialization): `applyMigration` runs an IMMEDIATE transaction and re-checks inside it whether the version is already recorded (LD4). A two-connection test pins it. Real failures still make the manager unavailable.
- **Q2**: LD8 enumerates every archive path reachable from the activated extension, with evidence.
- **N1** FEATURE_INDEX adds the new test paths alongside the existing ones. **N2** boundaries state that legacy `ledger_ref` values are copied unvalidated. **N3** the `sqlite_sequence` UPDATE must report `changes === 1`.
- **Section 4 (coordinator direction after the sibling unit's ruling)**: zero net growth for every touched file or function already over the limit. LD7 gives before and after counts. The named exceptions E1-E3 of iteration 1 are withdrawn; none is needed.

Iteration 2 (sha256 `387ae223e247fc49da110f81bee24ec4291f8f9b7213d7b9127d33106aafa85e`, preserved at `.failsafe/governance/evidence/issue-502/shadow/plan-iter2.md`) received an independent VETO L2, ledger Entry #1156 (this branch), report `.failsafe/governance/evidence/issue-502/shadow/AUDIT-PLAN-iter2.md`. The auditor closed every #1154 ground. This iteration answers its one ground and its advisory, and changes no design, test, Razor bound or Definition of Done:

- **G1** (LD8 enumeration incomplete): LD8 now enumerates the manual-audit route, `SentinelDaemon.auditFile`, which calls `processSingleEvent` directly with `source: 'manual'`, `type: 'MANUAL_AUDIT'` and `payload: { path }`, and every non-test caller of it, each with a citation. Every one of those events carries `did:myth:system:watcher`, which the persona check refuses before any insert (verified by probe P8). The repository-wide grep now also covers `processSingleEvent(`, `auditFile(`, `archiveFailure(`, `generateVerdict(` and the webview `auditFile` messages; it found no further archive path. Q2 names the manual-audit routes beside the file watcher.
- **A1**: Feature Inventory Touches adds `shadow-genome-activation.extensionHost.test.ts` beside FX331.
- **Follow-up (disclosed, not new scope)**: the Judge recommends an owned issue for the pre-existing `SQLITE_BUSY` on simultaneous brand-new file creation (Q6). The issue is not created here.

## Reproduction (independent, before planning)

Host: Windows 11, Node v24.19.0, better-sqlite3 13.0.3 (N-API prebuild `win32-x64.node`), SQLite 3.53.4. Dependencies installed with `npm ci` in this worktree; TypeScript compiled with `npx tsc -p ./`. Raw outputs are in `.failsafe/governance/evidence/issue-502/shadow/`.

- **R1 Red test, Node host, no stub.** `.failsafe/governance/evidence/issue-502/shadow/red-ShadowGenomeLedgerRef.test.ts.txt` (sha256 `bb30195f611b4db1ed02d9c3fd42d8ca2e891726b9c25c9466259969944ac7a1`; a byte copy of the uncommitted `FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts`). It opens a real `LedgerManager` and a real `ShadowGenomeManager` on one temp workspace with the production layout. Command (from `FailSafe/extension`): `npx mocha --ui tdd out/test/qorelogic/ShadowGenomeLedgerRef.test.js`. Result: 1 passing (both managers available, schema 1.2.0, 0 pending), 3 failing, each `SqliteError: no such table: main.soa_ledger` from `Database.prepare` in `ShadowGenomeManager.archiveFailure`: without a reference, with a real reference, and write, close, reopen. Output: `red-test.out.txt`. The independent auditor reproduced it (#1154).
- **R2 Bundled form.** `bundle-probe.cjs` (same esbuild options as `scripts/bundle.cjs`): two sessions, each with ledger available, Shadow Genome available, schema 1.2.0; all four archive attempts give `SqliteError: no such table: main.soa_ledger [code SQLITE_ERROR]`. Output: `bundle-probe.out.txt`.
- **R3 Foreign-key state.** `fk-probe.cjs`: `PRAGMA foreign_keys` = 1 by default; inserts with `ledger_ref` NULL or 1 fail with `no such table: main.soa_ledger`; `DELETE FROM shadow_genome` fails the same way. Output: `fk-probe.out.txt`.
- **R4 Baseline schema.** `baseline-1.2.0-schema.txt` (sha256 `e5a076dcb21168dca779aaa9f3bdbf101c1c9eb96d913894fae8d1eed20f41aa`).
- **R5 Existing test hides it.** `ShadowGenomeManager.test.ts` creates a `soa_ledger` table inside `shadow_genome.db`.
- **R6 Iteration 2 design probe.** `iter2/design-probe.cjs` runs against the compiled baseline and carries its own copy of the planned rebuild and of the planned `applyMigration`; no source change. Output `iter2/design-probe.out.txt`:
  - P1: 1.3.0 up then down, foreign keys on, rows present: down `ok`; `PRAGMA foreign_keys` still 1; tip 1.2.0, no foreign key, rows equal, `seq` 5; `table_xinfo` equal to a 1.2.0 fixture; the baseline 1.2.0 runtime on the rolled-back file gives 0 pending, integrity valid, and inserts id 6.
  - P2: the iteration-1 down (foreign key restored) fails `no such table: main.soa_ledger`, even after `PRAGMA foreign_keys = OFF` inside the transaction.
  - P3: baseline `rollback('0.0.0')` with a row, foreign keys on: 1.2.0, 1.1.0, 1.0.0 all `success`; tables left `schema_version`, `sqlite_sequence`. P3b: the chain 1.3.0, 1.2.0, 1.1.0, 1.0.0 all succeed.
  - P4: connection B computes pending, A migrates all four, B applies its stale list with IMMEDIATE plus re-check: four `success`, one `schema_version` row each, no foreign key. (Baseline gives UNIQUE and duplicate-column failures for the same sequence, #1154.)
  - P5: two processes create and migrate one brand-new file at the same moment, 15 rounds: 8 clean; in 7 one process stops with `SQLITE_BUSY` at `PRAGMA journal_mode = WAL` before any migration (pre-existing line 136, disclosed); the file always ends at 1.3.0 with no foreign key.
  - P7: two processes upgrade one existing 1.2.0 WAL file at the same moment, 15 rounds: 15 of 15 both succeed, one row per version, no foreign key.
  - P6: a real `LedgerManager` in stub mode (secret read fails): `isAvailable()` false, the real `VerdictEngine` passes `ledgerEntryId` 0 to `archiveFailure`, LOG action "Logged to ledger entry #0".
- **R7 Iteration 3 manual-audit probe.** `iter3/manual-audit-did-probe.cjs` (output `iter3/manual-audit-did-probe.out.txt`), compiled baseline, no source change. P8: the event `auditFile` builds (`source: 'manual'`, `type: 'MANUAL_AUDIT'`, `payload: { path }`) through the real `VerdictEngine` and the real `ShadowGenomeManager` with its production default `enableSecurityHardening` true: verdict ESCALATE with `agentDid` `did:myth:system:watcher`; `SHADOW_ARCHIVE` failed "Persona validation failed: Invalid DID format: did:myth:system:watcher"; 0 rows.

## Open Questions

- **Q1 Merge order with other lanes** (disclosed, non-blocking): ledger numbering is branch-local from #1153. If main moves before merge, this branch merges main, re-chains its own entries after main's tail and returns through implement and substantiate with a new pre-seal head (the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`). Main's move to `0b33a832` added no ledger entry.
- **Q2 Persona policy for system verdicts** (disclosed, non-blocking, owner decision outside this unit): file-watcher verdicts and manual-audit verdicts (the Audit Current File command, the Dashboard, Sentinel and Planning Hub webview buttons, the Living Graph action, the chat participant, the Genesis intent router, the checkpoint reconciler and the MCP audit tool, all through `SentinelDaemon.auditFile`) carry `did:myth:system:watcher`, which `extractPersonaFromDID` refuses with security hardening on (always on in production), so those verdicts never reach the insert. LD8 shows no reachable path carries a persona-valid DID. If the owner later decides to archive system verdicts, these manual-audit routes become the live archive paths. Whether system verdicts should be archived is a policy question; this plan reports it and does not change it.
- **Q3 Null return after a logged error** (disclosed, non-blocking): `QorLogicManager.archiveFailedVerdict` logs and returns null when `archiveFailure` throws. Pre-existing and unchanged; it has no non-test caller (LD8).
- **Q4 Older down steps** (disclosed, non-blocking): the 1.1.0 and 1.2.0 `down` steps rebuild with `CREATE TABLE AS`, which drops constraints and `AUTOINCREMENT`. They succeed with foreign keys on (P3) and are unchanged.
- **Q5 LOG action text in stub mode** (disclosed, non-blocking): `VerdictEngine` records LOG `completed` "Logged to ledger entry #0" when the ledger is in stub mode. Pre-existing and unchanged; the stub mode itself is reported by `LedgerManager`.
- **Q6 Follow-up for the brand-new-file race** (disclosed, non-blocking, not new scope): the independent Judge (#1156) recommends an owned issue for the pre-existing `SQLITE_BUSY` at `PRAGMA journal_mode = WAL` when two hosts create a brand-new `shadow_genome.db` at the same moment (P5). The issue is not created by this plan; filing it is the owner's decision.

## Locked Decisions

- **LD1 The defect.** `shadow_genome` declares a foreign key to a table that only exists in another database file. Evidence:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n 'REFERENCES soa_ledger' -> 130:    FOREIGN KEY (ledger_ref) REFERENCES soa_ledger(id)`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n "'shadow_genome.db'" -> 127:        this.dbPath = path.join(failsafeDir, 'ledger', 'shadow_genome.db');`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'this.db = new Database(this.ledgerPath)' -> 134:            this.db = new Database(this.ledgerPath);`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'async archiveFailure' -> 226:    async archiveFailure(request: ArchiveRequest): Promise<ShadowGenomeEntry> {`
  - `git show 9c70ad92:FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts | grep -n 'Create the soa_ledger stub' -> 53:  // Create the soa_ledger stub the FK in shadow_genome references; without it`

  The stub's `CREATE TABLE IF NOT EXISTS soa_ledger` statement follows at line 57. No other table in `src` declares a foreign key.
- **LD2 Migration 1.3.0 rebuilds the table without the foreign key; `down` rebuilds the same way.** NEW `FailSafe/extension/src/qorelogic/shadow/ShadowGenomeMigration130.ts` exports:
  - `SHADOW_GENOME_V1_3_DDL` (string): `CREATE TABLE shadow_genome_rebuild (` + the 20 column definitions of the 1.2.0 table in baseline order (`id` ... `resolved_by`, then `did_hash`, `signature`, `signature_timestamp`, `created_by`, `updated_by`), with the same types, `NOT NULL`, defaults, both `CHECK` lists and `INTEGER PRIMARY KEY AUTOINCREMENT`, copied from `baseline-1.2.0-schema.txt`, and no foreign key.
  - `rebuildShadowGenome(db: Database.Database): void`, inside the caller's transaction, with foreign keys left on: read `seq` from `sqlite_sequence` for `shadow_genome`; run `SHADOW_GENOME_V1_3_DDL`; `INSERT INTO shadow_genome_rebuild (<20 columns>) SELECT <20 columns> FROM shadow_genome`; `DROP TABLE shadow_genome`; `ALTER TABLE shadow_genome_rebuild RENAME TO shadow_genome`; recreate `idx_shadow_agent`, `idx_shadow_failure_mode`, `idx_shadow_status`, `idx_shadow_created` and `idx_shadow_did_hash` on their baseline columns; when a `seq` was read, `UPDATE sqlite_sequence SET seq = ? WHERE name = 'shadow_genome'` and throw unless the result reports `changes === 1` (N3); then `PRAGMA integrity_check` must return `ok`, else throw. One column-list constant serves the create, insert and select.
  - `MIGRATION_1_3_0: Migration` with `version: '1.3.0'`, `description: 'Remove cross-database soa_ledger foreign key from shadow_genome (#502)'`, `up: rebuildShadowGenome`, `down: rebuildShadowGenome`, and `checksum` a 12-hex literal equal to `computeChecksum(SHADOW_GENOME_V1_3_DDL)`, pinned by a test.

  `down` therefore returns the table to the 1.2.0 columns, constraints, indexes, rows and sequence, with `schema_version` tip 1.2.0, and without the foreign key. That is the only difference from a 1.2.0 install, and the 1.2.0 runtime never inspects foreign keys (`verifyMigrationIntegrity` reads only `schema_version`), so it opens and inserts (P1). Restoring the foreign key is impossible with foreign keys on, because the copy into a table that carries it fails at prepare (P2), and `PRAGMA foreign_keys` is a no-op inside the rollback transaction.

  The module imports only the `Migration` and `MigrationResult` types from `SchemaVersionManager.ts` (`import type`, erased at runtime, so no module cycle). `SchemaVersionManager.ts` imports `MIGRATION_1_3_0` and appends it after the 1.2.0 element:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n "version: '1.2.0'" -> 209:        version: '1.2.0',`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n '^];' -> 239:];`

  `SHADOW_GENOME_V1_DDL` is unchanged, so fresh installs and existing 1.2.0 databases take one path: base DDL, 1.1.0, 1.2.0, then 1.3.0.
- **LD3 Ledger reference validated at archive time, explicitly.** NEW `FailSafe/extension/src/qorelogic/shadow/ledgerReference.ts` exports:
  - `type LedgerReferenceSource = Pick<LedgerManager, 'isAvailable' | 'getEntryById'>` (`import type`).
  - `class ShadowGenomeLedgerReferenceError extends Error` with `readonly ledgerRef: unknown` and `readonly reason: 'invalid' | 'unavailable' | 'unknown'`, `name = 'ShadowGenomeLedgerReferenceError'`.
  - `async function assertLedgerReference(source: LedgerReferenceSource, ledgerRef: number | undefined | null): Promise<void>`: `undefined` and `null` return; a value that is not a positive safe integer throws `invalid`; `!source.isAvailable()` throws `unavailable`; `await source.getEntryById(n)` returning null throws `unknown`. Errors from `getEntryById` propagate unchanged.

  `archiveFailure` calls `await assertLedgerReference(this.ledgerManager, verdict.ledgerEntryId);` after the persona check and before any derivation or insert, so a refused reference writes nothing. The constructor already receives the activated `LedgerManager`:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'private ledgerManager: LedgerManager' -> 97:    private ledgerManager: LedgerManager;`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'async getEntryById' -> 318:    async getEntryById(entryId: number): Promise<LedgerEntry | null> {`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'isAvailable(): boolean' -> 514:    isAvailable(): boolean {`

  A value of 0 is refused as `invalid`. The production producer of 0 is fixed at the source (LD6), so 0 reaches `archiveFailure` only from a direct caller that passes it.
- **LD4 Migrations tolerate a concurrent winner; a real failure is not concealed.**
  - (a) `SchemaVersionManager.applyMigration` runs its transaction as `transaction.immediate()` instead of `transaction()`, and its first statement inside the transaction returns without running `up` or inserting when `schema_version` already records the version. IMMEDIATE takes the write lock (waiting up to better-sqlite3's default 5 s busy timeout) before the snapshot is read, so a host whose pending list was computed before another host migrated neither hits `SQLITE_BUSY_SNAPSHOT` nor a UNIQUE or duplicate-column failure (P4, P7). A version applied by another host is reported as `success: true`, which is true of the file.
    - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n '// Start transaction' -> 337:            // Start transaction`
    - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts | grep -n '^            transaction();' -> 353:            transaction();`
  - (b) `ShadowGenomeMigration130.ts` exports `reportMigrations(results: MigrationResult[]): void`. It logs exactly what `initialize()` logs today (the count line and one line per result), then throws `Error('Shadow Genome migration <version> failed: <error>')` for the first unsuccessful result. `initialize()` replaces its migrate-and-log block with `reportMigrations(this.schemaVersionManager.migrate());`, inside the existing `try`, so the existing `catch` closes the database and records `{ available: false, reason: 'initialization-error', message }`. The file is left as the transaction left it.
    - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'const migrationResults = this.schemaVersionManager.migrate()' -> 154:            const migrationResults = this.schemaVersionManager.migrate();`
    - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'if (migrationResults.length > 0) {' -> 155:            if (migrationResults.length > 0) {`
    - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'this.availability = { available: true }' -> 172:            this.availability = { available: true };`

  The brand-new-file `journal_mode` race (P5) happens at line 136, before any migration, and is outside this decision (boundaries).
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n "this.db.pragma('journal_mode = WAL')" -> 136:            this.db.pragma('journal_mode = WAL');`
- **LD5 Remove the substitute table; make the rollback tests assert outcomes.** Delete the comment and the `CREATE TABLE IF NOT EXISTS soa_ledger` block (baseline lines 53-66) from `newManager` in `ShadowGenomeManager.test.ts`. In `SchemaVersionManager.test.ts`, line 139 asserts `latestVersion` `'1.2.0'`; it becomes `MIGRATIONS[MIGRATIONS.length - 1].version`, with a separate assertion that it equals `'1.3.0'`. The FX331 0.0.0 rollback test asserts only `direction`; it now asserts four results, every `success === true`, no applied migrations left, and remaining tables `schema_version` and `sqlite_sequence`:
  - `git show 9c70ad92:FailSafe/extension/src/test/qorelogic/SchemaVersionManager.test.ts | grep -n "latestVersion, '1.2.0'" -> 139:        assert.equal((err as UnsupportedShadowGenomeSchemaError).latestVersion, '1.2.0');`
  - `git show 9c70ad92:FailSafe/extension/src/test/qorelogic/SchemaVersionManager.test.ts | grep -n "assert.ok(results.every(r => r.direction === 'down'));" -> 182:    assert.ok(results.every(r => r.direction === 'down'));`
- **LD6 Producers, callers and readers.** Producer of `verdict.ledgerEntryId`: `VerdictEngine.executeActions` assigns the appended entry's id. In stub mode `LedgerManager.appendEntry` returns a stub entry with id 0 instead of throwing:
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n 'Return a stub entry instead of throwing' -> 234:            // Return a stub entry instead of throwing`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts | grep -n '                id: 0,' -> 236:                id: 0,`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/engines/VerdictEngine.ts | grep -n 'verdict.ledgerEntryId = entry.id' -> 313:            verdict.ledgerEntryId = entry.id;`

  Decision: line 313 becomes `if (entry.id > 0) { verdict.ledgerEntryId = entry.id; }`. A stub entry is not a ledger entry, so the verdict carries no reference, the archive is written with `ledger_ref` NULL, and `VerdictRouter` forwards `sourceLedgerEntryId` undefined for an ESCALATE (the existing test "ESCALATE with no ledgerEntryId forwards undefined, not a fabricated id" covers the router side). The archive is not refused and is not concealed: the row is real and the ledger's stub mode is reported by `LedgerManager`. The alternative (keep 0 and refuse it as `unavailable`) would drop every Sentinel archive while the ledger is in stub mode, so it is not chosen.

  `archiveFailure` callers: `VerdictEngine` (catches, records `SHADOW_ARCHIVE` failed with the error text) and `QorLogicManager.archiveFailedVerdict` (Q3). `ledger_ref` readers: `mapRowToEntry` only; no UI or route reads `ledgerRef`. Activation opens the ledger first:
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/engines/VerdictEngine.ts | grep -n 'const entry = await this.shadowGenomeManager.archiveFailure' -> 347:                const entry = await this.shadowGenomeManager.archiveFailure({`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/QorLogicManager.ts | grep -n 'const entry = await this.shadowGenomeManager.archiveFailure' -> 192:            const entry = await this.shadowGenomeManager.archiveFailure({`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'ledgerRef: row.ledger_ref || undefined' -> 705:            ledgerRef: row.ledger_ref || undefined,`
  - `git show 9c70ad92:FailSafe/extension/src/extension/bootstrapQorLogic.ts | grep -n 'await ledgerManager.initialize()' -> 58:  await ledgerManager.initialize();`
  - `git show 9c70ad92:FailSafe/extension/src/extension/bootstrapQorLogic.ts | grep -n 'await shadowGenomeManager.initialize()' -> 83:  await shadowGenomeManager.initialize();`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/RetentionPolicy.ts | grep -n 'DELETE FROM shadow_genome' -> 61:        DELETE FROM shadow_genome `

  `RetentionPolicy` deletes (unwired in activation) start working after 1.3.0. Test doubles that pass `{} as LedgerManager` never set `ledgerEntryId`, so `assertLedgerReference` returns before touching them.
- **LD7 Section 4, zero net growth.** Scope: every file this plan adds or modifies under `FailSafe/extension/src/`, measured with `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension <files>` (prints `wc -l` + 1 for a trailing newline; Mocha `suite(...)` wrappers are reported and excluded) and `wc -l`. Every NEW file is at most 250 lines, every function or test body at most 40, nesting at most 3, no nested ternary. Files and functions already over the limit on main do not grow; baseline counts at 9c70ad92 (`wc -l`) and planned bounds:
  - `qorelogic/shadow/ShadowGenomeManager.ts`: file 724 -> at most 716 (two imports +2; the migrate-and-log block, baseline lines 154-164, 11 lines, becomes the one `reportMigrations` line, -10; `archiveFailure` net 0). `initialize` 87 -> at most 77. `archiveFailure` 91 -> at most 91: the `assertLedgerReference` call is added and the redundant comment line `// Determine failure mode from verdict patterns` (line 239) is removed. `classifyFailureMode` 43 and `generateNegativeConstraint` 46 untouched.
    - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n '// Determine failure mode from verdict patterns' -> 239:        // Determine failure mode from verdict patterns`
  - `qorelogic/shadow/SchemaVersionManager.ts`: file 566 -> at most 566 (one import +1, one array element +1; in `applyMigration` the comment lines `// Start transaction`, `// Apply migration`, `// Record migration` and the blank line between `up` and the insert are removed, -4, and one comment line plus the one-line re-check are added, +2; `transaction()` becomes `transaction.immediate()` in place). `applyMigration` 35 -> at most 33. No function over 40.
  - `sentinel/engines/VerdictEngine.ts`: file 402 -> 402; `executeActions` 126 -> 126 (line 313 replaced by one line). Its existing nested ternary (the trust outcome, baseline line 325) is untouched.
  - `test/qorelogic/ShadowGenomeManager.test.ts`: file 375 -> at most 362 (stub removed). No test body grows.
  - `test/qorelogic/SchemaVersionManager.test.ts`: 197, within limits; stays at most 250 and every test body at most 40.

  No named exception is needed. The implement record reports before and after counts for each of these files and functions.
- **LD8 Archive paths reachable from the activated extension (Q2 evidence).** `archiveFailure` has two callers (LD6). `QorLogicManager.archiveFailedVerdict` has no non-test caller. `VerdictEngine.executeActions` runs from `generateVerdict`, whose only callers are in `VerdictArbiter` (`evaluateFileEvent`, twice, and `validateClaim`). `VerdictArbiter.evaluateEvent` has one caller, `SentinelDaemon.processSingleEvent`, and `processSingleEvent` has two callers:
  1. **The file-watcher queue.** `processEvents` dequeues events that only the private `queueEvent` enqueues, from chokidar add, change and unlink, with `source: 'file_watcher'` and `payload: { path }`.
  2. **The manual-audit route.** `SentinelDaemon.auditFile(filePath)` calls `processSingleEvent` directly, not through the queue, with `source: 'manual'`, `type: 'MANUAL_AUDIT'` and `payload: { path: filePath }`.

  Neither payload carries `agentDid`, so `VerdictEngine` assigns `did:myth:system:watcher`, and `archiveFailure` throws "Persona validation failed" before any derivation or insert (security hardening is always on in production; `enableSecurityHardening` is set only by tests). Probe P8 confirms this for the `MANUAL_AUDIT` event: 0 rows.
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n 'async auditFile(filePath: string)' -> 121:    async auditFile(filePath: string): Promise<SentinelVerdict> {`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n 'return this.processSingleEvent({' -> 123:        return this.processSingleEvent({`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n "source: 'manual', type: 'MANUAL_AUDIT'" -> 125:            priority: 'high', source: 'manual', type: 'MANUAL_AUDIT',`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n "source: 'file_watcher', type, payload: { path: filePath }" -> 179:            source: 'file_watcher', type, payload: { path: filePath }`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n 'await this.processSingleEvent(event);' -> 191:                await this.processSingleEvent(event);`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n 'const verdict = await this.arbiter.evaluateEvent(event)' -> 201:        const verdict = await this.arbiter.evaluateEvent(event);`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/engines/VerdictEngine.ts | grep -n 'const payloadAgentDid = (event.payload as' -> 85:        const payloadAgentDid = (event.payload as { agentDid?: unknown }).agentDid;`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/engines/VerdictEngine.ts | grep -n "'did:myth:system:watcher'" -> 88:            : 'did:myth:system:watcher';`
  - `git show 9c70ad92:FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts | grep -n 'const personaValidation = this.validateAgentPersonaForArchive' -> 233:            const personaValidation = this.validateAgentPersonaForArchive(verdict.agentDid);`

    The refusal is thrown at line 235, before the insert statement is prepared (lines 264-292).

  Non-test callers of `SentinelDaemon.auditFile`, each passing only a file path:
  - `git show 9c70ad92:FailSafe/extension/src/extension/commands.ts | grep -n 'const verdict = await sentinel.auditFile(filePath);' -> 290:          const verdict = await sentinel.auditFile(filePath);`

    The `failsafe.auditFile` command (Audit Current File), registered at line 275 of the same file.
  - `git show 9c70ad92:FailSafe/extension/src/genesis/chat/FailSafeChatParticipant.ts | grep -n 'await this.sentinel.auditFile(filePath);' -> 118:    const verdict = await this.sentinel.auditFile(filePath);`
  - `git show 9c70ad92:FailSafe/extension/src/mcp/FailSafeServer.ts | grep -n 'await this.sentinel.auditFile(filePath);' -> 73:        const result = await this.sentinel.auditFile(filePath);`

    The MCP audit tool, callable by external agents. It takes `path` and `intent_id` and passes only the path.
  - `git show 9c70ad92:FailSafe/extension/src/genesis/GenesisManager.ts | grep -n 'if (file) { await this.sentinel.auditFile(file); return; }' -> 206:        if (file) { await this.sentinel.auditFile(file); return; }`

    Without a file it runs the `failsafe.auditFile` command (line 207). It is reached from `GenesisIntentRouter`:
  - `git show 9c70ad92:FailSafe/extension/src/genesis/services/GenesisIntentRouter.ts | grep -n 'await actions.auditFile(intent.entities.file);' -> 22:      await actions.auditFile(intent.entities.file);`
  - `git show 9c70ad92:FailSafe/extension/src/governance/CheckpointReconciler.ts | grep -n 'await this.sentinel.auditFile(file);' -> 118:            await this.sentinel.auditFile(file);`

  Webview and view routes, each of which runs the `failsafe.auditFile` command above:
  - `git show 9c70ad92:FailSafe/extension/src/genesis/panels/templates/DashboardTemplate.ts | grep -n "function auditFile() { vscode.postMessage" -> 95:        function auditFile() { vscode.postMessage({ command: 'auditFile' }); }`
  - `git show 9c70ad92:FailSafe/extension/src/genesis/panels/DashboardPanel.ts | grep -n 'vscode.commands.executeCommand("failsafe.auditFile");' -> 93:          vscode.commands.executeCommand("failsafe.auditFile");`
  - `git show 9c70ad92:FailSafe/extension/src/genesis/views/templates/SentinelTemplate.ts | grep -n "function auditFile() { vscode.postMessage" -> 133:        function auditFile() { vscode.postMessage({ command: 'auditFile' }); }`
  - `git show 9c70ad92:FailSafe/extension/src/genesis/views/SentinelViewProvider.ts | grep -n 'vscode.commands.executeCommand("failsafe.auditFile");' -> 55:          vscode.commands.executeCommand("failsafe.auditFile");`
  - `git show 9c70ad92:FailSafe/extension/src/genesis/panels/templates/PlanningHubTemplate.ts | grep -n "cmd('auditFile')" -> 226:    <button class="action-btn" onclick="cmd('auditFile')">Audit File</button>`
  - `git show 9c70ad92:FailSafe/extension/src/genesis/panels/PlanningHubPanel.ts | grep -n 'vscode.commands.executeCommand("failsafe.auditFile");' -> 130:        vscode.commands.executeCommand("failsafe.auditFile");`
  - `git show 9c70ad92:FailSafe/extension/src/genesis/views/LivingGraphProvider.ts | grep -n "vscode.commands.executeCommand('failsafe.auditFile');" -> 64:                    vscode.commands.executeCommand('failsafe.auditFile');`

  The stub daemon used when the Sentinel fails to start defines its own `auditFile`, which returns a fixed object and archives nothing (`bootstrapSentinel.ts`, line 109).

  The agent-claim route: `VerdictArbiter.validateClaim`, the only route that carries an agent-supplied DID (`AGENT_CLAIM`), is reached from `evaluateEvent`'s `AGENT_CLAIM` branch and from `SentinelDaemon.validateClaim`. The branch is never taken, because both `processSingleEvent` sources build `FILE_*` or `MANUAL_AUDIT` events. `SentinelDaemon.validateClaim` has no non-test caller.
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | grep -n 'async validateClaim' -> 130:    async validateClaim(claim: AgentClaim): Promise<SentinelVerdict> {`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/VerdictArbiter.ts | grep -n "if (event.type === 'AGENT_CLAIM') {" -> 120:        if (event.type === 'AGENT_CLAIM') {`
  - `git show 9c70ad92:FailSafe/extension/src/sentinel/VerdictArbiter.ts | grep -n 'public async validateClaim' -> 193:    public async validateClaim(claim: AgentClaim): Promise<SentinelVerdict> {`

  Repository-wide enumeration, `git grep -n -F <pattern> 9c70ad92 -- FailSafe/extension/src ':!FailSafe/extension/src/test'`, for each of these patterns:
  - `archiveFailure(`: the definition, `VerdictEngine` line 347 and `QorLogicManager` line 192 only.
  - `archiveFailedVerdict(`: the definition only.
  - `processSingleEvent(`: the definition (line 200) and the two callers above (lines 123 and 191).
  - `auditFile`: the callers and webview routes above, the `failsafe.auditFile` registration, and the stub daemon.
  - `evaluateEvent(`: the definition and `SentinelDaemon` line 201.
  - `generateVerdict(`: the definition and `VerdictArbiter` lines 144, 179 and 199.
  - `executeActions(`: `VerdictEngine` lines 119 and 276 only.
  - `validateClaim(`: the paths above, plus `ExistenceEngine.validateClaim`, which is a heuristic, not an archive path.
  - `MANUAL_AUDIT` and `AGENT_CLAIM`: the sentinel type, daemon, engine and arbiter files and doc comments only.
  - `getShadowGenomeManager`, `shadowGenomeManager` and `sg()` in `roadmap/`: read calls only (`getAvailability`, `analyzeFailurePatterns`, `analyzeAllPatterns`, `getUnresolvedEntries`), no write.
  - `updateRemediationStatus(`: `ShadowGenomePanel` line 92. This is an UPDATE of non-key columns, which works with the foreign key present (R3), and it is not an archive.
  - `pruneOldEntries(`, `executeRetentionMaintenance(`, `migrateSchema(`, `rollback(`: no activation caller.

  No MCP tool or webview route reaches `archiveFailure` by another way. So no archive path reachable from the activated extension carries a persona-valid DID, and the activation proof is split three ways (boundaries).

## Phase 1: Red tests first

### Affected Files

- `FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts` - NEW; the R1 file byte-identical to the evidence copy, plus the reference-validation tests below
- `FailSafe/extension/src/test/qorelogic/ShadowGenomeMigration130.test.ts` - NEW; migration and concurrency tests below
- `FailSafe/extension/src/test/qorelogic/ShadowGenomeVerdictPath.test.ts` - NEW; Sentinel producer tests below

### Changes

One commit with the three test files and no source change, run red against the baseline source.

### Unit Tests

Import rule: the three files import only modules that exist at baseline (`ShadowGenomeManager`, `SchemaVersionManager`, `LedgerManager`, `VerdictEngine`, `ledgerTestKit`). They identify the new error by `name === 'ShadowGenomeLedgerReferenceError'` and `reason`, and the new migration by `MIGRATIONS.find((m) => m.version === '1.3.0')`, so `npx tsc -p ./` compiles cleanly at the Phase 1 commit and every red test fails on behaviour.

`ShadowGenomeLedgerRef.test.ts` (real `LedgerManager` and `ShadowGenomeManager`, production file layout, security hardening off as in the existing suite):

- `both managers are available and use separate database files`: passes on baseline (guard).
- `archiveFailure without a ledger reference persists a row`: red (`no such table: main.soa_ledger`).
- `archiveFailure with a real ledger reference persists the reference`: red.
- `write, close, reopen, write again and read both rows from the file`: read through a separate read-only connection, ids and `ledger_ref` exact. Red.
- `an unknown ledger reference is refused and nothing is written`: ref = last ledger id + 1000; `reason` `unknown`; row count unchanged. Red (SqliteError, wrong type).
- `a reference cannot be verified while the ledger is unavailable`: the ledger is closed before archiving; `reason` `unavailable`, nothing written. Red.
- `invalid references are refused`: 0, -1, 1.5, `Number.MAX_SAFE_INTEGER + 2`; each `reason` `invalid`, nothing written. Red.

`ShadowGenomeMigration130.test.ts` (file databases in a temp dir; the 1.2.0 fixture is built by `SCHEMA_VERSION_DDL`, `SHADOW_GENOME_V1_DDL` and the 1.0.0-1.2.0 `up` steps with their `schema_version` rows, and the test first asserts its `sqlite_master` SQL equals the baseline text in R4):

- `an existing 1.2.0 database migrates to 1.3.0 keeping rows, ids, audit fields, indexes and sequence`: five rows with every column set, the top row deleted; after `ShadowGenomeManager.initialize()`, `SELECT *` deep-equals the before image, index names and columns equal, `sqlite_sequence.seq` equal, `foreign_key_list` empty, schema 1.3.0, and the next archive gets id `seq + 1`. Red.
- `a fresh install reaches 1.3.0 with no foreign key and foreign keys still enforced`: `PRAGMA foreign_keys` reads 1 on the manager's connection. Red.
- `a failure mid-migration leaves the 1.2.0 database intact`: a `SchemaVersionManager` on a `Proxy` of the connection (methods bound to the target) whose `exec` throws on `DROP TABLE shadow_genome`; `migrate()` returns `success: false` for 1.3.0, and the file keeps the foreign key, the rows, sequence and indexes, no `shadow_genome_rebuild`, `schema_version` tip 1.2.0. Red.
- `a failed migration makes the manager unavailable instead of claiming success`: the 1.2.0 fixture file also holds a table named `shadow_genome_rebuild`, so the create fails; `getAvailability()` is `initialization-error` with a message naming `1.3.0`, and reopening the file shows 1.2.0 intact. Red.
- `repeated initialization is idempotent`: three `initialize()` cycles on one file; one `schema_version` row per version, rows and ids unchanged, 0 pending. Red.
- `rollback to 1.2.0 keeps the 1.2.0 columns, rows and sequence without the foreign key`: after a 1.3.0 tip (asserted first) and `rollback('1.2.0')`: the result is `success`, `schema_version` tip 1.2.0, `PRAGMA table_xinfo(shadow_genome)` and the index list with columns equal those of the R4 fixture, `foreign_key_list` empty, rows and `seq` unchanged, `PRAGMA foreign_keys` still 1; a following `migrate()` re-applies 1.3.0 with `success`. Red (no 1.3.0 tip).
- `a second connection with a stale pending list applies nothing twice`: two connections on one WAL file; B computes `getPendingMigrations()`, A runs `migrate()` to 1.3.0, then B runs each stale migration through `applyMigration` (private, reached by a cast); every result `success`, one `schema_version` row per version, no foreign key, rows unchanged. Red (UNIQUE and duplicate-column failures on baseline).

`ShadowGenomeVerdictPath.test.ts` (real `VerdictEngine`, real `LedgerManager`, real `ShadowGenomeManager` with security hardening on; the event carries `payload.agentDid` `did:myth:scrivener:<hex>`, and the policy stub classifies L3 so the verdict is ESCALATE, as in `Engines.test.ts`):

- `a Sentinel failure with a stub-mode ledger is archived without a ledger reference`: the ledger's secret read fails (`StubSecrets.throwGet`), so `isAvailable()` is false; the verdict's `ledgerEntryId` is undefined, the `SHADOW_ARCHIVE` action is `completed`, and the file holds one row with `ledger_ref` NULL and the verdict's DID. Red (baseline passes 0, then SqliteError; without the LD6 change it would be refused as `invalid`).
- `a Sentinel failure with a live ledger is archived with its AUDIT_FAIL reference`: `ledgerEntryId` equals the appended entry's id, that entry exists in `soa_ledger.db`, and the row's `ledger_ref` equals it. Red.

Red on baseline, each on behaviour: 15 of the 16 Phase 1 tests, all except `both managers are available and use separate database files` (a guard). The red run is recorded in the evidence directory.

## Phase 2: Correction

### Affected Files

- `FailSafe/extension/src/qorelogic/shadow/ShadowGenomeMigration130.ts` - NEW (LD2, LD4b)
- `FailSafe/extension/src/qorelogic/shadow/ledgerReference.ts` - NEW (LD3)
- `FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts` - import and register `MIGRATION_1_3_0` (LD2); IMMEDIATE transaction with in-transaction re-check in `applyMigration` (LD4a)
- `FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts` - two imports; `reportMigrations(...)` replaces the migrate-and-log block in `initialize` (LD4b); `assertLedgerReference` call in `archiveFailure` (LD3); one redundant comment removed (LD7)
- `FailSafe/extension/src/sentinel/engines/VerdictEngine.ts` - assign `ledgerEntryId` only for `entry.id > 0` (LD6)
- `FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts` - remove the `soa_ledger` stub (LD5)
- `FailSafe/extension/src/test/qorelogic/SchemaVersionManager.test.ts` - latest version from `MIGRATIONS`, equal to `'1.3.0'`; FX331 0.0.0 rollback asserts outcomes (LD5)

### Changes

As LD2-LD7. No other behaviour changes.

### Unit Tests

- `ShadowGenomeMigration130.test.ts` gains, with the source, `the 1.3.0 checksum pins its DDL`: `MIGRATION_1_3_0.checksum === computeChecksum(SHADOW_GENOME_V1_3_DDL)` (a guard; it imports the new module, so it is not part of the red run).
- `SchemaVersionManager.test.ts` FX331 0.0.0 rollback (LD5) passes before and after (P3, P3b); it is a strengthened guard, not a red test.
- All Phase 1 tests pass. The existing `ShadowGenomeManager.test.ts`, `SchemaVersionManager.test.ts`, `ShadowRetentionPolicy.test.ts`, `Engines.test.ts` (including both FailSafe#367 ESCALATE tests) and `QorLogicManager.test.ts` suites pass.

## Phase 3: Production activation and records

### Affected Files

- `FailSafe/extension/src/test/extension-arch/shadow-genome-activation.extensionHost.test.ts` - NEW; runs in the `architecture-index` vscode-test configuration (temp git workspace, bundled `dist/extension/main.js`)
- `docs/FEATURE_INDEX.md` - FX329, FX331 and FX405 rows: the new test paths are added alongside the existing ones (N1), descriptors extended
- `.failsafe/governance/evidence/issue-502/shadow/` - red run, implementation, Razor and activation records
- `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed line), `docs/SYSTEM_STATE.md` as the native lifecycle requires

### Changes

The activation test activates `MythologIQ.mythologiq-failsafe`, waits (bounded, 60 s) until `<workspace>/.failsafe/ledger/shadow_genome.db` exists and its `schema_version` tip is `1.3.0`, then, through a read-only connection, asserts `foreign_key_list(shadow_genome)` is empty, `sqlite_master` has no `soa_ledger` object in that file, and `soa_ledger.db` is a different existing file holding `soa_ledger`. It does not archive (LD8).

### Unit Tests

- `shadow-genome-activation.extensionHost.test.ts` - the activated, bundled extension migrates the real workspace database to 1.3.0 with no cross-database foreign key. Red on baseline (tip 1.2.0, foreign key present).

## Definition of Done

### Deliverable: Shadow Genome persistence

- **D1**: On a fresh install and on an existing 1.2.0 database, `archiveFailure` persists a row with or without a ledger reference, across close and reopen, with foreign-key enforcement on, no `soa_ledger` object in `shadow_genome.db`, and existing rows, ids, audit fields, indexes and sequence preserved; an unknown, unverifiable or invalid reference is refused with `ShadowGenomeLedgerReferenceError` and writes nothing; a Sentinel failure with a stub-mode ledger is archived without a reference; a failed migration leaves the 1.2.0 database intact and the manager reports `initialization-error`; a host whose pending list is stale applies nothing twice and stays available; rollback to 1.2.0 succeeds and leaves a table a 1.2.0 runtime opens and writes.
- **D2**: `ShadowGenomeMigration130.ts` (`SHADOW_GENOME_V1_3_DDL`, `rebuildShadowGenome`, `MIGRATION_1_3_0`, `reportMigrations`) and `ledgerReference.ts` (`LedgerReferenceSource`, `ShadowGenomeLedgerReferenceError`, `assertLedgerReference`) under `FailSafe/extension/src/qorelogic/shadow/`; `MIGRATIONS` ends with 1.3.0; `applyMigration` IMMEDIATE with re-check; `VerdictEngine` assigns `ledgerEntryId` only for `entry.id > 0`; Section 4 per LD7 with zero net growth of over-limit files and functions; no `PRAGMA foreign_keys` write, `ATTACH` or `soa_ledger` creation in `src/qorelogic/shadow/` or the changed tests.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch (branch-local from #1153), each chained from the previous tail; Governance Index Last Reviewed refreshed at each governance write; FEATURE_INDEX FX329, FX331, FX405 with paths added, not replaced; no workflow, version, tag, publication or credential change.
- **D4**: The 15 red-marked Phase 1 tests fail on the baseline source and all 16 pass after Phase 2; the focused Node-host run of `ShadowGenomeLedgerRef`, `ShadowGenomeMigration130`, `ShadowGenomeVerdictPath`, `ShadowGenomeManager`, `SchemaVersionManager`, `ShadowRetentionPolicy` and `Engines` passes with 0 failures; `bundle-probe.cjs` at the implementation head prints `ok` for all four archive attempts across two sessions; the shipped code reproduces probe P4 in the two-connection test; `npm test` passes both vscode-test configurations on this host, including the activation test; `npm run lint`, `npm run test:node` and `npm run test:runner-coverage` pass or any failure is shown to be host-environmental and identical at the baseline; the implement record lists LD7 before and after counts.

## Feature Inventory Touches

- FX329 (MODIFIED): `FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts` - added alongside `qorelogic/ShadowGenomeManager.test.ts`: archiveFailure persists with and without a real ledger reference and across close and reopen, refuses unknown, unverifiable and invalid references, with no soa_ledger stub
- FX405 (MODIFIED): `FailSafe/extension/src/test/qorelogic/ShadowGenomeVerdictPath.test.ts` - added alongside `qorelogic/ShadowGenomeManager.test.ts`: a Sentinel failure verdict is archived through the real VerdictEngine with a live ledger reference, and without one when the ledger is in stub mode
- FX331 (MODIFIED): `FailSafe/extension/src/test/qorelogic/ShadowGenomeMigration130.test.ts` - added alongside `qorelogic/SchemaVersionManager.test.ts`: migration 1.3.0 removes the cross-database foreign key, preserves data, rolls back on failure, is idempotent and safe against a stale second connection, and rollback to 1.2.0 succeeds
- FX331 (MODIFIED): `FailSafe/extension/src/test/extension-arch/shadow-genome-activation.extensionHost.test.ts` - added alongside the FX331 paths: the activated, bundled extension migrates the real workspace shadow_genome.db to 1.3.0 with no cross-database foreign key, separate from soa_ledger.db

## CI Commands

- `npm --prefix FailSafe/extension ci` - install pinned dependencies in the worktree
- `cd FailSafe/extension && npx tsc -p ./` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd out/test/qorelogic/ShadowGenomeLedgerRef.test.js out/test/qorelogic/ShadowGenomeMigration130.test.js out/test/qorelogic/ShadowGenomeVerdictPath.test.js out/test/qorelogic/ShadowGenomeManager.test.js out/test/qorelogic/SchemaVersionManager.test.js out/test/qorelogic/ShadowRetentionPolicy.test.js out/test/sentinel/Engines.test.js` - focused Node-host regression
- `cd FailSafe/extension && npm run bundle && node ../../.failsafe/governance/evidence/issue-502/shadow/bundle-probe.cjs` - bundled-form archive across two sessions
- `npm --prefix FailSafe/extension test` - full vscode-test run, both configurations, including the extension-host activation test
- `npm --prefix FailSafe/extension run lint` - ESLint over src
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
- `npm --prefix FailSafe/extension run test:runner-coverage` - every test file is claimed by a runner
- `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension <changed src files>` - Section 4 measurement (LD7)
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
