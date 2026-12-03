# AUDIT REPORT

**Tribunal Date**: 2026-11-29T16:59:38Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 3, sha256 1f5e17ca0425e7fc52e1ae30a0e287415f4f7781796f87d5a40e4bfe9e613013)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter3.json`. That file is identical to `plan.json` (`source_revision` 4e6678ff, `supersedes_plan_sha256` e9903cdb...). The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `873495ec`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter2.md` (VETO V35-V36, notes N1-N18; ledger #1017; SG #359). Iteration 2 is preserved at `pr1-plan-iter2.md` (sha256 e9903cdb..., verified), and I diffed it line by line against iteration 3.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. The Codex plugin is not available and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo; a `codex-plugin` capability shortfall was emitted (event `6530046b...`).
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-pr1-iter3`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 3 closes V35 and V36.

- Every existing `packageAllTargets.test.ts` case that calls `packageAllTargets` (:80, :107, :124, :140) gains an injected `readRuntimeManifest: () => null`. The default reader's three behaviors are declared and tested (T1.24). T1.22 now drives the factory-built packager and validator through a spy `runNode`, which is the remedy the iteration-2 report offered.
- I prototyped the three-function split of `featureStateProblems`, with the `local` runner rule and a depth-to-predicate table. The three functions measure 26, 19 and 8 lines, with no nested ternary. A 200,000-case differential fuzz against the original function (with the same `local` rule) found 0 output differences.
- N13 is closed. Nothing regressed: the only text changes are the declared ones.

One ground remains:

- **V37.** T1.16's positive case, "with a valid fixture runtime it runs the `*.runtime.cjs` files and propagates their exit code", still cannot be written as a functionality test. The runner discovers runtime test files only under `src/test`, where the only one is the real suite, and no seam selects other files. The N16 answer added only a lock seam, and made it an environment override that the CLI honors on every run, which the iteration-2 note said to avoid. This is the fourth audit to flag T1.16's positive case (program iteration 6 N6, PR-1 iteration 1 N5, iteration 2 N16).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; identical to `plan-iter3.json`; `plan_sha256` = target sha |
| Plan path | passed explicitly (argv-only) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 cycle-count / session-total | both None |
| 0.6 lints | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`: no findings. `gate_schema_freeze_lint`: 0 unjustified schemas. `sg_closure_lint` (with `--doctrine` pointed at the installed package): 40 entries, 0 without an enforcer. `plan_grep_lint`: the same 12 WARNs as iterations 1 and 2, against LD text that is byte-unchanged (N1). `ci_coverage_lint`: 1 WARN (oss-sast semgrep, unrelated). `workspace_fragility_check`: high (pre-existing). `plan_live_progress_lint` (19) and `publication_boundary_lint` (595): repository-wide pre-existing findings, none in a file this plan creates. |
| 0.7 spec-delta | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand (no `pyproject.toml`). The latest tag and `package.json` are both 6.0.13; this is a feature change toward v6.1.0. |

### Empirical verification performed by the Judge

- **Diff against iteration 2.** The only changes are:
  - the iteration line and the iteration-2 history block;
  - the LD12 phrase "split there into three functions";
  - the LD17 lock-path parenthesis;
  - the LD18 placement wording;
  - the Affected Files rows for `featureStateProblems.cjs`, `package-all-targets.cjs` and `packageAllTargets.test.ts`;
  - T1.22, the new T1.24, D4, and the FX950 and FX1003 descriptors.

  Every other locked decision, test and the LD1 digests are byte-unchanged, so the earlier grounds cannot have regressed through the text.
- **`package-all-targets.cjs` against `packageAllTargets.test.ts`.**
  - `packageAllTargets` destructures `packageOne` and `validateOne` with defaults (:43, at both `938ed119` and HEAD). The plan cites it as `:14`, which is the comment-closing line (N19).
  - The calls at :80, :107, :124 and :140 are the only `packageAllTargets({` calls in the file.
  - With `() => null`:
    - :80 returns, and its `json.targets.length`, sha and file assertions are unaffected by an added `runtime: null` field;
    - :107 throws on `darwin-x64` validation;
    - :124 throws `differ`;
    - :140 throws `packaging failed` before any read.
  - `verifySet` reads only `version`, `file` and `sha256` from `targets.json` (`release-artifacts.cjs:96-103`), so the new fields break no consumer. The other readers (`native-vsix-qualification.yml:65`, :75, :94, :144, :152 and `release.yml:136`) read only `version` and `targets.length`.
  - T1.24 can build its fixture VSIXs with the test file's existing `buildZip` (:38-73).
  - V35 is closed.
- **The `featureStateProblems` split (`integration-contracts.test.cjs:643-689`).**
  - I wrote the split the plan declares, in scratchpad `judge463-pr1-iter3/split.cjs`:
    - `featureStateProblems(ct, ctx, deps)`: row loop, state, precedence, symbol, reached-from and catalog checks;
    - `provingTestProblems(r, at, symbol, ctx, deps)`: the `verified-shipped` block, with the two `continue`s becoming returns, which is equivalent because the block is the last statement in the loop body;
    - `depthMatchesRunner(depth, runner, text)`: a table from each of the six `DEPTHS` to a runner predicate.
  - The TypeScript-AST razor tool (`jsub-razor.cjs`) reports no function over 40 lines and 0 nested ternaries (the original file has 4, and lists `featureStateProblems` at 46 lines).
  - The tool reports nesting 4 at the reached-from `else if`. That is because it counts an `else if` as a nested `IfStatement`, and the original measures the same way. The implementer must write that pair flat to meet "nesting at most 3" under this tool (N23). This is feasible.
  - A 200,000-case differential fuzz compares the prototype with the original function, both given the same `local` runner rule. It covers random states, symbols, switches, reached-from cells, test cells (`.test.cjs`, `.runtime.cjs` and out-of-root paths, every depth plus an invalid one), runners, file texts, retired and catalog contracts. It found 0 output differences.
  - For FX1003, a `.runtime.cjs` file at depth `unit` or `live-service` yields `proving-test` and no `test-depth`.
  - V36 is closed.
- **The default reader's three behaviors.** These are a parsed manifest, `null` for a readable VSIX with no `extension/runtime/MANIFEST.json`, and a throw of `embedded-runtime-unreadable-vsix` on unreadable input, with T1.24 covering one case of each.
  - In production the reader runs after `validate-vsix.cjs --require-runtime` has refused a runtime-less VSIX, so its `null` branch cannot fail open on the release packaging path.
  - A readable zip whose `MANIFEST.json` is not valid JSON is not named, but it is refused earlier by the validator.
  - Two specification gaps are not blocking. The plan does not say how a manifest sha256 is derived from a parsed object (N21), and it does not say how T1.24 reaches the default reader (N22).
- **LD18 wording.** `.gitattributes` :5-10 hold the per-directory `tools/g4/<dir>/**` rules that LD18 now names, so N13 is closed.
- **The runtime test runner (LD17, T1.16).** See V37.
  - `run-node-tests.cjs` and `test-file-discovery.cjs` discover from the fixed `EXT_ROOT/src/test` (`test-file-discovery.cjs:14-15`).
  - The plan declares no other file source for `run-runtime-tests.cjs`.
  - Environment overrides are an existing repository pattern (`check-e2e-coverage.cjs:45`, :125, :247, :253; `package-voice-pack.cjs:25`), so the objection in V37 is to what this particular override anchors, not to environment variables in general.

### Grounds

**V37 (test-failure): T1.16's positive case cannot test exit-code propagation, and the N16 lock seam lets any `test:runtime` run redefine "verified runtime".**
Evidence:
- T1.16 says: "with a valid fixture runtime it runs the `*.runtime.cjs` files and propagates their exit code". LD17 says the runner "runs `node --test` on every `*.runtime.cjs` under `src/test`", and declares only two inputs: `FAILSAFE_TEST_RUNTIME_DIR` and the new `FAILSAFE_TEST_RUNTIME_LOCK`.
- The only `*.runtime.cjs` file under `src/test` is the real suite, `embeddedRuntimeReal.runtime.cjs`. Discovery is rooted at `EXT_ROOT/src/test` (`test-file-discovery.cjs:14-15`).
- A fixture runtime that passes `verifyTree` against a fixture lock therefore runs the real T1.6, T1.10, T1.17 and T1.21 inside a `test:node` case. Those cases cannot pass on a fixture: T1.6 asserts the pinned distlib stub bytes, and T1.17 reads the cached pinned wheel. That contradicts LD17's "`test:node` does not run them", and it puts the real suite's cache and network behavior into a fixture-only suite (CI Commands: "`npm run test:node` - fixture-only cases").
- The real suite under a fixture runtime always exits non-zero, and every negative T1.16 case also expects non-zero. A runner that ignored its children and always exited 1 would therefore pass all of T1.16. The SG-035 acceptance question fails for "propagates their exit code".
- A fixture `*.runtime.cjs` placed under `src/test` to get a controlled exit code would itself be collected by the real `test:runtime` and by `check-test-runner-coverage.cjs`. The plan declares no such file and no file-selection seam.
- The N16 answer reads the lock path from an environment variable that the CLI honors on every run ("for tests only" cannot be enforced by an environment variable). LD17 defines a verified runtime as one whose manifest sha256 equals "the lock's entry for the host target".
  - With `FAILSAFE_TEST_RUNTIME_LOCK` and `FAILSAFE_TEST_RUNTIME_DIR` both set, a runtime the committed lock never pinned counts as verified.
  - The LD14 probe checks a tree only against its own manifest, so T1.21 would pass on it as well.
  - D4 rests the head-exact Windows proof of T1.6, T1.10, T1.17 and T1.21 on a cited local run log. The plan does not require that log to show which lock was used.
  - The iteration-2 report (N16) asked for "an exported function argument, not an environment override" for this reason, and the iteration history records N16 as answered.

Required correction:
- Declare the runner's test seams as arguments of an exported function, not as environment variables the CLI honors. For example, `runRuntimeTests({ lockPath, runtimeDir, testFiles, cacheDir, spawn })`, with the CLI always using the committed lock and the discovered `src/test` files.
- Restate T1.16's positive case: with a verified fixture runtime and a fixture lock, a passing fixture runtime test file gives exit 0 and a failing one gives a non-zero exit, and the real suite is not run.
- Alternatively, if an environment lock override is kept, require the runner to print the effective lock path and its sha256. The implement and seal records must then show the committed lock's sha256 in the cited run log.

This is a Plan-text ground.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18 | CLOSED | its FX950 remainder (V32, then V35) is now closed |
| V23 | CLOSED | `local` runner rule preserved through the split (fuzzed) |
| V25, V27-V31 | CLOSED, no regression | unchanged text |
| V32 | CLOSED | via V35 |
| V33, V34 | CLOSED, no regression | LD18 change is wording only; LD references unchanged |
| V35 | CLOSED | the four call sites inject `() => null` (verified against the file); T1.24 tests the three reader behaviors; T1.22 drives the factory defaults through a spy `runNode` (residual wiring note N20) |
| V36 | CLOSED | three-function split prototyped: 26/19/8 lines, 0 nested ternaries, 0 differences in a 200,000-case differential fuzz; nesting needs a flat reached-from pair under the AST tool (N23) |
| iter-2 N13 | addressed | matches `.gitattributes` :5-10 |
| iter-2 N16 | not addressed as asked; part of V37 | environment override instead of a function argument; no file-selection seam |
| N1, N9, N10, N12, N14, N15, N17, N18 | carried | not addressed and not blocking |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout-drift and manifest-drift all fail closed. V37's lock-seam half concerns the integrity of test evidence in a developer-only script that is not shipped. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`. A04: the default reader throws on unreadable input, and its `null` branch is preceded by `--require-runtime` validation. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS (V36 closed; split measured) |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | VETO: V37 (T1.16 positive case) |
| Feature Test Coverage | PASS. The FX950, FX1003 and runner rows name behavioral assertions. The runner row's descriptor covers the fail-not-skip half, which is sound; the defect is in T1.16's positive half (V37). |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | PASS. The new citations are verified except `package-all-targets.cjs:14`, which should be :43; the claim at that citation is true (N19). |
| Filter-Stage Ordering | PASS. `packageAllTargets`: package, exists, validate, read, record. The reader runs after validation. |
| Orphan Detection | PASS. `featureStateProblems.cjs` is required by `integration-contracts.test.cjs` and `runtimeRunnerContract.test.cjs`. |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 4)

1. V37: declare `run-runtime-tests.cjs`'s seams (lock path, runtime directory, test files and cache directory) as function arguments that the CLI does not take from the environment, or log and record the effective lock. Then restate T1.16's positive case with a passing and a failing fixture runtime test file, without running the real suite.

### Non-blocking notes

- N1 (carried) `plan_grep_lint`: the 12 WARNs repeat against byte-unchanged LD text, and they were verified by hand in iterations 1 and 2.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N19 The iteration-2 history cites `packageAllTargets(opts)` at `package-all-targets.cjs:14`. Line 14 is blank; the signature is at :43. The same history says the stubs are written "at :80, :107 and :124", but those are the call sites; the stub is written by `writingPackager` at :28-35.
- N20 The plan does not say that `packageAllTargets`'s fallback defaults are `createDefaults(runNode, <default reader>)`. T1.22 proves the factory's functions, not the fallback wiring that `main()` uses. The owner-dispatched qualification run would catch a miswired fallback, through `--require-runtime` and the probe.
- N21 The default reader "returns the parsed `extension/runtime/MANIFEST.json`", yet `targets.json` records the "manifest sha256". A sha256 of the file bytes cannot be derived from a parsed object without a byte serialization, and LD5 does not define one. Either the reader also returns the raw bytes' digest, or the recorded value is a re-serialization that may not equal the lock.
- N22 T1.24 tests "the default `readRuntimeManifest`", but the plan exports only `createDefaults(runNode, readRuntimeManifest)` and `packageAllTargets`. How the test reaches the default reader (a named export, or `createDefaults` with an omitted reader) is not stated.
- N23 Under the AST razor tool, an `else if` counts one level deeper. The reached-from `if`/`else if` pair inside the row loop's state condition measures 4. Write it as two flat conditions to meet "nesting at most 3".

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

The Governor amends the plan text for V37 and re-runs `/qor-audit` (iteration 4, session `2026-11-29T1625-7fd869`). `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
