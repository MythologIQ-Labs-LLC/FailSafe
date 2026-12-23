# Implementation: Sentry and OpenHands imports stop safely on bad data (#478, #477)

- Plan: `.failsafe/governance/plans/plan-importers-478-477.md` iteration 2, sha256 37075037cfc024649b36639f5660582be38fb0f13c4ce903e31143be42a87fe3, audited PASS (`AUDIT-PLAN-iter2.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: 128d7ee2 hold the audited change. Changelog, backlog and feature index lines are in ea54e4a4 and 76bc66b3, merged by meaning with seven other changes.
- Tests: the files this change adds or edits pass on the combined branch, 54 of 54, on Linux with Node 22. The integration audit (`../batch-20261223/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: #478 and #477 stay open for a real Sentry organization and a real OpenHands export.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
