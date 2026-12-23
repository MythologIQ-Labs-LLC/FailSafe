# Implementation: the Windows skill tests can delete their temp folder, and B224 is ticked (#528, B417)

- Plan: `.failsafe/governance/plans/plan-ci-windows-lock-and-backup-tests.md` iteration 4, sha256 aee1f9dcb2fb471372e3810ad9eb42d6d0b502b75374d9c4a6b3d8016340f53c, audited PASS (`AUDIT-PLAN-iter4.md`) before this second change was made (iteration 2 covers the first, ledger #1280 to #1282). The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: 6d8efe03 hold the audited change. It is the audited patch, unchanged (sha256 948b37f62072f8050e95aa4a509eaab054e4494640796228714023b753e99c38).
- Tests: the four skill test commands pass on Linux with Node 22, 114 tests; 75 rows are for Windows alone and are skipped there.
- Open: The second hosted Windows run is the proof, and the merge waits for it: the same counts and no failed step. B224-7 skips itself on Windows.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
