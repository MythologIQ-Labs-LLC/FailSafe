# AUDIT REPORT: plan-ledger-473, iteration 1

**Tribunal Date**: 2026-12-23T01:33Z
**Target**: .failsafe/governance/plans/plan-ledger-473.md (sha256 cd19fd72bad658b43fddc7377432cabdc8196b4cc45f2b60f7c0d799ef863f5f)
**Baseline**: 1aa2466f
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent; it wrote none of the plan. No person reviewed this report.
**Human oversight**: none in this audit. Merge and release remain the owner's.

## VERDICT: VETO

## Summary

The code change is right, small and safe. All six faults are real. Seals, writer and verifier are untouched, and no decision, routing or L3 threshold changes. The veto rests on two points, both cheap to fix: (1) no planned test notices if the governance recorder seals a measured 0 as unknown, the very fault class of the lane, on a line the plan edits; (2) the published contract text would say that a number is a score, while writers left as they are still record fixed or default numbers for actors that have no score.

## Checks run (own copy /tmp/judge/ledger-473, Linux, Node 22, real SQLite)

- Author's reproduction: 20 wrong on the baseline, 0 with the prototype. Full tsc clean. ESLint clean on the changed folders.
- LedgerTrustValues T1 to T8: 8 of 8 fail on the baseline, 8 of 8 pass with the prototype.
- Seal input: 15 appends (undefined, null, 0, -0, 1e-320, 0.35, 0.42, 1, NaN, +/-Infinity, -1, 2, "0.5", "x") with one fixed clock and secret give byte-identical rows, hashes and signatures in both builds. Each build's verifier accepts the other build's ledger, in both directions.
- v1 and v2 rows from the golden file stay byte-identical and verify. The five excluded files have no diff in the prototype.
- For the same governance event of an agent without a record, the seal input does change (NULL instead of 0). It is a new row, and the plan states it.
- VerdictEngine: getTrustScore feeds only agentTrustAtVerdict. determineDecision, executeActions and VerdictRouter do not read it. Same decision and same actions in both builds for a known, a zero, an unseen and a system agent. Its consumers are the L3 request, two percentage displays and the ledger row.
- Suites (ledger, L3, verdict, contracts, exporter, recorder, intent decision, architecture routes): 359 pass, 5 fail. Four are the assertions the plan names; the fifth, LedgerHostWiring, needs a VS Code host. governanceAdapter: 1 fail, also named.
- Mutations: append result from the request is caught (T1); verdict fallback null is caught (FX346); recorder "score || undefined" is NOT caught (finding 1).
- Consumers: every reader of getRecentEntries, getEntriesByType, getEntriesByAgent, getEntryById and findEntriesContaining was read or type-checked. None reads the trust value. No missed ledger sibling of || 0, || null or || 0.35. The exporter and the archive have no caller that starts them.
- All five plan lints exit 0. Issue #473 and all its comments were read.

## Findings

### 1. The recorder can lose a measured 0 and every planned test stays green (HIGH, blocks)
Evidence: with `getTrustScore(...)?.score || undefined` in LedgerRecorder, an agent whose record says 0 is sealed as NULL. The only tests that fail are the two the plan rewrites to expect "no value", so after the change nothing fails. T5 covers only an unknown agent; the other recorder tests use 0.42 and 0.95. A wrong value here is sealed for good, and D1 claims the opposite.
Smallest fix: in T5, also record a decision for an agent with a real score of 0 (as T6 builds one) and expect 0 in SQL. Say that this half passes today and guards the edited line.

### 2. The published contract text would be untrue for new rows (MEDIUM, blocks)
Evidence: LD1 and Phase 2 have the schema say "null is unknown and 0 is a score", and the README row names limits on OLD rows only. After the change new rows still hold: 0 for the install confirmation (installAuthorization.ts:151), the architecture index (ArchitectureIndexBootstrap.ts:53), Open Design (OpenDesignRoute.ts:79) and Bicameral drift (DriftToL3Mediator.ts:62); 0.35 for each Sentinel row of the file watcher or an unregistered agent; 0.9 or 0.7 from triage confidence. For one unregistered agent, one build wrote NULL in the governance row and 0.35 in the Sentinel row. "Left open" 1 admits this inside the plan, but a reader of schema 1.3 or bundle 3 would not learn it.
Smallest fix: have the schema description, README row, type comment and wiki line say: null means no value was recorded; a number is what the writer recorded, and for system actors and agents without a record it can be a fixed or starting value, not a measurement. Narrow LD1, LD6 and D1 in the same way. No code change and no owner decision needed.

### 3. Recorder rule and its origin (LOW, does not block)
Storing NULL when no record exists is acceptable here: it invents nothing, NULL is the column's existing "unknown", and no decision reads it. It is not reserved to the owner. But comment 7427854319 kept the explicit zero "pending separate adjudication", so LD3 should cite that and let this audit answer it, and the owner should be told. Leaving 0.35, the fixed 0 and 0.9/0.7 to the owner is right.

### 4. Reach of F3 is understated (LOW, does not block)
Editor saves are evaluated as "vscode-user" (GovernanceRouter.ts:187), which nothing found here registers. Most editor governance rows will therefore have no trust value. Say so in "What a user notices" and the changelog.

### 5. Export wording (LOW, does not block)
Nothing starts the export or archive today, so the changelog must not present it as something a user does. The comment above exportBundle should explain version 3 as it explains version 2.

### 6. Infinity (LOW, does not block)
A stored Infinity (only from a forged or faulty write) becomes null in JSON and so reads as "unknown" in the bundle and archive. Same bytes as today; one line under limitations is enough.

## Answers to the special questions

- Schema 1.3 is needed: 1.2 refuses null. Field required, range and closed enum are kept. The clash with plan-v610-463 is named and has a rule. CONTRACT_VERSIONS 1.3.0 is right.
- Bundle version 3 is needed: the meaning of 0 changed for a reader of version 2. No reader of version 2 exists in the repository; outside readers cannot be checked.

## Conditions for the implementation

- Findings 1 and 2 are in the plan and re-audited first.
- Empty diff for LedgerSeal, LedgerVerifier, LedgerWriter, LedgerAnchor and LedgerSchemaManager. The two over-limit files do not grow.
- The two renamed tests no longer say "falls back to 0.0". The FX346 test stays as it is.
- Ledger entries and the BACKLOG number are settled at integration (stated condition, not a finding).

## Not run

Installed VS Code, SecretStorage of an operating system, Windows, macOS, ARM, the full test suite, the packaged build, and two processes writing at once (the writer is unchanged).

## Disposition

VETO of iteration 1. Return to the author for plan iteration 2 with findings 1 and 2; findings 3 to 6 are recommended in the same pass. No implementation until a PASS.
