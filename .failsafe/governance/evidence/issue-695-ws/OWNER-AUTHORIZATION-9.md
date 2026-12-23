# Owner authorization 9 (received 2026-12-22, verbatim owner text)

Owner decisions confirmed. Proceed with the following scope.

1. #695 — Production dependency remediation

Authorize the bounded lockfile-only update of both ws and
minimatch ahead of the remaining #695 work.

- Include ws alongside minimatch 11.0.10.
- Prefer ws 8.23.2 if still compatible, policy-eligible and
  sufficient to resolve the current advisory.
- Verify current npm advisory status and applicable dependency
  cooling periods before admission.
- Require npm audit --omit=dev to pass.
- Preserve compatible dependency ranges and avoid unrelated
  lockfile churn.
- Run clean installation, compilation, bundling, regression
  tests and relevant Console/WebSocket tests.

The previous minimatch oversight authorization extends to
this combined bounded update under the same safeguards.

2. #750 — VSCE 4.1.1 alignment

Authorize the necessary governed changes to align packaging
and the protected release workflow with VSCE 4.1.1.

Include:
- The existing dependency update.
- dependencyFloor.test.cjs: accept genuine markdown-it absence
  or require >=14.3.3 for every retained copy.
- .github/workflows/release.yml: update the VSCE publisher pin.
- releaseWorkflow.test.cjs: update the matching expected pin.
- docs/RELEASE_RECOVERY.md: update the manual recovery command.

Quinn independently verified the release workflow regression:
13/13 baseline, 12/13 with publisher-only change, 13/13 with
the matching test expectation updated.

IMPORTANT: publish-vscode is a separate job. Its existing
regression test prohibits setup-node in publishing jobs.
Verify the publisher's actual Node >=22 availability and
resolve that constraint through the governed design.
Do not silently weaken the existing workflow safeguards.

Preserve production approvals, credential handling, artifact
identity, tag verification, duplicate protection, runtime
release blocks and Open VSX configuration.

Perform a nonpublishing VSIX packaging and release rehearsal.
No live publication, signing, tagging or version change.

3. Continue #592, #502 and #748 under existing authorization.

4. Additional independently reproduced defect — #528 B224

Quinn tested the actual archived Linux x64 RiskStore with
two independent Node processes simultaneously recovering
stale locks in disposable workspaces.

Across 300 direct-disk verification rounds:
600 attempted updates, 587 acknowledged, 13 LOCK_LOST
refusals, one acknowledged update missing from disk.

The earlier fairness and batching successes do not establish
safe simultaneous stale-lock recovery.

Register this separately under the existing #528 issue.
Do not create a duplicate issue. Obtain independent native
reproduction and a bounded plan before implementation.

Continue independently executable work in parallel. Return
merge-ready heads, remaining acceptance gates, and actual
issue-resolution evidence. Keep the release version undecided.
