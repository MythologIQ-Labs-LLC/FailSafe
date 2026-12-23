# Implementation: every library found inside the runtime ships its licence text (#463)

- Plan: `.failsafe/governance/plans/plan-compiled-in-licences-463.md` iteration 3, sha256 b97a373dc93d9d40291c4ce90be15329d192c8d3c4f599a1c7e7a80d51bdb721, audited PASS (`AUDIT-PLAN-iter3.md`) before the change was committed. It was tried in an uncommitted working copy first, with tests; that patch is what the Judge audited.
- Commits: bad94e77 hold the audited change. It is the audited patch, unchanged (sha256 be963327a2df312b8ea4589adc0771e045ac8fea9fcf55364bf948bbdb5b1712).
- Real inputs: the builder on main gives all eight pinned digests, and the changed one differs only by the licence texts and the SBOM (`out4-*.txt`, made with `runtime-digests.cjs`; `out2` and `out3` belong to the earlier iterations). With the new digests pinned, `final.cjs` builds all eight offline and finds no problem.
- Tests: the test files that use the runtime fixtures pass on Linux with Node 22, 84 tests and 1 skipped. The whole `test:node`, run on iteration 1, had no new failure; the two known local ones are T8 (needs PowerShell) and C2 T5.
- Open: A GPL file (libgcc_s) ships on Alpine; whether the public source is enough for its licence is the decision of the owner before a release. The sources of OpenSSL, SQLite and the other libraries were not searched for borrowed code. The new runtimes have not been probed.
- Not run here: an installed VS Code, Windows, macOS, the probe steps, a VSIX build. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
