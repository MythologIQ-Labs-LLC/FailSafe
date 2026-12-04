# IMPLEMENTATION - #723 governed commit publication scope, Phase 5 (plan iteration 6, LD15-LD17)

**Session**: `2026-12-03T1651-b6fe26`
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 6, sha256 (LF) 0172950f169dafbc7add04ca5d624901dd42191c6a2de09809f90a12ff0d0b37
**Audit**: PASS L3, Entry #1087 (`AUDIT-PLAN-iter6.md`, byte-equal copy at `.agent/staging/AUDIT_REPORT.md`, sha256 d48e9bfb...). Iteration 5's VETO #1085 (`AUDIT-PLAN-iter5.md`) was read for context.
**Preflight, before any change**:
- `qor-logic governance-health --profile skill-entry`: all OK.
- `verdict_reconcile` against `.qor/gates/2026-12-03T1651-b6fe26/audit.json`: 0 findings.
- `workspace_fragility_check`: `branch_only`, so the pass stayed inside the plan's Affected Files.
- Intent lock captured at c99eb90a with the explicit plan path (`.qor/intent-lock/2026-12-03T1651-b6fe26.json`: plan 0172950f..., audit d48e9bfb...).
- `git ls-remote origin main`: 33d3d2f6, unchanged.
**Base**: local `pr723/fix-719-publication-scope` at c99eb90a (audit #1087), on top of the pushed sealed head d7877bbc (#1083)
**Commits**:
- `3744a3ac` tests, red first;
- `6c6243f1` LD17 refactor alone;
- `7ae8fcf9` LD15 + LD16;
- `0bd36f2e` contract and FX885;
- the records commit carrying this report and ledger #1088.
**Delivery**: committed locally only. Not pushed, sealed, merged or released. Owner items O1-O3 remain open; this pass grants none.
**Scope**: Phase 5 only. Phases 1-4 are not reopened.

## Source

- `FailSafe/extension/src/extension/governedCommitSelection.ts`: 239 -> 198 lines.
  - Lines 1-107 keep their positions. Line 28 is the only changed line in that range (deviation 1).
  - `snapshotExactSelection` (lines 117-138, 22 lines) orchestrates, in the d7877bbc order:
    - the input check;
    - `readWorkspacePrefix` (the two `rev-parse` calls, 8 lines);
    - the selectors;
    - the guard;
    - `readSelectionStatus` (the LD14 argv at line 155, size and NUL checks, split; 11 lines);
    - `parseSelectionStates` (porcelain, rename pairing, containment, 64-file cap; 28 lines);
    - the empty-states early return;
    - `captureApprovedFiles`.
  - Every refusal goes through the unchanged `refuse()`.
- `FailSafe/extension/src/extension/governedCommitSelectionFiles.ts`: NEW, 155 lines. It holds:
  - `captureApprovedFiles` (20);
  - `readFileModePolicy` (11);
  - `captureSelectedFile` (14);
  - `inspectSelectedFile` (24);
  - `hashRawBlob` (13);
  - `resolveApprovedMode` (5);
  - `readCachedMode` (11).

  The module returns `{ ok: true; files } | { ok: false; reason }`. Its imports of `GitRunner` and `ApprovedFile` are type-only, and it uses only Node `fs`/`path`. It spells no `-c`. It is imported only by `governedCommitSelection.ts`, which is on the build path through `governedCommit.ts`/`governedCommitFlow.ts`, then `bootstrapServers.ts`, then `main.ts`. The bundle built by `build:package` contains it, and the I2 scan in `test:node` passed over that bundle.
- LD15: the cached-mode lookup is `[...guard, 'ls-files', '--stage', '-z', '--', ':(literal)' + path]` (Files:146), with the same 4096-byte, row-count and mode-regex checks.
- LD16: `captureApprovedFiles` first calls `readFileModePolicy`, which issues `[...guard, 'config', '--type=bool', '--get', 'core.filemode']` (Files:63). That is one eager call per snapshot, before `realpath` and the first `lstat`, and only when the status listed a path (audit #1087 N2). It does not memoize lazily.
  - Exit 0 `false`: the cached index mode, or `100644` for a file not in the index.
  - Exit 0 `true`, exit 0 empty (mock tolerance), or exit 1 empty (unset): the observed bit.
  - Anything else, or more than 16 bytes of output: `Git file mode could not be verified`.
  - The `process.platform === 'win32'` branch is gone.
- Mock suites: no edit was needed. The plan's prediction held. The guarded lookup and the filemode read fall through to the catch-all mocks, which yield the observed bit `100644`.

## Tests, red first (protocol steps 1-4)

All runs are from `FailSafe/extension` in Git Bash, with Git 2.55.0.windows.3, Node 24.19.0 and Mocha from `node_modules`. `npm run compile` ran before each run. Logs are under `implement-iter6/`, with paths shown as `<work>` and `<scratch>`.

New `governedCommitManifestMode.realGit.test.ts` (135 lines) and its fixtures:
- **Fixture**: `setupGitEnv` (isolated global config, no system config) with the fixture's PATH Git `runner`, recorded by `recordingRunner`.
- **Executable fixture**: `trackExecutable` commits the file at index mode 100755 with `update-index --chmod=+x` and never `chmod`s the disk file, then edits the content.
- **M4 assertions**: `committed`, and approved == committed. It asserts `100644` only on win32. It never asserts 100755 on POSIX (audit #1087 N1).
- **M3**: injects only the filemode read, as `128/fatal` and then `0/perhaps`. It asserts the refusal, that the read was issued, and that no `hash-object` or `ls-files --stage` appears anywhere in the log. A real `core.filemode = maybe`, appended to `.git/config`, refuses with `not a verified Git worktree`.

| Case | Step 1: d7877bbc source, native win32 | Step 2: d7877bbc source, platform override | Step 3: after LD17 only | Step 4: after LD15+LD16, native / override |
|---|---|---|---|---|
| M1 | red: marker created (`the pre-consent snapshot ran the configured fsmonitor hook`) | red: mode `100644` (no lookup) | same as steps 1/2 | green / green |
| M2 | green | red: prompt approved `run.sh ( M, 100644, ...)` (deviation 3) | same | green / green |
| M3 | red: `ok: true`, no refusal (no read exists) | red: same | same | green / green |
| M4 | red: `true`: `noop`, `staged executable mode differs from approved file`, branch `fix/organize-20261203120000` | green | same | green / green |
| F2 | red: `ls-files --stage -z -- :(literal)a.md` reported by the LD15 rule | (not run) | same | green / (not run) |
| F8 | red: positive control fails on the same lookup (deviation 2) | (not run) | same | green / (not run) |
| F1, F3-F7 | green | (not run) | same | green / (not run) |

- Step 1: exit 5, 7 passing, 5 failing (`red-native-mocha.txt`).
- Step 2: exit 3, 1 passing, 3 failing (`red-override-mocha.txt`).
- Step 4: exit 0, 12 passing native; exit 0, 4 passing under the override (`green-mocha.txt`).
- The override is a scratch file outside the repository, never committed. `platform-linux.cjs` redefines `process.platform` as `linux` from the original descriptor. It was loaded with `--require` under plain Mocha only, never `vscode-test`. Its text is in the log header.
- **F8 (g)-(h)** red proof (`f8gh-scratch-red.txt`):
  - In a scratch copy of the compiled `out/`, `preConsentViolations` was restored to the d7877bbc matcher (the fsmonitor rule and the filemode prefix removed).
  - F8 then fails at label `g` (`0 !== 1`).
  - Called directly, the d7877bbc matcher reports no violation for (g) or (h) and a violation for (i). The tree matcher reports (g) and (h) and accepts (i).
- **F2** expected-seen filter: the filemode read on every run (status lists `a.md`), and `ls-files --stage` iff the fixture's own `config --type=bool --get core.filemode` prints `false` (audit #1087 N3). On this host the fixture reports `false` (default Windows `git init`).
- `preConsentAllowlist.ts` (85 -> 99 lines) has two changes:
  - `INDEX_READERS` with `lacksFsmonitorGuard`: a stripped `status`/`ls-files` must carry the exact `-c core.fsmonitor=false` pair among its stripped leading options.
  - The prefix `['config', '--type=bool', '--get', 'core.filemode']`.
- The flow suite went from 163 to 172 lines.

## LD17 behavior-equivalence proof (protocol step 3; `refactor-equivalence.txt`)

The refactor commit `6c6243f1` touches only `src/extension/`. Test files are unchanged since `3744a3ac`.
- Preservation suites under plain Mocha (`governedCommitSelection`, `governedCommitDiscovery`, `governedCommitFlow`, `governedCommitPreEgress.security`, `github-token-egress`, `governedCommit`, `governedCommitPublication.guard.realGit`, `governedCommitPublication.remote.realGit`): 133 passing before and 133 after. With per-test timings and stack lines removed, the outputs differ only in the total-time line.
- `governedCommitLink` and `credentialConsumers` need the extension host, so they ran under `vscode-test --label default --run`.
  - Before: run 1 had 46 passing and 1 failing, a 15 s timeout in `governedCommitLink` "a commit outside HEAD's 50 most recent ..." on the unchanged source. The re-run had 47 passing.
  - After: 47 passing, with identical passing titles.
- The step 1 and step 2 red runs, repeated on the refactored source, gave identical output (timings and stack lines removed).
- After LD15+LD16 the same preservation suites give 133 and 47 passing, with no mock or assertion edit.

Simplification Test, re-checked against the code:
1. One 119-line function is removed.
2. Each helper now names one boundary.
3. Result type, refusal texts, check order, Git-call order and argv (apart from LD15/LD16) are unchanged.
4. The evidence is the suites above and the unchanged red cases.
5. No defensive check was removed. Each moved intact, including the empty-states return before `realpath`.

## Contract and feature index (`0bd36f2e`)

- `governed-commit-pr.md`:
  - Owned files: adds `governedCommitSelectionFiles.ts` (Step 8.5 sync; not named in the plan's Affected Files, deviation 4).
  - Line 98 residual list: adds the post-consent staged-index refusal clause, anchored `governedCommit.ts:203` (`staged executable mode differs from approved file`). It names the Windows trigger (filemode true or unset) and the POSIX trigger (filemode false) that no longer refuse. It states that a refusal still follows a genuine change or branch-dependent configuration (`includeIf "onbranch:..."`). It also states that the new branch stays checked out with the selected files staged, with nothing committed or pushed (audit #1085 N1, N2).
  - Line 137 (#719 paragraph):
    - the status anchor moves from `:133` to `governedCommitSelection.ts:155` (`'--ignore-submodules=all'`), re-measured;
    - a new sentence for the guarded cached-mode lookup, `governedCommitSelectionFiles.ts:146` (`'ls-files', '--stage'`);
    - a new sentence for the filemode-aware mode, `governedCommitSelectionFiles.ts:63` (`'core.filemode'`), including "always 100644 on Windows";
    - `governedCommitManifestMode.realGit.test.ts` added to the test list.
- FX1003: 91/91. A temporary shift of the `:146` anchor to `:120` made FX1003 fail on exactly that citation; the anchor was restored.
- `docs/FEATURE_INDEX.md` FX885: the test column gains `test/extension/governedCommitManifestMode.realGit.test.ts (M1-M4)`. The description gains the LD15/LD16 sentences.

## Full gate

All figures are on `0bd36f2e` unless stated.
- `npm run compile`: 0 errors. `npm run build:package`: rc 0.
- `npm run lint`: 0 errors and 150 warnings, all pre-existing (139 at #1068; main has merged since). `eslint --max-warnings 0` on the five touched TypeScript files: rc 0.
- `npm run test:node`, run on a working tree byte-identical to `0bd36f2e` (the docs edits were made, not yet committed): rc 0. 1346 tests, 1333 pass, 0 fail, 13 skipped. This includes `no-bare-git`, `no-bare-exec` (R2_ALLOW unchanged) and `publicationBaselineIsolation` I1-I6 on the fresh bundle.
- `npm test` (vscode-test, Windows `tar` first on PATH): one run, rc 0. 6504 passing, 35 pending, 0 failing; census 612/612. The architecture-index configuration had 19 passing, census 5/5. M1-M4 and F1-F8 passed inside the extension host. No failure needed adjudication.
- `npm run test:ui`: 264 passed, 4 skipped, 0 failed.
- FX1003 (`node --test src/test/docs/integration-contracts.test.cjs`): 91/91. `npm run test:citation-parity`: rc 0 (58 tracked plans).
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean before #1088 (only the disclosed pre-anchor residuals). `npm run governance:ledger-fork`: rc 0 (1105 entries before #1088). The figures after #1088 are in the hand-off.
- `qor-logic governance-health --profile skill-entry`: all OK at preflight.
- `secret_scanner --files` on every touched file and evidence log: no finding.
- `prepush-validate.ps1` was not run as a whole. Its steps are covered above, and nothing is pushed in this pass.

## Publication boundary

`qor.scripts.publication_boundary_lint.collect_findings` (no_git, structural scope) on `git archive` trees:

| Tree | Findings |
|---|---|
| d7877bbc | 728 |
| c99eb90a | 728 |
| 3744a3ac | 728 |
| 6c6243f1 | 728 |
| 7ae8fcf9 | 728 |
| 0bd36f2e | 728 |

- Against c99eb90a, the finding strings are identical through `7ae8fcf9`, and no per-file count changes on any commit.
- `0bd36f2e` moves one pre-existing finding, `governed-commit-pr.md` `en/rest` (a GitHub docs path), from line 31 to line 32. The cause is the added owned-files line; the count is unchanged.
- Added source and test files carry 0 findings. The records commit is measured after this report is hashed; the figure is in the hand-off.

Added lines, evidence logs and commit messages were scanned for drive-rooted or home paths, AppData and owner name or e-mail terms: 0 hits. The logs use `<work>` and `<scratch>`.

`grep -P '[^\x00-\x7F]'` on touched files:
- The five touched TypeScript files have 0 hits.
- The contract's added lines have 0 hits.
- The rewritten FX885 line carries only its pre-existing arrow and dash characters.
- The evidence logs carry Mocha's check marks and the product prompt's bullet, as the iteration-4 logs do.

## Section 4 Razor (audit #1087 N4)

| Unit | Before | After | Target |
|---|---|---|---|
| `governedCommitSelection.ts` | 239 | 198 | at most 200 (met) |
| `snapshotExactSelection` | 119 | 22 | at most 40 |
| `readWorkspacePrefix` / `readSelectionStatus` / `parseSelectionStates` | - | 8 / 11 / 28 | 15 / 20 / 40 |
| `governedCommitSelectionFiles.ts` | new | 155 | at most 160 |
| `captureApprovedFiles` / `readFileModePolicy` / `captureSelectedFile` / `inspectSelectedFile` / `hashRawBlob` / `resolveApprovedMode` / `readCachedMode` | - | 20 / 11 / 14 / 24 / 13 / 5 / 11 | at most 40 each |
| unchanged `preConsentGitOptions` / `safePath` / `requiresExactSelection` / `sameExactSelection` | 16 / 15 / 25 / 5 | same | - |
| `governedCommitManifestMode.realGit.test.ts` | new | 135 | at most 200 |
| `preConsentAllowlist.ts` | 85 | 99 | at most 120 |
| `governedCommitPublication.flow.realGit.test.ts` | 163 | 172 | at most 250 |

- Nesting is at most 3: `parseSelectionStates` reaches for, for, if; every other function is at most 2.
- There is no nested ternary. Test helpers are at most 8 lines, and test bodies at most 21 (M1 16, M2 10, M3 21, M4 14). The Mocha `suite()` callback is over 40 lines, as in the sibling suites.
- `governedCommitFlow.test.ts` is unchanged (250).

## Departures (disclosed, not relabelled)

1. **Line 28.** The plan says lines 1-107 are unchanged. `FULL_BLOB` (line 28) is used only by the moved hashing code, so it moved to the new module. Its line was replaced in place by the new `import { captureApprovedFiles } ...` statement rather than adding a line, so every line in 1-107 keeps its number and the FX1003 anchor `:43-58` resolves. The other 106 lines are byte-identical to d7877bbc. Alternatives that were rejected:
   - a dead constant (a lint warning);
   - an import at the top, which would shift lines 12-107;
   - a runtime import back from the selection module, which would create a cycle.
2. **F8 on the unchanged source.** The plan predicted F8 green there. It was red, because its positive control runs the real flow and checks the log against the updated allowlist, so it fails on the same unguarded lookup as F2. Cases (a)-(i) passed in that run. This is the same shape as iteration 4's departure 1.
3. **M2 under the override.** The plan expected `noop` / `staged executable mode differs`. The run stopped at the earlier prompt assertion: the approved mode was `100644` where `100755` was expected. That is the same root cause, reported one assertion earlier. The `noop` shape was recorded in iteration 5's `unit-probe.log`.
4. **Owned-files line.** The contract's owned-files list gains the new module (documentation sync). The plan named only the line-98 and line-136 edits.
5. **Test runner.** The plan describes the M suite runner as `spawn('git', ...)`. The suite uses the fixture's PATH Git `runner` (`spawnSync('git', args, { cwd, env })`, `shell` false) under `setupGitEnv`'s isolated configuration. It is still a PATH Git that bypasses `trustedGit`, which is what the platform override needs. The isolation keeps host global config out of the fixtures.
6. **Commit split.** The tests were committed separately (`3744a3ac`) before the refactor, so the refactor commit is source-only. The plan names no commit split.

## Outstanding

Independent substantiation (seal) of Phase 5; owner push to draft #723; exact-head CI (Linux runs M1-M4 natively); owner items O1-O3. Not a seal, merge or release.
