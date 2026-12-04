# SESSION SEAL - #723 governed commit publication scope, Phase 4 (plan iteration 4, LD14)

**Date**: 2026-12-03
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1), independent fresh-context Judge
**Session**: `2026-12-03T1651-b6fe26`
**Risk Grade**: L3
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 4, sha256 (LF) 4f852d3846effc3d9534465970a58b994b1099a2880308bd57cac8ec3893a7ff; plan #1080; audit PASS #1081; implement #1082 (round-2 numbers; branch-local #1066-#1068 before the merge)
**Target**: local `pr723/fix-719-publication-scope` at merge 442609c9 (parents c303fb41 and origin/main 33d3d2f6b332a1f57313c08a56dea21a1c7a14fa); lane commits f123676a (plan), 5d16ac4a (audit), 650e7c91 (fix), c303fb41 (implement records) on the pushed sealed head 215f8dd9 (#1079)
**Mode**: this Judge wrote none of the plan, audit, implementation, merge or records it verifies. Every claim below was re-run on this host at 442609c9 (git 2.55.0.windows.3, node 24.19.0). An earlier run of this seal on c303fb41 stopped when origin/main moved to 33d3d2f6; its draft was reused only where re-verified here.

## Verdict: PASS (Reality = Promise, with disclosures)

## Merge 442609c9 (round 2), verified

| Check | Result |
|---|---|
| True merge | Two parents, c303fb41 and 33d3d2f6; no rebase. 215f8dd9 (pushed head) is an ancestor. |
| Conflict scope | `git merge-tree --write-tree --name-only c303fb41 33d3d2f6` conflicts only in `.agent/staging/AUDIT_REPORT.md`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`. The merge tree differs from the automatic merge tree only in those five files plus three new records (`LEDGER-RECHAIN.md`, `branch-local-r2/*.appended`). The three non-record files both sides touched (`no-bare-exec.test.cjs`, `FEATURE_INDEX.md`, `INTEGRATION_PORTFOLIO.md`) are the automatic merge result. |
| Main's ledger | 33d3d2f6 `docs/META_LEDGER.md` is a byte prefix of the merged file, so #1056-#1069 are verbatim (head chain 4cc9e101). The lane file equalled main's through #1055. |
| Re-chain | The 13 lane entries #1056-#1068 (c303fb41) are #1070-#1082. For each, the old Chain Hash recomputes as SHA256(content \| previous) and each old Previous equals its predecessor's chain; Content Hash unchanged; new Previous/Chain recomputed from 4cc9e101 to 5705e3a9; with number, Previous and Chain masked, each block is byte-equal to its original. All 13 round-2 rows of `LEDGER-RECHAIN.md` (old/new previous, old/new chain, content) match this recompute. `branch-local-r2/*.appended` equal the lane tails from #1056 and Failure Entry #383. |
| Shadow Genome | Main's file is a byte prefix of the merged file. Lane #383-#386 are #387-#390; the only changes are the header number and the Verdict ID ledger numbers (#1056 -> #1070, #1058 -> #1072, #1060 -> #1074, #1064 -> #1078), consistent with the table. |
| Index union | Every line main added to `GOVERNANCE_INDEX.md` since the merge base is present. The two base lines absent from the merge were changed by this lane before the merge (the publication-boundary section), not dropped from main. `SYSTEM_STATE.md`: main's #736 Last Updated text is kept verbatim after "earlier, "; all other main lines present. |
| Hash-bound records | Plan, `AUDIT-PLAN-iter4.md` and `.agent/staging/AUDIT_REPORT.md` have the same blobs at c303fb41 and 442609c9 (plan 4f852d38, audit b141a607 LF), so the intent lock still binds them. |

## Reality versus plan (Phase 4 Affected Files)

The four Phase 4 source and test files are byte-identical at c303fb41 and 442609c9 (main did not touch them).

| Check | Result |
|---|---|
| Source | `governedCommitSelection.ts`: the status argv gains exactly `'--ignore-submodules=all'` before `'--'` (line 133); no `-c` added; the comment names submodules. 239 lines. |
| Allowlist | `preConsentAllowlist.ts` status prefix requires `--ignore-submodules=all` (line 31). 85 lines. |
| Tests | `governedCommitDiscovery.test.ts` (D6, D7) 246 lines; `governedCommitPublication.flow.realGit.test.ts` (F8 case f) 163 lines. |
| Contract | `governed-commit-pr.md` :136 cites `governedCommitSelection.ts:133`, which is the argv line. FX1003 91/91. |
| Out of scope | No `.github/workflows/**`, `package.json` or lock change in 215f8dd9..c303fb41. Post-consent checks keep `--ignore-submodules=none` (`governedCommit.ts:114,134,159`, `governedCommitPublication.ts:88`). |

## Red and green on the merged head (this Judge)

- Green: `npm run compile`, then `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js`: 16 passing.
- Red: `governedCommitSelection.ts` checked out at 215f8dd9, recompiled, same command: 12 passing, 4 failing (D6, D7, F2, and F8, whose positive control replays the F2 log). Restored from HEAD (`git status` clean), recompiled: 16 passing.

## Submodule filter, independent GIT_TRACE fixture (this Judge)

New fixture, isolated config (`GIT_CONFIG_NOSYSTEM=1`, empty global): superproject with `pkg/keep.txt`, submodule `pkg/inner` whose `.gitattributes` assigns `*.txt filter=sneak`, clean driver defined only in the submodule's own config, a new `pkg/new.txt`, and a fresh mtime on the submodule file. Status with the guard and `:(literal)pkg/`:

| argv | marker | child processes (GIT_TRACE run_command) | output |
|---|---|---|---|
| 215f8dd9 form (no flag) | created | 2 (`git status --porcelain=2` in `pkg/inner`, then the driver) | `?? pkg/new.txt` |
| with `--ignore-submodules=all` | none | 0 | `?? pkg/new.txt` |

## Disclosed deviations (rulings, unchanged by the merge)

1. F8 red on the old source: ACCEPTED. Its positive control replays the F2 log against the updated allowlist, so it must fail with F2; case (f) has its own red against the old prefix.
2. Empty commit moves the gitlink in D6/D7: ACCEPTED. The gitlink moves and the submodule filter is exercised (D6 precondition marker).
3. `prompts.length === 0` instead of `deepEqual(prompts, [])`: ACCEPTED. Equivalent for an array the test owns.
4. Contract anchor line 133 instead of 132: ACCEPTED. Line 133 is the argv line after the edit.
5. First implementer `npm test` run ended without a summary and was repeated: ACCEPTED as disclosed; this Judge's own full run is below.

## Tests at 442609c9 (this Judge)

| Suite | Result |
|---|---|
| `npm run compile` | rc 0 |
| #723 focused suites (mocha, above) | 16/16 |
| `npm run test:node` | 1346 tests, 1333 pass, 0 fail, 13 skipped (rc 0) |
| FX1003 `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 |
| `npm run test:citation-parity` | rc 0 (58 tracked plans) |
| `npm test` (vscode-test, Windows `tar` first on PATH) | default 6500 passing, 35 pending, 0 failing; architecture 19 passing; rc 0 |
| `npm run test:ui` | 264 passed, 4 skipped, 0 failed; rc 0 |

No failure occurred, so no comparison against main was needed. The #707 tar tests ran with Windows `tar` first on PATH (the known Git Bash GNU tar artifact); no B320 timeout occurred.

## Ledger and gates

| Check | Result |
|---|---|
| verify-ledger `--post-anchor --boundary 382` | post-anchor clean (rc 0) |
| governance:ledger-fork | rc 0 (1100 entries inspected) |
| governance-health | 8/8 OK |
| intent lock | VERIFIED (`2026-12-03T1651-b6fe26`; plan 4f852d38, audit b141a607, bytes unchanged by the merge) |
| verdict_reconcile | 0 findings (`AUDIT_REPORT.md` against `audit.json`, plan digest 4f852d38) |
| feature_index_verify `--snapshot 2026-12-02T0439-1cb474` | rc 0: 813 / verified 773 / unverified 0 / n/a 40 |
| secret_scanner `--files` (lane files added or modified since 215f8dd9, and the merge's records) | rc 0 |

Disclosed SKIPs as at #1079: seal_artifacts, seal_entry_check and gate_chain_completeness (ledger dialect; the equivalent proof is the chain recompute above); version bump, CHANGELOG and tag (plan non-goal); spec fold none.

## Publication boundary (public repository)

`publication_boundary_lint` structural scan of `git archive` trees (no terms file): main 33d3d2f6 698 findings, merge 442609c9 728, c303fb41 728. Every file present on main keeps main's count. The 30 extra findings are fictional fixture slugs (`o/r`, `acme/repo`, with `.git` and trailing-dot variants) in six #723 files: `plan-723-publication-scope.md` 2, `plan-iter1.md` 2, `plan-iter2.md` 2, `AUDIT-PLAN-iter3.md` 1, `implement/premigration-mock-suites.txt` 15, `implement/red-phase2-flow.txt` 8.

Unpushed lane commits (215f8dd9..HEAD not on 33d3d2f6: f123676a, 5d16ac4a, 650e7c91, c303fb41, 442609c9): the added lines of `git diff 33d3d2f6 442609c9` and the commit messages were scanned for drive-rooted and home paths, user and temp directories, AppData, and owner name, handle and e-mail terms: 0 identifiers (the only matches are sentences describing earlier scans). E-mail-shaped strings are fixture values only (`*.invalid`, `git@github.com`, and the two pre-existing fake credentials). Commit author metadata is the owner's configured git identity, as on every commit on the PR head; it is not committed text.

## Owner note (new behaviour, not decided by this seal)

A gitlink inside a selected directory is silently excluded from the pre-consent manifest, and the consent prompt does not mention it. It is never committed or published (staging is exact-file; a staged gitlink refuses after consent). Recorded in `MERGE-ADMISSION.md`.

## Merge admission

Not merge-admissible. Open: O1-O3, the #701/#723 re-chain order, further main movement, ARCHITECTURE_PLAN drift (report only), exact-head CI, the two pre-existing fake test credentials and the owner note above (`MERGE-ADMISSION.md`).

## Disposition

Sealed on the branch at ledger #1083 (from #1082). Push as a fast-forward from 215f8dd9 to `fix/719-preconsent-discovery`; draft kept. No comment, label, thread resolution, ready or merge.
