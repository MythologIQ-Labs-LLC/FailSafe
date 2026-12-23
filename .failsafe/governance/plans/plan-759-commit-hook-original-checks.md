# Plan: the FailSafe commit hook never switches off the repository's own pre-commit hook (PR #759)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 4
**Risk Grade**: L2
**Baseline**: protected `main@ad117c35ef9b43b6291ffdee85f29adac5688a38` (#757)
**Branch**: `fix/commit-hook-original-checks` (PR #759)
**Candidate**: `6f21aa4f` (commits `9e51b067`, `f476364e`, `08608c67`, `d3692e31`, `f12e3f94`, `3d9e8deb`, `7a0fd513`, `6f21aa4f`)

**RETROSPECTIVE**: the change and its tests were written and pushed before this plan and before any `/qor-audit`. That breaks the AGENTS.md rule "Never implement without a PASS verdict from /qor-audit". An automated review of PR #759 raised it. The owner then chose "Audit each first" (2026-12-22), so the PR waits for this cycle. Precedent: Entry #597 (`plan-430-qorlogic-stale-install-upgrade.md`), a plan written after the change and audited before the merge.

**boundaries**:
- limitations: tests ran on Linux only (dash as `sh`, Node 22.24.0), so the script is not proven under Git for Windows; the pre-commit framework is represented by a stand-in script, not the real package; two VS Code windows that install or uninstall at the same moment can still race, because the re-read before the rename narrows that window but does not close it; the original hook sees its own name as `pre-commit.failsafe-original`, as it did before, so a tool that looks for the hook it wrapped under its own file name (`"$0.old"`) no longer finds it once FailSafe is installed on top; tools that wrap hooks are represented by stand-in scripts; a hook that clears its environment before it calls FailSafe's script again, with `env -i` for example, makes the commit call itself without end once FailSafe is installed on top of it (LD3; the extension README says how to get out of it); a process that a hook leaves running keeps the level, so a commit it makes later in the same checkout skips FailSafe's check and the repository's hook; a wrapping hook that moves to another checkout of the same repository before it calls FailSafe's script runs twice, and so does a saved hook that another one calls by name when it wraps FailSafe; if a tool is upgraded between two installs of FailSafe, its old and its new hook both run, because their bytes differ; without the `cmp` command a copy can run more than once; a hook that changes to a folder outside the repository before it calls FailSafe's script gets no original hook; a folder in the place of a hook file makes install and removal fail with an error and loses nothing; the repair does not look into subfolders of the hooks folder; if a repository replaced FailSafe's hook without calling it, the older saved hook stays on disk unused, and it runs again if that replacement is later deleted by hand and FailSafe installed once more; a script counts as FailSafe's hook when it holds FailSafe's marker and asks its commit check, so a repository hook that holds FailSafe's whole script counts as an edited FailSafe hook; an edited hook of an earlier release that another tool keeps under its own name is not repaired; a FailSafe hook that somebody edited stops running when FailSafe is installed again, and is kept as `pre-commit.failsafe-edited` (in v6.0.13 it kept running in one case: no original hook, and FailSafe allowing the commit); a crash between the two renames of an install leaves the original under its saved name until the next install; pre-commit hooks in `core.hooksPath` (Husky, for example) are outside `.git/hooks`, so FailSafe's check does not run there, as before
- non_goals: making FailSafe's own check fail closed when FailSafe is unreachable (documented as fail-open by design, extension README section 13); keeping the hook token across VS Code restarts; supporting `core.hooksPath`; protecting against `git commit --no-verify`; changing the commit-check route
- exclusions: any new dependency; any change under `.github/`; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 The defect.** The released script ends with `exit 0` before the line that runs the original hook, whenever the token file is missing or `curl` fails. The route answers 401 to a stale token and `curl -sf` turns that into a failure, and the token lives only in the memory of the session that installed it. So the original hook stops running after the first VS Code restart, not only while VS Code is closed. Evidence:
  - `git show ad117c35:FailSafe/extension/src/governance/CommitGuard.ts | grep -n 'exit 0' -> 146:      "  exit 0",`
  - `git show ad117c35:FailSafe/extension/src/governance/CommitGuard.ts | grep -n 'private token' -> 13:  private token: string | null = null;`
  - `git show ad117c35:FailSafe/extension/src/roadmap/routes/CommitCheckRoute.ts | grep -n 'status(401)' -> 31:        res.status(401).json({ allow: false, reason: "invalid token" });`
- **LD2 One exit.** The new script (`commitHookScript.ts`, `renderCommitHook`) either exits 1 because FailSafe blocks, or ends in `run_original_hook`. That function runs the newest saved hook, passes on its exit code, and skips one that is not executable, as git does. Its variables are prefixed, so it changes none the operator exported.
- **LD3 It runs what ran before, once, and goes down one level at a time.** Saved hooks are kept as `pre-commit.failsafe-original`, then `.1`, `.2`, newest last, and are never renamed while kept, because another tool may call one by name. When a saved hook calls FailSafe again within the same commit, the script skips its own check, which already allowed the commit, and runs the next older saved hook. The level is passed in `FAILSAFE_HOOK_LEVEL` with the absolute git folder of the checkout, so it does not affect a commit in another repository or in a linked worktree. The level only goes down, so the chain ends as long as the hooks pass their environment on. A saved hook is passed over when it has run already: its bytes equal those of the hook git is running or of a newer saved hook, or it is the pre-commit framework's and the framework is already running. Not chosen: a marker file in the git folder that would also end the chain when a hook clears its environment. An interrupted commit would leave it behind, and the next commit could then skip the repository's own hook without a message, which is the fault this change removes.
- **LD4 Repair.** `startCommitGuard` calls `repairInstalledHook`. It looks at every file directly in the hooks folder, because a tool that wraps FailSafe's hook keeps it under another name, and replaces a script only when its SHA-256, with the port and the optional chain lines taken out, equals that of the script v4.3.0 through v6.0.13 wrote. It keeps the port and the token, leaves a hook that is not executable alone, re-reads the file just before the rename, and reports a failure to the log instead of throwing.
- **LD5 No lost hooks.** Install and remove never overwrite or delete a hook FailSafe did not write. Install saves the hook in place as the newest. Remove puts the newest back and leaves older ones where they are. `isFailSafeHook` alone decides what counts as FailSafe's hook, for install, remove and `isInstalled`: a script that holds FailSafe's marker and asks its commit check, wherever it was edited. An edited one moves to `pre-commit.failsafe-edited`, then `.1` and so on, on install and on remove, also when an earlier release had saved it as the original. FailSafe's own unedited script is never kept as a saved hook. After Remove, FailSafe's script is not at `.git/hooks/pre-commit`. The new script is written beside the hook first, so a failed write moves nothing, and a failed rename puts the hook back.
- **LD6 Detection removed.** `detectExistingHooks` and its `core.hooksPath` and `.pre-commit-config.yaml` checks only decided whether to look at the hook in place. Install now always looks, so they are gone. FailSafe did not install into `core.hooksPath` before and does not now.
- **LD7 Section 4.** `CommitGuard.ts` 170 lines, `commitHookScript.ts` 139, `savedHooks.ts` 67, no new function over 40 lines, nesting at most 3 (the limit). `bootstrapGovernance` was over 40 lines before; the file grows by two lines. The new test files are 165, 116, 154 and 104 lines with a shared fixture of 142. Some `describe` callbacks exceed 40 lines, as they do elsewhere in the test tree.

## Phase 1: the hook script and its guard

### Affected Files

- `FailSafe/extension/src/governance/commitHookScript.ts` - NEW: the script, and recognition of released and generated scripts
- `FailSafe/extension/src/governance/savedHooks.ts` - NEW: where replaced hooks are kept, per LD3 and LD5
- `FailSafe/extension/src/governance/CommitGuard.ts` - install, repair and uninstall per LD4 to LD6; `startCommitGuard`
- `FailSafe/extension/src/extension/bootstrapGovernance.ts` - builds the guard through `startCommitGuard`
- `FailSafe/extension/src/roadmap/routes/CommitCheckRoute.ts` - a comment names the file that now holds the script

### Changes

LD2 through LD6.

### Unit Tests

Every test runs in a new real git repository whose path holds a space and a `$`. Those about what a commit does make a real commit and assert its exit code and which hooks ran; the others assert the files in the hooks folder.

- `FailSafe/extension/src/test/governance/CommitGuard.originalHook.test.ts` - with VS Code closed, the token missing or a 401, a failing original hook stops the commit; when FailSafe allows, it runs once and the commit succeeds; when FailSafe blocks, the commit fails with the reason and the original does not run; a linked worktree and a moved repository still run it; a non-executable original is skipped; an exported `TOKEN` reaches the original hook unchanged; a commit the original hook makes in another repository or in a linked worktree still runs the hook there
- `FailSafe/extension/src/test/governance/CommitGuard.hookRepair.test.ts` - the released script lets a commit through without running the original, and after the repair the same commit is stopped, also when another tool keeps the script under its own name; the port is kept; a hook somebody changes during the repair is not replaced; an edited, foreign, missing or switched-off hook is left alone; starting the guard repairs, and reports a repair that cannot be written; reinstall and uninstall keep or restore the right hook; a failed write leaves the original hook in place, and a failed rename puts it back
- `FailSafe/extension/src/test/governance/CommitGuard.wrappedHook.test.ts` - with the pre-commit framework or another tool installed over FailSafe's hook, and FailSafe installed again: the repository's own failing hook still stops the commit, with FailSafe unreachable and with it allowing; each hook runs once, checked with a commit after every single install over three rounds of FailSafe and a tool, also for a tool that refuses to run inside itself, and for the framework and a tool together; a commit with no hook of the repository's own returns; a hook that calls a saved hook by name finds it; removal restores the tool's hook and the original still runs; an edited FailSafe hook is kept on install and on removal, and a repository hook that only mentions FailSafe keeps running. A commit that never returns fails the test after 10 seconds
- `FailSafe/extension/src/test/governance/CommitGuard.states.test.ts` - every state FailSafe's hook can be found in (this version's or a released script; unedited, or edited under the first line, in the first line, in the middle or at the end; at `pre-commit` or wrapped by another tool; with and without a hook of the repository's own) against every action (start, install, remove, install then remove, remove twice then install), with FailSafe allowing and closed. Each time: the repository's failing hook runs once and stops the commit, FailSafe's hook is in place after install and gone after remove, and an edited hook is kept. Left out: an edited released script that nothing replaces, and one that another tool wrapped, because FailSafe does not touch them

## Phase 2: documents

### Affected Files

- `CHANGELOG.md` - two entries under Unreleased
- `FailSafe/extension/CHANGELOG.md` - the same two entries
- `FailSafe/extension/README.md` - section 13 says the repository's own hook still runs, and how to get out of a commit that never returns
- `docs/wiki/Architecture-Overview.md` - editor saves are reported, not blocked (#505, found in the review of #757)
- `docs/wiki/Contributing-Guide.md` - says the size limits are checked in review and by `/qor-audit`, not on save
- `docs/FEATURE_INDEX.md` - FX284 and FX285 gain the four new test paths, and FX284 no longer says `core.hooksPath` is read

### Changes

Text only.

### Unit Tests

- `FailSafe/extension/src/test/docs/integration-contracts.test.cjs` - existing suite; the citations of `bootstrapGovernance.ts` lines still resolve

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX284 | MODIFIED | `FailSafe/extension/src/test/governance/CommitGuard.hookRepair.test.ts` | after the repair, a commit that a failing original hook should stop is stopped |
| FX285 | MODIFIED | `FailSafe/extension/src/test/governance/CommitGuard.originalHook.test.ts` | with nothing listening on the port, FailSafe lets the commit past its own check and the original hook still decides |
| FX285 | MODIFIED | `FailSafe/extension/src/test/governance/CommitGuard.wrappedHook.test.ts` | after FailSafe is installed again over a tool that wraps its hook, a failing original hook still stops the commit |
| FX284 | MODIFIED | `FailSafe/extension/src/test/governance/CommitGuard.states.test.ts` | after Remove, FailSafe's hook is gone and the repository's own hook stops the commit, wherever FailSafe's hook was edited |

## Definition of Done

### Deliverable: commit hook

- **D1**: a commit that FailSafe does not block runs every pre-commit hook that ran before FailSafe was installed or installed again, once each, except a FailSafe hook that somebody edited, and any of them can stop it. This holds for new installs and for unedited, executable hooks from v4.3.0 to v6.0.13 directly in the hooks folder, within the limitations above.
- **D2**: `renderCommitHook`, `isOutdatedCommitHook`, `isGeneratedCommitHook` in `commitHookScript.ts`; `SavedHooks` in `savedHooks.ts`; `CommitGuard.repairInstalledHook` and `startCommitGuard` in `CommitGuard.ts`.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries on this branch before the merge. The session seal is a separate step and must exist before any release.
- **D4**: `CommitGuard.hookRepair.test.ts` "the released script skipped the original hook; the repaired one runs it, on the same port" fails to stop the commit with the released script and stops it with the repaired one. The wrapped-hook tests fail on `f12e3f94`, the version iteration 1 described, and the tests for repeated installs fail on `3d9e8deb`, the version iteration 2 described; five of the states tests fail on `7a0fd513`, the version iteration 3 described. `.failsafe/governance/evidence/issue-759/stress.js` runs random sequences of installs by FailSafe, two tools that refuse to run inside themselves and the framework stand-in, with a real commit after each: 450 commits on this candidate with seeds 5 and 77 (25 repositories each) and 900 on `7a0fd513`, none blocked, none left a hook out, none ran one twice. The hosted Full Test Suite is green on the final head before the merge.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - ESLint
- `cd FailSafe/extension && npx mocha --ui bdd out/test/governance/CommitGuard.test.js out/test/governance/CommitGuard.originalHook.test.js out/test/governance/CommitGuard.hookRepair.test.js out/test/governance/CommitGuard.wrappedHook.test.js out/test/governance/CommitGuard.states.test.js` - focused run; none of the five loads the `vscode` module
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
- `npm --prefix FailSafe/extension run test:runner-coverage` - every test file is claimed by a runner
- `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension src/governance/CommitGuard.ts src/governance/commitHookScript.ts src/governance/savedHooks.ts src/extension/bootstrapGovernance.ts` - Section 4 measurement

## Iteration history

- **Iteration 1** (sha256 3aedac3ad40cb57d7e5e6d65e3b770bacfc4ae129b0de668b7bdb4d428b27ccb, copy at `.failsafe/governance/evidence/issue-759/PLAN-iter1.md`): VETO, report `.failsafe/governance/evidence/issue-759/AUDIT-PLAN-iter1.md`.
- **Iteration 2** answers it:
  - F1 (the original switched off by installing again) and F2 (endless recursion): LD3, code and wrapped-hook tests.
  - F1, related gap (a released script under another name is never repaired): LD4.
  - F3 (removal deletes an edited FailSafe hook): LD5, code and tests.
  - F4 (no test for F1 or F2): `CommitGuard.wrappedHook.test.ts`.
  - F5 (untrue wiki sentence): Phase 2.
  - N1 and N2 (two wrong counts): LD7. N3 (untested re-read): `CommitGuard.hookRepair.test.ts`. N4 (failed rename) and N6 (dangling link): LD5 and code. N5 (`TOKEN`): LD2. N7 (stale comment): Phase 1.
- **Iteration 2** (sha256 e9c3ef524a13349c3bd592ac2b485f9771cdab7fa9c3f90f3e55370eaf98e831, copy at `.failsafe/governance/evidence/issue-759/PLAN-iter2.md`): VETO, report `.failsafe/governance/evidence/issue-759/AUDIT-PLAN-iter2.md`.
- **Iteration 3** answers it:
  - B1 (repeated installs run a tool's hook several times, and can block every commit): LD3, code and tests that commit after every install.
  - B2 (the chain does not end when a hook clears its environment): the claim is withdrawn, the case is a stated limitation, and LD3 says why the alternative is worse.
  - N1: changelog. N2 (a hook that mentions FailSafe): LD5, code and test. N3, N4 and N7: limitations. N5 (odd names): only `.1` to `.999` are read. N6 (linked worktree): LD3, code and test. N8: a comment on `isGeneratedCommitHook`.
- **Iteration 3** (sha256 54b897db0295a101e946de1932bceacd8cf088d187ce63a64738872261377829, copy at `.failsafe/governance/evidence/issue-759/PLAN-iter3.md`): VETO, report `.failsafe/governance/evidence/issue-759/AUDIT-PLAN-iter3.md`.
- **Iteration 4** answers it, after `/qor-remediate` (`.failsafe/governance/evidence/issue-759/REMEDIATE-759.md`):
  - C1 (a FailSafe hook edited at its top is taken for the repository's own): LD5, one shared rule, and the states test.
  - N1 to N4: limitations; the script comment names the checkout. N6: extension README section 13.
