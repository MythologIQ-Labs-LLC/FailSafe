# AUDIT REPORT

**Date**: 2026-12-02
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 7, sha256 e30dcbf2d8e05bab3b269eaa0f98b38d97ba507882bec9977d02ced30312d844)
**Baseline**: main@d851947c; branch `feat/463-pr2-embedded-consumption`
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, high-citation-surface). Codex is not installed on this host; a codex-plugin capability shortfall was emitted.

## Verdict: VETO

## Preflight

- governance-health (skill-entry): all OK.
- plan_iteration_status_lint: exit 0.
- prompt_injection_canaries: exit 0. WARN-only hits: four historical `<script` code spans in the ledger and the plan's T2.12 descriptor ("an interpolated `<script>` value is escaped"). All benign.
- Step 0.4: the plan changed since iteration 6 (1858809d... -> e30dcbf2...). No carry-forward.
- Step 0.5: no cycle-count or session-total escalation.
- Step 0: plan-iter7.json found and valid; its plan_sha256 equals the file hash.
- plan_grep_lint: the same 8 false-positive WARNs as iterations 4-6 (all on the unchanged line 89). plan_test_lint, plan_enumeration_lint, plan_text_consistency_lint, plan_signature_widening_caller_lint, plan_data_round_trip_lint and plan_feature_tdd_lint: clean.
- Diff against `pr2-plan-iter6.md`: confined to the iteration header, the iteration-6 history paragraph, LD2, LD12, the `substrate-command.ts`/`main.ts` caller entry, the `ConsoleRouteRegistrar.ts` entry, the FX715 suite disposition and T2.13.

## Iteration-6 grounds, re-verified at d851947c

- **V17 closed.** A search of the plan for `createSubstrateRunner`, `registerSubstrateCommand`, `config` and `getConfiguration` finds one signature, `createSubstrateRunner(ws, eventBus, spawner)` / `registerSubstrateCommand(context, eventBus, spawner, mutationBus?)`, in LD2, LD12 (the seven suite calls pass the fake spawner third), the caller entry and T2.13 (`createSubstrateRunner(ws, bus, spawner)`). Every remaining `config` mention describes the code at d851947c (`substrate-command.ts:55`, `:58`, `:86`; the resolver's `this.config.inspect` at `:110`) or states the removal. LD2 removes `main.ts:232` (`vscode.workspace.getConfiguration('failsafe'),`, reproduced).
- **V18 partly closed.** The constant is gone, and LD2's export list and its "no unbound module-level spawner" rule stand. LD2 (4) states the options as `{ enabled: true; spawner: EmbeddedSpawner; genomePath? } | { enabled?: false; genomePath? }`. Against d851947c `ShadowGenomeOptions` (`shadow-genome-client.ts:124-133`: `run`, `python`, `genomePath?`, `enabled?`), the union type-checks under `strict: true`. `loadShadowGenome({ enabled: false })` matches the second member. In the enabled path, the existing `if (opts.enabled !== true) return` at `:155` narrows `opts` to the first member, so `opts.spawner` is typed for `spawnerUnavailable` and T2.4's enabled case. `ConsoleRouteRegistrar.ts` deletes `:292`-`:293`. It already imports `loadShadowGenome` (`:32`) and needs no new import, so the net delta is -2. One restatement was not updated; see V19.
- **N31 closed.** The comments at `substrate-command.ts:7`, `:25`-`:27`, `main.ts:225` and `ConsoleRouteRegistrar.ts:290` are updated, and `fakeConfig` (`substrate-command.test.cjs:85`) is deleted.

## Findings (grounds)

**V19 (specification-drift)**: the V18 remediation is incomplete. The Affected Files entry for `QorLogicSkillIngestor.ts`, `qorCliRun.ts`, `shadow-genome-client.ts` and `substrate/QorScriptInvoker.ts` (plan line 127) still gives the iteration-6 shape `loadShadowGenome({ spawner, genomePath?, enabled? })`. That shape makes `spawner` required in every call, so `ConsoleRouteRegistrar.ts`'s `loadShadowGenome({ enabled: false })` would not compile. It contradicts LD2 (4)'s union and the `ConsoleRouteRegistrar.ts` entry. This is the same pattern as V17 (SG #392): a signature changed in LD2 but not in another restatement.

**Remediation**: Governor: make line 127 state the LD2 union (or refer to LD2 (4)) instead of `{ spawner, genomePath?, enabled? }`. Grep the plan for `genomePath?` and `loadShadowGenome(` and confirm that every option shape matches LD2. Then re-run /qor-audit.

## Notes (non-blocking)

- **N34**: the new citation `grep -n 'ConfigLike'` -> `25:`, `27:` lists only the comment lines. The command also prints `43:` (`type ConfigLike,` in the resolver import), `55:` and `86:`. The `:43` import goes with the deleted `PythonInterpreterResolver.ts` import, and `npm run compile` enforces that. If the citation is meant as command output, quote it in full.
- **N35**: T2.4's `loadShadowGenome({ enabled: true })` is shorthand. Under the union an enabled call must carry `spawner`, and T2.4 says each site gets a fake `EmbeddedSpawner`. In the implementation, pass the fake spawner explicitly.
- **N36**: the plan_grep_lint and canary WARNs are false positives (see Preflight). Codex is not installed, so the audit ran solo. The codex-plugin shortfall was emitted.

## Pass summary

All other passes raise no further grounds:

- **Security L3** and **OWASP** (A03 list-form argv, `shell: false`; A04 refuses with no fallback): unchanged. The disabled shadow-genome call now has no spawner at all, so it cannot spawn.
- **Ghost UI**, **Razor** (`ConsoleRouteRegistrar.ts` -2; `main.ts` within +3; suite within +3), **Dependency**, **Orphan** and **Macro architecture**: no grounds.
- **Infrastructure Alignment**: all new citations reproduce at d851947c (`main.ts:232`, `:225`; `substrate-command.ts:25`, `:27`, `:55`, `:86`; `ConsoleRouteRegistrar.ts:290`, `:293`; `substrate-command.test.cjs:85` and the seven call sites). N34 records the partial grep quote.
- **Feature Test Coverage**: no grounds.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Required next action

Governor: amend V19 (one plan-text line; no scope change) and re-run /qor-audit as iteration 8. Notes continue from N37.
