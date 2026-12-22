# AUDIT REPORT - plan-502-shadow-genome-ledger-ref, iteration 2

**Date**: 2026-12-22
**Phase**: GATE (native /qor-audit, frozen qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md` (iteration 2, sha256 `387ae223e247fc49da110f81bee24ec4291f8f9b7213d7b9127d33106aafa85e`, verified)
**Branch / head**: `fix/502-shadow-genome-ledger-ref` at `a7060995` (worktree `failsafe-502-sg`), base protected main `9c70ad92`; main now `0b33a832` (verified: `git diff --stat 9c70ad92 0b33a832` touches only `FailSafe/extension/package.json` and `package-lock.json`)
**Session**: `2026-12-22T0013-6a76de`
**Risk Grade**: L2
**Reviewer**: independent fresh-context AI Judge (Option B; `audit_risk_score` reports `option_b_required: true`, flag high-citation-surface). It wrote none of the research, plans, red test or probes, and did not audit iteration 1. No human reviewed this audit.

## Verdict: VETO

Findings categories: `specification-drift`, `coverage-gap`.

Iteration 2 closes V1, V2 and V3 of #1154. The Judge's own probes confirm each remedy. One ground remains, and it is in the evidence that #1154 asked for. LD8 claims to enumerate every archive path reachable from the activated extension. It leaves out the manual-audit route, which is the most reachable archive path in the product. The plan's conclusion still holds, but the locked evidence is false as written. The fix is plan text only. No design, test or code change is needed.

## Step 0 and preflight

| Check | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| Step 0.3 `plan_iteration_status_lint` | rc 0 (audit-ready) |
| `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `delivery_branch_lint`, `plan_text_consistency_lint --check` | rc 0, no findings |
| `plan_grep_lint` | 34 citations truth-checked, 0 warnings |
| `ci_coverage_lint` | 1 WARN: `oss-sast.yml::semgrep` pip install. Pre-existing, and unrelated to this plan. |
| `gate_schema_freeze_lint --session 2026-12-22T0013-6a76de` | 0 unjustified new schemas |
| `sg_closure_lint` | Tool error, as at #1154: `FileNotFoundError qor\references\doctrine-shadow-genome-countermeasures.md`, a cwd-relative path in the frozen runtime. This step is WARN-only. |
| `audit_risk_score` | `option_b_required: true`. Satisfied by this independent review. |
| Owner authorization 7 | `OWNER-OVERRIDE-AUTHORIZATION-7.md` sha256 `41705dbd...6ea93819` verified. Its verbatim text matches the owner message relayed to this Judge. |
| Merkle | The tail chain hash computed by the frozen `_tail_chain_hash` equals `a48d8b72...95346` (#1155). |

The Judge also checked every `git show 9c70ad92:<file> | grep -n` citation in the plan with its own script: 34 of 34 hold. Two citations use `^` anchors (`^];` -> 239, `^            transaction();` -> 353), and those were checked by reading the file.

## Reproduction

`npx tsc -p ./` gives rc 0. The uncommitted `ShadowGenomeLedgerRef.test.ts` is byte-identical (`cmp`) to `red-ShadowGenomeLedgerRef.test.ts.txt`. `npx mocha --ui tdd out/test/qorelogic/ShadowGenomeLedgerRef.test.js` gives 1 passing and 3 failing. Each failure is `SqliteError: no such table: main.soa_ledger`. **Defect reproduced.**

## Probes

The Judge's probes live in `.failsafe/governance/evidence/issue-502/shadow/iter2/judge/`. They run against the compiled baseline with no source change. `design.cjs` carries its own **hand-written** 1.3.0 DDL, typed from the plan's LD2 text rather than derived from `sqlite_master`. It also carries its own copy of the planned `applyMigration`.

- **Plan's design probe re-run** (`design-probe.rerun.txt`): P1-P4, P6 and P7 match the recorded output. P5 gave 11 clean rounds and 4 SQLITE_BUSY rounds at `journal_mode`. That is the same failure class as recorded, at a different stochastic count.
- **D1, new down** (`design.out.txt`):
  - Setup: 1.2.0 file, every column populated, mixed NULL and non-NULL `ledger_ref`, a sequence gap.
  - Up: `foreign_key_list` empty; rows, `seq`, `table_xinfo` and index columns all equal; `PRAGMA foreign_keys` still 1; insert with `ledger_ref` 99999 succeeds.
  - Down, with foreign keys on: `ok`. Tip 1.2.0, no FK; rows, `seq`, `table_xinfo` and indexes equal to the 1.2.0 fixture.
  - The **real baseline `ShadowGenomeManager`** opens the rolled-back file as `available` and `archiveFailure` writes id 8.
  - The hand-written DDL gives a `table_xinfo` identical to a real 1.2.0 install, so LD2's constant is achievable as specified.
- **D2, `transaction.immediate()` with the in-transaction skip**:
  - A stale list on connection B, applied after A migrated: 4/4 `success`, one `schema_version` row each, no FK. The contrast with baseline semantics gives UNIQUE and duplicate-column failures.
  - Run inside an outer transaction, where better-sqlite3 uses a savepoint and the `immediate` mode does not apply: correct.
  - A real failure (a pre-existing `shadow_genome_rebuild` table) is still reported as `success: false`. The file keeps its FK at tip 1.2.0, so the skip does not mask real failures.
- **D3, two processes running the planned init sequence on one file**, with 1.3.0 in the registry:
  - Existing 1.2.0 file: 40/40 succeed in 20 rounds.
  - Brand-new file, three runs:
    - 36/40 succeed, 4 throw at the `journal_mode` step;
    - 65/80 succeed, 15 throw there (`design-newonly.out.txt`; its label says 20 rounds, but 40 rounds ran);
    - an earlier run gave 40/40.
  - Every failure is `SQLITE_BUSY` at `PRAGMA journal_mode = WAL`. None occurs in a migration, and every file ends at 1.3.0 with no FK.
- **Baseline comparison** (`race-baseline.out.txt`): the **real baseline** `ShadowGenomeManager.initialize()` in two processes on a brand-new directory gives 28/40 available and 12 `initialization-error` (11 `database is locked`, 1 `disk I/O error`). The brand-new-file race therefore exists today at a comparable or higher rate. The plan does not introduce it.
- **Sequence edge case** (`emptyseq.out.txt`): a table emptied after inserts still yields `changes === 1` for the N3 `UPDATE sqlite_sequence`. An `INSERT ... SELECT` of zero rows creates the rebuild table's sequence row, so N3 does not turn an emptied table into a migration failure.

## Grounds

### G1 (specification-drift, coverage-gap): LD8's enumeration of reachable archive paths omits the manual-audit route

LD8 and the iteration history say that LD8 "enumerates every archive path reachable from the activated extension". LD8 states that `VerdictArbiter.evaluateEvent` is reached only through `SentinelDaemon.processSingleEvent`, "whose queue is filled only by the private `queueEvent` from chokidar". That is incomplete:

- `git show 9c70ad92:FailSafe/extension/src/sentinel/SentinelDaemon.ts | sed -n 121,128p`: `async auditFile(filePath)` calls `this.processSingleEvent({... source: 'manual', type: 'MANUAL_AUDIT', payload: { path: filePath } })`. It does not use the queue.
- `git grep -n "auditFile(" 9c70ad92 -- FailSafe/extension/src ':!FailSafe/extension/src/test'` finds these non-test callers:
  - `extension/commands.ts:290` (the Audit Current File command);
  - `genesis/chat/FailSafeChatParticipant.ts:118`;
  - `mcp/FailSafeServer.ts:73` (an MCP tool that external agents can invoke);
  - `genesis/GenesisManager.ts:206`;
  - `governance/CheckpointReconciler.ts:118`.

  The Dashboard and Sentinel webview templates also post an `auditFile` message (`DashboardTemplate.ts:95`, `SentinelTemplate.ts:133`).

These are the most reachable archive paths in production. A manual audit of a file that fails heuristics produces a non-PASS verdict, which `VerdictEngine.executeActions` sends to `archiveFailure`. The plan names none of them, and none of LD8's three grep patterns (`validateClaim(`, `archiveFailedVerdict(`, `evaluateEvent(`) can find them. The method traced callers of `evaluateEvent` but not callers of `processSingleEvent`.

The plan's conclusion survives. The `MANUAL_AUDIT` payload carries only `{ path }`, so `VerdictEngine` assigns `did:myth:system:watcher` (VerdictEngine.ts:85-88), and `extractPersonaFromDID` refuses it (ShadowGenomeManager.ts:669-671) before any insert. No reachable path carries a persona-valid DID, and the three-way activation proof remains justified. But #1154 required this enumeration as recorded evidence. A Locked Decision that claims completeness and is wrong would be sealed as the specification. The omitted paths are also exactly the ones that would become live archive paths if the owner later decides Q2 in favour of archiving system verdicts.

**Required:** amend LD8, and the iteration-history Q2 line, to:

- enumerate `SentinelDaemon.auditFile` and its non-test callers, with `git show ... | grep -n` citations;
- state that `auditFile` calls `processSingleEvent` directly with `source: 'manual'`, `type: 'MANUAL_AUDIT'`, `payload: { path }`, and so carries `did:myth:system:watcher`;
- add `processSingleEvent(` (or `auditFile(`) to the repository-wide grep list.

Q2's text should name the manual-audit paths beside the file watcher. No design, test, Razor or Definition of Done change is required.

## Grounds from #1154: closed

- **V1 closed.** `down` rebuilds without the FK and succeeds with foreign keys on (P1, D1). The rolled-back file is opened and written by a real baseline manager (D1). The limitation text is accurate. The FX331 0.0.0 rollback test now asserts `success`, four results and the remaining tables. That is achievable: P3b gives the chain 1.3.0, 1.2.0, 1.1.0, 1.0.0, all `success`. There is no production caller of `rollback(` (git grep, non-test: none).
- **V2 closed; the producer fix is sound.**
  - Writing `ledger_ref` NULL in stub mode is a truthful record, not a concealing fallback. In stub mode, `appendEntry` writes nothing and returns a synthetic `id: 0` with `entryHash: 'STUB_DISABLED'`, so no ledger entry exists to reference. The unavailability is reported where it originates: `LedgerManager` logs stub mode, and `isAvailable()` and `getDisabledReason()` expose it. The Shadow Genome row is real.
  - The owner's exclusion, mapping 0 to NULL *inside `ShadowGenomeManager`*, is respected. The decision is made at the producer, and any 0 that still reaches `archiveFailure` is refused loudly as `invalid`.
  - The pre-existing LOG text "Logged to ledger entry #0" is disclosed (Q5) and is not made worse.
  - **ESCALATE `sourceLedgerEntryId` consumers (grep):**
    - `VerdictRouter.ts:54` forwards it, and the existing Engines test pins that undefined is forwarded.
    - `L3ApprovalService.ts:122,298` copies it into the `L3_QUEUED` and decision payloads. In stub mode, the `L3_QUEUED` append is itself a stub.
    - `AuditResolutionProjector.ts:127-129` accepts only `typeof === 'number'`. A 0 would match no entry, because ids start at 1, and undefined yields null, so the projection is the same.
    - `ArchitectureIndexProposal.ts:422,476` filters on the architecture agent DID first, so it is unaffected.
    - No UI or webview file reads the field.

    The change is safe for every consumer.
  - The VerdictEngine test doubles return ids of 1 or more (`arbiterHarness.ts:27`, `VerdictEngine.test.ts:47`, `VerdictArbiter.artifact-hash.test.ts:53`, `Engines.test.ts:256`), so no existing assertion changes.
- **V3 closed.** P4, D2 and D3 hold, and real failures are still reported (D2). The plan accurately discloses the brand-new-file `SQLITE_BUSY` at `journal_mode` as pre-existing: the real baseline manager shows it at a comparable rate (`race-baseline.out.txt`). It occurs before any migration, is reported as `initialization-error` rather than concealed, and the next initialization succeeds, because the file is then in WAL mode. Fixing it would mean changing journal-mode setup, which is outside the FK defect. "Disclosed, pre-existing" is acceptable here. The Judge recommends an owned follow-up issue.
- **N1-N3 closed.** N1: FX329, FX331 and FX405 add the new paths. N2: disclosed in the boundaries. N3: the `changes === 1` check is specified, and the emptied-table edge case holds (see Probes).

## Section 4 (zero net growth)

razor736 at 9c70ad92 matches LD7. Note that it prints `wc -l` + 1:

| File | Lines | Functions over 40 | Other |
|---|---|---|---|
| ShadowGenomeManager.ts | 724 | `initialize` 87, `archiveFailure` 91, `classifyFailureMode` 43, `generateNegativeConstraint` 46 | |
| SchemaVersionManager.ts | 566 | none (`applyMigration` 35) | |
| VerdictEngine.ts | 402 | `executeActions` 126 | 1 nested ternary |
| ShadowGenomeManager.test.ts | 375 | none (suite wrappers only) | |
| SchemaVersionManager.test.ts | 197 | none (suite wrapper only) | |

The bounds are achievable and measurable:

- **`initialize`:** baseline lines 154-164 are exactly 11 lines, and they become one line, so -10.
- **`archiveFailure`:** +1 call and -1 comment (line 239), so net 0.
- **ShadowGenomeManager.ts:** +2 imports - 10 = 716.
- **SchemaVersionManager.ts:**
  - In `applyMigration`, comment lines 337, 339 and 342 and blank line 341 are removed (-4), and 1 comment line and the one-line re-check are added (+2).
  - The array grows by one element line, and the comma joins the existing `}` line.
  - One import line is added.
  - Net 0 for the file, and 33 for the function.
- **Test file:** the stub block (baseline 53-66, 14 lines) sits in `newManager`, outside every suite wrapper, so 375 becomes 361, within the bound of 362.
- **VerdictEngine:** line 313 becomes one line. The nested ternary is at lines 325-326, in the trust-outcome expression, and the plan leaves it unchanged. It is therefore pre-existing, not new. The new `if` sits inside a `try`, at depth 2, within the limit.
- **ESLint:** `.eslintrc.cjs` sets no `max-len`, `curly` or `brace-style` rule, so the one-line forms will lint.

## Other checks (no ground)

- **Citations, Definition of Done and CI Commands:** consistent. D4's "15 of 16 red" matches the 7 + 7 + 2 tests listed. The CI commands cover the change.
- **Checksum pin:** the checksum is a literal equal to `computeChecksum(SHADOW_GENOME_V1_3_DDL)`, and a test pins it. This is correct against accidental DDL drift, and `verifyMigrationIntegrity` compares stored rows against the literal.
- **Module cycle:** `ShadowGenomeMigration130.ts` needs only types from `SchemaVersionManager.ts`, which `import type` erases, so there is no runtime cycle.
- **Test quality:** the tests are functional, not presence checks:
  - real managers, real files and separate read connections;
  - Proxy fault injection;
  - a stale second connection;
  - a real stub-mode `LedgerManager` (`StubSecrets.throwGet` exists in `ledgerTestKit.ts:21`);
  - a real `VerdictEngine` with hardening on and a persona-valid `did:myth:scrivener:<hex>`, which passes `security.ts:78-80`.
- **Activation test:** proves the migrated schema in the bundled host, and runs under the `architecture-index` configuration glob `out/test/extension-arch/**/*.test.js`.
- **Advisory A1 (with the revision):** Feature Inventory Touches does not map `shadow-genome-activation.extensionHost.test.ts`. Add it beside FX331.

## Required Actions (iteration 3)

1. G1: amend LD8 and the iteration-history and Q2 text to enumerate `SentinelDaemon.auditFile` and its non-test callers, with citations and the DID they carry. Extend the grep list to `processSingleEvent(` or `auditFile(`.
2. A1: map the activation test in Feature Inventory Touches.

## Process note

On owner authorization 7 (`.failsafe/governance/evidence/issue-502/shadow/OWNER-OVERRIDE-AUTHORIZATION-7.md`, sha256 `41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819`), this gate's ai_provenance records `human_oversight: override`. The override covers only the attribution of the gate. No human reviewed this audit. The verdict is the independent AI Judge's own and is not changed by the override.
