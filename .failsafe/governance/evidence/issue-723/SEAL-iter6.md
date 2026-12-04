# SESSION SEAL - #723 governed commit publication scope, Phase 5 (plan iteration 6, LD15-LD17)

**Date**: 2026-12-04
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1), independent fresh-context Judge
**Session**: `2026-12-03T1651-b6fe26`
**Risk Grade**: L3
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 6, sha256 (LF) 0172950f169dafbc7add04ca5d624901dd42191c6a2de09809f90a12ff0d0b37. Records: plan #1145, audit PASS #1146, implement #1147. These are round-3 numbers; before the merge they were branch-local #1086-#1088.
**Target**: local `pr723/fix-719-publication-scope` at merge f0afb80c. Its parents are 0086e94d (the Phase 5 records) and origin/main 7312c2a93910d472d11bf2719186cb75670e36c8 (#742). Lane commits since the pushed sealed head d7877bbc: f31df8f6, ab309624, c0431fa6, c99eb90a (plan and audit records), 3744a3ac (tests), 6c6243f1 (LD17 refactor), 7ae8fcf9 (LD15 and LD16), 0bd36f2e (contract), 0086e94d (implement records) and f0afb80c (round-3 merge).
**Mode**: this Judge wrote none of the plan, audit, implementation, merge or records it verifies. Every claim below was re-run on this host with git 2.55.0.windows.3 and node 24.19.0.
- The first pass verified 0086e94d and stopped when origin/main moved from 33d3d2f6 to 7312c2a9.
- This pass verified the merge layer and re-ran the tests on f0afb80c.

## Verdict: PASS (Reality = Promise, with disclosures)

## Phase 5 against the plan (verified at 0086e94d; source unchanged by the merge)

The plan's Affected Files match `git diff d7877bbc..0086e94d` under FailSafe/ and docs/:
- **Source:** `governedCommitSelection.ts` (modified) and `governedCommitSelectionFiles.ts` (new).
- **Tests:** `governedCommitManifestMode.realGit.test.ts` (new), the flow suite and `preConsentAllowlist.ts`.
- **Contract:** `governed-commit-pr.md`.
- **Records:** FEATURE_INDEX FX885, Shadow Genome, ledger and index.

Out of scope and untouched: no workflow, dependency, no-bare-git or no-bare-exec change, and `governedCommitFlow.test.ts` (250 lines). Each commit touches only what its message claims.

`git diff 0086e94d f0afb80c -- FailSafe/extension/src` contains only main's changes:
- The merge tree equals `git merge-tree --write-tree 0086e94d 7312c2a9` outside the conflicted record and contract files and the new round-3 records.
- No Phase 5 file differs between 0086e94d and f0afb80c.

| Check | Result |
|---|---|
| LD15 | Cached-mode lookup `[...guard, 'ls-files', '--stage', '-z', '--', ':(literal)' + path]` (`governedCommitSelectionFiles.ts:146`); same 4096-byte, row-count and mode checks |
| LD16 | `[...guard, 'config', '--type=bool', '--get', 'core.filemode']` (`Files:63`), read once in `captureApprovedFiles` before realpath and the first lstat. false selects the cached mode; true or unset (exit 1) selects the observed bit; anything else refuses `Git file mode could not be verified`. The `process.platform` branch is removed. |
| New module | Imports are type-only (`GitRunner`, `ApprovedFile`) plus Node fs and path. It spells no `-c`, runs Git only through the injected runner, and is imported only by `governedCommitSelection.ts`. It is in the bundle built by build:package. |
| Razor | `governedCommitSelection.ts` is 198 lines (cap 200), with functions of 22, 8, 11 and 28 lines. `governedCommitSelectionFiles.ts` is 155 lines (cap 160), with functions of 20, 11, 14, 24, 13, 5 and 11 lines. Nesting is at most 3; there are no nested ternaries. Tests: M suite 135 (cap 200), allowlist 99 (cap 120), flow suite 172 (cap 250). |

## LD17 behavior equivalence (Judge harness)

The harness calls the compiled `snapshotExactSelection` with a recording PATH-Git runner on 14 real repositories:
- exact modified file, directory with modified, deleted and untracked files, a directory named without the trailing slash;
- an executable edit with core.filemode unset, false and true;
- a staged rename, a change outside the selection, no change;
- a named filter driver, a subdirectory cwd, more than 64 files, invalid input, an exact deletion.

For every Git call in each fixture it also re-runs with that one call answered `{1,''}`, `{0,'garbage'}` and `{0,''}`.

| Comparison | Result |
|---|---|
| d7877bbc vs 6c6243f1, native win32 | 243 records, byte-identical (argv sequence and result or refusal text; 13 distinct refusal texts) |
| d7877bbc vs 6c6243f1, under a one-process POSIX `process.platform` override | 210 records, byte-identical |
| d7877bbc vs 7ae8fcf9 | With the filemode read removed and the guard on `ls-files --stage` ignored, the argv sequences are equal in all 28 baseline cases. Results differ only by the LD16 mode changes. |
| Preservation suites (8 plain-Mocha files) | 133 passing at d7877bbc, 6c6243f1, 0086e94d and f0afb80c; identical test titles |

## LD15 hostile fixture (Judge, production `defaultGitRunner`, GIT_TRACE)

The repository config defines:
- core.fsmonitor in the repo config, in an include.path file, and in an includeIf `gitdir:` / `onbranch:` file (which wins);
- clean, smudge and process filters with `required = true` (both repo-level and included);
- core.hooksPath pointing at 17 hook names;
- pager, diff.external and textconv;
- sshCommand, editor and a credential helper;
- gc.auto and maintenance.auto.

Control: an unguarded `git status` starts 6 children and the marker records the included fsmonitor and the process filter.

| Tree | 16 runs: 8 selections (exact tracked, `docs/`, `docs`, executable, exact deletion, untracked root and nested files, mixed multi-selection), each as snapshot and as flow answered No |
|---|---|
| d7877bbc | 4-16 children and 2-8 marker lines per run (0 for the exact deletion, which reaches no lookup) |
| 7ae8fcf9 and f0afb80c | 0 children and no marker in every run |

## LD16 filemode probe (Judge, full flow answered Yes, production runner)

The probe covers 10 configurations x 3 files (a tracked 100755 file, a tracked 100644 file and a new file).

| Setting | f0afb80c (same as 7ae8fcf9) | d7877bbc |
|---|---|---|
| true, unset, `yes`, multi-valued false-then-true | committed; approved = committed = 100644 | tracked 100755 file: `noop` after branch creation and staging (approved 100755, staged 100644) |
| false, `0`, false via include.path | committed; tracked 100755 file approved = committed = 100755 | same |
| `maybe` | refused before any Git work: `not a verified Git worktree` | same |
| includeIf `onbranch:main` -> false; false with `onbranch:fix/**` -> true | tracked 100755 file: fail-closed `staged executable mode differs from approved file`, branch checked out, index 100644 (disclosed limitation); other files committed and matching | same refusal |

Totals at f0afb80c: 25 committed with approved = committed, 0 mismatches, 5 refusals as disclosed.

## Red and green (Judge, plain Mocha)

| Run | 3744a3ac (d7877bbc source plus tests) | 6c6243f1 (LD17 only) | 7ae8fcf9 |
|---|---|---|---|
| Native win32, M suite plus flow suite | exit 5: M1, M3, M4, F2 and F8 red; M2 and F1, F3-F7 green | identical output (timings and stack lines removed) | 12/12 |
| Judge's own scratch `--require` POSIX override (outside the repository), M suite | exit 3: M1, M2 (prompt 100644), M3 red; M4 green | identical | 4/4 |

The failure texts match `IMPLEMENTATION-iter6.md`:
- M1: marker created;
- M3: `ok:true`;
- M4: `noop` with `staged executable mode differs`, branch `fix/organize-20261203120000`;
- F2 and F8: the unguarded `ls-files --stage -z -- :(literal)a.md`.

## Disclosed deviations (rulings)

1. Line 28 replaced in place: ACCEPTED. The diff hunks are `-28 +28` and then nothing before line 108, and the other lines in 1-107 are byte-identical. FX1003 resolves `:43-58`, and eslint passes.
2. F8 red on the old source: ACCEPTED. Its positive control replays the real flow against the updated allowlist and fails on the same lookup as F2.
3. M2 under the override fails one assertion early: ACCEPTED. The prompt shows 100644; the root cause is the same.
4. Extra owned-files line in the contract: ACCEPTED. It is a documentation sync for the new module.
5. M suite uses a spawnSync PATH-Git runner under `setupGitEnv`: ACCEPTED. It still bypasses trustedGit as the override requires, and this Judge's probes cover the production runner.
6. Separate tests commit: ACCEPTED. It makes 3744a3ac exactly the d7877bbc source plus the new tests, which makes the red result reproducible.

## Merge f0afb80c (round 3), verified

| Check | Result |
|---|---|
| True merge | Two parents: 0086e94d and 7312c2a9. d7877bbc (pushed head) is an ancestor. Merge base 33d3d2f6. |
| Conflict scope | The automatic merge conflicts only in `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, GOVERNANCE_INDEX, META_LEDGER, PROCESS_SHADOW_GENOME, SHADOW_GENOME, SYSTEM_STATE and four contracts (`github-checks`, `governed-commit-pr`, `slack`, `teams`). The merge tree differs from the automatic merge only in those files plus `LEDGER-RECHAIN.md`, `rechain723-r3.py` and `branch-local-r3/*.appended`. Source files, including the auto-merged `bootstrapServers.ts`, `integration-contracts.test.cjs` and `no-bare-exec.test.cjs`, are the automatic merge result. |
| META_LEDGER | Main's file (7312c2a9, LF) is a byte prefix of the merged file. The lane's file equals the merge base plus a tail. All 19 rows were recomputed independently: each old Chain = chain_hash(content, old previous); the old entries link to each other; the new Previous/Chain run from main's #1128 seal cb8e27db to **78125a5021e1a8348dd8c96b854efbb154df3713d6507128e746165241bef8c6**. New numbers are #1129-#1147 (+59), the Content Hash is unchanged, and with number, Previous and Chain masked each block is byte-equal to its pre-merge text. All 19 rows of the round-3 table match. |
| SHADOW_GENOME | Main's file is a byte prefix of the merged file. The lane's #387-#392 are #415-#420 (+28). A numeric-token diff shows the only changes are the 6 headers and 7 in-entry citations: #1070->#1129, #1072->#1131, #1074->#1133, #1078->#1137, #1084->#1143, #1081->#1140, #1085->#1144. No branch-local number is left unremapped. This matches the table. |
| PROCESS_SHADOW_GENOME | Union: all 5 lines main added and all 4 lines the lane added are present. |
| GOVERNANCE_INDEX | All 25 lines main added are present. The lane's lines are mapped: 50 number citations and 8 chain-prefix occurrences, recounted by applying the map to every pre-merge lane line (all matched). No old prefix remains. |
| SYSTEM_STATE | All main lines are present. Main's Last Updated text is kept verbatim after "earlier, " (4104 characters equal). The new `## 2026-12-04` section and the lane's mapped section (9 numbers, 2 prefixes) are correct. |
| Contracts | With line numbers ignored, every line main added to the four contracts is present. Main's #742 edits there were line re-measurements. The moved anchors `slack.md:33`, `teams.md:33` and `governed-commit-pr.md:48/49/57` resolve. FX1003 91/91, citation-parity rc 0 (59 plans), strict doc_integrity PASS (standard tier, `terms` none). |
| Hash-bound records | The plan (0172950f) and `.agent/staging/AUDIT_REPORT.md` (= `AUDIT-PLAN-iter6.md`, d48e9bfb) are unchanged, so the intent lock still binds. `.qor/session/current` keeps the lane session. |

Record notes (non-blocking, carried to `MERGE-ADMISSION.md`):
- (a) In `github-checks.md` the check-publish row keeps the lane's `main.ts:266`, where main had re-measured it to `:263`. The anchor is at 263, inside FX1003's window.
- (b) The round-3 text says 9 GOVERNANCE_INDEX chain-prefix occurrences; the listed pairs and the file give 8. The content is correct.

## Tests at f0afb80c (this Judge)

| Suite | Result |
|---|---|
| `npm run compile`; `npm run build:package` | rc 0; rc 0 |
| `npm run lint` | 0 errors, 148 warnings (pre-existing); `eslint --max-warnings 0` on the 5 touched files rc 0 (at 0086e94d) |
| 8 preservation suites (plain Mocha) | 133 passing |
| M suite plus flow suite | 12/12 native; M suite 4/4 under the Judge's POSIX override |
| `npm run test:node` (fresh bundle) | 1616 tests, 1578 pass, 0 fail, 38 skipped (rc 0) |
| FX1003 | 91/91 |
| `npm run test:citation-parity` | rc 0 |
| `npm test` (vscode-test, Windows `tar` first on PATH) | default 6500 passing, 35 pending, 0 failing, census 612/612; architecture 19 passing, census 5/5; rc 0. M1-M4 and F1-F8 passed in the extension host. |
| `npm run test:ui` | 264 passed, 4 skipped, 0 failed |

At 0086e94d the same gate gave test:node 1346/1333/0/13, npm test 6504/35/0 and test:ui 264/4. The counts changed because main #742 changed the test suites. No failure occurred, so no comparison against main was needed.

## Ledger and gates

| Check | Result |
|---|---|
| Ledger recompute | #1083-#1088 at 0086e94d (content against files, chain links); #1129-#1147 at f0afb80c (above) |
| verify-ledger `--post-anchor --boundary 382` | post-anchor clean (rc 0) |
| governance:ledger-fork | rc 0 (1165 entries) |
| governance-health `--profile skill-entry` | 8/8 OK |
| intent lock | VERIFIED (`2026-12-03T1651-b6fe26`; plan 0172950f, audit d48e9bfb) |
| verdict_reconcile | 0 findings |
| feature_index_verify `--snapshot 2026-12-02T0439-1cb474` | rc 0: 823 / verified 783 / unverified 0 / n/a 40 |
| secret_scanner `--files` (files the lane adds or modifies relative to 7312c2a9) | the two pre-existing fake test credentials only (`githubPushBinding.security.test.ts:195`, `credentialConsumers.test.ts:26`); not allowlisted; owner decision |

Disclosed SKIPs as at the Phase 4 seal: seal_artifacts, seal_entry_check and gate_chain_completeness (ledger dialect; the equivalent proof is the chain recompute); version bump, CHANGELOG and tag (plan non-goal); spec fold none.

## Publication boundary (public repository)

`publication_boundary_lint` structural scan of `git archive` trees (no terms file):
- Totals: main 7312c2a9 724, merge f0afb80c 754, 0086e94d 728, d7877bbc 728.
- Every file present on main keeps main's count.
- The 30 extra findings are the accepted fictional fixture slugs in six #723 files: plan 2, `plan-iter1.md` 2, `plan-iter2.md` 2, `AUDIT-PLAN-iter3.md` 1, `implement/premigration-mock-suites.txt` 15, `implement/red-phase2-flow.txt` 8.
- Phase 5 added files carry 0. In 0086e94d against d7877bbc, findings only moved lines.

Identifier scan of the unpushed lane commits (`d7877bbc..f0afb80c --not 7312c2a9`; 10 commits):
- Scope: the messages plus the added lines of `git diff 7312c2a9 f0afb80c`.
- Searched for: drive-rooted and home paths, user and temp directories, AppData, worktree paths, and the owner's name, handle and e-mail terms.
- Result: 0 identifiers. The only matches are sentences that describe earlier scans or the word "scratchpad".
- Ledger additions are ASCII-only. Commit author metadata is the configured git identity, not committed text.

## Limitation accepted (unchanged #715 behavior)

A refusal by the post-consent staged-index verifier happens after `checkout -b` and `git add`. The new branch stays checked out with the selected files staged; nothing is committed or pushed. LD16 removes the reported false triggers. A genuine change, or branch-dependent configuration, still refuses fail-closed at that point (reproduced above). This is recorded in the contract residual and in `MERGE-ADMISSION.md`.

## Merge admission

Not merge-admissible. Open:
- owner items O1-O3;
- the #701/#723 and #699/#723 re-chain order (the #699 lane, PR #743, also re-chains locally to #1129 and later);
- further main movement past 7312c2a9 (round 4);
- ARCHITECTURE_PLAN drift (report only);
- exact-head CI;
- the two pre-existing fake test credentials;
- the gitlink owner note;
- the record notes above.

Codex 4793033550, 4793033562 and 4793033569 are remediated in code; their threads are not resolved by this seal.

## Disposition

Sealed on the branch at ledger #1148 (from #1147). Push as a fast-forward from d7877bbc to `fix/719-preconsent-discovery`; the PR stays draft. No comment, label, thread resolution, ready-for-review or merge.
