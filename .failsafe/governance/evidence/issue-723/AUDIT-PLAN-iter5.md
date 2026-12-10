# AUDIT REPORT

**Date**: 2026-12-03
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), post-seal amendment audit
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 5, sha256 4b4a9a5ee10846c759f7a6129bb6672716c448490256c531b4af726dbedeea5e, verified; supersedes iteration 4 4f852d38...)
**Branch / head**: local `pr723/fix-719-publication-scope` at f31df8f6 (plan commit); parent d7877bbc (pushed seal #1083, chain 1b8a3bac...)
**Session**: `2026-12-03T1651-b6fe26` (plan #1084, chained from seal #1083)
**Risk Grade**: L3
**Mode**: solo, by a fresh-context Judge that did not write the plan. The previous plan and audit both missed a pre-consent fsmonitor path, so every "keep" row was re-probed on the Judge's own hostile fixture, and every LD16 claim was re-measured against Git's behavior.

## Verdict: VETO

### Summary

LD15 is correct and sufficient. On the Judge's fixture, which configures every program-running setting available to a repository config, only the Windows cached-mode lookup starts a program before consent. With the LD15 argv, the whole pre-consent flow starts no child process. LD17 is a sound behavior-preserving split. The records verify.

LD16 is wrong on Windows, the primary host. It keeps the cached index mode on win32 whatever `core.filemode` says. Git for Windows with `core.filemode` true, or unset, stages the stat mode, and that mode never carries an executable bit. A content-only edit of a tracked 100755 file is therefore approved as 100755 and staged as 100644. The run then refuses with `staged executable mode differs from approved file`, after `checkout -b` and `git add`. That is the reported Codex P2 failure, still present on Windows. It falsifies the plan's own claims ("This is Git's own rule", "LD16 removes the reported false trigger", DoD D1 "on every `core.filemode` setting"). The reviewer asked for the rule "regardless of platform".

## Step 0 and preflight

| Check | Result |
|---|---|
| Plan hash (LF) | 4b4a9a5e... = claimed = `plan.json` / `plan-iter5.json` `plan_sha256` = #1084 Content Hash; committed blob has 0 CR. `plan.json` byte-identical to `plan-iter5.json`; `supersedes_plan_sha256` 4f852d38... |
| #1084 chain | SHA256(4b4a9a5e... + "\|" + 1b8a3bac...) = d4a7c503266e92dca937fbd88e2570c7ef41c8acfde157c5d00e44966b01e140, recomputed with `ledger_hash.chain_hash` |
| Gate provenance | `verify_sidecar` plan-iter5.json and plan.json: payload_ok, hmac_ok |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean (only the disclosed pre-anchor residuals #236, #340, #382) |
| `npm run governance:ledger-fork` | rc 0 (1102 entries) |
| `npm run test:citation-parity` | rc 0 (58 tracked plans) |
| `governance-health --profile skill-entry` | all OK |
| Publication boundary (`collect_findings`, `git archive` trees, no_git) | d7877bbc 728, f31df8f6 728; identical finding strings; 6 added files, 0 findings |
| Added lines (d7877bbc..f31df8f6) | 0 non-ASCII bytes; 0 local-path or owner-identifier hits. The plan's 12 non-ASCII bytes are pre-existing bullet characters inside quoted test strings. |

## Probe 1: hostile pre-consent fixture (Judge-built, Git 2.55.0.windows.3)

Fixture (repository config unless noted), with the marker being a node script that appends its argv to a file:
- `core.fsmonitor` (hook version 2);
- clean, smudge and process filters with `required=true`;
- `core.pager` and `pager.<cmd>` for every pre-consent command;
- `diff.external`, plus textconv and command for a diff driver;
- `core.hooksPath` holding every documented hook name, plus config-based `hook.mk.command` for post-index-change, reference-transaction, pre-commit, post-checkout, pre-auto-gc and fsmonitor-watchman;
- `core.sshCommand`, `credential.helper`, `gpg.program`, `gpg.ssh.program`, `core.askPass`, `core.editor` and `sequence.editor`;
- `remote.origin.uploadpack` and `receivepack`, `core.alternateRefsCommand` and `uploadpack.packObjectsHook`;
- aliases `status`, `ls-files` and `config`;
- `gc.auto=1`, `maintenance.auto`, `core.untrackedCache` and `core.splitIndex`;
- an attacker config reached through `include.path` and through `includeIf` `gitdir:`, `onbranch:` and `hasconfig:remote.*.url:`, carrying its own `core.fsmonitor`, pager and a second filter driver.

The fixture ran in two layouts: a plain `.git` directory, and a `.git` file pointing at a separate gitdir (`--separate-git-dir`). Before each invocation a tracked file is edited and touched. Children are `run_command`/`start_command` lines under `GIT_TRACE=1`. Results were identical in both layouts.

| # | Invocation | rc | children | marker |
|---|---|---|---|---|
| 01 | `config -z --name-only --get-regexp ^filter\.` | 0 | 0 | none (lists drivers from includes: inc, mark) |
| 02 | `-c core.fsmonitor=false ls-files -z -- :(literal)<missing>` and `<dir>` | 0 | 0 | none |
| 03 | `rev-parse --is-inside-work-tree` | 0 | 0 | none |
| 04 | `rev-parse --show-prefix` | 0 | 0 | none |
| 05 | `[guard] status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all --` (dir and file selector) | 0 | 0 | none |
| 06 | `hash-object --no-filters --` (tracked, untracked) | 0 | 0 | none |
| 07 | `ls-files --stage -z -- :(literal)<path>` (d7877bbc) | 0 | 2 | **fsmonitor (included config)** |
| 07' | `[guard] ls-files --stage ...` (LD15), tracked and untracked | 0 | 0 | none |
| 08a | `[guard] rev-parse --show-prefix` (statusPaths) | 0 | 0 | none |
| 08b | `[guard] status --porcelain=v1 -z --ignore-submodules=all -- .` | 0 | 0 | none |
| 09 | `remote get-url origin` | 0 | 0 | none |
| 10 | `remote get-url --push --all origin` | 0 | 0 | none |
| 11 | `check-ref-format refs/heads/...` | 0 | 0 | none |
| 12a-c | `--no-replace-objects rev-parse --verify --quiet` origin base, HEAD, new branch | 0/0/1 | 0 | none |
| 13 | `config --type=bool --get core.filemode` | 0 | 0 | none |
| 13' | `[guard] config --type=bool --get core.filemode` | 0 | 0 | none |
| V | `git --version` (trustedGit probe, in the hostile cwd) | 0 | 0 | none |
| C1 | control: unguarded status | 128 | 4 | fsmonitor, process filter |
| C2 | control: unguarded `ls-files` | 0 | 2 | fsmonitor |
| C3 | control: `-c core.fsmonitor=false` status only | 128 | 2 | process filter |
| C4 | control: fsmonitor and filters blanked, index write allowed | 0 | 4 | config hook and hooksPath `post-index-change` |
| C5 | control: `checkout -b` (post-consent) | - | - | config hook, post-index-change, reference-transaction |

The controls prove that fsmonitor, filters, config-based hooks and hooksPath hooks are all live in this fixture. Command-line `-c core.fsmonitor=false` overrides an fsmonitor set by any include. Further probes:
- With `core.fsmonitor=true` (Git for Windows built-in daemon), rows 03, 04, 06, 09, 12b, 13 and the guarded lookup start 0 children; only the unguarded lookup starts 2.
- A dubious-ownership repository (`GIT_TEST_ASSUME_DIFFERENT_OWNER=1`) fails `rev-parse` with rc 128, so the flow refuses (`not a verified Git worktree`).
- Aliases cannot shadow the builtins used here.

**End-to-end, compiled d7877bbc flow** (`runGovernedCommitFlow`, recording PATH runner with `GIT_TRACE` per call, GitHub-shaped origin so the LD7 reader runs completely, consent answered No): the sequence is rows 03, 04, 01, 05, 06, 07, 06, 07, 09, 10, 11 x2, 12a-c. Only row 07 starts children (2 per file), and the marker records the included fsmonitor twice: F1 confirmed. With only row 07 rewritten to the LD15 argv, every call starts 0 children and there is no marker. With an exact-file selection that includes a deleted tracked file (row 02 runs twice), the result is the same. **No pre-consent program execution remains after LD15. The plan's table is complete.**

## Probe 2: LD16 against Git's semantics

Repository with tracked `a.txt` at 100755 (via `update-index --chmod=+x`); content edit; `git add`; staged mode read back. Native Windows:

| `core.filemode` | `config --type=bool --get` | rev-parse rc | `git add` stages |
|---|---|---|---|
| true, yes, on, 1, 2, -1 | `true`, rc 0 | 0 | **100644** |
| false, no, off, 0, empty | `false`, rc 0 | 0 | 100755 |
| unset | empty, rc 1 | 0 | **100644** |
| maybe, garbage | empty, rc 128 | 128 | n/a (every command fails) |

The read itself matches Git's boolean parsing for every value, and invalid values are already refused upstream, as the plan says. Includes, `includeIf onbranch:`, worktree-scoped config (`extensions.worktreeConfig` with `config --worktree`) and `GIT_CONFIG_COUNT` are honored by `config --get` exactly as `git add` honors them. The read runs nothing (rows 13 and 13').

**V1 reproduction, compiled d7877bbc flow, native win32** (the win32 branch is unchanged by iteration 5). Fresh repository, tracked `run.sh` at 100755, content edit, flow answered Yes:

| `core.filemode` | prompt | result | after |
|---|---|---|---|
| true | `run.sh ( M, 100755, ...)` | `noop`, `staged executable mode differs from approved file; ... (inspect index)` | branch `fix/organize-20261203120000` checked out, `run.sh` staged 100644 |
| unset | same | same | same |
| false | same | `committed`, mode 100755 | clean |

Node `fs.lstatSync` on Windows reports no executable bit (observed 100644 for tracked 100755 and new files), and Git for Windows' stat does the same. On win32 the "observed bit" branch of LD16 therefore yields exactly what Git stages when filemode is trusted. The correct rule is LD16 without the win32 exception.

Attacker angle: no value can make the snapshot approve a mode that is then committed. The post-consent verifier compares the staged mode with the approved mode exactly and refuses (`governedCommit.ts`, `stagedEntry.mode !== file.mode`). The `config` read is safe: include and includeIf conditions evaluate config only and start nothing.

## Findings

### V1 (blocking, specification-drift and coverage-gap): LD16 keeps the cached mode on win32 regardless of `core.filemode`

- Plan text: LD16 "The cached index mode is used ... when `process.platform === 'win32'` (unchanged) **or** Git reports `core.filemode` false" and "This is Git's own rule". Limitations line 24: "LD16 removes the reported false trigger". Post-consent section: "makes the approved mode equal the staged mode for content-only edits on every filemode setting". DoD iteration 5 D1.
- Reality (Probe 2): Git for Windows with `core.filemode` true or unset stages 100644 for a content edit of a tracked 100755 file. The plan approves 100755, creates and checks out the branch, stages the file, then refuses. This is Codex 4793033569's failure mode on the primary host. `core.filemode=true` occurs on Windows in practice, for example in a repository initialized by WSL or Linux Git on an NTFS volume.
- No test catches it. M2 is "green on native win32" only because its fixture sets filemode false. M3 skips win32 by design. F2's expected-seen filter encodes the exception.

**Required for PASS (minimal remedy):**
1. LD16 applies on every platform. When the status lists at least one path, read `[...guard, 'config', '--type=bool', '--get', 'core.filemode']` on every host:
   - `false`: the cached index mode (LD15 argv; untracked files 100644);
   - `true` or unset: the observed bit;
   - anything else: refuse `Git file mode could not be verified`.
   Delete the `process.platform === 'win32'` condition. State in LD16 that on win32 the observed bit is always 100644 (Node and Git for Windows expose no executable bit), which is what Git for Windows stages when filemode is trusted. Cite this report's matrix.
2. Add M4 (native win32 and every host): `core.filemode=true`, tracked 100755 file, content edit, flow answered Yes. The prompt names `100644` and the result is `committed` with mode 100644. On d7877bbc it is red natively on Windows (`noop`, branch created, staged 100644). On POSIX, set the file's disk mode to 0644 so the assertion is host-independent.
3. M3's injected passes run natively on win32 (remove the skip). F2 expected-seen: the filemode read on every platform, and `ls-files --stage` iff the fixture reports filemode false.
4. Update probe row 13 ("every host"), the limitation at line 24, the Post-consent disposition, DoD D1 and the planned contract sentence. The red-first protocol gains M4 in step 1 (native red), and the override step stays for M2.

### Notes (non-blocking; carry into the amended plan)

- **N1** (LD16 residual, disclose): a conditional include such as `includeIf "onbranch:fix/**"` can change `core.filemode` between the snapshot (on the base) and `git add` (on the new branch). Measured: the snapshot reads `false`, the value after `checkout -b` is `true`, and the file is staged 100644. The result is a refusal after staging, which fails closed. The limitation's wording "a genuine change between consent and staging" should also name branch-dependent configuration.
- **N2** (question 3, accepted): leaving the created branch and the staged files after a staged-index refusal is acceptable. It is pre-existing #715 behavior; the result is `noop` with `branch`, and nothing is committed or pushed. A rollback would itself mutate the repository after a failure, against LD10 and the iteration-1 non-goal. The planned line-98 residual clause suffices if it states that the new branch stays checked out with the selected files staged. No refusal text needs to change (LD17 keeps them byte-identical).
- **N3** (LD16 timing): "memoized per snapshot call" and "read once ... before any file is inspected" should be one statement. The read happens in `captureApprovedFiles` before the first `lstat`, not lazily inside `resolveApprovedMode`. M3 should also assert that no `hash-object` precedes the read.
- **N4** (Razor budget): lines 1-107 plus the stated helper maxima (40 + 15 + 20 + 40) plus `sameExactSelection` come to more than the 200-line file target. That is feasible at realistic sizes; the implement report must measure it.
- **N5** (fail-closed divergence): on POSIX with filemode false, a tracked symlink (120000) now present as a regular file refuses `Git file mode is untrusted`, where Git would stage 100644. Acceptable; no change required.
- **N6**: LD16's "exit 0 with empty output" branch cannot be reached with real Git (`--type=bool` always prints `true`/`false` on exit 0). It exists for mock tolerance, and the post-consent verifier backstops it. Acceptable.
- **N7** (out of scope): a `.git` file, `include.path` or `core.hooksPath` naming a network share makes every Git invocation touch that share, including VS Code's own Git. It is not program execution and was not probed with a network target. This is environmental, not specific to this plan.

## Confirmations

- **LD15**: correct and sufficient (Probe 1). The allowlist rule (`status`/`ls-files` must carry the exact `core.fsmonitor=false` pair; any other `-c` value is a violation) catches the d7877bbc lookup and the F8 (g)/(h) shapes. Row 02 already complies. `statusPaths` remains outside F2, as recorded in audit #1081 N5.
- **LD17**: helper set and order preserve the d7877bbc sequence:
  - input check, the two `rev-parse` calls, selectors (row 02), guard, status, parse;
  - the empty-states early return before `realpath`;
  - per-file `lstat`, symlink check, `realpath`, containment, hash, then mode.
  Refusal texts are wrapped by the same `refuse()`. Lines 1-107 are untouched, so the FX1003 anchor `governedCommitSelection.ts:43-58` resolves; `:133` moves with the planned re-measurement. The new module is on the build path (selection, then governedCommit/Flow, then bootstrapServers, then main) and spells no `-c`. The Simplification Test answers all seven questions with a checkable equivalence proof (protocol step 3: unchanged suites and unchanged red cases).
- **Tests**: M1 is non-vacuous and red on d7877bbc. On win32 the Judge's end-to-end run created the marker from the snapshot; on POSIX no lookup runs and the mode is 100644. The M2/M3 red proof by a one-process `process.platform` override is sound:
  - the production branch is gated only by `process.platform`;
  - the PATH runner avoids `trustedGit`;
  - plain Mocha only, with the scratch file outside the repository, never committed.
  Under V1's remedy, M4 and M3 also gain native Windows red proofs. The existing suites listed as equivalence proof are appropriate.

## Required next action

Amend the plan (iteration 6) for V1 (items 1-4), fold in N1-N3, and re-run /qor-audit. No source edits until PASS.
