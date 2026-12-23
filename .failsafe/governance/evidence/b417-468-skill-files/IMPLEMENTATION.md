# Implementation: a skill install backs up every file it replaces, and uninstall deletes only its own folder (B417, #468)

- Plan: `.failsafe/governance/plans/plan-skills-b417-468.md` iteration 2, sha256 ea7a07a86bb33dfa7d948386d865fecc4c1bd8dd9850698aa4d08558b7f548ec, audited PASS (`AUDIT-PLAN-iter2.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: 96128dd0 hold the audited change. The backlog number, the text corrections of the second audits (92a94ad8) and exact line numbers (1ef2e9a7) came after it.
- Tests: the files this change adds or edits pass on the combined branch, 78 of 78, on Linux with Node 22 and a stand-in for VS Code. The integration audit (`../batch-20261223-2/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: #468 stays open for a link swapped in between check and delete, and for install isolation. New backlog item B424 (B-NEW in the plan): Restore offers only the newest backup.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
