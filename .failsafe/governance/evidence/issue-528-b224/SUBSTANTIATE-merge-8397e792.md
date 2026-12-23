# SUBSTANTIATION REPORT: plan-528-b224-stale-lock-recovery (iteration 4), merged tree after main 8397e792

**Timestamp**: 2026-12-23T01:45:00Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audits, code, tests, merges, re-chains, implementation records or the prior seal. No human reviewed this gate.
**Session**: `2026-12-22T0233-5953d6`
**Target**: branch `fix/528-b224-stale-lock-recovery` (isolated worktree; not pushed by this Judge)
**Pre-seal head**: `e327a6d30dc76fa608041a97b9c991ee53f8547b` (IMPLEMENT record #1226 on merge `0d22051ea9218df3577803e01ad2b7d103f40118`)
**Pinned base**: main `8397e7926637f6800d1024e035fb5bf9597921b7` (= origin/main at this seal; ledger tail #1214, chain `7a70a9ac07922fcbca08655eb6889c0f609c828a4ec24a231c3b37c9333e7cbd`; Shadow Genome tail #428); merge base `a5cbf1a9`; pre-merge lane head `17359ac2` (SESSION SEAL #1210 of the tree merged with `a5cbf1a9`, now #1225; that seal does not carry over to this tree)
**Plan**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` iteration 4, sha256 `c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d` (recomputed)
**Authority chain**: #1215-#1221 PLAN and GATE TRIBUNAL iterations 1-4 (VETO, VETO, VETO, PASS #1222), #1223 IMPLEMENT, #1224 IMPLEMENT (first merge), #1225 SESSION SEAL (first merged tree), #1226 IMPLEMENT (second merge and qualification rerun). Numbers of their time: branch-local #1153-#1161, then #1200-#1210; read them through the tables in `LEDGER-RECHAIN.md` and `LEDGER-RECHAIN-merge-8397e792.md`.
**Risk Grade**: L2
**change_class**: hotfix (no version bump, tag, CHANGELOG stamp, release, signing or publication)
**Oversight**: `human_oversight: override` under owner authorization 11 (committed copy `.failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md`; original `<TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-11.md`; both sha256 `df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`, recomputed). It covers the #528 B224 audit and substantiation/seal gates. "override" means no human reviewed this gate. It overrides no technical finding, test, evidence requirement, release control or merge authorization. The verdict is technical only.
**Tooling**: qor-logic 0.176.1 (frozen, not modified); QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; system Node v24.19.0, npm 11.17.0; Windows 11 Pro 10.0.26300 x64, NTFS. Logs are in the session scratchpad (`<TEMP>/...`, not committed).

## VERDICT: PASS (SESSION SEAL, Entry #1227), with open admission conditions

The second merge and re-chain are exact: main's META_LEDGER and SHADOW_GENOME are byte prefixes, no content from main or the lane was dropped, every lane-only path is byte-identical to `17359ac2` and every main-only path to `8397e792`, and the #528 B224 deliverable holds on the merged tree. No failure observed in any run is attributable to this lane. Not claimed: Linux (Q1), the exact-head hosted CI, and RiskStore T19 (b) (open #528 acceptance item). `npm test` ran and did not pass (section 5).

## 1. Re-chain (merge 0d22051e)

| Check | Result |
|---|---|
| main `8397e792` META_LEDGER blob is a byte prefix of the HEAD blob | yes (3256215 bytes, LF). Working copy CRLF (`git ls-files --eol`: i/lf w/crlf); comparison on git blobs |
| main `8397e792` SHADOW_GENOME blob is a byte prefix of the HEAD blob | yes (425122 bytes) |
| merge base `a5cbf1a9` blobs are byte prefixes of `17359ac2` and of `8397e792` | yes, both files |
| `branch-local-merge-8397e792/META_LEDGER.md.appended` | equals the pre-merge tail (`17359ac2` minus `a5cbf1a9`): sha256 `fd8239fb...a279210`, 38573 bytes |
| `branch-local-merge-8397e792/SHADOW_GENOME.md.appended` | equals the pre-merge tail: sha256 `d49b24eb...d839559`, 5927 bytes |
| META_LEDGER pre-merge tail vs re-appended tail (`0d22051e` minus main) | 225 lines each; exactly 33 differ (11 headers #1200-#1210 -> #1215-#1225, 11 Previous Hash, 11 Chain Hash); with `#N` and 64-hex masked, 0 differ |
| SHADOW_GENOME tails | 74 lines each; exactly 6 differ (3 headers #426-#428 -> #429-#431, 3 Verdict ID lines `Entry #1201/#1203/#1205` -> `#1216/#1218/#1220`); masked, 0 differ |
| Chain recompute `SHA256(content + "\|" + previous)` (frozen `ledger_hash.chain_hash`) | #1100-#1226: 127 entries, sequential, 0 bad; #1215 links to main's #1214 `7a70a9ac`; #1226 content `30d652f5` (= `IMPLEMENTATION-merge-8397e792.md`, recomputed), chain `c97948f97514e226d814b9cdb0c2ab2f827ece2ae664376877d633628f249e0b` |
| Content hashes | #1216/#1218/#1220/#1222 = `AUDIT-PLAN-iter1..4.md` (`bfac0641`, `8cf5e26b`, `447b207d`, `baa047a4`); #1221 = plan `c3d0c688`; #1223 = `IMPLEMENTATION.md` `c55dde9f`; #1224 = `IMPLEMENTATION-merge-a5cbf1a9.md` `af11066b`; #1225 = `SUBSTANTIATE-merge-a5cbf1a9.md` `7ee56b74`; `.agent/staging/AUDIT_REPORT.md` = `baa047a4` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)`, rc 0; DISCLOSED_PRE_ANCHOR residuals including BREAK #340 and #382 (expected) |
| `ledger_base_currency --base-ref origin/main` | `OK: branch entry #1215 chains from base tip 7a70a9ac...` |
| Main's tail #1214 | an unsealed IMPLEMENT record of another lane (#760, `plan-mcp-ignore-server-schemas`). Not modified; it stays inside the byte prefix |
| Lane tail encoding | the appended ledger and Shadow Genome tails are ASCII; working copies CRLF |

## 2. Merge resolution

`0d22051e` has parents `17359ac2` and `8397e792`; merge base `a5cbf1a9`. Tree comparison over 4871 paths (union of `a5cbf1a9`, `17359ac2`, `8397e792`, `0d22051e` and HEAD): 125 changed only on the lane (including `docs/SYSTEM_STATE.md`), 100 only on main, 8 on both (`.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, both CHANGELOGs, FEATURE_INDEX, GOVERNANCE_INDEX, META_LEDGER, SHADOW_GENOME). Every single-side path at `0d22051e` equals `17359ac2` (lane-changed) or `8397e792` (otherwise); the only exceptions are the four new re-chain records (`LEDGER-RECHAIN-merge-8397e792.md`, `rechain528-merge-8397e792.py`, `branch-local-merge-8397e792/*`) and `docs/SYSTEM_STATE.md` (one merge section, 7 added lines, 0 removed). `e327a6d3` changes only governance records (IMPLEMENT report, spec, gate script, five logs, implement gates, GOVERNANCE_INDEX, META_LEDGER, SYSTEM_STATE). `git diff 8397e792 HEAD -- FailSafe .github package*.json` is exactly the ten lane files plus `FailSafe/extension/CHANGELOG.md`; those ten files are unchanged since `002957a3` (empty diff).

Line-level three-way check against `a5cbf1a9` (every line each side added present in the merge; no line either side removed kept):

| File | Result |
|---|---|
| CHANGELOG.md, FailSafe/extension/CHANGELOG.md | lane 1 and main 3 added lines present; 0 merge-only lines |
| FEATURE_INDEX | lane 2 and main 5 added lines present, their 2 and 5 replaced lines gone; 0 merge-only lines |
| GOVERNANCE_INDEX | lane 12 and main 9 present; 1 merge-only line (MERGE AND RE-CHAIN, line 3 at the merge) |
| AUDIT_REPORT, `.qor/session/current` | lane bytes (`baa047a4`, bound by the intent lock; session `2026-12-22T0233-5953d6`), as precedent |
| META_LEDGER, SHADOW_GENOME | section 1 |

## 3. Reality = Promise on the merged tree

| Check | Result |
|---|---|
| D2 files | the ten lane files under `FailSafe/extension/src` (crossProcessLock, lockOwnership, staleLockReap, riskStoreChild, staleRecoveryGates, five tests) have the `17359ac2` blobs; main changed none of them |
| Plan mocha command (four new test files) | 30 passing, 0 failing, rc 0 |
| Regression set (RiskStore, RiskStore.multiprocess, lockQueue, SecurityReplayGuard.multiprocess, openhands-import, RiskManager) | 131 passing, 1 pending, 1 failing: RiskStore T19 (b) planted symlinks (`true !== false`), the open #528 item; same row and count as #1223, #1224 and #1226 |
| P10 model (`iter4-probes/model.cjs`) | rc 0; output byte-identical to `impl-merge-8397e792/model-p10-rerun.json` |
| IMPLEMENT #1226 logs | the five `impl-merge-8397e792/` files recompute to the sha256 values in `IMPLEMENTATION-merge-8397e792.md` |
| Qualification evidence (`qual/`, carried: source unchanged since `002957a3`) | 4 x 300 idle and 300 under `busy.cjs 24`: 600/600 acknowledged each, ackMissing 0, tombstonesForeign 0 (as sealed at #1225) |
| `npm run build:package` | rc 0; `npm run lint` 0 errors, 148 warnings |
| FEATURE_INDEX FX972, FX983; CHANGELOG [Unreleased] Fixed | present, scoped per LD11 |
| BACKLOG B224 | already checked off at #1225 (cited there as SESSION SEAL #1210), scoped per LD11 with Q1 Linux open; still accurate, not duplicated |

## 4. Gates

| Gate | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| intent_lock verify | `VERIFIED: 2026-12-22T0233-5953d6` |
| check_prior_artifact("substantiate") | found, valid (`implement-iter3.json`) |
| verdict_reconcile (AUDIT_REPORT vs audit.json) | 0 findings, rc 0 |
| skill_admission / gate_skill_matrix / session_id_lint / procedural_fidelity / dod_check | ADMITTED / 32 skills, 0 broken / rc 0 / rc 0 / rc 0 |
| merge_velocity_check --window-days 7 | rc 0, `strained` (23 PRs in window >= 20), action narrow_scope; not `exceeded` |
| install_drift_check | OK |
| feature_index_verify | total 823, verified 783, unverified 0, n/a 40, rc 0 |
| substantiate_gates | not run as a whole (crashes in this consumer layout, as at #1225); rows run individually above |
| seal_entry_check --plan | rc 1 `no parseable latest entry`; identical rc 1 on main's ledger `8397e792`. Substituted by the direct chain recompute (section 1, re-run after #1227 is appended) |
| gate_chain_completeness --phase-min 52 | rc 0 with `inspected 0 sessions ... completeness is unverified, not confirmed` (layout limitation). Direct check: plan, audit and implement gates exist for this session; `substantiate-iter2.json` is written by this seal |
| publication_boundary_lint (structural) | run after the seal records are written; pre-existing repo-wide findings (precedent 872), reported in the seal commit's verification |
| Account-name scan | before the seal: 0 whole-word matches in the 17 commit objects and the 177 blobs in `origin/main..e327a6d3`; substring matches only the owner's e-mail in META_LEDGER (main's content) and the commit author/committer headers (expected). Re-run after the seal commit |

## 5. Test results (Judge runs on e327a6d3 content, Node v24.19.0)

| Run | Result | Classification |
|---|---|---|
| `npm run test:node` from Git Bash (after `build:package`; `tar` = Git's GNU tar, as the IMPLEMENT records ran it) | 1634 tests, 1622 pass, 0 fail, 12 skipped, rc 0 | none of the known load flakes occurred |
| `npm run test:node` from PowerShell (`tar` = `C:\WINDOWS\system32\tar.exe`) | 1634 tests, 1616 pass, 6 fail, 12 skipped, rc 1 | all six in `src/test/scripts/verifyVoiceReleaseCandidate.test.cjs`: Windows tar lists members with a trailing carriage return (`'piper/\r'`). The file alone: 8 pass, 6 fail with Windows tar; 14 pass, 0 fail with GNU tar. Host-tar dependent; test and script identical to main `8397e792` |
| `npm test` (extension host, one attempt, from PowerShell, Windows `tar`, started 2026-12-23T01:20:31Z) | default: 6426 passing, 31 pending, 1 failing, census 609/609; architecture-index: 21 passing, census 6/6; rc 1 | the one failure is RiskStore T19 (b) (`true !== false`), open #528 item, not disabled or hidden. No #707 tar, #532 or deliveryReview failure. The VS Code test instance logged `Error mutex already exists` from its own installer check and continued; the updater was not touched |

Attribution: the lane changes no voice-pack file. T19 (b) is recorded failing without this lane's change (`impl/t19b-baseline.txt`, implementer evidence, not re-run by this Judge) and in the #1199 seal on main's content. No failure is attributable to this lane. `npm test` is not claimed as passing. The two host-tar groups (#707 voice tar tests and the voice release-candidate tests) prefer opposite `tar` builds on Windows; that is a pre-existing test-environment issue outside this lane.

## 6. Open admission conditions

- Q1: Linux. The hosted Linux job's log for the four new test files and RiskStore T21 (e) on the pushed head, and the owner Linux re-run of the free-running harness. Nothing is claimed for Linux.
- Exact-head hosted CI on the pushed head (nothing pushed).
- #528: RiskStore T19 (b) planted symlinks stays open. Not disabled.
- D3: the factual #528 comment with the final counts and LD11 scope is not posted by this Judge (outward-facing).
- Main's tail #1214 (#760 IMPLEMENT) is unsealed on main; that is main's state, not this lane's.
- Not pushed, merged, released or tagged by this Judge. No version bump.
