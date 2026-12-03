# AUDIT REPORT

**Tribunal Date**: 2026-11-29T17:18:20Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 5, sha256 85e45825a246710c777dd74fafa69bc72eab4f72b68f4357666b542ee5de7d59)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter5.json`. That file is byte-identical to `plan.json`, with `iteration` 5, `source_revision` ffe5ced8 and `supersedes_plan_sha256` 4cdb620f.... The plan was committed at 732c08bf and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `732c08bf`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter4.md` (VETO V38, notes N24-N26; ledger #1019; SG #361). Iteration 4 is preserved at `pr1-plan-iter4.md` (sha256 4cdb620f..., verified), and I diffed it against iteration 5.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. The Codex plugin is not available and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `51404f3a...`).
**Tooling**:
- qor-logic 0.176.1, installed and unmodified (host CPython 3.11).
- `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.
- Host Node v24.19.0 and the CI-line binary Node v22.23.5.
- Scratch work, the fixtures and `tap-matrix.log`, is in scratchpad `judge463-pr1-iter5`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 5 closes V38 as V38 was stated:
- The child `node --test` is spawned with `NODE_TEST_CONTEXT` deleted. I reproduced on both Node lines that the failing fixture then exits 1.
- An empty `testFiles` is refused with a named reason before any spawn.

N24, N25 and N26 are closed in text. Nothing regressed, because the diff touches only the declared lines.

One new ground remains, found by running the plan's new pass rule against Node 22's actual TAP output.

- **V39.** LD17 now says `runRuntimeTests` "returns 0 only if the child exits 0 and its TAP summary reports at least one test and no failure (`embedded-runtime-no-tests-ran` for a zero count)". T1.16 requires "a fixture file containing zero tests returns non-zero with `embedded-runtime-no-tests-ran`".
  - **Zero-test files.** On Node 22.23.5 and Node 24.19.0, `node --test --test-reporter=tap` reports a file that registers no tests as one passing test: `ok 1 - zero.runtime.cjs`, `# tests 1`, `# pass 1`, `# fail 0`, exit 0. The same holds when nested under `node --test` with `NODE_TEST_CONTEXT` deleted, the shape LD17 specifies.
  - **Skipped-only files.** A file whose only test is skipped reports `# tests 1`, `# pass 0`, `# fail 0`, `# skipped 1`, exit 0.

  So for any non-empty file list the summary count is at least the number of files. `embedded-runtime-no-tests-ran` can never be produced, T1.16's zero-test case cannot pass as specified, and the runner still returns 0 for a runtime file that ran no test. That is the fail-open V38 was raised to close, and it contradicts LD17's "fails, never skips".

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; identical to `plan-iter5.json`; `plan_sha256` = target sha |
| Plan path | passed explicitly (argv-only) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 cycle-count / session-total | both None |
| 0.6 lints | See below |
| 0.7 spec-delta | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand (no `pyproject.toml`; `version_applicability.validate` raises FileNotFoundError). The latest tag and `package.json` are both 6.0.13, and this is a feature change toward v6.1.0. |

Step 0.6 lint results:
- **No findings.** `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`.
- **No unjustified schema.** `gate_schema_freeze_lint` reports 0 unjustified.
- **No entry without an enforcer.** `sg_closure_lint`, with `--doctrine` set to the installed package, reports 40 entries and 0 without an enforcer.
- **Carried WARNs (N1).** `plan_grep_lint` reports the same 12 WARNs as iterations 1-4, against LD text that is byte-unchanged.
- **Unrelated WARN.** `ci_coverage_lint` reports 1 WARN (oss-sast semgrep).
- **Pre-existing.**
  - `workspace_fragility_check` is high.
  - `plan_live_progress_lint` has 0 findings.
  - `publication_boundary_lint` has 595 findings repository-wide, 0 of them in the plan.

### Empirical verification performed by the Judge

#### Diff against iteration 4

The diff has twelve hunks:
- the iteration line;
- the new iteration-4 history block;
- LD17;
- the `package-all-targets.cjs` Affected Files row (N24);
- the `.gitignore` row (N26);
- the `packageAllTargets.test.ts` row and the NEW `packageAllTargetsRuntime.test.ts` row (N25);
- T1.16;
- T1.22 and T1.24;
- the FX950 row;
- the `npm test` CI Commands line.

LD1-LD16, LD18, every other test, D1-D4 and the rest of the FX table are byte-unchanged, so no earlier ground can have regressed through the text.

#### V38, part 1: the recursion guard

I ran an outer `node --test` file (the `test:node` shape, `run-node-tests.cjs:26`) that spawns `process.execPath --test --test-reporter=tap <fixture>` with and without `NODE_TEST_CONTEXT` deleted:

| Node | Variable | Failing fixture | Passing fixture | TAP summary |
|---|---|---|---|---|
| 22.23.5 and 24.19.0 | inherited | exit 0 | exit 0 | none (recursion warning, nothing run) |
| 22.23.5 and 24.19.0 | deleted | exit 1 | exit 0 | present |

The deletion therefore closes the recursion-guard half of V38. When the variable is inherited, no summary is printed at all. LD17's "returns 0 only if ... its TAP summary reports" then fails closed on that path, provided a missing summary counts as failure.

#### V38, part 2: the empty list

LD17 refuses an empty `testFiles` with `embedded-runtime-no-test-files` before any spawn, and T1.16 tests it. I reproduced that `node --test --test-reporter=tap` with no file arguments in an empty directory prints `1..0`, `# tests 0` and exits 0 (Node 22.23.5), so the refusal is necessary and sufficient for that path.

#### Precedent citation

`git show 938ed119:FailSafe/extension/src/test/qorlogic/pythonResolution.tempHygiene.test.cjs | grep -n NODE_TEST_CONTEXT` gives `54:    delete env.NODE_TEST_CONTEXT; // the child reports its own counts, not through this runner`, which is correct.

That precedent asserts exact counts (`count('tests') === 16`, `count('pass') === 14`, `count('skipped') === 2`). It does not use a lower bound of one, and that difference is the root of V39.

#### TAP summary rule (V39)

Measured with `node --test --test-reporter=tap <file>` on Node 22.23.5 (the CI line) and host Node 24.19.0. The two lines give identical results.

| Fixture | Exit | Summary |
|---|---|---|
| one passing test | 0 | tests 1, pass 1, fail 0 |
| one failing test | 1 | tests 1, pass 0, fail 1 |
| **no tests at all** (comment only) | **0** | **tests 1, pass 1, fail 0** (`ok 1 - zero.runtime.cjs`, the file reported as a test) |
| **one test, `skip`** | **0** | **tests 1, pass 0, fail 0, skipped 1** |
| one test, `todo` (throws) | 0 | tests 1, pass 0, fail 0, todo 1 |
| top-level throw | 1 | tests 1, fail 1 |
| pass file + zero-test file | 0 | tests 2, pass 2 |

I repeated the table nested under `node --test` with `NODE_TEST_CONTEXT` deleted, and the results are identical. Every count I report is the TAP summary line. A test's own stdout cannot spoof it, because Node escapes the comment as `# \# tests 5`.

#### CLI child-process case (N26)

- The CLI is `node scripts/run-runtime-tests.cjs`, not `node --test`, so the inherited variable does not affect it.
- With `FAILSAFE_TEST_RUNTIME_DIR` naming a fixture runtime, it prints the committed lock's path and sha256 and then fails `embedded-runtime-unverified` before discovering or spawning any test file.
- It needs neither the network nor a cache, because offline mode and the runtime override short-circuit the build.

N26 is closed. On the real path the CLI must capture the child's stdout to parse the summary. LD17 does not say that the CLI echoes that TAP to the run log the implement and seal records cite (N29).

#### `createDefaults` defaults (N24)

- `createDefaults(runNode = realRunNode, readRuntimeManifest = defaultReadRuntimeManifest)` makes T1.24's `createDefaults().readRuntimeManifest` well-defined, and T1.22's spy now writes the VSIX file for `package-target.cjs` calls (`package-all-targets.cjs:53` checks `fs.existsSync(file)`). N24 is closed.
- `realRunNode` does not exist. The module-level function is `runNode` (`package-all-targets.cjs:29`), and a default written `runNode = runNode` would throw a TDZ ReferenceError. The rename or alias is implied but not declared (N27).
- The spy must also return true for `validate-vsix.cjs` calls (`:54`). That is implicit and trivial.

#### `packageAllTargetsRuntime.test.ts` split (N25)

- `vscodeTestConfigs.cjs` collects `out/test/!(extension-arch)/**/*.test.js` in the default configuration.
- `runnerFor` claims every `.test.ts` outside `extension-arch/` (`test-file-discovery.cjs:29`).
- The census enumerates from disk with no pinned count.

So the new sibling of the 188-line `packageAllTargets.test.ts` is collected by `npm test` and is not an orphan. The existing file gets the four injected-reader edits, at :80, :107, :124 and :140 (verified), and stays near 192 lines. N25 is closed.

The Unit Tests heading at plan line 188 still reads "`packageAllTargets.test.ts` (FX950):" above bullets tagged `packageAllTargetsRuntime.test.ts`. T1.24's trailing "every existing case ... keeps its assertions" refers to the other file (N28, text only).

### Grounds

**V39 (infrastructure-mismatch): the runner's TAP pass rule ("at least one test and no failure") cannot tell a file that ran no test from one that did. Node 22 reports a zero-test file as one passing test and a skip-only file as one test with no failure, so `embedded-runtime-no-tests-ran` is unreachable, T1.16's zero-test case cannot pass as specified, and the runner still fails open.**

Evidence:
- LD17: "returns 0 only if the child exits 0 and its TAP summary reports at least one test and no failure (`embedded-runtime-no-tests-ran` for a zero count)". The iteration-4 disposition: "returns non-zero unless the child exits 0 and its TAP summary reports at least one test run and zero failed".
- T1.16 (`test:node`, which CI runs on Node 22 through `test:all`: `pr-full-test.yml:35` pins `node-version: "22"`, `:48` runs `npm run test:all`, and `package.json:828` chains `test:node`): "a fixture file containing zero tests returns non-zero with `embedded-runtime-no-tests-ran`".
- Measured on Node 22.23.5 and 24.19.0, directly and nested with `NODE_TEST_CONTEXT` deleted, for a file with no tests: `# Subtest: zero.runtime.cjs`, `ok 1 - zero.runtime.cjs`, `1..1`, `# tests 1`, `# pass 1`, `# fail 0`, exit 0. Node's file-level wrapper is itself a reported test.
- For a file whose only test is skipped: `ok 1 - s # SKIP`, `# tests 1`, `# pass 0`, `# fail 0`, `# skipped 1`, exit 0. For a `todo` test: `# todo 1`, `# fail 0`, exit 0.
- Hence, for any non-empty `testFiles` (and an empty list is refused earlier), the summary's test count is at least `testFiles.length`. The zero-count branch never fires. A runner implemented as LD17 states returns 0 for T1.16's zero-test fixture, so T1.16 fails, and making T1.16 pass needs a rule the plan does not declare.
- The fail-open is real, not only a test defect.
  - The real `embeddedRuntimeReal.runtime.cjs` could end up registering no test: for example, every case inside a host-family condition that is false, a moved `describe`, or a require-time early return.
  - Or every case could be skip-gated (for example `{ skip: !runtimeReady }`).
  - In either case `test:runtime` prints a verified lock and runtime and reports success with zero runtime assertions run.
  - The implement and seal records are told to cite exactly that run log for T1.6, T1.10, T1.17 and T1.21 (LD17, D4). That is the "report success without running a test" defect that V38's disposition names as the purpose of this rule.
- The plan cites no source or measurement for the claim that a zero count is observable. Under the Infrastructure Alignment Pass, a behavioral-semantics claim about a child process's output needs upstream or in-repo citation (SG-006, SG-010). The in-repo precedent the plan cites asserts exact counts, not a lower bound.

Required correction (plan text only):
1. In LD17, replace "at least one test and no failure" with a rule that Node 22's TAP output actually distinguishes, and cite the measured output above. Two examples meet that bar:
   - an exact expected count or per-file minimum of tests that passed and were not skipped or todo, in the style of the tempHygiene precedent;
   - refusing any top-level `ok`/`not ok` line that names a test file path, the synthetic file-level entry Node emits for a file with no tests.
2. State that a missing TAP summary is a failure.
3. Keep T1.16's zero-test case under the corrected rule, and add a skip-only fixture case (and a todo-only one, if `todo` counts as not run) that must return non-zero with the named reason.

This is a Plan-text ground. T1.16's runner semantics have now been flagged by six audits: program iteration 6 N6, and PR-1 iterations 1 (N5), 2 (N16), 3 (V37), 4 (V38) and this one.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18, V23, V25, V27-V36 | CLOSED, no regression | only LD17, two Affected Files rows, two test-file rows, T1.16, T1.22, T1.24, FX950 and one CI line changed. The `local` runner rule, the three-function split and the `() => null` call sites are intact. |
| V37 | CLOSED, no regression | function seam, no lock override, printed lock and manifest lines, and fixture files outside `src/test` are all unchanged |
| V38 | CLOSED | `NODE_TEST_CONTEXT` deleted in the child (reproduced: the failing fixture exits 1 on Node 22 and 24), empty list refused with `embedded-runtime-no-test-files`, precedent citation verified at 938ed119:54. The zero-count rule added alongside it is new ground V39. |
| iter-4 N24 | CLOSED, with residue N27 | parameter defaults declared; the spy writes the VSIX; `realRunNode` is an undeclared rename |
| iter-4 N25 | CLOSED, with residue N28 | T1.22 and T1.24 move to the NEW `packageAllTargetsRuntime.test.ts`, collected by the default vscode-test configuration and claimed by `runnerFor` |
| iter-4 N26 | CLOSED | the CLI cache is `.runtime-cache/` (gitignored); the CLI child case fails `embedded-runtime-unverified` with no network or cache |
| N1, N9, N10, N12, N14, N15, N17, N18 | carried | not addressed and not blocking |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout-drift and manifest-drift all fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`. A04: V39 is a fail-open in a developer test runner that ships nothing, and is classified under Infrastructure Alignment. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS. `package-all-targets.cjs` is 87 lines. `packageAllTargets.test.ts` is 188 + 4. The new test file must stay within 250 lines, measured at implement (LD12). |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS on the declared text. T1.16 asserts real exit codes and named reasons. The defect is that the specified unit cannot satisfy its zero-test case (V39). |
| Feature Test Coverage | PASS. The runner row names fail-not-skip, and V39 is the gap in how that is achieved. |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | **VETO: V39** (Node's TAP summary counts a file with no tests as one passing test, and counts skipped tests, so the plan's pass rule cannot detect "no tests ran") |
| Filter-Stage Ordering | PASS. `runRuntimeTests` refuses an empty list, verifies or builds, spawns, then checks the exit code and summary. `packageAllTargets` packages, checks existence, validates, reads and records. |
| Orphan Detection | PASS. `run-runtime-tests.cjs` is reached from `package.json` `test:runtime` and required by `runRuntimeTests.test.cjs`. `packageAllTargetsRuntime.test.ts` is reached from the default vscode-test configuration. |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 6)

1. V39:
   - In LD17, declare a pass rule that the Node 22 TAP output can actually evaluate: one that rejects a file reported as a test because it registered none, and rejects skip-only and todo-only runs. Cite the measured output.
   - Declare that a missing summary fails.
   - Extend T1.16 with a skip-only case, and keep the zero-test case, so that a runner which ran no test fails it.

### Non-blocking notes

- N1 (carried): the 12 `plan_grep_lint` WARNs repeat against byte-unchanged LD text.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N27: `realRunNode` names no function in `package-all-targets.cjs`, where the function is `runNode` at :29. State the rename or alias, because a default of `runNode = runNode` would throw.
- N28: the Unit Tests heading at plan line 188 still names `packageAllTargets.test.ts` above T1.22 and T1.24, which now live in `packageAllTargetsRuntime.test.ts`. T1.24's clause about existing cases belongs to the other file.
- N29: the runner must capture the child's stdout to parse the summary. LD17 does not say that the CLI forwards the child's TAP to its own output, which is the run log the implement and seal records cite.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

The Governor amends the plan text for V39 and re-runs `/qor-audit` (iteration 6, session `2026-11-29T1625-7fd869`). `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
