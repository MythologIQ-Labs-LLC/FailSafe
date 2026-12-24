# Implementation record: plan-695-glob-bundled-minimatch (#695, glob lane)

**Status**: Phases 1, 2 and 3 done (2026-12-23). Phase 2 ran before 2026-12-31T17:46:32Z under owner authorization 15, a cooling override for glob 15.0.7 only (see "Phases 2 and 3" below). The bundle built from head `8a235a70` inlines glob 15.0.7, whose code is outside the LD4 table; no released or published copy changed (LD7). Not sealed, pushed or merged. The Phase 1 text below is kept as written on 2026-12-22.
**Plan**: `.failsafe/governance/plans/plan-695-glob-bundled-minimatch.md`, iteration 2, sha256 `3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d` (sealed; not edited)
**Audit**: Judge PASS, ledger #1174, chain `ed7ae744b256e45236bfe4c9de82440f50ac509d9f4bf9e56de698712d1f79e8`; report `AUDIT-PLAN-iter2.md` (sha256 `a7eff669...2a6e`, byte-equal to `.agent/staging/AUDIT_REPORT.md`)
**Session**: `2026-12-22T1444-1f6723`. **Branch**: `fix/695-glob-bundled-minimatch` (isolated worktree, not pushed)
**Host**: Windows 11 Pro, Node v24.19.0, npm 11.17.0, frozen qor-logic 0.176.1. Paths: `<WT>` = worktree, `<TEMP>` = session scratch, `<HOME>` = user profile.

## Gate steps (qor-implement, Phase 1)

| Step | Command | Result |
|---|---|---|
| Governance health | `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T1444-1f6723/audit.json --plan-digest 3657bb42...ab0d` | 0 findings, rc 0 |
| Fragility | `qor-logic scripts workspace_fragility_check --repo-root .` | `fragility=high action=branch_only` (WARN-only). Work stays on this isolated branch, inside the Phase 1 scope. |
| Intent lock | `qor-logic reliability intent_lock capture --session 2026-12-22T1444-1f6723 --plan <plan> --audit .agent/staging/AUDIT_REPORT.md` | `LOCKED: 2026-12-22T1444-1f6723`. The plan hash is `3657bb42...ab0d`, the audit hash `a7eff669...2a6e`, and head `eeb92ee4`, captured at 2026-12-22T18:10:56Z. The lock file is `.qor/intent-lock/2026-12-22T1444-1f6723.json`, which is local because `.qor/` is gitignored. |

## Phase 1: red tests (commit `3dba0542`)

| File | Lines | Content |
|---|---|---|
| `FailSafe/extension/src/test/scripts/globVerified.cjs` | 144 | `VERIFIED_GLOB` (LD3), `ADVISORIES` (33 rows, LD4 table), `QUERIED`, `QUERIED_ON` = `2026-12-22`, `compareVersions`, `affectedBy`, `bundleMarkers` (pure; no I/O) |
| `FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs` | 150 | G1-G6. G5 is split into G5a (minimatch floor) and G5b (production advisories), so that both red reasons are reported. |
| `FailSafe/extension/src/test/scripts/globBundle.test.cjs` | 76 | B1-B4. A missing `dist/` fails all four tests; none is skipped. |

Razor: every file is under 250 lines and every function under 40; the largest callback is the G6 `describe` at 35 lines. Nesting is at most 3 and there are no nested ternaries. No first-party source, `package.json` or `package-lock.json` changed.

Implementation choices within the plan:
- **Judge O3**: the VERIFIED_GLOB 15.0.7 census records balanced-match as `4.0.2`, `4.0.3` and `4.0.4`, because the inlined file is byte-equal to all three. G6a therefore checks all three.
- `bundleMarkers` keeps duplicates, so a second copy of the same glob module fails B1.
- G4 names each inlined package by the last `node_modules/` segment of a source-map source, so a nested copy is named by its own package.
- B4 hashes the file named by the single glob marker actually in `main.js`.

### Red results on this tree

This worktree's FailSafe/ is main `ca910543`: glob 14.0.6, lock minimatch 11.0.5. `npm ci` and then `npm run bundle` produced `main.js` `5fc773b2...d511`, which equals plan F1. The full outputs are in `phase1-red-output.txt`, sections 1-5.

| Test | Result | Failing assertion |
|---|---|---|
| G1 | FAIL | `glob floor 14.0.6 is below 15.0.7` |
| G2 | FAIL | `locked glob 14.0.6 has no VERIFIED_GLOB row` |
| G3 | FAIL | `installed glob 14.0.6 (esm a5989630...0ee4, commonjs af628972...d2640) has no VERIFIED_GLOB row` |
| G4 | FAIL | `installed glob 14.0.6 has no VERIFIED_GLOB row; esm inlines @isaacs/nonrecursive-glob-match, balanced-match, brace-expansion, lru-cache, minimatch, minipass, path-scurry` |
| G5a | FAIL | `locked minimatch 11.0.5 is below 11.0.15` |
| G5b | FAIL | deepStrictEqual against `[]`. Actual: nonrecursive-glob-match 1.1.0 -> GHSA-5r2g; glob 14.0.6 -> ph72, c2rc, hp5p; minimatch 11.0.5 -> cf2h, c859, hqmv, 49wm; minimatch/node_modules/brace-expansion 5.0.12 -> 6jwq; path-scurry 3.0.0 -> 86h8 |
| G6a, G6b, G6c | PASS | guard |
| B1, B2, B3 | PASS | guard (one glob marker, `node_modules/glob/dist/esm/index.min.js`; no stack marker; no glob in acp-proxy) |
| B4 | FAIL | `installed glob 14.0.6 (node_modules/glob/dist/esm/index.min.js sha256 a5989630...0ee4) has no VERIFIED_GLOB row` |

**Against main 63bbd5cf's lock** (section 2, scratch copy): G1-G4 and G5a fail in the same way, with G5a reading `locked minimatch 11.0.10 is below 11.0.15`. G5b lists exactly the plan's G5 prediction: glob 14.0.6 -> ph72, c2rc, hp5p; minimatch 11.0.10 -> 49wm, 2mvf, x3pc; nonrecursive-glob-match 1.1.0 -> 5r2g; brace-expansion 5.0.12 -> 6jwq; path-scurry 3.0.0 -> 86h8.

**Missing bundle** (section 3): B1-B4 each fail with `no bundle at ...: run npm run bundle first`; skipped is 0.

**Green probe** (section 4; scratch only, not Phase 2): 63bbd5cf's package files after the LD2 command, with a freshly packed glob 15.0.7, pass G1-G6 (9/9). The B4 green run on a 15.0.7 bundle remains a Phase 2/3 observation.

**Full suite**: `test:runner-coverage` PASS (811 files; 144 test:node). `test:node`: 1640 tests, 1621 pass, 7 fail, 12 skipped. The 7 failures are exactly G1, G2, G3, G4, G5a, G5b and B4. All 12 skips are existing platform skips (POSIX rows and file-symlink EPERM on win32). There are no other failures.

## Plan citation observations (recorded here; the sealed plan is not edited)

- **O1**: the Phase 2 Affected Files row for `package-lock.json` cites `d06c666b` as "main 63bbd5cf's file after the Q3 merge". 63bbd5cf's lock was last changed at `240c9e43`. Phase 2 cites `240c9e43`, or whatever `git log --oneline -1 -- FailSafe/extension/package-lock.json` shows after the Q3 merge.
- **O2**: the Phase 3 row for `docs/META_LEDGER.md` cites `8e2836d5`. The last ledger change before Phase 1 is `ab7effb1`, the plan commit; the audit commit `eeb92ee4` also touched the ledger. Phase 3 cites the value current at that time.

## Remaining (as written at Phase 1, 2026-12-22; superseded by "Phases 2 and 3" below)

- **Phase 2**, not before **2026-12-31T17:46:32Z** (R-14; owner authorization 13 grants no cooling exception). Its preconditions are the Q3 merge of `origin/main` by merge commit, the ledger re-chain after main's tail, and a re-run of the LD4 queries (Q7). The step is then to run the LD2 command once and commit the two package files alone. Then check `lockdiff.cjs` (exactly 8 entries) and lock idempotence under npm 11.17.0 and 10.9.x. No `**Dependency admission override**` line is written.
- **Phase 3**: on the exact head, `npm ci` and `npm run bundle`, then G1-G6 and B1-B4 green. Also: `section-diff.cjs --normalize`, the `inline-census.cjs` and LD4 re-queries, `glob-parity.cjs`, both audits, FX344 (11/11), and a host VSIX equal to the checked bundle. Then the ledger IMPLEMENT entry and the governance index and system state updates.

## Phases 2 and 3 (2026-12-23, under owner authorization 15)

**Owner authorization 15** (`OWNER-OVERRIDE-AUTHORIZATION-15.md`; source `<TEMP>/OWNER-AUTHORIZATION-15.md` sha256 `643ac9043e2c99013bc48a20f67f2c6ce3168705e08632b69682e0f4fd341e47`, verified before use). The owner's words, verbatim:

> why can't 695 dependency update go before 12-31?  If that's our governance, override it.

As recorded by the coordinator, this is a dependency-admission cooling override for **glob 15.0.7 only**, replacing authorization 13's "No cooling exception" for that package and version. The independent audit and seal, every technical VETO, and the check of the shipped minimatch version and each advisory before calling the work done are unchanged. No authority to merge, release, tag or publish is granted.

**Dependency admission override** (the ledger line, in this cycle's IMPLEMENT entry, format of frozen qor-logic 0.176.1 `_dep_admit_common.parse_override_entries` and FailSafe's `dependency-admission-core.ts` `parseOverrideEntries`): the IMPLEMENT entry's field line reads `**Dependency admission override**: glob@15.0.7; upload_age_days=6; justification=owner authorization 15 of 2026-12-23 (.failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-15.md, source sha256 643ac9043e2c99013bc48a20f67f2c6ce3168705e08632b69682e0f4fd341e47), owner's words "why can't 695 dependency update go before 12-31?  If that's our governance, override it.", for glob 15.0.7 only: it replaces the shipped glob 14.0.6 code, whose inlined minimatch 11.0.5 is inside GHSA-cf2h-pxjq-68xw (high), GHSA-c859-jr93-m5j4 and GHSA-hqmv-qgp3-jx75 and which is inside 7 more maintainer advisories (#695); due diligence before admission: trusted-publisher SLSA v1 provenance (tag v15.0.7, commit 2ab1d0e2) verified by npm audit signatures, tarball diff against 15.0.6 limited to the inlined GHSA-5r2g fix, no install scripts in the closure, closure outside every GitHub advisory on 2026-12-23; 30-day re-evaluation applies`. The 30-day re-evaluation (`dep_admit_override_tracker`, doctrine "Follow-up re-evaluation") applies: the entry becomes due 30 days after its Timestamp, and the result lands as a `**Dependency admission follow-up**:` line in a later IMPLEMENT entry. `docs/security/SUPPLY_CHAIN_BASELINE.md` section 2 (line 25, "should age >= 7 days", documented policy) has no override mechanism of its own; authorization 15 covers it for glob 15.0.7 (a major bump; 7 days would be reached at 2026-12-24T17:46:32Z), and this record is where that is stated. The override is not used for any other package: the other entries the LD2 command moved (minimatch 11.0.15, @isaacs/nonrecursive-glob-match 1.1.4, brace-expansion 5.1.6, path-scurry 4.1.2) are transitive lock entries that the direct-dependency admission lint does not examine (plan Q1).

### Supply-chain due diligence (before the LD2 command; `phase2-3-output.txt` sections 1-4)

The override skips the wait, not the checks the wait exists for. Done first, at 2026-12-23T20:32Z-20:35Z; nothing found.

| Check | Result |
|---|---|
| Publisher | `npm view glob@15.0.7`: published by "GitHub Actions" via npm trusted publishing (OIDC, `trustedPublisher: github`), approver `isaacs`; sole maintainer `isaacs`. `gitHead` `2ab1d0e2`. |
| Integrity | `dist.integrity` `sha512-djkF0WtM...ygmw==` equals the sha512 of the freshly packed tarball (sha256 `82691c91...da58`) and the lock's `integrity` for `node_modules/glob`. |
| Provenance | SLSA v1 provenance attestation present. `npm audit signatures` on a scratch install of the closure: 6 packages with verified registry signatures, 5 with verified attestations, 0 invalid, 0 missing. The decoded glob statement names subject `pkg:npm/glob@15.0.7` with the same sha512, source `github.com/isaacs/node-glob`, workflow `.github/workflows/release.yml`, ref `refs/tags/v15.0.7`, commit `2ab1d0e2`. `gh api`: tag `v15.0.7` points at `2ab1d0e2`, whose GitHub signature verifies. minimatch 11.0.15, nonrecursive-glob-match 1.1.4, brace-expansion 5.1.6 and path-scurry 4.1.2 carry SLSA v1 provenance from their own repositories' release workflows; balanced-match 4.0.4 (already in the lock, unchanged) has a verified registry signature and no provenance. |
| Tarball content | 15.0.7 against 15.0.6: identical 72-file lists. Only `package.json` (version; `minimatch` `^11.0.14` -> `^11.0.15`) and the four `dist/{esm,commonjs}/index.min.js{,.map}` files differ. In both source maps exactly one `sourcesContent` entry changed: the inlined `@isaacs/nonrecursive-glob-match/src/index.ts` (1.1.3 -> 1.1.4), whose diff only adds a work counter (`tick()`, `MAX_WORK = 1 << 22`, `RangeError('pattern is too complex to match')`), the GHSA-5r2g fix. Token counts for `child_process`, `require(`, `import(`, `eval`, `new Function`, `fetch`, `http`, `process.env`, `Buffer.from` and `atob` are equal in 15.0.6 and 15.0.7, esm and commonjs. |
| Install scripts | No `preinstall`, `install` or `postinstall` in glob 15.0.7 or anywhere in its closure (registry metadata and the installed tree). glob's `prepare` script runs only for git or local installs, not for a registry tarball. |
| Closure advisories | Closure: glob 15.0.7 -> minimatch 11.0.15 (-> nonrecursive-glob-match 1.1.4, brace-expansion 5.1.6 -> balanced-match 4.0.4), path-scurry 4.1.2. `npm audit` on it: 0. `gh api graphql securityVulnerabilities` for glob (6 ranges), minimatch (31), brace-expansion (33), nonrecursive-glob-match, balanced-match and path-scurry (0): none covers a closure version. |
| LD4 re-query (Q7) | Global and repository queries re-run at 2026-12-23T20:34:01Z for all eight packages: every record body equals `advisories-iter2-output.txt` (2026-12-22). No new advisory, so the 33-row table and the Q7 stop rule are unaffected. |

### Merge of main (Q3), commit `71690759`

`origin/main` `0debfad1` merged by merge commit (no rebase); first parent `0185fe2f`. Main's `package-lock.json` and `scripts/bundle.cjs` are byte-identical to `63bbd5cf` (the plan's LD2 baseline), and main's `package.json` differs only in two description strings, so the plan's expected delta still applies. Ledger re-chain #1171-#1174 -> #1297-#1300 and Failure Entry #425 -> #454: `LEDGER-RECHAIN.md`.

**Starting state on the merged tree** (`npm ci`, compile, bundle; section 5): `main.js` `772e3209...f7db` inlines one glob module, `node_modules/glob/dist/esm/index.min.js` = installed glob 14.0.6 (`a5989630...0ee4`), whose census is minimatch 11.0.5 source. The lock's `node_modules/minimatch` 11.0.10 does not ship. Red as at Phase 1: G1, G2, G3, G4, G5a (`locked minimatch 11.0.10 is below 11.0.15`), G5b and B4 fail; G6a-c and B1-B3 pass (13 tests, 6 pass, 7 fail). `npm audit --package-lock-only --omit=dev`: 1 low, hono GHSA-fchq-xxfc-3c5m (new on main since the plan; unrelated to this lane).

### Phase 2, commit `8a235a70` (the two package files only)

`npm install glob@15.0.7 --package-lock-only --ignore-scripts --before=2026-12-17T17:47:00Z`, once, at 2026-12-23T20:37:33Z, rc 0 (section 6).

- `package.json`: only line 884, `"glob": "^14.0.6"` -> `"^15.0.7"`.
- `lockdiff.cjs` against `63bbd5cf`'s lock: exactly the plan's 8 entries (root; nonrecursive-glob-match 1.1.0 -> 1.1.4; glob 14.0.6 -> 15.0.7; minimatch 11.0.10 -> 11.0.15; nested brace-expansion 5.0.12 -> 5.1.6; minipass -> dev; path-scurry 3.0.0 -> 4.1.2; nested lru-cache removed). ws stays 8.23.4.
- Idempotent: `npm install --package-lock-only` on copies leaves both files byte-identical under npm 11.17.0 and npm 10.9.11.

### Red to green (head `8a235a70`, `npm ci`, compile, bundle rc 0; section 7). No test file changed.

| Test | Merged tree (before) | Head |
|---|---|---|
| G1 glob floor >= 15.0.7 | FAIL (`14.0.6`) | PASS |
| G2 locked glob has a VERIFIED_GLOB row | FAIL | PASS |
| G3 installed glob = lock, esm/commonjs sha256 = row | FAIL | PASS (`e3493811...b3a8`, `2a860ac1...6305`) |
| G4 inlined package set = row | FAIL | PASS |
| G5a locked minimatch >= 11.0.15 | FAIL (11.0.10) | PASS (11.0.15) |
| G5b no production lock entry inside an advisory | FAIL | PASS |
| G6a, G6b, G6c data guard | PASS | PASS |
| B1 one glob marker = installed import entry | PASS | PASS |
| B2 no separate inlined-package marker | PASS | PASS |
| B3 no glob in acp-proxy.js | PASS | PASS |
| B4 inlined file = census-verified esm build | FAIL (14.0.6 `a5989630`) | PASS (15.0.7 `e3493811`) |

### Phase 3: what the built bundle ships (section 8)

- `dist/extension/main.js` `8bfd35139eb0def7e8b91faefce8de704d7cb440512da745830f9052268d7c42` holds exactly one glob module, `// node_modules/glob/dist/esm/index.min.js` (line 90729), the installed glob 15.0.7 esm build `e3493811...b3a8`, and no separately bundled minimatch, path-scurry, brace-expansion, balanced-match, nonrecursive-glob-match, minipass or lru-cache. `dist/acp-proxy.js` is unchanged (`af22740b`) and has no glob.
- **Shipped minimatch**: the minimatch code in the bundle is the copy inlined in glob 15.0.7's `index.min.js`. `inline-census.cjs` on 70 freshly packed tarballs: its 4 minimatch source files are byte-equal to minimatch **11.0.14, 11.0.15 and 11.0.16** (and to no other 11.x release). The other inlined code: nonrecursive-glob-match 1.1.4, brace-expansion 5.1.2, balanced-match 4.0.2/4.0.3/4.0.4, path-scurry 4.1.2. esm and commonjs agree. The lock's `node_modules/minimatch` 11.0.15 is a separate copy that is installed but not bundled.
- `section-diff.cjs --normalize` against the merged tree's pre-LD2 build (same commands; FailSafe/ equal to main `0debfad1` apart from the three new test files): 1174 sections each, 2 differ: `node_modules/glob/dist/esm/index.min.js#1` and `src/sentinel/engines/ArchitectureEngine.ts#2`, as the plan expects.
- `glob-parity.cjs` (glob 14.0.6 vs 15.0.7 commonjs, FailSafe's four `globSync` calls and the test-runner `glob` call over `<WT>/FailSafe/extension`): all EQUAL, `PARITY`.
- FX344 under plain mocha (Q8): 11 passing.
- `npm audit --omit=dev`: 1 low, hono GHSA-fchq-xxfc-3c5m only (same as main); no glob, minimatch, path-scurry or brace-expansion record. Full `npm audit`: 24 records (1 low, 12 moderate, 11 high) before and after, equal record by record; the glob and minimatch records are on dev-only nested copies (mocha, @vscode/test-cli, @vscode/vsce, typescript-estree), a plan non-goal.
- Host VSIX (`npm run package`, rc 0, local and gitignored, not published): `extension/dist/extension/main.js` equals `8bfd3513...7c42`, the bundle the tests checked; `extension/package.json` declares `"glob": "^15.0.7"`; `validate-vsix.cjs` PASS.

**Per-advisory status of the shipped code** (the 33-row LD4 table, queried 2026-12-23):

| Advisory | Severity | Covered the main bundle (glob 14.0.6 inlined code) | Covers the head bundle (glob 15.0.7 inlined code) |
|---|---|---|---|
| GHSA-cf2h-pxjq-68xw (minimatch >= 11.0.0 <= 11.0.6) | high | yes, minimatch 11.0.5 | no (11.0.14-11.0.16) |
| GHSA-c859-jr93-m5j4 (minimatch >= 7.4.0 <= 11.0.7) | medium | yes, 11.0.5 | no |
| GHSA-hqmv-qgp3-jx75 (minimatch >= 11.0.3 <= 11.0.7) | medium | yes, 11.0.5 | no |
| GHSA-49wm-jrhm-7jr8 (minimatch >= 11.0.3 <= 11.0.11, repository only) | low | yes, 11.0.5 | no |
| GHSA-ph72-6qx5-m2gq (glob >= 10.4.0 <= 15.0.4, repository only) | low | yes, glob 14.0.6 | no (15.0.7) |
| GHSA-c2rc-mfgr-7g6v (glob 14.x < 14.0.9; 15.x < 15.0.3, repository only) | low | yes, 14.0.6 | no |
| GHSA-hp5p-9wvv-f553 (glob >= 14.0.6 < 14.0.8; 15.x < 15.0.1, repository only) | low | yes, 14.0.6 | no |
| GHSA-5r2g-5pfx-4x5m (nonrecursive-glob-match < 1.1.4, repository only) | medium | yes, 1.1.0 | no (1.1.4) |
| GHSA-6jwq-xf8q-xcwh (brace-expansion >= 4.0.0 < 5.0.13, repository only) | high | yes, 5.0.12 | no (5.1.2) |
| GHSA-86h8-372j-hxmj (path-scurry <= 3.0.1, repository only) | low | yes, 3.0.0 | no (4.1.2) |
| The other 23 rows (minimatch 3924, 2mvf, x3pc, g3hv, 3ppc, 23c5, 7r86, f8q6, hxm2; glob c6wh, qxr8, 3g3m, 5j98; brace-expansion q2hr, qhr7, 6j4f, rgw5, mh99, 3jxr, jxxr, f886, v6h2, 832h) | various | no | no |

So the bundle built from head `8a235a70` inlines the census-verified glob 15.0.7 code, which is outside all 33 advisories of the LD4 table as of 2026-12-23; the 10 that cover the bundle built from main do not cover it (G5b, G6 and B4 pass). Under LD7 that is the whole claim. No released or published FailSafe copy has changed: v6.0.13 still ships glob 14.0.6's inlined minimatch 11.0.5. #695 stays open for the dev-only copies and for a release.

### Suites on head `8a235a70` (section 9)

- `npm run lint`: rc 0, 0 errors, 145 warnings.
- `npm run test:runner-coverage`: PASS, 842 test files (153 test:node).
- `npm run test:node` (PowerShell): 1692 tests, 1674 pass, **6 fail**, 12 skipped, 0 cancelled. All 6 failures are in `verifyVoiceReleaseCandidate.test.cjs` (lines 53, 98, 109, 172, 179, 191), the known Windows `tar` failure (member names end in `\r`). Re-run alone from bash, where GNU tar is first on PATH: 15 tests, 14 pass, 0 fail. The 12 skips are the existing platform skips. G1-G6 and B1-B4 pass inside the suite.
- `npm test` (PowerShell, once): ran once to completion (Windows, VS Code host; the updater mutex did not block it), rc 1. Default configuration: 6587 passing, 33 pending, **2 failing**, census 622/622. The failures: (1) `RiskStore (#517 FX972) T19 (b) planted symlinks (dangling and live) are never followed` (`true !== false`), the known open #528 item; it fails again when run alone under plain mocha. (2) `#532 B320 delivery review currency: a new linked commit, an unlink, new evidence and a replaced tree each make the PASS stale`, a 15000 ms timeout, the known #532/deliveryReview load timeout; it cannot be re-run alone outside the extension host (its fixtures load `vscode`), so it was not re-run. architecture-index configuration: 21 passing, 6/6, rc 0. Neither failure touches glob.

### Deviations from the sealed plan (for the seal to judge)

1. **Cooling (Q1, Phase 2 precondition, D3, exclusions)**: Phase 2 ran on 2026-12-23, before 2026-12-31T17:46:32Z, and the IMPLEMENT entry carries a `**Dependency admission override**` line for glob@15.0.7. The plan forbids both because authorization 13 forbade a cooling exception. Authorization 15 supersedes that for glob 15.0.7 only. The plan text is not edited. At the seal, the admission lint should report glob@15.0.7 as `override` rather than `clean` (age 6-7 days on 2026-12-23/24).
2. **section-diff base**: the plan names a main 63bbd5cf build; main is now `0debfad1`, so the base is the merged tree's own pre-LD2 build with the same commands (FailSafe/ equal to main 0debfad1 apart from the three unbundled test files).
3. **`npm audit --omit=dev` is 1, not 0**: hono GHSA-fchq-xxfc-3c5m (low), present on main before this change; D4 asks only that no glob, minimatch, path-scurry or brace-expansion record appear, which holds.
4. **Citation labels (Judge O1, O2)**: `package-lock.json` was last changed at `8a235a70` (this Phase 2); before it, main's lock was last changed at `240c9e43` (#756). `docs/META_LEDGER.md` was last changed by the merge `71690759` before this record.
5. **Census set**: 70 tarballs (the Judge used 67); the result is the same.
