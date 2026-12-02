# AUDIT REPORT

**Date**: 2026-12-02T03:43:08Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 16 (sha256 8fd8f1c7c48fd7cdd7be31cc7236d09cc31f765ebf804b9185883a4f409bb4e6, equal to plan-iter16.json plan_sha256)
**Session**: `2026-11-26T0731-e7a823`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B; audit_risk_score option_b_required: true, high-citation-surface). Solo: Codex is not installed on this host, so the codex-plugin capability shortfall was emitted.

## Verdict: VETO

Categories: infrastructure-mismatch, coverage-gap.

## Preflight and step results

- governance-health skill-entry: all OK.
- Step 0.3 plan_iteration_status_lint: rc 0.
- Step 0.4: the plan hash differs from iteration 15 (a0747fed...), so there is no short-circuit.
- Step 0.5: `check` returned None. `check_session_total` fired (session-total, count 4); owner override 2c8a58bf covers it.
- Prompt injection: rc 0. The `<script` code-span WARNs are pre-existing in docs/META_LEDGER.md; the plan has none.
- Step 0.6 lints (WARN-only): plan_test_lint and plan_feature_tdd_lint are clean. plan_grep_lint reports 36 citation WARNs. Two touch iteration-16 text: `deliveryReview.ts:63` at d851947c, and `intentDecision.ts:79` at 938ed119, which is pre-existing. Hand re-check: `deliveryReview.ts:63` holds `DELIVERY_REVIEW_DID` exactly as quoted, so that WARN is a lint false positive.
- verify-ledger: the full walk reports the known pre-anchor legacy FAILs and BREAKs (#340, #382). `--post-anchor` is clean (boundary #382).
- Diff against plan-iter15.md: the changes are limited to the following, and nothing else changed:
  - the iteration number and the iteration-15 history paragraph
  - LD34's Recording, Caller and wiring, and End events text
  - Phase 4 Affected Files: LedgerRecorder, GovernanceAdapter, bootstrapQorLogic and fixtures.match.test
  - T4.27 and the new T4.28
  - Phase 4 D4 (T4.1-T4.28)
  - two Feature Inventory rows

  Decisions 1-20 are not reopened. Decision 20 and PR-1 decision 19 are respected.
- Plan gate plan-iter16.json is generated from the plan text. Its `non_goals` carries the qualified LD34 exception verbatim, its feature rows include both new rows, and its iteration, source revision and sha256 match.

## Disposition verification (against d851947c)

- **V88: closed.** `fixtures.match.test.ts` (218 lines) asserts the version at :65 `['1.1','1.2'].includes` and at :87 `assert.equal(...,'1.2')`, as cited. The file is declared MODIFIED: :65 accepts 1.3, and :87 becomes a membership check. T4.28 validates a PROVIDER_FAILOVER fixture, checks 1.3, matches the README row `| 1.2 | 1.3 |` in the existing table format (README:38-39), and rejects a typo, which keeps the enum closed. The schema has `additionalProperties: false`, the fixture uses only declared fields, and `agentTrustAtAction` 0 is within [0,1].
- **V89: closed for the recorder.**
  - The stub is real: `LedgerManager.ts:236` has `id: 0,`, and :243 and :245 have `STUB_DISABLED`. It is now treated as `ledger-disabled`.
  - `RESERVED_DIDS` is `[GENESIS_DID, SEAL_DID]` (`LedgerWriter.ts:19`) and is enforced at :248. `did:myth:failsafe:provider-failover` is not reserved and follows the pattern of `DELIVERY_REVIEW_DID` (:63) and `INTENT_DECISION_DID` (:41).
  - `ledgerRecorder` is private (GovernanceAdapter :79, :101), and the delegating method is declared. `new GovernanceAdapter` is at bootstrapQorLogic :103, and the `governanceAdapter` member at :25.
  - T4.27 covers success, `enableLedger` false, the stub, a throw, the DID and delegation.
  - The consumer half of the wiring is still open; see V90.
- **N157: partly answered.** The `endReason` set is declared, but the clear-path ends are untested (V91).

## Findings

### V90 (infrastructure-mismatch): the bootstrap-built FailoverState cannot reach its declared consumers
LD34 says `bootstrapQorLogic.ts` returns `FailoverState` on `QorLogicSubstrate` "for the router and `hub-payload-assembler`". At d851947c, neither consumer has a path to that instance:

- The router: Phase 4 declares `route(routes, providers, req) -> ProviderResult`, which takes no failover-state parameter. The router could consult the bootstrap instance only through a module singleton, and a singleton contradicts construction at bootstrap.
- The assembler: `hub-payload-assembler.ts` is a pure function of `HubPayloadSource` (:24-35), which has no provider or failover member. That source comes from `HubSnapshotService`, which is constructed at `ConsoleServer.ts:309`. The substrate is consumed in `main.ts` (:170 onward; 508 lines, held to a net delta of at most +3 by LD21). No Affected File threads the instance through main.ts, ConsoleServer or HubPayloadSource.
- The clear paths: `qortaraActivation.revoke` and the `qortaraSession` generation increment are the producers of the `revoked`, `deactivated`, `disqualified` and `generation-change` ends, and neither has a declared reference to the instance.

As written, production routing would use no FailoverState, or a different one, and the recording port would never fire. This is the SG #383 pattern again: the producer is declared, but its consumers are not.

Remediation:
- Declare the router's FailoverState input, either as a parameter or as a router object constructed with it.
- Declare the path from QorLogicSubstrate to the assembler and to the activation and session clear calls as Affected Files, within the LD21 budgets.
- Add a test proving that the bootstrap-built instance is the one the router consults, the payload reads, and the recording goes through.

### V91 (coverage-gap): N157 end rows on window clears have no test
LD34 requires an `end` row with `endReason` whenever a window ends. T4.26 (unchanged) asserts an `end` record only for reset-elapsed. Its clear cases (generation increment, revocation, deactivation, disqualification, identity change) assert only routing. T4.27 tests the recorder in isolation, then defers "each outcome, including `generation-change` ends" to T4.26, which contains no such assertion. If every clear path recorded nothing, no planned test would fail.

Remediation: in T4.26, assert exactly one `end` call with the matching `endReason` for each of the six end causes, including the lazy stale-scope clear, and no duplicate `end` record.

## Notes (non-blocking)
- N161: `program-plan-gate.py` splits `boundaries` on every `;`, so two limitations are cut inside parentheses (the `git`/`gh` prerequisite item and the `ledger_anchor` item). Its docstring names `pr2-plan-gate.py`. Its hard-coded `open_questions: []` agrees with the plan's "None blocking".
- N162: Feature Inventory row "NEW (failover ledger event)" cites `src/test/governance/LedgerRecorder.test.ts`, which already exists at d851947c. The row is a new feature case in an existing suite.
- N163: LD34 says "the result's `detail` names the recording outcome", but `end` rows are written outside any request. The plan should say where the outcome of an end recording is surfaced, for example in logs or in the payload.
- N164: Codex is not installed locally, and the codex-plugin shortfall is recorded. The session-total escalation (4) is covered by override 2c8a58bf.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
This is the third consecutive VETO since iteration 13 passed. Each remediation closes the cited point but leaves the adjacent consumer or test: V86 left V88 and V89, and V89 leaves V90 and V91. Before resubmitting, trace every new instance end to end, from construction through each consumer to a test.

## Disposition
VETO. Governor: amend the plan text for V90-V91, then re-run /qor-audit as iteration 17.
