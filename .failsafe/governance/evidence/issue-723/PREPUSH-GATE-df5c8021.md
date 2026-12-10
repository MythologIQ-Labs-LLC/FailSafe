# Pre-push gate and exact-head CI: #723 at df5c8021 (plan-723 iteration 10, sealed #1185)

**Pushed**: `fix/719-preconsent-discovery`, 0c335c92..df5c8021 (fast-forward, no force, no skip flags). Pushed from a local branch with the policy-compliant name. PR #723 stays a draft.
**Host**: Windows 11, Git 2.55.0.windows.3. Node 22.24.0 (portable, SHA-256 checked against SHASUMS256.txt) unless noted.

## Local gate: `tools/reliability/prepush-validate.ps1`

The repository has no installed pre-push hook (no `core.hooksPath`, no `hooks/pre-push`), so this script is the manual validation gate. The first full run, with no skips, on local `fix/719-preconsent-discovery` at df5c8021 gave:

| Step | Result |
|---|---|
| Branch policy | pass |
| Extension compile | pass |
| Release metadata preflight | pass (v6.0.13) |
| `test:all`: lint, runner coverage, citation parity, build:package | pass (lint 0 errors) |
| `test:all`: `npm test` (extension host) | 6446 passing, 35 pending, 2 failing (below); the gate stopped here |

The steps the gate did not reach were then run directly at df5c8021 with no skips:

| Step | Result |
|---|---|
| `npm run test:node` (Git Bash, GNU tar first) | 1476 tests, 1457 pass, 4 fail, 15 skipped: the same 4 as ff607167 and main 9c70ad92 (below) |
| `npm run test:ui` | 264 passed, 4 skipped |
| E2E coverage gate (`check-e2e-coverage.cjs`, the gate's prepush mode) | pass ("no changed files": prepush mode reads the staged index). Release mode with base 0c335c92 and head df5c8021: "no surface files changed". With base main 9c70ad92 it reports `bootstrapServers.ts`: a one-line change made earlier in this PR's history (40c45f7a, #476), already pushed before df5c8021 and not touched by this push |
| `package-target.cjs --host --out prepush-host.vsix` | pass (195 files, 7.5 MB). Run with system Node 24.19.0 and npm 11.17.0, because the portable Node 22's bundled npm lacks the `archy` module (`npm list` fails with MODULE_NOT_FOUND) |
| `validate-vsix.cjs prepush-host.vsix` | pass (metadata, native SQLite win32-x64, packaged hygiene) |

## Host-only failures, with root cause and baseline

- **`npm test`: integrations/bicameral install-handler, "runStep timeout..." and "spawn throw becomes a structured error"**
  - Both fail with "pip was not found on a trusted path".
  - Root cause: Windows Application Control on this host blocks pip.exe ("An Application Control policy has blocked this file"), so no trusted pip resolves. The policy was not changed.
  - Baseline: a fresh `npm ci` and build of main 9c70ad92 in a scratch worktree (since removed) gives the same 14 passing and 2 failing, with the same message, under plain Mocha. df5c8021 gives the same.
  - `git diff 9c70ad92 df5c8021` of the bicameral installer, its tests and `src/shared` is empty.
- **`test:node`: containmentMatrix read and write**
  - Exit code 3221226505 (0xC0000409) under Node 22.24.0 on win32.
  - The same two files pass under Node 24.19.0: 142 tests, 0 fail.
  - The same failures occur on main 9c70ad92 under Node 22.
- **`test:node`: T13(g) and LD20 (planted-interpreter suites)**
  - These depend on the host's pip and Python shims.
  - The same failures occur on main 9c70ad92 and ff607167.
- **#707 voice tar tests**
  - These depend on which `tar` comes first on PATH, not on code:
    - Windows bsdtar lists members with a trailing CR, which fails six `test:node` voice tests.
    - Git Bash GNU tar reads `C:` as a remote host, which fails two `npm test` voice tests.
  - Each suite passes with the other tar (for example, the two `npm test` suites pass 12, with 4 pending, under Windows tar).
  - The `npm test` run inside the gate (Windows tar) and the `test:node` run above (GNU tar) have no voice failures.

## Exact-head hosted CI at df5c8021

All seven runs completed with success; no re-run was needed:
- PR Full Test, run 48490740992
- Cross-platform compile, run 48490741022
- Dependency Review, run 48490741004
- OSS SAST, run 48490741037
- VSIX Proprietary Guardrails, run 48490741199
- Repo Standards Enforcement: pull_request run 48490741112 and push run 48490738350

PR Full Test, job "Full Test Suite (test:all)" 148960723436, Ubuntu runner, setup-node `node-version: 22`:
- Mocha: 6468 passing, 15 pending, 0 failing. `test:node`: 1616 tests, 1503 pass, 0 fail. Playwright: 264 passed, 4 skipped.
- M5 ran natively and passed:
  `✔ M5: POSIX owner execute bit alone controls approved and committed modes for new and tracked files (3322ms)`
  followed by
  `✔ M6: the approved mode follows the owner execute bit alone on every platform (reported permissions injected) (176ms)`.

## Not done here

- No merge, release, tag or version change.
- Owner items O1-O4 remain open; d5dccdf4 stays excluded, which is not a rejection, implementation or resolution of it.
- The branch-local ledger entries still need re-chaining when main moves.
- Codex P1 thread 4794400635 is answered by the sealed Phase 7, but this record does not resolve it.
