# AUDIT: windows-tests-2, iteration 2

**Tribunal Date (UTC)**: 2026-12-23T06:32Z
**Target**: .failsafe/governance/plans/plan-ci-windows-lock-and-backup-tests.md
**Target sha256**: 8e526b8a339b9d484acc464627b19dd7448ceec7a27cf5b0bc3bc4b990120805
**Patch sha256**: 8ec4fe5fb04b9ffc944cb0d8c5db9f3df7b57e7f9e135bf6962e0a780a4b86c6
**Baseline**: 884237ab6f3f7ceaa37e88c230595a2f97094dda
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of it, not the Judge of iteration 1
**Human oversight**: no person reviewed this audit

## VERDICT: PASS

V1 and V2 of iteration 1 are closed. No failure on the hosted Windows runner is expected, and no untrue statement was
found. Everything about Windows below is from reading; nothing was run there.

## Binding findings

None.

## Earlier findings

- V1 closed at its cause. No cpSync call is left in the three files. The crash record fits the explanation: with an abort
  put just before the read file's (j spelled) row and just before the write file's (j spelled) rows on Linux, Node 22.24.0
  reports 1 test and prints no earlier row. That is what the issue-592 records say of Windows.
- V2 closed: LD1, LD5, LD6, Affected Files and the expected result agree with the records.
- N1 taken over (own steps, !cancelled()). N2 is stated under limitations. N3 and N4 are stated.

## Checks

1. copyDir
   - On Linux, for 3 workspace names and 3 look-alike letters, copyDir and fs.cpSync give equal trees, with empty
     folders, empty files, hard links (copied as separate files by both) and non-ASCII names.
   - Links differ: cpSync copies a link as a link; copyDir would copy a file link's content and throw on a junction or a
     directory link. No copied folder holds a link in any row, and a throw would be a visible failure.
   - Node 22.24.0 source: mkdirSync (recursive), readdirSync, copyFileSync, renameSync, symlinkSync, linkSync, lstatSync and
     realpathSync.native hand UTF-8 to libuv, which converts to UTF-16. std::filesystem is used only by the cp functions.
     rmSync in 22.24.0 is JavaScript (rimraf), not native; the native one is in 24. No other call in these rows
     meets the ANSI code page.
   - (j), (j spelled): U+212A, U+212B, U+2126 and k, U+00C5, U+03A9 stay different names on NTFS. The seven (j spelled)
     tests, un-skipped in a scratch copy, pass on Linux.
   - (g): ASCII path, copied and then resolved by cmd; TEMP is canonicalized first. (o): no copy is made; the twin is
     renamed and linked by volume name. mountvol is asked for the drive of the temp folder (C:), not the workspace drive.
   - swap renames only folders without open handles. cleanup removes subst letters first; rimraf removes links with
     unlink or rmdir, uses exact names in case-sensitive folders and retries.
   - These rows passed on the owner's Windows under Node 24.19.0 (142 of 142). libuv 1.51.0 (Node 22) and 1.52.1 (Node 24)
     do not differ in stat, readlink, realpath, rename or junction code in a way that these rows meet.
2. Steps: YAML parses to 12 steps with five one-line commands, identical to the plan's block. The "if" form is
   valid. A failed step still fails the job, since nothing continues on error. After a failed compile the five steps
   run on what was emitted and the job is already red. A cancelled run skips them. Exception: N1 below.
3. Statements: 25; 19, 28, 23, 44 passing and 0, 0, 31, 44 skipped, with and without the patch; 54 + 88 = 142; 75 Windows
   rows; five cpSync calls. A missing file: exit 1 alone, exit 0 beside another. The issue-592 record says what LD6 cites.
   B224 and B417 match the backlog. GitHub: the only required check is "Full Test Suite (test:all)"; PR #765 names
   T19 (b) as failing on Windows on main. .nvmrc is 22; the newest 22.x offered to the runner is 22.24.0.
4. Nothing is weakened: no row, assertion, skip, permission, trigger or timeout changes. No product code uses cpSync.
5. Lock tests read again for Windows: 24 passing and 1 pending expected.
6. tsc and eslint: 0 errors. The five plan lints: exit 0.

## Non-binding findings

- N1 If "npm ci" itself fails, the lock step still runs, and npx then downloads the newest mocha from the registry instead of
  the locked one (tried in an empty folder: mocha@12.0.3). The job is red already and the token is read-only. Smallest fix:
  "npx --no-install mocha" in the new step. May wait for the next change.
- N2 The fixture comment says that Node 22 aborts on non-ASCII names. With U+212A only in the target it would copy to a
  wrongly named folder instead. The reason given for copyDir stays right.
- N3 Small flake risk on a stalled runner stays: B224-5 (600 ms spare) and T18 (1 s).

## Conditions for the implementation

1. Apply the patch unchanged. 2. Read the hosted log row by row: (j), (j spelled) and (o) must run, not skip.
3. Tick B224 only after that run. 4. Ledger entries and the cited owner authorization follow at integration.

## Not run

Nothing on Windows or in PowerShell. The full suite was not run.

## Disposition

PASS. The patch may be applied.
