# AUDIT: windows-tests-2, iteration 3

**Tribunal Date (UTC)**: 2026-12-23T06:47Z
**Target**: .failsafe/governance/plans/plan-ci-windows-lock-and-backup-tests.md
**Target sha256**: 71c33a475eb17101b7830951f6dd783dcbb91675ceb452e104e6aac9cbd83225
**Patch sha256**: 948b37f62072f8050e95aa4a509eaab054e4494640796228714023b753e99c38
**Baseline**: d7330062a7e0f89aaf3de79ac2154b92eae927aa
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of it, not the Judge of iteration 1 or 2
**Human oversight**: no person reviewed this audit

## VERDICT: VETO

The code change is right and may be kept byte for byte: the next hosted run is expected to pass. The veto is for one
untrue sentence in LD8 about how the link is left behind. It is a text correction.

## Binding finding

### V1 (low, blocks, text only): LD8 names a deletion attempt that does not happen

Plan: "so rmSync tries to delete it as a folder, gets 'not found' because the target is gone, and goes on".
Source, Node 22.24.0 with libuv 1.51.0:
- fs.c fs__stat_handle: fs__readlink_handle refuses a target that is not \??\<drive>: (ERROR_SYMLINK_NOT_SUPPORTED), and
  fs__stat_impl then repeats the call as a plain stat, which follows the link. With the target gone, lstat gives ENOENT.
- rimraf.js:180-184: rimrafSync returns at that ENOENT. No rmdir is tried.
- fs.c fs__unlink_rmdir opens with FILE_FLAG_OPEN_REPARSE_POINT, so rmdir would have deleted the link even with its target gone.
So the described path would not leave the folder behind; the real one does.
Smallest fix, in place of that sentence: "Node cannot read such a junction as a link, so its lstat follows it: a plain
folder while the target exists, 'not found' once it is gone. rmSync takes 'not found' as already deleted and never tries
to delete the link; its parent is then not empty."

## Will cleanup succeed on the next run? Expected: yes

1. Cause. On Linux I emulated the semantics read above (lstat follows a volume-named link, rmdir removes the link itself,
   unlink refuses it, NTFS name order) and ran both files. Unpatched they fail with ENOTEMPTY at c30/desk/ws and
   c118/desk/ws, the two folders in the hosted log. Patched, nothing is left. The emulation follows my reading of the
   source; the two matching folder names are the independent evidence. Some rows fail there for lack of Windows; the
   after hook still runs over the folders of every row.
2. Volume-named links: 8 in the read file (c19, c22, c25, c30, c43, c46, c49, c61), 24 in the write file (c12 to c174).
   At cleanup each still stands at its recorded path with its target present; no later step renames a parent, and none
   lies under another link. rmdirSync does no lstat, so neither order nor a missing target matters.
3. RemoveDirectoryW is not used here (libuv calls it only when creating a junction fails). Deletion is NtSetInformationFile with POSIX
   semantics on the reparse point, so no volume mount point handling takes place. (d), (g), (j) links before c30 and c118 were
   deleted this way in the hosted run.
4. Everything else, by rimraf:
   - Drive-letter junctions (c, e, i, hb, t, t2, jroot, unit) and symlinks (a, b, ef) are read as links and unlinked without
     following, dangling or not. The hosted run already deleted a dangling junction (S4 (e), c105) and the t2 folders.
   - Case-sensitive folders: .CLAUDE was deleted in the hosted run; that is why .claude dangled.
   - .aside folders, hard links, plain files and U+212A folders are ordinary; a U+212A sibling (c25) was deleted there too.
   - "trail ", "trail.", NUL, COM1, con.txt, x:s are only strings in a receipt or backup.json; no such file is created.
   - subst letters are removed in each row's finally; no junction points at one.
   No second hidden leftover found.
5. cleanup stays strict: the empty catch covers only the first pass; rmSync still throws.

## Other checks

- Users of the fixtures: 7 test files; vgJunction has no caller now. Linux with the patch: 23 (31 skipped), 44 (44), 19, 28, 7, 31, 25,
  13 (4), no failure. volumeLinks stays empty there.
- Plan against the log: 24 passing and 1 pending; 19, 28, 54, 88 pass, 0 skipped; Server 2025, Node 22.24.0; run id, head commit and
  date confirmed on GitHub. The first (o) row in folder order is c30, and .claude is the link in both files. True.
- B224: its condition is that staleRecovery and lockOwner have run on Windows. Both did, without a failure. The tick is right.
- Limits: fixture file 206 lines, functions short. The five plan lints: exit 0.

## Non-binding findings

- N1 B224: "pass on Windows too" could add "(B224-7, a lock of another account, skips itself there)".
- N2 The files list says "one line in cleanup"; it is one line of code and one comment.

## Not run

Nothing on Windows. The full suite, tsc and eslint were not run; no TypeScript changes.

## Conditions for the implementation

1. Correct LD8; the patch stays unchanged. 2. Read the second hosted log row by row, with no failed step. 3. Ledger entries follow at integration.

## Disposition

VETO, text only. With the replacement sentence and nothing else changed, I know of no reason against a PASS.
