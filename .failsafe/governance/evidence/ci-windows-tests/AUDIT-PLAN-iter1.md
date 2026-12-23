# GATE TRIBUNAL: run the commit hook and MCP client tests on Windows, iteration 1

- Tribunal Date (UTC): 2026-12-23T00:57:47Z
- Target: .failsafe/governance/plans/plan-ci-windows-hook-and-mcp-tests.md
- Target sha256: 9435c4dcbfaa291fd574b72ed23175625b1b0368b659a001c3dd92f77a6f6570 (matches plan.json; both plan gates match the payload_sha256 in their provenance files)
- Baseline: 7370b290 on 1aa2466f (main 8397e792 plus the #505 texts)
- Session: 2026-12-23T0034-830bd4
- Risk Grade: L2
- Auditor: a fresh-context AI subagent that wrote none of the plan. No person reviewed the plan or this audit.
- Human oversight: the owner's recorded answer "Help texts and Windows" allows one added test step. Reading it as "override" of human review is the AI session's reading. This audit does not add a human review.

## VERDICT: PASS

The step is valid, sits where LD2 says, and changes nothing else. All 142 tests run under the exact command.
The command returns non-zero on a failing test and when no test file is found at all. No finding blocks.
One gap should be known: if a named file or the glob matches nothing, mocha only warns and the step stays green.
The first hosted run decides whether the tests pass on Windows. Nothing here was run on Windows.

## Checks run (Linux, Node 22.24.0, git 2.43.0)

1. YAML: the plan's block appended to the workflow parses. Everything outside steps is equal, the 6 existing steps are equal, and there is one new last step. Triggers, permissions, job name, matrix and timeout are unchanged. No secret, action or dependency is added (mocha 11.8.0 is already in the lock file, through @vscode/test-cli).
2. Compile, then the exact command: 142 passing, 0 pending, 0 failing, 49 s. The bdd names imported from the mocha package register under --ui tdd.
3. Exit codes: a failing test gives 1. No file at all gives 1. A glob or a file that matches nothing, beside files that do, gives a warning and exit 0. With the hook glob empty, 58 tests pass and the exit is 0.
4. Skips: only two this.skip() calls in the nine files, both for win32 (hookRepair "switched off with chmod", originalHook "not executable"). There is no .only. Expected on Windows: 140 passing, 2 pending.
5. LD3: GitHub's documentation says the built-in PowerShell shells prepend ErrorActionPreference = 'stop' and append exit LASTEXITCODE. So the last native exit code decides, and one command is right. I read npx.ps1 of npm 10.9.9, the npm of Node 22.24.0, which the current windows-latest image lists. It passes the original argument text on. PowerShell on Windows, cmd.exe and node.exe do not expand *, and mocha globs with forward slashes accepted. The quotes are harmless there.
6. Slow process starts, simulated on Linux by delaying each fork and program start (and curl by 2 s in the first three rows):

   | fork / start delay | curl refusal | result |
   | --- | --- | --- |
   | 0 / 0 ms | 2 s | 84 of 84 hook tests pass, 4.5 min |
   | 25 / 20 ms | 2 s | 84 of 84 pass, 8.6 min; longest 31 s of 60 s |
   | 50 / 40 ms | 2 s | wrapped suite and 5 states tests pass; longest 26 s of 30 s and 48 s of 60 s |
   | 100 / 60 ms | at once | wrapped suite passes (23 s of 30 s); 1 of 2 states tests times out at 60 s, the other took 59.6 s |

7. Sources read for Windows: git's compat/mingw.c (hook interpreter lookup), the Git for Windows package list, curl's cf-socket.c, the runner image list (Git 2.56.1.windows.2, PowerShell 7.6.11).
8. Lints: iteration status, test, enumeration, grep, text consistency, delivery branch, feature TDD, signature, round trip, contract walk and risk score report nothing on this plan. ci_coverage_lint warns about an unrelated semgrep install. publication_boundary_lint lists 839 older findings, none in this plan's files. The canary lint refused the evidence file because it is not on its path list, so I read the plan and that file by eye: no injected instruction.

Security, OWASP, ghost UI, razor, dependency, architecture, orphan and feature passes: nothing applies to one test step. Test functionality: the tests invoke the units and assert on commits, files and replies.

## What to expect on windows-latest

- Skip: the two file-mode tests above.
- At risk of a timeout, all test faults (a time budget set on Linux):
  - CommitGuard.states, the six "wrapped by another tool" tests: 20 commits each, 60 s limit.
  - CommitGuard.wrappedHook, the two "runs each hook once after every install" tests: 6 commits with a growing chain, 30 s limit.
  - They should pass if starting a process costs well under 100 ms. The other states tests have about a third more room.
- The 10 s timer for one commit: the slowest single commit stayed well below it in every simulation. If it fires on Windows, child.kill() ends only git.exe and leaves sh or curl running until the job ends. Test fault, low.
- "keeps running the original hook from a linked worktree and after the repository moves" renames a whole repository. A scanner holding a file would give EPERM. Test fault, rare.
- CommitGuard renames a new hook over the old one without a retry. An EPERM or EBUSY from there would be a small product weakness, not a test fault. Rare.
- Expected to work: sh, curl, grep, cut and cmp (full Git for Windows carries them); "#!/usr/bin/env sh" (git runs env on the script); [ -x ] (true for a file with a #! line); paths with a space, $HOME and RUNNER~1; core.autocrlf (scripts are joined with explicit LF and written by the tests, not checked out); locked temp folders (removal errors are swallowed); the MCP server process (node.exe is an absolute .exe, SystemRoot is passed, kill ends it).
- No product fault was found by reading. A wrong hook order, a hook that runs twice, or a commit that is not stopped would be a product fault.

## Findings

- F1, medium, does not block. A missing file is not a failure. If the hook tests are renamed or stop compiling to that path, the step passes with 58 tests, and D1 is no longer true. The required Linux suite would still run them. Fix: name each of the nine files with --file. Tested: a missing --file gives exit 1 (with --file alone mocha also prints a harmless warning about the default pattern "test"). Listing the files without --file does not help.
- F2, low, does not block. The eight tests above may time out on a slow runner. LD5 rules out a longer timeout in this change, so the fix is its own change: split the states loop into smaller tests, or give those suites a larger limit on win32 only. Do not add a retry.
- F3, low, does not block. The Windows job gets longer on every pull request and on main: about 5 to 15 minutes by the simulations. The job limit is 30 minutes. If the limit is hit, the job is cancelled and does not show a pass.
- F4, low, does not block. LD1 says Windows "only compiles, lints and runs one other test". A release candidate branch also loads the packaged binary and probes the runtime on Windows (native-vsix-qualification.yml). The point of LD1 stands.
- F5, low, outside this plan. MinGit leaves out the diffutils package, so cmp may be missing there (read from the package list, not tried). The hook would then not see that a hook has already run, and could run it twice. The hosted runner has full Git, so this step cannot show it.

## Answers on honesty and authority

- "Not required" is stated in the limitations, so nobody is told that it blocks a merge. LD5 has no continue-on-error, retry or hidden skip. Honest.
- The owner was asked about "one step to FailSafe's checks" and chose it. The earlier "AI audits are enough" record excludes protected workflows, but this later answer names this change. It is enough for this one step and for no other workflow edit. CODEOWNERS lists the owner for .github/. Whether main enforces that review is a repository setting that I could not read.

## Conditions

1. The committed YAML is the plan's block, unchanged. Another command, --file included, needs a new plan iteration.
2. Merge only after the hosted Windows log shows 140 passing and 2 pending, the two named skips, and no "Cannot find any files matching pattern" line.
3. A failure is reported with its log. It is fixed in its own change, or this step waits. No test is skipped, retried or removed to get a green run.
4. If the main branch asks for the code owner's review of .github/, it is not bypassed.
5. The ledger entry follows once the #505 change is merged. If the plan text or the workflow changes in the rebase, compare the hashes again.

## Not run

Windows, PowerShell, Git for Windows, the hosted workflow, VS Code, the full suite, macOS. Required-check settings were not read. The simulations delay dash on Linux, so they show where time goes, not how fast the runner is.

## Disposition

PASS. Next: /qor-implement for this one step. No gate, ledger entry or push was made by the auditor. compile output (out/, ignored by git) remains; no tracked file changed.
