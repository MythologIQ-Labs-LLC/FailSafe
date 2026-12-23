# Implementation: the Windows runtimes carry the licence texts of PyYAML and distlib, and the build refuses a component without one (#463)

- Plan: `.failsafe/governance/plans/plan-licences-463.md` iteration 3, sha256 edb624a914b279c365de0e82dc6bd12e10bfbe1857cf31d74188759c117a019e, audited PASS (`AUDIT-PLAN-iter3.md`) before the change was committed. It was tried in an uncommitted working copy first, with tests; that patch is what the Judge audited.
- Commits: 85bc8406 hold the audited change. It is the audited patch, unchanged (sha256 bc769d038bccdd46e33c3facb6766428f81053213ecb9babfc0d17130a013a13).
- Real inputs: today's builder gives the three pinned digests, and the changed one differs only by the licence files and the SBOM (`out-*.txt`, made with `runtime-digests.cjs`). With the new digests pinned, `final.cjs` builds all three offline and finds no problem.
- Tests: the ten test files that use the runtime fixtures pass on Linux with Node 22, 76 tests and 1 skipped. The whole `test:node` had no new failure; the two known local ones are T8 (needs PowerShell) and C2 T5.
- Open: The texts of libraries compiled into CPython, rpds-py and PyYAML are still missing and are needed before a release with this runtime. The new Windows runtimes have not been probed.
- Not run here: an installed VS Code, Windows, macOS, the probe steps, a VSIX build, the other five targets. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
