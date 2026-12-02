# AUDIT REPORT

**Date**: 2026-12-02T03:56:47Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 17 (sha256 3d546da9dbe5645c44df5c8b9e24b73327f1f50f0367e08a455dc79a798c7973, equal to plan-iter17.json plan_sha256)
**Session**: `2026-11-26T0731-e7a823`
**Risk Grade**: L3
**Mode**: fresh-context independent Judge (Option B; audit_risk_score option_b_required: true, high-citation-surface). Solo: Codex is not installed on this host, so the codex-plugin capability shortfall was emitted.

## Verdict: VETO

Categories: ghost-ui, infrastructure-mismatch.

## Preflight and step results

- governance-health skill-entry: all OK.
- Step 0.3 plan_iteration_status_lint: rc 0.
- Step 0.4: the plan hash differs from iteration 16 (8fd8f1c7...), so there is no short-circuit.
- Step 0.5: `check` returned None. `check_session_total` fired (session-total, count 4). Owner override 2c8a58bf covers it.
- Prompt injection: rc 0.
- Step 0.6 lints (WARN-only): plan_test_lint and plan_feature_tdd_lint are clean. plan_grep_lint reports 36 citation WARNs, the same count as iteration 16. I re-checked the new iteration-17 citations by hand at d851947c, and all of them reproduce.
- Diff against plan-iter16.md: the changes are limited to the following, and nothing else changed:
  - the iteration number and the iteration-16 history paragraph
  - LD34's wiring, payload and clear-path text
  - Phase 4 Affected Files: router, bootstrapQorLogic, providerWiring (NEW), main.ts, bootstrapServers, qorLogicInstallRecord, qortaraSession, qortaraQualification, qortaraActivation and hub-payload-assembler
  - T4.26 (the end records) and the new T4.29
  - D4 (T4.1-T4.29)
  - two Feature Inventory rows

  Decisions 1-20 are not reopened.

## Disposition verification (against d851947c)

- **V90: closed for the router, the clear calls and the field pass-through. The payload content and the production inputs are still open; see V92 and V93.**
  - The router: `createRouter({ routes, providers, failover })` takes the instance, and T4.29 asserts strict identity.
  - The pass-through is real at every cited line:
    - main.ts:353 is the `bootstrapServers(` deps object. `qor` is the substrate at :170.
    - `ServerDeps` is at bootstrapServers.ts:98. The verifier closure at :170 returns its status unchanged into ConsoleServer.ts:71/:321, and from there into HubSnapshotService.ts:193-197.
    - `WorkspaceArtifactBuilder.ts:104` calls `getQorLogicInstallStatus(root, status)`. The copy block is at qorLogicInstallRecord.ts:112-118 (`:115` is `meetsFloor`), and `QorLogicVersionStatus` is at :41.
    - hub-payload-assembler.ts:106 emits `qorLogicInstall` whole.
  - The PR-2 plan (LD4) keeps `getQorLogicVerifier` and `QorLogicVersionStatus`, so this path survives PR-2's rewrite of the closure body.
  - The clear paths are named per cause, with constructor injection.
  - File sizes: bootstrapQorLogic.ts is 147 lines, qorLogicInstallRecord.ts is 148 and hub-payload-assembler.ts is 129.
- **V91: closed.** T4.26 asserts exactly one `end` call with the matching `endReason` for each of the five clear causes, for reset-elapsed and for the lazy stale-scope clear. A second clear of an already cleared window makes no further call.
- **N162: closed.** FEATURE_INDEX.md:410 at d851947c is FX303 LedgerRecorder with `governance/LedgerRecorder.test.ts`, and the file's header names FX303. The row is now MODIFIED.
- **N163: answered.** An end record's outcome appears only in the extension log.
- **Cross-check:** LD12, LD30, LD31 and LD34 are consistent with the new wiring. On LD21, the bootstrapServers.ts and assembler budgets hold. For main.ts, see N167.

## Findings

### V92 (ghost-ui): the payload's provider content has no declared producer
Iteration 16 sourced the `governanceProvider` payload from `route(...)`. Iteration 17 sources it from `deps.governanceProvider?.router.view()`, but the plan never declares what `view()` returns. Two consumers depend on that shape:

- `governance-provider-tile.js` (Phase 4 Affected Files; the Console consumer line) renders, for `governance-health` and `gate-validate`: the provider id, the surface, the hosted origin, the decision, and the active window (surface, capability, reset time).
- The Phase 2 readiness panel renders the active window as well.

A routing view has no decision unless the router keeps per-capability results. No such state is declared, and nothing produces "decision" at hub-build time. T4.29 asserts only the window through `view()`, and T4.24 feeds the tile fixture payloads. If `view()` returned only windows, every planned test would still pass while the tile showed no provider or decision. This is the SG #383 pattern: the consumer is declared, but its producer is not.

Remediation:
- Declare `view()`'s return type: per capability, the routed provider id, surface, hosted origin and decision source (for example, the last `route` result cached per capability, or drop "decision" from the tile), plus the active windows taken from the injected `failover`.
- Extend T4.29 to assert that the payload `view()` produces matches the shape T4.24 renders.

### V93 (infrastructure-mismatch): the wiring's inputs and the production callers of the returned instance are undeclared
`createGovernanceProvider({ recordFailover, ... })` elides every provider dependency:

- embeddedQorProvider needs the PR-2 activation `spawner`.
- The Qortara providers need `McpClientHost`, the `qortara.hostedSession` credentials, the OAuth URI handler and the settings.

At d851947c, `bootstrapQorLogic(context, core, gov, logger, publishTrustEngine)` (:33-45) receives none of these:

- `credentials` is built at main.ts:158 and is not passed.
- The PR-2 spawner is created by `embeddedRuntimeActivation`, whose call position relative to main.ts:170 is not fixed.
- No Affected File threads any of these into bootstrapQorLogic. The main.ts row declares only the one deps line.

The returned `activation` and `qualification` also have no declared production caller. No file registers `failsafe.governance.qortara.activate` or `failsafe.governance.qortara.revoke` against `qor.governanceProvider.activation`, or owns the enabled-setting listener that issues `deactivated`. The `revoked` and `deactivated` clears are therefore proven only by T4.29's direct method call. A command handler that builds its own activation would bypass the single instance.

Remediation:
- Declare where each provider input comes from and how it reaches `createGovernanceProvider`: the bootstrapQorLogic parameter or call-site change, the ordering against the PR-2 activation call, and the main.ts budget.
- Declare the module that registers the activate/revoke commands and the settings listener on the returned instance.
- Add a T4.29 case that drives the registered revoke command and asserts the `end` record with `revoked`.

## Notes (non-blocking)
- N165: The assembler's "one added line" does not say which object it goes into. `artifacts.qorLogicInstall` is referenced only in `buildBootstrapState` (:100-108), so the field would land at `bootstrapState.governanceProvider`, which duplicates `bootstrapState.qorLogicInstall.governanceProvider`. State the payload path the tile reads.
- N166: HubSnapshotService.ts:194-195 discards the whole verifier status on a throw, so the failover line silently disappears whenever the verifier errors. The d851947c closure also has a second return (:171-173, `unknownVersionStatus`). PR-2 replaces it, but the plan should say that every return carries the field.
- N167: main.ts +1 stacks on PR-2's two added calls (activate and deactivate), which reaches LD21's +3 cap exactly. The cross-check states only "+1". The implement record must measure the cumulative delta against 938ed119, and V93 must fit inside that budget.
- N168: Codex is not installed locally, and the codex-plugin shortfall was emitted. The session-total escalation (4) is covered by override 2c8a58bf.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
This is the fourth consecutive VETO since iteration 13 passed. V90's fix traced the instance through the field path, but not into what the field contains, or into the construction inputs and command callers on either side of the wiring.

## Disposition
VETO. Governor: amend the plan text for V92-V93, then re-run /qor-audit as iteration 18.
