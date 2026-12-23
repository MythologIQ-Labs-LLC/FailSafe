# AUDIT: windows-tests-2, iteration 4

**Tribunal Date (UTC)**: 2026-12-23T06:50Z
**Target**: .failsafe/governance/plans/plan-ci-windows-lock-and-backup-tests.md
**Target sha256**: aee1f9dcb2fb471372e3810ad9eb42d6d0b502b75374d9c4a6b3d8016340f53c
**Patch sha256**: 948b37f62072f8050e95aa4a509eaab054e4494640796228714023b753e99c38 (unchanged)
**Baseline**: d7330062a7e0f89aaf3de79ac2154b92eae927aa
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of it
**Human oversight**: no person reviewed this audit

## VERDICT: PASS

V1 of iteration 3 is closed. The corrected LD8 agrees with the source, and nothing else of substance changed.

## Checks run

1. Both sha256 match.
2. Plan diff, iteration 3 to 4: the iteration number, the "iterations 3 and 4" line, the new "Changes since iteration 3"
   section, the LD8 explanation (with its source note), and "one line with a comment" in the files list (N2 of
   iteration 3). No step, count, scope, limit or acceptance changed.
3. LD8 against the source, Node v22.24.0 with libuv 1.51.0, read by me:
   - "cannot read such a junction as a link": fs__readlink_handle accepts a mount point only as \??\<drive>:, and
     otherwise sets ERROR_SYMLINK_NOT_SUPPORTED. True. The fast path fs__stat_path hands reparse points to this path too.
   - "its lstat follows it": fs__stat_impl repeats the call with do_lstat 0, without FILE_FLAG_OPEN_REPARSE_POINT. True.
     A plain folder while the target exists; not found once it is gone. True.
   - "takes 'not found' as already deleted and never tries to delete the link": rimrafSync returns at ENOENT from lstatSync,
     before _rmdirSync or _unlinkSync. True. The parent's rmdir then gives ENOTEMPTY.
   - "Rows whose target lives longer are deleted without trouble": lstat says folder, rmdirSync opens the reparse point itself
     and deletes the link. True. The same call makes the fix work.
   - "read from the source ... not traced on Windows": honest.
4. Comments the patch adds to containmentFixtures.cjs:
   - "Every volume-named junction made here": all three places go through volumeLink; no other use of volGuid makes one. True.
   - "Node sees one as a plain folder, so cleanup must take it away before its target": true while the target exists, which
     is the time the comment speaks of.
   - "a link whose target is already gone stays, and the folder that holds it is 'not empty'": true.
   - "a test took it away or replaced it; rmSync decides": true; the catch covers only the first pass, rmSync still throws.
5. The patch applies cleanly on the baseline. In my own copy, compiled with tsc (exit 0), Linux, Node 22.24.0:
   skillBackupUnlisted 19 pass; skillBackupRestore 28 pass; containmentMatrix.read 23 pass, 31 skipped;
   containmentMatrix.write 44 pass, 44 skipped. No failure, exit 0 each. These are the counts in the plan.
   (A first run before compiling failed for lack of out/; that was my setup, not the patch.)
6. The five plan lints: exit 0. Fixture file: 206 lines.

## Binding findings

None.

## Non-binding findings

- N1 (carried over) B224: "pass on Windows too" could add "(B224-7, a lock of another account, skips itself there)".

## Not run

Nothing on Windows: whether cleanup succeeds there is expected from the source, not shown. The full suite, eslint, and the
lock tests were not run. The run-log claims and the per-row review of iteration 3 were not repeated; those texts are unchanged.

## Conditions for the implementation

1. Apply the patch byte for byte. 2. Read the second hosted log row by row: counts as in the plan and no failed step.
3. Ledger entries follow at integration.

## Disposition

PASS. Implementation may go ahead under the conditions above.
