# AUDIT REPORT: plan-ledger-473, iteration 2

**Tribunal Date**: 2026-12-23T02:20Z
**Target**: .failsafe/governance/plans/plan-ledger-473.md (sha256 8532c484eb08417bb12f92b13c34912dfb2bfeba867576bdb7eb834e9ca63b59)
**Patch**: /tmp/lanes/ledger-473/iter2/full.patch (sha256 baefabbd6512fc4f84ef83c73477fe8eb5ed57c981f2fb9067713c1fe984c6b9)
**Baseline**: fad6546e
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent; it wrote none of the plan or the patch. No person reviewed this report.
**Human oversight**: none in this audit. Merge and release remain the owner's.

## VERDICT: VETO

## Summary

The product code is right and I found nothing wrong with it. Seals, writer and verification are unchanged, stored rows of every seal version verify, and the recorder gap of iteration 1 is closed. One thing blocks: the revision added a new sentence to the published contract README that is false in the code. It says a decision on one of the file watcher's L3 items gives the watcher a trust record. It cannot. The decision throws instead. This is the same class as blocking finding 2 of iteration 1 (contract text untrue for new rows). The fix is a few words; no code changes.

## Checks run (own copies under /tmp/judge/ledger-473-i2, Linux, Node, real SQLite)

- The patch applies cleanly to fad6546e and touches only files the plan names. tsc clean on baseline and candidate. ESLint clean on the changed files. git diff --check clean. Both changelogs have the same Unreleased text. The five excluded ledger files have an empty diff. LedgerManager.ts (522) and VerdictEngine.ts (402) did not grow. The new test file has 200 lines.
- New and neighbouring tests: 192 pass, 0 fail (1 pending) and governanceAdapter 4 pass with the patch. The new tests on baseline product code: 12 failures (T1 to T9 and the three changed cases), as the plan says.
- Further neighbours, file by file (L3 approval, trust, audit resolution, verdict, release gate, provenance, architecture route): the same results in both builds, including one failure in VerdictArbiter.llm-egress that the baseline has too.
- Seal input: 15 appends (undefined, null, 0, -0, 1e-320, 0.35, 0.42, 1, NaN, both infinities, -1, 2, "0.5", "x") with a fixed clock and secret give identical rows, hashes and signatures in both builds, on a fresh ledger and on one with the golden v1 and v2 rows (3 v1, 2 v2, 16 v3). Each build verifies the other build's ledger, in both directions. Changing a stored NULL to 0 is detected.
- Earlier attack repeated: "|| undefined", "|| null" and "?? 0" in the compiled recorder each fail T5.
- Every append call in the product code was listed and compared with the README's list, and the main ones were run (Sentinel, recorder, tier 3, L3 decision). Tags v6.0.5, v6.0.6, v6.0.7 and v6.0.13 were read for the three statements about old rows; all three hold.
- The five plan lints exit 0.

## Earlier findings

- Finding 1 (recorder can lose a measured 0): closed at its cause.
- Finding 2 (contract text untrue for new rows): closed for null, 0, 0.35 and 0.9/0.7. Reopened in one new sentence, below.
- Findings 3 to 6: done.

## Findings

### 1. The contract README says something about the file watcher that cannot happen (MEDIUM, blocks)
Text: contracts/README.md, "The file watcher is such an actor until a decision on one of its L3 items gives it a record." The plan calls it "one more exact point" (Changes since iteration 1, finding 2).
Evidence: L3ApprovalService.ts:309 calls updateTrust, which tries to register the actor. registerOrGetAgent (TrustPersistence.ts) calls checkPersonaAssignmentRestriction, which refuses every DID that is not did:myth:(scrivener|sentinel|judge|overseer):<hex>. The watcher is did:myth:system:watcher. Run with a real ledger, TrustEngine and L3ApprovalService, for APPROVED and REJECTED: it throws "Persona assignment rejected: Invalid DID format", no trust record exists afterwards, agent_trust has 0 rows, and the next watcher verdict is again 0.35. The check is present in each release tag sampled from v1.0.7 to v6.0.4 and on main, and there is no other insert into agent_trust.
Effect: a reader of schema 1.3 would take watcher numbers written after an L3 decision for measured ones. They are always the fixed 0.35. "Usually also the file watcher" in both changelogs, in backlog item B-NEW and in "Left open" 1 repeats the error in a softer form.
Smallest fix: in the README, "The file watcher is always such an actor." In both changelogs and B-NEW, "usually also the file watcher" becomes "such as the file watcher". Correct the plan in the same two places. No code change. Optional: T9 decides a watcher item and asserts that getTrustScore stays undefined.

### 2. Existing fault behind finding 1, outside this lane (does not block; must be reported)
For every actor outside that DID pattern (file watcher, "system", did:failsafe:agent:mcp, bicameral-mcp, did:failsafe:agent:architecture-index), processL3Decision writes the L3_APPROVED or L3_REJECTED row and then throws. The item stays in the queue, qorelogic.l3Decided is not emitted, and the caller gets an error. Trying again writes another decision row. Reproduced on the unchanged baseline: /tmp/judge/ledger-473-i2/watcher.cjs. The service tests use a stub trust engine, so they do not see it. It needs its own backlog item or issue and its own lane; do not fix it here.

### 3. "Install confirmations" is narrower than the writer (LOW, does not block)
recordOperatorAction also records adapter removal and the terminal prefill with 0. "Console install and removal confirmations" would be exact.

### 4. The probation floor is not named (LOW, does not block)
In an agent's first 30 days the trust engine holds its score at 0.35 or more, so 0.35 in later rows of a registered agent can be the floor. One clause would help.

## Conditions for the implementation

- Finding 1 is corrected in the patch and the plan. The re-audit can be limited to the text difference if the product code and tests stay byte-identical.
- Empty diff for LedgerSeal, LedgerVerifier, LedgerWriter, LedgerAnchor and LedgerSchemaManager.
- Finding 2 is recorded in the backlog or as an issue at integration.
- Ledger entries and the BACKLOG number are settled at integration (stated condition, not a finding).

## Not run

Installed VS Code, SecretStorage of an operating system, Windows, macOS, ARM, the full test suite, tests that need the vscode module (intentDecision, AgentConfigInjector), the packaged build, two processes writing at once (the writer is unchanged).

## Disposition

VETO of iteration 2. Return to the author for a text-only iteration 3.
