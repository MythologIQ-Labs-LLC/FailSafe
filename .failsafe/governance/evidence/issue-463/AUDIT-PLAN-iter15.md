# AUDIT REPORT

**Date**: 2026-12-02T03:29:00Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 15 (sha256 a0747fedfc60118bf0692ed6cca26bf1b3aecced98620b14c373e90922b37566, equal to plan-iter15.json plan_sha256)
**Session**: `2026-11-26T0731-e7a823`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B; audit_risk_score option_b_required: true, high-citation-surface). Solo: Codex is not installed on this host, so the codex-plugin capability shortfall was emitted.

## Verdict: VETO

Categories: infrastructure-mismatch, test-failure, owasp-violation (A04).

## Preflight and step results

- governance-health skill-entry: 8/8 OK.
- Step 0.3 plan_iteration_status_lint: rc 0.
- Step 0.4: the plan hash differs from iteration 14 (cab58c8d...), so there is no short-circuit.
- Step 0.5: `check` returned None. `check_session_total` fired (session-total, count 4); owner override 2c8a58bf covers it.
- Prompt injection: rc 0. Four `<script` code-span WARNs are pre-existing in docs/META_LEDGER.md; the plan has none.
- Step 0.6 lints (WARN-only): plan_grep_lint reports pre-existing citation-format WARNs.
- Diff against plan-iter14.md: the changes are limited to the following, and nothing else changed:
  - the iteration number and the iteration-14 history paragraph
  - decision 16's program wording
  - LD23's host list and LD34
  - the readiness panel paragraph
  - Phase 4 Affected Files: providerFailover test, types, router, failoverState, LedgerRecorder, ledger.ts, ledger_entry.json and README, LedgerRecorder.test, tile, assembler
  - T4.26, T4.27 and T4.24
  - the Phase 4 real-runtime bullet, Q1, Phase 2 D4 and Phase 4 D4
  - two Feature Inventory rows

  Decisions 1-20 are not reopened. Owner decision 20 and PR-1 decision 19 are respected.

## Disposition verification (against d851947c)

- **V83: closed.**
  - `failsafe-qual` remains only as an optional host (decision 16, LD23, Q1).
  - LD23 no longer lists hosted runners as `test:runtime` hosts.
  - Phase 2 D4 now matches PR-1 LD22.
  - The remaining "qualification VM" text is decision 14, quoted history.
- **V84: closed.** LD12's table routes only native `governance-health`, native/hosted `gate-validate` and nothing else to Qortara. Embedded serves `governance-health` and `ledger-verify`. The eligible set is therefore exactly (`qortara-native`, `governance-health`). T4.26 is rebased with:
  - native positives and renewal
  - clamp/default cases
  - near-miss, substring and prefix negatives
  - a hosted `gate-validate` case that does not fail over
  - the computed-pair assertion
- **V85: closed.**
  - The window is keyed to LD30 generation and identity.
  - It is cleared on increment, revocation, deactivation, disqualification or identity change.
  - A stale-scope window is ignored.
  - The failover check runs after LD12/LD13 availability.
  - T4.26 covers each case.
- **V86: partially closed.** The citations reproduce: `LedgerEventType` is at `src/shared/types/ledger.ts:13`, `$schema-version` "1.2" is at `ledger_entry.json:4`, and the README version table has rows 1.0->1.1 and 1.1->1.2. The method and event member are declared. Two defects remain (V88, V89).
- **V87: closed.**
  - `ProviderResult` gains the three fields.
  - `failoverState.ts` owns the window.
  - The router order is stated.
  - Payload, tile and readiness lines are added, and T4.24 is amended.
  - The re-check trigger is dropped.

## Findings

### V88 (infrastructure-mismatch, test-failure): the 1.3 schema bump breaks an existing suite that is not in Affected Files
At d851947c, `FailSafe/extension/src/test/contracts/fixtures.match.test.ts` asserts the current schema version in two places:
- line 87: `assert.equal(schema['$schema-version'], '1.2');`
- line 65: `assert.ok(['1.1', '1.2'].includes(schema['$schema-version']));`

LD34's bump to 1.3 fails both assertions. The file is not in Phase 4 Affected Files. No case validates a `PROVIDER_FAILOVER` row against `ledger_entry.json` or checks that the README gained the 1.2->1.3 row. Those are the same checks B340 added for `INTENT_DECIDED`.

Remediation: declare `fixtures.match.test.ts` as MODIFIED. Widen or update the two version assertions. Add a `PROVIDER_FAILOVER` fixture case that asserts schema validity, `$schema-version` 1.3, the README 1.2->1.3 row, and that the enum is still closed.

### V89 (security A04, infrastructure-mismatch): "recorded" can be reported for a write that did not happen, and the append request is underspecified
- At d851947c, `LedgerManager.appendEntry` (`src/qorelogic/ledger/LedgerManager.ts:232-247`) does not throw when the manager is disabled or has no database. It returns a stub entry with `id: 0` and `entryHash: 'STUB_DISABLED'`.
- LD34 and T4.27 treat only `enableLedger: false` and a thrown append as not recorded. With a disabled `LedgerManager`, `recordProviderFailover` would therefore return `{ recorded: true }`, contradicting "nothing reports a recording that did not happen".
- `appendEntry` requires `agentDid`, and it throws on reserved DIDs (line 248). The declared method signature names no DID or trust value.
- The only `LedgerRecorder` instance is private to `GovernanceAdapter` (lines 79 and 101). The plan names no caller of `recordProviderFailover`, either router or failoverState, and no path by which that caller obtains a recorder.

Remediation:
- Treat a stub return (`entryHash === 'STUB_DISABLED'` or `id === 0`) as `{ recorded: false, reason: 'ledger-disabled' }`, and add a T4.27 case.
- Name the agent DID that the failover rows use.
- Declare which module calls `recordProviderFailover`, and how the recorder instance reaches it, as Affected Files with a test.

## Notes (non-blocking)
- N157: Clearing a window on a generation change records no `end` event; only lapse by time does (T4.26). The PR-3 plan should state whether a cleared window records `end`.
- N158: The plan gate `plan-iter15.json` non_goals still lists "automatic fallback from one provider to another (LD12)" without the LD34 qualifier that the plan text carries. The next plan gate should copy the qualified text.
- N159: Codex is not installed locally; the codex-plugin shortfall is recorded.
- N160: The session-total escalation (4) is covered by override 2c8a58bf. The ledger canary WARNs are pre-existing code spans.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
This is the second consecutive VETO since iteration 13 passed. V86's remediation declared the changed contract but not its existing consumers, which is the SG #383 pattern (grep the consumers of each changed contract).

## Disposition
VETO. Governor: amend the plan text for V88-V89, then re-run /qor-audit as iteration 16.
