# AUDIT REPORT - plan-695-glob-bundled-minimatch, iteration 2

**Date**: 2026-12-22T17:56:33Z
**Phase**: GATE (native /qor-audit, frozen qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-695-glob-bundled-minimatch.md` (iteration 2, sha256 `3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d`, verified)
**Session**: `2026-12-22T1444-1f6723` (plan gate `plan-iter2.json`)
**Branch / head**: `fix/695-glob-bundled-minimatch` at `ab7effb1` (isolated worktree `failsafe-695-glob`; FailSafe/ identical to main `ca910543`); `origin/main` is `63bbd5cf` (`git ls-remote`, re-checked)
**Risk Grade**: L3
**Judge**: fresh-context independent AI Judge (Claude). The Judge did not write this plan and did not perform the iteration 1 audit. No human reviewed this audit.
**Human oversight**: `override` under owner authorization 13 (`.failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-13.md`, recorded file sha256 `caa8a4d6...cdf`; source `<TEMP>/OWNER-AUTHORIZATION-13.md` sha256 `94ae39ea1113ce98fc551700b83df034f98830a2b66b483a460cfaf920c527a4`, re-verified). Override means that no human reviewed this gate. The verdict below is purely technical; a VETO would have stood regardless of the override.
**Host**: Windows 11 Pro, Node v24.19.0, npm 11.17.0, esbuild 0.28.1, gh 2.101.0, qor-logic 0.176.1. Paths: `<WT>` = the worktree, `<TEMP>` = the session scratch directory.

## Verdict: PASS

All three iteration 1 grounds are closed, and every load-bearing claim reproduced when the Judge re-ran it. V1: the ADVISORIES table is the full union of the global database and the maintainer repositories for every inlined package. Its range math agrees with `semver` on all 474 published versions, with 0 mismatches. V2: the plan has no cooling-exception path, and Phase 2 is fixed at 2026-12-31T17:46:32Z. V3: the shipped-bundle assertions are `node:test` cases that `test:node` discovers and that CI runs after `npm test` builds the bundle. Nothing is claimed remediated before the Phase 3 built-bundle verification. Three non-material citation observations are listed below. They are not grounds.

## Step 0 / preflight

| Check | Result |
|---|---|
| Plan sha256 | `3657bb42...ab0d`, equal to the recorded value and to ledger #1173's Content Hash |
| Ledger #1173 | tail entry; Previous `8e1c45d1...` (#1172), Chain `432b670c089df9aecb251f63eaf97df9b879abe2551d93ed40dcb6ab1db9665f` |
| `qor-logic verify-ledger --ledger docs/META_LEDGER.md --post-anchor --boundary 382` | post-anchor clean (pre-anchor residuals #232-#236, #340, #382 disclosed) |
| `governance_health --profile skill-entry` | 8/8 OK |
| `plan_iteration_status_lint`, `plan_test_lint`, `plan_feature_tdd_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check` | rc 0, no findings |
| `plan_grep_lint` | 1 citation truth-checked, rc 0 |
| Owner authorizations | 12 source sha256 `e1766174...0be8` and 13 source sha256 `94ae39ea...7a4` both re-verified |
| Worktree | clean at `ab7effb1` before this audit |

## Reproduction (independent)

1. **Advisories, global database**: `gh api -X GET advisories -f ecosystem=npm -f affects=<pkg> -f per_page=100 --paginate` for glob, minimatch, @isaacs/nonrecursive-glob-match, brace-expansion, balanced-match, path-scurry, lru-cache and minipass. The results equal `advisories-iter2-output.txt` record for record: glob 4 records; minimatch 10; brace-expansion 10; none for the other five. The Judge also queried `@isaacs/brace-expansion`, which has one record, GHSA-7h2j (<= 5.0.0), and `@isaacs/balanced-match`, which has none. Neither package is inlined by glob 14.0.6 or 15.0.7: every `node_modules` source in the four source maps resolves to `brace-expansion` and `balanced-match` (see item 4), so GHSA-7h2j does not apply.
2. **Advisories, repositories**: `gh api repos/<repo>/security-advisories?per_page=100 --paginate` for isaacs/node-glob (7), isaacs/minimatch (11), isaacs/nonrecursive-glob-match (1), juliangruber/brace-expansion (9), isaacs/path-scurry (1), juliangruber/balanced-match, isaacs/node-lru-cache and isaacs/minipass (0 each). `npm view <pkg> repository.url` confirms the mapping. The results are identical to the evidence. All nine repository-only ids return 404 from `gh api advisories/<id>`.
3. **Range math**: the plan's prototype table (`tools/advisory-ranges.cjs`, 33 rows) was compared with an independent `semver.satisfies` evaluation of the raw global ranges together with the hand-transcribed repository ranges, for every published non-prerelease version of glob, minimatch, brace-expansion, path-scurry and @isaacs/nonrecursive-glob-match (474 versions). The id sets are equal (no missing or extra advisory) and there are **0 mismatches**. Specific results:
   - **g3hv boundary**: the global range is `>= 7.0.0, < 11.0.1`, and the repository field reads only `10.2.6`. Version 11.0.0 maps to exactly {g3hv, cf2h, c859} and 11.0.1 to exactly {cf2h, c859}, so 11.0.5 is outside g3hv.
   - **cf2h severity**: high in the global database and medium in the repository. The table carries high.
   - **Shipped and target versions**: minimatch 11.0.5 maps to exactly {cf2h, c859, hqmv, 49wm}, and 11.0.10 to {2mvf, 49wm, x3pc}. glob 14.0.6 maps to {ph72, c2rc, hp5p} and brace-expansion 5.0.12 to {6jwq}. brace-expansion 5.1.6, glob 15.0.7 and minimatch 11.0.15 map to none.
   - The G6 probes are therefore correct as written.
4. **Registry and pins**: the publish time of glob 15.0.7 is `2026-12-17T17:46:31.444Z`, and glob 15.0.7 declares `minimatch ^11.0.15`, `path-scurry ^4.1.2` and engines `20 || >=22`. Its `exports["."].import.default` is `./dist/esm/index.min.js`, which B1 relies on. Freshly packed tarballs give sha256 `e3493811...b3a8` for 15.0.7 esm, `2a860ac1...6305` for 15.0.7 commonjs and `a5989630...0ee4` for 14.0.6 esm, matching LD3 and F1.
5. **Census**: the Judge packed every 11.x minimatch, 5.x brace-expansion, 3.x/4.x path-scurry, every nonrecursive-glob-match and 4.x balanced-match release, 67 tarballs in all, each into its own directory. Running `tools/inline-census.cjs` on them gives:
   - **glob 14.0.6**, esm and commonjs: minimatch EQUAL ["11.0.5"], nonrecursive ["1.1.0"], brace-expansion ["5.0.12"], path-scurry ["3.0.0"], plus lru-cache and minipass.
   - **glob 15.0.7**, esm and commonjs: minimatch EQUAL ["11.0.14","11.0.15","11.0.16"], nonrecursive ["1.1.4"], brace-expansion ["5.1.2"], path-scurry ["4.1.2"], and no lru-cache or minipass.
   - Every inlined source sits under `node_modules/<pkg>/src/`, and there are no non-`src` node_modules sources, so G4's prefix rule captures the whole inlined set.
6. **Cooling arithmetic**: `Math.floor((t - 2026-12-17T17:46:31.444Z) / 86400000)` evaluates as follows.

   | Time | Age (days) | Effect |
   |---|---|---|
   | 2026-12-24T17:46:31Z | 6 | |
   | 2026-12-24T17:46:32Z | 7 | R-7 met |
   | 2026-12-31T17:46:31Z | 13 | |
   | 2026-12-31T17:46:32Z | 14 | R-14 `clean` |

   The cited source lines hold: `dependency-admission-core.ts` line 61 `concreteVersion` (the caret form is accepted), line 101 `diffDeps`, line 156 `Math.floor`, line 172 `DEFAULT_THRESHOLD_DAYS = 14`; `DependencyAdmissionLintModule.ts` line 211 (the override remedy); `substrate-command.ts` lines 134-135 (the seal auto-hook); `SUPPLY_CHAIN_BASELINE.md` line 25 (>= 7 days). The plan's 17:46:32Z is the first whole second at which the lint is `clean`. Iteration 1's 17:46:31Z is 0.444 s early at whole-second precision. The plan's date is the conservative one.
7. **Bundle path and CI order**:
   - `bundle.cjs` line 100 is the entry `src/extension/main.ts`, built as esbuild `cjs`/`node20` with externals `vscode` and `better-sqlite3`.
   - `pr-full-test.yml` runs on `pull_request` to `main` (ubuntu-24.04). Line 48 runs `npm run test:all`.
   - `package.json` line 833 defines `test:all` as `... && npm test && npm run test:node && ...`. `pretest` (line 828) runs `build:package` (line 823: `compile && bundle && package:voice-pack`), and `test:node` (line 848) is `run-node-tests.cjs`, which runs every `src/test/**/*.test.cjs`.
   - `test-file-discovery.cjs` line 30 maps `.test.cjs` to `test:node`.
   - The Judge rebuilt the bundle at `ab7effb1` with `npm run bundle` (rc 0). `dist/extension/main.js` is sha256 `5fc773b2eba0b8dab4ec99ad2302fd2a520f35b130d24a5f9ee52885e3c9d511` and `dist/acp-proxy.js` is `af22740b...7e30`, byte-identical to F1.
   - A B1-B4 prototype run on this build gives: B1 PASS (exactly one glob marker, `node_modules/glob/dist/esm/index.min.js`, equal to the `exports` path), B2 PASS (no separate minimatch, path-scurry, brace-expansion, balanced-match, nonrecursive, minipass or lru-cache marker at any depth), B3 PASS (no glob in acp-proxy), and B4 FAIL as planned (installed 14.0.6 `a5989630` has no row). This matches the plan's red and green split.
8. **Phase 2 lock delta against origin/main 63bbd5cf**:
   - Running LD2 on copies of `63bbd5cf`'s `package.json` and `package-lock.json` (npm 11.17.0) gives rc 0. `package.json` changes only at line 884 (`"glob": "^15.0.7"`).
   - `lockdiff.cjs` reports exactly the 8 Q3 entries: root, nonrecursive 1.1.0 -> 1.1.4, glob 14.0.6 -> 15.0.7, minimatch 11.0.10 -> 11.0.15, nested brace-expansion 5.0.12 -> 5.1.6, minipass -> dev, path-scurry 3.0.0 -> 4.1.2, and nested lru-cache removed.
   - ws stays 8.23.4. `npm audit --package-lock-only --omit=dev` is 0 before and after.
   - `git diff ca910543 63bbd5cf -- FailSafe/` touches only `package-lock.json`, so no test arriving with the Q3 merge pins glob or minimatch.
9. **G5 simulation**: `affectedBy` was applied to every non-dev lock entry whose name is in QUERIED.
   - On `63bbd5cf` the red set is exactly the plan's list: glob -> ph72, c2rc, hp5p; minimatch 11.0.10 -> 2mvf, 49wm, x3pc; nonrecursive 1.1.0 -> 5r2g; nested brace-expansion 5.0.12 -> 6jwq; path-scurry 3.0.0 -> 86h8.
   - On the Q3 lock, every production entry maps to none. There are no `devOptional` or `optional` entries for these names.
   - `dependencyFloor.test.cjs` has no glob or minimatch floor.

## Findings

### V1 (iteration 1) closed: advisory coverage

LD4 now states a selection rule that covers both sources, every severity and every major line, for glob and for each package inlined by the shipped glob or by any VERIFIED_GLOB row. The table equals the live union (items 1-3). `originating_remediation`, F3, F7, Q5 and D1 name the 10 records that cover the shipped code, including GHSA-cf2h (high) and the global c859 and hqmv. G6(c) probes global advisories with exact result sets, and G6(b) forces any newly inlined package into QUERIED.

### V2 (iteration 1) closed: cooling

Q1 and Q2 are recorded as DECIDED by authorization 13. R-14 is named as binding, and Phase 2 is gated on 2026-12-31T17:46:32Z with "there is no override path". The plan writes no `**Dependency admission override**` line for any package; the exclusions, Q1, the Phase 2 preconditions and D3 all say so. At the seal, the lint must report glob@15.0.7 `clean`. A search of the plan for `override`, `exception`, `waive`, `unless` and `December 24` finds no admission path other than waiting. December 24 appears only as the owner's quoted target, which Q1 rules unavailable.

### V3 (iteration 1) closed: shipped bundle in CI

LD5 moves B1-B4 into `globBundle.test.cjs`, a `bundleDeps.test.cjs`-style test that fails rather than skips when `dist/` is missing. F9's corrected premise reproduces (item 7).

### Tests invoke real behaviour and fail when they should

- G1-G5 read the real manifest, lock, installed package and source maps.
- G3 hashes the installed minified bundles, and B4 ties the bundled marker to a hash-pinned installed file, which CI builds in the same job.
- G5 and G6 run the real range function over real lock data and over probe rows with exact sets.
- The predicted red and green states reproduce for G5 (item 9) and for B1-B4 (item 7). G1-G4 are red on main by construction, since 14.0.6 has no row and `^14.0.6` is below the floor.
- No assertion merely checks that something exists.

### Claim boundary

LD7, D1-D4 and the boundaries claim nothing remediated until Phase 3 has rebuilt the bundle on the exact head and G1-G6 and B1-B4 pass there, and they never claim it for a released or published copy. The word "remediated" appears only in negations (lines 12, 18, 52) and in the `originating_remediation` field name.

### Section 4 Razor

- Three new files, each bounded under 250 lines (targets about 130 and about 120). Functions are under 40 lines and nesting is 3 or less, with no nested ternaries. `affectedBy` and `bundleMarkers` are pure.
- `bundle.cjs` (300 lines) is excluded and unchanged.
- The prototype of the 33-row table and its range function is 94 lines, so the 130-line target is realistic.
- No hallucinated dependency: every cited package, version, hash and date exists, and no new package or `overrides` entry is introduced.

### Observations (not grounds; correct at implement)

- O1: the Phase 2 table row for `package-lock.json` cites `d06c666b` as "main 63bbd5cf's file after the Q3 merge". The command result is true at HEAD, but `d06c666b` is the branch's current (ca910543-based) lock commit. `63bbd5cf`'s lock was last changed at `240c9e43` (#756). The expected delta itself is stated correctly against 63bbd5cf in Q3 and LD2.
- O2: the Phase 3 citation `git log -1 -- docs/META_LEDGER.md -> 8e2836d5` was true when written. It is now `ab7effb1`, the plan commit itself.
- O3: glob 15.0.7's inlined balanced-match file is byte-equal to 4.0.2, 4.0.3 and 4.0.4, not only to 4.0.4. No advisory exists for balanced-match in either source, so this has no effect. The VERIFIED_GLOB row should record all equal versions, as it does for minimatch 11.0.14-11.0.16, so that G6(a) covers them if an advisory appears later.

## Disposition

PASS. Phase 1 (red tests: `globVerified.cjs`, `globInlinedMatcher.test.cjs`, `globBundle.test.cjs`) may start. **Phase 2 may not start before 2026-12-31T17:46:32Z** and only after its other preconditions are met: the Q3 merge of main with the re-chain, and fresh LD4 queries with no new advisory covering a census or locked version. There is no cooling exception. Nothing has been implemented, pushed or merged. `package.json` and `package-lock.json` are unchanged.
