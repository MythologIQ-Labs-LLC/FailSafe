# AUDIT REPORT

**Date**: 2026-12-02
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 9, sha256 b055d5eda04ab207b68861c08fe860053d8485af95886d8956d95c1c6ed25bdf)
**Baseline**: main@d851947c; branch `feat/463-pr2-embedded-consumption`, HEAD aff90d14 (source tree identical to the sealed 10006693; `git diff 10006693 aff90d14 -- FailSafe/` is empty)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, high-citation-surface). Codex is not installed on this host; a codex-plugin capability shortfall was emitted.

## Verdict: VETO

## Preflight

- governance-health (skill-entry): all OK.
- plan_iteration_status_lint: exit 0.
- prompt_injection_canaries: WARN-only hit on the plan's T2.12 descriptor (`<script`). Benign.
- Step 0: plan-iter9.json and plan.json found; plan_sha256 equals the file hash (b055d5ed...).
- Step 0.4: the plan changed since iteration 8 (2ec39ffc... -> b055d5ed...). No carry-forward.
- Step 0.5: no cycle-count or session-total escalation.
- plan_grep_lint: the same 8 false-positive WARNs as iterations 4-8, plus 2 new ones: `src/extension/bootstrapGovernance.ts:32` and `src/governance/GovernanceRouter.ts:139` carry no grep-evidence statement. Both citations reproduce at HEAD (see below); see N45.
- plan_enumeration_lint: one WARN, line 100 "claimed 9, derived 2" (sites-vs-enumeration). The iteration-8 text gives no WARN against the same tree. The "9" is LD2's quotation of the baseline assertion `exactly 9 python sites carry -P` (`no-bare-exec.test.cjs:132` at d851947c), which is true. False positive (N45).
- plan_test_lint, plan_text_consistency_lint, plan_signature_widening_caller_lint, plan_data_round_trip_lint, plan_feature_tdd_lint: clean.
- verify-ledger --post-anchor --boundary 382: post-anchor clean. `npm run governance:ledger-fork`: inspected 1089 entries, no fork reported.
- Diff against iteration 8 (`git diff 10006693 aff90d14`): the iteration header, the iteration-8 history paragraph (E1), LD5 (the "Restore authorization" paragraph appended), LD12 (`main.ts` sentence), Affected Files (`skillBackupRestore.test.cjs`, `skillBackups.ts`, `skillBackupFs.ts`, `restoreAuthorization.ts`, `embeddedRuntimeActivation.ts`), T2.15, D4, Not claimed and one FEATURE_INDEX row. Nothing else changed.

## Citations, verified against HEAD

- `src/extension/bootstrapGovernance.ts:32`-`:33`: `intentService: IntentService;` and `enforcementEngine: EnforcementEngine;` inside `GovernanceSubstrate`. Reproduces.
- `src/governance/GovernanceRouter.ts:139`-`:145`: `const action: ProposedAction = { type, targetPath: fsPath, intentId: activeIntent?.id ?? null, proposedAt: new Date().toISOString(), proposedBy: "vscode-user" }`. Reproduces. The router reads the active intent at `:138` for each file operation.
- `IntentTypes.ts:408-433`: `ProposedAction` is `{ type: "file_write" | "file_create" | "file_delete" | "file_rename"; targetPath (absolute); intentId: IntentId | null; proposedAt; proposedBy }`. `Verdict = AllowVerdict | BlockVerdict | EscalateVerdict` (`:439`). `BlockVerdict.violation` and `EscalateVerdict.reason` exist, so the planned error text `<BLOCK violation | ESCALATE reason>` type-checks.
- `main.ts` ordering: `activateEmbeddedRuntime(context)` at `:144` (registers `failsafe.qorlogic.restoreSkills`), `bootstrapGovernance` at `:164`. So the command exists before any gate, and LD5's fail-closed `enforcement-unavailable` covers that window and a `bootstrapGovernance` throw. LD12: `main.ts` is 508 lines at d851947c and 505 at 10006693 (measured -3, as stated). The import addition and one setter call fit the +3 budget (up to 511 lines).
- `EnforcementEngine.evaluateAction` (`EnforcementEngine.ts:101-135`) reads the active intent through `enforcedIntentProvider` (`getEnforcedActiveIntent`, same id as `intentService.getActiveIntent`). Mode behaviour, checked in `enforcement/`:
  - **enforce**: Axiom1, Axiom3, Axiom2. With no intent, a `file_create` (or `file_write`) gives BLOCK "AXIOM 1 VIOLATION: No active Intent exists.", so restore is refused. With an intent, the action must carry the active id, the intent must be PASS (PULSE, VETO and SEALED give BLOCK; an unknown status gives ESCALATE), and the target must be in `scope.files` (Axiom2). No notification or command side effects.
  - **observe**: always ALLOW. On an Axiom1 failure it fires `notifications.showInfo(... "Create Intent")` once per evaluation.
  - **assist**: always ALLOW. With no active intent it calls `autoCreateIntent`, which persists a new PULSE intent scoped to that one target path, sets it active and shows an info message. Each Axiom1 failure shows a warning.
  - No enforcer reads `action.type`, so `file_write` and `file_create` are evaluated the same way.

## Does the design close the Codex finding?

Mostly, yes. Restore now consults the activation's engine and fails closed when there is no gate, when an evaluation rejects, or on any non-ALLOW verdict. Evaluation finishes before the first write. `restoreBackup` re-verifies and requires its destination set to equal the authorized set. Both sides build the paths the same way (`path.join(hostRoot, ...rel.split('/'))`, where `hostRoot` is recomputed with realpath), so there is no string-form mismatch between the evaluated and written paths.

TOCTOU: a destination that changes from absent to present between authorization and write switches `file_create` to `file_write`. That is harmless because no enforcer reads `type`. The intent can change between evaluation and the synchronous write; the window is the same as for editor saves. Case: `path.win32.relative` in Axiom2 compares case-insensitively, so a lower-case drive letter in the engine root against a realpath'd `hostRoot` is fine. A workspace opened through a link fails closed (N43). Three defects remain in the plan text (V20-V22).

## Findings (grounds)

**V20 (specification-drift)**: CI Commands (plan line 240) still reads "`npm run test:node` - unit cases, including T2.1-T2.6, T2.8-T2.14, T3.1-T3.2". D4 (line 199) now names T2.8-T2.15. This is the same class as N13 (D4 and the CI line must name the same tests), which iteration 8's end-to-end read relied on.

**Remediation**: change the CI Commands line to "T2.8-T2.15".

**V21 (specification-drift)**: T2.8 (plan line 184) still specifies "`restoreSkills` after the modal confirmation reproduces the original bytes", with no gate. The suite implements this as `legacyInstallClassify.test.cjs:170-183` (`T2.8 restoreSkills reproduces the original bytes only after the modal confirmation`), which calls `restoreSkillsCommand()` directly. Under iteration 9's LD5, a command with no gate set refuses with `skill-restore-refused:enforcement-unavailable`, and T2.15 (a) asserts that refusal. So T2.8 as written contradicts LD5 and T2.15 (a), and the existing case would fail. Iteration 9 updated neither T2.8 nor the suite's Affected Files entry (`legacyInstallClassify.test.cjs` - "T2.6, T2.8"). The file is 244 lines, so its delta also needs a bound.

**Remediation**: amend T2.8's restoreSkills clause to say it first installs a recording all-ALLOW fake `RestoreGate` through `setEmbeddedRestoreGate` and clears it afterwards (`setEmbeddedRestoreGate(undefined)`), and that the declined-confirmation half asserts zero evaluations. Add to the `legacyInstallClassify.test.cjs` Affected Files entry "iteration 9: gate setup in the restoreSkills case; stays <= 250 lines". Grep the plan for `restoreSkills` and `restoreSkillsCommand` and make sure every restore-through-the-command description states the gate.

**V22 (specification-drift, security design)**: LD5 step (3) "reads `getActiveIntentId()` once and evaluates each destination in order". It also claims the action shape is "the shape `GovernanceRouter` builds" and that in observe and assist mode "the engine's own mode handling decides the verdict, as for any other write". The router reads the active intent per operation (`GovernanceRouter.ts:138`). Reading it once is not equivalent. In assist mode with no active intent, the first `evaluateAction` auto-creates and activates an intent. Every later destination is then evaluated with `intentId: null` against that new active intent, so Axiom1 reports "DRIFT DETECTED" on each and assist shows a drift warning per destination, on top of the first file's. A sequence of ordinary writes would not do that. In enforce mode the single read only matches because the engine never creates an intent there. The restore path therefore gives the engine a stale claim that the plan presents as router-equivalent.

**Remediation**: in LD5 step (3), read `getActiveIntentId()` immediately before each `evaluateAction`, as the router does. Have T2.15 (e) assert one intent read per evaluation, with each action carrying the id current at that read. A fake gate whose id changes after the first evaluation must show the new id on the second action.

## Notes (non-blocking)

- **N40**: "every destination is evaluated" covers the final paths. `writeRestored` also writes a sibling temp file (`<dest>.failsafe-restore-<suffix>`) and may create parent directories (`makeDirs`), and neither is evaluated. Rename lands on the evaluated path, so this matches what the engine authorizes. State it in the implement record or contract document so the claim is exact.
- **N41**: the router wraps `evaluateAction` in `withTimeout(verdictTimeoutMs)` (`GovernanceRouter.ts`, step 3). LD5 does not. A hung evaluation writes nothing, but it leaves the command pending. Consider a bounded wait that maps a timeout to `evaluation-failed`.
- **N42**: in observe mode with no intent, each destination fires an identical `showInfo` "Create Intent" notification. VS Code coalesces identical notifications, and observe semantics are unchanged, but consider recording this in the contract text. Once V22 is fixed, assist mode produces at most the first-file drift warning.
- **N43**: the engine's root is `core.workspaceRoot` (`configManager.getWorkspaceRoot()`), while restore uses `workspaceFolders[0]` and a realpath'd `hostRoot`. In a workspace opened through a link or junction, or a multi-root workspace whose roots differ, Axiom2 refuses (fail closed). That is acceptable, but the error then names an Axiom 2 violation that the user cannot fix through scope alone.
- **N44**: `deactivateEmbeddedRuntime` clears `hubRefresh` but LD5 says nothing about clearing the restore gate. Clear it on deactivate for symmetry.
- **N45**: the two new citations are bare `path:line` without the `git show ... | grep -n` evidence form the rest of the plan uses (2 new plan_grep_lint WARNs). Both reproduce at HEAD. The enumeration-lint WARN is a false positive (see Preflight).
- **N46**: the install non-claim is honest and acceptable for PR-2. `qor.cli install` is unchanged from d851947c, runs only after the Console's consent authorization, and did not consult the engine at baseline either. Track it as a follow-up issue so the AGENTS.md:18 gap is not left only in a Not-claimed line. In enforce mode a restore succeeds only under an active PASS intent whose scope covers the host's skill paths. The planned error text carries the violation but not the remediation, so consider appending the BlockVerdict `remediation`.
- **Razor feasibility**: `skillBackups.ts` 222 lines + `planRestore` (~10) + authorized-set check (~3) gives about 235 of 250. `embeddedRuntimeActivation.ts` 124 + setter and gate flow gives about 140. `restoreSkillsCommand` is 28 lines now and about 36 after the change (40 limit). `skillBackupRestore.test.cjs` 121 + T2.15 gives about 180. `legacyInstallClassify.test.cjs` is 244 (see V21). The Razor is feasible but tight on `skillBackups.ts` and `restoreSkillsCommand`.

## Pass summary

- **Security L3** and **OWASP** (A01 every restore write needs an engine ALLOW, fail closed; A04 no gate means refusal): the design is sound apart from V22's stale intent claim. No new spawn or network surface.
- **Ghost UI**: restore stays a VS Code command with a text hint. No grounds.
- **Razor**: feasible (see the Razor note). No grounds.
- **Dependency**: no new packages. `restoreAuthorization.ts` imports only types from `IntentTypes.ts`. No grounds.
- **Orphan**: `restoreAuthorization.ts` is reached from `embeddedRuntimeActivation.ts`, and `setEmbeddedRestoreGate` from `main.ts`. No grounds.
- **Infrastructure Alignment**: every new citation reproduces at HEAD. `skillBackupFs.ts` (62 lines) and `skillBackupRestore.test.cjs` (121 lines) exist as now listed.
- **Test Functionality** and **Feature Test Coverage**: T2.15 invokes `authorizeRestore` and `restoreBackup` and asserts on the outputs and the tree. V21 is the coverage contradiction.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases. V20 and V21 repeat SG #392/#393: a change in one section without a whole-plan search for restatements (the CI line, T2.8).

## Required next action

Governor: amend V20 (CI line), V21 (T2.8 gate setup and the suite entry) and V22 (per-destination intent read and T2.15 (e)). These are plan text only, with no scope change. Then re-run /qor-audit as iteration 10. Notes continue from N47.
