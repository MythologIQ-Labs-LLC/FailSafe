# AUDIT REPORT - plan-695-glob-bundled-minimatch, iteration 1

**Date**: 2026-12-22T17:45:00Z
**Phase**: GATE (native /qor-audit, frozen qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-695-glob-bundled-minimatch.md` (iteration 1, sha256 `f02267682646654586c4121dc1b8dc528fa35a54009be847d5a95c936afa7bee`, verified)
**Session**: `2026-12-22T1444-1f6723` (plan gate `plan-iter1.json`)
**Branch / head**: `fix/695-glob-bundled-minimatch` at `6bc2561a` (isolated worktree `failsafe-695-glob`), base protected main `ca910543`; `origin/main` is now `63bbd5cf` (#756 merged)
**Risk Grade**: L3
**Judge**: fresh-context independent AI Judge (Claude). The Judge did not write this plan. No human reviewed this audit.
**Human oversight**: `override` under owner authorization 13 (`.failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-13.md`, source sha256 `94ae39ea...7a4` verified). Override means no human reviewed this gate. It does not change any technical finding or this VETO.

## Verdict: VETO

Three grounds: V1 `coverage-gap` (the advisory guard that replaces `npm audit` leaves out the globally published advisories that cover the inlined copy, including the HIGH GHSA-cf2h that the shipped minimatch 11.0.5 is inside) and V2 `specification-drift` (Q1, Q2 and the Phase 2 gate still offer a cooling exception and treat oversight as open, after owner authorization 13 settled both) and V3 `coverage-gap` (LD5 keeps the shipped-bundle assertion out of the test suite on a premise that the repository's own `bundleDeps.test.cjs` contradicts, so CI never re-checks the shipped bundle). The technical direction is sound. glob 15.0.7, the census, the lock command and the claim boundary all reproduce.

## Step 0 / preflight

| Check | Result |
|---|---|
| Plan sha256 | `f0226768...7bee`, equal to the recorded value and to ledger #1171's Content Hash |
| Ledger #1171 | `chain_hash(f0226768..., 2093c484...8fc3)` = `fa9693664d3d504f21d1f7008153eaca9005c5cbe34502929a1223d102fba774`, matching the recorded value; #1171 is the tail |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (pre-anchor residuals #235, #236, #340, #382 disclosed) |
| `governance_health --profile skill-entry` | 8/8 OK |
| Plan gate | `.qor/gates/2026-12-22T1444-1f6723/plan-iter1.json` present (singleton `plan.json`) |
| `plan_iteration_status_lint`, `plan_test_lint`, `plan_feature_tdd_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint` | no findings |
| `plan_grep_lint` | 1 citation truth-checked, rc 0 |
| Owner authorization 13 | source sha256 `94ae39ea1113ce98fc551700b83df034f98830a2b66b483a460cfaf920c527a4` verified; recorded as `OWNER-OVERRIDE-AUTHORIZATION-13.md` |
| Worktree | clean at `6bc2561a` before this audit; no earlier audit entry, gate or report for this plan exists |
| `npm run test:node` (after `npm ci --ignore-scripts` and `npm run compile`, no `dist/`) | 1627 tests, 1612 pass, 3 fail, 12 skipped. The 3 failures are all `bundleDeps.test.cjs` ("no bundle at .../dist/extension/main.js: run npm run bundle first"; one also needs the voice-pack copy). They come from this host having no bundle, not from the plan (no source change). After `npm run bundle`, `node --test src/test/scripts/bundleDeps.test.cjs` passes 3 of 3. They are evidence for V3 |

## Reproduction (independent, Windows 11, Node v24.19.0, npm 11.17.0, gh 2.101.0)

1. **Registry publish times** (`npm view <pkg> time`): glob 14.0.6 2026-11-12T12:02:26Z; 15.0.6 2026-12-17T17:34:28Z; **15.0.7 2026-12-17T17:46:31.444Z**; 15.0.8 2026-12-17T23:23:28Z; minimatch 11.0.5 2026-11-05; 11.0.10 2026-11-30; 11.0.14 2026-12-17T17:22:48Z; **11.0.15 2026-12-17T17:42:49.107Z**; 11.0.16 22:59:20Z; @isaacs/nonrecursive-glob-match 1.1.4 2026-12-17T17:37:26Z; brace-expansion 5.1.2 2026-11-30, 5.1.6 2026-12-17T09:29:18Z; path-scurry 4.1.2 2026-12-13T21:19:29Z. All match Q1. glob 15.0.7 declares `minimatch ^11.0.15`, `path-scurry ^4.1.2`, engines `node: 20 || >=22`; minimatch 11.0.15 the same engines.
2. **Pinned bytes** (`npm pack`): glob 15.0.7 `dist/esm/index.min.js` sha256 `e3493811...b3a8` and `dist/commonjs/index.min.js` `2a860ac1...6305` equal LD3; glob 14.0.6 esm `a5989630...0ee4` equals F1/LD5.
3. **Census**: the plan's `inline-census.cjs`, run on freshly packed tarballs, gives glob 14.0.6 (esm and commonjs): minimatch EQUAL ["11.0.5"], nonrecursive 1.1.0, brace-expansion 5.0.12, balanced-match 4.0.4, path-scurry 3.0.0, plus lru-cache and minipass. glob 15.0.7: minimatch EQUAL ["11.0.14","11.0.15","11.0.16"], nonrecursive 1.1.4, brace-expansion 5.1.2, balanced-match 4.0.4, path-scurry 4.1.2; path-scurry is inlined from `src/index.ts`, so 15.0.7 carries no lru-cache or minipass. F2 holds.
4. **Bundling path**: `scripts/bundle.cjs` lines 99-108 bundle `src/extension/main.ts` with esbuild, `format: "cjs"`, `platform: "node"`, `target: "node20"`, externals `vscode` and `better-sqlite3` only. glob is imported with `import`, so esbuild resolves the `exports["."].import` condition, `./dist/esm/index.min.js` (glob 15.0.7 `exports`). The Judge rebuilt the bundle in the worktree at `6bc2561a`, which has no `FailSafe/` change from `ca910543` (`npm ci --ignore-scripts`, `npm run compile`, `npm run bundle`, rc 0). `dist/extension/main.js` sha256 `5fc773b2eba0b8dab4ec99ad2302fd2a520f35b130d24a5f9ee52885e3c9d511`; exactly one `// node_modules/glob/dist/esm/index.min.js` marker (line 90174); no minimatch, path-scurry, brace-expansion, balanced-match, @isaacs, minipass or lru-cache marker. `dist/acp-proxy.js` sha256 `af22740bfb757f264d1e1b41b68cd8d28429c8250adf70ae79f91a6aa45f7e30` has no glob marker. The installed `node_modules/glob/dist/esm/index.min.js` is `a5989630...0ee4` (packed 14.0.6). F1 reproduces byte for byte: the shipped code today is glob 14.0.6's inlined minimatch 11.0.5. The F8 head-prototype bundle (`937983f2`) was not rebuilt by the Judge; Phase 3 must re-establish it (LD7).
5. **Lock command (LD2)**: run on copies of `ca910543` and of `origin/main 63bbd5cf` files. rc 0 for both; `package.json` changes only line 884 to `"glob": "^15.0.7"`; `lockdiff.cjs` reports exactly 8 entries on both (minimatch 11.0.5 -> 11.0.15 on ca910543, 11.0.10 -> 11.0.15 on 63bbd5cf). F6 and the Q3 prediction hold.
6. **Advisories** (`gh api repos/<owner>/<repo>/security-advisories`, `gh api advisories/<id>`), full repository lists:
   - minimatch: x3pc >= 11.0.8 < 11.0.14; 49wm >= 11.0.3 <= 11.0.11; 2mvf >= 11.0.6 <= 11.0.10 (these three return 404 globally); **3924** >= 11.0.6 <= 11.0.9 (global, low); **cf2h** >= 11.0.0 <= 11.0.6 (global, **high**); **c859** >= 7.4.0 <= 11.0.7 (global, medium); **hqmv** >= 11.0.3 <= 11.0.7 (global, medium); **g3hv** global >= 7.0.0 < 11.0.1 (medium; the repository record's range field reads only "10.2.6"); plus 10.x and older (23c5, 7r86, 3ppc).
   - glob: ph72 >= 10.4.0 <= 15.0.4; c2rc 14.0.0-< 14.0.9 and 15.0.0-< 15.0.3; hp5p 14.0.6-< 14.0.8 and 15.0.0-< 15.0.1; **c6wh** >= 14.0.0 < 14.0.6 (global); **qxr8** >= 13.0.5 <= 14.0.5 (global); **3g3m** 9.0.0-14.0.1; **5j98** 10.2.0-< 10.5.0, 11.0.x.
   - brace-expansion: 6jwq (< 5.0.13, 404 globally) and eight older records (q2hr < 5.0.12, qhr7 < 5.0.11, 6j4f < 5.0.10, rgw5 < 5.0.9, mh99 <= 5.0.7, 3jxr < 5.0.7, jxxr 5.0.0-< 5.0.6, f886 5.0.0-< 5.0.5).
   - path-scurry: 86h8 <= 3.0.1. @isaacs/nonrecursive-glob-match: 5r2g < 1.1.4. lru-cache and minipass repositories: none.
   - Result: the glob 15.0.7 census versions (minimatch 11.0.14-11.0.16, brace-expansion 5.1.2, nonrecursive 1.1.4, path-scurry 4.1.2, glob 15.0.7) are outside **every** listed range. The shipped glob 14.0.6 copy, minimatch 11.0.5, is inside 49wm, **cf2h (high)**, c859 and hqmv. It is not inside g3hv (global range < 11.0.1), so the coordinator brief's "exposed to GHSA-g3hv-75wg-m249" did not reproduce.

## Cooling determination (Judge ruling)

Two repository rules apply to this change, because it changes a direct production dependency across a major version (`"glob": "^14.0.6"` -> `"^15.0.7"`):

- **R-7**: `docs/security/SUPPLY_CHAIN_BASELINE.md` line 25, "New direct dependencies (and major bumps) should age >= 7 days on the registry before adoption". glob@15.0.7 is eligible at **2026-12-24T17:46:31Z**.
- **R-14**: the shipped dependency-admission lint, `DEFAULT_THRESHOLD_DAYS = 14` (`dependency-admission-core.ts` line 172), `status = 'clean'` only when `floor(age days) >= 14` (lines 156-158). It covers this change: `concreteVersion("^15.0.7")` gives `15.0.7` (caret accepted, lines 61-69), and `diffDeps` emits the bump. It auto-runs on every new SESSION SEAL (`substrate-command.ts` lines 108-136). On 2026-12-24 it reports `within-cooling-window` for glob@15.0.7 (age 7), and its only remedy other than waiting is a `**Dependency admission override**` ledger line (`DependencyAdmissionLintModule.ts` lines 207-212), which is a cooling exception.

The #756 precedent (main ledger, ws 8.23.4) relied on R-14 being inapplicable to a lockfile-only change. Here R-14 applies. Owner authorization 13 forbids any cooling exception, so this change can only satisfy R-14 by waiting. **Eligible: 2026-12-31T17:46:31Z** (14 days after glob 15.0.7's publish at 2026-12-17T17:46:31.444Z; `floor` reaches 14 at that instant). The December 24 target is not available. Every other admitted package was published earlier than glob 15.0.7 (minimatch 11.0.15 at 17:42:49Z the same day; R-7 2026-12-24T17:42:49Z, R-14 2026-12-31T17:42:49Z) and is eligible first. minimatch is a transitive, lockfile-only change, so R-14 does not lint it and R-7 does not strictly name it. Its own dates still fall before glob's, so glob's date governs.

## Findings

### V1 coverage-gap: the advisory guard leaves out the global advisories that cover the inlined copy

LD3 and LD4 build `VERIFIED_GLOB` and `ADVISORIES` because `npm audit` cannot see inlined code (F7). LD4 and Q5 limit `ADVISORIES` to "the nine maintainer advisories", selected because they are absent from the global database. That criterion is wrong. `npm audit` reads the lockfile, so it cannot see any advisory, global or maintainer-only, against the copy that glob inlines into `dist/extension/main.js`. Reproduced: on #756 (now main 63bbd5cf) the lock holds minimatch 11.0.10, which is outside cf2h, c859 and hqmv, so `npm audit --omit=dev` is 0. The bundle still ships 11.0.5, which is inside **GHSA-cf2h (high)**, GHSA-c859 and GHSA-hqmv. None of these is in the plan's table.

Consequences:
- G5 and G6 cannot reject a future `VERIFIED_GLOB` row whose census records, for example, minimatch 11.0.7 (inside c859 and hqmv) or 11.0.6 (inside cf2h). G6's stated purpose ("a future row cannot record an affected version") is true only for the nine.
- The plan's exposure record (title, D1, `originating_remediation`, F3's parenthetical "reviewed") names the shipped exposure as maintainer-only advisories, and leaves out the one high-severity advisory that covers the shipped code. LD7 requires that records be accurate.

The selected target is not affected. glob 15.0.7's census is outside every range listed in Reproduction 6.

### V2 specification-drift: Q1, Q2 and the Phase 2 gate contradict owner authorization 13

Q1 offers option (b), an owner-authorized admission override for glob@15.0.7. The Phase 2 gate still accepts "or an owner-authorized admission override for glob@15.0.7 exists in the ledger". Owner authorization 13 says "No cooling exception", so that path is no longer admissible. Q1 also leaves the choice between R-7 and R-14 to the owner. The owner returned it as "the applicable cooling requirements", so the plan itself must name the binding rule and date. Q2 still reads OWNER DECISION, but authorization 13 grants `override` for the audit and seal gates of this cycle. The plan therefore gates Phase 2 on an exception path the owner has excluded and records two settled decisions as open.

### V3 coverage-gap: the shipped-bundle assertion is kept out of CI on a false premise

LD5 says "`test:node` does not build `dist/`, so the bundle assertion is a separate evidence tool" and runs it once, in Phase 3. The repository already asserts shipped-bundle contents inside the suite: `FailSafe/extension/src/test/scripts/bundleDeps.test.cjs` (C2 T5, last changed `3ba3373b`) reads `dist/extension/main.js`, collects its `// node_modules/...` markers, and states "A missing bundle fails, it does not skip" and "CI's pretest builds it". In CI, `pr-full-test.yml` runs `npm run test:all` (package.json line 833: `... && npm test && npm run test:node && ...`). `npm test`'s `pretest` runs `build:package` (`compile && bundle && package:voice-pack`, lines 823 and 828), so the bundle exists when `test:node` runs. The Judge's own `test:node` run (above) shows the suite does reach that file.

As planned, nothing in CI checks the claim LD7 and D1 depend on: exactly one glob section in `main.js`, no separately bundled minimatch, path-scurry, brace-expansion, nonrecursive-glob-match, lru-cache or minipass copy, and no glob in `acp-proxy.js`. G2/G3 pin only `node_modules/glob` and its nested folder. They do not catch a different production dependency that later brings its own minimatch 11.0.5 into the bundle, or a hoisting change that makes esbuild resolve another glob copy. The one-time Phase 3 run cannot see these regressions after the seal.

### Confirmations (not grounds)

- The claim boundary holds. LD7 and D1-D4 claim nothing remediated until Phase 3 has rebuilt the bundle on the exact head and `bundle-inline-check.cjs` passes. No released or published copy is claimed to change. The owner's "Verify the actual shipped minimatch dependency and advisory resolution" is met by Phase 3 as written.
- Tests exercise real behaviour (subject to V3). G3 hashes the installed minified bundles; G4 parses the installed source maps; G5/G6 run the range function on real lock data and on a vulnerable probe row. `bundle-inline-check.cjs` inspects the real built `main.js` and `acp-proxy.js`. FX344 and `glob-parity.cjs` run the real `globSync` calls. G1 and G2 are manifest and lock checks, appropriate for a dependency gate. No assertion only checks that something exists.
- Section 4 Razor: the new test is bounded to under 150 lines and the bundle check to under 80, functions <= 40 lines, nesting <= 3. `scripts/bundle.cjs` (300 lines) is excluded and unchanged. Existing evidence tools are 16-71 lines. No ternary chains are specified.
- No hallucinated dependency: glob 15.0.7, minimatch 11.0.15, path-scurry 4.1.2, nonrecursive-glob-match 1.1.4, brace-expansion 5.1.6 exist with the cited integrity and dates. No new package is introduced; `overrides` are excluded.
- Engines and #592: glob 15 drops Node 18 (`18 || 20 || >=22` -> `20 || >=22`); minimatch 11.0.5 already required `20 || >=22`, so no supported runtime is lost. `.nvmrc` 20.18.1, CI `node-version: "22"` (pr-full-test.yml line 35 and 9 other legs), esbuild `target: "node20"`. #592's "supported Node runtime" work stays separately governed (SYSTEM_STATE.md line 185). VS Code ^1.101's embedded Node is reported as unchecked (F5); not a ground.
- API: the only runtime caller is `ArchitectureEngine` `globSync`. The removed glob 15 APIs are not used (grep). F8 parity and `tsc --noEmit` are reported in the evidence. Phase 2/3 re-run them.
- Q3 is now live: #756 merged into main as 63bbd5cf. The plan's Q3 procedure (merge main, regenerate the lock with LD2, re-chain) applies. Reproduction 5 confirms the result on 63bbd5cf. This is not a ground, but iteration 2 should state that the branch is active.
- Q6 (nested brace-expansion 5.1.6, unloaded) and Q7 (re-run the advisory census at implement and seal) are acceptable.

## Required actions (iteration 2)

1. **V1**: Make `ADVISORIES` the complete set for each package in any `VERIFIED_GLOB` row's inlined set and for glob itself. Include every advisory in that package's repository advisory list and every global-database advisory for the package, whatever its global status. State the selection rule and the date in the plan, and re-run it at implement and seal (Q7). At minimum add minimatch cf2h, c859, hqmv, 3924, g3hv (global range); glob c6wh, qxr8, 3g3m, 5j98; and the brace-expansion records whose ranges reach 5.x. Extend the G6 probe to a globally published advisory, for example minimatch 11.0.5 reported inside cf2h, c859, hqmv and 49wm. Correct the exposure statements (title or summary, D1, `originating_remediation`, F3, Q5, F7) to say the shipped 11.0.5 is inside GHSA-49wm, GHSA-cf2h (high), GHSA-c859 and GHSA-hqmv, and that `npm audit` cannot see any advisory against inlined code.
2. **V2**: Record owner authorization 13 in Q1 and Q2. In Q1, name both rules (R-7, R-14), state that R-14 applies to this direct-dependency change, and fix the earliest Phase 2 time at 2026-12-31T17:46:31Z. Delete option (b) and the override alternative from the Phase 2 gate. State that no `Dependency admission override` line is written for any package in this cycle. In Q2, cite authorization 13 (`override` for the audit and seal gates; no human review; vetoes preserved).
3. **V3**: Put the shipped-bundle assertions of LD5 into the suite as a `bundleDeps.test.cjs`-style test (a new `*.test.cjs`, or new cases in `bundleDeps.test.cjs` if that stays within the Razor). The test reads `dist/extension/main.js` and `dist/acp-proxy.js`, fails rather than skips when the bundle is missing, and asserts: exactly one `node_modules/glob/dist/esm/index.min.js` marker; no `node_modules/minimatch/`, `path-scurry/`, `brace-expansion/`, `balanced-match/`, `@isaacs/nonrecursive-glob-match/`, `minipass/` or `lru-cache/` marker; no glob marker in `acp-proxy.js`; and the bundled glob section's bytes match the `VERIFIED_GLOB` row, or the installed `index.min.js` matches it. Record red on a main build and green on the head build. `bundle-inline-check.cjs` may remain an evidence wrapper. Correct LD5's premise.
4. Update Q3 to say that #756 has merged (main 63bbd5cf) and that the merge-and-regenerate branch is the active path before Phase 2.
5. Then run a fresh-context `/qor-audit` iteration 2.

## Disposition

VETO. The Governor amends V1, V2 and V3 (plan iteration 2). Phase 1 (red test) may not start until a PASS. Phase 2 may not start before 2026-12-31T17:46:31Z under any verdict. Shadow Genome failure entry recorded. Nothing implemented, pushed or merged.
