# Implementation: the risk lock and skill backup tests run on Windows (#528, B417)

- Plan: `.failsafe/governance/plans/plan-ci-windows-lock-and-backup-tests.md` iteration 2, sha256 8e526b8a339b9d484acc464627b19dd7448ceec7a27cf5b0bc3bc4b990120805, audited PASS (`AUDIT-PLAN-iter2.md`) before the workflow or a test on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: 942801ae hold the audited change. It is the audited patch, unchanged (sha256 8ec4fe5fb04b9ffc944cb0d8c5db9f3df7b57e7f9e135bf6962e0a780a4b86c6).
- Tests: the five commands of the new steps pass on Linux with Node 22, 139 tests; 75 rows are for Windows alone and are skipped there.
- Open: The hosted Windows run on the pull request is the proof, and the merge waits for it: the seven files must pass there, and the (j), (j spelled) and (o) rows must run. B224 is ticked in the next change, with the run named. Audit note N1 (npx without a local mocha) is left.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
