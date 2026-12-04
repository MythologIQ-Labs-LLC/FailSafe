# AUDIT REPORT

**Date**: 2026-12-02
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 10, sha256 c1ed83b1ad08ea7d3ff0dac5f29973bb08e44b9e3810e3fe4f037b4241c7918a)
**Baseline**: main@d851947c; branch `feat/463-pr2-embedded-consumption`, HEAD ae35664f (source tree identical to the sealed 10006693; `git diff 10006693 ae35664f -- FailSafe/` is empty)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, high-citation-surface). Codex is not installed on this host; a codex-plugin capability shortfall was emitted.

## Verdict: PASS

## Preflight

- governance-health (skill-entry): all OK.
- plan_iteration_status_lint: exit 0.
- prompt_injection_canaries: WARN-only hit on the plan's T2.12 descriptor (`<script`). Benign, as in iterations 1-9.
- Step 0: plan-iter10.json and plan.json found; plan_sha256 equals the file hash (c1ed83b1...).
- Step 0.4: the plan changed since iteration 9 (b055d5ed... -> c1ed83b1...). No carry-forward. The preserved `pr2-plan-iter9.md` hashes to b055d5ed..., equal to the iteration-9 target.
- Step 0.5: cycle-count check: no escalation. **Session-total check: escalation recommended** (`/qor-remediate`, reason `session-total`, signature 31501b86b1c1c0a3, count 3). It is the `["specification-drift"]`-only signature, now at iterations 4, 7 and 9; iteration 9's VETO was the third, so the check did not fire before it. The audit went ahead because the caller directed it; this Judge cannot accept or decline the recommendation for the operator, and no `orchestration_override` was recorded. See Required next action.
- plan_grep_lint: the same 8 false-positive WARNs as iterations 4-9. The two iteration-9 WARNs (N45) are gone.
- plan_enumeration_lint: clean. The iteration-9 false positive does not recur.
- plan_test_lint, plan_text_consistency_lint, plan_signature_widening_caller_lint, plan_data_round_trip_lint, plan_feature_tdd_lint: clean.
- verify-ledger --post-anchor --boundary 382: post-anchor clean. `npm run governance:ledger-fork`: inspected 1090 entries, no fork reported. The #1072 chain recomputes to 5dad151b... with `ledger_hash.chain_hash`.
- Diff against iteration 9 (`git diff aff90d14 ae35664f`, 13 insertions, 6 deletions): the iteration header, a new iteration-9 disposition paragraph (V20-V22, N40-N46), LD5 Restore authorization (signature `timeoutMs = 10_000`, grep-evidence citations, deactivate clear, per-evaluation intent read, 10 s bound and `evaluation-timeout`, N40 and N43 sentences), the `legacyInstallClassify.test.cjs` Affected Files entry, T2.8, T2.15 (g) and the (e) intent-change clause, and the CI Commands line. Nothing else changed. Against iteration 8 (`git diff 10006693 ae35664f`), these changes sit on top of the iteration-9 E1 changes.

## Citations, verified against HEAD

- `GovernanceRouter.ts:68`: `this.verdictTimeoutMs = verdictTimeoutMs ?? 10_000;`. Reproduces.
- `GovernanceRouter.ts:138`: `const activeIntent = await this.intentService.getActiveIntent();` inside `handleFileOperationInner`, so the active intent is read once per file operation. Reproduces.
- `GovernanceRouter.ts:144`: `proposedBy: "vscode-user",`. Reproduces.
- `bootstrapGovernance.ts:32`-`:33`: `intentService: IntentService;` and `enforcementEngine: EnforcementEngine;` in `GovernanceSubstrate`. Reproduces with the stated `grep -nE` form.
- Router timeout semantics (`GovernanceRouter.ts:19`, `:219`): `withTimeout` rejects after the budget, and the editor-save path turns the rejection into a blockade (`return false`). LD5's `evaluation-timeout` refusal is the same fail-closed mapping.
- `legacyInstallClassify.test.cjs`: 244 lines at HEAD, as the plan states. The `restoreSkills` case (`:170`-`:183`) calls `restoreSkillsCommand()` twice (declined, then `Restore`), and `:48` loads it from `extension/embeddedRuntimeActivation.js`. So `setEmbeddedRestoreGate` from the same `req(...)` reaches the same module instance, and the planned gate setup is mechanically possible.
- `main.ts`: 505 lines at HEAD (508 at d851947c, -3 measured, as LD12 states). `:164` is `const gov = await bootstrapGovernance(context, core, logger);`, so the plan's `gov.` gate literal names the real binding. `:59` is the `embeddedRuntimeActivation` import that LD12 extends. `:502` is `deactivateEmbeddedRuntime()`. The import extension and a call of up to 4 lines fit the +3 budget (up to 511 lines). The deactivate clear (N44) happens inside `embeddedRuntimeActivation.ts`, so `main.ts` is not touched further.
- `EnforcementEngine.evaluateAction` (`:101`-`:135`) reads the mode on every evaluation, and `AssistModeEvaluator` enforces only Axiom 1 after auto-creating an intent.

## Disposition verification

- **V20**: closed. CI Commands (plan line 247) reads "T2.8-T2.15", matching D4 (line 206).
- **V21**: closed. T2.8 (line 191) now says the `restoreSkills` case installs a recording all-`ALLOW` fake `RestoreGate` through `setEmbeddedRestoreGate`, clears it afterwards, and that the declined half records zero evaluations. The Affected Files entry (line 126) records the edit and the bound (244, stays <= 250). A whole-plan search for `restoreSkills`, `restoreSkillsCommand`, `restore`, `T2.8`, `T2.15` and `embeddedRuntimeActivation` finds only consistent statements: the V1, V3, V4, V8, V12 and N21 history lines, LD4 (hub refresh), LD5, LD7's hint text, the `package.json` contribution, LD12, Affected Files lines 126, 128, 138, 140 and 142, T2.8, T2.15, D4, Not claimed, the two FEATURE_INDEX rows and CI Commands. None of them describes an ungated command restore.
- **V22**: closed. LD5 step (3) reads `getActiveIntentId()` immediately before each evaluation. T2.15 (e) uses a fake whose id changes after the first evaluation, so a single-read implementation fails (e) even though (e) is the positive case. Assist mode, checked against `AssistModeEvaluator.ts`: the first destination has no intent, so the engine auto-creates one and Axiom 1 warns once (the action carried `null`). Every later read returns the new id, so Axiom 1 passes and no further warning appears. That is what a sequence of editor saves does. In enforce mode nothing changes. In observe mode with no intent, each destination still shows the same info notification (N42, recorded).
- **N40**: recorded in LD5 (final paths only; temp sibling and `makeDirs` parents not evaluated). Accurate.
- **N41**: closed. 10 s per evaluation, `evaluation-timeout`, nothing written, T2.15 (g) with an injected short timeout, which fails if its check is removed. See N47 and N51 for what remains.
- **N42, N43**: recorded. N43's text is accurate: a mismatched engine root is refused on Axiom 2 in enforce mode.
- **N44**: closed (`deactivateEmbeddedRuntime` clears the gate).
- **N45**: closed (both citations carry grep evidence; plan_grep_lint confirms).
- **N46**: dispositioned as "tracked under #463 for PR-4". See N49.

## Adversarial re-check of the restore design

- **Closure of the Codex P1 (AGENTS.md:18)**: every final destination gets an engine verdict before the first write. There is no gate before `bootstrapGovernance` returns, or if it throws (the command is registered at `main.ts:144`, earlier), and that case is refused. Any non-`ALLOW`, rejection or timeout refuses. `restoreBackup` re-verifies, and the destination set must equal the authorized set. Closed.
- **TOCTOU**: unchanged from iteration 9. The `exists` to `type` change is harmless because no enforcer reads `type`. Intent and mode are read per evaluation (`EnforcementEngine.ts:102`, `:108`), so a change between the last evaluation and the synchronous write has the same window as an editor save. The set-equality check closes manifest substitution between authorization and write.
- **Intent read semantics**: enforce mode needs every destination ALLOWed under the PASS intent active at its read, with Axiom 2 scope covering the path. Assist and observe mode always ALLOW, with the notification effects above. A mode switch mid-loop is applied per destination, as for saves.
- **Timeout**: each evaluation is bounded, and a late-settling evaluation after a timeout cannot cause a write, because `authorizeRestore` has already returned `ok: false`. The intent read is not bounded (N47). The cumulative worst case is large (N51).
- **Fail-closed with no gate**: specified (step 1), tested (T2.15 a), and structurally enforced: `restoreBackup` is reached only on `ok: true`.
- **Error text**: `skill-restore-refused:enforcement-unavailable` and `skill-restore-refused:enforcement:<rel>:<violation | reason | evaluation-failed | evaluation-timeout>`, shown with "Nothing was written.". The tests use them consistently (T2.15 a-d, g).
- **Razor feasibility**: see N52. Feasible.

## Findings (grounds)

None.

## Notes (non-blocking)

- **N47**: LD5 bounds and maps only the evaluation (`throws, rejects or exceeds 10 s`). A rejecting or hanging `getActiveIntentId()` (an `IntentService` disk read) is unspecified. It still fails closed, because a rejection leaves `authorizeRestore` without returning `ok: true` and nothing is written, but the user sees VS Code's generic command error, or a pending command, instead of `skill-restore-refused:...`. The router does not bound `getActiveIntent` either (`:138`). At implement, consider putting the read inside the same try and bounded wait and mapping it to `evaluation-failed` / `evaluation-timeout`.
- **N48**: the V21 edits made in iteration 10 are labelled "iteration 9" in Affected Files (line 126) and T2.8 (line 191). This is cosmetic, but the implement record should cite them as iteration 10.
- **N49**: the N46 disposition says the install gap (`qor.cli install` does not consult EnforcementEngine) is "tracked under #463 for PR-4", but a read of #463's comments finds no such entry. The only record in the plan is the Not-claimed line, and PR-4's stated scope (line 208) is "conformance at 0.176.1". Before seal, post the tracking note on #463 (owner or Governor; this Judge did not comment), or record in the implement record where it is tracked.
- **N50**: restore calls only `EnforcementEngine.evaluateAction`. It does not run the router's `evaluationRouter` decision (so it always evaluates, which is stricter than `enforceSentinel`) or the `GovernanceAdapter` preflight. AGENTS.md:18 names the engine only, so this meets the finding. "The shape `GovernanceRouter` builds" refers to the `ProposedAction` only, and the contract text should say so.
- **N51**: the bound is per evaluation. The worst case is `MAX_FILES` (2048) x 10 s before refusal. Real skill backups are small, and nothing is written meanwhile. Consider a total budget, or record the per-evaluation semantics in the contract document.
- **N52**: Razor. `restoreSkillsCommand` is 31 physical lines at HEAD (`embeddedRuntimeActivation.ts:89`-`:119`). `planRestore` plus `authorizeRestore` with their refusals add about 6-8, giving about 37-39 physical lines, fewer as effective lines (limit 40). Extract a helper if needed. `legacyInstallClassify.test.cjs` goes 244 to about 249-250 with the gate setup, the zero-evaluation assertion and the clear. `restoreAuthorization.ts` (`authorizeRestore` loop with a separate timeout helper, nesting <= 2) and `skillBackupRestore.test.cjs` (121 + T2.15 a-g, about 200-210) fit. `embeddedRuntimeActivation.ts` goes 124 to about 140. The implement record must report measured sizes.

## Pass summary

- **Security L3** and **OWASP** (A01: every restore write needs a current engine ALLOW, failing closed on no gate, non-ALLOW, rejection or timeout; A04: the set-equality re-check): sound. No new spawn or network surface.
- **Ghost UI**: restore stays a VS Code command with a text hint. No grounds.
- **Razor**: feasible (N52). No grounds.
- **Dependency**: no new packages. `restoreAuthorization.ts` imports only types. No grounds.
- **Orphan**: `restoreAuthorization.ts` is reached from `embeddedRuntimeActivation.ts`, and `setEmbeddedRestoreGate` from `main.ts:164`'s neighbourhood. No grounds.
- **Infrastructure Alignment**: every iteration-10 citation reproduces at HEAD (see above).
- **Test Functionality** and **Feature Test Coverage**: T2.8 now matches LD5. T2.15 (a)-(g) invoke `authorizeRestore` and `restoreBackup` and assert outputs and tree state. (e) is sensitive to the V22 regression, and (g) to a removed timeout.
- **Specification consistency**: whole-plan restore grep consistent (see V21). D4 matches CI Commands.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases. Separately, the Step 0.5 session-total escalator fired (specification-drift signature, count 3); see Preflight.

## Required next action

Implement iteration 10 under `/qor-implement` (verdict PASS). Before that, the operator decides on the Step 0.5 session-total recommendation (`/qor-remediate` for the specification-drift recurrence, or a recorded `orchestration_override` with written justification). This Judge did not record either. Carry N47-N52 into the implement record. Notes continue from N53.
