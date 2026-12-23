# Plan: run the risk lock and skill backup tests on Windows

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 4
**Risk Grade**: L2
**Baseline**: `main@884237ab` (PR #766)
**Branch**: `fix/windows-lock-and-backup-tests`

This plan is written before the change. No workflow line is changed until it has a PASS. Iteration 2 passed and was implemented (942801ae); iterations 3 and 4 add what its hosted run showed, and that part waits for its own PASS.

**boundaries**:
- limitations: the hosted runner is one Windows version, run as an administrator who may create links, not every user's machine; no real VS Code and no installed VSIX is run; rows that need an 8.3 short name, a volume name or a free drive letter skip themselves when the runner has none; the `(o)` rows need a case-sensitive folder and fail instead when `fsutil` refuses one, which is not expected on the runner because its image has WSL; the job grows by an estimated 1 to 4 minutes inside its 30 minute limit; the Windows job is not a required check, so a failure shows on the pull request but does not block a merge by itself
- non_goals: running the whole test suite on Windows; making the check required; `RiskStore.test.ts`, of which PR #765 reports one row (T19 b) failing on Windows on main too, and `lockQueue.test.ts`, which tests waiting order and not lost updates
- exclusions: any new dependency or action; any change to permissions, triggers, secrets or another workflow; version bump, tag or publication

## Open Questions

None.

## Changes since iteration 3

Only texts: LD8 described wrongly how `rmSync` passes over the link (V1). The change to the fixtures is the same.

## Changes since iteration 2

The first hosted Windows run (Actions run 51267057034, commit d7330062, Windows Server runner, Node 22) gave:

| Step | Result |
|---|---|
| Risk register lock tests | 24 passing, 1 pending: as expected |
| `skillBackupUnlisted`, `skillBackupRestore` | 19 and 28 pass, 0 skipped |
| `containmentMatrix.read`, `.write` | all 54 and 88 rows pass, 0 skipped, but both steps fail: the `after` hook that deletes the temp folder ends with `ENOTEMPTY` |

So no row found a fault in the product. LD8 and the change to `cleanup` are new, LD7 ticks B224 in this change, and the tables of files and tests say so.

## Changes since iteration 1

- **V1:** both `containmentMatrix` files stop the whole test process on Windows under Node 22, the version this job installs. LD6 and the fixture change are new.
- **V2:** LD1, LD5, Affected Files and the expected result say so now, and no longer say that all these tests ran on Linux only.
- **N1:** one step for each skill file, and no step is skipped because an earlier one failed, so one hosted run shows every result. **N2** is named under limitations. **N3** is settled with the records. **N4:** `scripts/bundle.cjs` and `probe-runtime.cjs` use the same copy call; they run only in development and are left (backlog, with the next change).

## Locked Decisions

- **LD1 Why.** PR #764 changed who may write the risk register after a crash (#528, B224). The fault was found on Windows, and B224 stays open until its tests have run there. PR #766 changed which skill files are backed up before an install (B417). Both protect the user's data. `lockOwner`, `staleRecovery` and `skillBackupUnlisted` are new and ran on Linux only. The older skill files ran on the owner's Windows machine before PR #766, and not since. In them 75 rows are for Windows alone and are skipped on Linux. The owner asked for this step (`evidence/ci-windows-tests-2/OWNER-AUTHORIZATION.md`, written with the records).
- **LD2 Where.** Five steps at the end of the existing job in `.github/workflows/cross-platform-compile.yml`, with `if: ${{ !cancelled() && runner.os == 'Windows' }}`, after the step of PR #763. So a failure in one step does not hide the result of the next one; the job still fails. The job already installs and compiles there. Linux runs the same tests in the required suite.
- **LD3 Lock tests.** One mocha call with `--file` for each file, as in the step of PR #763: a missing file ends with exit code 1.
- **LD4 Skill tests.** These files use `node:test`. `node --test` with several names leaves out a missing one and still ends with 0 (tried on Node 22). So each file has its own step with one `node --test` call, where a missing file ends with 1.
- **LD5 Not hidden.** No `continue-on-error`, no retry and no longer timeout. A failure on Windows is a finding: it is fixed in this change when it lies in the two fixes, and otherwise reported in the backlog. No row is switched off to get the step green.
- **LD6 The crash under Node 22.** `issue-592/IMPLEMENTATION-merge-63bbd5cf.md` recorded it on Windows: `containmentMatrix.read` and `.write` end with 0xC0000409 on Node 22.24.0, every time, and pass on Node 24.19.0. By reading Node's source, `fs.cpSync` there takes UTF-8 names for names in the ANSI code page, so a folder such as `des` with an A-ring is not found and the process aborts. Only the test fixtures copy such folders; no product code does. The five `cpSync` calls of these three files go through a small `copyDir` in the fixtures, made of `mkdirSync`, `readdirSync` and `copyFileSync`. No row, assertion or skip condition changes. The job stays on Node 22, the version in `.nvmrc`.
- **LD7 B224.** It is ticked only after the hosted Windows run shows `lockOwner` and `staleRecovery` passing, with the run named. The first hosted run showed that, and because LD8 needs a second push anyway, the backlog line changes in it. #528 itself stays open for its batching item.
- **LD8 The leftover temp folder.** The folder that could not be deleted is the workspace of the first `(o)` row in folder order (`c30` in the read file; the write file fails the same way). There `.claude` is a junction written with a volume name, and its target is the sibling `.CLAUDE`, which sorts and is deleted first. Node cannot read such a junction as a link, so its `lstat` follows it: a plain folder while the target exists, "not found" once it is gone. `rmSync` takes "not found" as already deleted and never tries to delete the link; its parent is then not empty. Rows whose target lives longer than the link are deleted without trouble in the same run. The cause is read from the source of Node 22.24.0 and libuv and from this pattern (audit of iteration 3), not traced on Windows. Fix: the fixtures remember every volume-named junction they make, and `cleanup` removes these with `rmdirSync` while their targets exist, before the same `rmSync` as today. That `rmSync` stays strict: a folder that cannot be deleted still fails the step.

## Phase 1: the steps

### Affected Files

- `.github/workflows/cross-platform-compile.yml` - five steps added
- `FailSafe/extension/src/test/qorlogic/containmentFixtures.cjs` - `copyDir`, used at two places; iteration 3: `volumeLink`, used at the three places that make such a junction, and one line with a comment in `cleanup`
- `FailSafe/extension/src/test/qorlogic/containmentMatrix.read.test.cjs` - one call
- `FailSafe/extension/src/test/qorlogic/containmentMatrix.write.test.cjs` - two calls
- `docs/BACKLOG.md` - B224 ticked, with the run named

### Changes

```yaml
      # The lock tests of the risk register (#528) use real processes, some of them killed.
      # These five steps run even when an earlier one failed, so one run shows every result.
      - name: Risk register lock tests on Windows
        if: ${{ !cancelled() && runner.os == 'Windows' }}
        run: >-
          npx mocha --ui tdd --exit
          --file out/test/shared/fileLock/lockOwner.test.js
          --file out/test/shared/fileLock/staleRecovery.test.js
          --file out/test/shared/risk-store/RiskStore.multiprocess.test.js
      # The skill backup tests have rows for junctions, short names and drive letters that only run
      # on Windows. One step per file: node --test leaves out a missing one of several without an error.
      - name: Skill backup tests on Windows (files without a receipt)
        if: ${{ !cancelled() && runner.os == 'Windows' }}
        run: node --test src/test/qorlogic/skillBackupUnlisted.test.cjs
      - name: Skill backup tests on Windows (restore)
        if: ${{ !cancelled() && runner.os == 'Windows' }}
        run: node --test src/test/qorlogic/skillBackupRestore.test.cjs
      - name: Skill backup tests on Windows (links, reading)
        if: ${{ !cancelled() && runner.os == 'Windows' }}
        run: node --test src/test/qorlogic/containmentMatrix.read.test.cjs
      - name: Skill backup tests on Windows (links, writing)
        if: ${{ !cancelled() && runner.os == 'Windows' }}
        run: node --test src/test/qorlogic/containmentMatrix.write.test.cjs
```

### Unit Tests

- The steps are the test. On Linux the first command passes 25 tests; the four others pass 19, 28, 23 and 44 and skip 0, 0, 31 and 44, before and after the fixture change. The acceptance is the hosted Windows run on the pull request. Expected there: the first command 24 passing and 1 pending (`B224-7`, which skips itself on Windows); the others 19, 28, 54 and 88 tests with no failure, where a skipped row must name what the runner lacks, and the `(j)`, `(j spelled)` and `(o)` rows run.

- Iteration 3: the acceptance is the second hosted run, with the same counts and no failed step. On Linux nothing changes, because no volume-named junction is made there.

## Feature Inventory Touches

None: no product code and no feature row changes.

## Definition of Done

### Deliverable: the steps

- **D1**: every pull request to main shows whether the risk lock and skill backup tests pass on Windows.
- **D2**: five steps in one workflow and one helper in the test fixtures; no interface changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the hosted Windows job runs all five steps and passes with the counts above, its log is read row by row for skips, and the required checks are green on the final head.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit --file out/test/shared/fileLock/lockOwner.test.js --file out/test/shared/fileLock/staleRecovery.test.js --file out/test/shared/risk-store/RiskStore.multiprocess.test.js` - the first step's command
- `cd FailSafe/extension && node --test src/test/qorlogic/skillBackupUnlisted.test.cjs` - step 2
- `cd FailSafe/extension && node --test src/test/qorlogic/skillBackupRestore.test.cjs` - step 3
- `cd FailSafe/extension && node --test src/test/qorlogic/containmentMatrix.read.test.cjs` - step 4
- `cd FailSafe/extension && node --test src/test/qorlogic/containmentMatrix.write.test.cjs` - step 5
