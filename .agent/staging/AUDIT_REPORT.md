# AUDIT REPORT

**Date**: 2026-12-02T03:13:15Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 14 (sha256 cab58c8d3c1a4ea9e43143dd9e35edcf6519f2903ecf0a1539ecefdf17fb4077, equal to plan-iter14.json plan_sha256)
**Session**: `2026-11-26T0731-e7a823`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B; audit_risk_score option_b_required: true, high-citation-surface). Solo: Codex not installed on this host; codex-plugin capability shortfall emitted.

## Verdict: VETO

Categories: specification-drift, test-failure, infrastructure-mismatch, ghost-ui.

## Preflight and step results

- governance-health skill-entry: 8/8 OK.
- Step 0.3 plan_iteration_status_lint: rc 0.
- Step 0.4: plan hash differs from iteration 13 (b1f80dbf...), so no short-circuit.
- Step 0.5: `check` None; `check_session_total` fired (session-total, count 4). Owner override 2c8a58bf covers this plan's cycle count.
- Prompt injection: rc 0. Three pre-existing `<script` code-span WARNs in docs/META_LEDGER.md; the plan has none.
- Diff against plan-iter13.md: confined to the iteration number, non_goals, the history paragraph, open question (h), decisions 17-20, LD12, LD23, LD30, LD34, T4.26, Q1, the Phase 1/2/4 D4 clauses, four Feature Inventory rows and two CI Commands lines. Nothing else changed. Decisions 1-20 are not reopened.

## Findings

### V83 (specification-drift): the evidence-host amendment is incomplete and contradicts itself
The history paragraph says "LD23 and the Phase 2-5 evidence clauses below follow" decision 19. Three passages do not:
- (a) Decision 16 still says "This program plan uses `failsafe-qual` for the Windows real-runtime evidence of Phases 2-4 as its own planning choice". PR-1 decision 19 supersedes "the VM-evidence parts of decisions 14, 16, 17 and 18".
- (b) The Phase 4 "Real-runtime evidence (owner decision 11)" bullet still names the host: "`failsafe-qual`, decision 16, on the branch that has the staged Python". This is the same pattern as PR-1 V82 and SG #381.
- (c) LD23 now lists "a GitHub-hosted Windows runner" as an allowed host. The same LD keeps "no hosted CI runs them (budget rule)". No workflow is declared that would run `test:runtime` on a hosted runner.
- (d) Phase 2 D4 still cites "as in the PR-1 plan's LD21". PR-1 marks LD21 as superseded by LD22.

Remediation: restate (a), (b) and (d) under PR-1 decision 19 and LD22. Make LD23's host list consistent with its budget sentence, either by naming the owner-dispatched path or by dropping the hosted runner. Then grep the whole plan for `failsafe-qual`, `LD21` and `qualification VM`.

### V84 (specification-drift, test-failure): LD34's scope and T4.26 contradict LD12's route table
LD12 marks hosted `governance-health` and hosted `ledger-verify` unsupported, and native `ledger-verify` unsupported. The router returns `UNAVAILABLE` before dispatch for any unsupported route. As a result:
- A hosted usage-exhausted 429 can only arise on `gate-validate`, which never fails over. Hosted failover is unreachable.
- `ledger-verify` is routed to no Qortara surface. LD34's statement "`governance-health` and `ledger-verify` can fail over" is false for `ledger-verify` on every surface.
- T4.26 asserts a success case that is impossible: a hosted 429 on `ledger-verify`.
- The only reachable path has no test case: native `governance-health` (`qortara_status`) returning the exact error code and failing over to embedded `governance-health` paired with `ledger-verify`.
- There are no native negatives: a near-miss code, a substring of the code, and a generic tool error.

Remediation: restate the LD34 scope per surface from the LD12 table. Rebase T4.26's positive case on native `governance-health` and add native negatives. Keep a hosted case that shows `gate-validate` never fails over.

### V85 (specification-drift): the failover window is not bound to LD30 or the router's availability checks
"Duration" routes later requests to embedded until the reset time or until the operator re-checks the surface. The plan does not do any of the following:
- Key that state to the surface's generation and identity.
- Void the state on a generation increment: an LD13 setting change, reconnect, a hosted identity change, revoke, or loss of qualification.
- Order the failover check after the router's absent/inactive/unqualified/revoked `UNAVAILABLE` checks.

So a surface that becomes inactive or unqualified during the window keeps getting embedded results. That contradicts LD34's own sentence "an inactive or unqualified surface ... never fails over", and it reopens the unavailable-to-result path LD12 forbids. T4.26 has no case for this.

Remediation: bind the state to `{surface, generation, identity}`, void it on any generation increment, apply LD12's availability checks first, and add T4.26 cases for each.

### V86 (infrastructure-mismatch): the LedgerRecorder cannot record the specified event
At d851947c, `FailSafe/extension/src/governance/adapters/LedgerRecorder.ts` exists (80 lines). It exposes only `record(request: DecisionRequest, policyResult: PolicyResult, nonce)`, which writes `GOVERNANCE_RESUMED` or `GOVERNANCE_PAUSED`. It returns `undefined`, without raising, when `enableLedger` is false or when the append fails.
- `LedgerEventType` (`src/shared/types/ledger.ts`) is a closed union with no failover member.
- Neither file is in Phase 4 Affected Files.
- The plan does not say what happens when the record is disabled or fails. Decision 20 requires the switch to be recorded, and a silent drop is OWASP A04.

The SOA ledger target is correct under LD31: it is not a second META_LEDGER writer.

Remediation: declare a new recorder method and a new `LedgerEventType` member as Affected Files, and define the result when recording fails or is disabled. Either the failover does not occur, or the result discloses that it was not recorded. Add both cases to T4.26.

### V87 (ghost-ui): the visibility promises have no implementation surface
- `ProviderResult { decision, providerId, detail, evidenceRef? }` has no `failoverFrom`, `failoverReason` or reset-time field.
- `router.ts` is a stateless `route(...)`, and no module owns the failover state.
- The `governance-provider-tile.js` and readiness-panel Affected Files entries, and T4.24, do not mention failover.
- The "operator re-checks the surface" action is not among the declared commands ("the three commands").

Remediation: declare these fields, the state owner, the tile and readiness rendering with tests, and the re-check command (or remove that trigger).

## Confirmations
- LD34's signal verification is otherwise tight: an exact code from the reviewed route table, never a substring; the admitted, current-generation session; unusable until a qualification record pins it (open question (h)).
- A denial, timeout, 401, 403, rate-limit 429, invalid response, embedded blocked or refused, and Qortara retry each keep their LD12 value. No Qortara result is converted into another value.
- LD30's 429 clause and the non_goals line are consistent with LD34.
- Q1 keeps a feasible precondition: the PR-4 plan may choose any environment that passes the absence checks.

## Notes (non-blocking)
- N153: Q1's default choice still involves operating `failsafe-qual`. The PR-4 plan should confirm that this does not depend on the credential that decisions 17-18 described.
- N154: Codex is not installed locally; the codex-plugin shortfall is recorded.
- N155: The session-total escalation (4) is covered by override 2c8a58bf.
- N156: The ledger canary WARNs are pre-existing code spans.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
This is the first VETO of this plan since iteration 13 passed. The V83 pattern repeats SG #381 (a superseded decision is still named outside the edited section).

## Disposition
VETO. Governor: amend the plan text for V83-V87, then re-run /qor-audit as iteration 15.
