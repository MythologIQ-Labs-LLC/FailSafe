# Implementation: an installed Voice Pack is served, and ragEnabled: false stops the local event store (B418, B419)

- Plan: `.failsafe/governance/plans/plan-voice-b418-rag-b419.md` iteration 2, sha256 a5de829183b0eda72a37b4c38411609cbce1cfb53a41b0fd18aa37ecd04dab57, audited PASS (`AUDIT-PLAN-iter2.md`) before any product file on this branch was changed. The full change, with tests, was tried outside the repository first; that is what the Judge audited.
- Commits: c1ba1b2e hold the audited change. The backlog number, the text corrections of the second audits (92a94ad8) and exact line numbers (1ef2e9a7) came after it.
- Tests: the files this change adds or edits pass on the combined branch, 29 of 29, on Linux with Node 22 and a stand-in for VS Code. The integration audit (`../batch-20261223-2/AUDIT-INTEGRATION-iter1.md`) proved that the source equals the audited patch.
- Open: #732 stays open for the publisher key and an installed host. New backlog item B425 (B-NEW in the plan): a cloned repository can turn the store on over a user's false; owner decision.
- Not run here: an installed VS Code, Windows, macOS. The merge waits for the hosted checks. No person reviewed this change or its audits. Not sealed.
