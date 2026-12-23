# Plan: keep an unknown trust value, a measured 0 and any other score apart (#473, B298)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L3
**Baseline**: `fad6546e` (current main; same tree as `1aa2466f`)
**Branch**: `fix/ledger-473`

This plan is written before the change. No product line or test in the repository is changed until it has a PASS. The complete change, with tests and documents, is prepared outside the repository as one patch, `/tmp/lanes/ledger-473/iter3/full.patch`; it applies cleanly to the baseline. After a PASS the work is applying it and settling the B-NEW number.

## Changes since iteration 2

The audit of iteration 2 (VETO) found one false sentence and nothing wrong with the code. Only text changes: the contracts README, both changelogs, the backlog item and this plan. Product code and tests are byte-identical to iteration 2.

- **Finding 1, the file watcher (blocked).** The README said that a decision on one of the watcher's L3 items gives it a trust record. It cannot: `updateTrust` refuses the watcher's name and throws, no record is made, and its next verdict is 0.35 again (run again, `iter3/watcher.out`). The README now says "The file watcher is always such an actor." In both changelogs, in B-NEW and in "Left open" 1, "usually also the file watcher" became "such as the file watcher".
- **Finding 2, the fault behind it.** It exists on the baseline and is not touched. "Left open" 4 names it, for an item or issue of its own at integration.
- **Finding 3, install confirmations.** The same writer also records adapter removal and the terminal command for AGT. The README, the changelogs, B-NEW and "Left open" 1 now name installs, removals and the terminal.
- **Finding 4, probation floor.** The README adds that a registered agent's score stays at 0.35 or more in its first 30 days (`TrustEngine.ts:153`).

## Changes since iteration 1

The audit of iteration 1 (VETO) found the code change right and two gaps. The product code is the same as in iteration 1, apart from comments.

- **Finding 1, a measured 0 in the recorder (blocked).** T5 now also records a decision of an agent whose real score is 0 and expects 0 in SQL. That half passes today and guards the edited line. With `|| undefined`, `|| null` or `?? 0` in `LedgerRecorder.ts:54`, T5 now fails (run, `iter2/mutations.txt`).
- **Finding 2, contract text untrue for new rows (blocked).** The schema description, the README, both type comments, the wiki, the changelogs and LD1, LD6 and D1 now say: null means no value was recorded; a number is what the writer recorded and can be a fixed or starting value. The README lists each such value, and T9 runs the writers and checks that the README names what they record. A sentence on the file watcher that was added here was false; iteration 3 corrects it.
- **Finding 3, origin of the recorder rule.** LD3 names the comment that left it open. It is listed for the owner's information.
- **Finding 4, reach of F3.** "What a user notices", the changelogs, the extension README and one wiki line now say that editor saves are normally recorded without a trust value.
- **Finding 5, export wording.** The changelog says that no command creates the bundle today; the comment above `exportBundle` explains version 3.
- **Finding 6, Infinity.** Named under limitations and in the README.

**boundaries**:
- limitations: a NULL in a row written by v6.0.6 or earlier can be a lost 0, because those writers stored 0 as NULL; a 0 that a governance decision sealed in v6.0.7 to v6.0.13 can mean "no trust record"; a Sentinel row with 0.35, or an L3 row that follows from it, can be a real 0. None of these can be told apart later, and no row is corrected. A stored Infinity, which only a faulty or forged write leaves, becomes null in JSON, as today. New rows can still hold a fixed or starting number ("Left open" 1). Tested with real SQLite on Linux under Node, not in an installed VS Code or on another platform
- non_goals: changing any trust score, threshold, stage, approval rule or enforcement decision; changing what the trust engine starts an agent with
- exclusions: any change to `LedgerSeal.ts`, `LedgerVerifier.ts`, `LedgerWriter.ts`, `LedgerAnchor.ts` or `LedgerSchemaManager.ts`; any rewrite, migration or new seal of a stored row; version bump, tag or publication

## Open Questions

None for this change. Decisions left to the owner are listed under "Left open".

## Reproduction (today's compiled code, real SQLite)

`/tmp/lanes/ledger-473/repro.cjs`, output `repro-today.txt`: 20 wrong values. Output with the change below in a scratch copy, `repro-candidate.txt`: 0 wrong.

- **The reported writer fault is gone.** `LedgerWriter.ts:74` stores `?? null` since v6.0.7. 0 is stored and sealed as 0, unknown as NULL, and v3 seals tell them apart. The issue text describes v6.0.6 and earlier.
- **F1 Reader.** `LedgerManager.ts:384` gives 0 for NULL, and `LedgerManager.ts:279` answers an append with 0 when it stored NULL. The genesis row, every row without a score and a NaN are given out as "trust 0" by all readers, the archive (`LedgerRetentionPolicy.ts`) and the compliance bundle.
- **F2 Old rows.** Three of the five rows written by the real v6.0.5 and v6.0.6 writers hold NULL and are read as 0. They verify and stay byte-identical, today and after the change.
- **F3 Governance decision.** `LedgerRecorder.ts:54` seals 0 for an agent that has no trust record. This is the same mix-up made permanent in the row.
- **F4 Sentinel verdict.** `VerdictEngine.ts:103` uses `|| 0.35`. An agent past its 30 probation days whose real score fell to 0 is sealed as 0.35 in the audit row, and the L3 approval request says 35% trust.
- **F5 Stub mode.** `LedgerManager.ts:240` has the same `|| 0` in the entry a disabled ledger returns.
- **F6 Contract.** `ledger_entry.json` 1.2 refuses null, and `CONTRACT_VERSIONS` in `contracts/index.ts` still says 1.0.0.

## Locked Decisions

- **LD1 Read what is stored.** The mapper and the append result return `row.agent_trust_at_action` unchanged. The type becomes `number | null`: null is "no trust value was recorded"; a number is what the writer recorded. A number is not always a measured score, and the contract text says so and lists the fixed and starting values. The append result uses the stored row, not the request, so NaN is null there too.
- **LD2 Seals and rows.** Seals and verification work on the raw row and never on `LedgerEntry`, so they are not touched. Delivery evidence, delivery review and the intent decision also read raw rows. Acceptance includes an empty diff for the five excluded files.
- **LD3 Recorder.** No trust record gives no value, stored as NULL. The value is written after the decision is made and nothing reads it back, so no decision changes. The two tests that pin 0.0 are changed to pin "unknown"; this is the behaviour the issue asks for, not a weaker check. Issue comment 7427854319 kept the explicit 0 "pending separate adjudication"; the audit of iteration 1 answered it: storing no value is acceptable here, because it invents nothing and no decision reads it. The owner is told.
- **LD4 Verdict.** `||` becomes `??`. A measured 0 stays 0. An agent without a record keeps 0.35, the documented starting score, which FX346 pins and `approval.json` needs as a number.
- **LD5 Contract version.** `ledger_entry.json` goes 1.2 -> 1.3 with a row in the README's migration table. The field stays required and its range stays 0 to 1. The schema is 1.2 today, so 1.3 is free; plan-v610-463-embedded-governance also names 1.3 for an event that is not built, and the later of the two takes 1.4. `CONTRACT_VERSIONS.ledger_entry` becomes 1.3.0.
- **LD6 Bundle version.** The compliance bundle's `schemaVersion` goes 2 -> 3, as it did when the integrity field changed. In version 3 an entry has what its row holds, so null means no value was recorded; in version 2 a 0 could mean that too. A number has the same limits as in LD1. The archive file is a bare array without a version and keeps that form.
- **LD7 Size.** `LedgerManager.ts` (522 lines) and `VerdictEngine.ts` (402) are over the limit and do not grow. New tests go to a new file, because the existing suites are over the limit too.
- **LD8 Credit.** The reader and contract parts follow the candidate in the issue comments of 2026-12-04 and 05. They were checked again here on today's code, with the repository's own AJV and a full `tsc -p ./`. F3 is a point those comments left open; F4 and the `CONTRACT_VERSIONS` drift are new.

## Consumers checked

The widened type compiles in the whole extension with no other edit. No in-tree reader uses the entry's trust value: Home, Reports, KPI, Ledger Viewer, Hub snapshot, audit resolution, verdict replay, mode history and the architecture index read other fields. The trust engine, stages, influence weight and quarantine read the `agent_trust` table, never the ledger. There is no L3 threshold on this value; `L3ApprovalRequest.agentTrust` stays a number. `LedgerQueryAPI` returns raw rows and already gives null. The archive and the bundle have no command or route that starts them today.

Other `||` and `??` in the same writer and reader: `sentinelConfidence` keeps 0 and leaves NULL out (correct); empty text stays empty; `payload` NULL is read as `{}` and `gdpr_trigger` NULL as false. The last two have no third meaning in the contract and stay.

## Phase 1: tests first

### Affected Files

- `FailSafe/extension/src/test/qorelogic/LedgerTrustValues.test.ts` - NEW, 200 lines
- `FailSafe/extension/src/test/governance/LedgerRecorder.test.ts` - the "null trustScore falls back to 0.0" case now expects no value
- `FailSafe/extension/src/test/governanceAdapter.test.ts` - the "falls back to 0.0 trust score for unknown agent" case now expects no value, and that the entry was recorded
- `FailSafe/extension/src/test/contracts/fixtures.match.test.ts` - the two older version checks also accept 1.3, as was done for 1.2; T7 pins 1.3 exactly
- `FailSafe/extension/src/test/governance/ComplianceExporter.test.ts` - C1 expects bundle version 3

### Changes

The new suite and the four updated files are run against today's code first and the failures are recorded. Done in a scratch copy: 12 failures (T1 to T9 and the three changed cases below that pin a new value) on today's code, 0 with the change. `fixtures.match.test.ts` passes on both.

### Unit Tests

All nine fail on today's code and pass with the change (both run in scratch copies). All but T8 use a real `LedgerManager` on a temporary SQLite file.

- `LedgerTrustValues.test.ts` T1 - omitted, 0, 0.42 and NaN come back as null, 0, 0.42 and null from the append result and from all readers; the genesis row is null
- `LedgerTrustValues.test.ts` T2 - rows from the real v6.0.5 and v6.0.6 writers read as stored, keep every byte and verify
- `LedgerTrustValues.test.ts` T3 - the archive file and the compliance bundle keep the values apart; no stored row or seal changes; the chain verifies
- `LedgerTrustValues.test.ts` T4 - a disabled ledger returns the same values in its stub entry
- `LedgerTrustValues.test.ts` T5 - with a real trust engine, a decision of an agent without a record is sealed as NULL, and one of an agent with a real score of 0 as 0; the chain verifies
- `LedgerTrustValues.test.ts` T6 - a real score of 0 is 0 in the verdict and in the sealed audit row
- `LedgerTrustValues.test.ts` T7 - persisted entries validate against schema 1.3; a missing value, -0.1, 1.1 and "0" are refused; the description says what null and a number mean; the README names the migration
- `LedgerTrustValues.test.ts` T8 - `CONTRACT_VERSIONS` equals the version each schema declares
- `LedgerTrustValues.test.ts` T9 - install confirmation and architecture proposal record 0, a Sentinel verdict without a trust record 0.35, a new agent starts at 0.35, a tier 3 evaluation records 0.9 or 0.7, and the README names each of these values

## Phase 2: the change

### Affected Files

- `FailSafe/extension/src/qorelogic/ledger/LedgerManager.ts` - three expressions
- `FailSafe/extension/src/shared/types/ledger.ts`, `FailSafe/extension/src/contracts/types.ts` - `agentTrustAtAction: number | null`
- `FailSafe/extension/src/contracts/ledger_entry.json`, `FailSafe/extension/src/contracts/README.md`, `FailSafe/extension/src/contracts/index.ts` - version 1.3
- `FailSafe/extension/src/governance/adapters/LedgerRecorder.ts`, `FailSafe/extension/src/sentinel/engines/VerdictEngine.ts`, `FailSafe/extension/src/governance/ComplianceExporter.ts` - one expression each
- `docs/BACKLOG.md` - B298 done; one new item for "Left open" 1
- `docs/FEATURE_INDEX.md` - the rows below
- `docs/wiki/Ledger-Checkpoints-and-Integrity.md` - the schema listing says what NULL and a number mean in `agent_trust_at_action`
- `docs/wiki/QoreLogic-Governance-Layer.md`, `FailSafe/extension/README.md` - one line each: a decision has a trust score only if FailSafe has a trust record for the actor
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - Unreleased, Fixed: one entry for users, one for programs that read the formats

### Changes

- `LedgerManager.ts:384`: `row.agent_trust_at_action`; `:279`: `row.agent_trust_at_action`; `:240`: `Number.isNaN(request.agentTrustAtAction) ? null : request.agentTrustAtAction ?? null`
- `ledger_entry.json`: `"type": ["number", "null"]`, `$schema-version` 1.3, and a description that says null means no value was recorded and a number can be a fixed or starting value
- `LedgerRecorder.ts:54`: the `?? 0.0` is removed. `VerdictEngine.ts:103`: `||` becomes `??`. `ComplianceExporter.ts:106`: `schemaVersion: 3`
- The README row says that a 1.2 validator refuses entries with null, and a new section "Reading `agentTrustAtAction`" lists the fixed and starting values, the three limits on old rows and the Infinity case

What a user notices:
- In a compliance bundle or archive, which no command or route creates today, an entry without a trust score shows `null` instead of 0. A program that expects a number there must accept null. Archiving the same old rows again gives a file with a different hash. Files written before the change are not touched.
- A new governance decision by an agent without a trust record is stored with no trust value instead of 0. Editor saves are evaluated as `vscode-user` (`GovernanceRouter.ts:187`), and nothing gives that actor a record, so most editor governance rows will have no trust value.
- For an agent whose score really is 0, the Sentinel record and the L3 approval show 0% instead of 35%. What is allowed or escalated does not change.

### Unit Tests

- `LedgerTrustValues.test.ts` T1 to T9 pass, and the four updated files pass
- `LedgerManager.test.ts`, `LedgerVerifier.test.ts` and `LedgerSeal.test.ts` pass unchanged - seals and verification are the same

## Left open

1. Invented scores written as measured: `L3ApprovalService.ts:221` records 0.9 or 0.7, taken from the triage confidence, as the agent's trust (reproduced: `L3_QUEUED`, agent `system`, 0.9); an actor without a record, such as the file watcher, is recorded as 0.35 by Sentinel; the Console install, removal and terminal confirmations, the architecture index, Open Design and Bicameral drift record a fixed 0. The contract text now says so. What these should say is an owner decision, because the L3 request needs a number.
2. Owner decision already named on the issue: whether a partial seal may pass the release gate with a warning.
3. #473 stays open for the installed VS Code, SecretStorage, other platforms and the independent witness (#467).
4. An existing fault, found by the audit of iteration 2 and not changed here: `updateTrust` accepts only names of the form `did:myth:<persona>:<hex>`. For any other actor (the file watcher, `system`, the MCP agent, `bicameral-mcp`, the architecture index) `processL3Decision` writes the L3_APPROVED or L3_REJECTED row and then throws. The request stays in the queue, `qorelogic.l3Decided` is not sent, the caller gets an error, and a second try writes a second decision row (`iter3/watcher.out`). It needs its own backlog item or issue and its own lane.

## Feature Inventory Touches

- FX248, FX968 (`LedgerTrustValues.test.ts` T1, T2, T4, T7 to T9 added), FX303 (T5; "unknown" instead of "fallback 0.0"), FX308 (T3; bundle version 3), FX324 (T3), FX346 (T6). No new row.

## Definition of Done

### Deliverable: trust values

- **D1**: what a row holds (no value, 0 or another number) reaches every reader, the archive and the compliance bundle unchanged; a measured 0 is recorded as 0 by the governance recorder and by Sentinel; the contract text does not present every number as a measured score.
- **D2**: schema 1.3, bundle version 3 and the TypeScript types agree; T7 and T8 hold them together; T9 holds the README to the values the writers record.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the listed tests pass, the whole extension compiles and lints, and `git diff` is empty for the five excluded ledger files.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile and copy the schemas
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/qorelogic/LedgerTrustValues.test.js out/test/qorelogic/LedgerManager.test.js out/test/qorelogic/LedgerVerifier.test.js out/test/qorelogic/LedgerSeal.test.js out/test/qorelogic/LedgerExtras.test.js out/test/governance/ComplianceExporter.test.js out/test/governance/LedgerRecorder.test.js out/test/sentinel/VerdictEngine.test.js "out/test/contracts/*.test.js"`
- `cd FailSafe/extension && npx mocha --ui bdd --exit out/test/governanceAdapter.test.js`
- `cd FailSafe/extension && npm run lint`
