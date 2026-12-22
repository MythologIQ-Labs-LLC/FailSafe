# SUBSTANTIATION REPORT (re-seal after the merge of main 12666aee): plan-502-shadow-genome-ledger-ref (iteration 3, #502 unit B)

**Timestamp**: 2026-12-22T03:27:37Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of this lane's records: plan, audits, probes, code, tests, implementation records, the merge, the re-chain or the earlier seal. Every finding below comes from primary evidence that the Judge re-ran or recomputed. No human reviewed this gate.
**Session**: `2026-12-22T0013-6a76de`
**Target**: branch `fix/502-shadow-genome-ledger-ref` (PR #754; worktree `failsafe-502-sg`). Remote branch head was `703c69d0` when this was written. This seal is not pushed.
**Pre-seal head**: `e30fcfc156afbb93ddbf3b831b14373cabf6ca5f` (descends from the merge `3d1a2fbd` and the intent-lock commit `fcb80e80`)
**Pinned base**: main `12666aee1b56a3500bb7e522634a91546420b132` (#753, #502 unit A, sealed on main at #1160). `git ls-remote origin refs/heads/main` returned this value during this seal.
**Plan**: `.failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md` iteration 3, sha256 `88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271`. Recomputed on the working file and on the committed blob (LF). It equals #1165, #1166, #1169 and the intent lock, and is byte-identical to `703c69d0`.
**Authority chain**: #1161/#1163/#1165 PLAN; #1162 and #1164 GATE TRIBUNAL VETO (stand); #1166 GATE TRIBUNAL PASS (`AUDIT-PLAN-iter3.md`, content-equal to `.agent/staging/AUDIT_REPORT.md`); #1167 IMPLEMENT; #1168 SESSION SEAL at `9a36d104` (does not carry over, plan Q1); #1169 IMPLEMENT for the merge (`IMPLEMENTATION-merge.md`). These were branch-local #1153-#1160 before the re-chain.
**Risk Grade**: L2
**change_class**: hotfix. No version bump, tag, CHANGELOG stamp, publication or credential change. Highest tag `v6.0.13`; `FailSafe/extension/package.json` 6.0.13.
**Oversight**: `human_oversight: override`, under owner authorization 7 (`OWNER-OVERRIDE-AUTHORIZATION-7.md` in this folder; the scratch original and the committed copy both have sha256 `41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819`, recomputed). Its scope is the audit and substantiation gates of #502 unit A and unit B. **No human reviewed this gate.** The override records that absence. It overrides no technical finding, independent review, VETO, failed test, release control or merge authorization, and it softens none of the findings below.
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11; Node 24.19.0, npm 11.17.0 (CI uses Node 22); Windows 11 Pro; Git Bash.

## VERDICT: PASS (SESSION SEAL, Entry #1170), with one unmet local check

Reality = Promise at the merged head. The merge brought exactly main's FailSafe changes and nothing else. Unit B source, tests and plan are byte-identical to the previously sealed `703c69d0`. Every check the seal ran was re-run on this head, except `npm test`. It was attempted once and was host-blocked again by the VS Code updater mutex, so it is not claimed. Admission condition A1 stays open for hosted CI on the pushed head.

## Owner-reported facts (recorded as reported; not verified by this Judge)

- The owner reports that the previous #754 hosted CI run on `703c69d0` passed, including both `#502 Shadow Genome activation` tests.
- The owner reports that Quinn independently verified archive write and restart persistence with migration 1.3.0 against the historical failing database fixture.

Both facts concern the pre-merge head `703c69d0`. This seal does not count them toward A1. A1 requires the activation tests observed passing on the exact sealed head.

## Merge and re-chain verification

| Check | Result (Judge-run) |
|---|---|
| `git ls-remote origin refs/heads/main` | `12666aee1b56a3500bb7e522634a91546420b132` |
| META_LEDGER, SHADOW_GENOME, PROCESS_SHADOW_GENOME at HEAD begin with main's blobs | byte-equal prefixes (`cmp -n` over 3071913, 413928 and 29240 bytes) |
| Chains #1152-#1169 with frozen `ledger_hash.chain_hash` | every Chain Hash recomputes from its Content and Previous Hash, and every Previous Hash equals the prior entry's Chain Hash. #1160 (main's unit A seal) `cd60bfca...` -> #1161 ... #1168 `0ba3fad9...` -> #1169 `880fc2e03f175009ea2a9fcd7b30aec03edc453fdb0cbc85a64c14f344ec4afe` |
| Content hashes | #1169 = `IMPLEMENTATION-merge.md`; #1168 = `SUBSTANTIATE.md`; #1167 = `IMPLEMENTATION.md`; #1166 = `AUDIT-PLAN-iter3.md` = `.agent/staging/AUDIT_REPORT.md`; #1165 = the plan |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (pre-anchor #340 and #382 disclosed residuals only) |
| `npm run governance:ledger-fork` | rc 0, 1187 entries inspected |
| Masked diff, META_LEDGER tail (`703c69d0` tail after `d06c666b` vs HEAD tail after `12666aee`, excluding #1169, CRLF normalized) | 24 changed lines: 8 headers, 8 Previous Hash, 8 Chain Hash. With `#N` and 64-hex values masked, 0 lines differ. Decision text unchanged, as rule 1 requires (it still cites historical branch-local numbers) |
| Masked diff, SHADOW_GENOME tail | 4 changed lines: 2 headers and the 2 `**Verdict ID**` lines (`Entry #1154` -> `#1162`, `Entry #1156` -> `#1164`). With numbers masked, 0 lines differ |
| Tail encoding | ASCII; working tree CRLF (blob LF under `core.autocrlf=true`) |

**Ruling on the bare "of #1154" in Failure Entry #424**: ACCEPTED, non-blocking. The precedent rule (#699; issue-463 R3; audit #1110 V1) remaps only `Entry #N`, `SG #N` and `Failure Entry #N`. A bare `#N` is left unchanged, and the re-chain applied that rule consistently. The entry's own `Verdict ID` line names the unit B plan and the remapped `Entry #1164`, so a reader can resolve the citation. However, after the merge, main's #1154 is a different record: unit A's GATE TRIBUNAL VETO for `plan-502-package-target-binding` iteration 1. The bare number therefore now collides with an unrelated entry. This seal records the correct reading: "of #1154" in Failure Entry #424 means unit B's iteration 1 VETO, now #1162. Shadow Genome entries are not hash-chained. Editing an appended entry would break the append-only rule, so the correction is recorded here and in #1170, not in the entry.

## The eight overlapping governance files

| File | Judge verification |
|---|---|
| `docs/META_LEDGER.md` | main is an exact byte prefix; branch #1153-#1160 -> #1161-#1168; #1169 appended; chains above |
| `docs/SHADOW_GENOME.md` | main is an exact byte prefix; #421-#422 -> #423-#424 with the two `Entry #N` citations remapped; masked diff 0 |
| `docs/PROCESS_SHADOW_GENOME.md` | main is an exact byte prefix. The one added line is byte-equal to the line the branch added at `703c69d0`. This seal appends one more line, the FX922 surface-lint WARN event from its own run |
| `docs/GOVERNANCE_INDEX.md` | no main line removed. 10 lines added: the 8 lane lines, each equal to its `703c69d0` form after the +8 (`#1153-#1160`) and +2 (`Failure Entry #421-#422`) remap (8/8 verified by program), plus the MERGE AND LEDGER RE-CHAIN line and the merge IMPLEMENT line. Main's 8 unit A lines follow, unchanged |
| `docs/SYSTEM_STATE.md` | main's Last Updated text is an exact suffix of the merged line. The lane's dated section equals its `703c69d0` form with only `#1160` -> `#1168`. Every other main line is unchanged |
| `docs/FEATURE_INDEX.md` | the change from `12666aee` to HEAD equals the change from `d06c666b` to `703c69d0` (FX329, FX331, FX405). The change from `703c69d0` to HEAD equals main's FX950 change. No duplicate id |
| `.agent/staging/AUDIT_REPORT.md` | content hash `e64177d7...` = `AUDIT-PLAN-iter3.md` = #1166; `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0013-6a76de/audit.json`: 0 findings |
| `.qor/session/current` | `2026-12-22T0013-6a76de` |

## Source identity

- `git diff 703c69d0 3d1a2fbd -- FailSafe .github` is byte-identical to `git diff d06c666b 12666aee -- FailSafe .github` (`cmp`).
- `git diff 3d1a2fbd HEAD -- FailSafe .github` is empty.
- Every FailSafe path changed between `d06c666b` and `703c69d0` (unit B source and tests) has the same blob at HEAD as at `703c69d0`.
- **Erratum (non-blocking)**: `IMPLEMENTATION-merge.md` and the #1169 Decision say the merge brings "main's 11 changed files" or "11 FailSafe changes". The true count is **7**: `package-all-targets.cjs`, `validate-vsix.cjs`, `vsix-target-binding.cjs` and four test files. `.github` has no changes. The binding claim, byte-identity of the two diffs, holds. Those records are ledger-hashed and stay unchanged, and the correct count is recorded here and in #1170.

## Intent lock

`qor-logic reliability intent_lock verify --session 2026-12-22T0013-6a76de` -> `VERIFIED`. The lock's plan hash `88239e1b...` and audit hash `e64177d7...` equal the current files. `head_commit` is `3d1a2fbd`, and the commits after it change no plan or audit byte.

## Tests (re-run by the Judge on HEAD, Node 24.19.0, npm 11.17.0)

Raw logs stay in local scratch. Their sha256 values are listed.

| Run | Result | Log sha256 |
|---|---|---|
| `npm ci` (FailSafe/extension) | rc 0. npm 11 lists 4 install scripts as pending approval (vsce-sign, better-sqlite3, esbuild, keytar); better-sqlite3 loads from its shipped prebuilds | - |
| `npx tsc -p ./` | rc 0 | - |
| `npm run lint` | rc 0, 0 errors, 148 warnings; log byte-identical to the implement record and the earlier seal | `2407117559f0aae82282fbf7034a671a543be7f0650f050870730471ec4215a8` |
| Focused regression (the seven CI Commands files, `mocha --exit --ui tdd`) | 85 passing, 0 failing | `1a1c8ef5682c68dec52a0e262ae5bc40f5abe7c96a0e488f3d64b3ec2acec1ec` |
| Phase 1 files (`ShadowGenomeLedgerRef`, `ShadowGenomeMigration130`, `ShadowGenomeVerdictPath`) | 17 passing (16 Phase 1 plus the checksum guard) | `fbfdbfb5d8796518d264d7fccd0cc8fdf12118a5c3c67297ebe72322594e2a32` |
| Red, Judge-reproduced: `git archive bbe5fd57` (test-only commit) in scratch, dependencies linked by a junction that was removed afterwards (link only), `tsc` rc 0, same three files | 16 tests: 1 passing (guard), 15 failing, each on behaviour (6 `no such table: main.soa_ledger` occurrences, refusal mismatches, migration version-list and state assertions, `cycle 1` idempotency), 0 module-load errors | `d63ef8fea15c8d723b246c48d4b46a0534730e394f12187e39adef2bbe46ca62` |
| Test changes after red (`bbe5fd57..703c69d0`) | only stronger assertions: exact latest version, exact rollback outcomes and tables, checksum pin test, the activation test added. None weakened | - |
| `npm run bundle` + `bundle-probe.cjs` | rc 0; both sessions schema 1.3.0, 0 pending, integrity valid; 4 of 4 archives `ok` (ids 1-4). Log byte-identical to `implement/bundle-probe.out.txt`. `dist/extension/main.js` contains `1.3.0` | `e03bb025d92e22253e05c6b3472981316fc00d2d18976b0d12bdfe607191b6a3` |
| `npm run test:node` | rc 0; 1627 tests, 110 suites, 1615 pass, **0 fail**, 0 cancelled, 12 skipped (POSIX-only or symlink-privilege rows) | `971e9e052c4c2f0a9bf958ad75f44d178b348307e412fc96db7719c6abdbc501` |
| `npm run test:runner-coverage` | PASS, 809 test files, all claimed (142 node, 600 vscode-test, 6 architecture-index including the activation test, 61 playwright) | `462763ef423c7583a0204b7c9ee7e093c9679ca940f1934a05012e33202ce7b6` |
| `npm run test:citation-parity` | rc 0 (62 tracked plans) | - |
| `npm test` (one attempt) | **NOT COMPLETED, host-blocked; not a pass.** `pretest` completed. Both vscode-test configurations then exited 1: `checkInnoSetupMutex: vscode-updating still held after 31286ms / 31245ms, giving up` / `Error: Code is currently being updated`. The Judge did not touch the updater, its lock or any VS Code process | `2d4ce74c09397ffe0c9157e0945a28ca1c99e9ec039646e4891b59aa525e2510` |

**Presence-only gate**: unchanged since the earlier seal. No added test is presence-only, and the Judge's own red run shows 15 behavioural failures on the unchanged source.

## Section 4 Razor (re-measured with `razor736.cjs`; base = `12666aee` copies in scratch)

| Unit | Base 12666aee | Head |
|---|---|---|
| `ShadowGenomeManager.ts` file / `initialize` / `archiveFailure` | 725 / 87 / 91 | 717 / 77 / 91 |
| `classifyFailureMode` / `generateNegativeConstraint` | 43 / 46 | 43 / 46 (untouched) |
| `SchemaVersionManager.ts` file, max nesting | 567, 2 | 567, 2 |
| `VerdictEngine.ts` file / `executeActions` / nested ternaries | 403 / 126 / 1 | 403 / 126 / 1 (pre-existing; the change is one line) |
| `ShadowGenomeMigration130.ts` (new) | - | 108 lines, nesting 2, 0 nested ternaries |
| `ledgerReference.ts` (new) | - | 42 lines, nesting 1, 0 nested ternaries |
| New test files | - | 147 / 238 / 91 / 70 lines, nesting <= 2, 0 nested ternaries. OVER40 only on `suite(...)` wrappers, which LD7 excludes |

(`razor736.cjs` counts one more line per file than `wc -l`, so the earlier seal's 716/566/402 equal these figures.) No new violation, no over-limit unit grew, and no new nested ternary.

## Gate ladder and validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| Step 0 `check_prior_artifact('substantiate')` | found, valid |
| `qor-logic scripts substantiate_gates` | crashes reading `qor/skills/governance/qor-substantiate/SKILL.md` (Qor-logic source layout absent in this consumer, as at #984, #1160 and #1168). Rows run individually |
| `intent_lock verify`; `skill_admission qor-substantiate`; `gate_skill_matrix` | VERIFIED; ADMITTED; 32 skills, 156 handoffs, 0 broken |
| `secret_scanner --files` over the 118 files added or modified since `12666aee` | rc 1, 1 finding: the synthetic fixture credential in the audit Judge's J1 probe `iter3/judge/manual-audit-arbiter-probe.cjs` line 18 (committed at `17bde872`, disclosed as N4 at #1168; not a secret). The other 117 files: rc 0. The row's `--staged` form runs on this seal commit's staged files |
| `procedural_fidelity`; `dod_check` | rc 0; rc 0 |
| `merge_velocity_check --window-days 7` | rc 0, `healthy`, merge_ok |
| `skill_size_budget_lint` | rc 0 (WARN 37.0 KB, under the 40 KB abort) |
| `data_api_acl_lint` | `SKIP: no SQL migrations found` (the gate's own disclosed path; module present) |
| `install_drift_check --host claude --scope auto` | local claude install matches repo source |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS (tier standard) |
| `check_documentation_currency(implement, plan)` | no warnings |
| `feature_index_verify --snapshot 2026-12-22T0013-f1f9ba` (main's unit A seal) and `--snapshot 2026-12-09T2210-f2fdcc` | total 823, verified 783, unverified 0, n/a 40; rc 0 both |
| `feature_index_verify --surface-lint` | WARN only: FX922 missing surface tag (pre-existing). Its event is appended to `docs/PROCESS_SHADOW_GENOME.md` and committed with this seal |
| BACKLOG | no open Security or Development Blockers |
| Step 7.4 `ssdf_tagger --change-class hotfix --base-ref 12666aee` (= origin/main) | `**SSDF Practices**: PS.2.1, RV.1.1, RV.1.2, RV.2.1` |
| Step 7.5 / 7.6 / 9.5.5 | SKIP: hotfix, and the plan forbids any bump, CHANGELOG stamp or tag |
| Step 4.7.5 `governance-index --enforce`; Step 7.7 `seal_entry_check`; Step 7.8 `gate_chain_completeness` | run after the append; results in the seal commit message |
| Step 7.7.5 / 8.5 / 7.9 | not applicable: no numeric phase (hotfix exempt from `--check`), no `qor/skills` source in this consumer, no spec deltas |

## Publication boundary (Step 4.6.14)

Scope is structural (no identity overlay). `publication_boundary_lint` exits **1** repository-wide. This is not a pass. Main `12666aee` itself exits 1 with 725 findings. HEAD has 807. Both trees were counted with frozen `collect_findings` (no-git walk over `git archive` exports):

- Modified files keep main's counts, except `.agent/staging/AUDIT_REPORT.md` 0 -> 2 (the audit report copy, `FailSafe#502` and `FailSafe#367`).
- Added files account for the remaining 80: 58 `cross-repo issue shape` findings, which are this repository's own issues in repository-prefixed form, and 22 `absolute local path` findings, which are the already disclosed redacted gh candidate-path line in `implement/test-node-records-rerun.out.txt` (system folders and a redacted home).
- `git diff 12666aee HEAD` added lines and `git log 12666aee..HEAD` messages contain no user name, profile path or email.

Ruling: the delta adds no identity, credential or foreign-repository leak. This is the same ruling as #1168 and the unit A seal.

## Open admission conditions (not claimed by this seal)

- **A1 Extension-host suite**: `npm test` was host-blocked here. A hosted "Full Test Suite (test:all)" run on the exact pushed head, or a local `npm test` on a host without the held mutex, must pass before merge. Its log must show both tests of `#502 Shadow Genome activation` passing in the architecture-index configuration. The owner-reported pass on `703c69d0` does not close A1 for this head.
- **A2 Ledger numbering**: addressed. The merge re-chained after main's tail, and this seal at #1170 descends from it. If main moves again before merge, plan Q1 applies again.
- **A3 Node 22**: local runs used Node 24.19.0 and npm 11.17.0. CI runs Node 22.
- **A4 Platform**: Linux and macOS persistence, and installed-host persistence, are covered by the owner's native qualification (coordination with #592), not by this seal. **#502 stays open.**

## Non-blocking disclosures

- **N1**: erratum "11" -> 7 merged FailSafe files (above).
- **N2**: bare "of #1154" in Failure Entry #424 (ruling above).
- **N3**: `substantiate_gates` crashes in this consumer layout. The rows were run individually.
- **N4**: the synthetic fixture credential in the audit Judge's probe.
- **N5**: publication boundary rc 1 repository-wide (delta ruling above).
- **N6**: FEATURE_INDEX FX331 lists the activation test beside verified paths, but no one has observed it on this head (A1).
- **N7**: the gate's `ai_provenance.human_oversight` is `override` under owner authorization 7. No human reviewed this gate.

## Disposition

Sealed at Entry #1170 on branch `fix/502-shadow-genome-ledger-ref`. Not pushed, merged, released or tagged. No version bump. #502 stays open.
