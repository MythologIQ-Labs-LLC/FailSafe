# AUDIT REPORT

**Date**: 2026-12-02T04:07:37Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 18 (sha256 1c3c012d7f4b7e41bf5a61f1e55c9eb81110bc05f3a5d40a7e3e78eb7e53de87, equal to plan-iter18.json plan_sha256)
**Session**: `2026-11-26T0731-e7a823`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B; audit_risk_score option_b_required: true, high-citation-surface). Solo: Codex is not installed on this host; the codex-plugin capability shortfall was emitted.

## Verdict: VETO

Category: specification-drift.

## Preflight and step results

- governance-health skill-entry: all OK.
- Step 0.3 plan_iteration_status_lint: rc 0.
- Step 0.4: the plan hash differs from iteration 17 (3d546da9...), so there is no short-circuit.
- Step 0.5: `check` returned None. `check_session_total` fired (session-total, count 4). Owner override 2c8a58bf covers it.
- Prompt injection: rc 0. The four `<script` WARNs are in historical META_LEDGER code spans and are not new.
- Step 0.6 lints (WARN-only): plan_test_lint and plan_feature_tdd_lint are clean. plan_grep_lint reports 36 WARNs, the same count as iterations 16 and 17. I checked the one new citation by hand: `bootstrapQorLogic.ts:33` is `export async function bootstrapQorLogic(` at d851947c.
- Diff against plan-iter17.md (19 insertions, 3 deletions). The changes are:
  - the iteration number
  - the iteration-17 history paragraph
  - the tile consumer line (O1 shape and N166)
  - the new "PR-3 plan obligations" section (O1-O5)
  - the T4.24 N166 clause

  Nothing else changed, and decisions 1-20 are not reopened.

## Legitimacy of the split

The split is legitimate. Owner decision 10 gives PR-3 its own plan, "drawing on this program plan's locked decisions", and Phase 4 already requires that plan to restate files and tests. The program plan can therefore delegate wiring, provided its own normative text is consistent. If the normative text contradicts itself, no PR-3 plan can conform to it. Two obligations fail on that test (V94, V95).

Obligations that hold:

- **O2** is specific and testable, and its citations are verified at d851947c:
  - `bootstrapQorLogic.ts:33`
  - `credentials` at main.ts:158
  - the bootstrapQorLogic call at :170
  - the PR-2 plan, which gives main.ts the activation's `EmbeddedSpawner` (PR-2 Affected Files, the `embeddedRuntimeActivation.ts` row)
- **O3** is specific and testable.
- **O5** is consistent:
  - main.ts is 508 lines at both 938ed119 and d851947c, and the two revisions do not differ for that file.
  - PR-2 LD12 uses +2 net (two calls, with the import swapped net 0).
  - PR-3 uses +1.
- **N166** is now normative and stated in both the tile line and T4.24.

## Findings

### V94 (specification-drift): O4 contradicts the assembler line that LD34 and Affected Files still mandate
The program plan still requires `hub-payload-assembler.ts` to add "one added line: `governanceProvider: artifacts.qorLogicInstall.governanceProvider`". It says this in two places: LD34 (Payload path) and the Phase 4 Affected Files assembler row.

O4 requires the PR-3 plan to show that this line "adds no second copy" and to test that the payload has exactly one copy.

At d851947c, `artifacts.qorLogicInstall` is read only in `buildBootstrapState` (hub-payload-assembler.ts:102 and :106). Line :106 already emits `qorLogicInstall` whole, and `getQorLogicInstallStatus` copies the field into it (qorLogicInstallRecord.ts:112-118). So wherever the mandated line goes, it produces a second copy, and O4's exactly-one test cannot pass. LD34's Visibility clause ("the hub payload's `governanceProvider` field") also leaves open which of the two paths is the normative one.

Remediation: pick one payload path and state it everywhere it appears (LD34 Payload path and Visibility, the assembler row, the tile consumer line and O4). Either:

- remove the assembler line, leave the assembler unchanged, and make the tile read `bootstrapState.qorLogicInstall.governanceProvider`; or
- keep the line, declare the top-level path, and drop the copy inside `qorLogicInstall`.

### V95 (specification-drift): O1's normative shape contradicts the locked provider ids and window cardinality
O1 types `provider` as `'embedded' | 'qortara-native' | 'qortara-hosted'`. Three other normative statements use `embedded-qor` instead:

- `ProviderId` in the types.ts row is `embedded-qor | qortara-native | qortara-hosted`.
- The LD13 route values use `'embedded-qor'`.
- LD34 sets `providerId: embedded-qor`.

That leaves two identifiers for one provider in the normative contract. The tile renders "provider id", and T4.29's deep-equal compares `view()` with itself, so no planned test catches the mismatch.

O1 also types `failover?` as a single window. LD34, by contrast:

- defines one window per (surface, capability)
- says the payload "carries the active windows"
- computes the eligible pairs from the route table, "never listed separately"

A singular field hard-codes today's one eligible pair, against LD34.

Remediation:

- Type O1's `provider` as `ProviderId`.
- Make `failover` the list of active windows (`Array<{ surface, capability, resetAt, generation }>`), in the shape the tile and the readiness panel render.
- Make sure the tile line and T4.24 render every entry.

## Notes (non-blocking)
- N169: O3 requires a test only for the registered revoke command. Nothing obliges the PR-3 plan to name the production caller of the returned `qualification` (the `disqualified` clear; V93 named it) or to test the enabled-setting listener's `deactivated` clear through its registration. Both clears are proven only through direct calls (T4.26, T4.29).
- N170: O1 extends T4.29 (payload deep-equals `router.view()`, T4.24 renders from it), but the T4.29 text under Unit Tests is unchanged. The PR-3 plan must carry the extension, and the implement record must not cite the iteration-18 T4.29 text as complete.
- N171: Codex is not installed locally, and the codex-plugin shortfall was emitted. The session-total escalation (4) is covered by owner override 2c8a58bf.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
This is the fifth consecutive VETO since iteration 13 passed. The delegation approach is sound. The two grounds are internal contradictions in the new obligation text against normative text the iteration left unchanged (LD34, types.ts, LD13), not missing wiring.

## Disposition
VETO. Governor: amend the plan text for V94-V95, then re-run /qor-audit as iteration 19.
