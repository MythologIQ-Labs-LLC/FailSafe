# AUDIT REPORT

**Tribunal Date**: 2026-12-22T22:09:00Z
**Target**: `.failsafe/governance/plans/plan-759-commit-hook-original-checks.md` (iteration 4, sha256 f820b871268daae75777ee40b60c01b59789c2e6c1e6a6675082173e79f9c13c)
**Plan binding**: `.qor/gates/2026-12-22T1950-9541a3/plan.json` (byte-identical to `plan-iter4.json`; `plan_sha256` equal to the above; `source_revision` 6f21aa4f). `check_prior_artifact`: found, valid.
**Candidate**: `6f21aa4f` (PR #759 source), audited at HEAD `33409cae`, which adds governance records only
**Baseline**: `ad117c35ef9b43b6291ffdee85f29adac5688a38`
**Session**: `2026-12-22T1950-9541a3`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, code, tests or records. No human reviewed this audit. Solo mode: no external reviewer was used.
**Human oversight**: NOT DECIDED. No gate artifact, ledger entry, Shadow Genome entry or commit was written by this audit.
**reviews-remediate**: .qor/gates/2026-12-22T1950-9541a3/remediate.json

---

## VERDICT: PASS

---

### Executive Summary

C1 is fixed, and F1, F2, B1 and B2 stand as the plan says. All five were repeated with real git and a commit after every step.

The Judge then tried to break the change with random sequences the plan's own scripts do not cover: about 3,000 different sequences of old and new installs, removals, hand edits and three wrapping tools. For hooks from an earlier release that nobody edited, 440 random sequences showed no lost hook and no blocked or hung commit after the new version started; in four of them one hook ran twice (N2).

The search did find gaps the plan does not state. Each needs several unusual conditions together, and for each the Judge compared the result with the baseline. None is a likely loss for a real user:

- N1 is new in iteration 4. An edited old hook can lose the script it calls. Commits then fail with a visible message, but only while a second window still runs the old version.
- N2 makes a tool's hook run twice per commit, and Remove does not end it. If that tool refuses to run inside itself, every commit is blocked. It needs two wrapping tools, one of them installed twice around FailSafe. It is a regression from the baseline and the plan does not disclose it.
- N3 and N4 are silent losses of the repository's hook. N3 needs an old hook that was edited and later wrapped. N4 is caused by the other tool, and the baseline loses the same file.

These are recorded as non-binding. **N2 was the close call.** It contradicts D1 "once each", and it is the same kind of harm as B1. The Judge does not block on it for three reasons. The one self-refusing tool the Judge knows, the pre-commit framework, is handled. With any other tool the loss is one extra run, which does not grow with more rounds, as B1 did. And the iteration 3 audit treated the same harm at the same rarity (its N3 and N4) as non-binding. If a real self-refusing tool other than the framework is found, N2 should block.

### Step 0 (run by the Judge)

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | rc 0 |
| Step 0 gate check | found=True, valid=True, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 |
| Step 0.4 unchanged-plan short-circuit | should_skip=False |
| Step 0.5 `check` / `check_session_total` | None / None. They read audit gates and none exist. The three earlier VETOs were answered by `/qor-remediate` (#1200) |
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
| `version_applicability.validate` | could not run: it needs `pyproject.toml`. Checked by hand, pass 11 |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |

### The states test, read first as the remediation asks

`CommitGuard.states.test.ts` is a real table: two kinds of script, five edits, wrapped or not, own hook or not, FailSafe allowing or closed, five actions. It runs real commits and asserts the exit code and the exact list of hooks that ran. Its 17 tests pass.

**Does it assert what it says?** Yes, with one unneeded gap. For a wrapped hook after Remove it skips the check that FailSafe's hook is not in place (the line beginning `if (!wrapped || !removed)`), and neither the test nor the plan says so. The Judge removed the condition: all 17 still pass, so nothing is hidden.

**Are the two exclusions honest?**
- An edited old script that nothing replaces: honest. Its original hook stays skipped while FailSafe is unreachable. The changelog says such a hook is not repaired.
- An edited old script that another tool wrapped: the reason given, "because FailSafe does not touch them", is only half true. FailSafe does not change that file, but Install puts a hook on top of it and Remove deletes the token it reads. The excluded states do fail the table's rule. See N3.

**Missing states.** An edited old hook whose saved original is FailSafe's own script, from two installs with no hook of the repository's own (N1). Two tools stacked, or a tool that was there before FailSafe (N2, N4). An edit that removes the marker or the endpoint (N5). A passing original is not in the table either, but other tests and `stress.js` cover it.

`stress.js` never puts one tool over another, never starts with a tool in place, and never removes. The remediation's sentence "Sequences are covered by stress.js" is therefore too wide.

### How the earlier findings were resolved

| Finding | Steps repeated on | Result on the candidate |
|---|---|---|
| F1 original switched off by installing again | baseline, `f12e3f94`, candidate; framework and tool; allowing and 401 | RESOLVED. Exit 1 and original ran after every step |
| F2 endless calls, no original | the same | RESOLVED. Exit 0, tool once. `f12e3f94` never returned |
| B1 repeated installs | baseline, `3d9e8deb`, candidate; five rounds, then Remove; plain and self-refusing tool; and framework plus tool | RESOLVED. Each hook once after every step, exit 0. `3d9e8deb`: up to five runs, or exit 1 |
| B2 cleared environment | baseline, candidate | UNCHANGED, DISCLOSED, now also in the README. `--no-verify` and Remove both end it. One exception: N6 |
| C1 FailSafe hook edited at its top | baseline, `7a0fd513`, candidate; six edits (line under the first, two other first lines, middle, end, CRLF); old and new script; Install, Remove, Remove twice; allowing, 401 and blocking | RESOLVED. After Remove: exit 1, original ran, FailSafe's hook gone, in all 72 cases. After Install: original ran unless FailSafe itself blocked. `7a0fd513` still shows the fault |

A repository hook that mentions only the marker, or only the endpoint, still runs after Install and after Remove, with FailSafe allowing and with a 401.

### Audit Passes

**1. Behavior.**
- `stress.js`, seeds 5, 77 (25 repositories each) and 31337 (50): 900 commits, 0 bad. The plan's 450 for seeds 5 and 77 is confirmed.
- Candidate only, 1,200 random sequences compared with the same repository without FailSafe: 7,860 commits, no hang, 28 blocked, 10 doubled, 143 with a hook lost. A second run of the same seeds, stopped by time after 958 sequences and 6,240 commits, listed its cases: all 21 blocked and 9 doubled are N2, and all 112 losses are N4.
- Released version first, then start of the candidate, then Install or Remove. 440 sequences without hand edits: no loss, no block, no hang, 4 doubled (N2). 440 with hand edits: the losses and blocks in N1, N3 and N7, and tools that wrap themselves.
- Main path in the main checkout, a subfolder and a linked worktree: original ran and decided, also with a 401.
- `sh -n` clean under dash and bash.

**2. Tests fail without the change.** Focused run: 84 passing, 0 failing.

| Source under the same tests | Failing |
|---|---|
| `7a0fd513` | 5, all in the states test, as D4 says |
| `3d9e8deb` | 6 |
| `ad117c35` with a no-op shim for the two new entry points | 52 |
| no clean-up after a repair | 1 |
| marker alone decides what is FailSafe's | 1 |
| edited saved script left as the original | 1 |
| own saved script not deleted | 1 |
| result of the re-read ignored | 1 |
| edited hook saved as the original | 11 |
| original's exit code dropped | 31 |

**3. Locked Decisions.** LD1, LD2, LD6, LD7: CONFIRMED (170, 139, 67; tests 165, 116, 154, 104, 142; nesting 2, 0, 3). LD3: CONFIRMED as a rule, with N2 as what the rule misses. LD4: CONFIRMED for what it replaces, incomplete on what a repair then moves (N1, N7). LD5: CONFIRMED for hooks that keep both the marker and the endpoint. "on install and on remove" should also say "on start" (N7).

**4. Ledger: VALID.** #1193 to #1201 recomputed; all equal and linked. All four report hashes equal their files. Baseline ledger, Shadow Genome and process genome are byte prefixes of the new ones. Added text is ASCII with LF endings.

**5. Section 4: OK for new code.** No function over 40 lines, no nested ternary. `bootstrapGovernance()` was over the limit before and grows by two lines.

**6. Scope: CLEAN.** No `.github/`, dependency or version change. The `docs/wiki` edits belong to #505 and are declared.

**7. Security and OWASP: no blocking finding.** No credentials, no `eval`, paths quoted. A04 (a check lost in silence): N3 and N4 were weighed here.

**8. Ghost UI: OK.** Remove removes the hook for every state in the table. The message is untrue for N5 only.

**9. Dependency, Orphan, Macro-architecture, Filter order: CLEAN.**

**10. Self-application of the remediation.** One function decides what is FailSafe's hook: CONFIRMED. One table of states: CONFIRMED, with the missing states above. Sequences covered: only in part.

**11. Version applicability: OK by hand.** hotfix, 6.0.13, no bump claimed.

**12. Feature Test Coverage: OK.** Four rows, each with a real path and behavior. FX284 and FX285 are true.

**13. Documents.** Both changelogs carry the same two entries. They hold for the cases they name, with the gaps in N4 and N5. README section 13 is true apart from N6.

**14. Other suites.** tsc rc 0. ESLint 0 errors, 148 warnings. runner-coverage PASS (813). integration-contracts 91/91. `test:node`: 1627 tests, 1514 pass, 1 fail, 112 skipped, rc 1. The failure is `T8: admitSkill runs the real PowerShell`; PowerShell is not installed here. The two earlier audits recorded the same.

### `isFailSafeHook`, both mistakes

| Mistake | What the user loses | Compared with the baseline | How likely |
|---|---|---|---|
| A user's hook taken for FailSafe's: it holds both the marker and the endpoint | It stops running after Install or Remove. The file is kept as `pre-commit.failsafe-edited` | Remove deleted it. Install kept it running only while FailSafe allowed | Rare, disclosed. A comment naming both is enough, so the code comment "A hook that only mentions FailSafe ... is the repository's own" is slightly too strong |
| FailSafe's taken for a user's: an edit removed the marker or the endpoint | Remove leaves it in place and says it is gone; the original can stay off | The baseline restored the original | Very rare: N5 |

### Findings

#### Binding

None.

#### Non-binding

**N1. Starting the new version can delete a script that an edited hook still calls.** `FailSafe/extension/src/governance/CommitGuard.ts:68`, `savedHooks.ts:46-52`. Severity: low. Category: `specification-drift`. Does not block.
- Steps: v6.0.13 installed twice in a repository with no hook of its own, so FailSafe's script is also saved as the original. Edit the hook anywhere. Start the candidate. The saved script is repaired, then deleted; the edited hook is left alone and still calls it.
- With FailSafe allowing: before exit 0, after **exit 1 on every commit**, "pre-commit.failsafe-original: not found". Baseline, `3d9e8deb` and `7a0fd513`: exit 0. So iteration 4 introduced it.
- Why it does not block: after the restart that brings the new version the token is stale, and the edited hook ends before that line (exit 0, confirmed). It needs another window, for example on a linked worktree, that still runs the old version with a live token. The failure is visible, and Install cures it (confirmed).
- It contradicts "FailSafe does not touch them" in the plan's Unit Tests.

**N2. With a second tool on top, a tool that was installed twice around FailSafe runs twice, or blocks every commit.** `commitHookScript.ts:41-49`. Severity: low to medium. Category: `specification-drift`, `coverage-gap`. Undisclosed regression. Does not block, for the reasons in the summary.
- Steps: own hook, FailSafe, tool T, FailSafe, T again, then another tool T1 or the framework. The rule compares a saved copy with git's hook and with newer saved copies, but T1 keeps the running T under its own name, so the saved copy of T runs as well.

  | Order | Tool T | Baseline, allowing | Baseline, 401 | Candidate, both |
  |---|---|---|---|---|
  | own hook, FailSafe, T, FailSafe, T, T1 | plain | orig, T, T1 | T, T1 | orig, T, **T**, T1 |
  | the same | refuses to run inside itself | exit 0, orig, T, T1 | exit 0, T, T1 | **exit 1, every commit** |
  | the same without an own hook, or T, FailSafe, T, T1 | plain | never returns | T, T1 | T, **T**, T1 |
  | the same | refuses | exit 1 | exit 0, T, T1 | **exit 1, every commit** |

- Installing FailSafe again or removing it does not cure it. `--no-verify`, or deleting the saved copies in `.git/hooks` by hand, does.
- `3d9e8deb` and `7a0fd513` behave the same, so iteration 4 did not introduce it. The framework as T is handled by its own rule.
- It can also start with the upgrade alone, without a new install: T, v6.0.13, T, framework, then VS Code starts the new version. While FailSafe is closed, a plain T then runs twice and a self-refusing T blocks (before: exit 0). The random runs did not hit the blocking form; it was built by hand.
- It does not grow: six more rounds still gave two runs of T.
- D1's "once each" is untrue here. The limitations name two neighbouring cases that run twice, not this one. `CommitGuard.wrappedHook.test.ts` tests the framework and a tool together, in an order that works.

**N3. An edited old hook that another tool wrapped keeps the repository's hook off, also after Install and Remove.** Severity: medium harm, very low likelihood. Does not block.
- Steps: own hook exits 3; v6.0.13; edit; a tool wraps it; start the candidate. Install, FailSafe closed: exit 0, own hook skipped. Remove: exit 0 from then on, own hook never runs, because the token is gone. The baseline's Remove restored the own hook, and lost the tool's.
- The limitation says that such a hook "is not repaired". It does not say what follows. `7a0fd513` behaves the same.

**N4. If a tool that was there before FailSafe is installed again, it overwrites the own hook it had kept.** Severity: medium harm, low likelihood. Pre-existing. Does not block.
- Steps: own hook exits 3; framework; FailSafe; framework again. The same happens to any hook that tool had kept, another tool's included. The framework stand-in moves FailSafe's script to `pre-commit.legacy`, over the own hook. Exit 0, the file is gone.
- The other tool does this, and the baseline loses the same file. With FailSafe allowing, though, the baseline then blocks every commit, so the loss is noticed there. Among the cases found here this is the most ordinary order, and it is not disclosed.

**N5. An edit that removes the marker or the endpoint escapes recognition.** Remove then leaves FailSafe's hook, deletes the token and reports success, and the own hook stays off (exit 0; baseline exit 1). LD5 states the rule but not this result. Such an edit is much less natural than the ones in C1.

**N6. The README's way out has an exception.** If the tool that empties the environment also changed between two installs of FailSafe, the commit still never returns after Remove. `--no-verify` works.

**N7. An edited script saved as the original is set aside on start, not only "on install and on remove" (LD5).** The user's added lines then no longer run. In the baseline they ran only while FailSafe allowed, so after a restart nothing changes until the next Install, where the loss is disclosed.

**N8. Saved copies are never cleaned up.** One more file per round. 200 copies: a commit took 0.8 seconds. After 999 the next copy is written to `.1000`, which is never read. A copy of a tool's hook can also run after that tool was uninstalled, once FailSafe was removed first. Not disclosed.

**N9.** The unneeded skipped check in the states test, and the limits of `stress.js`, both described above.

### Plan statements found false, incomplete or unproven

- False in narrow cases: D1 "once each" (N2); "FailSafe does not touch them" (N1, N3).
- Incomplete: LD5 "on install and on remove" (N7); the limitation on wrapped edited hooks (N3); LD5 "wherever it was edited" (N5); the limitations as a whole (N2, N4, N6, N8).
- Too wide: the remediation's "Sequences are covered by `stress.js`".
- Confirmed: every count checked in LD7, D4 and #1201.
- Not repeated here: the 900 commits on `7a0fd513`, the 66 released versions in LD4 (taken from the iteration 3 audit), and any statement about GitHub or the owner's choice.

### Conditions before merge

1. The owner's human_oversight decision for the audit gate, and later for the seal gate. This verdict is not that decision.
2. Hosted Full Test Suite green on the exact final head (plan D4).
3. The GATE TRIBUNAL and IMPLEMENT entries that D3 asks for. They should carry N1 to N9 forward, N2 first, so that the gaps are on record.
4. This PASS covers source `6f21aa4f` and plan sha256 f820b871 only. A change to either needs a new look.

### What was not run

- Git for Windows, macOS, or any Windows path.
- The real pre-commit framework and every real wrapping tool. All tools here are stand-in scripts.
- The VS Code commands themselves, and two real windows for N1. Their code was read; the guard they call was run, and the live token was simulated by a server that allows.
- The full `npm test`, Playwright, the VSIX build, and `npm run compile`'s copy step (tsc alone was run).
- Two installs at the same moment, and a crash between the two renames (both disclosed).
- Nothing on GitHub was read. The two-stage flip in `/qor-remediate` was not run; the caller reserved all records.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
The pattern check was not run, because on detection it writes to the Process Shadow Genome. Seen by hand: for the third time an answer to one finding changed a neighbouring state (N1). This time the effect is narrow. The states table did its job for the states it holds.

### Disposition

PASS L2 for iteration 4 at `6f21aa4f`. Next phase: `/qor-implement` record, then the conditions above. No source file in the clone was changed.
