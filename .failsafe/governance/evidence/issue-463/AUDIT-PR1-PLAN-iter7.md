# AUDIT REPORT

**Tribunal Date**: 2026-11-29T17:38:55Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 7, sha256 5eec16141dffebb83db55336988124e9241104cb1ae1a2c6dd23de5cbe7d0153)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter7.json`. That file is byte-identical to `plan.json`, with `iteration` 7, `source_revision` e1a607f4 and `supersedes_plan_sha256` 55d38c23.... The plan was committed at 47557b02 and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `47557b02`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter6.md` (VETO V40, notes N30-N32; ledger #1021; SG #363). Iteration 6 is preserved at `pr1-plan-iter6.md` (sha256 55d38c23..., verified), and I diffed it against iteration 7.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. `should_run_adversarial_mode()` is false and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `7f3a007a...`).
**Tooling**:
- qor-logic 0.176.1, installed and unmodified (host CPython 3.11).
- `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.
- Host Node v24.19.0 and the CI-line binary Node v22.23.5.
- Scratch work is in scratchpad `judge463-pr1-iter7`:
  - the helper is `ext/src/test/scripts/runtimeAssertions.cjs`;
  - the runner prototype is `runner.cjs`;
  - the fixtures are in `ext/src/test/fx/` and `outside/`;
  - the logs are `cases.log`, `seam.log` and `lints.log`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 7 replaces the per-file evidence rule with a per-test expectation list (`src/test/runtime-expected.json`), recorded through `recordRuntimeAssertion(t)` as `{ file, name: t.name }`. I tested the design on Node 22.23.5 and 24.19.0, directly and nested under `node --test` with `NODE_TEST_CONTEXT` deleted, and the results were identical on all four runs.

- **Every case T1.16 lists behaves as the plan says:**
  - skip, todo-throw, a false condition, a missing sibling, zero tests, never recording and an unexpected pair each fail;
  - todo-pass is accepted;
  - a require-time call and an unset environment each throw and fail the child.
- **V40 is closed. N30, N31 and N32 are closed.**

One new ground remains, V41. LD17 binds the runner to "the committed `src/test/runtime-expected.json`", and the locked signature `runRuntimeTests({ lockPath, runtimeDir, testFiles, cacheDir, offline, spawn })` has no way to supply another list. T1.16, however, runs fixture files in a temp dir outside `src/test` "with a fixture expectation list".

- **T1.16's positive cases fail under the committed list.** It always contains the four real pairs and never the fixture pairs, so "one passing file returns 0" and "a `todo` test whose assertions pass and which records is accepted" both return non-zero. I measured this on both Node lines.
- **A rule from iteration 6 was dropped.** Iteration 6 required every file in `testFiles` to appear in the evidence. Iteration 7 checks only the pairs the list names, so a discovered runtime file that the list omits and that runs nothing passes (measured). That is the V39 fail-open, now for unlisted files.

**Escalation (Step 0.5).** `cycle_count_escalator.check` and `check_session_total` both return `/qor-remediate` (signature `978ceefca32dc245`, count 3, from the three consecutive `infrastructure-mismatch` VETOs on iterations 4-6). Iteration 6's audit recorded both as None. I am a dispatched subagent, not the operator. I did not record an operator override and did not decline on the operator's behalf. I completed the audit as dispatched and surface the recommendation here and in the Next action section.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter7.json`; `plan_sha256` equals the target sha |
| Plan path | passed explicitly (argv-only) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 cycle-count / session-total | **both fire**: `/qor-remediate`, signature `978ceefca32dc245`, count 3 (surfaced; see the Executive Summary) |
| 0.6 lints | See below |
| 0.7 spec-delta (`spec_lint --files <plan> --delta`) | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand (`version_applicability.validate(plan, ".")` raises FileNotFoundError for `pyproject.toml`). The latest tag `v6.0.13` and `package.json` 6.0.13 agree, and this is a feature change toward v6.1.0. |

Step 0.6 lint results, identical to iteration 6:
- **No findings.** `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`.
- **No unjustified schema.** `gate_schema_freeze_lint` reports 0 unjustified.
- **No entry without an enforcer.** `sg_closure_lint`, with `--doctrine` set to the installed package, reports 40 entries and 0 without an enforcer.
- **Carried WARNs (N1).** `plan_grep_lint` reports the same 12 WARNs.
- **Unrelated WARN.** `ci_coverage_lint` reports 1 WARN (oss-sast semgrep).
- **Pre-existing, repository-wide.**
  - `workspace_fragility_check` is high.
  - `plan_live_progress_lint` reports 19 findings, all in existing UI templates and none in the plan.
  - `publication_boundary_lint` reports 595 findings, 0 of them in the plan.

### Empirical verification performed by the Judge

#### Diff against iteration 6

The diff has seven hunks:
- the iteration line;
- the iteration-4 history note, restored (N30);
- the new iteration-6 history block;
- LD17;
- the `embeddedRuntimeReal.runtime.cjs` Affected Files row;
- the NEW `runtime-expected.json` row;
- T1.16.

LD1-LD16, LD18, every other test, D1-D4, the Feature Inventory and the CI Commands are byte-unchanged.

#### Method

The helper prototype is exactly as LD17 states:
- `recordRuntimeAssertion(t)` throws without an object carrying a string `name`, and throws when `FAILSAFE_RUNTIME_ASSERTIONS` is unset;
- it writes `{ file, name: t.name }`;
- `file` is `path.relative(<ext>/src/test, filename)` with `/` separators;
- it also logs every candidate source for `filename` (`t.filePath`, `process.argv[1]`, `require.main.filename` and the first non-helper stack frame), plus `t.fullName` and the context's constructor name.

The runner prototype is exactly as LD17 states:
- spawn `node --test --test-reporter=tap <testFiles>` with `NODE_TEST_CONTEXT` deleted and a fresh evidence file;
- pass only if the child exits 0, no line is unparseable, every expected pair has at least one line, and no line names a pair outside the list;
- compare pairs case-insensitively on win32.

The only addition is that the prototype accepts the expectation list as an argument, which the declared signature does not (V41). Every case ran directly and nested inside an outer `node --test` file, on both Node lines. All four runs gave identical results, and every `filename` source agreed in every case.

#### LD17 expectation-list matrix (Node 22.23.5 and 24.19.0, direct and nested)

| Fixture | Expected pairs | Exit | Lines | LD17 result | Plan says |
|---|---|---|---|---|---|
| one test records | `a` | 0 | 1 | PASS | PASS |
| `skip: true` | `a` | 0 | 0 | FAIL, missing `a` | FAIL |
| `todo`, `assert.equal(1,2)` then records | `a` | 0 | 0 | FAIL, missing `a` | FAIL |
| `todo`, assertions pass, records | `a` | 0 | 1 | PASS (`# todo 1`, `# pass 0`) | accepted |
| test inside a false `if` | `a` | 0 | 0 | FAIL, missing `a` | FAIL |
| `a` records, sibling `b` unregistered | `a`, `b` | 0 | 1 | FAIL, missing `b` | FAIL |
| `a` and `b` record | `a`, `b` | 0 | 2 | PASS | PASS |
| zero tests | `a` | 0 | 0 | FAIL | FAIL |
| passing test, never records | `a` | 0 | 0 | FAIL | FAIL |
| extra recorded pair `zzz` | `a` | 0 | 2 | FAIL, unexpected `zzz` | FAIL |
| `rec()` at require time | `a` | 1 | 0 | FAIL (the helper throws and the file fails) | throws |
| `FAILSAFE_RUNTIME_ASSERTIONS` unset | `a` | 1 | 0 | FAIL (the helper throws inside the test) | throws |
| runtime `t.skip(); return` before recording | `a` | 0 | 0 | FAIL | (consistent) |
| nested subtest `outer > inner` records `st` | `inner` | 0 | 1 | PASS; `t.name` = `inner`, `t.fullName` = `outer > inner` | (N34) |
| same file, list names `outer` | `outer` | 0 | 1 | FAIL, missing `outer`, unexpected `inner` | (N34) |
| `describe` D1/`it x` records; D2/`it x` fails | `x` | 1 | 1 | FAIL (exit code) | (consistent) |
| two tests named `a`, the second skipped | `a` | 0 | 1 | PASS (N34) | -- |
| `rec({ name: "a" })` at require time, no tests | `a` | 0 | 1 | **PASS** (N33) | "no context throws" |
| `describe("a", (s) => rec(s))`, no tests | `a` | 0 | 1 | **PASS**; `SuiteContext` (N33) | -- |
| `describe("a")` with `before((t) => rec(t))` and a skipped `it` | `a` | 0 | 1 | **PASS**; `SuiteContext` (N33) | -- |
| top-level `before((t) => rec(t))`, skipped test `b` | `b` | 0 | 1 | FAIL, unexpected `<root>` | -- |

`t.filePath` exists on both lines and equals `argv[1]`, `require.main.filename` and the stack file. A fixture in a sibling directory outside `src/test` records `../../../outside/pass.runtime.cjs`. On another drive, `path.win32.relative('C:\\dev\\ext\\src\\test', 'D:\\tmp\\f.runtime.cjs')` returns the absolute `D:\tmp\f.runtime.cjs` (N35).

#### Expectation-list source and coverage (`seam.log`, both Node lines)

| Case | LD17 result |
|---|---|
| A: list `{}`, one skip-only file | **PASS(0)**, 0 lines |
| B: list `{}`, one zero-test file | **PASS(0)**, 0 lines |
| C: list names only `pass`; files `pass` and skip-only | **PASS(0)** |
| D: list names only `pass`; files `pass` and todo-throw | **PASS(0)** |
| E: the committed list (`scripts/embeddedRuntimeReal.runtime.cjs` -> T1.6, T1.10, T1.17, T1.21); T1.16's passing fixture outside `src/test` | **FAIL**: 4 real pairs missing, `../../../outside/pass.runtime.cjs::a` unexpected |
| F: the committed list; T1.16's todo-pass fixture | **FAIL**: 4 real pairs missing, fixture pair unexpected |

#### Iteration-6 notes

- **N30.** The iteration-4 `- **Notes**: N24 ...` line at plan line 54 is byte-identical to the same line in `pr1-plan-iter5.md` (sha256 85e45825..., verified), so it is restored verbatim. Closed.
- **N31.** LD17 now states that `file` is the path relative to `src/test` with `/` separators, compared case-insensitively on win32 and exactly elsewhere. Measured: every `filename` source agrees, and drive and name case are irrelevant under the win32 rule. Closed. The cross-drive residue is N35.
- **N32.** The helper takes the context and throws at require time and with the environment unset. Measured: both make the child fail. Closed. The residue is N33: a plain object or a `SuiteContext` passes the "context" check.

#### Citations re-verified

- `git show 938ed119:FailSafe/extension/src/test/qorlogic/pythonResolution.tempHygiene.test.cjs | grep -n NODE_TEST_CONTEXT` gives `54:    delete env.NODE_TEST_CONTEXT; ...`, which is correct.
- `judge463-pr1-iter6/cases.log`, the new citation for the `todo` claim, exists. Its `todo` and `todopass` rows show `# todo 1` with an evidence line and exit 0, which supports "they run `todo` bodies". My todo-throw row confirms that a throwing `todo` test still exits 0.
- `pr1-plan-iter5.md` sha256 is 85e45825..., which is correct.
- `src/test/runtime-expected.json`, `scripts/run-runtime-tests.cjs` and `src/test/scripts/runtimeAssertions.cjs` are absent at HEAD. All three are declared NEW in Affected Files.

### Grounds

**V41 (specification-drift): LD17 fixes the expectation list to the committed `src/test/runtime-expected.json`, and the locked `runRuntimeTests` signature has no input for another list. T1.16 needs a fixture expectation list for fixture files outside `src/test`, so its positive cases cannot return 0 and its "naming the pair" assertions cannot name fixture pairs. Iteration 7 also drops iteration 6's rule that every `testFiles` entry must have evidence, so a discovered runtime file that the list omits and that runs nothing passes.**

Evidence:
- **What the plan says.**
  - LD17: `runRuntimeTests({ lockPath, runtimeDir, testFiles, cacheDir, offline, spawn })` "returns 0 only if the child exits 0 and the evidence file holds, for every `(file, test name)` pair listed in the committed `src/test/runtime-expected.json`, at least one JSON line ... and no line names a pair outside the list".
  - The iteration-6 disposition (plan line 63): "LD17 now checks per test against a committed expectation list ... for PR-1 `scripts/embeddedRuntimeReal.runtime.cjs` -> the names of T1.6, T1.10, T1.17, T1.21".
  - T1.16: "`testFiles` naming fixture test files in a temp dir outside `src/test`: one passing file returns 0 ...; with a fixture expectation list, each of these returns non-zero with `embedded-runtime-no-tests-ran` naming the pair: ...; a `todo` test whose assertions pass and which records is accepted".
- **No seam.** No parameter, environment variable or path in the plan supplies a "fixture expectation list". The only injectable child-side seam, `spawn`, cannot change which list the runner reads. V37 removed `FAILSAFE_TEST_RUNTIME_LOCK` because a test-only override weakened the real run. Any undeclared expectation override reopens the same question, now for the list, and the plan does not answer it.
- **Measured: T1.16's positive cases fail.** Under the committed list, T1.16's passing fixture (case E) and its todo-pass fixture (case F) each return non-zero on Node 22.23.5 and 24.19.0. The four real pairs are missing, and the fixture pair is "unexpected" (recorded as `../../../outside/pass.runtime.cjs`). The negative cases do return non-zero, but they name the four real pairs, not the fixture pair T1.16 requires. Every T1.16 assertion on `embedded-runtime-no-tests-ran` therefore either fails or passes for the wrong reason.
- **Staging the fixtures inside `src/test` does not help.** T1.16 places them "in a temp dir outside `src/test`" (the V37 closure). The CLI discovers every `*.runtime.cjs` under `src/test`, and rewriting the committed list during `test:node` would mutate a tracked file.
- **Measured: iteration 6's per-file coverage rule was dropped.** Iteration 6 required "every file in `testFiles` appears in at least one JSON line", which closed V39 for zero-test and skip-only files. Iteration 7's rule consumes only the pairs the list names:
  - with list `{}`, a skip-only file or a zero-test file returns 0 (cases A and B);
  - with a list naming only one of two discovered files, a skip-only or todo-throwing second file returns 0 (cases C and D).

  The plan states no rule that every `testFiles` entry must have a key, that every key must name a `testFiles` entry, or that a missing, empty or malformed list fails. The CLI discovers every `*.runtime.cjs` under `src/test`, so this is the V39 fail-open again for any runtime file the list does not name.

Required correction (plan text only):
1. In LD17, declare where `runRuntimeTests` obtains the expectation list. Examples are an `expected` (or `expectedPath`) parameter that the CLI always sets to the committed file, or another declared seam. State that the CLI has no override for it, as for the lock.
2. In LD17, require that the list's file keys equal the set of `testFiles` entries (compared under the stated rule), that every key holds at least one name, and that a missing, empty, unparseable or mismatched list fails before or instead of passing.
3. In T1.16, pass the fixture list through that seam, with keys derived the way the helper derives `file`. Add cases where the list omits a `testFiles` entry, and where the list is empty or missing; each must return non-zero.

This is a Plan-text ground. T1.16's runner semantics have now been flagged by eight audits: program iteration 6 N6, and PR-1 iterations 1 (N5), 2 (N16), 3 (V37), 4 (V38), 5 (V39), 6 (V40) and this one.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18, V23, V25, V27-V36 | CLOSED, no regression | outside LD17, only history, two Affected Files rows and T1.16 changed |
| V37 | CLOSED, no regression | the function seam is intact, there is still no lock override, the printed lock and manifest lines remain, and the fixtures stay outside `src/test`. V41 notes that the expectation list lacks the equivalent seam. |
| V38 | CLOSED, no regression | `NODE_TEST_CONTEXT` is still deleted, and the empty `testFiles` is still refused. Re-measured: nested runs behave exactly as direct runs on both lines. |
| V39 | CLOSED for PR-1's configured file; **partial regression folded into V41** | zero-test and skip-only files fail when the list names them (measured). Iteration 7 dropped the per-`testFiles` rule, so a file the list omits that runs nothing passes (cases A-D). |
| V40 | CLOSED | the per-test expectation rule catches skip, todo-throw, a false condition, a missing sibling and never recording, and accepts todo-pass. The `todo` claim is corrected and cited (`judge463-pr1-iter6/cases.log`, verified). The real-file shape from V40 fails. All measured on Node 22.23.5 and 24.19.0, direct and nested. |
| iter-6 N30 | CLOSED | line 54 is byte-identical to `pr1-plan-iter5.md` |
| iter-6 N31 | CLOSED | the derivation and comparison of `file` are declared and measured. The residue is N35. |
| iter-6 N32 | CLOSED | the context and environment throws are declared and measured. The residue is N33. |
| N1, N9, N10, N12, N14, N15, N17, N18 | carried | not addressed and not blocking |
| iter-5 N28 residue | carried | T1.24's trailing clause, text only |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout-drift and manifest-drift all fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`. A04: the V41 fail-open is in a developer test runner that ships nothing, and it is classified as a plan contradiction. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS. Unchanged; the runner gains a set comparison within LD12's limits. |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS on the declared text. T1.16 invokes the runner and asserts exit codes and named reasons. The defect is that the declared unit cannot satisfy them (V41). |
| Feature Test Coverage | PASS. The runner row names fail-not-skip. |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | PASS. Every new citation is verified, and the Node `todo` behavior is measured and cited. |
| Plan-internal consistency | **VETO: V41** (LD17's fixed committed list and locked signature against T1.16's fixture list; the per-file rule dropped) |
| Filter-Stage Ordering | PASS. The runner refuses an empty list, verifies or builds, creates the evidence file, spawns, then checks the exit code and evidence. |
| Orphan Detection | PASS. `runtime-expected.json` and `runtimeAssertions.cjs` are read by `run-runtime-tests.cjs` and `embeddedRuntimeReal.runtime.cjs` (reached from `test:runtime`). |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 8, or take the escalation to `/qor-remediate`)

1. V41:
   - Declare the expectation-list input to `runRuntimeTests`, and state that the CLI has no override for it.
   - Require that the list's keys equal `testFiles`, with non-empty name sets, and that a missing, empty, unparseable or mismatched list fails.
   - In T1.16, pass the fixture list through the declared seam, and add the omitted-file and empty-list cases.

### Non-blocking notes

- N1 (carried): the 12 `plan_grep_lint` WARNs repeat.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N33: "throws when called without a context" does not define a context. Measured on both lines:
  - `rec({ name: "a" })` at require time records and passes;
  - a `describe("a", (s) => rec(s))` callback records a `SuiteContext` named `a` with zero tests, and passes;
  - a describe-level `before((t) => rec(t))` records the suite's name while the suite's only test is skipped, and passes.

  All three need an author error. The test contexts are `TestContext` on both lines.
- N34: `t.name` is the leaf name. A nested subtest records `inner` (`t.fullName` is `outer > inner`). Two tests with the same name in one file share a pair, so a recording `a` vouches for a skipped second `a` (measured PASS). Win32 case-insensitive comparison also merges names that differ only in case. PR-1's four names are distinct, so this does not bite here.
- N35: when `os.tmpdir()` is on another drive than the checkout, `path.relative` returns an absolute path (`D:\tmp\f.runtime.cjs`, so `D:/tmp/f.runtime.cjs` after the separator rewrite). T1.16's fixture keys must be derived the same way.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

`/qor-implement` is not authorized. The Step 0.5 escalator recommends `/qor-remediate` (cycle-count and session-total, signature `978ceefca32dc245`, count 3). That is the operator's decision, and no override was recorded. Otherwise, the Governor amends the plan text for V41 and re-runs `/qor-audit` (iteration 8, session `2026-11-29T1625-7fd869`). The protected workflow edits still need owner GO at merge.
