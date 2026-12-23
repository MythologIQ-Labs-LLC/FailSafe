# First hosted Windows run, and the branch name

- Pull request #762, head 7fffd5ad, workflow "Cross-platform compile", run 51232240128, job "Compile and lint (windows-latest)", 2026-12-23. The step "Commit hook and MCP client tests on Windows" ran from 02:55:34 to 02:58:08 UTC and passed: 140 passing, 2 pending. The pending tests are the two that the plan names. The only "Cannot find any files matching pattern" line is the expected one for "test". Both audit conditions on the log are met.
- The repository's branch rule allows only names that start with plan, feat, fix, release or hotfix, so its "standards" check refused `ci/windows-hook-and-mcp-tests`. The same commits continue as `fix/windows-hook-and-mcp-tests` in a new pull request, and #762 is closed. The plan, the gates and ledger #1225 to #1227 keep the first name. Nothing else changed.
- The hosted Full Test Suite of #762 was cancelled by the author, because it has to run on the new pull request in any case.
