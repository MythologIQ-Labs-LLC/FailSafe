# Plan: the FailSafe commit hook never switches off the repository's own pre-commit hook (PR #759)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@ad117c35ef9b43b6291ffdee85f29adac5688a38` (#757)
**Branch**: `fix/commit-hook-original-checks` (PR #759)
**Candidate**: `f12e3f94` (commits `9e51b067`, `f476364e`, `08608c67`, `d3692e31`, `f12e3f94`)

**RETROSPECTIVE**: the change and its tests were written and pushed before this plan and before any `/qor-audit`. That breaks the AGENTS.md rule "Never implement without a PASS verdict from /qor-audit". An automated review of PR #759 raised it. The owner then chose "Audit each first" (2026-12-22), so the PR waits for this cycle. Precedent: Entry #597 (`plan-430-qorlogic-stale-install-upgrade.md`), a plan written after the change and audited before the merge.

**boundaries**:
- limitations: tests ran on Linux only (dash as `sh`, Node 22.24.0), so the script is not proven under Git for Windows; the pre-commit framework is represented by a stand-in script, not the real package; two VS Code windows that install or uninstall at the same moment can still race, because the re-read before the rename narrows that window but does not close it; the original hook sees its own name as `pre-commit.failsafe-original`, as it did before; pre-commit hooks in `core.hooksPath` (Husky, for example) are outside `.git/hooks`, so FailSafe's check does not run there, as before
- non_goals: making FailSafe's own check fail closed when FailSafe is unreachable (documented as fail-open by design, extension README section 13); keeping the hook token across VS Code restarts; supporting `core.hooksPath`; protecting against `git commit --no-verify`; changing the commit-check route
- exclusions: any new dependency; any change under `.github/`; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 The defect.** The released script ends with `exit 0` before the line that runs the original hook, whenever the token file is missing or `curl` fails. The route answers 401 to a stale token and `curl -sf` turns that into a failure, and the token lives only in the memory of the session that installed it. So the original hook stops running after the first VS Code restart, not only while VS Code is closed. Evidence:
  - `git show ad117c35:FailSafe/extension/src/governance/CommitGuard.ts | grep -n 'exit 0' -> 146:      "  exit 0",`
  - `git show ad117c35:FailSafe/extension/src/governance/CommitGuard.ts | grep -n 'private token' -> 13:  private token: string | null = null;`
  - `git show ad117c35:FailSafe/extension/src/roadmap/routes/CommitCheckRoute.ts | grep -n 'status(401)' -> 31:        res.status(401).json({ allow: false, reason: "invalid token" });`
- **LD2 One exit.** The new script (`commitHookScript.ts`, `renderCommitHook`) either exits 1 because FailSafe blocks, or ends in `run_original_hook`. That function skips an original hook that is not executable, as git does, and passes on its exit code.
- **LD3 No loop.** `run_original_hook` ends without running the original hook in two cases: the saved original is a copy of this script, or the pre-commit framework is already running and called FailSafe as its legacy hook.
- **LD4 Repair.** `startCommitGuard` calls `repairInstalledHook`. It replaces a script only when its SHA-256, with the port and the optional chain lines taken out, equals that of the script v4.3.0 through v6.0.13 wrote. It keeps the port and the token, leaves a hook that is not executable alone, re-reads the file just before the rename, and reports a failure to the log instead of throwing.
- **LD5 No lost hooks.** Install and remove never overwrite a hook FailSafe did not write. A hook that replaced FailSafe's becomes the original, and the older one moves to `pre-commit.failsafe-original.N`. A FailSafe hook that somebody edited moves to `pre-commit.failsafe-edited.N`. FailSafe's own script is never saved as the original. The new script is written beside the hook first, so a failed write moves nothing.
- **LD6 Section 4.** `CommitGuard.ts` 234 lines, `commitHookScript.ts` 95, no new function over 40 lines, nesting at most 2. `bootstrapGovernance` was over 40 lines before; the file grows by one line. Test files are 134 and 127 lines with a shared fixture of 116. Some `describe` callbacks exceed 40 lines, as 97 existing test files exceed 250.

## Phase 1: the hook script and its guard

### Affected Files

- `FailSafe/extension/src/governance/commitHookScript.ts` - NEW: the script, and recognition of released and generated scripts
- `FailSafe/extension/src/governance/CommitGuard.ts` - install, repair and uninstall per LD4 and LD5; `startCommitGuard`
- `FailSafe/extension/src/extension/bootstrapGovernance.ts` - builds the guard through `startCommitGuard`

### Changes

LD2 through LD5.

### Unit Tests

All tests commit with real git in a new repository whose path holds a space and a `$`. Each asserts the commit's exit code and which hooks ran.

- `FailSafe/extension/src/test/governance/CommitGuard.originalHook.test.ts` - with VS Code closed, the token missing or a 401, a failing original hook stops the commit; when FailSafe allows, it runs once and the commit succeeds; when FailSafe blocks, the commit fails with the reason and the original does not run; a linked worktree and a moved repository still run it; a non-executable original is skipped; an edited FailSafe hook, a copy of the script as the original, and a reinstalled pre-commit framework do not loop or fail
- `FailSafe/extension/src/test/governance/CommitGuard.hookRepair.test.ts` - the released script lets a commit through without running the original, and after the repair the same commit is stopped; the port is kept; an edited, foreign, missing or switched-off hook is left alone; starting the guard repairs, and reports a repair that cannot be written; reinstall and uninstall keep or restore the right hook; a failed write leaves the original hook in place

## Phase 2: documents

### Affected Files

- `CHANGELOG.md` - two entries under Unreleased
- `FailSafe/extension/CHANGELOG.md` - the same two entries
- `FailSafe/extension/README.md` - section 13 says the repository's own hook still runs
- `docs/wiki/Architecture-Overview.md` - editor saves are reported, not blocked (#505, found in the review of #757)
- `docs/wiki/Contributing-Guide.md` - the same correction for the size limits
- `docs/FEATURE_INDEX.md` - FX284 and FX285 gain the two new test paths

### Changes

Text only.

### Unit Tests

- `FailSafe/extension/src/test/docs/integration-contracts.test.cjs` - existing suite; the citations of `bootstrapGovernance.ts` lines still resolve

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX284 | MODIFIED | `FailSafe/extension/src/test/governance/CommitGuard.hookRepair.test.ts` | after the repair, a commit that a failing original hook should stop is stopped |
| FX285 | MODIFIED | `FailSafe/extension/src/test/governance/CommitGuard.originalHook.test.ts` | with nothing listening on the port, FailSafe lets the commit past its own check and the original hook still decides |

## Definition of Done

### Deliverable: commit hook

- **D1**: a commit that FailSafe does not block is decided by the repository's own pre-commit hook, for new installs and for unedited hooks from v4.3.0 to v6.0.13.
- **D2**: `renderCommitHook`, `isOutdatedCommitHook`, `isGeneratedCommitHook` in `commitHookScript.ts`; `CommitGuard.repairInstalledHook` and `startCommitGuard` in `CommitGuard.ts`.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries on this branch before the merge. The session seal is a separate step and must exist before any release.
- **D4**: `CommitGuard.hookRepair.test.ts` "the released script skipped the original hook; the repaired one runs it, on the same port" fails to stop the commit with the released script and stops it with the repaired one. The hosted Full Test Suite is green on the final head before the merge.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - ESLint
- `cd FailSafe/extension && npx mocha --ui bdd out/test/governance/CommitGuard.test.js out/test/governance/CommitGuard.originalHook.test.js out/test/governance/CommitGuard.hookRepair.test.js` - focused run; none of the three loads the `vscode` module
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
- `npm --prefix FailSafe/extension run test:runner-coverage` - every test file is claimed by a runner
- `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension src/governance/CommitGuard.ts src/governance/commitHookScript.ts src/extension/bootstrapGovernance.ts` - Section 4 measurement
