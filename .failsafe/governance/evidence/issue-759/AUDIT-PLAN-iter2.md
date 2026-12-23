# AUDIT REPORT

**Tribunal Date**: 2026-12-22T20:35:06Z
**Target**: `.failsafe/governance/plans/plan-759-commit-hook-original-checks.md` (iteration 2, sha256 e9c3ef524a13349c3bd592ac2b485f9771cdab7fa9c3f90f3e55370eaf98e831)
**Plan binding**: `.qor/gates/2026-12-22T1950-9541a3/plan.json` (byte-identical to `plan-iter2.json`; `plan_sha256` equal to the above; `source_revision` 3d9e8deb). `check_prior_artifact`: found, valid.
**Candidate**: `3d9e8deb` (PR #759 source), audited at HEAD `2925255f`. No source, test, README, changelog, wiki or feature-index file differs between the two.
**Baseline**: `ad117c35ef9b43b6291ffdee85f29adac5688a38`
**Session**: `2026-12-22T1950-9541a3`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, code, tests or records. No human reviewed this audit. Solo mode: no external reviewer was used.
**Human oversight**: NOT DECIDED. No gate artifact, ledger entry, Shadow Genome entry or commit was written by this audit.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 2 fixes all five iteration 1 findings as they were written. The new design is much stronger: in 565 random installs over random orders of FailSafe, the framework stand-in and two other wrapping tools, no hook was ever lost, and none looped while the environment was passed on.

Two defects remain. Both are regressions from the baseline, and both contradict a statement in the plan.

1. **Hooks multiply.** When FailSafe and a wrapping tool are each installed more than once, the tool's hook runs one more time per commit for every round. Nothing limits it, and removing and reinstalling FailSafe does not clear it. If the tool refuses to run inside itself, every commit is then blocked. The plan and a test title say that each hook runs once "however often both are installed". That test measures only just after the tool's install, never just after FailSafe's.
2. **The chain does not always end.** The guard against recursion is an environment variable. A tool that calls the kept hook with a cleared environment drops it, and every commit then never returns. LD3 says "It always ends", D1 says "Every commit returns", and no limitation is disclosed.

Neither case involves the main path (VS Code closed, restarted, or allowing), which is sound. The skill requires a binary verdict, so this is a VETO.

### Step 0 (run by the Judge)

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| Step 0 gate check | found=True, valid=True, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 |
| Step 0.4 unchanged-plan short-circuit | should_skip=False |
| Step 0.5 `check` / `check_session_total` | None / None |
| `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` | rc 0 each |
| `plan_grep_lint` | rc 0, 3 citations truth-checked |
| `ci_coverage_lint` | rc 0, WARN: `oss-sast.yml::semgrep`; unrelated |
| `workspace_fragility_check` | WARN: 333 legacy ledger failures, pre-existing |
| `plan_live_progress_lint` | WARN: 43 findings; those shown are not in files this PR changes |
| `sg_closure_lint` | tool error (FileNotFoundError, path relative to the working directory). No result |
| `gate_schema_freeze_lint` | rc 0 |
| `publication_boundary_lint` | WARN: 811 findings, repository-wide |
| Step 0.7 spec-delta | not applicable, none declared |
| `audit_risk_score` | option_b_required false; this audit is independent anyway |
| `prompt_injection_canaries` | rc 0; WARN only (`<script` in code spans in META_LEDGER) |
| `prose_test_lint --tests-dir tests --enforce` | rc 0. The new tests are outside `tests/`; they were read by hand |
| `runtime_contract_walk` | 0 findings |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |

### How each iteration 1 finding was resolved

The iteration 1 F1 and F2 steps were repeated with real git against three builds: baseline, `f12e3f94` and the candidate, with FailSafe allowing and with a 401.

| Finding | Result |
|---|---|
| F1 original switched off by installing again | RESOLVED. `f12e3f94`: exit 1, then 0. Candidate: 1, then 1, original ran both times |
| F1 related: released script kept under another name | RESOLVED for files directly in the hooks folder (see N4 for subfolders) |
| F2 endless recursion | RESOLVED for the reported steps: rename, copy, no original, and a hook that calls `pre-commit.failsafe-original`. `f12e3f94` never returned; the candidate exits 0 with each hook run once. A narrower way to the same result remains: B2 |
| F3 removal destroys an edited FailSafe hook | RESOLVED. Kept as `pre-commit.failsafe-edited` |
| F4 no test for F1 or F2 | RESOLVED for F1 and F2. B1 is a new gap in the same test file |
| F5 untrue wiki sentence | RESOLVED. No 40, 250 or 3-level check on save was found; the Sentinel nesting pattern needs five opening braces on one line |
| N1, N2 | RESOLVED. 226 to 228 lines confirmed; the count of 97 is gone |
| N3, N4, N5, N6, N7 | RESOLVED. Tests or behavior confirmed for each |

### Audit Passes

**1. Behavior with real git (dash and bash, git on Linux, Node v22.24.0).** Three builds, new repositories, stand-in tools.

| Case | Candidate result |
|---|---|
| 120 random sequences, 565 installs and 175 removals, same-bytes and changing-bytes tools | the set of hooks that run is unchanged by every install and removal; no commit blocked or hung. In 15 installs a hook began to run more often: B1 |
| FailSafe and a tool installed in turn, FailSafe last | **FAIL, B1** |
| Tool that clears the environment, then FailSafe installed again | **FAIL, B2** |
| Tool that changes to a subfolder first; bash-run hooks; commit from a subfolder; `--git-dir`/`--work-tree` from `/`; CDPATH exported | each hook once |
| Arguments, stdin, exit code 42, original killed by a signal | passed through; signal fails the commit |
| cmp, grep, curl or cat missing | returns every time. Without cmp a hook may run twice. Without grep FailSafe blocks, as in the baseline script |
| Saved hook missing, dangling | the next older one runs |
| Saved hook not executable | exit 0, as git does |
| Symlinked original with a relative target; dangling link; non-executable original: install, remove, install | restored and kept each time |
| Remove in 10 states, twice, then install again | no hook lost; an older saved hook can return if the user deleted the newer one (disclosed) |
| Framework before FailSafe, after it, and both, repeated 4 times | each hook once |
| Baseline install over a tool, then repair, then install and remove | runs and returns |
| `FAILSAFE_HOOK_LEVEL` set outside to x, 0, -1, 5 or another folder | ignored, FailSafe still blocks |
| ... set to a value naming this hooks folder | skips FailSafe's check. Deliberate only, like `--no-verify` |
| Paths with spaces, quotes, `$` and backticks | work (the baseline failed there) |

**2. Tests: they invoke the unit, and they fail without the change.**
- Focused run on the candidate: 63 passing, 0 failing.
- The three new test files against `f12e3f94`: 22 passing, **15 failing**, as the ledger says.
- The same files against `ad117c35`, with a no-op shim for `repairInstalledHook` and `startCommitGuard`: 6 passing, 31 failing. The token-missing and 401 tests are among them and do not touch the shim.
- One-line mutations of the candidate: removing the byte comparison, the framework match, or the folder in the level each turns exactly one test red.
- No presence-only test was found. One test title is untrue: B1.

**3. Locked Decisions.** LD1 CONFIRMED (three citations). LD2 CONFIRMED. LD3 **FALSE in one sentence** (B2) and incomplete (B1). LD4 CONFIRMED for the top level of the hooks folder. LD5 CONFIRMED for keeping files; see N1 and N3. LD6 CONFIRMED. LD7 CONFIRMED: 168, 119, 65; tests 165, 125, 106, 142.

**4. Ledger: VALID.** #1194, #1195 and #1196 recomputed as `sha256(content | "|" | previous)`; all equal and linked from #1193. The baseline ledger and Shadow Genome are byte prefixes of the new ones. Added ledger text is ASCII with LF endings. The recorded report hash equals the iteration 1 report.

**5. Section 4 Razor: OK for new code.** `razor736.cjs`: no new function over 40 lines, nesting at most 2, no nested ternary. `bootstrapGovernance()` was over the limit before this change. `CommitGuard.test.ts` (324 lines) is not touched.

**6. Scope: CLEAN.** Every changed file belongs to this change or its records. No `.github/`, dependency or version change.

**7. Security and OWASP.** No credentials, no `eval`, no shell built from input; all paths quoted. A04 (a check lost in silence) is covered by N1 and N2.

**8. Ghost UI, Dependency, Orphan, Macro-architecture, Filter order: CLEAN.** `bootstrapGovernance.ts` -> `CommitGuard.ts` -> `savedHooks.ts` -> `commitHookScript.ts`, no cycle.

**9. Feature Test Coverage: OK.** The three rows name an existing test path and a behavior. FX284 and FX285 are true, including "core.hooksPath is not used".

**10. Documents.** README section 13, both wiki changes and the first changelog entry are true for the cases they describe. The second changelog entry omits a fact: N1.

**11. Version applicability: OK.** hotfix, 6.0.13, no bump claimed.

**12. Other suites.** tsc rc 0. ESLint 0 errors, 148 warnings. runner-coverage PASS (812 files). integration-contracts 91/91. `test:node`: 1627 tests, 1514 pass, 1 fail, 112 skipped, rc 1; the failure is `T8: admitSkill runs the real PowerShell`, and PowerShell is not installed here. Not run on the baseline.

### Findings

#### Binding

**B1. Each further round of installs makes the other tool's hook run once more, and can block every commit.** Severity: medium. Category: `specification-drift` (test gap: `coverage-gap`). BLOCKS.
- Where: `FailSafe/extension/src/governance/commitHookScript.ts:38-41` and `:45-57`; `savedHooks.ts:61-64`. A saved hook is passed over only if it equals `hooks/pre-commit`. After FailSafe is installed last, that file is FailSafe's own script, so identical saved copies of the tool's hook are all run.
- Steps: the repository has a hook. Install FailSafe, then a tool that keeps FailSafe's hook as `pre-commit.old` and calls it. Repeat. Commit right after each FailSafe install.

  | Round | Baseline (FailSafe allows) | Candidate |
  |---|---|---|
  | 1 | original | original |
  | 2 | original | original, tool |
  | 3 | original | original, tool, tool |
  | 5 | original | original, tool x4 |

- Remove FailSafe and install it again: still one run per saved copy. Only deleting files in `.git/hooks` by hand clears it.
- With a tool that refuses to run inside itself, as the pre-commit framework does: round 3 exits 1 on **every commit**. Baseline exit 0. Same result with the framework and one other tool, in the order FailSafe, tool, FailSafe, framework, tool, FailSafe: "bug: migration mode", exit 1. Before that last install the commit passed. The framework alone is not affected.
- What a user loses: a slow hook runs several times on every commit, a hook that changes files acts several times, or no commit goes through until they find the cause. Repeating both installs is ordinary: a restart makes the FailSafe token stale, and many tools install their hook again with each package install.
- Contradicts the plan, Phase 1 Unit Tests ("each hook runs once over three rounds of both installers"), the test title "runs each hook once, however often both are installed" (`CommitGuard.wrappedHook.test.ts:31-42`) and that file's header ("once each"). The test commits only after `t.wrap(...)`; one more commit after `guard.install()` fails it from round 3.
- The baseline is not better overall: it lost the tool's hook. The repeats and the blocked commit are new.

**B2. A tool that clears the environment makes every commit run without end.** Severity: medium (high impact, low likelihood). Category: `specification-drift`. BLOCKS as a false Locked Decision.
- Where: `commitHookScript.ts:53` and `:59-63`; LD3 "It always ends" and "so the chain ends"; D1 "Every commit returns once its hooks do"; the comment inside the script, "so this always ends".
- Steps: install FailSafe. A tool moves its hook to `pre-commit.old` and calls it with `env -i PATH="$PATH"`. Install FailSafe again. Commit: never returns. The tool's hook had started 200 times when the Judge stopped it after 6 seconds. Same with and without an original hook, with FailSafe allowing and with a 401.
- Baseline, same steps: exit 0. So this is a regression.
- By the code, anything else that drops the variable or shows the repository under another path, such as a container or a different user, gives the same result. Those were not run. How common such tools are was not measured.
- Resolved either by a chain that ends without help from the caller, or by a plan and script that no longer claim it and disclose the case.

#### Non-binding

- **N1. An edited FailSafe hook stops running without notice.** Lines that somebody, or a tool, inserted near the top of FailSafe's hook stop running when FailSafe is installed again. With no other original hook and FailSafe allowing, the baseline kept running them, so this is a regression. The plan discloses it in the limitations and D1. The changelog says only that the hook "is kept", and the install message says only "FailSafe commit hook installed."
- **N2. A foreign hook that contains the text "FailSafe Pre-Commit Guard" counts as an edited FailSafe hook.** `savedHooks.ts` line 34. A repository hook with that phrase in a comment stopped commits before the install (exit 1) and no longer runs after it (exit 0; baseline exit 1 when FailSafe allows). The file is kept. D1's exception does not cover a hook FailSafe did not write.
- **N3. A folder in the way stops install and remove.** A directory named `pre-commit` or `pre-commit.failsafe-original.1` gives an EISDIR error. Nothing is lost.
- **N4. "Anywhere in the hooks folder" (D1) means its top level.** A released script moved to `pre-commit.d/` is not repaired, and the original stays skipped. The changelog's "under a different name" is right.
- **N5. Odd numbers in saved names.** `pre-commit.failsafe-original.08` makes dash stop with "Illegal number: 08", so commits are blocked. A name such as `pre-commit.failsafe-original.bak.20261222` makes the script count down from that number: 300000 took 2.4 s, 20261222 had not returned after 30 s. FailSafe creates no such names.
- **N6. The level reaches everything the hook starts.** A commit that the original hook makes in a linked worktree of the same repository skips FailSafe's check and the original hook. LD3 mentions only other repositories.
- **N7. Outside a repository the original is skipped in silence.** If a tool changes to a folder outside the repository before it calls FailSafe's script, `git rev-parse` fails and the script exits 0. Not new when the token cannot be found either; not disclosed.
- **N8. A later version of the script will not recognise this one.** Only the current template and the released one count as unedited, so any future change must add this one to the list, or it will be treated as edited.

### Plan statements found false or unproven

- False: LD3 "It always ends" and "so the chain ends"; D1 "Every commit returns once its hooks do" (B2).
- False: Phase 1 "each hook runs once over three rounds of both installers", unless the commit comes right after the tool's install (B1).
- Inexact: D1 "anywhere in the hooks folder" (N4); D1's single exception (N2).
- Unproven here: the hosted suite result, the PR state, and the owner's "Audit each first" choice.

### Conditions before merge

1. B1 and B2 resolved, and an iteration 3 plan audited to PASS. A re-audit must commit right after a third FailSafe install, with a plain tool and with one that refuses to run inside itself, and must repeat the `env -i` steps.
2. Hosted Full Test Suite green on the exact final head (plan D4).
3. The owner's human_oversight decision for the audit gate, and later for the seal gate.

### Required next action

- B1: `/qor-debug` for the code defect. A hook that git or an earlier level already runs must not run again because more than one copy was saved. Add a test that commits after each FailSafe install, including one with a guarded tool.
- B2: `/qor-debug`, or the Governor amends LD3, D1, the limitations and the script comment.
- Then re-run `/qor-audit` as iteration 3.

### What was not run

- Git for Windows, macOS or any Windows path. The plan discloses this for Windows.
- The real pre-commit framework and every real wrapping tool. All tools here are stand-in scripts.
- The full `npm test` (VS Code host), Playwright, the VSIX build, and `npm run compile`'s copy step (tsc alone was run).
- Two installs at the same moment, and a crash between the two renames (both disclosed).
- Nothing on GitHub was read. The hashes of v4.3.0 to v6.0.13 scripts were not recomputed from the tags; iteration 1 did that, and the constant is unchanged in effect: the baseline's real output was repaired in these runs.
- `docs/SHADOW_GENOME.md` and ledger records for this VETO were not written, although the skill asks for them. The caller reserved those.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
The pattern check was not run, because on detection it writes to the Process Shadow Genome. This is the second VETO in the session. Both concern a second install over another tool's hook, so the pattern in Shadow Genome #426 ("test an installer twice, ... and count which hooks ran") applies again, one round further.

### Disposition

VETO L2. PR #759 must not merge at `3d9e8deb`. The main-path fix and the iteration 1 repairs are sound. The grounds are repeated installs and a claim of termination that the code does not guarantee. No source file in the clone was changed.
