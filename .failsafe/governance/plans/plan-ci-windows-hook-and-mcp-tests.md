# Plan: run the commit hook and MCP client tests on Windows

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2
**Risk Grade**: L2
**Baseline**: `main@8397e792` with the text corrections of #505 (`1aa2466f`) below it
**Branch**: `ci/windows-hook-and-mcp-tests`

This plan is written before the change. No workflow line is changed until it has a PASS.

**boundaries**:
- limitations: eight hook tests make 6 to 20 commits each against time limits set on Linux, and may be too slow on the runner (audit iteration 1, F2); the Windows job grows by an estimated 5 to 15 minutes inside its 30 minute limit; the hosted Windows runner is one Windows version with its own Git, not every user's machine; no real VS Code, no installed VSIX and no real pre-commit framework is run; two hook tests skip themselves on Windows because they need file modes; the step runs on pull requests, on main and by hand, and it is not a required check, so a failure shows on the pull request but does not block a merge by itself
- non_goals: running the whole test suite on Windows; fixing a fault that the step finds, which gets its own change; making the check required
- exclusions: any new dependency or action; any change to permissions, triggers, secrets or another workflow; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 Why.** PR #759 rewrites hooks in users' repositories and PR #760 changes how every MCP server is connected. Their own tests ran on Linux only. The required Full Test Suite runs on Linux, and on Windows the repository only compiles, lints and runs one other test. The owner asked for this before 6.1.0 (`issue-505-wording/OWNER-AUTHORIZATION-TEXTS-AND-WINDOWS.md`).
- **LD2 Where.** One step at the end of the existing job in `.github/workflows/cross-platform-compile.yml`, with `if: runner.os == 'Windows'`. The job already installs and compiles there. Linux runs these tests in the required suite.
- **LD3 One command.** Windows steps run in PowerShell, where a failing command does not stop a script that has another command after it. So all files go to one mocha call, whose exit code is the step's. The folded YAML block joins the lines into that one call.
- **LD4 Which tests.** The five `CommitGuard*.test` files, with real `git commit` calls, and the four suites that PR #760's plan names, one of them with a real server process. Each file is named with `--file`: with a pattern or a plain name, mocha only warns when a file is missing and can still end green, and with `--file` a missing one ends with exit code 1 (audit iteration 1, F1; tried on Linux). A new `CommitGuard` test file must be added to the step by hand.
- **LD5 Not hidden.** No `continue-on-error`, no retry and no longer timeout. If a test fails on Windows, the failure is reported and fixed in a change of its own, or this step waits for that fix.

## Phase 1: the step

### Affected Files

- `.github/workflows/cross-platform-compile.yml` - one step added
- `docs/BACKLOG.md` - only if the first run finds a fault that is not fixed at once

### Changes

```yaml
      # The commit hook and MCP client tests use real git commits and a real server process.
      # Linux runs them in the required suite. One command: PowerShell goes on after a failing one.
      - name: Commit hook and MCP client tests on Windows
        if: runner.os == 'Windows'
        run: >-
          npx mocha --ui tdd --exit
          --file out/test/governance/CommitGuard.hookRepair.test.js
          --file out/test/governance/CommitGuard.originalHook.test.js
          --file out/test/governance/CommitGuard.states.test.js
          --file out/test/governance/CommitGuard.test.js
          --file out/test/governance/CommitGuard.wrappedHook.test.js
          --file out/test/integrations/bicameral/parsers.malformedLists.test.js
          --file out/test/integrations/mcp/McpClientHost.sdkStdio.test.js
          --file out/test/integrations/mcp/McpClientHost.test.js
          --file out/test/integrations/mcp/McpClientHost.admission.test.js
```

### Unit Tests

- The step itself is the test. Locally the same command passes 142 tests on Linux. The acceptance is the hosted Windows run on the pull request: it must show 140 passing and 2 pending: `leaves a hook that was switched off with chmod off` and `skips an original hook that is not executable, as git does`.

## Feature Inventory Touches

None: no product code and no feature row changes.

## Definition of Done

### Deliverable: the step

- **D1**: every pull request to main shows whether the hook and MCP client tests pass on Windows.
- **D2**: one step in one workflow; no interface changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the hosted Windows job runs the step and passes with the count of 142 less the skipped tests, and the required checks are green on the final head.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit --file out/test/governance/CommitGuard.hookRepair.test.js --file out/test/governance/CommitGuard.originalHook.test.js --file out/test/governance/CommitGuard.states.test.js --file out/test/governance/CommitGuard.test.js --file out/test/governance/CommitGuard.wrappedHook.test.js --file out/test/integrations/bicameral/parsers.malformedLists.test.js --file out/test/integrations/mcp/McpClientHost.sdkStdio.test.js --file out/test/integrations/mcp/McpClientHost.test.js --file out/test/integrations/mcp/McpClientHost.admission.test.js` - the step's command
