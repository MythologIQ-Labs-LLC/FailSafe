# AUDIT REPORT

**Tribunal Date**: 2026-11-29T17:28:52Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 6, sha256 55d38c23c2c2f8c956c017d25073d3733c7b2bc61a93157761623605f80e679a)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter6.json`. That file is byte-identical to `plan.json`, with `iteration` 6, `source_revision` eebc2e81 and `supersedes_plan_sha256` 85e45825.... The plan was committed at 855275fe and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `855275fe`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter5.md` (VETO V39, notes N27-N29; ledger #1020; SG #362). Iteration 5 is preserved at `pr1-plan-iter5.md` (sha256 85e45825..., verified), and I diffed it against iteration 6.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. The Codex plugin is not available and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `e1ce7559...`).
**Tooling**:
- qor-logic 0.176.1, installed and unmodified (host CPython 3.11).
- `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.
- Host Node v24.19.0 and the CI-line binary Node v22.23.5.
- Scratch work is in scratchpad `judge463-pr1-iter6`: the helper, the runner prototype, the fixtures, and `cases.log`, `paths.log` and `conc.log`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 6 replaces the TAP-count rule with an evidence file the runner owns. That closes V39 for the cases V39 named:
- a file with no tests records nothing and fails;
- a skip-only file records nothing and fails;
- a passing file that never calls the helper fails.

I reproduced all three on Node 22.23.5 and 24.19.0, both directly and nested under `node --test`. N27, N28 and N29 are closed. Nothing earlier regressed.

One new ground remains, found by running the new rule against Node's real behavior for `todo` tests and against the shape of the one real runtime file.

- **V40.** The plan says "a file whose tests are skipped, todo-only or absent records nothing and fails", and T1.16 requires a todo-only fixture to return non-zero with `embedded-runtime-no-tests-ran`.
  - **Todo bodies run.** Node runs a `todo` test's body and does not fail the run when that body throws. A todo-only test that follows the plan's own convention (`recordRuntimeAssertion(name)` after its last assertion) writes an evidence line, and the LD17 rule returns 0: `# todo 1`, `# pass 0`, exit 0, on both Node lines.
  - **The rule is per file.** It never reads the recorded `name`. The single real runtime file `embeddedRuntimeReal.runtime.cjs` carries all four tests that D4 claims pass in `test:runtime` (T1.6, T1.10, T1.17 and T1.21). A run in which T1.6 records, T1.10 is `todo` with a failing assertion, T1.17 is never registered and T1.21 is skipped returns 0.
  - **Same fail-open as V39.** That is the fail-open V39 described ("every case inside a host-family condition that is false", "skip-gated"), moved from file granularity to test granularity inside the only file that matters.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; identical to `plan-iter6.json`; `plan_sha256` = target sha |
| Plan path | passed explicitly (argv-only) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 cycle-count / session-total | both None |
| 0.6 lints | See below |
| 0.7 spec-delta (`spec_lint --files <plan> --delta`) | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand (`version_applicability.validate(plan, ".")` raises FileNotFoundError for `pyproject.toml`). The latest tag `v6.0.13` and `package.json` 6.0.13 agree, and this is a feature change toward v6.1.0. |

Step 0.6 lint results, identical to iteration 5:
- **No findings.** `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`.
- **No unjustified schema.** `gate_schema_freeze_lint` reports 0 unjustified.
- **No entry without an enforcer.** `sg_closure_lint`, with `--doctrine` set to the installed package, reports 40 entries and 0 without an enforcer.
- **Carried WARNs (N1).** `plan_grep_lint` reports the same 12 WARNs, against LD text that is unchanged outside LD17.
- **Unrelated WARN.** `ci_coverage_lint` reports 1 WARN (oss-sast semgrep).
- **Pre-existing, repository-wide.**
  - `workspace_fragility_check` is high.
  - `plan_live_progress_lint` reports 19 findings, all in existing UI templates and none in the plan.
  - `publication_boundary_lint` reports 595 findings, 0 of them in the plan.

### Empirical verification performed by the Judge

#### Diff against iteration 5

The diff has nine hunks:
- the iteration line;
- the iteration-4 history note (rewritten, see N30);
- the new iteration-5 history block;
- LD17;
- the `embeddedRuntimeReal.runtime.cjs` Affected Files row;
- the NEW `runtimeAssertions.cjs` row;
- the `package-all-targets.cjs` row (N27);
- T1.16;
- the Unit Tests heading (N28).

LD1-LD16, LD18, every other test, D1-D4, the Feature Inventory and the CI Commands are byte-unchanged.

#### The method

The plan does not declare how the helper learns `file` (see N31). The helper therefore recorded three candidates:
- `process.argv[1]`;
- `require.main.filename`;
- the first non-helper frame of the call stack.

The runner prototype (`proto-runner.cjs`) implements LD17 as written:
- spawn `process.execPath --test --test-reporter=tap <testFiles>`;
- delete `NODE_TEST_CONTEXT`;
- set `FAILSAFE_RUNTIME_ASSERTIONS` to a fresh empty file;
- pass only if the child exits 0, no line is unparseable, and every `testFiles` entry appears in at least one line.

I ran each fixture directly, and nested inside an outer `node --test` file (the `test:node` shape), on Node 22.23.5 and 24.19.0. The results were identical across the two lines and across direct and nested runs, and all three `file` candidates agreed in every case.

#### LD17 evidence-file matrix

| Fixture | Exit | TAP summary | Evidence lines | LD17 result |
|---|---|---|---|---|
| one passing test, records | 0 | tests 1, pass 1 | 1 | returns 0 (correct) |
| records in test a, test b fails | 1 | tests 2, fail 1 | 1 | non-zero (correct: exit code) |
| records then fails in the same test | 1 | tests 1, fail 1 | 1 | non-zero (correct) |
| **zero tests** | 0 | tests 1, pass 1 | 0 | non-zero (V39 closed) |
| **only test skipped** | 0 | tests 1, skipped 1 | 0 | non-zero (V39 closed) |
| `describe` skipped | 0 | tests 0 | 0 | non-zero |
| passing test, never records | 0 | tests 1, pass 1 | 0 | non-zero (correct) |
| **only test `todo`, asserts then records (the plan's convention)** | **0** | **tests 1, pass 0, todo 1** | **1** | **returns 0 (contradicts plan and T1.16)** |
| only test `todo`, records then throws | 0 | todo 1 | 1 | returns 0 |
| records in test a; test b `todo` with a failing `assert.fail` | 0 | pass 1, todo 1 | 1 | returns 0 (failure masked) |
| records in test a; test b skipped | 0 | pass 1, skipped 1 | 1 | returns 0 |
| **real-file shape**: T1.6 records; T1.10 `todo` with `assert.equal(1,2)`; T1.17 inside a false `if`; T1.21 `skip` | **0** | **tests 3, pass 1, skipped 1, todo 1** | **1** | **returns 0** |
| records at require time, no tests | 0 | tests 1, pass 1 | 1 | returns 0 (convention-only; N32) |
| records from a `setTimeout` after the test returns | 0 | pass 1 | 1 | returns 0 |

#### Concurrency

The run used eight `*.runtime.cjs` files of 300 tests each, every test appending one line, with line padding of 0, 5,000 and 70,000 bytes, three repetitions per size, on both Node lines. Every run produced 8 distinct child pids (process isolation, `availableParallelism` 16), exactly 2,400 lines, 0 unparseable lines and no missing file. `fs.appendFileSync` from concurrent test-file processes does not interleave on this host. Any interleaving would in any case surface as an unparseable line, which LD17 fails closed on.

#### Path identity on Windows

Measured on both lines with `fx\pass.runtime.cjs` passed in seven forms:
- absolute as given;
- lower-case drive;
- upper-case drive;
- forward slashes;
- relative;
- with a `.` segment;
- an upper-cased file name.

The child's `argv[1]`, `require.main.filename` and stack file name are always identical to each other and equal `path.resolve(<as given>)`. Drive-letter case and file-name case are preserved as given, and slashes, relative paths and `.` segments are normalized.

An exact string comparison against the runner's `testFiles` therefore fails for forward-slash, relative or dot-segment inputs, and passes after `path.resolve`. The failure direction is closed: a missed match fails the run, it never passes it. The CLI discovers files with `path` joins, which yields absolute backslash paths, so the real path matches. LD17 does not state the normalization (N31).

#### Iteration-5 notes

- **N27.** `createDefaults(run = runNode, readRuntimeManifest = defaultReadRuntimeManifest)` names the hoisted function declaration `runNode` at `package-all-targets.cjs:29`, verified at HEAD (`function runNode(script, args)`). The parameter has a different name, so there is no TDZ. Closed.
- **N28.** The heading at plan line 194 now reads `packageAllTargetsRuntime.test.ts` (FX950). Closed. T1.24's trailing "every existing case ... keeps its assertions" still refers to the other file; this is text only and is carried under N28.
- **N29.** LD17 now says that the runner "passes the child's TAP output through to its own stdout", and T1.16 asserts it. Closed.

#### Precedent re-verified

`git show 938ed119:FailSafe/extension/src/test/qorlogic/pythonResolution.tempHygiene.test.cjs | grep -n NODE_TEST_CONTEXT` gives `54:    delete env.NODE_TEST_CONTEXT; // ...`, which is correct.

### Grounds

**V40 (infrastructure-mismatch): LD17's evidence rule is per file, and the plan states that a `todo` test records nothing, which is false. Node runs `todo` bodies, so a todo-only fixture that follows the plan's convention passes the runner, and T1.16's todo case cannot pass as specified. Because the recorded `name` is never checked, any one recording test vouches for every skipped, todo or unregistered sibling in the one real runtime file that D4 cites four times.**

Evidence:
- **The plan's claims.**
  - Iteration-5 disposition (plan line 58): "A file whose tests are skipped, todo-only or absent records nothing and fails."
  - LD17: "returns 0 only if the child exits 0 and every file in `testFiles` appears in at least one JSON line of the evidence file, each written by `recordRuntimeAssertion(name)` ... after a test's last assertion", and "TAP counts are not used: Node 22 and 24 report a file with no tests, or only skipped or todo tests, as a passing test".
  - Affected Files: "every test calls `recordRuntimeAssertion`".
  - T1.16: "one whose only test is todo ... each return non-zero with `embedded-runtime-no-tests-ran` naming that file".
- **Measured: todo bodies run.** On Node 22.23.5 and 24.19.0, directly and nested with `NODE_TEST_CONTEXT` deleted, `test('t', { todo: true }, () => { assert.ok(true); recordRuntimeAssertion('t'); })` writes one evidence line, the child exits 0, and the TAP summary is `# tests 1`, `# pass 0`, `# todo 1`. A runner implemented as LD17 states returns 0. Node executes a `todo` test's function and reports its result as `# TODO` without failing the run. Skip is the directive that suppresses the body.
- **T1.16's todo case is unsatisfiable or vacuous.**
  - If its fixture follows the declared convention, the runner returns 0 and T1.16 fails.
  - If the fixture omits the helper call, the case is identical to "a passing file that never calls `recordRuntimeAssertion`" and proves nothing about `todo`.
  - The plan's stated reason for the case ("todo-only ... records nothing") is wrong either way.
- **Measured: a failing todo is masked.** In a file where one test records, a sibling `todo` test whose `assert.fail` throws is invisible: exit 0, one line, runner returns 0. The same holds for a skipped sibling, and for a sibling that is never registered because it sits inside a false host condition.
- **The real file.** `embeddedRuntimeReal.runtime.cjs` is the only runtime file (Affected Files, LD17), and it holds T1.6, T1.10, T1.17 and T1.21.
  - D4 states: "T1.6, T1.10, T1.17 and T1.21 pass locally at the exact head in `test:runtime`".
  - Under LD17 it is enough for one of the four to record. The measured real-file shape (T1.6 records, T1.10 todo-and-failing, T1.17 unregistered, T1.21 skipped) returns 0.
  - The evidence lines carry `name`, but LD17's pass rule never reads it.
- **This is V39's defect.** V39's evidence named "every case inside a host-family condition that is false" and "every case could be skip-gated" as the way `test:runtime` reports success without running the runtime assertions, and required that a runner "which ran no test fails it". Iteration 6 makes that hold per file, but the plan's own D4 claim is per test. T1.6 already has host-family branches ("on Windows the launcher starts with the pinned stub bytes"), so a conditionally registered or skip-gated case is a realistic implementation, not a contrived one.
- **No citation.** The plan gives no source or measurement for the `todo` claim. The iteration-5 measurement it cites (`judge463-pr1-iter5/tap-matrix.log`) shows only that a todo test does not fail the TAP summary, not that its body does not run. Under the Infrastructure Alignment Pass, a behavioral-semantics claim about a child process needs upstream or in-repo citation (SG-006, SG-010).

Required correction (plan text only):
1. In LD17, make the pass rule detect a test that did not run or did not complete, at the granularity D4 claims. Any rule that the measured real-file shape above fails, and that the all-four-recorded shape passes, meets this bar. Two examples:
   - every expected test name per runtime file must appear in the evidence, with the expected set declared by the runtime file or by the runner;
   - every evidence `name` must match a TAP `ok` line that carries no `# SKIP` or `# TODO` directive, and the run must hold no `# SKIP` or `# TODO` directive at all.
2. State how `todo` is treated, and correct the "todo-only ... records nothing" sentence. Cite the measurement that Node runs `todo` bodies and exits 0 when they throw.
3. In T1.16, make the todo case a fixture that follows the recording convention and must still return non-zero. Add a case where one test records and a sibling is skipped, todo or unregistered, which must return non-zero naming the missing test.

This is a Plan-text ground. T1.16's runner semantics have now been flagged by seven audits: program iteration 6 N6, and PR-1 iterations 1 (N5), 2 (N16), 3 (V37), 4 (V38), 5 (V39) and this one.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18, V23, V25, V27-V36 | CLOSED, no regression | outside LD17 only history, two Affected Files rows, the `package-all-targets.cjs` row, T1.16 and one heading changed. The `local` runner rule, the three-function split and the `() => null` call sites are intact. |
| V37 | CLOSED, no regression | function seam, no lock override, printed lock and manifest lines, and fixture files outside `src/test` are all unchanged |
| V38 | CLOSED, no regression | `NODE_TEST_CONTEXT` is still deleted for the child, and the empty list is still refused. Re-measured: nested runs behave exactly as direct runs on both lines. |
| V39 | CLOSED | the TAP-count rule is gone. Zero-test, skip-only, `describe`-skipped and never-recording files each fail under the evidence rule (measured on Node 22.23.5 and 24.19.0, direct and nested). The residual todo and per-test defect is new ground V40. |
| iter-5 N27 | CLOSED | `run = runNode` names the hoisted `runNode` at `:29`; no TDZ |
| iter-5 N28 | CLOSED | the heading is corrected; T1.24's trailing clause is carried as text-only residue |
| iter-5 N29 | CLOSED | TAP pass-through declared and tested in T1.16 |
| N1, N9, N10, N12, N14, N15, N17, N18 | carried | not addressed and not blocking |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout-drift and manifest-drift all fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`. A04: V40 is a fail-open in a developer test runner that ships nothing, classified under Infrastructure Alignment. A08: JSON only, with evidence lines parsed by `JSON.parse` and an unparseable line failing. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS. Unchanged from iteration 5. `runtimeAssertions.cjs` is a small new helper within LD12's limits. |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS on the declared text. T1.16 asserts real exit codes and named reasons. The defect is that its todo case contradicts Node's behavior (V40). |
| Feature Test Coverage | PASS. The runner row names fail-not-skip, and V40 is the gap in how that is achieved. |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | **VETO: V40** (Node runs `todo` bodies, so the plan's todo claim is false; the per-file rule cannot back D4's per-test claim) |
| Filter-Stage Ordering | PASS. The runner refuses an empty list, verifies or builds, creates the evidence file, spawns, then checks the exit code and evidence. |
| Orphan Detection | PASS. `runtimeAssertions.cjs` is required by `embeddedRuntimeReal.runtime.cjs` (reached from `test:runtime`) and by T1.16's fixtures. The other new files are as in iteration 5. |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 7)

1. V40:
   - In LD17, declare a pass rule that fails when any expected test in a runtime file was skipped, todo, unregistered or ended without recording.
   - Correct the `todo` claim, with its measurement cited.
   - Make T1.16's todo case follow the recording convention, and add a recording-sibling case.

### Non-blocking notes

- N1 (carried): the 12 `plan_grep_lint` WARNs repeat.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N30: the iteration-4 history note (plan line 54) was rewritten in iteration 6 from `createDefaults(runNode = realRunNode, ...)` to `createDefaults(run = runNode, ...)`. The history block should record what iteration 5 said; `pr1-plan-iter5.md` preserves the original. The N27 disposition on line 59 already carries the correction.
- N31: LD17 does not say how `recordRuntimeAssertion(name)` derives `file`, or how the runner compares it. Measured: the child sees `path.resolve(<given>)`, with drive and name case preserved, so the runner must compare against `path.resolve` of its own `testFiles`. The failure is closed (a mismatch fails the run), but T1.16's positive case depends on it.
- N32: a call at require time, outside any test, records a line for a file with no tests (measured: returns 0). The "after a test's last assertion" rule is convention only. LD17 also does not say what the helper does when `FAILSAFE_RUNTIME_ASSERTIONS` is unset, for example under a direct `node --test`.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

The Governor amends the plan text for V40 and re-runs `/qor-audit` (iteration 7, session `2026-11-29T1625-7fd869`). `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
