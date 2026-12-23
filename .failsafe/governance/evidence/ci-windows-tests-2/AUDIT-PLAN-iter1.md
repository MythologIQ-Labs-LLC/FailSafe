# AUDIT: windows-tests-2, iteration 1

**Tribunal Date (UTC)**: 2026-12-23T06:24Z
**Target**: .failsafe/governance/plans/plan-ci-windows-lock-and-backup-tests.md
**Target sha256**: c65b28dfbd6fac1c3bca4df452170ead94e2dffe2bb6dd2ada54caf0b0776820
**Baseline**: 884237ab6f3f7ceaa37e88c230595a2f97094dda
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of it
**Human oversight**: no person reviewed this audit

## VERDICT: VETO

The YAML and both commands are correct. The second step will nevertheless fail on the hosted runner: both
containmentMatrix files abort the whole test process on Windows under Node 22, which is the version this job
installs. The repository already recorded this several times. The plan does not mention it and expects "no failure".
The cause is Node plus the test fixture, not product code.

## Binding findings

### V1 (high, blocks): containmentMatrix.read and .write abort under Node 22 on Windows (test fault)

Evidence in this repository, on the owner's Windows 11 host with Developer Mode on:
- issue-592/IMPLEMENTATION-merge-63bbd5cf.md:42 and :44: Node 22.24.0, both files exit 3221226505 (0xC0000409),
  "deterministic, not a flake"; Node 24.19.0, 142 tests, 142 pass, nothing skipped.
- issue-592/SUBSTANTIATE.md:91 and N1 at :157 (asks for it to be tracked as its own defect); docs/SYSTEM_STATE.md:27, :42.
- docs/BACKLOG.md has no row for it. cross-platform-compile.yml:33 installs '22'; the newest 22.x is 22.24.0.

Cause, by reading Node v22.24.0 source (not run on Windows): fs.cpSync without a filter calls the native
CpSyncCopyDir (src/node_file.cc:3357-3521), which builds std::filesystem::path from UTF-8 char pointers (:3379, :3521).
Microsoft's library decodes those in the ANSI code page. For a source under "des" + U+00C5 or U+03A9 the
decoded folder does not exist, directory_iterator throws, and the process ends. v24.19.0 differs in this function
only by converting the path properly, which fits the pass there.

Expected failures:
| Call | Rows | Effect | Sure |
|---|---|---|---|
| containmentMatrix.read.test.cjs:126 | receipt verifier (j spelled) | abort; every row of the file is lost | the abort: recorded; this row as its place: fairly (reading) |
| containmentMatrix.write.test.cjs:122 and :142 | S2 source and S3-post (j spelled), U+212B and U+2126 | abort; every row of the file is lost | the abort: recorded; this row as its place: fairly (reading) |
| containmentFixtures.cjs:184 (V.j) | all (j) rows, U+212A | copy goes to a wrongly named folder; the assertion fails | fairly (reading) |

With && the write file would not even start after the read file fails.

Smallest fix, which keeps every row and assertion: a small copyDir helper in containmentFixtures.cjs (mkdirSync,
readdirSync, copyFileSync) in place of fs.cpSync at its 5 call sites (fixtures :122 and :184, read :126, write :122, :142).
Prototype: /tmp/judge/windows-tests-2/prototype-copyDir.patch. On Linux the counts are unchanged (23 pass and 31
skipped; 44 and 44); it could not be run on Windows. Passing "filter: () => true" to cpSync also takes the JavaScript path, but
still uses one native check. Do not switch the job to Node 24 and do not skip the rows: .nvmrc says 22.

### V2 (medium, blocks): the plan is untrue about what is known and expected

- "Expected there: ... the second no failure" contradicts the records above.
- LD1 "their tests ran on Linux only" is wrong for the two matrix files: they passed on Windows under Node 24.19.0 and
  crashed under 22.24.0, both before PR #766. It is true for skillBackupUnlisted (new in #766).
- Affected Files does not list the test files that must change; and LD5 would send this known fault to the backlog,
  since it lies in neither fix, and leave the step red on every pull request.
Fix: name the crash, its evidence and the fixture change; correct the three statements.

## Non-binding findings

- N1 Cost of a failure: a plain "if" means success(), so a failing lock step skips the skill step, and && hides later files.
  Each hidden failure costs one more paid run. Use if: ${{ !cancelled() && runner.os == 'Windows' }} on both steps and,
  better, one step per skill file. Exit codes stay strict.
- N2 The (o) rows do not skip when fsutil refuses: mkWs (containmentFixtures.cjs:48) throws, so they would fail. The plan
  and the header of containmentMatrix.write say they skip. Not expected on the runner: its image has WSL enabled, which
  turns the feature on. Cheap fix while the file is open: catch it and skip with the reason.
- N3 LD1 cites batch-20261223-3/OWNER-AUTHORIZATION.md, which is not in the tree yet. Settle at integration.
- N4 scripts/bundle.cjs:18 and scripts/embedded-runtime/probe-runtime.cjs:59 use the same cpSync form; a checkout under a non-ASCII
  path on Windows with Node 22 would meet the same fault. Developer scripts only; no use in src/ product code. Backlog.

## What was read and is expected to pass on Windows

- Lock tests (3 files, 2 children, src/shared/fileLock, risk-store, writeFileAtomic, nonceStore): no failure expected. 24 passing, 1 pending
  is right. Path strings come from one spelling of TEMP, so RUNNER~1 does no harm; messages use fixed forward slashes;
  SIGKILL ends the process; no file is renamed or deleted while a handle is open; the late-leaving entry is retried. Tightest
  timing: B224-4 (about 1 s for A to exit), B224-5 (600 ms spare), T18 (1 s until the thief's refresh). Small flake risk
  on a stalled runner. By reading only; drop() still does not retry ENOTEMPTY (known, N1 of the #528 audit).
- skillBackupRestore: 28 rows, in suites that passed on the owner's Windows under Node 22.24.0, links allowed; #766 did not change it.
- skillBackupUnlisted: never run on Windows. U10 should run and not skip, since NTFS keeps U+212A and k apart.
- PR #766 against the matrix rows: the exact comparison holds, because the planned path and the install destination are both
  path.join(resolved root, relative path), also for case variant, junction, 8.3 and subst roots. The new planning order
  changes no expected code: a backup refusal is still reported first, and without a receipt nothing is added when the
  install plan is refused. source-changed needs a short read, which no matrix row makes. No product fault found.
- CRLF: no test compares checked-out bytes; template literals are read with LF.
- mountvol, subst and 8.3 names work on C: as an administrator; the matrix's link rows ran before with links allowed.

## Checks run

- YAML parsed with the two steps appended: 9 steps, both strings on one line, working-directory inherited. GitHub runs them in
  PowerShell 7 with the last exit code; && stops at the first failure.
- node --test: one missing file ends with 1, two names with one missing ends with 0; mocha --file missing ends with 1. As claimed.
- Lock command on Linux: 25 passing. Skill files: 19, 28, 23 (31 skipped), 44 (44 skipped) = 114 and 75, all "win32 only". As claimed.
- The five plan lints: exit 0. Runner image list read: windows-latest is Server 2025, Node 22.24.0, PowerShell 7.6, WSL enabled.

## Not run

Nothing was run on Windows or in PowerShell. The full suite was not run. That the check is not required, and the
content of PR #765, were not checked on GitHub.

## Conditions for the implementation

1. Fix V1 and V2 before any push. 2. Read the hosted log row by row; (j), (j spelled) and (o) must run, not skip.
3. Ledger entries follow at integration.

## Disposition

VETO. Return to the plan author for iteration 2.
