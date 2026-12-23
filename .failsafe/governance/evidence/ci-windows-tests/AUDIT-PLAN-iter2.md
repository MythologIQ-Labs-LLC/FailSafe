# GATE TRIBUNAL: run the commit hook and MCP client tests on Windows, iteration 2

- Tribunal Date (UTC): 2026-12-23T01:31:00Z
- Target: .failsafe/governance/plans/plan-ci-windows-hook-and-mcp-tests.md
- Target sha256: 6c16d73352314253daa79ecd038fbad31b1afb90e530ef02c8edecd1acfed1c7 (matches plan.json and plan-iter2.json; both payloads match their provenance hash)
- Supersedes: 9435c4dcbfaa291fd574b72ed23175625b1b0368b659a001c3dd92f77a6f6570 (iteration 1, PASS)
- Baseline: ef2d439c on 1aa2466f (main 8397e792 plus the #505 texts)
- Session: 2026-12-23T0034-830bd4
- Risk Grade: L2
- Auditor: a fresh-context AI subagent that wrote none of the plan and not the first audit. No person reviewed the plan or this audit.
- Human oversight: the owner's recorded answer "Help texts and Windows" allows one added test step in this workflow. Reading it as "override" of human review is the AI session's reading. This audit adds no human review.

## VERDICT: PASS

F1 of iteration 1 is closed: a named file that is missing now ends the step with exit code 1, before any test runs.
The folded block is one command line, equal to the command in CI Commands. The change is still one step and nothing else.
No finding blocks. Three small ones are listed. Nothing here was run on Windows or in PowerShell.

## Checks run (Linux, Node 22.24.0, npm 10.9.9, mocha 11.8.0, compiled tests in the lane's out/)

1. The step's exact command, taken from the parsed YAML: 142 passing, 0 pending, 0 failing, exit 0, 68 s on a shared machine.
2. F1:

   | case | exit |
   | --- | --- |
   | full list plus one missing file | 1, in under 1 s, no test run |
   | one of the nine renamed (states to statez) | 1 |
   | a folder in place of a file | 1 |
   | a file that throws when loaded | 1 |
   | a file with a failing test | 1 |
   | an existing file with no tests, or an empty file, beside a real one | 0 |
   | only a file with no tests | 0, "0 passing" |

   mocha's collect-files.js and run-helpers.js confirm it: each --file is resolved first, and any unmatched one leads to exit 1. Nothing there depends on the platform.
3. YAML: the plan's block appended to the workflow parses. Everything outside steps is equal, the 6 existing steps are equal, one step is added at the end with only name, if and run. The run value has 0 newlines, no double space, 557 characters, 9 different files. It is equal to the CI Commands line.
4. PowerShell, by reading: the runner gets one statement. npm 10.9.9's npx.ps1 takes that statement, drops the first word, joins the rest with spaces, calls node and exits with its exit code. The command has no quote, glob, dollar sign, backtick or comma. pwsh is not on this machine, so this was read and not run.
5. File list: the five CommitGuard*.test files are all that exist. The other four are exactly the files that the plan of #760 (plan-mcp-ignore-server-schemas.md, CI Commands) runs. All nine exist in out/.
6. Skips: two this.skip() calls in the nine files, both for win32, with the titles that the plan names. No .only. 142 less 2 is 140.
7. Default pattern: with --file alone mocha also looks for ./test. FailSafe/extension has no tracked file or folder of that name, so it only prints a warning.
8. Lints: iteration status, test, enumeration, grep and feature TDD report nothing.
9. The filed copy of the first audit is byte-equal to the original. The iteration 1 gate is kept. Only the plan, that copy and gate files changed since iteration 1.

No tracked file changed during these checks.

## Findings

- F1, low, does not block. A file that exists but defines no test still leaves the step green. LD4 claims only the missing file, so the text is true. The count of 140 catches it on this pull request, but not on a later one. The required Linux suite has the same limit. Smallest fix: none in the step; say it in LD4 in half a sentence.
- F2, low, does not block. "Eight hook tests make 6 to 20 commits each" is too low as a count. By the source, sixteen states tests make 16 to 20 commits each (60 s limit) and two wrapped-hook tests make 6 (30 s limit). Eight is the number most at risk in the first audit's simulation. Smallest fix: "eighteen hook tests make 6 to 20 commits each ..., eight of them most at risk".
- F3, low, does not block. Every green run now prints `Warning: Cannot find any files matching pattern "test"`. The plan does not say so, and condition 2 of the first audit forbids such a line. A reader of the log could take it for a fault. Smallest fix: say in LD4 that this one line is expected; condition 2 below replaces the old one.

Still open from iteration 1, not blocking: LD1's "only compiles, lints and runs one other test" leaves out the release-candidate workflow (old F4). MinGit without cmp (old F5) is outside this plan.

New with this iteration: a new CommitGuard test file is no longer picked up by itself. LD4 says so. It is a fair price for F1. The rest of the added text (LD3, LD4, the two limitations, the acceptance count) is true, apart from the count in F2. The 5 to 15 minutes are marked as an estimate.

## Authority

It is still exactly one added step in the workflow that the owner's answer names. No trigger, permission, action, secret or dependency changes. Making the check required is left to the owner.

## Conditions

1. The committed YAML is the plan's block, unchanged. Another command needs a new plan iteration. Wording fixes for F1 to F3 alone do not change the step, but they change the plan's hash, so record it.
2. Merge only after the hosted Windows log shows 140 passing and 2 pending, the two named skips, and no "Cannot find any files matching pattern" line except the one for "test". This replaces condition 2 of iteration 1.
3. A failure is reported with its log. It is fixed in its own change, or this step waits. No test is skipped, retried or removed to get a green run.
4. If main asks for the code owner's review of .github/, it is not bypassed.
5. The ledger entries follow at integration. If the plan or the workflow changes in the rebase, compare the hashes again.

## Not run

Windows, PowerShell, Git for Windows, the hosted workflow, VS Code, the full suite, macOS, a fresh compile. The first audit's timing simulations were not repeated. Required-check settings were not read.

## Disposition

PASS. Next: /qor-implement for this one step. The auditor made no gate, ledger entry, commit or push.
