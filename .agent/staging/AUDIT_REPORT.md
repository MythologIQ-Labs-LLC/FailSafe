# AUDIT REPORT

**Tribunal Date**: 2026-12-02T02:05:52Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 22, sha256 d19675709fdff4ebd811ea25aa86efe16743f7d77acc7bc2144300bb9cecea76)
**Plan binding**: plan committed at `5d7e7ad7`. Gate `.qor/gates/2026-11-29T1625-7fd869/plan-iter22.json` is byte-identical to `plan.json` (provenance too). Its `plan_sha256` equals the file, and `supersedes_plan_sha256` equals iteration 21: `pr1-plan-iter21.md` hashes to aad04b99..., which matches the plan at `737b54ec`.
**Session**: `2026-11-29T1625-7fd869`, passed explicitly. `session_id()` was not called, and `.qor/session/current` is unchanged.
**Prior**: iteration 21 VETO V81-V82 (Entry #1046, `AUDIT-PR1-PLAN-iter21.md`).
**Owner decisions**: 1-19 not reopened.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` returned `option_b_required: true` (high-citation-surface), and this dispatch is the Option B review. Codex is not installed on this host, so this is a solo audit; the `codex-plugin` shortfall was emitted (523b2740...). The owner's GitHub Codex PR reviewer is to be requested on PR #740 at the final head.
**Step 0.5**: `check` returned None. `check_session_total` fired (session-total, count 4), and owner override 925402bb declines it.
**Lints**: governance-health found nothing outside OK. These exited 0: `plan_iteration_status_lint`, `plan_text_consistency_lint`, `plan_test_lint`, `plan_grep_lint`, `plan_feature_tdd_lint`, `plan_enumeration_lint`, `delivery_branch_lint`, `ci_coverage_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `runtime_contract_walk` and `gate_schema_freeze_lint`. Prompt-injection canaries exited 0, with four pre-existing `<script` code-span WARNs in META_LEDGER and none in the plan. Step 0.4: the plan hash differs from the prior audit target, so there is no short-circuit.

---

## VERDICT: PASS

---

### Diff against iteration 21 (complete)

The changes are limited to:

- the iteration number;
- the `**boundaries**` limitation (line 19);
- the history paragraph;
- the end of LD22;
- D4;
- the qualification CI Command (mirrored in the gate's `ci_commands`).

Nothing else changed. Commit `5d7e7ad7` touches only the plan, `pr1-plan-iter21.md`, `HOSTBUILD-PR1-ee1c681f.md` and the gate-writer script. It changes no source, workflow, lock or glossary.

### Grounds closed

- **V81 closed**: D4 and LD22 now bind `test:node` at the sealed head in two places:
  - The seal runs it on the development host, and only `pythonResolution.adversarial.test.cjs` T13 (g) and `LD20: the planted-Python suite runs all 16 tests and leaves its temp folder empty` may fail. Each failure is recorded with its Code Integrity event.
  - The exact-head `pr-full-test.yml` `test:all` must pass before the merge evidence. `pr-full-test.yml` runs on every `pull_request` with no draft skip, so the requirement is achievable.

  Dependency check, re-derived:
  - T13 (g) calls `AdapterService.checkState`, which runs `pip3 --version` and then `pip --version` (AdapterService.ts:151-157). Those calls resolve through the trusted `PIP3`/`PIP` specs (`trustedExecutable.ts`, `searchPath`) to the host Python's `pip3.exe`/`pip.exe` launchers. The test asserts `pipAvailable === true`, so it fails when Smart App Control blocks those launchers.
  - The LD20 wrapper (`pythonResolution.tempHygiene.test.cjs:49`) re-runs the suite and asserts exit 0 and `fail 0`, so it fails as a consequence of T13 (g).
  - The other T13 cases are unaffected. (f) uses `<python> -P -m pip`. The plants are copies of the signed `node.exe`, and (j) uses the signed base `python.exe`.
  - The test name in D4 matches the source exactly. Neither file nor `AdapterService.ts` changed in `4ede0c14^..HEAD`.
- **V82 closed**: the line-19 limitation now cites LD22 and runs 46471074706/46471074112, plus the sealed-head binding. It agrees with the gate's `boundaries.limitations`.

### Notes disposition

- **N146 closed**: D4 and the CI Command now say "code identical to the PR head (run 46471074706 at `39042745`, LD22)" and that the run is not repeated while the code is unchanged.
- **N147 closed**: `HOSTBUILD-PR1-ee1c681f.md` records the head, the Node v22.23.5 zip digest, two builds at manifest `dda0dcc4...` (equal to the lock), two `--require-runtime` validations and the window. I independently queried `Microsoft-Windows-CodeIntegrity/Operational` and found 0 events with IDs 3033/3076/3077 in 01:18:07Z-01:29:15Z; the same query returns 274 events since 2026-11-29, so the query itself works. `ee1c681f` is an ancestor of HEAD, and `39042745..ee1c681f` has 0 paths under `FailSafe/`, `.github/` or `tools/`.
- **N148**: accepted as stated.
- **N149 closed**: LD22 now records that the Ubuntu run skipped the win32-only cases.

### Re-verified

- Code identity: `git diff --name-only 39042745 HEAD` lists nothing outside the LD22 governance set.
- Release block, signing, offline behaviour and the runtime manifest identity are untouched.

### Passes

| Pass | Result |
|---|---|
| Security / OWASP | No change from iteration 20 |
| Ghost UI | No change from iteration 20 |
| Razor | No change from iteration 20 |
| Dependency | No change from iteration 20 |
| Orphan | No change from iteration 20 |
| Macro | No change from iteration 20 |
| Test Functionality | No change from iteration 20 |
| Feature Test Coverage | No change from iteration 20 |
| Infrastructure Alignment | Re-walked for the changed text, PASS |

### Notes (non-blocking)

- **N150**: the CI Commands line still reads "`npm run test:node` once on the development host, recorded as the Smart App Control result". It names neither the sealed head nor the two-case allowance. D4 governs, so at the seal the run must be at the sealed head and must meet D4's criterion. The earlier `ee1c681f`-era run does not satisfy it.
- **N151**: the Node zip sha256 in HOSTBUILD was not re-checked against `SHASUMS256.txt` (no network fetch in this audit).
- **N152**: the two HOSTBUILD VSIX sha256 values differ because of zip timestamps. Reproducibility is bound by the manifest digest, which is the plan's existing criterion.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
Step 0.5 session-total escalation is declined by owner override 925402bb. The verdict stands on its merits.

### Required next action

Proceed to `/qor-implement` (seal per D4, including both sealed-head `test:node` bindings).
