# AUDIT REPORT

**Date**: 2026-12-02
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 6, sha256 1858809d94b8080ee33bf0675ac90c299af7d095d7ef5bf5180eae40b74710bc)
**Baseline**: main@d851947c; branch `feat/463-pr2-embedded-consumption`
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, high-citation-surface). Codex is not installed on this host; a codex-plugin capability shortfall was emitted.

## Verdict: VETO

## Preflight

- governance-health (skill-entry): all OK.
- plan_iteration_status_lint: exit 0.
- prompt_injection_canaries: exit 0. WARN-only hits: three historical `<script` code spans in the ledger, and one in the plan's T2.12 descriptor ("an interpolated `<script>` value is escaped"), present in iteration 5 too. All benign.
- Step 0.4: the plan changed since iteration 5 (59bce3c0... -> 1858809d...). No carry-forward.
- Step 0.5: no cycle-count or session-total escalation.
- Step 0: plan-iter6.json found and valid; its plan_sha256 equals the file hash.
- plan_grep_lint: the same 8 false-positive WARNs as iterations 4-5. plan_text_consistency_lint and plan_signature_widening_caller_lint: clean.
- Diff against `pr2-plan-iter5.md`: confined to the iteration header, the iteration-5 history paragraph, the two caller entries, the `ConsoleRouteRegistrar.ts` entry, the FX715 suite disposition, T2.4 and the FX715 row.

## Iteration-5 grounds, re-verified at d851947c

- **V15 partly closed.** The caller entry drops `config: ConfigLike` from `createSubstrateRunner` and `registerSubstrateCommand`. The citations reproduce: `55:` and `86:` hold the parameter, and `58:` is its only use (`new PythonInterpreterResolver(config, ...)`). `main.ts:232` passes `getConfiguration('failsafe')`. The suite disposition drops the argument from the seven calls (`108:`-`238:`). Three other statements were not updated; see V17.
- **V16 closed.** `createSubstrateRunner` builds `new FeatureIndexVerifyAdapter(ws)` with no invoker (`:63`), and the adapter's `:6` reads "TS-local adapter (NOT a Python subprocess)". Only `SecretScannerModule` and `ModelPinningLintModule` take the invoker. The suite asserts the three lines at `:135-137`. The FX715 row and the suite disposition now name only the two invoker-backed lines.
- **N27 closed.** `ResolvedInterpreter` types `:149`, `:172`, `:207` and `:240`, and each now takes the narrowed `EmbeddedRuntime`.
- **N28 closed.** T2.4's preconditions are stated.
- **N29 not closed.** See V18.

## Findings (grounds)

**V17 (infrastructure-mismatch)**: the V15 remediation is incomplete. The plan now states two signatures for `createSubstrateRunner`/`registerSubstrateCommand`:
- **T2.13** still constructs `createSubstrateRunner(ws, bus, config, spawner)`. The iteration-5 remediation named T2.13 explicitly. Against the new three-parameter signature, the `.cjs` suite would pass `config` where the spawner goes and `spawner` into nothing.
- **LD12** still says the seven `substrate-command.test.cjs` call sites "keep their argument position". Dropping `config` shifts the spawner from fourth to third position.
- **LD2** still cites `createSubstrateRunner(ws, eventBus, config, run: RunCommand)` and says the two functions "take `spawner: EmbeddedSpawner` instead". That reads as replacing `run` only. LD2's `main.ts` sentence replaces `defaultRun` but does not remove the `:232` argument.

**Remediation**: Governor: make T2.13, LD12's suite entry and LD2's threading sentence state the signature `(ws, eventBus, spawner)` and the removal of `main.ts`'s `getConfiguration` argument. Then re-run /qor-audit.

**V18 (specification-drift)**: the N29 answer contradicts LD2 and LD6.
- `UNAVAILABLE_SPAWNER` is a module-level spawner exported by `embeddedRun.ts`. LD2's export inventory does not list it and states that "no unbound module-level spawner is exported, so no caller can bypass readiness".
- Its "readiness `unavailable`" is not a state of LD1 or LD6 (`verified`/`missing`/`corrupt`/`target-mismatch`/`blocked-by-policy`/`launch-refused`).
- `EmbeddedSpawner.readiness` is a `RuntimeReadiness` with `fromResolution`/`observeSpawn`/`snapshot`, so the constant has to carry a readiness object. That contradicts "no readiness object is built".
- The net delta of -1 omits the new `embeddedRun` import that `ConsoleRouteRegistrar.ts` needs (no existing import, `:4`-`:45`), so the delta is 0. LD12's `<= 0` still holds.

**Remediation**: Governor: add `UNAVAILABLE_SPAWNER` to LD2's exports and restate the invariant (the only exported spawner has `runtime` `undefined`, so its `run` returns `unavailableResult` and never spawns). Define its readiness with an existing state (or declare a new one in LD6). Correct the delta to 0. Then re-run /qor-audit.

## Notes (non-blocking)

- **N31**: after V15, these comments go stale and the implementation should update them: `substrate-command.ts:7` and `:25-27` (ConfigLike/resolver), `main.ts:225`, and `ConsoleRouteRegistrar.ts:290` (RunCommand/python). The suite's `fakeConfig` helper (`:85`) becomes unused; removing it helps the +3 bound.
- **N32**: the plan_grep_lint and canary WARNs are false positives (see Preflight).
- **N33**: Codex is not installed, so the audit ran solo. The codex-plugin shortfall was emitted.

## Pass summary

All other passes raise no further grounds:

- **Security L3** and **OWASP** (A03 list-form argv, `shell: false`; A04 refuses with no fallback; A08 nothing in scope): unchanged and confirmed by earlier audits. `UNAVAILABLE_SPAWNER` cannot spawn, because its runtime is `undefined` and the stub stays `enabled: false`.
- **Ghost UI**, **Razor**, **Dependency**, **Orphan** and **Macro architecture**: no grounds.
- **Infrastructure Alignment**: no grounds beyond V17. All 13 new citations reproduce at d851947c.
- **Feature Test Coverage**: FX715 is fixed. No other grounds.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Required next action

Governor: amend V17-V18 (plan text only; no scope change) and re-run /qor-audit as iteration 7. Notes continue from N34.
