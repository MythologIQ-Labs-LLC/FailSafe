# Implementation: the local release check reads the lock file, and the changelog names merged work (#709)

- Plan: `.failsafe/governance/plans/plan-release-709-463.md` iteration 3, sha256 0266bbac7aef8a0f4d30d3fb5cc481aba4ae00f5233c828e951904e136850c95, audited PASS (`AUDIT-PLAN-iter3.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: c6a8de5e hold the audited change. Changelog, backlog and feature index lines are in ea54e4a4 and 76bc66b3, merged by meaning with seven other changes.
- Tests: the files this change adds or edits pass on the combined branch, 15 of 15, on Linux with Node 22. The integration audit (`../batch-20261223/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: The release blocks are untouched. The runtime licence part left this plan. #709 stays open for the audited seal procedure.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
