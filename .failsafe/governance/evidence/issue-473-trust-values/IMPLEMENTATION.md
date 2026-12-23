# Implementation: an unknown trust value is kept apart from a trust score of 0 (#473, B298)

- Plan: `.failsafe/governance/plans/plan-ledger-473.md` iteration 3, sha256 5a0bfafef1197dd5f3b0a6b8def82d3720304846134df3013ebfe3598fc91d61, audited PASS (`AUDIT-PLAN-iter3.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: 18ca2c80 hold the audited change. Changelog, backlog and feature index lines are in ea54e4a4 and 76bc66b3, merged by meaning with seven other changes.
- Tests: the files this change adds or edits pass on the combined branch, 54 of 54, on Linux with Node 22. The integration audit (`../batch-20261223/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: Seals, verifier and stored rows are untouched. What to record when no score exists is an open owner decision (B414).
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
