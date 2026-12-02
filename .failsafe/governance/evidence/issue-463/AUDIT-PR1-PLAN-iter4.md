# AUDIT REPORT

**Tribunal Date**: 2026-11-29T17:08:56Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 4, sha256 4cdb620f89911861866a236abde077f82811b70b43b5dd0c7922558d700da9c0)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter4.json`, which is byte-identical to `plan.json` (`iteration` 4, `source_revision` 3068ea34, `supersedes_plan_sha256` 1f5e17ca...). The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `c1566eb2`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter3.md` (VETO V37, notes N19-N23; ledger #1018; SG #360). Iteration 3 is preserved at `pr1-plan-iter3.md` (sha256 1f5e17ca..., verified), and I diffed it against iteration 4 at line and word level.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. The Codex plugin is not available and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo; a `codex-plugin` capability shortfall was emitted (event `29c10e74...`).
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`; host Node v24.19.0. Scratch work is in scratchpad `judge463-pr1-iter4`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 4 closes V37 as V37 was stated.

- The runner is now a function, `runRuntimeTests({ lockPath, runtimeDir, testFiles, cacheDir, offline, spawn })`.
- The CLI has no lock override, and it prints the lock path, the lock sha256, the runtime directory and the manifest sha256.
- T1.16 selects fixture test files outside `src/test`.

Notes N19-N23 are closed in text. Nothing regressed: the diff touches only the declared lines.

One new ground remains, found by checking how `node --test` behaves in the environment the plan declares:

- **V38.** `runRuntimeTests` "runs `node --test` on exactly `testFiles` through `spawn` and returns that exit code". The plan does not account for two documented `node --test` behaviors, and both break its claims.
  - **Recursion skip.** A `node --test` child that inherits `NODE_TEST_CONTEXT` runs no files and exits 0. T1.16 runs under `test:node`, which is `node --test`, so its "one failing file returns non-zero" case returns 0 as specified.
  - **Empty list.** `node --test` with an empty file list falls back to default discovery, or exits 0.

  Either way the runner silently runs nothing, or the wrong files, and reports success. That contradicts LD17's "fails, never skips". The repository already handles the first behavior in `pythonResolution.tempHygiene.test.cjs:54`, and the existing runner handles the second in `run-node-tests.cjs:20-23`. The plan declares neither.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; identical to `plan-iter4.json`; `plan_sha256` = target sha |
| Plan path | passed explicitly (argv-only) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 cycle-count / session-total | both None |
| 0.6 lints | No findings: `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`. `gate_schema_freeze_lint`: 0 unjustified. `sg_closure_lint` (`--doctrine` set to the installed package): 40 entries, 0 without an enforcer. `plan_grep_lint`: the same 12 WARNs as iterations 1-3, against LD text that is byte-unchanged (N1); I re-checked `package-all-targets.cjs:34` and `:35` by hand. `ci_coverage_lint`: 1 WARN (oss-sast semgrep, unrelated). `workspace_fragility_check`: high (pre-existing). `plan_live_progress_lint` (19) and `publication_boundary_lint` (595): repository-wide and pre-existing, none in a file this plan creates. |
| 0.7 spec-delta | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand (no `pyproject.toml`). The latest tag and `package.json` are both 6.0.13; this is a feature change toward v6.1.0. |

### Empirical verification performed by the Judge

- **Diff against iteration 3.** Seven hunks:
  - the iteration line;
  - the iteration-2 history line (N19 and N20 wording);
  - the new iteration-3 history block;
  - the LD12 parenthesis (N23);
  - LD17;
  - the `package-all-targets.cjs` Affected Files row (N21);
  - T1.16 and T1.24.

  LD1-LD11, LD13-LD16, LD18, every other test, D1-D4, the FX table and the CI Commands are byte-unchanged, so no earlier ground can have regressed through the text.
- **N19 citations.** At `938ed119` and at HEAD:
  - `package-all-targets.cjs:34-35` holds `defaultPackageOne` and `defaultValidateOne`, and `:43` holds `function packageAllTargets({ ... packageOne = defaultPackageOne, validateOne = defaultValidateOne })`;
  - `packageAllTargets.test.ts:28` is `function writingPackager(...)`, and `:80`, `:107`, `:124` and `:140` are the four `packageAllTargets({` calls.

  All are correct.
- **The `{ manifest, sha256 }` reader and the `createDefaults` fallback (N20-N22).**
  - `targets.json` now records the sha256 of the raw `MANIFEST.json` entry bytes. That is the same digest LD4, LD10 and LD17 compare with the lock, so N21 is closed.
  - The fallback defaults are stated as `createDefaults(runNode, defaultReadRuntimeManifest)`, the functions `main()` uses (`main()` at :70-83 calls `packageAllTargets({ version, outDir })`, so it reaches only the fallback). N20 is closed in text.
  - T1.24 reaches the reader as `createDefaults().readRuntimeManifest`, which works only if `createDefaults`'s second parameter defaults to the default reader. The plan writes the signature without defaults and passes the reader explicitly in the fallback, so this is implicit (N24, not blocking).
  - T1.22 "running the entry point" cannot mean `main()`, which takes no injected functions. It must be `packageAllTargets({ ...createDefaults(spyRunNode, stubReader) })`, and because `packageAllTargets` checks `fs.existsSync(file)` at :53, the spy must write the VSIX file (N24).
  - The four existing cases with `() => null` behave as the iteration-3 audit verified.
- **The runner and CLI split (V37).**
  - No `FAILSAFE_TEST_RUNTIME_LOCK` remains, and the CLI always passes the committed lock.
  - `test-file-discovery.cjs:14-15` roots discovery at `EXT_ROOT/src/test`, and the CLI keeps using it.
  - `run-node-tests.cjs:16-18` collects only `.test.cjs`, so LD17's "`test:node` does not run them" holds.
  - The function's `testFiles` argument lets T1.16 use temp fixture files that neither `check-test-runner-coverage.cjs` nor the real `test:runtime` collects.

  V37 is closed as stated. V38 below concerns what the function does with `testFiles`.
- **`node --test` exit codes, tested by me.**
  - **Setup.** Under `node --test outer.test.cjs` (the shape `run-node-tests.cjs:26` uses), a test case calls `spawnSync(process.execPath, ['--test', fx/fail.runtime.cjs])` with the inherited environment. That child prints `Warning: node:test run() is being called recursively within a test file. skipping running files.` and exits **0**. The same for `fx/pass.runtime.cjs` exits 0 with no test run.
  - **With the variable removed.** With `NODE_TEST_CONTEXT` deleted from the child's environment, the failing file exits 1 and the passing file exits 0. Run directly, the failing file exits 1.
  - **Source.** The skip exists in Node's source on every line CI or this host uses:
    - `lib/internal/test_runner/runner.js` on `v20.x` at :581-585;
    - the same file on `v22.x` at :710-714 (CI pins Node 22: `release.yml:78`, `native-vsix-qualification.yml:39`, `pr-full-test.yml:35`);
    - host v24.19.0, reproduced above.
  - **No file arguments.** `node --test` run in a directory containing `src/test/x.test.cjs` ran that file by default discovery. In an empty directory it exits 0.
- **Repository precedent.**
  - `src/test/qorlogic/pythonResolution.tempHygiene.test.cjs:54` does `delete env.NODE_TEST_CONTEXT; // the child reports its own counts, not through this runner`, and then asserts the reported test count, not only the exit status.
  - `run-node-tests.cjs:20-23` guards the empty list, exiting 0, which is acceptable for `test:node` and not for a runner that must "fail, never skip".
- **featureStateProblems split (V36, N23).** The LD12 parenthesis now requires the reached-from checks as flat sequential conditions. That matches the iteration-3 measurement, so N23 is closed.

### Grounds

**V38 (infrastructure-mismatch): the runtime runner's `node --test` child returns 0 without running anything when it inherits `NODE_TEST_CONTEXT` or gets an empty file list, so T1.16's failing-file case cannot pass as specified and the runner can fail open.**

Evidence:
- LD17 says `runRuntimeTests` "runs `node --test` on exactly `testFiles` through `spawn` and returns that exit code", and that the runner "fails, never skips, when no verified runtime results".
- T1.16 (`runRuntimeTests.test.cjs`, run by `test:node`, D4) says "one failing file returns non-zero (the real exit code of `node --test`)".
- `test:node` is `node --test <files>` (`run-node-tests.cjs:26`), so every T1.16 case runs inside a test-runner child whose environment carries `NODE_TEST_CONTEXT=child-v8`.
- A `spawnSync(process.execPath, ['--test', ...])` that inherits that environment hits Node's recursion guard (`runner.js` v20.x :581-585, v22.x :710-714). It runs no file and exits 0, which I reproduced on Node 24.
- Implemented as the plan specifies (default `spawn`, inherited environment), the runner returns 0 for the failing fixture. T1.16 then fails, and the "real exit code" the plan cites is 0. Making T1.16 pass needs behavior the plan does not declare.
- The same fail-open reaches the CLI. T1.16's own "the CLI's printed lines" check spawns the CLI from inside `test:node`. Any `test:runtime` started from a node-test context (a test, or a parent runner) would report success with zero runtime tests run, after printing a verified lock and runtime. Those are the lines the implement and seal records are told to cite as evidence.
- `node --test` with an empty `testFiles` does not run "exactly `testFiles`". It falls back to default discovery from the cwd, or exits 0 when nothing matches (reproduced). The CLI's discovery can return an empty list, for example after a rename or a changed `TEST_FILE_RE`. The plan declares no empty-list refusal, and T1.16 has no such case.
- The plan carries no citation for either behavior, although the repository already handles the first in `pythonResolution.tempHygiene.test.cjs:54` and the second in `run-node-tests.cjs:20-23`. Under the Infrastructure Alignment Pass, a behavioral-semantics claim about a child process's exit code needs upstream or in-repo citation (SG-006, SG-010). This one is false in the environment the plan declares for its own test.

Required correction (plan text only):
- Declare in LD17 that `runRuntimeTests` spawns `node --test` with `NODE_TEST_CONTEXT` removed from the child's environment, citing `pythonResolution.tempHygiene.test.cjs:54` and Node's `runner.js` guard.
- Declare that it refuses an empty `testFiles` with a named reason.
- Extend T1.16 so it fails against a runner that skips: the failing-file case run from inside `test:node` (it already is) must return non-zero, and an empty `testFiles` must return non-zero with the named reason and no test-file spawn. Optionally, also assert the reported test count, as the tempHygiene precedent does.

This is a Plan-text ground. T1.16's positive case has now been flagged by five audits: program iteration 6 N6, PR-1 iterations 1 (N5), 2 (N16), 3 (V37) and this one.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18, V23, V25, V27-V36 | CLOSED, no regression | only LD12's parenthesis, LD17, one Affected Files row, T1.16 and T1.24 changed. The `local` runner rule and the three-function split text are intact, and the four `() => null` call sites are unchanged. |
| V37 | CLOSED | runner is a function with `lockPath` and `testFiles` arguments; the CLI has no lock override and prints the lock and manifest lines; T1.16 uses fixture files outside `src/test`. The exit-code defect beneath it is new ground V38. |
| iter-3 N19 | CLOSED | `:34-35`, `:43` and `packageAllTargets.test.ts:28` verified |
| iter-3 N20 | CLOSED in text | fallback is `createDefaults(runNode, defaultReadRuntimeManifest)`; a test of the fallback itself is still not declared (owner-dispatched qualification catches a miswire) |
| iter-3 N21 | CLOSED | the reader returns `{ manifest, sha256 }` over the raw entry bytes |
| iter-3 N22 | CLOSED, with residue N24 | `createDefaults().readRuntimeManifest` implies an undeclared parameter default |
| iter-3 N23 | CLOSED | LD12 requires flat reached-from conditions |
| N1, N9, N10, N12, N14, N15, N17, N18 | carried | not addressed and not blocking |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The lock override is gone; the release block, signed rule, checkout-drift and manifest-drift all fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`. A04: the reader throws on unreadable input; V38 is a fail-open in a developer test runner that ships nothing, and is classified under Infrastructure Alignment. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS. `package-all-targets.cjs` is 87 lines. `packageAllTargets.test.ts` is 188 lines before T1.22 and T1.24, near the 250 limit that LD12 has the implement record measure (N25). |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS on the declared text. T1.16 asserts real exit codes and would catch a skipping runner; the defect is that the specified unit cannot satisfy it (V38). |
| Feature Test Coverage | PASS. The runner row names fail-not-skip; V38 is the gap in how that is achieved. |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | **VETO: V38** (`node --test` recursion guard and empty-list discovery, not declared, and contradicting LD17 and T1.16) |
| Filter-Stage Ordering | PASS. `runRuntimeTests` verifies or builds, then spawns; `packageAllTargets` packages, checks existence, validates, reads and records. |
| Orphan Detection | PASS. `run-runtime-tests.cjs` is reached from `package.json` `test:runtime` and is required by `runRuntimeTests.test.cjs`. |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 5)

1. V38: in LD17, declare that the `node --test` child is spawned with `NODE_TEST_CONTEXT` removed, and that an empty `testFiles` is refused with a named reason. Cite the in-repo precedent and Node's guard. Extend T1.16 so a runner that skips, or that runs an empty list, fails it.

### Non-blocking notes

- N1 (carried) `plan_grep_lint`: the 12 WARNs repeat against byte-unchanged LD text; verified by hand in iterations 1-4.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N24 `createDefaults(runNode, readRuntimeManifest)` is written without parameter defaults, yet T1.24 calls `createDefaults()` and reads `.readRuntimeManifest`. State that the second parameter defaults to the default reader, or export the reader. T1.22's "running the entry point" can only be `packageAllTargets({ ...createDefaults(spy, stub) })`, and the spy `runNode` must write the VSIX file to pass the `fs.existsSync` check at `package-all-targets.cjs:53`.
- N25 `packageAllTargets.test.ts` is 188 physical lines; T1.22 and T1.24, with their fixture VSIXs, must fit within 250 (LD12), or move to a new file.
- N26 T1.16's "the CLI's printed lines name the committed lock and its sha256" does not say how a `test:node` case drives the CLI without a real runtime. The likely way is `FAILSAFE_TEST_RUNTIME_DIR` naming a missing directory, with the CLI printing before verification. Without that variable, the CLI builds from the committed lock, which needs the network or the real cache. The CLI's `cacheDir` source is not stated.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

The Governor amends the plan text for V38 and re-runs `/qor-audit` (iteration 5, session `2026-11-29T1625-7fd869`). `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
