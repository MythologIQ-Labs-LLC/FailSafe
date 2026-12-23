# AUDIT REPORT

**Tribunal Date**: 2026-12-22T20:03:46Z
**Target**: `.failsafe/governance/plans/plan-759-commit-hook-original-checks.md` (iteration 1, sha256 3aedac3ad40cb57d7e5e6d65e3b770bacfc4ae129b0de668b7bdb4d428b27ccb; working file and committed blob at `d004de30` both hash to this value)
**Plan binding**: `.qor/gates/2026-12-22T1950-9541a3/plan.json` (byte-identical to `plan-iter1.json`; `plan_sha256` equal to the above; `source_revision` f12e3f946eed90c159f9c7fa12d4e097d452cbef). `check_prior_artifact`: found, valid.
**Candidate**: `f12e3f94` (PR #759 source). `d004de30` adds 11 governance files only; no source file differs between the two.
**Baseline**: `ad117c35ef9b43b6291ffdee85f29adac5688a38`
**Session**: `2026-12-22T1950-9541a3`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, code, tests or records. No human reviewed this audit. Solo mode: no external reviewer was used.
**Human oversight**: NOT DECIDED. No gate artifact, ledger entry, Shadow Genome entry or commit was written by this audit.

---

## VERDICT: VETO

---

### Executive Summary

The defect is real and the core repair works. With the baseline source, a failing original hook is skipped when FailSafe cannot be reached. With the candidate it stops the commit. The released-script hash matches what v4.3.0, v4.3.1, v5.9.0, v6.0.13 and the baseline really write. Hash chain, citations and precedent hold.

The candidate still breaks its own title and LD3 when another tool has installed its hook over FailSafe's and called FailSafe's hook as its legacy hook. Two results were reproduced with real git, and both are regressions from the baseline:

1. After FailSafe is installed again, the repository's original hook silently stops running. A commit that it stopped before now succeeds (baseline exit 1, candidate exit 0).
2. If the other tool is not the pre-commit framework, every commit then recurses without end (baseline exit 0, candidate never returns).

The plan names neither. LD5 is also untrue for removal, and one wiki sentence written by this change is untrue. Per the skill the verdict is binary, so this is a VETO.

### Step 0 (run by the Judge)

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| Step 0 gate check | found=True, valid=True, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 |
| Step 0.4 unchanged-plan short-circuit | should_skip=False (first audit) |
| Step 0.5 `check` / `check_session_total` | None / None |
| `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` | rc 0 each |
| `plan_grep_lint` | rc 0, 3 citations truth-checked |
| `ci_coverage_lint` | rc 0, WARN: `oss-sast.yml::semgrep` pip install not in CI Commands; unrelated |
| `workspace_fragility_check` | WARN high: 333 legacy ledger failures, pre-existing |
| `plan_live_progress_lint` | WARN: 19 findings, none in a file this PR changes |
| `sg_closure_lint` | tool error: FileNotFoundError on `qor/references/...` (path is relative to the working directory). No result |
| `gate_schema_freeze_lint` | rc 0 |
| `publication_boundary_lint` | WARN: 811 findings, repository-wide |
| Step 0.7 spec-delta | not applicable, none declared |
| `audit_risk_score` | option_b_required false; this audit is independent anyway |
| `prompt_injection_canaries` | rc 0; WARN only (`<script` inside code spans in META_LEDGER) |
| `prose_test_lint --tests-dir tests --enforce` | rc 0. The new tests are outside `tests/`; they were read by hand |
| `runtime_contract_walk` | 0 findings |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |

All Step 0.6 lints are WARN-only by contract.

### Audit Passes

**1. Citations (LD1): CONFIRMED.** `git show ad117c35:...CommitGuard.ts` has `exit 0` at 146 and `private token` at 13. `CommitCheckRoute.ts` has `status(401)` at 31. The restart argument holds: `validateToken` compares against an in-memory field that starts as null.

**2. Late plan and precedent: CONFIRMED, not a ground.** Entry #597 is a GATE TRIBUNAL PASS on `plan-430-...`, "retroactively authored" after the fix was pushed, with an audit before merge. The plan discloses the same breach. Two differences: #597 was L1 and this is L2, and #597's audit found one defect that was fixed before its verdict. The precedent allows a late audit. It does not lower the bar for one.

**3. Ledger: VALID.** Recomputed `sha256(content | "|" | previous)` = `14799c5dbda83936e00a8ed5ff4bb0cecf69a8b6ecf81b83fc22ab5be2c4741a`, equal to #1194. The previous hash equals #1193's chain hash. The baseline ledger is a byte prefix of the new one. The added text is ASCII with LF endings.

**4. Released-script recognition (LD4): CONFIRMED.** The Judge transpiled `CommitGuard.ts` from v4.3.0, v4.3.1, v5.9.0, v6.0.13 and ad117c35, let each one install, with and without a prior hook, and passed the result to `isOutdatedCommitHook`: true in all 10 cases. The template text in every other tag from v4.3.0 to v6.0.13 is identical to one of these.

**5. Behavior with real git (dash, git 2.43.0, Node v22.24.0).**

| Case | Candidate result |
|---|---|
| VS Code closed, token missing, 401 (repository tests) | original hook runs and decides |
| Exit code of the hook called directly, original exits 3 | 3 |
| Arguments, `GIT_INDEX_FILE`, stdin | passed through; stdin empty |
| Symlinked hook, relative target | runs; uninstall restores the link |
| Symlinked `.git/hooks` directory | runs |
| Submodule; `core.hooksPath=.git/hooks` from a subdirectory | runs |
| Original without a shebang; with a missing interpreter | runs; commit fails, as with git alone |
| `sh -n` under dash, bash, bash --posix | rc 0 |
| Another tool chains FailSafe's hook, then FailSafe is installed again | **FAIL, see F1 and F2** |
| Uninstall over an edited FailSafe hook | **FAIL, see F3** |

**6. Tests: they invoke the unit, and they fail without the change.**
- Focused run on the candidate: 48 passing, 0 failing.
- Same test files against the ad117c35 `CommitGuard`, with a no-op shim for `repairInstalledHook` and `startCommitGuard` so that they load: 6 passing, 16 failing. The failures include "runs the original hook when VS Code is closed", "... token file is missing" and "... (401)". These three do not touch the shim.
- One-line mutations of the candidate: removing the framework guard, the older-backup set-aside, the kept port or the exit code each turns at least one test red. Removing the re-read before the rename, or `dropGeneratedBackup` in the repair, leaves all 48 green (N3).
- No presence-only test was found among the new tests.

**7. Section 4 Razor: OK for new code.** `razor736.cjs`: no function over 40 lines and nesting at most 2 in `CommitGuard.ts` (234 lines) and `commitHookScript.ts` (95). `bootstrapGovernance()` was already over the limit and is now 175 lines. Four `describe` callbacks are 41 to 54 lines, as the plan discloses. The Judge does not treat a `describe` callback as a function-length violation.

**8. Security and OWASP.** No credentials, no `eval`, no shell built from input; the port is digits from a regex or a number. Both hand-over conditions quote their paths. A04 (silent loss of a check) is covered by F1.

**9. Ghost UI, Dependency, Orphan, Macro-architecture, Filter order: CLEAN.** No UI and no dependency. `commitHookScript.ts` is imported by `CommitGuard.ts`, which `bootstrapGovernance.ts` starts.

**10. Feature Test Coverage: OK.** FX284 and FX285 exist, both test paths exist, and both descriptors name a behavior.

**11. Version applicability: OK.** hotfix; package version and highest release tag are both 6.0.13, and no bump is claimed.

**12. Other suites.** tsc rc 0. ESLint 0 errors, 148 warnings. runner-coverage PASS (811 files). integration-contracts 91/91. `test:node`: 1627 tests, 1511 pass, 4 fail, 112 skipped, rc 1. Three failures need a `dist` bundle that this clone does not have; one needs PowerShell (`T8: admitSkill runs the real PowerShell`). None involves the changed files. The suite was not run on the baseline.

### Findings

#### Binding

**F1. Installing FailSafe again silently switches off the repository's original hook.** Severity: high. Category: `specification-drift`. BLOCKS.
- Where: `FailSafe/extension/src/governance/CommitGuard.ts:178-183` with `commitHookScript.ts:31-33`.
- Steps: the repository has its own hook `first` (exit 3). Install FailSafe. Install the pre-commit framework, which moves FailSafe's hook to `pre-commit.legacy` and calls it. Commit: `first` runs and stops it, exit 1. Install FailSafe again. Commit: only the framework runs, **exit 0**. `first` now sits in `pre-commit.failsafe-original.1`, which nothing calls.
- Same result with FailSafe closed and with FailSafe allowing. Repeated three times with FailSafe allowing: baseline exit 1 before and after the second install; candidate 1, then 0. So this is a regression.
- Why it happens: the code treats the hook in place as the only one git runs today. Here git was also running `first`, through the framework and FailSafe's own script.
- A second install is ordinary use: after a VS Code restart the token is stale, so installing again is how a user gets FailSafe's own check back.
- Contradicts the plan title, LD5 "No lost hooks", D1, and both changelogs: "The original hook now runs on every commit FailSafe does not block."
- Related: a **released** hook that was already moved to `pre-commit.legacy` is never repaired, because the repair reads only `hooks/pre-commit`. Reproduced: after `startCommitGuard`, `first` is still skipped and the commit succeeds. D1 ("unedited hooks from v4.3.0 to v6.0.13") and the changelog ("is repaired when VS Code starts, unless it was edited by hand") do not say this.

**F2. Endless recursion on every commit.** Severity: high. Category: `specification-drift`. BLOCKS.
- Where: `commitHookScript.ts:27-39`; LD3 "No loop".
- Steps: install FailSafe. Another tool moves FailSafe's hook to `pre-commit.old` and calls it from its own hook. Install FailSafe again. Commit: FailSafe runs the tool's hook, which runs `pre-commit.old` (FailSafe's script), which runs the tool's hook, and so on. The Judge killed it after 5 to 6 seconds, with 274 to 463 runs counted. It never returned.
- Baseline, same steps: exit 0, one run. So this is a regression. It was repeated with and without an original hook, and with FailSafe closed and allowing.
- The same happens when a user's own hook calls `pre-commit.failsafe-original` and FailSafe is then installed again (6008 runs in 6 seconds).
- LD3 guards two cases by matching text: a direct copy of the script, and the string "File generated by pre-commit". The script has no general re-entry guard, and the limitation is not disclosed.
- How common such tools are was not measured. The steps use stand-in scripts.

**F3. Removing FailSafe destroys an edited FailSafe hook.** Severity: medium. Category: `specification-drift`. BLOCKS as a false Locked Decision.
- Where: `CommitGuard.ts:94-105`. `uninstall` uses `isInstalled()`, a marker substring test, and then renames over the hook or deletes it.
- LD5 opens with "Install and remove" and says that an edited FailSafe hook "moves to `pre-commit.failsafe-edited.N`". Reproduced: append a line, uninstall. The edited file is gone and no `.failsafe-edited.N` exists, with or without a backup present.
- The baseline loses the edit too, so this is not a regression. The plan's statement is still untrue for removal.

**F4. No test covers F1 or F2.** Severity: medium. Category: `coverage-gap`. BLOCKS together with F1 and F2.
- `CommitGuard.originalHook.test.ts:110-133` uses the framework as the first hook, so no third hook exists that could be lost. No test covers a chaining tool other than the framework.

**F5. A corrected wiki sentence is untrue.** Severity: low. Category: `specification-drift`. BLOCKS until corrected (one line).
- `docs/wiki/Contributing-Guide.md:91` now says of the 40/250/3 limits: "The EnforcementEngine reports it when a file is saved."
- `EnforcementEngine.ts` and `governance/enforcement/*` check intent, scope and intent status only. The Judge found no 40-line or 250-line check in `src/governance` or `src/sentinel`. The nearest are Sentinel's regex nesting heuristic (`sentinel/patterns/heuristics.ts:82`) and a 2000-line rule (`ArchitectureEngine.ts:158-168`).
- The old sentence was wrong too. This change rewrote it, and the plan presents it as a correction.

#### Non-binding

- **N1.** LD6 says `bootstrapGovernance.ts` "grows by one line". It grows by two (226 to 228).
- **N2.** LD6 says 97 existing test files exceed 250 lines. The Judge could not reproduce 97: 95 `*.test.ts`, 102 `*.ts`, 111 with `.cjs`, 116 with specs. The argument it supports stands. Unproven.
- **N3.** LD4's "re-reads the file just before the rename", and the removal of a generated backup during a repair, have no test (pass 6).
- **N4.** If the last rename fails after the original was moved (`CommitGuard.ts:206-208`), no `pre-commit` remains and commits pass with no check until the next install. Reproduced by making the rename throw. LD5's "a failed write moves nothing" is literally true, but this case is not disclosed. The baseline had the same kind of gap.
- **N5.** If the user exports `TOKEN`, the original hook sees FailSafe's token in it instead of the user's value. The baseline did this when FailSafe allowed; it now also happens when FailSafe is unreachable.
- **N6.** A dangling `pre-commit` symlink is replaced without a backup.
- **N7.** `CommitCheckRoute.ts:4` still names `CommitGuard.writeHookScript`, which this change removes.

### Conditions before merge

1. F1 to F5 resolved, and an iteration 2 plan audited to PASS. A re-audit must repeat the F1 and F2 steps.
2. Hosted Full Test Suite green on the exact final head (plan D4).
3. The owner's human_oversight decision for the audit gate, and later for the seal gate.

### Required next action

- F1, F2: `/qor-debug` for the code defect, then the Governor amends LD3, LD5, D1 and the changelogs to match what the code does. A commit must return, and must still run every hook that it ran before FailSafe was installed again.
- F3: either removal keeps an edited FailSafe hook, or LD5 and the limitations say that it does not.
- F4: add tests that commit with real git and fail on `f12e3f94` for F1 and F2.
- F5: correct the sentence.

### What was not run

- Git for Windows, macOS or any Windows path: not tested. The plan discloses this for Windows.
- The real pre-commit framework (not installed): the repository's own stand-in was used. Its rename to `pre-commit.legacy` and the `PRE_COMMIT_RUNNING_LEGACY` variable were not checked against the upstream source.
- The full `npm test` (VS Code host), Playwright, the VSIX build, and `npm run compile`'s copy step (tsc alone was run).
- Nothing on GitHub was read: PR state, review text, hosted CI and the owner's "Audit each first" choice are unverified.
- shellcheck is not installed.
- No Shadow Genome, ledger or gate record was written, although the skill asks for them on a VETO. The caller reserved those.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
The pattern check was not run, because on detection it writes to the Process Shadow Genome. This is the first audit in the session; `check` and `check_session_total` both returned None.

### Disposition

VETO L2. PR #759 must not merge at `f12e3f94`. The baseline defect remains real, and the fix for the main path is sound; the ground for the VETO is what happens when FailSafe is installed again over a tool that chains to it. No source file in the clone was changed.
