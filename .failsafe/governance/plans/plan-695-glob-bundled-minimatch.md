# Plan: ship a glob build whose inlined code is outside every known glob, minimatch, brace-expansion, path-scurry and nonrecursive-glob-match advisory (#695, glob lane)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2 (answers GATE TRIBUNAL VETO #1172, `.failsafe/governance/evidence/issue-695/glob/AUDIT-PLAN-iter1.md`; iteration 1 preserved as `.failsafe/governance/evidence/issue-695/glob/plan-iter1.md`, sha256 `f02267682646654586c4121dc1b8dc528fa35a54009be847d5a95c936afa7bee`)
**Risk Grade**: L3 (supply chain: the change replaces third-party code that ships inside `dist/extension/main.js`, motivated by security advisories)
**Current Version**: v6.0.13 (`git tag --sort=-v:refname | head -1`)
**Target Version**: v6.0.13, unchanged (no version bump, tag, CHANGELOG stamp, release or publication is authorized)
**Baseline**: branch base protected `main@ca910543e0c106d2fbe520f567fcd53589352e57`; protected main is now `63bbd5cf6addd0bd3dd7eb98a520fb44707f0e0d` (#756 merged; `git ls-remote origin refs/heads/main`), merged into this branch before Phase 2 (Q3)
**Branch**: `fix/695-glob-bundled-minimatch` (isolated worktree `failsafe-695-glob`; not pushed)
**Owner authorizations**: 12 (sha256 `e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8`): "#756: Retain minimatch 11.0.10 provisionally. Address the bundled glob/minimatch advisory exposure separately within #695. Do not claim the shipped copy has been remediated." 13 (`.failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-13.md`, source sha256 `94ae39ea1113ce98fc551700b83df034f98830a2b66b483a460cfaf920c527a4`): "#695 Prepare glob 15.0.7 now. Target December 24 if the applicable cooling requirements are satisfied. Otherwise wait until eligible. No cooling exception." plus `human_oversight: "override"` for the independent audit and seal gates of this glob upgrade only
**originating_remediation**: FailSafe #695 (dependency advisories). glob 14.0.6 ships a self-contained minified bundle that esbuild copies into `dist/extension/main.js`. Its inlined code is inside 10 advisories: minimatch 11.0.5 inside GHSA-cf2h (global, high), GHSA-c859 (global, medium), GHSA-hqmv (global, medium) and GHSA-49wm (maintainer-only, low); glob 14.0.6 itself inside GHSA-ph72, GHSA-c2rc and GHSA-hp5p (maintainer-only, low); @isaacs/nonrecursive-glob-match 1.1.0 inside GHSA-5r2g (maintainer-only, medium); brace-expansion 5.0.12 inside GHSA-6jwq (maintainer-only, high); path-scurry 3.0.0 inside GHSA-86h8 (maintainer-only, low). The lockfile's `node_modules/minimatch` entry (11.0.10 on main 63bbd5cf) never reaches the shipped code, and `npm audit` reads only the lockfile, so it cannot see any of these, global or not.
**Evidence**: `.failsafe/governance/evidence/issue-695/glob/PLAN-EVIDENCE.md` (iteration 1) and `.failsafe/governance/evidence/issue-695/glob/PLAN-EVIDENCE-iter2.md` (iteration 2 re-observations; local paths replaced by `<scratch>`)

**boundaries**:
- limitations: "outside the advisory ranges" is established by byte-equality of glob's source-map `sourcesContent` with packed releases (census) and by the ADVISORIES table, not by exploit reproduction; the ADVISORIES table is complete only as of its query date (2026-12-22) and is re-queried before Phase 2, at implement and at seal; the branch bundle is verified, the published v6.0.13 VSIX is not changed by this plan
- non_goals: releasing, publishing or re-signing anything; claiming that any shipped or published FailSafe copy is remediated before a release built from a verified head exists; the dev-only glob and minimatch copies (mocha, @vscode/test-cli, @vscode/vsce, typescript-estree, eslint, rimraf, test-exclude); ws (#756, merged); the @vscode/vsce update (#750); Node toolchain policy (#592); first-party source changes
- exclusions: any change under `.github/`, version fields, credentials, signing, `overrides` or `resolutions` in `package.json`, `scripts/bundle.cjs` (300 lines, over the Razor; unchanged), the frozen qor-logic runtime, any `**Dependency admission override**` ledger line

## Open Questions

- **Q1 Cooling** (DECIDED by owner authorization 13; blocks Phase 2 until the date): two repository rules apply. R-7: `docs/security/SUPPLY_CHAIN_BASELINE.md` line 25, "New direct dependencies (and major bumps) should age >= 7 days". R-14: the shipped dependency-admission lint, `DEFAULT_THRESHOLD_DAYS = 14` (`dependency-admission-core.ts` line 172), `status = 'clean'` only when `Math.floor(age / 86_400_000) >= 14` (lines 156-159). R-14 applies to this change: glob is a direct dependency, `concreteVersion` (line 61) reads `^15.0.7` as `15.0.7`, `diffDeps` (line 101) emits every changed concrete version, and the lint auto-runs on each new SESSION SEAL (`substrate-command.ts` line 134). Its only early path is a `**Dependency admission override**` ledger line (`DependencyAdmissionLintModule.ts` line 211), which is a cooling exception and is forbidden by authorization 13. glob 15.0.7 was published at 2026-12-17T17:46:31.444Z, so R-7 is met from 2026-12-24T17:46:32Z and R-14 from 2026-12-31T17:46:32Z (age 13 at 17:46:31Z, 14 at 17:46:32Z; `iter2-checks-output.txt`). The binding rule is R-14. The December 24 target is not available. **Phase 2 does not start before 2026-12-31T17:46:32Z.** No `**Dependency admission override**` line is written for glob@15.0.7 or for any package this change admits, in this cycle. The other admitted packages were published earlier (minimatch 11.0.15 at 17:42:49Z the same day, @isaacs/nonrecursive-glob-match 1.1.4 at 17:37:26Z, brace-expansion 5.1.6 at 09:29:18Z, path-scurry 4.1.2 on 2026-12-13) and are transitive lock entries that R-14 does not lint; glob's date governs. Phase 1 does not depend on Q1.
- **Q2 Audit and seal oversight** (DECIDED by owner authorization 13): `human_oversight: "override"` for exactly two gates of this cycle, the independent audit gate and the independent seal gate. Override means no human reviews the gate; a fresh-context independent AI Judge reviews it, every record says so, and every VETO stands. Plan and implement gates record `human_oversight` absent. No other lane's gate is covered.
- **Q3 Sequencing against #756** (ACTIVE: #756 merged to main as 63bbd5cf): before Phase 2, merge `origin/main` into this branch by merge commit (no rebase); resolve `package-lock.json` by taking main's file and then running the LD2 command, never by hand-merging hunks; re-chain this branch's ledger entries after main's tail (#1193 at the time of writing; the #699 `LEDGER-RECHAIN.md` precedent). Re-observed on copies of 63bbd5cf's files: the LD2 command exits 0, changes `package.json` only at line 884 (`"glob": "^15.0.7"`), and changes exactly 8 lock entries (root; `node_modules/@isaacs/nonrecursive-glob-match` 1.1.0 -> 1.1.4; `node_modules/glob` 14.0.6 -> 15.0.7; `node_modules/minimatch` 11.0.10 -> 11.0.15; `node_modules/minimatch/node_modules/brace-expansion` 5.0.12 -> 5.1.6; `node_modules/minipass` becomes dev; `node_modules/path-scurry` 3.0.0 -> 4.1.2; `node_modules/path-scurry/node_modules/lru-cache` removed); `node_modules/ws` stays 8.23.4; `npm audit --package-lock-only --omit=dev` is 0 before and after (`iter2-checks-output.txt`). Phase 2's expected delta is against 63bbd5cf. The merge and re-chain are not done in this plan commit.
- **Q4 Interplay with #750** (disclosed, non-blocking): #750's lock change is dev-only and does not touch `node_modules/glob`, `node_modules/minimatch`, `node_modules/path-scurry` or `node_modules/@isaacs/nonrecursive-glob-match` (iteration 1 evidence). Whichever lands second regenerates its lock on the merged main with its own declared command.
- **Q5 Advisory selection** (disclosed, non-blocking): LD4 states the rule. On 2026-12-22 it yields 33 records over glob, minimatch, brace-expansion, path-scurry and @isaacs/nonrecursive-glob-match; balanced-match, lru-cache and minipass have none in either source. The shipped glob 14.0.6 code is inside the 10 named in `originating_remediation` and outside the other 23. In particular it is outside GHSA-g3hv, whose global range is `>= 7.0.0, < 11.0.1` (its repository record's range field reads only `10.2.6`, patched 11.0.1). glob 15.0.7 and every package version it inlines are outside all 33 (`advisories-iter2-output.txt`). glob 15.0.6 still inlines nonrecursive-glob-match 1.1.3 (GHSA-5r2g), so the target is 15.0.7.
- **Q6 Lock-level brace-expansion** (disclosed, non-blocking): the LD2 command moves `node_modules/minimatch/node_modules/brace-expansion` 5.0.12 -> 5.1.6 because npm re-resolves the subtree of a changed entry. Nothing loads it (glob 15.0.7 inlines brace-expansion 5.1.2); 5.1.6 is outside all 11 brace-expansion records. Accepted as npm's deterministic output.
- **Q7 Advisory churn** (disclosed, non-blocking): newer minimatch (11.0.16-11.0.21) and glob (15.0.8, 15.0.9) exist. Phase 2 (before the LD2 command), Phase 3 and the seal re-run the LD4 queries; any new advisory for a queried package is added to ADVISORIES, and one covering any VERIFIED_GLOB census version or any locked production version stops the cycle and returns to /qor-plan.
- **Q8 Extension-host tests** (disclosed, non-blocking): `npm test` has been blocked on this host by the VS Code updater mutex in recent cycles. The FX344 suite also runs under plain mocha. A host or hosted-CI `npm test` pass on the exact head stays an admission condition and is not claimed until observed.
- **Q9 Ledger numbering** (disclosed, non-blocking): this branch's entries #1171-#1173 are branch-local and collide with main's #1171-#1193; the Q3 merge re-chains them. No re-chain is done now.

## Findings (independent; iteration 1 F1-F8 stand unless corrected here)

Tool versions: Windows 11 Pro, Node v24.19.0, npm 11.17.0, esbuild 0.28.1, TypeScript 5.9.3, mocha 11.8.0, gh 2.101.0, qor-logic 0.176.1.

- **F1 What ships on main**: a bundle built at 6bc2561a (FailSafe/ identical to main ca910543) has `dist/extension/main.js` sha256 `5fc773b2...d511` with exactly one matching marker, `// node_modules/glob/dist/esm/index.min.js` at line 90174, and no marker for minimatch, path-scurry, brace-expansion, balanced-match, @isaacs/nonrecursive-glob-match, minipass or lru-cache at any depth; `dist/acp-proxy.js` (`af22740b...7e30`) has no glob marker; the installed `index.min.js` is `a5989630...0ee4`, equal to packed glob 14.0.6. main 63bbd5cf differs from ca910543 under `FailSafe/extension` only in the `node_modules/minimatch` and `node_modules/ws` lock entries, so it ships the same glob 14.0.6 code (inference from `git diff`, not rebuilt). (`iter2-checks-output.txt`)
- **F2 What glob inlines** (`inline-census.cjs` re-run on freshly packed tarballs): glob 14.0.6 inlines minimatch 11.0.5, nonrecursive-glob-match 1.1.0, brace-expansion 5.0.12, balanced-match 4.0.4, path-scurry 3.0.0, plus lru-cache and minipass; glob 15.0.7 inlines minimatch source equal to 11.0.14, 11.0.15 and 11.0.16, nonrecursive-glob-match 1.1.4, brace-expansion 5.1.2, balanced-match 4.0.4, path-scurry 4.1.2, and no lru-cache or minipass. ESM and CommonJS agree. (`iter2-checks-output.txt`)
- **F3 Advisories (corrected)**: queried from both sources per LD4 (`advisories-iter2-output.txt`). Global and repository records differ for some advisories: GHSA-cf2h is high globally and medium in the repository; GHSA-c6wh is `>= 14.0.0, < 14.0.6` globally and `<= 14.0.5` in the repository; GHSA-3g3m is split globally and `>= 9.0.0, <= 14.0.1` in the repository; GHSA-g3hv is `>= 7.0.0, < 11.0.1` globally. The table takes the union of ranges and the higher severity. Nine repository records are absent from the global database (404): GHSA-2mvf, -49wm, -x3pc, -ph72, -c2rc, -hp5p, -86h8, -5r2g, -6jwq.
- **F7 npm audit cannot see inlined code (corrected)**: `npm audit` reads the lockfile. On main 63bbd5cf, `npm audit --package-lock-only --omit=dev` is 0, although the bundle ships minimatch 11.0.5 code inside GHSA-cf2h (high, global), GHSA-c859 and GHSA-hqmv. It is a regression gate only. The lockfile and the bundle are checked separately (LD3-LD5).
- **F9 The suite already checks the shipped bundle (V3)**: `bundleDeps.test.cjs` reads `dist/extension/main.js` markers and fails, not skips, when the bundle is missing (lines 10-11). In CI, `pr-full-test.yml` line 48 runs `npm run test:all` (package.json line 833: `... npm test && npm run test:node ...`); `pretest` (line 828) runs `build:package` (line 823: `compile && bundle && package:voice-pack`). So the bundle exists when `test:node` (line 848) runs, and a `*.test.cjs` bundle test is re-run in CI on every later change. Iteration 1's LD5 premise was wrong.
- **F10 Cooling (V2)**: see Q1; the arithmetic is recorded in `iter2-checks-output.txt`.

## Locked Decisions

- **LD1 Target**: glob 15.0.7, declared `^15.0.7`; locked minimatch 11.0.15, path-scurry 4.1.2, @isaacs/nonrecursive-glob-match 1.1.4, nested brace-expansion 5.1.6 (F2, Q3). Evidence for the line it replaces: `git show 63bbd5cf:FailSafe/extension/package.json | grep -n '"glob": "^14.0.6"'` -> `884:    "glob": "^14.0.6",`
- **LD2 One declared command writes both files**: in `FailSafe/extension`, `npm install glob@15.0.7 --package-lock-only --ignore-scripts --before=2026-12-17T17:47:00Z`. No hand edit, no `overrides`, no other package. Expected diff against main 63bbd5cf: exactly the 8 lock entries in Q3 and the one `package.json` line; any other entry stops Phase 2.
- **LD3 The shipped glob is pinned to its census**: `src/test/scripts/globVerified.cjs` exports `VERIFIED_GLOB`, keyed by glob version. The 15.0.7 row records the sha256 of `dist/esm/index.min.js` (`e3493811b65b96a31dc2157523b1252beca477f5b4388d25cc54639cce29b3a8`) and `dist/commonjs/index.min.js` (`2a860ac14b89f9646edae7dedb0b73f1a171ca485cb09c12534491017c486305`), the inlined package set (minimatch, @isaacs/nonrecursive-glob-match, brace-expansion, balanced-match, path-scurry) and the census versions (minimatch 11.0.14, 11.0.15, 11.0.16; nonrecursive-glob-match 1.1.4; brace-expansion 5.1.2; balanced-match 4.0.4; path-scurry 4.1.2). A later glob update fails G2, G3 and B4 until a row with a new census is added.
- **LD4 Advisory table and its selection rule**: `globVerified.cjs` exports `ADVISORIES` (package, GHSA id, severity, source, range segments `[introduced, upper, upperInclusive]`), `QUERIED` (package names), `QUERIED_ON` (`2026-12-22`) and a pure `affectedBy(pkg, version)` that returns the GHSA ids whose segments contain the version. **Selection rule**: for glob and for every package inlined by the shipped glob (14.0.6) or by any `VERIFIED_GLOB` row, include every advisory listed by `gh api repos/<owner>/<repo>/security-advisories` (the maintainer repository) and every advisory listed by `gh api -X GET advisories -f ecosystem=npm -f affects=<pkg>` (the global database), whatever its global status, severity or affected major line. A record in both sources is one row whose range is the union of the two and whose severity is the higher. A source whose range does not parse (GHSA-g3hv's repository field `10.2.6`) defers to the other. Packages queried: glob, minimatch, @isaacs/nonrecursive-glob-match, brace-expansion, balanced-match, path-scurry, lru-cache, minipass. The table below is the result on 2026-12-22 (`advisories-iter2-output.txt`; prototype `tools/advisory-ranges.cjs`).
- **LD5 Shipped-bundle assertions run in the suite**: `src/test/scripts/globBundle.test.cjs`, a `bundleDeps.test.cjs`-style `node:test` file discovered by `test:node`, reads `dist/extension/main.js` and `dist/acp-proxy.js` and fails, not skips, when either is missing (B1-B4). CI re-runs it after `npm test` has built the bundle (F9). Iteration 1's separate `bundle-inline-check.cjs` evidence tool is dropped; the test is the check.
- **LD6 No first-party source change**: `ArchitectureEngine.ts`, `censusCore.cjs`, `suite/index.ts` and `bundle.cjs` stay byte-identical. `@types/glob` (dev) stays.
- **LD7 Honest claim boundary**: until Phase 3 has rebuilt the bundle on the exact head and G1-G6 and B1-B4 pass there, no record says "remediated". After that, records say only that the bundle built from the head inlines the glob 15.0.7 code verified by the census and outside the ADVISORIES table as of its query date. No record claims that any released or published FailSafe copy changed. #695 stays open for the dev-only copies and for release.

### ADVISORIES on 2026-12-22 (33 records; S = shipped glob 14.0.6 code inside; T = glob 15.0.7 code inside)

| Package | GHSA | Severity | Source | Range (union) | S | T |
|---|---|---|---|---|---|---|
| minimatch | GHSA-cf2h-pxjq-68xw | high | global+repo | >= 11.0.0 <= 11.0.6 | 11.0.5 | no |
| minimatch | GHSA-c859-jr93-m5j4 | medium | global+repo | >= 7.4.0 <= 11.0.7 | 11.0.5 | no |
| minimatch | GHSA-hqmv-qgp3-jx75 | medium | global+repo | >= 11.0.3 <= 11.0.7 | 11.0.5 | no |
| minimatch | GHSA-49wm-jrhm-7jr8 | low | repo | >= 11.0.3 <= 11.0.11 | 11.0.5 | no |
| minimatch | GHSA-3924-r96c-gp9w | low | global+repo | >= 11.0.6 <= 11.0.9 | no | no |
| minimatch | GHSA-2mvf-44v5-7m6v | low | repo | >= 11.0.6 <= 11.0.10 | no | no |
| minimatch | GHSA-x3pc-7mcg-p4r2 | medium | repo | >= 11.0.8 < 11.0.14 | no | no |
| minimatch | GHSA-g3hv-75wg-m249 | medium | global+repo | >= 7.0.0 < 11.0.1 | no | no |
| minimatch | GHSA-3ppc-4f35-3m26 | high | global+repo | < 3.1.3; 4.x < 4.2.4; 5.x < 5.1.7; 6.x < 6.2.1; 7.x < 7.4.7; 8.x < 8.0.5; 9.x < 9.0.6; 10.x < 10.2.1 | no | no |
| minimatch | GHSA-23c5-xmqv-rm74 | high | global+repo | < 3.1.4; 4.x < 4.2.5; 5.x < 5.1.8; 6.x < 6.2.2; 7.x < 7.4.8; 8.x < 8.0.6; 9.x < 9.0.7; 10.x < 10.2.3 | no | no |
| minimatch | GHSA-7r86-cg39-jmmj | high | global+repo | < 3.1.3; 4.x < 4.2.5; 5.x < 5.1.8; 6.x < 6.2.2; 7.x < 7.4.8; 8.x < 8.0.6; 9.x < 9.0.7; 10.x < 10.2.3 | no | no |
| minimatch | GHSA-f8q6-p94x-37v3 | high | global | < 3.0.5 | no | no |
| minimatch | GHSA-hxm2-r34f-qmc5 | high | global | < 3.0.2 | no | no |
| glob | GHSA-ph72-6qx5-m2gq | low | repo | >= 10.4.0 <= 15.0.4 | 14.0.6 | no |
| glob | GHSA-c2rc-mfgr-7g6v | low | repo | 14.x < 14.0.9; 15.x < 15.0.3 | 14.0.6 | no |
| glob | GHSA-hp5p-9wvv-f553 | low | repo | >= 14.0.6 < 14.0.8; 15.x < 15.0.1 | 14.0.6 | no |
| glob | GHSA-c6wh-w8c3-cv3g | medium | global+repo | <= 14.0.5 | no | no |
| glob | GHSA-qxr8-q827-836c | medium | global+repo | >= 13.0.5 <= 14.0.5 | no | no |
| glob | GHSA-3g3m-2fjr-6pw4 | medium | global+repo | >= 9.0.0 <= 14.0.1 | no | no |
| glob | GHSA-5j98-mcp5-4vw2 | high | global+repo | >= 10.2.0 < 10.5.0; 11.x < 11.1.0 | no | no |
| brace-expansion | GHSA-6jwq-xf8q-xcwh | high | repo | < 1.1.22; 2.x < 2.1.8; 3.x < 3.0.10; >= 4.0.0 < 5.0.13 | 5.0.12 | no |
| brace-expansion | GHSA-q2hr-2g5m-vwhr | medium | global+repo | < 1.1.21; 2.x < 2.1.7; 3.x < 3.0.9; >= 4.0.0 < 5.0.12 | no | no |
| brace-expansion | GHSA-qhr7-859c-m2p7 | high | global+repo | < 1.1.20; 2.x < 2.1.6; 3.x < 3.0.8; >= 4.0.0 < 5.0.11 | no | no |
| brace-expansion | GHSA-6j4f-fj2g-mc7p | high | global+repo | < 1.1.19; 2.x < 2.1.5; 3.x < 3.0.7; >= 4.0.0 < 5.0.10 | no | no |
| brace-expansion | GHSA-rgw5-rvv9-x895 | high | global+repo | < 1.1.18; 2.x < 2.1.4; 3.x < 3.0.6; >= 4.0.0 < 5.0.9 | no | no |
| brace-expansion | GHSA-mh99-v99m-4gvg | high | global+repo | < 1.1.17; 2.x < 2.1.3; 3.x < 3.0.3; >= 4.0.0 <= 5.0.7 | no | no |
| brace-expansion | GHSA-3jxr-9vmj-r5cp | high | global+repo | < 1.1.16; 2.x < 2.1.2; >= 3.0.0 < 5.0.7 | no | no |
| brace-expansion | GHSA-jxxr-4gwj-5jf2 | medium | global+repo | >= 5.0.0 < 5.0.6 | no | no |
| brace-expansion | GHSA-f886-m6hf-6m8v | medium | global+repo | < 1.1.13; 2.x < 2.0.3; 3.x < 3.0.2; >= 4.0.0 < 5.0.5 | no | no |
| brace-expansion | GHSA-v6h2-p8h4-qcjw | low | global | 1.0.0-1.1.11; 2.0.0-2.0.1; = 3.0.0; = 4.0.0 | no | no |
| brace-expansion | GHSA-832h-xg76-4gv6 | high | global | < 1.1.7 | no | no |
| path-scurry | GHSA-86h8-372j-hxmj | low | repo | <= 3.0.1 | 3.0.0 | no |
| @isaacs/nonrecursive-glob-match | GHSA-5r2g-5pfx-4x5m | medium | repo | < 1.1.4 | 1.1.0 | no |

balanced-match, lru-cache and minipass: no record in either source. The T column covers every census version (minimatch 11.0.14-11.0.16, nonrecursive-glob-match 1.1.4, brace-expansion 5.1.2, balanced-match 4.0.4, path-scurry 4.1.2, glob 15.0.7) and the Q3 lock versions (minimatch 11.0.15, nested brace-expansion 5.1.6).

## Phase 1: Red tests

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` | NEW | `ls FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` returns no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/scripts/globBundle.test.cjs` | NEW | `ls FailSafe/extension/src/test/scripts/globBundle.test.cjs` returns no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/scripts/globVerified.cjs` | NEW | `ls FailSafe/extension/src/test/scripts/globVerified.cjs` returns no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/scripts/bundleDeps.test.cjs` (pattern only, unchanged) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/src/test/scripts/bundleDeps.test.cjs` -> `3ba3373b` | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs` (shared non-test module precedent, unchanged) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs` -> `4ede0c14` | EXISTING-VERIFIED |
| `FailSafe/extension/scripts/test-file-discovery.cjs` `.test.cjs` -> `test:node` | FITNESS | `grep -n 'if (rel.endsWith(".test.cjs")) return "node --test (test:node)";' FailSafe/extension/scripts/test-file-discovery.cjs` -> line 30 | FITNESS-VERIFIED |
| `FailSafe/extension/package.json` `"pretest"` | FITNESS | `grep -n '"pretest": "npm run build:package",' FailSafe/extension/package.json` -> line 828 | FITNESS-VERIFIED |

### Changes

Commit the three files before any dependency change. Each stays under 250 lines (targets: `globVerified.cjs` about 130, each test about 120), every function under 40 lines, nesting of 3 or less, no nested ternaries; data are plain arrays and objects, and `affectedBy` and `bundleMarkers` are pure functions.

- `globVerified.cjs`: `VERIFIED_GLOB` (LD3), `ADVISORIES`, `QUERIED`, `QUERIED_ON` (LD4, rows exactly as in the table), `compareVersions(a, b)` on `x.y.z`, `affectedBy(pkg, version)`, and `bundleMarkers(text)` (the `^// (\S*node_modules/\S+)$` lines of an esbuild bundle, as in `bundleDeps.test.cjs`).
- `globInlinedMatcher.test.cjs` reads `package.json`, `package-lock.json` and the installed `node_modules/glob` (G1-G6).
- `globBundle.test.cjs` reads `dist/extension/main.js`, `dist/acp-proxy.js` and the installed `node_modules/glob` (B1-B4).

On the Phase 1 commit, with main's `npm ci` and `npm run bundle`, run both tests and record the red output in the implement record.

### Unit Tests

`globInlinedMatcher.test.cjs`:

- G1 `package.json` declares glob as a caret range whose floor is >= 15.0.7. Red on main (`^14.0.6`).
- G2 the locked `node_modules/glob` version is a key of `VERIFIED_GLOB`, and no lock entry exists under `node_modules/glob/node_modules/`. Red on main (14.0.6 has no row).
- G3 the installed `node_modules/glob/package.json` version equals the locked version, and the sha256 of the installed `dist/esm/index.min.js` and `dist/commonjs/index.min.js` equal that row's values. Red on main.
- G4 the package set inlined in the installed `dist/esm/index.min.js.map` and `dist/commonjs/index.min.js.map` (the `node_modules/<pkg>/src/` prefixes of `sources`) equals the row's recorded set. Red on main (14.0.6 adds lru-cache and minipass).
- G5 the locked `node_modules/minimatch` is >= 11.0.15, and `affectedBy(name, version)` is empty for every non-dev lock entry whose package name is in `QUERIED`. Red on main 63bbd5cf (glob 14.0.6 -> ph72, c2rc, hp5p; minimatch 11.0.10 -> 2mvf, 49wm, x3pc; nonrecursive-glob-match 1.1.0 -> 5r2g; brace-expansion 5.0.12 -> 6jwq; path-scurry 3.0.0 -> 86h8). Green on the Q3 lock.
- G6 guard on the data, green before and after: (a) for every `VERIFIED_GLOB` row, `affectedBy('glob', key)` is empty and `affectedBy(pkg, v)` is empty for every census version; (b) `glob` and every package in every row's inlined set are in `QUERIED`, so a row with a newly inlined package fails until that package's advisories are queried; (c) probes that run `affectedBy` on known vulnerable versions and compare the full result set: minimatch 11.0.5 -> exactly {GHSA-cf2h, GHSA-c859, GHSA-hqmv, GHSA-49wm} (three global advisories and one maintainer-only); minimatch 11.0.10 -> exactly {GHSA-2mvf, GHSA-49wm, GHSA-x3pc}; minimatch 11.0.0 -> exactly {GHSA-g3hv, GHSA-cf2h, GHSA-c859} and 11.0.1 -> exactly {GHSA-cf2h, GHSA-c859} (the global GHSA-g3hv upper bound is exclusive); glob 14.0.6 -> exactly {GHSA-ph72, GHSA-c2rc, GHSA-hp5p}; brace-expansion 5.0.12 -> exactly {GHSA-6jwq}; brace-expansion 5.1.6 -> empty.

`globBundle.test.cjs` (fails, not skips, when a bundle file is missing):

- B1 `bundleMarkers(main.js)` contains exactly one marker matching `(^|/)node_modules/glob/`, and it equals `node_modules/glob/` followed by the installed glob's `exports["."].import.default` path without its leading `./` (today `dist/esm/index.min.js`). A nested or second glob copy fails. Green on main and on the head (guard).
- B2 `bundleMarkers(main.js)` contains no marker matching `(^|/)node_modules/(minimatch|path-scurry|brace-expansion|balanced-match|@isaacs/nonrecursive-glob-match|minipass|lru-cache)/` at any depth, so no production dependency brings a separately bundled copy. Green on main and on the head (guard).
- B3 `bundleMarkers(acp-proxy.js)` contains no glob marker. Green on main and on the head (guard).
- B4 the installed glob version is a `VERIFIED_GLOB` key and the sha256 of the file named by B1's marker equals that row's esm value, so the code esbuild inlined is the census-verified build. Red on a main build (14.0.6, `a5989630...`), green on the head build.

## Phase 2: Dependency change (not before 2026-12-31T17:46:32Z)

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/package.json` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/package.json` -> `c87021b9 build(deps): Bump glob from 14.0.2 to 14.0.6` | MODIFIED-VERIFIED |
| `FailSafe/extension/package.json` `"glob": "^14.0.6"` | FITNESS | `grep -n '"glob": "^14.0.6"' FailSafe/extension/package.json` -> line 884 | FITNESS-VERIFIED |
| `FailSafe/extension/package-lock.json` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/package-lock.json` -> `d06c666b` (main 63bbd5cf's file after the Q3 merge) | MODIFIED-VERIFIED |
| `FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts` (unchanged runtime caller) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts` -> `e0b8b1ee` | EXISTING-VERIFIED |
| `ArchitectureEngine.ts` `import { globSync } from 'glob';` | FITNESS | `grep -n "import { globSync } from 'glob';" FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts` -> line 4 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/censusCore.cjs` `const { globSync } = require('glob');` | FITNESS | `grep -n "const { globSync } = require('glob');" FailSafe/extension/src/test/censusCore.cjs` -> line 10 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/suite/index.ts` `import { glob } from 'glob';` | FITNESS | `grep -n "import { glob } from 'glob';" FailSafe/extension/src/test/suite/index.ts` -> line 7 | FITNESS-VERIFIED |

### Changes

Preconditions, all required: the clock is at or after 2026-12-31T17:46:32Z (Q1; there is no override path); the Q3 merge of main is done and re-chained; a Judge PASS on this plan exists; the LD4 queries re-run with no new advisory covering a census or locked version (Q7). Then run the LD2 command once in `FailSafe/extension` and commit the two files alone (`build(deps): glob 15.0.7 for the bundled minimatch (#695)`). Run `node .failsafe/governance/evidence/issue-695/glob/tools/lockdiff.cjs <main 63bbd5cf lock> FailSafe/extension/package-lock.json`, which must list exactly the 8 entries in Q3. `npm install --package-lock-only` under npm 11.17.0 and npm 10.9.x must leave the lock byte-identical. No `**Dependency admission override**` line is written; at the seal the admission lint must report glob@15.0.7 `clean` (age >= 14).

### Unit Tests

- G1-G5 turn green; G6 stays green. After `npm run bundle`, B4 turns green and B1-B3 stay green.
- `censusCore.test.cjs` and the `test:node` suite show no new failure against main's baseline.
- FX344 `ArchitectureEngine.test.ts` passes 11 of 11 (host `npm test`, or plain mocha per Q8).

## Phase 3: Verification and records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `.failsafe/governance/evidence/issue-695/glob/` implement and substantiate records | NEW | `ls .failsafe/governance/evidence/issue-695/glob/IMPLEMENT.md` returns no such file | NEW-VERIFIED |
| `FailSafe/extension/scripts/bundle.cjs` (unchanged builder) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/scripts/bundle.cjs` -> `d228d491` | EXISTING-VERIFIED |
| `bundle.cjs` entry `src/extension/main.ts` | FITNESS | `grep -n 'entryPoints: \[path.join(root, "src", "extension", "main.ts")\]' FailSafe/extension/scripts/bundle.cjs` -> line 100 | FITNESS-VERIFIED |
| `docs/FEATURE_INDEX.md` FX344 row (unchanged; n/a-justified) | EXISTING-USE | `grep -n "^| FX344 | ArchitectureEngine" docs/FEATURE_INDEX.md` -> line 460 | EXISTING-VERIFIED |
| `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` | MODIFIED | `git log --oneline -1 -- docs/META_LEDGER.md` -> `8e2836d5` | MODIFIED-VERIFIED |

### Changes

On the exact pre-seal head after `npm ci`: `npm run bundle`; run `globBundle.test.cjs` and `globInlinedMatcher.test.cjs` (green); run `section-diff.cjs --normalize` against a main 63bbd5cf bundle built by the same commands (only the glob section and `ArchitectureEngine.ts#2` may differ); re-run `inline-census.cjs` on freshly packed tarballs and the LD4 queries; run `glob-parity.cjs`; run both audits; build a host VSIX with `npm run package`, validate it, and confirm that its `extension/dist/extension/main.js` equals the bundle the tests checked. Record each command, exit code and output with local paths replaced by placeholders.

### Unit Tests

- None new; Phase 3 re-runs the CI Commands at the pre-seal head.

## Definition of Done

### Deliverable: bundled glob outside the advisory table

- **D1**: The extension bundle built from this branch's head inlines glob 15.0.7, whose inlined code (minimatch source equal to 11.0.14-11.0.16, nonrecursive-glob-match 1.1.4, brace-expansion 5.1.2, balanced-match 4.0.4, path-scurry 4.1.2) is outside all 33 records of the LD4 table as of its query date, including the global GHSA-cf2h (high), GHSA-c859 and GHSA-hqmv and the maintainer-only GHSA-49wm that cover the shipped minimatch 11.0.5. The lock lists glob 15.0.7 and minimatch 11.0.15. Runtime behaviour of `ArchitectureEngine` is unchanged.
- **D2**: `package.json` differs from main only at `"glob": "^15.0.7"`; `package-lock.json` differs from main 63bbd5cf only in the 8 entries of Q3; `globVerified.cjs` (LD3, LD4), `globInlinedMatcher.test.cjs` (G1-G6) and `globBundle.test.cjs` (B1-B4) under `src/test/scripts/`; no other file under `FailSafe/` changes.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch, re-chained after main's tail at the Q3 merge; Governance Index Last Reviewed refreshed; owner authorizations 12 and 13 cited; no `**Dependency admission override**` line; no workflow, version, tag, signing, credential or publication change; no record claims remediation of any released or published copy (LD7).
- **D4**: on the Phase 1 commit with main's `npm ci` and bundle, `node --test` fails G1-G5 and B4 and passes G6 and B1-B3; at the head after `npm run bundle`, G1-G6 and B1-B4 pass; `test:node` (which runs both files in CI after `npm test` builds the bundle) shows no new failure against main; `section-diff.cjs --normalize` reports only the two expected sections; `glob-parity.cjs` prints PARITY; FX344 passes 11 of 11; `npm audit --omit=dev` reports no glob, minimatch, path-scurry or brace-expansion record.

## Feature Inventory Touches

- `FX344` - n/a-justified - `FailSafe/extension/src/test/sentinel/ArchitectureEngine.test.ts` - analyzeWorkspace keeps its 11 behaviours (polyglot, service bloat, framework soup, god module, score) with glob 15.0.7 behind `globSync`

## CI Commands

- `npm --prefix FailSafe/extension ci` - clean install from the lock
- `npm --prefix FailSafe/extension run compile` - TypeScript against glob 15 types
- `npm --prefix FailSafe/extension run bundle` - build `dist/` before the bundle tests (CI's `pretest` does the same)
- `node --test FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` - G1-G6 (G1-G5 red on the Phase 1 commit, green at the head)
- `node --test FailSafe/extension/src/test/scripts/globBundle.test.cjs` - B1-B4 on the built bundle (B4 red on a main build, green on the head build)
- `npm --prefix FailSafe/extension run lint` - lint
- `npm --prefix FailSafe/extension run test:node` - every Node suite, including both new files, bundleDeps, censusCore and dependency floors
- `npm --prefix FailSafe/extension run test:runner-coverage` - the new test files have a runner
- `node FailSafe/extension/node_modules/mocha/bin/mocha.js --ui tdd FailSafe/extension/out/test/sentinel/ArchitectureEngine.test.js` - FX344 without the extension host (Q8)
- `npm --prefix FailSafe/extension test` - extension-host suites (admission condition if host-blocked)
- `node .failsafe/governance/evidence/issue-695/glob/tools/section-diff.cjs <main-build>/dist/extension/main.js FailSafe/extension/dist/extension/main.js --normalize` - only the glob section and `ArchitectureEngine.ts#2` differ
- `node .failsafe/governance/evidence/issue-695/glob/tools/inline-census.cjs <scratch>/census` - census on freshly packed tarballs
- `node .failsafe/governance/evidence/issue-695/glob/tools/advisory-ranges.cjs` - LD4 table prototype; compare with fresh `gh api` queries (Q7)
- `node .failsafe/governance/evidence/issue-695/glob/tools/glob-parity.cjs <glob-14.0.6>/dist/commonjs/index.min.js <glob-15.0.7>/dist/commonjs/index.min.js FailSafe/extension` - result parity of the runtime calls
- `npm --prefix FailSafe/extension audit --omit=dev` - production audit (regression gate only, F7)
- `npm --prefix FailSafe/extension audit` - full audit, compared record by record with main
- `npm --prefix FailSafe/extension run package` - host VSIX whose `extension/dist/extension/main.js` must equal the checked bundle
- `node FailSafe/extension/scripts/validate-vsix.cjs <host.vsix>` - VSIX validation
