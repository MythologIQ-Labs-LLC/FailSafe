# SUBSTANTIATION REPORT: plan-695-glob-bundled-minimatch (iteration 2), #695 glob lane

**Timestamp**: 2026-12-23T21:48:00Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audits, tests, implementation, merge, re-chain or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T1444-1f6723`
**Target**: branch `fix/695-glob-bundled-minimatch` (isolated worktree; not pushed by this Judge)
**Pre-seal head**: `1aa584bd` (IMPLEMENT #1301, chain `37c7a5b8bd8ef85a1b93f55cf2f7f05dbd8b8f3a6f5ad4422df52588aca91458`); Phase 2 commit `8a235a70`; merge `71690759` (first parent `0185fe2f`, second parent main `0debfad1`); Phase 1 red tests `3dba0542`
**Pinned base**: main `0debfad1ed09ce88f1a4d0a4382cddf5126223a8` (ledger tail #1296, chain `6c12a6be...29ac`). `git fetch origin` at seal time: `origin/main` is still `0debfad1`.
**Plan**: `.failsafe/governance/plans/plan-695-glob-bundled-minimatch.md` iteration 2, sha256 `3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d` (recomputed; not edited)
**Authority chain**: #1297 PLAN iteration 1, #1298 GATE TRIBUNAL VETO, #1299 PLAN iteration 2, #1300 GATE TRIBUNAL PASS (branch-local #1171-#1174), #1301 IMPLEMENT
**Risk Grade**: L3
**change_class**: hotfix (no version bump, tag, CHANGELOG stamp, release, signing or publication)
**Oversight**: `human_oversight: override` under owner authorization 13 (source `<TEMP>/OWNER-AUTHORIZATION-13.md`, sha256 `94ae39ea1113ce98fc551700b83df034f98830a2b66b483a460cfaf920c527a4`, re-verified; committed record `OWNER-OVERRIDE-AUTHORIZATION-13.md`). Override means no human reviewed this gate. It overrides no technical finding, test, evidence requirement, release control or merge authorization; a VETO would have stood.
**Owner authorization 15**: source `<TEMP>/OWNER-AUTHORIZATION-15.md`, sha256 `643ac9043e2c99013bc48a20f67f2c6ce3168705e08632b69682e0f4fd341e47` (re-verified; its text is embedded verbatim in the committed `OWNER-OVERRIDE-AUTHORIZATION-15.md`, sha256 `6af6910f...be19`)
**Tooling**: qor-logic 0.176.1 (frozen, not modified); QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11; Node v24.19.0, npm 11.17.0; gh 2.101.0; Windows 11 Pro 10.0.26300 x64. Scratch outputs are in the session scratchpad (`<TEMP>/...`, not committed).

## VERDICT: PASS (SESSION SEAL, Entry #1302)

Reality matches the plan's technical promise on the built bundle: the extension bundle built from this head inlines glob 15.0.7, whose inlined minimatch source is byte-equal to minimatch 11.0.14-11.0.17 and which is outside every one of the 33 advisories of the plan's table, re-queried today. The four declared deviations are ruled below; the cooling deviation is accepted as superseded by owner authorization 15 through the documented override procedure, and does not need a plan amendment. Released v6.0.13 still ships glob 14.0.6 code with minimatch 11.0.5 inside GHSA-cf2h (high); nothing released or published changed, and #695 stays open.

## 1. Rulings on the declared deviations

### Deviation 1: Phase 2 before 2026-12-31T17:46:32Z with a Dependency admission override line

Accepted. Grounds:

1. **The forbidding clauses are owner-policy recitals, not technical findings.** Q1 is headed "DECIDED by owner authorization 13", and the Phase 2 header, its "there is no override path" precondition, D3's "no Dependency admission override line" and the exclusion row all restate that decision. They entered the plan because the iteration-1 Judge vetoed V2 as `specification-drift` against authorization 13 (AUDIT-PLAN-iter1.md); iteration 1 had offered the override path, and that Judge found nothing technically wrong with it. The iteration-2 PASS records V2 as closed on the same basis. No locked decision (LD1-LD7), census, test or claim boundary depends on the date.
2. **The owner changed the decision, in scope and on the record.** Authorization 15 is the owner's own words ("why can't 695 dependency update go before 12-31?  If that's our governance, override it."), source hash verified. The coordinator's scope (glob 15.0.7 only; supersedes authorization 13's "No cooling exception" for that package and version; audit, seal, vetoes and the shipped-minimatch check unchanged; no merge, release, tag or publication authority) is no wider than the words. A later, specific owner decision on the same question supersedes the earlier one, and with it the plan clauses that only restated it.
3. **The override conforms to the frozen doctrine.** `doctrine-dependency-admission.md`, Emergency override procedure, step 1: the line is in a phase IMPLEMENT entry (#1301) and names package (glob), within-window version (15.0.7), upload age in days (6: published 2026-12-17T17:46:31.444Z, entry 2026-12-23T21:09:25Z, floor 6.14) and the justification, which is the doctrine's own "CVE patch" case (shipped code inside GHSA-cf2h, high). Frozen `_dep_admit_common.parse_override_entries` parses it as `glob 15.0.7, entry_ts 2026-12-23T21:09:25Z, age 6`; `dep_admit_override_tracker --filter all` lists it `pending` (due 30 days after the entry, 2027-01-22). FailSafe's shipped lint (`DependencyAdmissionLintModule`, run from the compiled `out/`) reports `1 dependency change(s) vs base; 0 within-window violation(s)` on this ledger, and on a scratch copy with the override line removed it reports the `within-cooling-window` WARN for glob@15.0.7, so the line is what admits it. `qor-logic scripts dependency_admission_lint` is PyPI-only and exits on the missing `requirements-release.txt` (rc 0, not applicable).
4. **The wait was replaced, not dropped.** The due diligence ran before the LD2 command (outputs 20:32Z-20:35Z, LD2 at 20:37:33Z, commit 8a235a70 at 20:38:45Z) and this Judge repeated it (section 3).
5. **A re-audit would add nothing this seal does not do.** The only plan text the implementation departs from is the owner-policy text above; a plan iteration 3 would restate authorization 15, and its audit would review the same technical content this seal reviewed independently. The plan stays unedited; this entry records that its Q1, Phase 2 date precondition, D3 "no override line" and "at the seal the admission lint must report glob@15.0.7 `clean`" are superseded for glob 15.0.7 by authorization 15. The lint reports `override`, not `clean`.

Remaining from the doctrine (not this seal's to do): step 2, the `dep-admit-override` PR label and CODEOWNERS approval when a PR is opened; step 3, the 30-day re-evaluation (`**Dependency admission follow-up**:` line in a later IMPLEMENT entry, due 2027-01-22). `docs/security/SUPPLY_CHAIN_BASELINE.md` line 25 (">= 7 days", "should") was also not met (7 days at 2026-12-24T17:46:32Z); it has no override mechanism and authorization 15 covers it, as #1301 records.

### Deviation 2: section-diff base is the merged tree's pre-dependency build (main 0debfad1)

Accepted. The plan named a 63bbd5cf build because 63bbd5cf was main when it was written. `git diff 63bbd5cf 0debfad1` is empty for `package-lock.json` and `scripts/bundle.cjs` (both blobs equal), so the merged tree before LD2 is the closer base: same first-party source as the head, only the dependency differs. Section-diff was not re-run by this Judge; the head bundle's glob section was checked directly (section 4).

### Deviation 3: npm audit --omit=dev reports 1 low (hono GHSA-fchq), not 0

Accepted. Re-run: head `{"low":1,"total":1}`, the one record `hono` GHSA-fchq-xxfc-3c5m; main 0debfad1's lock (scratch copy, `--package-lock-only`) gives the identical result. Full `npm audit` is identical on head and main (24: 1 low, 12 moderate, 11 high; same package set). The `glob` and `minimatch` records in the full audit are dev-only nested copies (`@vscode/test-cli`, `@vscode/vsce`, `mocha`, `@typescript-eslint/typescript-estree`), outside this lane, and the reason #695 stays open.

### Deviation 4: citation labels O1/O2

Accepted, non-material. The lock last changed at 8a235a70 and the ledger at 1aa584bd; the plan's cited commits were stale labels, not content.

## 2. Ledger and merge

| Check | Result |
|---|---|
| main `0debfad1` META_LEDGER / SHADOW_GENOME blobs are byte prefixes of HEAD's | yes (3361077 and 444049 bytes, LF; working copies CRLF, index LF) |
| `branch-local/*.appended` equal the lane tails (`0185fe2f` minus `ca910543`) | yes (META_LEDGER sha256 `76627bd5...`, SHADOW_GENOME `6f146ac8...`) |
| re-chained tails vs branch-local | META_LEDGER 12 changed lines, SHADOW_GENOME 2; with `#N` and 64-hex masked, 0 differences; tails ASCII |
| chain recompute (frozen `ledger_hash.chain_hash`) | #1295-#1301 each recompute and link; #1297 links to main's #1296 `6c12a6be`; #1301 = `37c7a5b8...1458`; #1301 Content Hash = IMPLEMENT.md LF sha256 `8143eace...6e08` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)`, rc 0 (pre-anchor #235/#236 duplicates and BREAK #340/#382 disclosed, as before) |
| `ledger_base_currency --base-ref origin/main --enforce` | `OK: branch entry #1297 chains from base tip 6c12a6be...`, rc 0 |
| merge 71690759 | the only paths differing from both parents are this lane's new evidence files (LEDGER-RECHAIN.md, branch-local/*, rechain695g.py) and three governance files: META_LEDGER and SHADOW_GENOME (main prefix plus re-chained lane tail) and GOVERNANCE_INDEX (main's file plus 5 inserted lines: 1 merge line and the lane's 4 lines verbatim; nothing removed from either side). Every other path equals one parent. |
| commits after the merge | 8a235a70 changes only `FailSafe/extension/package.json` and `package-lock.json`; 1aa584bd only governance records and gates |

## 3. Supply-chain re-check of glob 15.0.7 (this Judge, 2026-12-23)

| Check | Result |
|---|---|
| Scratch install `npm install glob@15.0.7 --ignore-scripts --before=2026-12-17T17:47:00Z` | closure glob 15.0.7, minimatch 11.0.15, @isaacs/nonrecursive-glob-match 1.1.4, brace-expansion 5.1.6, balanced-match 4.0.4, path-scurry 4.1.2; each integrity equals the head lock's entry (nested `minimatch/node_modules/*` for the last two) |
| `npm audit signatures` | 6 verified registry signatures, 5 verified attestations, 0 invalid, 0 missing |
| glob provenance | SLSA v1 predicate, subject `pkg:npm/glob@15.0.7` sha512 `763905d1...a09b` = sha512 of the packed tarball; workflow `isaacs/node-glob` `.github/workflows/release.yml` at `refs/tags/v15.0.7`, commit `2ab1d0e26b1dd3580c2da491256c0f9d68b3c326` |
| Tarball diff 15.0.6 -> 15.0.7 | `package.json` (version; `minimatch ^11.0.14` -> `^11.0.15`) and the four `dist/*/index.min.js(.map)` files; in both source maps the only changed source is `@isaacs/nonrecursive-glob-match/src/index.ts` (the GHSA-5r2g work-limit fix) |
| Install scripts | none in the closure (no `hasInstallScript`; glob's only lifecycle-like script is `prepare`, which npm does not run for registry installs) |
| Registry | glob 15.0.7 not deprecated; dist.integrity unchanged |
| Advisories (LD4 rule; REST, both sources) | 33 records, identical record for record to the 2026-12-22 table and to the 2026-12-23 Phase 2 query; the nine repository-only records still 404 in the global database |
| Advisories (`gh api graphql securityVulnerabilities`, ecosystem NPM) | glob 6 nodes (c6wh, qxr8, 3g3m x2, 5j98 x2), minimatch 31, brace-expansion 33, @isaacs/nonrecursive-glob-match 0, balanced-match 0, path-scurry 0, lru-cache 0, minipass 0; every GHSA already in the table; none covers a census or locked version |

## 4. Shipped bundle (built by this Judge)

`npm ci` (rc 0) from the head lock, `npm run compile` (rc 0), `npm run bundle` (rc 0) in `FailSafe/extension`; `npm test`'s pretest rebuilt it later with the same result.

- `dist/extension/main.js` sha256 `8bfd35139eb0def7e8b91faefce8de704d7cb440512da745830f9052268d7c42` (equals the claim).
- One glob marker, `// node_modules/glob/dist/esm/index.min.js` (line 90729); no minimatch, path-scurry, brace-expansion, balanced-match, nonrecursive-glob-match, minipass or lru-cache marker. Installed `node_modules/glob` is 15.0.7, esm `e3493811...29b3a8`, commonjs `2a860ac1...486305` (LD3 pins).
- esbuild re-prints the module, so the section's text was checked by identifier census: the one identifier that 15.0.7's minified file has and 15.0.6's lacks (`complex`) is present in the section, as are all 17 identifiers 15.0.7 has and 14.0.6 lacks.
- Inlined minimatch, by source map `sourcesContent` against freshly packed tarballs: all four sources (`assert-valid-pattern`, `escape`, `unescape`, `index`) equal minimatch 11.0.14, 11.0.15 and 11.0.16 (from their maps) and 11.0.17 (from its `src/`); 11.0.5, 11.0.10, 11.0.13 and 11.0.22 differ. Other inlined packages: @isaacs/nonrecursive-glob-match = 1.1.4 (not 1.1.3), brace-expansion = 5.1.2 (not 5.1.1, 5.1.3 or 5.1.6), path-scurry = 4.1.2 (not 4.1.1).
- Main's bundle (glob 14.0.6, from main's lock; packed 14.0.6 tarball): minimatch = 11.0.5, nonrecursive-glob-match = 1.1.0, brace-expansion = 5.0.12, path-scurry = 3.0.0. Main's bundle was not rebuilt by this Judge; its content is inferred from main's lock and the 14.0.6 tarball (and matches the plan's F1 build by the iteration-1 Judge).
- `node --test globInlinedMatcher.test.cjs globBundle.test.cjs`: 13/13 pass. The three test files are byte-identical to `3dba0542` (no later commit touches them). `glob-parity.cjs` (14.0.6 vs 15.0.7 commonjs, FailSafe tree): every runtime call EQUAL, PARITY.

### Per-advisory status (the 10 that cover main's bundle)

| Advisory | Severity | Range | main bundle (glob 14.0.6) | head bundle (glob 15.0.7) |
|---|---|---|---|---|
| GHSA-cf2h-pxjq-68xw | high (global) | minimatch >= 11.0.0 <= 11.0.6 | inside (11.0.5) | outside (11.0.14-11.0.17) |
| GHSA-c859-jr93-m5j4 | medium | minimatch >= 7.4.0 <= 11.0.7 | inside | outside |
| GHSA-hqmv-qgp3-jx75 | medium | minimatch >= 11.0.3 <= 11.0.7 | inside | outside |
| GHSA-49wm-jrhm-7jr8 | low (repo) | minimatch >= 11.0.3 <= 11.0.11 | inside | outside |
| GHSA-ph72-6qx5-m2gq | low (repo) | glob >= 10.4.0 <= 15.0.4 | inside (14.0.6) | outside (15.0.7) |
| GHSA-c2rc-mfgr-7g6v | low (repo) | glob 14.x < 14.0.9; 15.x < 15.0.3 | inside | outside |
| GHSA-hp5p-9wvv-f553 | low (repo) | glob >= 14.0.6 < 14.0.8; 15.x < 15.0.1 | inside | outside |
| GHSA-5r2g-5pfx-4x5m | medium (repo) | nonrecursive-glob-match < 1.1.4 | inside (1.1.0) | outside (1.1.4) |
| GHSA-6jwq-xf8q-xcwh | high (repo) | brace-expansion ... >= 4.0.0 < 5.0.13 | inside (5.0.12) | outside (5.1.2) |
| GHSA-86h8-372j-hxmj | low (repo) | path-scurry <= 3.0.1 | inside (3.0.0) | outside (4.1.2) |

The other 23 records cover neither bundle. Nearest bound for the head: GHSA-x3pc (minimatch >= 11.0.8 < 11.0.14) ends just below the census floor 11.0.14. "Outside" is established by source equality with packed releases and by the advisory ranges as published today, not by exploit reproduction. This covers only the bundle built from this head; no released or published copy changed.

### Lock delta (LD2)

Head lock vs main 63bbd5cf lock (equal to 0debfad1's, sha256 `3ba5e958...6a6d`): exactly 8 entries: root (`dependencies.glob` `^14.0.6` -> `^15.0.7`), `@isaacs/nonrecursive-glob-match` 1.1.0 -> 1.1.4, `glob` 14.0.6 -> 15.0.7, `minimatch` 11.0.10 -> 11.0.15, `minimatch/node_modules/brace-expansion` 5.0.12 -> 5.1.6, `minipass` 7.1.3 gains `dev: true`, `path-scurry` 3.0.0 -> 4.1.2, `path-scurry/node_modules/lru-cache` removed; top-level lock keys unchanged. `package.json` differs from main 0debfad1 only at `"glob": "^15.0.7"`. Lock idempotence under npm 10.9.x was not re-run by this Judge (recorded by the implementer).

## 5. Tests (this Judge, head 1aa584bd)

| Suite | Result |
|---|---|
| `npm run lint` | rc 0; 0 errors, 145 warnings |
| `npm run test:runner-coverage` | PASS, 842 test files all claimed |
| `npm run test:node` (Git Bash, so GNU tar on PATH) | 1692 tests, 1680 pass, 0 fail, 12 skipped (platform skips); the voice release-candidate tests pass with GNU tar, as the implementer recorded |
| `npm test` (once, from PowerShell; VS Code and its updater untouched) | rc 1: 6588 passing, 33 pending, 1 failing: RiskStore (#517 FX972) T19 (b) "planted symlinks (dangling and live) are never followed" (AssertionError true !== false; open #528, not disabled; RiskStore and its test are untouched by this lane). census default 622/622 executed; architecture-index configuration 21 passing, 6/6 executed. No #532 timeout and no #707 failure this run. The pretest rebuild left main.js at 8bfd3513. |

## 6. Gates (run individually; `substantiate_gates` crashes in this layout)

| Gate | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| check_prior_artifact("substantiate") | found, valid (`implement-iter1.json`) |
| verdict_reconcile (AUDIT_REPORT.md vs audit.json, plan digest 3657bb42) | 0 findings, rc 0; AUDIT_REPORT.md git blob = AUDIT-PLAN-iter2.md `a7eff669`; audit.json verdict PASS, human_oversight override |
| intent_lock verify | VERIFIED |
| `scripts substantiate_gates` | rc 1, FileNotFoundError `qor\skills\governance\qor-substantiate\SKILL.md` (consumer layout; known) |
| skill_admission qor-substantiate | ADMITTED |
| gate_skill_matrix | 32 skills, 156 handoffs, 0 broken |
| session_id_lint | rc 0 |
| secret_scanner --staged | run on the staged seal set at commit time; result in the seal commit message |
| procedural_fidelity | rc 0, `[]` |
| dod_check --plan | rc 0 |
| merge_velocity_check | `strained`, action narrow_scope, rc 0 (32 PRs merged in 7 days) |
| skill_size_budget_lint | WARN only (qor-substantiate SKILL.md 37.0 KB), rc 0 |
| data_api_acl_lint | SKIP: no SQL migrations |
| install_drift_check | OK |
| ledger_commitment | OK (5 touched artifacts) |
| doc_integrity strict | PASS |
| documentation currency | no warnings |
| feature_index_verify | total 823, verified 783, unverified 0, n/a 40, rc 0; surface-lint WARN FX922 (pre-existing), event `7f261a92` appended to PROCESS_SHADOW_GENOME |
| dependency admission | see ruling 1: FailSafe lint 0 violations (override); qor-logic lint not applicable (PyPI) |
| check-governance-currency.cjs | 0 errors, 0 warnings; SYSTEM_STATE `**Current Release:**` at offset 11940 (LF; 11945 in the CRLF working copy) after this seal's Last Updated prefix (< 12000) |
| governance-index --advance-last-reviewed --enforce | rc 0 after this seal's Last Reviewed line was added at line 3 (no other change) |
| ssdf_tagger --change-class hotfix | PS.2.1, RV.2.1 |
| seal_entry_check | rc 1 on the pre-seal ledger: WARN plan filename not phase-tagged, `FAIL: no parseable latest entry` (frozen-tool quirk in this layout, as at #1199); substituted by the direct chain recompute in section 2; re-run after the append |
| gate_chain_completeness | rc 0 with 0 sessions inspected (layout limitation; completeness unverified, not confirmed); plan, audit, implement and substantiate gates for this session are present |
| publication_boundary_lint | scope structural, rc 1: 850 findings repo-wide, pre-existing; 6 fall on lines this lane added, all upstream repository names in supply-chain evidence (IMPLEMENT.md line 86, phase2-3-output.txt lines 145-149), and this report names the same upstream repositories |
| Razor | the three new files are 144, 150 and 76 lines; no console.log |
| Version | hotfix: version-not-applicable; latest tag v6.0.13; no bump, tag or CHANGELOG stamp |
| Open security blockers (BACKLOG) | none |

## 7. Open items

1. #695 stays open: released v6.0.13 ships glob 14.0.6 with minimatch 11.0.5 inside GHSA-cf2h (high); this lane changes only the next build. The dev-only glob and minimatch copies in the full audit are untouched.
2. Dependency admission: `dep-admit-override` PR label and CODEOWNERS approval at PR time (doctrine step 2); 30-day follow-up due 2027-01-22 (step 3).
3. Hosted Full Test Suite on the exact pushed head; local `npm test` result above.
4. #528 RiskStore T19 (b) open; not disabled.
5. No authority to push, merge, release, tag or publish was used or granted.
