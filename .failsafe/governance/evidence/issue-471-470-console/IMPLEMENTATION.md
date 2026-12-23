# Implementation: a failed Console start is undone and the trust count is real (#471, #470)

- Plan: `.failsafe/governance/plans/plan-console-471-470.md` iteration 2, sha256 9d788c97df32624c1634cca18b02e25ed78de1edacf1edbaa757c06e55902572, audited PASS (`AUDIT-PLAN-iter2.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: b7ca549a hold the audited change. Changelog, backlog and feature index lines are in ea54e4a4 and 76bc66b3, merged by meaning with seven other changes.
- Tests: the files this change adds or edits pass on the combined branch, 56 of 56, on Linux with Node 22. The integration audit (`../batch-20261223/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: #471 and #470 stay open for the installed-host runs and for a rule on verified scores.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
