# Plan: run the risk lock and skill backup tests on Windows

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `main@884237ab` (PR #766)
**Branch**: `fix/windows-lock-and-backup-tests`

This plan is written before the change. No workflow line is changed until it has a PASS.

**boundaries**:
- limitations: the hosted runner is one Windows version, run as an administrator who may create links, not every user's machine; no real VS Code and no installed VSIX is run; rows that need an 8.3 short name, a volume name or a free drive letter skip themselves when the runner has none; the job grows by an estimated 1 to 4 minutes inside its 30 minute limit; the Windows job is not a required check, so a failure shows on the pull request but does not block a merge by itself
- non_goals: running the whole test suite on Windows; making the check required; `RiskStore.test.ts`, of which PR #765 reports one row (T19 b) failing on Windows on main too, and `lockQueue.test.ts`, which tests waiting order and not lost updates
- exclusions: any new dependency or action; any change to permissions, triggers, secrets or another workflow; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 Why.** PR #764 changed who may write the risk register after a crash (#528, B224). The fault was found on Windows, and B224 stays open until its tests have run there. PR #766 changed which skill files are backed up before an install (B417). Both protect the user's data, and their tests ran on Linux only. In the four skill files 75 rows are for Windows alone and are skipped on Linux. The owner asked for this step (`batch-20261223-3/OWNER-AUTHORIZATION.md`).
- **LD2 Where.** Two steps at the end of the existing job in `.github/workflows/cross-platform-compile.yml`, with `if: runner.os == 'Windows'`, after the step of PR #763. The job already installs and compiles there. Linux runs the same tests in the required suite.
- **LD3 Lock tests.** One mocha call with `--file` for each file, as in the step of PR #763: a missing file ends with exit code 1.
- **LD4 Skill tests.** These files use `node:test`. `node --test` with several names leaves out a missing one and still ends with 0 (tried on Node 22). So each file has its own `node --test` call, where a missing file ends with 1, and the calls are joined with `&&`, which PowerShell 7, the default shell of these runners, stops at the first failure. One command, so its exit code is the step's.
- **LD5 Not hidden.** No `continue-on-error`, no retry and no longer timeout. A failure on Windows is a finding: it is fixed in this change when it lies in the two fixes, and otherwise reported in the backlog. No row is switched off to get the step green.
- **LD6 B224.** It is ticked only after the hosted Windows run shows `lockOwner` and `staleRecovery` passing, with the run named. That happens in the next change to the repository, so that this one does not need a second round of hosted checks for one backlog line. #528 itself stays open for its batching item.

## Phase 1: the steps

### Affected Files

- `.github/workflows/cross-platform-compile.yml` - two steps added
- `docs/BACKLOG.md` - only if the run finds a fault that is not fixed at once

### Changes

```yaml
      # The lock tests of the risk register (#528) use real processes, some of them killed.
      - name: Risk register lock tests on Windows
        if: runner.os == 'Windows'
        run: >-
          npx mocha --ui tdd --exit
          --file out/test/shared/fileLock/lockOwner.test.js
          --file out/test/shared/fileLock/staleRecovery.test.js
          --file out/test/shared/risk-store/RiskStore.multiprocess.test.js
      # The skill backup tests have rows for junctions, short names and drive letters that only
      # run on Windows. One call per file: node --test leaves out a missing file without an error.
      - name: Skill backup tests on Windows
        if: runner.os == 'Windows'
        run: >-
          node --test src/test/qorlogic/skillBackupUnlisted.test.cjs &&
          node --test src/test/qorlogic/skillBackupRestore.test.cjs &&
          node --test src/test/qorlogic/containmentMatrix.read.test.cjs &&
          node --test src/test/qorlogic/containmentMatrix.write.test.cjs
```

### Unit Tests

- The steps are the test. On Linux the first command passes 25 tests; the second passes 114 and skips 75. The acceptance is the hosted Windows run on the pull request. Expected there: the first command 24 passing and 1 pending (`B224-7`, which skips itself on Windows); the second no failure, and every row for Windows either passes or names why the runner cannot build it.

## Feature Inventory Touches

None: no product code and no feature row changes.

## Definition of Done

### Deliverable: the steps

- **D1**: every pull request to main shows whether the risk lock and skill backup tests pass on Windows.
- **D2**: two steps in one workflow; no interface changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the hosted Windows job runs both steps and passes with the counts above, its log is read row by row for skips, and the required checks are green on the final head.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit --file out/test/shared/fileLock/lockOwner.test.js --file out/test/shared/fileLock/staleRecovery.test.js --file out/test/shared/risk-store/RiskStore.multiprocess.test.js` - the first step's command
- `cd FailSafe/extension && node --test src/test/qorlogic/skillBackupUnlisted.test.cjs && node --test src/test/qorlogic/skillBackupRestore.test.cjs && node --test src/test/qorlogic/containmentMatrix.read.test.cjs && node --test src/test/qorlogic/containmentMatrix.write.test.cjs` - the second step's command
