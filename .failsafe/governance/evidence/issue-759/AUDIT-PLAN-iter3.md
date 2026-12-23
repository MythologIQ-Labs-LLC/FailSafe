# AUDIT REPORT

**Tribunal Date**: 2026-12-22T20:56:19Z
**Target**: `.failsafe/governance/plans/plan-759-commit-hook-original-checks.md` (iteration 3, sha256 54b897db0295a101e946de1932bceacd8cf088d187ce63a64738872261377829)
**Plan binding**: `.qor/gates/2026-12-22T1950-9541a3/plan.json` (byte-identical to `plan-iter3.json`; `plan_sha256` equal to the above; `source_revision` 7a0fd513). `check_prior_artifact`: found, valid.
**Candidate**: `7a0fd513` (PR #759 source), audited at HEAD `5a9b7510`
**Baseline**: `ad117c35ef9b43b6291ffdee85f29adac5688a38`
**Session**: `2026-12-22T1950-9541a3`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, code, tests or records. No human reviewed this audit. Solo mode: no external reviewer was used.
**Human oversight**: NOT DECIDED. No gate artifact, ledger entry, Shadow Genome entry or commit was written by this audit.

---

## VERDICT: VETO

---

### Executive Summary

B1 is fixed. B2 is acceptably answered by the withdrawn claim and the stated limitation. The main path is sound: with VS Code closed, restarted or allowing, the repository's own hook runs.

One defect blocks, and iteration 3 introduced it. To fix the earlier note N2, "a FailSafe hook that somebody edited" is now recognised only when its first two lines are untouched. If somebody changed the first line or put a line directly under it (the usual place for `export PATH=...`), FailSafe takes its own script for the repository's hook. Then:

- **"Remove Commit Hook" does not remove it.** The command saves FailSafe's script as the newest original and puts it straight back, deletes the token, and reports "FailSafe commit hook removed."
- If that script came from a released version, the repository's own hook **never runs again**, with no message. On main, the same removal restores it.
- "Install Commit Hook" does not cure it: with VS Code closed, the edited old script runs first and ends the chain with `exit 0`.

This is the fault PR #759 exists to remove. It is a regression from the baseline and from iteration 2. Few users edit this hook, but one who does loses the repository's checks for good. The changelog says the opposite.

### Step 0 (run by the Judge)

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| Step 0 gate check | found=True, valid=True, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 |
| Step 0.4 unchanged-plan short-circuit | should_skip=False |
| Step 0.5 `check` / `check_session_total` | None / None. They read audit gates, and none was written for #1195 or #1197, so they cannot see the two earlier VETOs |
| `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint` | rc 0 each |
| `plan_grep_lint` | rc 0, 3 citations truth-checked |
| `ci_coverage_lint` | rc 0, WARN `oss-sast.yml::semgrep`; unrelated |
| `workspace_fragility_check` | WARN: 333 legacy ledger failures, pre-existing |
| `plan_live_progress_lint` | WARN: 43 findings; those shown are not in files this PR changes |
| `sg_closure_lint` | tool error (FileNotFoundError, relative path). No result |
| `publication_boundary_lint` | WARN: 811, repository-wide |
| Step 0.7 spec-delta | not applicable, none declared |
| `audit_risk_score` | option_b_required false; this audit is independent anyway |
| `prompt_injection_canaries` | rc 0, WARN only (code spans in META_LEDGER) |
| `prose_test_lint --tests-dir tests --enforce` | rc 0. The new tests are outside `tests/` and were read by hand |
| `runtime_contract_walk` | 0 findings |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |

### How B1 and B2 were resolved

Four builds were available: baseline, `f12e3f94`, `3d9e8deb` and the candidate. The steps below ran on baseline, `3d9e8deb` and the candidate, with real git, FailSafe allowing and FailSafe unreachable, and a commit right after every install.

| Finding | Result |
|---|---|
| B1 repeated installs | **RESOLVED.** Five rounds, a plain tool and one that refuses to run inside itself: the candidate runs `tool, orig` once after every single install, exit 0. `3d9e8deb` ran the tool up to five times, and with the refusing tool the commit after each FailSafe install was blocked from the second round on. The framework-plus-tool order from iteration 2: exit 0, each hook once (`3d9e8deb`: exit 1) |
| B2 cleared environment | **ANSWERED, ACCEPTED.** The behavior is unchanged: the commit never returned in 4 of 4 cases (122 to 151 tool starts in 4 seconds; baseline exit 0). See below |
| F1 original switched off by installing again | RESOLVED. Exit 1 before and after, original ran both times |
| F2 endless calls, no original hook | RESOLVED. Exit 0, tool once |

**Why B2 no longer blocks.** It needs a tool that keeps the old hook, calls it with an emptied environment, and has FailSafe installed again on top. The Judge knows of no such tool; how common they are was not measured. The harm is loud and nothing is skipped in silence. `git commit --no-verify` works, and removing FailSafe ends it (both confirmed). The alternative in LD3, a plain marker file, could turn a loud failure into a silent one. LD3's reason holds for that marker; a marker tied to a living process was not discussed. The claim is gone from every current place: LD3, D1, the limitations and the comment in the script. The changelogs, README and wiki never made it. They do not mention the case either.

### Can the "has run" rule skip a hook that did not run?

Not in any state that FailSafe and ordinary tools produce. The states below were built by hand, with a failing original.

| State | Result |
|---|---|
| Newer identical copy missing, dangling, a folder, a link or a hard link to the older one | the older one runs, commit stopped |
| Newer identical copy not executable | the chain ends, exit 0, before this rule matters. Same as git with a hook that is switched off |
| Nested call from another level | a level is only passed on by a saved hook that ran, so every newer level has run or was passed over |
| `PRE_COMMIT_RUNNING_LEGACY` set from outside the commit | the framework's hook is skipped, exit 0. By its stand-in it would refuse and block. Needs a hook run by the framework to commit in another repository |
| A `core.hooksPath` hook calls FailSafe's script kept under another name, while `.git/hooks/pre-commit` holds the original's bytes | the original is skipped and has not run. Contrived; noted in N5 |

### Nested-call scope

Checked: subfolder, `--git-dir` absolute and relative, a symlinked path, a linked worktree, a submodule, a parent hook that commits in a submodule, a hook that changes to a subfolder. Each hook ran once. See N2 and N3 for two gaps.

### Audit Passes

**1. Behavior.** The plan's `stress.js` with seeds 7 and 1234, plus 31337 and 4242: 900 commits, 0 bad. The Judge's variation added removals, a tool whose bytes change, and commits from a linked worktree: 810 commits, 98 removals, 0 blocked, 0 hooks lost. Its 51 commits with a repeated hook are the disclosed changing-bytes case. Neither script edits a FailSafe hook. That case fails: **C1**.

**2. Tests fail without the change.** Focused run: 67 passing, 0 failing.
- Against `3d9e8deb`: 5 failing, as the ledger says.
- Against `ad117c35`, with a no-op shim for `repairInstalledHook` and `startCommitGuard`: 35 failing. The closed, missing-token and 401 tests are among them and do not use the shim.
- One-line mutations, each caught: newer-copy comparison removed (3 fail), comparison with git's hook removed (2), git folder replaced by the common folder in the level (1), first-two-lines rule replaced by a text search (1), level off by one (6).
- The three edited-hook tests only append a line at the end of the script. No test edits the top: **C1**.

**3. Locked Decisions.** LD1 CONFIRMED. LD2 CONFIRMED for the new script. LD3 CONFIRMED, with N2 and N3. LD4 CONFIRMED; the hook written by all 66 tagged versions that contain the file, from v4.3.0 on, with and without an original, is recognised. LD5 **FAILS in effect**: C1. LD6 CONFIRMED. LD7 CONFIRMED: 168, 134, 65; tests 165, 116, 154, 142.

**4. Ledger: VALID.** #1194 to #1198 recomputed as `sha256(content | "|" | previous)`; all equal and linked from #1193. Baseline ledger and Shadow Genome are byte prefixes of the new ones. Added text is ASCII with LF endings. Recorded report hashes equal the files.

**5. Section 4: OK for new code.** Nesting at most 2, no function over 40 lines, no nested ternary. `bootstrapGovernance()` was over the limit before.

**6. Scope: CLEAN.** No `.github/`, dependency or version change.

**7. Security and OWASP.** No credentials, no `eval`, paths quoted. A04 (a check lost in silence): C1.

**8. Ghost UI: FAIL in one case.** The Remove command reports success while the hook stays: part of C1. Dependency, Orphan, Macro-architecture, Filter order: CLEAN.

**9. Feature Test Coverage: OK.** Three rows, each with a real path and behavior. FX284 and FX285 are true apart from C1.

**10. Documents.** README section 13 and both wiki sentences are true. The second changelog entry is **false** in its last sentence for C1, in both changelogs. The README command table ("Remove the FailSafe pre-commit governance hook") is untrue in the same case.

**11. Version applicability: OK.** hotfix, 6.0.13, no bump claimed.

**12. Other suites.** tsc rc 0. ESLint 0 errors, 148 warnings. runner-coverage PASS (812). integration-contracts 91/91. `test:node`: 1627 tests, 1514 pass, 1 fail, 112 skipped, rc 1. The failure is `T8: admitSkill runs the real PowerShell`; PowerShell is not installed here. The same result was recorded for iteration 2.

### Findings

#### Binding

**C1. A FailSafe hook edited in its first two lines is taken for the repository's own: Remove leaves it in place, and the real original can stay switched off for good.** Severity: medium (high harm, low likelihood). Category: `specification-drift`; test gap `coverage-gap`. BLOCKS.
- Where: `FailSafe/extension/src/governance/commitHookScript.ts:120-122` (`isEditedCommitHook`), used at `savedHooks.ts:34-35`; `CommitGuard.ts:92` and `:101-113`. `isInstalled()` still searches the whole text for the marker, while `setCurrentAside()` now uses the narrow rule. So `removeHook()` runs, saves FailSafe's own script as the newest "original", and `newest()` returns that same file.
- Steps: a repository hook that exits 3. Install FailSafe with the released version. Put `export PATH=/opt/homebrew/bin:$PATH` under `#!/bin/sh`, or change that line to `#!/bin/bash`. Move to the candidate. Run Remove, or Install. Commit.

  | Action | State | Baseline | `3d9e8deb` | Candidate |
  |---|---|---|---|---|
  | Remove | FailSafe was allowing; the original stopped the commit before | exit 1, orig ran | exit 1, orig ran | **exit 0, nothing ran, FailSafe's hook still there** |
  | Remove | VS Code closed | exit 1, orig ran | exit 1, orig ran | **exit 0, nothing ran, still there** |
  | Install | allows, same port | exit 1, orig ran | exit 1, orig ran | exit 1, orig ran |
  | Install | allows, the port changed since the first install | exit 1, orig ran | exit 1, orig ran | **exit 0, nothing ran** |
  | Install | VS Code closed | exit 0, nothing ran | exit 1, orig ran | **exit 0, nothing ran** |

- A second Remove changes nothing. Install and then Remove changes nothing. Only editing `.git/hooks` by hand cures it.
- With an edited script of the new version, the original does keep running, but Remove still leaves FailSafe's hook in place and says it is gone.
- With no hook of the repository's own, nothing is lost, but the hook is not removed. The baseline removed it.
- What a user loses: the repository's own checks, silently and permanently, after a command that says FailSafe is gone.
- How likely: only for hooks edited at the top, by hand or by a program that inserts a line there. Rare. The plan treats edited hooks as a supported case, and iteration 1 blocked on the same group of users for a smaller loss (F3).
- Contradicts: both changelogs, "When a FailSafe hook that was edited by hand is replaced or removed, it is kept as `pre-commit.failsafe-edited` and no longer runs"; the limitation "a FailSafe hook that somebody edited stops running when FailSafe is installed again, and is kept as `pre-commit.failsafe-edited`". LD5's own definition is accurate, but it does not disclose what happens to every other edited hook.

#### Non-binding

- **N1. A tool that finds the hook it wrapped by its own file name (`"$0.old"`) loses it once FailSafe is on top.** FailSafe, the tool, FailSafe again: a failing original stopped the commit before and does not run after (exit 0). The baseline still ran it when FailSafe allowed, so this is a regression there. On a first install the baseline loses it too. The limitation "sees its own name as `pre-commit.failsafe-original`, as it did before" names the cause, not this result. Such tools are uncommon; those that use the folder of `$0` are not affected.
- **N2. A process that a hook leaves running keeps the level.** A later commit it makes in the same checkout skips FailSafe's check and the repository's hook (reproduced: no check, no hook, commit made; the baseline ran both). LD3 speaks only of other repositories and worktrees. The script's comment, "so another commit is not taken for it", is untrue here. Rare.
- **N3. A wrapping hook that moves to another checkout of the same repository runs twice.** From a worktree with GIT_DIR unset and a change to the main checkout, or from the main checkout into a worktree: `tool, tool, orig`. It ends. A tool that refuses to run inside itself would block the commit. `3d9e8deb` ran it once, so this is the price of the new scope. Rare, not disclosed.
- **N4. A hook that calls a saved hook by name, when that one wraps FailSafe, runs it twice.** `mine, t1, t1, orig`. Rare.
- **N5. The two contrived skips in the "has run" table.**
- **N6. Nothing a user reads mentions the endless commit (B2) or its way out.** It is in the plan and in a comment inside the script.

### Plan statements found false or unproven

- False for C1: the limitation about an edited hook. LD5's promise is empty for hooks edited in the first two lines.
- Incomplete: LD3 on what the level can affect (N2, N3); the `$0` limitation (N1).
- Confirmed: every count in LD7 and D4 that was checked, "5 fail against 3d9e8deb", and the stress result. Seeds 21 and 99 were not repeated by the Judge.
- Unproven here: the hosted suite result, the PR state, the owner's "Audit each first" choice.

### Conditions before merge

1. C1 resolved, and an iteration 4 plan audited to PASS. A re-audit must repeat the C1 table with a line under the shebang and with a changed shebang, for a released script and a new one, and must confirm that a repository hook that only mentions FailSafe still runs.
2. Hosted Full Test Suite green on the exact final head (plan D4).
3. The owner's human_oversight decision for the audit gate, and later for the seal gate.

### Required next action

- `/qor-debug` for C1. Install, Remove and `isInstalled()` must agree on what counts as FailSafe's own hook. After Remove, no FailSafe script may be at `.git/hooks/pre-commit`, and the repository's hook must be. Add tests that edit the top of the script, for Install and for Remove.
- Correct the changelogs if any edited hook is still handled otherwise.
- This is the third VETO in a row in this session, each with `specification-drift`. The skill sends a third same-signature VETO to `/qor-remediate` before another audit round. The automatic check cannot see it, because no audit gates were written.

### What was not run

- Git for Windows, macOS, or any Windows path.
- The real pre-commit framework and every real wrapping tool. All tools here are stand-in scripts.
- The VS Code commands themselves. Their code was read; the guard they call was run.
- The full `npm test`, Playwright, the VSIX build, and `npm run compile`'s copy step (tsc alone was run).
- Two installs at the same moment, and a crash between the two renames (both disclosed).
- Nothing on GitHub was read. `docs/SHADOW_GENOME.md` and ledger records were not written; the caller reserved those.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
The pattern check was not run, because on detection it writes to the Process Shadow Genome. Pattern seen by hand: a repair for one note narrowed a rule that another repair (F3) depended on, and the old tests covered only one place to edit.

### Disposition

VETO L2. PR #759 must not merge at `7a0fd513`. The main-path fix, B1 and the answer to B2 stand. The single ground is C1. No source file in the clone was changed.
