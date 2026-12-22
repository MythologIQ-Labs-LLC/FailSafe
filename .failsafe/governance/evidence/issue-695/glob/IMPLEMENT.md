# Implementation record: plan-695-glob-bundled-minimatch (#695, glob lane)

**Status**: Phase 1 done (red tests committed). Phase 2 has not started, and it is time-gated (see below). Phase 3 has not started. This record says nothing is remediated (LD7).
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

## Remaining (not done in Phase 1)

- **Phase 2**, not before **2026-12-31T17:46:32Z** (R-14; owner authorization 13 grants no cooling exception). Its preconditions are the Q3 merge of `origin/main` by merge commit, the ledger re-chain after main's tail, and a re-run of the LD4 queries (Q7). The step is then to run the LD2 command once and commit the two package files alone. Then check `lockdiff.cjs` (exactly 8 entries) and lock idempotence under npm 11.17.0 and 10.9.x. No `**Dependency admission override**` line is written.
- **Phase 3**: on the exact head, `npm ci` and `npm run bundle`, then G1-G6 and B1-B4 green. Also: `section-diff.cjs --normalize`, the `inline-census.cjs` and LD4 re-queries, `glob-parity.cjs`, both audits, FX344 (11/11), and a host VSIX equal to the checked bundle. Then the ledger IMPLEMENT entry and the governance index and system state updates.
