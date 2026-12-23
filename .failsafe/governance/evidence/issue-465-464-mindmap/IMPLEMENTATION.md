# Implementation: no half-saved recordings and no invented repository nodes (#465, #464)

- Plan: `.failsafe/governance/plans/plan-mindmap-465-464.md` iteration 3, sha256 fcc65fb4a98b1ebb4d589ae5885b6242b0b936fd9f3f93d4ceb47c4482ec0952, audited PASS (`AUDIT-PLAN-iter3.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: 8959f1f1 hold the audited change. Changelog, backlog and feature index lines are in ea54e4a4 and 76bc66b3, merged by meaning with seven other changes.
- Tests: the files this change adds or edits pass on the combined branch, 62 of 62, on Linux with Node 22. The integration audit (`../batch-20261223/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: #465 and #464 stay open: recording retention is an owner decision, and the server prompt still counts ids (B416).
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
