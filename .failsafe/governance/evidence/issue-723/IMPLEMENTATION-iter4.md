# IMPLEMENTATION - #723 governed commit publication scope, Phase 4 (plan iteration 4, LD14)

**Session**: `2026-12-03T1651-b6fe26`
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 4, sha256 (LF) 4f852d3846effc3d9534465970a58b994b1099a2880308bd57cac8ec3893a7ff
**Audit**: PASS L3, Entry #1067 (`AUDIT-PLAN-iter4.md`, byte-equal copy at `.agent/staging/AUDIT_REPORT.md`, sha256 b141a607...). `verdict_reconcile` returned 0 findings against `.qor/gates/2026-12-03T1651-b6fe26/audit.json`. The intent lock was captured at 5d16ac4a before any code change (`.qor/intent-lock/2026-12-03T1651-b6fe26.json`, plan 4f852d38..., audit b141a607...), using the explicit plan path because the branch is not a phase branch, as at #1063.
**Base**: local `pr723/fix-719-publication-scope` at 5d16ac4a (audit #1067), on top of the pushed sealed head 215f8dd9 (#1065)
**Commits**: `650e7c91` (source, tests, contract, FX885), plus the records commit carrying this report and ledger #1068
**Delivery**: committed locally only. Not pushed, sealed, merged or released. Owner items O1-O3 remain open; this pass grants none.
**Scope**: Phase 4 only (LD14). Phases 1-3 are not reopened. `workspace_fragility_check` returned `branch_only`, so the pass stayed inside the plan's Affected Files.

## Source

- `FailSafe/extension/src/extension/governedCommitSelection.ts` (238 -> 239 lines). In `snapshotExactSelection` the status argv is now exactly `[...guard, 'status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--', ...selectors]` (line 133). The comment above it names submodules, which adds one line (lines 127-129). No `-c` was added and no other line changed. The existing anchor `governedCommitSelection.ts:43-58` does not move.

## Tests, red first

The tests and the allowlist were written first. `npm run compile` was run with `governedCommitSelection.ts` byte-equal to 215f8dd9 (`git diff --quiet -- src/extension/` true). Then this command was run from `FailSafe/extension` in Git Bash, with git 2.55.0.windows.3 and Mocha 11.8.0: `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js`.

| Case | Unchanged source | After LD14 | Observed red reason |
|---|---|---|---|
| D6 | red | green | `no submodule filter before consent (vendor)`: the submodule-local clean filter ran during `snapshotExactSelection(['vendor'])`. The precondition passed: the superproject has no `filter.mark.*` (exit 1), and the 215f8dd9 argv run directly printed exactly ` M vendor/sub\0` and created the marker. |
| D7 | red | green | `no submodule filter before consent`: the filter ran during the pre-consent snapshot of `['vendor/sub']`. |
| F2 | red | green | the unchanged status `--no-optional-locks -c core.fsmonitor=false status --porcelain=v1 -z --untracked-files=all -- :(literal)a.md` was reported as a violation. |
| F8 | red (deviation 1) | green | cases (a)-(f) passed. The positive control, which requires the recorded F2 flow log to have no violations, failed on the same unchanged status as F2. |
| D1-D5, F1, F3-F7 | green | green | - |

- Red: exit 4, 12 passing, 4 failing (`implement-iter4/red-mocha.txt`).
- Green: the same command after the source edit gave exit 0, 16 passing (`implement-iter4/green-mocha.txt`).

D6 and D7 assert the marker before the result. The red run therefore stops at the marker, the plan's primary "Why" for both cases. The secondary refusal texts (`selected path is a symlink or not a regular file` and `status includes a file outside the selection`) were not reached in this run. The audit reproduced them independently.

F8 (f) red proof (audit N4) was run in a scratch copy, outside the tree:
- The compiled `out/` with LD14 applied was copied to `<scratch>/f8copy/out`.
- Only line 23 of `out/test/shared/preConsentAllowlist.js` was restored to the 215f8dd9 prefix `['status', '--porcelain=v1', '-z', '--untracked-files=all', '--']`.
- `NODE_PATH=<work>/FailSafe/extension/node_modules <work>/FailSafe/extension/node_modules/.bin/mocha --ui tdd --timeout 60000 --grep F8 out/test/extension/governedCommitPublication.flow.realGit.test.js` exited 1 at case label `f` (`0 !== 1`). Cases (a)-(e) still reported one violation each.
- The same F8 passes in the tree. Command and output: `implement-iter4/f8f-scratch-red.txt`.

Fixture: `addSubmoduleWithLocalFilter(root, repo, marker)` (20 lines including signature and brace). It creates `root/subsrc` (committed `a.txt` and `.gitattributes` `a.txt filter=mark`, with the suite's `user.*`, `commit.gpgsign=false` and `core.autocrlf=false`). It then runs `git -c protocol.file.allow=always submodule add -q <subsrc, forward slashes> vendor/sub` and commits. Next it moves the gitlink with one empty commit inside the submodule (deviation 2), writes `filter.mark.clean = <markerCommand> clean` to the submodule's own config, and gives `vendor/sub/a.txt` a newer mtime. The returned `dirty()` advances that mtime by 60 s each call. `protocol.file.allow` is command-scoped to the `submodule add`, never written to config, and never part of a pre-consent argv.
- D6 creates `vendor/new.txt` itself. For `['vendor']` and `['vendor/']` it asserts no marker, `ok: true`, exactly `[['vendor/new.txt', '??']]`, and an unchanged `.git/index` sha256.
- D7 checks four things on `runGovernedCommitFlow('organize', ['vendor/sub'], ...)`:
  - the flow returns `noop` with `no verifiable changed files`;
  - confirm is never called (`prompts.length === 0`);
  - no marker is created;
  - HEAD and the `ls-files --stage vendor/sub` gitlink entry are unchanged.

  It then creates its own `vendor/new.txt` (audit N1) and answers No on `['vendor']`. The result is `declined` with no marker. The prompt's only file line is ` \u2022 vendor/new.txt (??, 100644, blob <12 hex>)`, and no line mentions `vendor/sub`.
- `preConsentAllowlist.ts`: the status prefix is `['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--']`, and the header comment notes LD14. F2's text is unchanged.
- F8: the `status` constant takes the new argv, so cases (a)-(c) still fail on the `-c` value, not on the prefix. Case (f) is `status --porcelain=v1 -z --untracked-files=all -- :(literal)a/` with no `-c`.
- `statusPaths` is unchanged and not in `PRE_CONSENT_PREFIXES` (audit N5, observation only).

## Contract and feature index

- `docs/architecture/integrations/governed-commit-pr.md`, line 98 (#723 paragraph): adds one residual clause. Submodule changes inside a selected directory are not offered, a moved, staged or dirty gitlink is excluded and never committed or published, and a submodule-only selection refuses.
- Line 136 (#719 paragraph): the residual saying the snapshot "can still inspect a submodule ... not blanked" is replaced. The new text states that the snapshot also passes `--ignore-submodules=all`, anchored `FailSafe/extension/src/extension/governedCommitSelection.ts:133` (`'--ignore-submodules=all'`). "Submodule changes are not offered" stays.
- FX1003 (`node --test src/test/docs/integration-contracts.test.cjs`): 91/91 pass (audit N2).
- `docs/FEATURE_INDEX.md` FX885: the test column gains `test/extension/governedCommitDiscovery.test.ts (D6-D7)`. The description gains the LD14 sentence.

## Full gate

- `npm run compile` 0 errors. `npm run lint` 0 errors (139 pre-existing warnings), and the four touched TypeScript files have 0 warnings.
- `npm run build:package` rc 0.
- `npm run test:node` rc 0: 1289 tests, 1278 pass, 0 fail, 11 skipped. The two host-pip failures recorded at #1063 did not occur on this host today.
- `npm test` (vscode-test), first run: the default configuration stopped after `workspace-evidence-source` "an inherited GIT_DIR does not redirect the source" with no Mocha summary. The extension host exited 0, the runner exited 1, and about 1,450 tests never ran. The run was repeated once.
- `npm test`, second full run: 6391 passing, 34 pending, 9 failing; architecture-index 19 passing; census 602/602.
  - Two failures are the #707 voice tar tests under the Git Bash PATH (GNU tar parses `C:` as a remote host, the same artifact as at #682 and #1063).
  - Seven are 15 s timeouts in `#532 B320 delivery review` (currency, supersession ancestry, B344 R4 x3, R5, R6) under full-suite load.
  - Isolated re-run with Windows tar first on PATH (`vscode-test --label default --run` deliveryReview, packageVoicePack, vendorVoiceSource): 83 passing, 4 pending, 0 failing.
  - The bicameral pip failures named in the #1063 baseline did not occur.
- `npm run test:ui`: 263 passed, 4 skipped, 1 failed: FX589 `bicameral-advanced-tools.spec.ts:70` (`details.cc-bicameral-advanced` not visible within 5 s, Bicameral web UI, untouched here). Run alone, `npx playwright test src/test/ui/bicameral-advanced-tools.spec.ts` gave 1 passed.
- `node --test src/test/docs/integration-contracts.test.cjs` 91/91. `npm run test:citation-parity` rc 0 (56 tracked plans).
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean, before and after #1068. `npm run governance:ledger-fork` rc 0. `qor-logic governance-health --profile skill-entry`: all OK.
- `secret_scanner --files` on every touched file and evidence log: no finding.
- `prepush-validate.ps1` was not run as a whole. Its compile, lint, test:node, vscode-test and test:ui steps are covered above, and no push is made in this pass.

## Publication boundary

`qor.scripts.publication_boundary_lint.collect_findings` (no_git, structural scope) on `git archive` trees:
- 5d16ac4a 728, 650e7c91 728, with an identical finding set (no line shift and no new finding).
- The records commit adds only this report, the three `implement-iter4/` logs, the gate artifacts and the ledger and index lines. It is measured on the records commit after this report is hashed, because the report cannot carry its own commit's count. The figures are in the hand-off and are rechecked by the seal Judge.

Added lines, evidence logs and commit messages were scanned for drive-rooted or home paths, AppData and owner name or e-mail terms: 0 hits. The logs use `<work>` and `<scratch>` placeholders. Touched source and test files were checked with `grep -nP '[^\x00-\x7F]'`. The only non-ASCII bytes are the pre-existing D2/D5 literals (U+00E9 in the file name and the U+2022 bullet). The new D7 bullet is the `\u2022` escape, kept as an escape.

## Section 4 Razor

- `governedCommitSelection.ts` 239/240. `snapshotExactSelection` is a pre-existing long function: 118 lines at 215f8dd9, 119 now (growth 1, the comment line; disclosed per plan).
- `governedCommitDiscovery.test.ts` 175 -> 246 (cap 250, audit N3: no deviation). Helper 20 lines, D6 body 22, D7 body 23. No nesting deeper than 2 and no nested ternary was added. The Mocha `suite()` callback was already over 40 lines.
- `preConsentAllowlist.ts` 83 -> 85 (cap 120). `governedCommitPublication.flow.realGit.test.ts` 161 -> 163 (cap 250).

## Departures (disclosed, not relabelled)

1. The plan's red/green table predicted F8 green on the 215f8dd9 source ("matcher-only"). F8 was red there, because its positive control runs the real flow and checks the recorded F2 log against the updated allowlist, so it fails on the same status as F2. Cases (a)-(f) passed in that run. Case (f)'s red is shown separately against the old prefix in the scratch copy, as planned.
2. The fixture moves the gitlink with an empty commit (`commit --allow-empty`) inside the submodule rather than a file change. The gitlink still moves (` M vendor/sub` is asserted in the D6 precondition), and `a.txt` keeps its clean-filter attribute.
3. D7 asserts `prompts.length === 0` rather than `deepEqual(prompts, [])`. `assert.deepEqual` is a TypeScript assertion function that narrowed `prompts` to `never[]` and broke the later `prompts[0]` use.
4. The plan said the flag is added on "line 132". Because the comment above gained one line, the argv line is 133. The contract anchor cites 133.
5. The first `npm test` run ended without a Mocha summary (see Full gate). It was repeated once and is reported, not hidden.

## Outstanding

Independent substantiation (seal) of Phase 4; owner push to draft #723; exact-head CI; owner items O1-O3. Not a seal, merge or release.
