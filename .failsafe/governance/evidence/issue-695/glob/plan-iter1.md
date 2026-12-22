# Plan: ship a glob build whose inlined minimatch is outside GHSA-2mvf, GHSA-49wm and GHSA-x3pc (#695, glob lane)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L3 (supply chain: the change replaces third-party code that ships inside `dist/extension/main.js`, motivated by security advisories)
**Current Version**: v6.0.13 (`git tag --sort=-v:refname | head -1`)
**Target Version**: v6.0.13, unchanged (no version bump, tag, CHANGELOG stamp, release or publication is authorized)
**Baseline**: protected `main@ca910543e0c106d2fbe520f567fcd53589352e57` (`git ls-remote origin refs/heads/main`)
**Branch**: `fix/695-glob-bundled-minimatch` (isolated worktree `failsafe-695-glob`; not pushed)
**Owner authorization**: 12 (sha256 `e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8`): "#756: Retain minimatch 11.0.10 provisionally. Address the bundled glob/minimatch advisory exposure separately within #695. Do not claim the shipped copy has been remediated."
**originating_remediation**: FailSafe #695 (dependency advisories). glob 14.0.6 ships a self-contained minified bundle that inlines minimatch 11.0.5; esbuild copies it into `dist/extension/main.js`, so the lockfile's `node_modules/minimatch` entry (11.0.5 on main, 11.0.10 on #756) never reaches the shipped code.
**Evidence**: `.failsafe/governance/evidence/issue-695/glob/PLAN-EVIDENCE.md` (commands, tool versions and outputs; local paths replaced by `<scratch>`, `<repo>` and `<main-checkout>`)

**boundaries**:
- limitations: "outside the advisory ranges" is established by byte-equality of glob's source-map `sourcesContent` with packed releases (census), not by exploit reproduction; the census covers the advisories published by 2026-12-22 and is re-run at implement and seal; the branch bundle is verified, the published v6.0.13 VSIX is not changed by this plan
- non_goals: releasing, publishing or re-signing anything; claiming that any shipped or published FailSafe copy is remediated before a release built from a verified head exists; the dev-only glob and minimatch copies (mocha, @vscode/test-cli, @vscode/vsce, typescript-estree, eslint, rimraf, test-exclude); ws (#756); the @vscode/vsce update (#750); Node toolchain policy (#592); first-party source changes
- exclusions: any change under `.github/`, version fields, credentials, signing, `overrides` or `resolutions` in `package.json`, `scripts/bundle.cjs` (300 lines, over the Razor; unchanged), the frozen qor-logic runtime

## Open Questions

- **Q1 Cooling exception** (OWNER DECISION, blocks Phase 2 only): every package this change admits was published inside the repository's 14-day cooling window (`DEFAULT_THRESHOLD_DAYS = 14`, `dependency-admission-core.ts` line 172): glob 15.0.7 at 2026-12-17T17:46:31Z, minimatch 11.0.15 at 17:42:49Z, @isaacs/nonrecursive-glob-match 1.1.4 at 17:37:26Z, brace-expansion 5.1.6 at 09:29:18Z, path-scurry 4.1.2 at 2026-12-13T21:19:29Z. The window closes for all of them at 2026-12-31T17:46:31Z. The documented baseline for major bumps (`docs/security/SUPPLY_CHAIN_BASELINE.md` line 25, at least 7 days) closes at 2026-12-24T17:46:31Z. The owner chooses: (a) wait, and Phase 2 starts no earlier than 2026-12-31T17:46:31Z; or (b) admit glob@15.0.7 early with an owner-authorized `**Dependency admission override**: glob@15.0.7; upload_age_days=<n>; justification=<text>` ledger line. This plan does not write that line and does not assume option (b). Phase 1 does not depend on Q1.
- **Q2 Audit and seal oversight mode** (OWNER DECISION, blocks /qor-audit): owner authorizations 8 and 9 cover "the bounded minimatch dependency update" and ws. A glob major update that changes shipped code is outside both. The audit and seal of this cycle need either a human reviewer or a new explicit owner override authorization naming this glob cycle. Until then the plan gate records human_oversight absent and no AI verdict is presented as human-reviewed.
- **Q3 Sequencing against #756** (disclosed, non-blocking): this branch starts from main ca910543 and does not include #756 (head 84ebab54, draft; ws 8.23.4 and minimatch 11.0.10, lockfile only). If #756 lands first: merge main into this branch by merge commit (no rebase); resolve `package-lock.json` by taking main's file and re-running the LD2 command, never by hand-merging hunks; the expected result is main's lock plus the same 8-entry delta (prototype B: `node_modules/minimatch` 11.0.10 -> 11.0.15, ws 8.23.4 kept); `package.json` does not conflict (#756 does not change it); re-chain this branch's ledger entries after main's tail (the #699 `LEDGER-RECHAIN.md` precedent); re-run Phase 3. If this branch lands first, #756's minimatch hunk is superseded (its lock would need the same regeneration and its own re-chain); that is the #756 lane's decision.
- **Q4 Interplay with #750** (disclosed, non-blocking): #750's lock (@vscode/vsce 4.1.1; its head is not on main ca910543) differs from main's in 183 entries; apart from the root entry and cross-spawn (changed on main after #750's base), every one is dev, including `@vscode/vsce/node_modules/*`; it does not touch `node_modules/glob`, `node_modules/minimatch`, `node_modules/path-scurry` or `node_modules/@isaacs/nonrecursive-glob-match`. Whichever lands second regenerates its lock on the merged main with its own declared command. #750's technical veto is not affected by this plan.
- **Q5 Advisories beyond the three named** (disclosed, non-blocking): the census found more maintainer-only advisories against code that glob 14.0.6 inlines: glob GHSA-ph72 (<= 15.0.4), GHSA-c2rc (14.0.0 to < 14.0.9), GHSA-hp5p (14.0.6 to < 14.0.8); path-scurry GHSA-86h8 (<= 3.0.1; 3.0.0 inlined); @isaacs/nonrecursive-glob-match GHSA-5r2g (< 1.1.4; 1.1.0 inlined); brace-expansion GHSA-6jwq (< 5.0.13; 5.0.12 inlined). None is in the global advisory database, so `npm audit` reports none of them. glob 15.0.7 is the first release outside all of them; 15.0.6 still inlines nonrecursive-glob-match 1.1.3 (GHSA-5r2g). This is why the target is 15.0.7 rather than the minimatch-only minimum 15.0.6.
- **Q6 Lock-level brace-expansion** (disclosed, non-blocking): the LD2 command moves `node_modules/minimatch/node_modules/brace-expansion` 5.0.12 -> 5.1.6 because npm re-resolves the subtree of a changed entry. Nothing loads it (glob 15.0.7 inlines brace-expansion 5.1.2), and both are outside GHSA-6jwq. Accepted as npm's deterministic output; pinning it to 5.1.2 would need a hand edit and is not planned.
- **Q7 Advisory churn** (disclosed, non-blocking): minimatch published 11.0.16 to 11.0.21 and glob 15.0.8 and 15.0.9 after the chosen versions. On 2026-12-22 no advisory names 11.0.15, 15.0.7, path-scurry 4.1.2, nonrecursive-glob-match 1.1.4 or brace-expansion 5.1.2. Phase 3 and the seal re-run `advisories-output.txt`; an advisory covering any inlined version stops the cycle and returns to /qor-plan.
- **Q8 Extension-host tests** (disclosed, non-blocking): `npm test` has been blocked on this host by the VS Code updater mutex in recent cycles. The FX344 suite also runs under plain mocha (it imports no `vscode`), recorded in `head-prototype-checks-output.txt`. A host or hosted-CI `npm test` pass on the exact head stays an admission condition and is not claimed until observed.
- **Q9 Ledger numbering** (disclosed, non-blocking): main's tail is Entry #1170 (chain `2093c4846435fa656baf0a4dbab7f8e443f729f4f54f1d953181f0b2eaac8fc3`); this plan's entry is #1171, branch-local. Lanes landing earlier force a re-chain (Q3).

## Findings (this cycle, independent)

Tool versions: Windows 11 Pro, Node v24.19.0, npm 11.17.0, esbuild 0.28.1, TypeScript 5.9.3, mocha 11.8.0, gh 2.101.0, qor-logic 0.176.1.

- **F1 What ships on main**: `npm ci --ignore-scripts` and `node scripts/bundle.cjs` on `git archive ca910543` give `dist/extension/main.js` sha256 `5fc773b2...d511` with one `// node_modules/glob/dist/esm/index.min.js` marker (line 90174) and no marker for minimatch, path-scurry, brace-expansion, balanced-match, @isaacs/nonrecursive-glob-match, minipass or lru-cache; `dist/acp-proxy.js` (sha256 `af22740b...7e30`) has no glob marker. The installed `index.min.js` sha256 `a5989630...0ee4` equals the packed glob 14.0.6 file. `.vscodeignore` line 50 excludes `node_modules/**`. (`bundle-prototype-output.txt`)
- **F2 What glob inlines** (`inline-census.cjs`, byte-equality of each inlined `node_modules/<pkg>/src/*` with the packed releases): glob 14.0.6 inlines minimatch 11.0.5, nonrecursive-glob-match 1.1.0, brace-expansion 5.0.12, balanced-match 4.0.4, path-scurry 3.0.0, plus lru-cache and minipass. No glob 14.x qualifies: 14.0.0-14.0.8 are themselves inside GHSA-c2rc, and 14.0.9, the last 14.x, inlines minimatch 11.0.10 (GHSA-2mvf, -49wm, -x3pc). glob 15.0.5: minimatch 11.0.13 (GHSA-x3pc). glob 15.0.6: minimatch source equal to 11.0.14, 11.0.15 and 11.0.16 but nonrecursive-glob-match 1.1.3 (GHSA-5r2g). **glob 15.0.7**: minimatch source equal to 11.0.14-11.0.16, nonrecursive-glob-match 1.1.4, brace-expansion 5.1.2, balanced-match 4.0.4, path-scurry 4.1.2; no lru-cache or minipass. Both the ESM and the CommonJS bundles agree. There is no glob 15.0.4. (`inline-census-output.txt`)
- **F3 Advisory ranges** (`gh api repos/<owner>/<repo>/security-advisories`): GHSA-2mvf >= 11.0.6 <= 11.0.10; GHSA-49wm >= 11.0.3 <= 11.0.11; GHSA-x3pc >= 11.0.8 < 11.0.14 (patched 11.0.14); none of the three is in the global database (`gh api advisories/<id>` 404). Inlined 11.0.5 is inside GHSA-49wm (and the reviewed GHSA-cf2h, -hqmv, -c859). (`advisories-output.txt`)
- **F4 Dependency shape**: glob is a direct production dependency (`"glob": "^14.0.6"`, package.json line 884). The only shipped runtime caller is `ArchitectureEngine` (`import { globSync } from 'glob';`, line 4; four `globSync` calls), constructed in `bootstrapSentinel.ts` line 10 and present in the bundle. Test-only callers: `src/test/censusCore.cjs` line 10 and `src/test/suite/index.ts` line 7. glob 15.0.7 declares `minimatch ^11.0.15` and `path-scurry ^4.1.2`, so the locked minimatch must move (11.0.5 on main and 11.0.10 on #756 do not satisfy it); the target is 11.0.15, the floor of that range, whose source equals what glob 15.0.7 inlines.
- **F5 Engines and API**: glob 15.0.7, minimatch 11.0.15 and path-scurry 4.1.2 declare `node: 20 || >=22`; `.nvmrc` is 20.18.1, CI uses `node-version: "22"` (`pr-full-test.yml` line 35), and the bundle targets node20. VS Code's embedded Node version was not checked on this host (inference: 20 or newer for ^1.101). The glob 15 changelog removes `globStream*`, `Glob#stream*`, `MatchStream` and `Pattern#markFollowGlobstar` and changes iterator types; FailSafe uses none of them. `tsc --noEmit` passes on the head prototype. (`head-prototype-checks-output.txt`)
- **F6 Lock prototype**: on copies of main's files, `npm install glob@15.0.7 --package-lock-only --ignore-scripts --before=2026-12-17T17:47:00Z` changes `package.json` only at `"glob": "^15.0.7"` and the lock in 8 entries (root, nonrecursive-glob-match 1.1.0 -> 1.1.4, glob 14.0.6 -> 15.0.7, minimatch 11.0.5 -> 11.0.15, nested brace-expansion 5.0.12 -> 5.1.6, minipass becomes dev, path-scurry 3.0.0 -> 4.1.2, nested lru-cache 11.5.3 removed). The same command on #756's files gives the same 8 entries, and the two results differ only in ws. Packed tarball sha512 values equal the registry integrity values. (`lock-prototype-output.txt`, `registry-output.txt`)
- **F7 npm audit does not discriminate**: `npm audit --package-lock-only --omit=dev` gives 2 on main, 1 (ws) on prototype A, 0 on #756 and 0 on prototype B. Because the three named advisories are maintainer-only, the audit is 0 on #756 although #756 still ships 11.0.5 code. The audit is a regression gate, not evidence of remediation. (`lock-prototype-output.txt`)
- **F8 Shipped-code delta and behaviour**: the bundle built from prototype A has main.js sha256 `937983f2...7c60`, the same single glob marker, an installed `index.min.js` equal to packed glob 15.0.7, and an unchanged `acp-proxy.js`. `section-diff.cjs --normalize` (esbuild collision renames folded) finds 2 of 1161 sections differing: the glob section and `ArchitectureEngine.ts#2`, where only the minified binding name of `globSync` changes. `glob-parity.cjs` runs the four `ArchitectureEngine` calls and the test-runner call under glob 14.0.6 and 15.0.7 over two trees, and every result list is equal (PARITY). FX344 passes 11 of 11 under plain mocha with glob 15.0.7. (`bundle-prototype-output.txt`, `glob-parity-output.txt`, `head-prototype-checks-output.txt`)

## Locked Decisions

- **LD1 Target**: glob 15.0.7, declared `^15.0.7`; locked minimatch 11.0.15, path-scurry 4.1.2, @isaacs/nonrecursive-glob-match 1.1.4, nested brace-expansion 5.1.6 (F2, F4, F6). Evidence for the line it replaces: `git show ca910543:FailSafe/extension/package.json | grep -n '"glob": "^14.0.6"'` -> `884:    "glob": "^14.0.6",`
- **LD2 One declared command writes both files**: in `FailSafe/extension`, `npm install glob@15.0.7 --package-lock-only --ignore-scripts --before=2026-12-17T17:47:00Z`. `--before` makes npm choose, for each re-resolved entry, the newest version published before that instant, so the result is reproducible and admits nothing published after glob 15.0.7. No hand edit, no `overrides`, no other package. Expected diff: exactly F6's 8 entries and the one `package.json` line; any other entry stops Phase 2.
- **LD3 The shipped glob is pinned to its census**: a new test holds a table `VERIFIED_GLOB` keyed by glob version. Its 15.0.7 row records the sha256 of `dist/esm/index.min.js` (`e3493811b65b96a31dc2157523b1252beca477f5b4388d25cc54639cce29b3a8`) and `dist/commonjs/index.min.js` (`2a860ac14b89f9646edae7dedb0b73f1a171ca485cb09c12534491017c486305`), the inlined package set and the census versions. A later glob update fails the test until a row with a new census is added. This avoids relying on `npm audit`, which cannot see these advisories (F7).
- **LD4 Advisory table as data**: the same test holds `ADVISORIES` (package, GHSA id, introduced, last affected or fixed) for the nine maintainer advisories in Q5 and F3. Every census version recorded in `VERIFIED_GLOB`, and the locked `node_modules/minimatch`, must lie outside every range for its package.
- **LD5 Bundle check outside the test suite**: `test:node` does not build `dist/`, so the bundle assertion is a separate evidence tool, `tools/bundle-inline-check.cjs <extension-root> --expect-esm-sha256 <hex>`. It exits 0 only if `dist/extension/main.js` has exactly one `// node_modules/glob/dist/esm/index.min.js` marker, no marker for minimatch, path-scurry, brace-expansion, balanced-match, @isaacs/nonrecursive-glob-match, minipass or lru-cache, `dist/acp-proxy.js` has no glob marker, and the installed `node_modules/glob/dist/esm/index.min.js` has the expected sha256. It is red on main (sha256 `a5989630...`).
- **LD6 No first-party source change**: `ArchitectureEngine.ts`, `censusCore.cjs`, `suite/index.ts` and `bundle.cjs` stay byte-identical (F5, F8). `@types/glob` (dev) stays; `tsc --noEmit` passes with it (F5).
- **LD7 Honest claim boundary**: until Phase 3 has rebuilt the bundle on the exact head and LD5 passes, no record says "remediated". After that, records say only that the bundle built from the head inlines the glob 15.0.7 code verified by the census. No record claims that any released or published FailSafe copy changed. #695 stays open for the dev-only copies and for release.

## Phase 1: Red test and bundle check

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` | NEW | `git log --oneline -1 -- FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` returns empty; `ls` returns no such file | NEW-VERIFIED |
| `.failsafe/governance/evidence/issue-695/glob/tools/bundle-inline-check.cjs` | NEW | `ls .failsafe/governance/evidence/issue-695/glob/tools/bundle-inline-check.cjs` returns no such file | NEW-VERIFIED |
| `FailSafe/extension/package.json` `"test:node"` | EXISTING-USE | `grep -n '"test:node": ' FailSafe/extension/package.json` -> `848:    "test:node": "node ./scripts/run-node-tests.cjs",` (discovers every `*.test.cjs` under `src/test`) | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/scripts/dependencyFloor.test.cjs` (pattern only) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/src/test/scripts/dependencyFloor.test.cjs` -> `06167e34` | EXISTING-VERIFIED |

### Changes

`globInlinedMatcher.test.cjs` follows the `dependencyFloor.test.cjs` shape (`node:test`, plain version arithmetic, no dependency) and stays under 150 lines; every function stays under 40 lines with nesting of 3 or less. `bundle-inline-check.cjs` stays under 80 lines. Commit both before any dependency change. Run on the Phase 1 commit, with main's `npm ci`, and record the red output in the implement record.

### Unit Tests

`globInlinedMatcher.test.cjs` reads `package.json`, `package-lock.json` and the installed `node_modules/glob`:

- G1 `package.json` declares glob as a caret range whose floor is >= 15.0.7. Red on main (`^14.0.6`).
- G2 the locked `node_modules/glob` version is a key of `VERIFIED_GLOB`, and no lock entry exists under `node_modules/glob/node_modules/`. Red on main (14.0.6 has no row).
- G3 the installed `node_modules/glob/package.json` version equals the locked version, and the sha256 of the installed `dist/esm/index.min.js` and `dist/commonjs/index.min.js` equal that row's values. Red on main.
- G4 the package set inlined in the installed `dist/esm/index.min.js.map` and `dist/commonjs/index.min.js.map` (the `node_modules/<pkg>/src/` prefixes of `sources`) equals the row's recorded set. Red on main (14.0.6 adds lru-cache and minipass).
- G5 the locked `node_modules/minimatch` is >= 11.0.15 and outside every minimatch range in `ADVISORIES`. Red on main (11.0.5 is inside GHSA-49wm) and on #756 (11.0.10 is inside all three).
- G6 every census version in every `VERIFIED_GLOB` row lies outside every `ADVISORIES` range for its package, and a deliberately vulnerable probe row (minimatch 11.0.10) is reported as inside GHSA-2mvf, GHSA-49wm and GHSA-x3pc by the same range function. A guard: green before and after, so a future row cannot record an affected version.

`bundle-inline-check.cjs`: red on a main build (exit 1, naming the sha256 mismatch). Phase 3 shows it green on the head build.

## Phase 2: Dependency change (gated by Q1)

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/package.json` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/package.json` -> `c87021b9 build(deps): Bump glob from 14.0.2 to 14.0.6` | MODIFIED-VERIFIED |
| `FailSafe/extension/package.json` `"glob": "^14.0.6"` | FITNESS | `grep -n '"glob": "^14.0.6"' FailSafe/extension/package.json` -> line 884 | FITNESS-VERIFIED |
| `FailSafe/extension/package-lock.json` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/package-lock.json` -> `d06c666b` | MODIFIED-VERIFIED |
| `FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts` (unchanged runtime caller) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts` -> `e0b8b1ee` | EXISTING-VERIFIED |
| `ArchitectureEngine.ts` `import { globSync } from 'glob';` | FITNESS | `grep -n "import { globSync } from 'glob';" FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts` -> line 4 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/censusCore.cjs` `const { globSync } = require('glob');` | FITNESS | `grep -n "const { globSync } = require('glob');" FailSafe/extension/src/test/censusCore.cjs` -> line 10 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/suite/index.ts` `import { glob } from 'glob';` | FITNESS | `grep -n "import { glob } from 'glob';" FailSafe/extension/src/test/suite/index.ts` -> line 7 | FITNESS-VERIFIED |

### Changes

Not before Q1 is answered: either it is 2026-12-31T17:46:31Z or later, or an owner-authorized admission override for glob@15.0.7 exists in the ledger. Re-run the advisory census (Q7) first. Then run the LD2 command once in `FailSafe/extension` and commit the two files alone (`build(deps): glob 15.0.7 for the bundled minimatch (#695)`). Then run `node .failsafe/governance/evidence/issue-695/glob/tools/lockdiff.cjs <main lock> FailSafe/extension/package-lock.json`, which must list exactly F6's 8 entries. `npm install --package-lock-only` under npm 11.17.0 and npm 10.9.x must leave the lock byte-identical.

### Unit Tests

- G1-G5 turn green; G6 stays green.
- `censusCore.test.cjs` and the `test:node` suite show no new failure against main's baseline.
- FX344 `ArchitectureEngine.test.ts` passes 11 of 11 (host `npm test`, or plain mocha per Q8).

## Phase 3: Verification and records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `.failsafe/governance/evidence/issue-695/glob/` implement and substantiate records | NEW | `git log --oneline -1 -- .failsafe/governance/evidence/issue-695/glob` returns empty on main | NEW-VERIFIED |
| `FailSafe/extension/scripts/bundle.cjs` (unchanged builder) | EXISTING-USE | `git log --oneline -1 -- FailSafe/extension/scripts/bundle.cjs` -> `d228d491` | EXISTING-VERIFIED |
| `bundle.cjs` entry `src/extension/main.ts` | FITNESS | `grep -n 'entryPoints: \[path.join(root, "src", "extension", "main.ts")\]' FailSafe/extension/scripts/bundle.cjs` -> line 100 | FITNESS-VERIFIED |
| `docs/FEATURE_INDEX.md` FX344 row (unchanged; n/a-justified) | EXISTING-USE | `grep -n "^| FX344 | ArchitectureEngine" docs/FEATURE_INDEX.md` -> line 460 | EXISTING-VERIFIED |
| `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` | MODIFIED | `git log --oneline -1 -- docs/META_LEDGER.md` -> `7fb134b5` | MODIFIED-VERIFIED |

### Changes

On the exact pre-seal head after `npm ci`: rebuild with `npm run bundle`; run `bundle-inline-check.cjs` (green); run `section-diff.cjs --normalize` against a main bundle built by the same commands (only the glob section and `ArchitectureEngine.ts#2` may differ); re-run `inline-census.cjs` on freshly packed tarballs and `advisories-output.txt`; run `glob-parity.cjs`; run both audits; build a host VSIX with `npm run package`, validate it, and confirm that its `extension/dist/extension/main.js` equals the bundle that was checked. Record each command, exit code and output with local paths replaced by placeholders.

### Unit Tests

- None new; Phase 3 re-runs the CI Commands at the pre-seal head.

## Definition of Done

### Deliverable: bundled glob outside the advisory ranges

- **D1**: The extension bundle built from this branch's head inlines glob 15.0.7, whose inlined minimatch source equals 11.0.14-11.0.16 (outside GHSA-2mvf, GHSA-49wm and GHSA-x3pc) and whose other inlined packages are outside the six further advisories in Q5. The lock lists glob 15.0.7 and minimatch 11.0.15. Runtime behaviour of `ArchitectureEngine` is unchanged.
- **D2**: `package.json` differs from main only at `"glob": "^15.0.7"`; `package-lock.json` differs only in F6's 8 entries (plus ws if #756 landed first, Q3); `globInlinedMatcher.test.cjs` with `VERIFIED_GLOB` and `ADVISORIES` as LD3 and LD4; `bundle-inline-check.cjs` as LD5; no other file under `FailSafe/` changes.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch, chained from the previous tail; Governance Index Last Reviewed refreshed; Q1 and Q2 owner decisions cited by reference; no workflow, version, tag, signing, credential or publication change; no record claims remediation of any released or published copy (LD7).
- **D4**: `node --test FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` fails G1-G5 on the Phase 1 commit with main's `npm ci` and passes G1-G6 at the head; `bundle-inline-check.cjs` exits 1 on a main build and 0 on the head build; `section-diff.cjs --normalize` reports only the two expected sections; `glob-parity.cjs` prints PARITY; FX344 passes 11 of 11; `test:node` shows no new failure against main; `npm audit --omit=dev` reports no glob, minimatch, path-scurry or brace-expansion record.

## Feature Inventory Touches

- `FX344` - n/a-justified - `FailSafe/extension/src/test/sentinel/ArchitectureEngine.test.ts` - analyzeWorkspace keeps its 11 behaviours (polyglot, service bloat, framework soup, god module, score) with glob 15.0.7 behind `globSync`

## CI Commands

- `npm --prefix FailSafe/extension ci` - clean install from the lock
- `node --test FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` - G1-G6 (red on the Phase 1 commit, green at the head)
- `npm --prefix FailSafe/extension run compile` - TypeScript against glob 15 types
- `npm --prefix FailSafe/extension run lint` - lint
- `npm --prefix FailSafe/extension run test:node` - every Node suite, including censusCore and dependency floors
- `npm --prefix FailSafe/extension run test:runner-coverage` - the new test file has a runner
- `node FailSafe/extension/node_modules/mocha/bin/mocha.js --ui tdd FailSafe/extension/out/test/sentinel/ArchitectureEngine.test.js` - FX344 without the extension host (Q8)
- `npm --prefix FailSafe/extension test` - extension-host suites (admission condition if host-blocked)
- `npm --prefix FailSafe/extension run bundle` - rebuild `dist/` from the head
- `node .failsafe/governance/evidence/issue-695/glob/tools/bundle-inline-check.cjs FailSafe/extension --expect-esm-sha256 e3493811b65b96a31dc2157523b1252beca477f5b4388d25cc54639cce29b3a8` - shipped-bundle assertion (LD5)
- `node .failsafe/governance/evidence/issue-695/glob/tools/section-diff.cjs <main-build>/dist/extension/main.js FailSafe/extension/dist/extension/main.js --normalize` - only the glob section and `ArchitectureEngine.ts#2` differ
- `node .failsafe/governance/evidence/issue-695/glob/tools/inline-census.cjs <scratch>/x` - census on freshly packed tarballs
- `node .failsafe/governance/evidence/issue-695/glob/tools/glob-parity.cjs <glob-14.0.6>/dist/commonjs/index.min.js <glob-15.0.7>/dist/commonjs/index.min.js FailSafe/extension` - result parity of the runtime calls
- `npm --prefix FailSafe/extension audit --omit=dev` - production audit (regression gate only, F7)
- `npm --prefix FailSafe/extension audit` - full audit, compared record by record with main
- `npm --prefix FailSafe/extension run package` - host VSIX whose `extension/dist/extension/main.js` must equal the checked bundle
- `node FailSafe/extension/scripts/validate-vsix.cjs <host.vsix>` - VSIX validation
