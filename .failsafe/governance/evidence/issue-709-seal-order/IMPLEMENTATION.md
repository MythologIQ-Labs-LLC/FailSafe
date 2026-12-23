# Implementation: one step order for a release seal, and a check that refuses to tag anything else (#709)

- Plan: `.failsafe/governance/plans/plan-seal-709.md` iteration 2, sha256 e714c9b602f0f4d1e921b023c227819acadd7c792fb34827d1869e8948f24cfd, audited PASS (`AUDIT-PLAN-iter2.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: cef37341 hold the audited change. The backlog number, the text corrections of the second audits (92a94ad8) and exact line numbers (1ef2e9a7) came after it.
- Tests: the files this change adds or edits pass on the combined branch, 7 of 7, on Linux with Node 22 and a stand-in for VS Code. The integration audit (`../batch-20261223-2/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: No seal, version change, release or tag was made. The text corrections of the second audit are in 92a94ad8. release.yml does not run the check; that is an owner decision.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
