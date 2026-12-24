# SESSION SEAL after the merge of main 93b1ee9b: the corrupt-copy backup never creates a file through a planted link on Windows (#528, RiskStore T19 (b))

- Verdict: **PASS** (Reality = Promise), with one disclosed non-blocking finding: three `npm test` failures that are pre-existing on main 93b1ee9b and independent of this lane (section "npm test"). Ledger #1310, session `2026-12-23T2214-6ed85b`.
- Judge: a fresh-context independent AI Judge (Claude) that wrote none of the plan, audits, tests, fix, merge, re-chain or implementation records. No person reviewed this gate. human_oversight is override under owner override authorization 18 (`OWNER-OVERRIDE-AUTHORIZATION-18.md` in this folder, sha256 5160f3132ecb80710113f1d08c8c17abe711fd1dd86a4d37d8b2674a48066450, recomputed; the original in <TEMP> has the same digest; its scope covers the audit and seal gates of this lane). Override means that no human reviewed the gate; it overrides no technical finding, test, evidence requirement, release control or merge authorization.
- Plan: `.failsafe/governance/plans/plan-528-t19b-dangling-symlink.md` iteration 2, sha256 2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787 (LF-normalized, recomputed), change_class hotfix, Risk Grade L2. GATE TRIBUNAL PASS #1306 (branch-local #1300); IMPLEMENT #1307 (branch-local #1301); earlier SESSION SEAL #1308 (branch-local #1302) on base 0debfad1, which does not carry over to the merged tree; IMPLEMENT (merge) #1309.
- Sealed tree: pre-seal head b84b9e54ac2b4f2d6135c525bc1c8c5154b096bc on branch `fix/528-t19b-dangling-symlink` (draft PR #771), merge 26895604 (no-ff; first parent 98743db1, second parent main 93b1ee9b9f9c7594832cb42ccf082894bd39b9af). origin/main fetched at seal time: still 93b1ee9b, equal to the merge base.
- Host: Windows 11, Node v24.19.0, host time zone America/New_York, Developer Mode on (symlinks allowed); no elevation.

## Merge and re-chain, verified independently

- Byte prefixes: main's `docs/META_LEDGER.md` (3393153 bytes) and `docs/SHADOW_GENOME.md` (447233 bytes) at 93b1ee9b are exact byte prefixes of the same files at HEAD.
- Re-chained tail against branch-local: the lane's appended META_LEDGER text at 98743db1 (after 0debfad1's ledger) compared line by line with HEAD's appended text after main's ledger, up to #1309. 37 changed lines, all entry numbers (#1297-#1302 to #1303-#1308) and Previous and Chain Hash values; no other text changed; Content Hash lines unchanged. SHADOW_GENOME: 4 changed lines, the number #454 to #455 and its one ledger citation #1298 to #1304.
- Direct recompute of SHA256(content|previous) for #1302 (main's seal, chain a7ec3bea4c9140d4bd1af3f4bcd05da7f035bc3b934e2ebb2b7c02a370c7a215) to #1309: every chain recomputes and every Previous Hash equals the preceding chain. #1309 chain is 4cb3214d092e0854ef3723d909d7ca7c54ea774001137cab9966901bb31e29fc.
- Content hashes recomputed from the files (LF-normalized), all equal: #1302 `issue-695/glob/SUBSTANTIATE.md` c8da853e; #1303 `plan-iter1.md` 50a0cf78; #1304 `AUDIT-PLAN-iter1.md` 8650fdd7; #1305 plan iteration 2 2ac6e3e5; #1306 `AUDIT-PLAN-iter2.md` 1ca90de9 (equal to `.agent/staging/AUDIT_REPORT.md`); #1307 `IMPLEMENTATION.md` dd6631ab; #1308 `SUBSTANTIATE.md` 20e527fe; #1309 `IMPLEMENTATION-merge-93b1ee9b.md` 512db109.
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean (pre-anchor BREAK #340 and #382 and duplicates #235, #236 disclosed as before).

## Tree provenance

- `git diff --name-only 93b1ee9b HEAD` and `git diff --name-only 98743db1 HEAD`: the 21 paths that differ from both parents are all governance (this lane's evidence folder, `.qor/gates/2026-12-23T2214-6ed85b/implement*`, and `docs/GOVERNANCE_INDEX.md`, `META_LEDGER.md`, `PROCESS_SHADOW_GENOME.md`, `SHADOW_GENOME.md`, `SYSTEM_STATE.md`). Every non-governance path equals 98743db1 or 93b1ee9b.
- `git diff 98743db1 HEAD -- src/shared/risk-store src/test/shared/risk-store CHANGELOG.md` (under `FailSafe/extension`): empty. `git diff --stat 93b1ee9b HEAD -- FailSafe`: only `CHANGELOG.md` (+1), `riskDocument.ts` (+2 -1) and `riskDocument.copy.test.ts` (+160).

## Reality audit (unchanged from #1308, re-checked on the merged tree)

| Promise | Reality | Result |
|---|---|---|
| LD2: `writeFresh` begins with `if (exists(full)) return false;`, docstring reworded | Present; `exists()` is `fs.lstatSync` (no follow), ENOENT false, any other error refuses | EXISTS |
| LD4: `riskDocument.copy.test.ts` with U1 to U7 | Present, 160 lines, blob equal to 98743db1 | EXISTS |
| FX972 row and CHANGELOG `[Unreleased]` line | Present, unchanged | EXISTS |
| Exclusions: no workflow, version, tag or dependency change by the lane | The only dependency change on the branch is main's glob 15.0.7 lock (PR #770), taken unchanged | EXISTS |

MISSING: none. UNPLANNED: none in product or test code.

## Red and green, reproduced by the Judge

- Red: c2fae477 in a temporary detached worktree in <TEMP> (`npx tsc -p ./` rc 0): `riskDocument.copy` + `RiskStore` 37 passing, 5 failing: U1, U3, U4, U7 and T19 (b) `planted symlinks (dangling and live) are never followed`; U2, U5, U6 pass. The fix 796c8ad5 follows it. Worktree removed.
- Green at HEAD (`npx tsc -p ./` rc 0): `riskDocument.copy` + `RiskStore` 42 passing, 0 failing; U1 to U7 and T19 (a) to (d) pass.

## Validation at HEAD (Judge runs)

- `npm run build:package`: rc 0. `npm run lint`: rc 0, 0 errors, 145 warnings. `npm run test:runner-coverage`: PASS, 843 test files, all claimed.
- `npm run test:node` (Git Bash): 1692 tests, 1680 pass, 0 fail, 12 skipped.

## npm test (PowerShell, run once; the VS Code updater mutex and sessions untouched)

- 2026-12-24T03:03:52Z to 03:24:51Z. Main configuration: 6593 passing, 33 pending, 3 failing, census 623/623; architecture-index configuration: 21 passing, census 6/6. Overall exit 1. U1 to U7 and T19 (b) pass in the extension host.
- The three failures: `B257 L3 outcome checkpoints (FX448)`, "the audit stream shows the request and its REJECTED / EXPIRED / APPROVED decision as two rows, live and from history". No other failure, no flake.
- Finding (Judge's own reproduction, `judge-l3-tz-main-93b1ee9b.txt` in this folder): on a clean worktree of main 93b1ee9b the same three tests fail with the host time zone (local date 2026-12-23, UTC date 2026-12-24), and also with TZ=America/Los_Angeles and Pacific/Honolulu (local date 2026-12-23); they pass with TZ=UTC, Asia/Tokyo and Europe/London (local date 2026-12-24). The failure follows the local date differing from the UTC date. Likely mechanism (read only): `transparency.js` `onEvent` stamps a live event that has no time with `now.toISOString().slice(0, 16)`, a UTC wall-clock string that `Date.parse` reads as local, while `bindDateFilters` defaults the range to the local day.
- Lane independence: the test file and `src/roadmap/ui/modules/transparency.js` are byte-identical to main 93b1ee9b (only the three lane files differ under `FailSafe`).
- Ruling: pre-existing on main, independent of this lane; disclosed, not blocking. Tests were not disabled, skipped or edited. `npm test` is not claimed as passing. Follow-up belongs to B257 / FX448 on main.

## Gates (frozen qor-logic 0.176.1, QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude)

- governance-health `--profile skill-entry`: 8/8 OK. intent_lock verify: VERIFIED `2026-12-23T2214-6ed85b`.
- check_prior_artifact("substantiate"): found, valid (`implement-iter2.json`).
- skill_admission: ADMITTED. gate_skill_matrix: 32 skills, 156 handoffs, 0 broken. session_id_lint rc 0. ledger_commitment: OK, 3 artifacts.
- secret_scanner `--files` over every added or modified path of 93b1ee9b..HEAD: rc 0.
- procedural_fidelity rc 0; dod_check rc 0; merge_velocity_check `--repo-root . --window-days 7`: strained (34 PRs), rc 0; skill_size_budget_lint: WARN only (qor-substantiate 37.0 KB); data_api_acl_lint: SKIP; install_drift_check: OK.
- doc_integrity strict from the plan gate: PASS. feature_index_verify: 823 / 783 / 0 / 40, rc 0; `--surface-lint --session`: WARN FX922 (pre-existing), one degradation event appended to `docs/PROCESS_SHADOW_GENOME.md`.
- `check-governance-currency.cjs`: 0 errors, 0 warnings. SYSTEM_STATE `**Current Release:**` at character 11940 (< 12000); this seal adds its note below the header.
- verdict_reconcile on `.agent/staging/AUDIT_REPORT.md` against `audit.json` with the plan digest: 1 finding, `report-unreadable: no **Target** line`, the known TARGET_RE comma quirk (a comma follows the closing backtick). A scratch copy with only that comma removed: 0 findings. The hash-bound report is unedited. Not blocking.
- publication_boundary_lint `--repo-root .`: rc 0, 880 structural findings; 850 on main 93b1ee9b. The 30 extra are in this lane's committed test logs and implementation record (`impl-merge-93b1ee9b/`, `IMPLEMENTATION-merge-93b1ee9b.md`): issue-number shapes and fixture paths printed by test names, and the system path of tar.exe; none names an account or home folder. Disclosed, not blocking.
- Known frozen quirks: `substantiate_gates` crashes (FileNotFoundError on the skill source path), rows run one by one as above; `seal_entry_check` rc 1 `FAIL: no parseable latest entry` (plan filename not phase-tagged), substituted by the direct chain recompute above; `gate_chain_completeness` rc 0 with 0 sessions inspected (completeness unverified; plan, audit, implement and substantiate gates exist for this session).

## Version and release

- hotfix, version-not-applicable: no bump, no CHANGELOG stamp, no tag. SSDF Practices: PS.2.1, RV.2.1.

## Open items

- The three B257 L3 audit-stream tests fail on main whenever the local date differs from the UTC date; owner follow-up on main, not this lane.
- Not run here: POSIX, a host without symlink privilege, hosted CI. Windows CI does not run these tests (owner approval needed). LD3 residual stays open by design (U5). Sibling creation sites stay under #528.
- Not pushed, merged, released or tagged.
