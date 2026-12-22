# AUDIT REPORT

**Tribunal Date**: 2026-12-22T01:38:22Z
**Target**: `.failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md` (iteration 1, sha256 8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae, verified)
**Reissue**: formatting-only reissue r1 of the iteration-1 report recorded in ledger #1154, `AUDIT-PLAN-iter1.md` sha256 02c3962d4bbc32ab3d79d34df816a403ee57558f41a38d52143dbc02d813b413, which stays unchanged. Only the Target line changed (a comma followed the closing backtick, which frozen qor-logic 0.176.1 `verdict_dialect.TARGET_RE` cannot parse), and this Reissue line was added. Verdict, findings, reproduction results and audit date are unchanged. No new review was performed.
**Branch / head**: `fix/minimatch-11.0.8-lockfile` at `97a69434` (plan commit); candidate `2910872b`; baseline protected main `d06c666b10ce622ed25868aa3f9b84aa025233fc` (equal to origin/main at audit time)
**Session**: `2026-12-22T0127-bae2c3`; PLAN ledger #1153, chain `6b95ae63844a4b79a51f8e99769173e711b011503046dbaffd7aa384cc0717a1`
**Risk Grade**: L2
**Auditor**: The Qor-logic Judge, a fresh-context independent AI reviewer that wrote none of the reviewed work. No human reviewed this audit.
**Human oversight**: override, recorded under owner authorization 8 (`OWNER-OVERRIDE-AUTHORIZATION-8.md` in this folder, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`, byte-identical to the scratchpad original). The authorization covers this item's independent audit and seal gates only. The verdict below is the AI Judge's and does not depend on the override. The override authorizes nothing beyond this gate: no merge, push, publication, tag or version change.

---

## VERDICT: PASS

---

### Executive Summary

The plan locks the one production `node_modules/minimatch` copy at 11.0.10 by editing three fields in one lock entry. It does this after a merge commit of main and changes nothing else. Every factual claim I checked was reproduced on this host from the repository and the registry. That includes the alert table, the single-entry lock edit, npm acceptance under npm 11 and npm 10, the npm audit records before and after, the minimatch copy census, and the finding that the shipped bundle inlines glob's own minimatch 11.0.5. The plan is honest about that last point. The boundaries, Q1, the "Not claimed" line, P6 and Feature Inventory Touches all say that the shipped JavaScript is byte-identical and that its exposure is unchanged. Nowhere does the plan claim that the shipped extension is remediated. The dev 9.x/10.x copies stay, consistent with the owner's exclusion of incompatible overrides. Q2 (no floor test) follows the precedent of #751 and #752. The interactions with #750, #592 and #502 are conflict-free at the lock level. No audit pass finds a violation.

### Reproduction (scratch `judgemm/`, host Windows 11, system Node v24.19.0, npm 11.17.0; npm 10.9.4 through npx for one check)

| R | Check | Result |
|---|---|---|
| R1 | `gh api repos/.../dependabot/alerts/{183,192,193,196}` and `gh api advisories/GHSA-3924-r96c-gp9w` (read-only) | #193 GHSA-cf2h high `>= 11.0.0, <= 11.0.6` patched 11.0.7, runtime, open; #192 GHSA-hqmv medium `>= 11.0.3, <= 11.0.7` patched 11.0.8, runtime, open; #196 GHSA-c859 medium `>= 7.4.0, <= 11.0.7` patched 11.0.8, runtime, open; #183 GHSA-g3hv medium `>= 7.0.0, < 11.0.1` patched 11.0.1, development, open; GHSA-3924 low `>= 11.0.6, <= 11.0.9` patched 11.0.10, published 2026-12-04. Each advisory has one range, so no 9.x/10.x backport exists. The open minimatch alerts are exactly #183, #192, #193 and #196. Matches E2/LD2. |
| R2 | `git merge-tree --write-tree 2910872b d06c666b` | tree `7506af4e`, no conflict, diff from main only `package-lock.json 6 +++---`, lock blob `c082614e` |
| R3 | `setmm.cjs` on the merged lock | blob `c3deba54`, sha256 `b2a3356d...bcc0`; `lockdiff.cjs` main -> prototype: removed 0, added 0, changed 1 (`node_modules/minimatch 11.0.5 -> 11.0.10 version,resolved,integrity`), top-level diffs none; the git diff is exactly the three lines |
| R4 | `npm view minimatch@11.0.10`; `npm pack` and a local sha512 of the tarball | integrity `sha512-L3/cjhQ5...WQs9Tw==` equals the registry and the planned value; engines `20 \|\| >=22`; dependencies, license and funding equal to the 11.0.5 entry kept in the lock; published 2026-11-30T19:39Z (21 days earlier, past a 14-day cooling window); only `prepare` among lifecycle scripts, which does not run on registry install |
| R5 | `npm install --package-lock-only --ignore-scripts` with main's package.json | npm 11.17.0: "up to date", lock byte-identical; npm 10.9.4 (the Node 22 line CI uses): "up to date", lock byte-identical |
| R6 | `npm ci --ignore-scripts` | exit 0, 674 packages, lock byte-identical, installed `node_modules/minimatch` 11.0.10; `npm ls minimatch --all` shows the ten copies of E1, with only glob's copy changed |
| R7 | Copy census beyond lock keys | no entry with `name: minimatch` under another key, no `npm:minimatch` alias requirement, no `inBundle` entry and no bundleDependencies declarer; installed tree: 11.0.10 x1, 10.2.5 x1, 9.0.9 x3, 3.1.5 x5 (and @types/minimatch, which is types only) |
| R8 | `npm audit --json` and `--omit=dev --json`, main lock and prototype lock | full: 22 (9 high, 13 moderate) -> 22 (8 high, 14 moderate); `minimatch` record high -> moderate, nodes 5 -> the 4 dev 9.0.9/10.2.5 copies, via g3hv, cf2h, c859, hqmv -> g3hv, c859; prod: 2 (minimatch, ws) -> 1 (ws). Every non-minimatch record is identical before and after, in both modes. Matches E5. |
| R9 | glob 14.0.6 entry points | `exports["."]` import -> `dist/esm/index.min.js`, require -> `dist/commonjs/index.min.js`; both import only `fs` and `node:` built-ins; the source maps list `node_modules/minimatch/src/*` |
| R10 | `inlined.cjs` against packed minimatch 11.0.4, 11.0.5, 11.0.6, 11.0.8, 11.0.10 | glob 14.0.6 ESM map: EQUAL to 11.0.5 only; CJS map: EQUAL to 11.0.5; glob 14.0.7: 11.0.5; glob 14.0.8: 11.0.10 |
| R11 | `git archive d06c666b FailSafe`, `npm ci --ignore-scripts`, `node scripts/bundle.cjs` with main's lock, then with the prototype lock | `dist/extension/main.js` `2908666c...a4c8` and `dist/acp-proxy.js` `af22740b...7e30` in both; the whole `dist/` tree is identical (`diff -rq`); one `// node_modules/glob/dist/esm/index.min.js` marker, zero `// node_modules/minimatch/` markers; `.vscodeignore` line 50 `node_modules/**` (only better-sqlite3 re-included). vsce's `vscode:prepublish` runs `bundle.cjs`, so the Phase 3 step 4 comparison is like-for-like. |
| R12 | `node --test src/test/scripts/dependencyFloor.test.cjs` on the archive with the prototype lock | 7 tests, 7 pass |
| R13 | #750 current head `0b690f67` (lock blob `12695430`, identical to `aa4ce78a`'s) merged with d06c666b, then `git merge-file` with the prototype lock over main's lock | exit 0, no conflict; `node_modules/minimatch` 11.0.10, vsce 4.1.1 with nested minimatch 10.2.6; diff from #750's merged lock is the one minimatch entry |
| R14 | #592 `f585f0c0` and #502 `5e5f20fd`, `0570bba5`, diffed from their merge bases | neither touches `package-lock.json` or `package.json`. #592 adds a Node `< 22` refusal to `package-target.cjs`, which admits v24.19.0. #502 changes `validate-vsix.cjs`, and `parseValidateArgs` keeps the plain positional `validate-vsix.cjs <vsix>` form that Phase 3 step 4 uses. |
| R15 | Ledger | #1153 recomputes (content `8b54fe92`, previous `ed09dffc`, chain `6b95ae63`); main's ledger blob is a byte prefix of the 97a69434 blob; the appended text is ASCII; the work-tree file is CRLF (core.autocrlf true) |
| R16 | Plan lints (frozen qor-logic 0.176.1, read-only) | `plan_iteration_status_lint` rc 0; `plan_text_consistency_lint --check` rc 0; `plan_grep_lint` 4 citations truth-checked rc 0; `plan_test_lint` rc 0 |

### Audit Results

#### Security Pass

**Result**: PASS
There is no auth code, credential, placeholder or bypassed check. The change is a lock entry. The planned security claims (P4, Phase 3 step 3) match R1 and R8. The residual exposure, the minimatch 11.0.5 logic inlined into the shipped glob bundle (inside GHSA-cf2h, GHSA-hqmv and GHSA-c859), is disclosed in the boundaries, Q1 and "Not claimed", and the plan routes it to the owner. The plan does not claim it is fixed.

#### Ghost UI Pass

**Result**: PASS
No UI or feature change, and no shipped byte change (R11).

#### Section 4 Razor Pass

**Result**: PASS

| Check | Limit | Blueprint Proposes | Status |
|---|---|---|---|
| Max function lines | 40 | no source function; `setmm.cjs` 6 lines | OK |
| Max file lines | 250 | no source file; lock edit 3 lines | OK |
| Max nesting depth | 3 | `setmm.cjs` depth 1 | OK |
| Nested ternaries | 0 | 0 | OK |

The evidence probe `mmcopies.cjs` (committed with the plan, not run by the implementation) nests a for/for/for/if to depth 4. It is not under `FailSafe/` or `tools/`, nothing imports or builds it, it is not shipped, and the plan does not change it. Section 4 governs build-path code, so this is outside the Razor's scope and is not a violation.

#### Dependency Pass

**Result**: PASS

| Package | Justification | <10 Lines Vanilla? | Verdict |
|---|---|---|---|
| minimatch 11.0.10 (existing transitive, version move) | owner authorization 8; leaves GHSA-cf2h, GHSA-hqmv, GHSA-c859, GHSA-g3hv and GHSA-3924 for the production copy; real, published, integrity verified (R4) | n/a (no new package) | PASS |

No package is added or removed, and no `package.json` or `overrides` change is made. The dev 9.0.9/10.2.5 copies (LD4) stay. Every 9.x and 10.x release lies inside GHSA-g3hv (`< 11.0.1`) and GHSA-c859 (`<= 11.0.7`) by range. Their requirers accept only 9.x or 10.x, so a fix would need a cross-major override, which the owner excluded. #183 and the dev part of #196 remain open, and the plan says so.

#### Orphan Pass

**Result**: PASS
No new build-path file. The evidence and records files are Tier 4 per-plan artifacts.

#### Macro-Level Architecture Pass

**Result**: PASS
No module, layering or build-path change.

#### Repository Governance Pass

**Result**: PASS
README.md, LICENSE, SECURITY.md and CONTRIBUTING.md are present. L2, not security-critical.

### Specific scrutiny items

1. **Alert-resolution table**: matches the live alerts and advisories exactly (R1). After the change, #193 and #192 have no copy in range. The production part of #196 leaves, but its dev copies stay in range, so #196 stays open. #183 stays open. GHSA-3924 is not present at 11.0.10, and main never had it because 11.0.5 is below 11.0.6. The plan's Phase 3 step 5 expectation is consistent with this.
2. **Single-entry lock edit**: reproduced byte for byte. npm 11.17.0 and npm 10.9.4 both leave it unchanged, and `npm ci` verifies the integrity (R3-R6). The edit keeps `dependencies`, `engines`, `license` and `funding`, which equal 11.0.10's manifest.
3. **Dev 9.x/10.x copies**: decision sound (Dependency Pass).
4. **Shipped bundle**: reproduced. Both glob entry points inline minimatch 11.0.5 (R9, R10), and the whole `dist/` tree is byte-identical across the two locks (R11). The plan states this consistently: the boundaries, Q1 ("must not be described as remediating the shipped code"), the "Not claimed" line and P6 ("shipped JavaScript equals main's"). The words "production minimatch" in the title and deliverable use npm's prod/dev classification of the lock entry, and the boundaries line defines them that way. This is not a claim that the shipped code is fixed. Q1 names glob 14.0.8 (published 2026-12-06, inlines 11.0.10, `^14.0.6` admits it) as an owner decision outside this item's authorization. That is the honest routing.
5. **Q2, no floor test**: accepted. A lock revert would show up in Dependabot alerts and in the npm audit check in Phase 3 step 3. A floor on the lock copy would not guard the shipped code (R11). The two most recent lock-only security bumps on main, #751 (cross-spawn) and #752 (serialize-javascript), added no floor test. The only floor file is being rewritten by #750. The existing floors pass 7/7 on the prototype (R12).
6. **Interactions**: #750 merges cleanly with the minimatch lock (R13). #592 and #502 do not touch the lock, and their script changes keep the Phase 3 commands working on Node 24 (R14). Q3's re-merge-and-rerun rule covers whichever lands second.
7. **Evidence-folder naming**: GOVERNANCE_INDEX Tier 4 registers `evidence/issue-<N>/*.md`. `minimatch-11.0.10/` does not match the literal pattern because the work item has no issue number (Dependabot alerts under program #695). The folder holds the same artifact class (per-plan evidence). The repository already has six evidence folders outside that pattern (`651`, `665`, `g4-freetsa`, `g4-owner-key`, `g4-semantics`, `v6013-release`), and none of them is registered by name, including the folder of the independently audited v6.0.13 release. The narrow pattern text is therefore pre-existing index drift, not something this plan introduces. Under the Drift Detection Contract, registering new artifacts is a duty of the seal cycle. Not a violation at this gate.
8. **Test honesty**: the plan claims no new tests and states why. It requires the existing floors (7/7) and `test:node` to match main on the same host before any failure is called pre-existing. It records Node v24.19.0 / npm 11.17.0 as the qualification toolchain, as owner authorization 8 requires, and does not claim Node 22 behaviour. R5 adds that npm 10.9.4 accepts the lock unchanged.

### Observations (facts only; no effect on the verdict)

- `lock-tools/lockdiff.cjs` carries a header comment "#750 evidence" because the tool was reused from #750.
- The Phase 2 Affected Files row lists `setmm.cjs` as NEW and notes "(committed with this plan)". It is already present at 97a69434.
- The branch name says 11.0.8. The plan discloses this.

### Violations Found

| ID | Category | Location | Description |
|---|---|---|---|
| - | - | - | none |

### Required Remediation

None.

---

_This verdict is binding. Implementation may proceed per the plan (Phase 1 merge of main, Phase 2 lock 11.0.10, Phase 3 verification and records). The PASS covers this plan gate only. It does not authorize a merge, push, publication or tag, and it does not decide Q1._
