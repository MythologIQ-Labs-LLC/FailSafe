# AUDIT REPORT

**Date**: 2026-12-03
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), post-seal amendment audit
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 4, sha256 4f852d3846effc3d9534465970a58b994b1099a2880308bd57cac8ec3893a7ff, verified; supersedes iteration 3 7f5c938d...)
**Branch / head**: local `pr723/fix-719-publication-scope` at f123676a8c176e703dec086f1b2ef6ea232fd7c8 (plan commit); parent 215f8dd9fde0225d8a7d2fbf5e6b4a44629d6362 (pushed sealed head, #1065); origin/main ad94b9dd5ee299eb05659f19a678dacb918e5ea9
**Session**: `2026-12-03T1651-b6fe26` (plan #1066, chained from seal #1065)
**Risk Grade**: L3
**Mode**: solo, by a fresh-context Judge that did not write the plan. Every claim below was re-run on the Judge's own fixtures, not taken from the plan's evidence logs.

## Verdict: PASS

### Summary

Codex P1 4791182643 is real, and LD14 closes it. On git 2.55.0.windows.3, the 215f8dd9 pre-consent `status` starts `git status --porcelain=2` inside every initialized submodule that a selector reaches. It then runs that submodule's own clean filter, recursing into nested submodules. `--ignore-submodules=all` stops the superproject from starting any child process, for every selector shape tested. The plan's sweep of pre-consent Git invocations is complete. No other pre-consent path enters a submodule or runs a repository-configured program. Excluding a gitlink keeps the consent contract intact and fails closed: nothing outside the listed files can be committed or published. The planned tests D6, D7, F2 and F8 (f) are functionality tests. They are red on 215f8dd9 and green after LD14, and the fixture works on Windows. The records verify.

## Step 0 and preflight

| Check | Result |
|---|---|
| Plan hash (LF) | 4f852d38... = claimed = `plan.json` / `plan-iter4.json` `plan_sha256` = #1066 Content Hash. `plan.json` is byte-identical to `plan-iter4.json`. `supersedes_plan_sha256` is 7f5c938d.... |
| #1066 chain | SHA256(4f852d38... \| #1065 d0f7e52c83c2...) = 8a672c800943edb0bff31629ae960dd87b58fcea76393cc3b2ea8d78b8de8684, recomputed. #1060-#1066 previous-hash links intact. |
| Gate | `validate_gate_artifact plan plan-iter4.json` OK. `gate_provenance.verify_sidecar` on plan-iter4.json, plan.json and audit.json: payload_ok, hmac_ok. `verify_session_artifacts` []. |
| `governance-health --profile skill-entry` | all OK |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean, rc 0. Full-history `verify` reports only the disclosed pre-anchor residuals (#113-#236 duplicates, #340, #382). |
| `npm run test:citation-parity` | rc 0 (56 tracked plans) |
| Ledger text | lines added at #1066 are ASCII |

## Finding reproduction (Judge fixture, independent of the plan's script)

Fixture: a superproject `super` with `d/keep.txt`, a new `d/new.txt`, and four submodule shapes:
- `d/sub`: absorbed gitdir, initialized.
- `d/sub/inner`: a nested submodule.
- `d/olds`: old-style `.git` directory submodule.
- `d/uninit`: registered but deinitialized.

Each initialized submodule's own config defines `filter.ev.clean` (marker plus `cat`) and a program-valued `core.fsmonitor`. Each also gets an executable `post-index-change` hook. The superproject config names no filter, so the guard is only `--no-optional-locks -c core.fsmonitor=false`. Before each probe, `a.txt` is touched in all three initialized submodules. Child processes were counted from `GIT_TRACE` `run_command`/`start_command` lines.

| Selector | 215f8dd9 argv: children / marker | with `--ignore-submodules=all` |
|---|---|---|
| `d`, `d/`, `./`, `.` | 20 / olds, sub and sub/inner filters ran | 0 / none; output `?? d/new.txt` only |
| `d/sub`, `d/sub/` | 14 / sub and nested inner filters ran | 0 / none |
| `d/olds/` (.git dir) | 6 / olds filter ran | 0 / none |
| `d/sub/a.txt`, `d/sub/inner/`, `d/sub/inner/a.txt` | 0 / none | 0 / none |
| `d/uninit/` | 0 / none | 0 / none |
| moved gitlinks (`d/sub`, `d/olds` HEAD advanced): `d/`, `./`, `d/sub/` | 8-12 / filters ran; ` M d/olds`, ` M d/sub` reported | 0 / none; gitlinks not reported |
| `./` with `-c submodule.recurse=true -c status.submoduleSummary=true -c submodule.d/sub.ignore=none` | - | 0 / none |
| `./` with `.gitmodules` `ignore=none` and `update=!cmd` | - | 0 / none |

The submodule-local fsmonitor and hook never fired in either column. Command-line `-c core.fsmonitor=false` reaches the child through `GIT_CONFIG_PARAMETERS`, and `--no-optional-locks` prevents the index write. That matches the plan's analysis: only filter driver names defined solely in the submodule escaped.

Unit level, on the compiled tree (`out/`, source unchanged since 9afcac2f), with a scratch copy patched only at the status argv:

| Call | 215f8dd9 | patched (LD14) |
|---|---|---|
| `snapshotExactSelection(['d'])`, `(['d/'])` | marker; refuse `selected path is a symlink or not a regular file` | no marker; ok, exactly `d/new.txt` (`??`) |
| `(['d/sub'])`, `(['d/sub/'])`, `(['d/olds'])` | marker; refuse `status includes a file outside the selection` | no marker; ok, `files: []` |
| `(['d/sub/a.txt'])` | no marker; ok `[]` | same |
| `runGovernedCommitFlow(['d/sub'])` | marker; noop `outside the selection` | no marker; noop `directory selection has no verifiable changed files`; confirm never called |
| `runGovernedCommitFlow(['d'])`, No | marker; noop (refused) | no marker; prompt lists only ` • d/new.txt (??, 100644, blob 3e757656cf36)` |
| `runGovernedCommitFlow(['d/sub/a.txt'])` | noop `incomplete or duplicated` | same |

This confirms the plan's red/green table for D6 and D7, the stated refusal texts, and the `incomplete or duplicated` outcome for a file inside a submodule.

## Pre-consent invocation sweep (independent enumeration)

Pre-consent code paths:
- `offerGovernedCommit` (`bootstrapServers.ts:52-89`): `statusPaths`, then `runGovernedCommitFlow` up to `deps.confirm`.
- `runGovernedCommitFlow` calls `architectureNote`, `prepareDirectorySelection` / `prepareExactFileSelection` and `readPublicationScope`.
  - `describeAffectedArchitecture` accepts `git` and never calls it (`affectedArchitecture.ts:8`, `:172-173`).
  - `organizeWorkspace.ts` spawns nothing.

The Judge's list matches the plan's 12 rows exactly:
- `config --get-regexp ^filter\.`
- `ls-files -z` (missing path only)
- `rev-parse --is-inside-work-tree` and `--show-prefix`
- the snapshot `status`
- `hash-object --no-filters` (only after `lstat` proves a regular file)
- `ls-files --stage` (win32)
- `statusPaths` `rev-parse --show-prefix` and `status --ignore-submodules=all`
- `remote get-url origin`, and `remote get-url --push --all origin` (`githubPushBinding.ts:28`)
- `check-ref-format` x2
- `rev-parse --verify --quiet` x3

A recorded Yes-run on the patched tree logged exactly this pre-consent sequence. Traced separately, `ls-files` (gitlink, missing path inside a submodule, `submodule.recurse=true`), `ls-files --stage`, `hash-object --no-filters` and `rev-parse` each started 0 children. Only row 5 entered submodules. No missed path.

## Behaviour change: silent exclusion of gitlinks (question 3)

- **The owner sees exactly what is published.** The consent prompt lists exact files with state, mode and blob. An excluded gitlink is not listed, and the Judge confirmed it is never committed.
  - Judge Yes-run, `['d']`, moved `d/sub` and `d/olds`: the commit contains only `d/new.txt`. `ls-tree HEAD d/` shows both gitlinks at their prior HEAD values.
- **A staged gitlink inside the selected directory fails closed after consent.** Judge run: `git add d/sub`, then the same Yes flow. Result: noop `pre-existing staged changes require manual review` (`governedCommit.ts:113`, `--ignore-submodules=none`), and HEAD is unchanged.
- **A gitlink cannot reach the commit through later steps:**
  - staging uses only the exact manifest paths (`add -A -- :(literal)<file>`);
  - `outsideSelection` runs with `--ignore-submodules=none` (`governedCommit.ts:155-157`);
  - the staged-row regex accepts only 100644/100755 (`governedCommit.ts:173`);
  - LD3 compares the commit's base-relative paths against the approved files.
- **The pre-215f8dd9 refusal of a moved gitlink was never a safe control.** It fired only after the submodule's program had already run (Judge rows above). `--ignore-submodules=dirty` would keep the moved-gitlink report without a child process, but it would still drop dirty submodule content. The plan's choice of `all` matches `statusPaths`, which already keeps submodules out of the offer. Fail-closed is preserved: the outcome is refusal or a narrower file set, never wider publication.
- **The limitation is disclosed.** It appears in the plan's Boundaries and is committed to the contract (`governed-commit-pr.md:98` residual clause and the `:136` rewrite).

## Security Pass (L3)

- [x] No placeholder auth logic, no hardcoded credentials, no security stubs.
- [x] No program runs before consent. LD14 is pinned by D6 and D7 (marker), F2 (every recorded status carries the flag) and F8 (f) (a status without the flag is a violation).
  - The allowlist prefix ends in `--`, so any later override token can only be a pathspec.
- [x] No existing guard is weakened.
  - No `-c` is added, and the F2/F8 exact-value set is unchanged.
  - F8 (a)-(c) still fail on the `-c` value.
  - Post-consent `--ignore-submodules=none` checks are untouched.
- [x] `protocol.file.allow=always` is command-scoped to the fixture's `submodule add`. Judge Node probe on this host: without it, `submodule add` from a forward-slash absolute path is refused. With it, the add succeeds and the repository config holds no `protocol` key afterwards. It is never part of a pre-consent argv.

## OWASP Top 10 Pass

A03: argv-only Git, literal pathspecs. A04: fail-closed (refuse, or a narrower list). A05/A08: no change. No violation.

## Ghost UI Pass

The prompt's file list is the enforced manifest. No new UI. No violation.

## Section 4 Razor Pass

| Check | Limit | Plan | Status |
|---|---|---|---|
| `governedCommitSelection.ts` | 250 | 238 -> at most 240 | OK |
| `snapshotExactSelection` | 40 | pre-existing 118 lines (114-231, Judge-measured), growth at most 1; disclosed | OK (pre-existing; same treatment as `commitPushOpenPr` at #978) |
| `governedCommitDiscovery.test.ts` | 250 | 175 -> at most 250; helper at most 20; test bodies at most 40 | OK (tight; see N3) |
| flow realGit test / `preConsentAllowlist.ts` | 250 / 120 | 161 / 83, caps stated | OK |
| nested ternaries / nesting | 0 / 3 | none added | OK |

## Test Functionality Pass

| Test | Invokes unit? | Fails on 215f8dd9? | Non-vacuous? |
|---|---|---|---|
| D6 | `snapshotExactSelection` | yes (marker; refusal instead of the one-file manifest, Judge-reproduced) | precondition runs the 215f8dd9 argv directly and requires the marker and ` M vendor/sub`, so a host where Git never enters the submodule fails instead of passing |
| D7 | `runGovernedCommitFlow` | yes (marker; `outside the selection`, Judge-reproduced) | asserts confirm never called, the marker absent, and the prompt's exact single file line |
| F2 | flow, `preConsentViolations` | yes (old argv lacks the flag at token 5) | the new prefix must be seen |
| F8 (f) | `preConsentViolations` | red against the old prefix (shown in a scratch copy, per plan) | positive control is the recorded F2 log |

Windows and Git Bash: the marker program is node through `process.execPath` (already used by D1). Paths are forward-slash. Touching `a.txt` makes the submodule entry stat-dirty, so the filter runs (Judge fixture, this host).

## Dependency / Workflow / Macro architecture

- No new package and no `.github/workflows/**` change.
- No new `no-bare-git` or `no-bare-exec` entry.
- The test-only allowlist stays in `src/test/shared`. PASS.

## Feature Test Coverage Pass

The FX885 row added for `governedCommitDiscovery.test.ts` carries a behavioural descriptor. PASS.

## Infrastructure Alignment Pass

LD14's evidence greps were re-run against 215f8dd9 and match:
- selection `:132` status argv;
- governedCommit `:318` `--ignore-submodules=all`;
- allowlist `:29`;
- contract residual count 1 (`governed-commit-pr.md:136`).

The only anchor into `governedCommitSelection.ts` is `:43-58`, which stays above the edit. PASS.

## Publication boundary

`qor.scripts.publication_boundary_lint.collect_findings` (no_git) on `git archive` trees:
- Totals: 215f8dd9 729, f123676a 729.
- Added files (four evidence files, `plan-iter4.json` and its provenance): 0 findings.
- Every modified file keeps its count. The only per-finding differences are two line shifts inside the plan (`acme/repo` 240 -> 246, `acme/repo.git` 69 -> 75).

A scan of the f123676a added lines and commit message for drive-rooted or home paths, AppData, and owner name or e-mail terms: 0 hits. PASS.

## Notes (non-blocking; for the implement and seal Judges)

- **N1 (D7 fixture independence).** `setup()` runs per test. D7's second half needs its own `vendor/new.txt`, and the implementation must create it there, not rely on D6.
- **N2 (exclusion visibility).** The prompt does not name excluded gitlinks. This is acceptable under the exact-file consent contract, which was verified above. The implement Judge must confirm that the `governed-commit-pr.md:98` residual clause and the `:136` rewrite land as stated, with FX1003-resolving anchors.
- **N3 (Razor margin).** `governedCommitDiscovery.test.ts` has about 75 lines of headroom for the helper plus D6 and D7. Any overage is a declared deviation in the implement report, not a silent cap change.
- **N4 (F8 (f) red proof).** Record the scratch-copy command and output in the implement report. Do not restore the old prefix in the tree.
- **N5 (`statusPaths` argv).** It is not in `PRE_CONSENT_PREFIXES` because F2 records only the flow. This was true at the #1065 seal and is unchanged; `statusPaths` is already submodule-inert (sweep row 8).

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

PASS. The next phase is `/qor-implement` Phase 4 only: tests and the allowlist first, red run on the 215f8dd9 source, then the single-token source edit, contract and FX885, then the full CI Commands. Owner items O1-O3 remain merge-admission conditions, and this verdict does not grant them. Not pushed.
