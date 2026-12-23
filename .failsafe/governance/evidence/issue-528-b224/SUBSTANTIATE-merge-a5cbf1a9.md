# SUBSTANTIATION REPORT: plan-528-b224-stale-lock-recovery (iteration 4), merged tree after main a5cbf1a9

**Timestamp**: 2026-12-23T00:30:00Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audits, code, tests, merge, re-chain or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T0233-5953d6`
**Target**: branch `fix/528-b224-stale-lock-recovery` (isolated worktree; not pushed by this Judge)
**Pre-seal head**: `de98b6b3c4a077798e3dd4be9d4e4a976b0f961a` (IMPLEMENT record #1209 on merge `537c921a7360146a785f943622c7510219d0486f`)
**Pinned base**: main `a5cbf1a9fb0c62af72258e4a431efc675ed02742` (ledger tail #1199, chain `d4bb966fad97f38c4d519cee94edef93a6f4079cc056eb0ee849835b37e06ff0`); merge base `d06c666b`; pre-merge lane head `11f432cf`
**Plan**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` iteration 4, sha256 `c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d` (recomputed; iterations 1-3 at `0255714d`, `9a24608a`, `4ed11f2e` recompute to the #1200, #1202, #1204 content hashes)
**Authority chain**: #1200-#1206 PLAN and GATE TRIBUNAL iterations 1-4 (VETO, VETO, VETO, PASS #1207), #1208 IMPLEMENT, #1209 IMPLEMENT (merge and qualification rerun). Branch-local numbers #1153-#1161 re-chained +47; the lane was never sealed before this entry.
**Risk Grade**: L2
**change_class**: hotfix (no version bump, tag, CHANGELOG stamp, release, signing or publication)
**Oversight**: `human_oversight: override` under owner authorization 11 (committed copy `.failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md`; original `<TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-11.md`; both sha256 `df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`, recomputed). It covers the #528 B224 audit and substantiation/seal gates. "override" means no human reviewed this gate. It overrides no technical finding, test, evidence requirement, release control or merge authorization. The verdict is technical only.
**Tooling**: qor-logic 0.176.1 (frozen, not modified); QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; system Node v24.19.0, npm 11.17.0; Windows 11 Pro 10.0.26300 x64, NTFS. Logs are in the session scratchpad (`<TEMP>/...`, not committed).

## VERDICT: PASS (SESSION SEAL, Entry #1210), with open admission conditions

The merge and re-chain are exact, no content from main or the lane was dropped, every lane file is byte-identical to `11f432cf` and every main-only file to `a5cbf1a9`, and the #528 B224 deliverable holds on the merged tree. No failure observed in any run is attributable to this lane. Not claimed: Linux (Q1), the exact-head hosted CI, and RiskStore T19 (b) (open #528 acceptance item). `npm test` ran and did not pass (section 5).

## 1. Re-chain (merge 537c921a)

| Check | Result |
|---|---|
| main `a5cbf1a9` META_LEDGER blob is a byte prefix of the merge and HEAD blobs | yes (3228554 bytes, LF). Working copy CRLF (`core.autocrlf=true`); comparison on git blobs |
| main `a5cbf1a9` SHADOW_GENOME blob is a byte prefix of the HEAD blob | yes (420811 bytes) |
| merge base `d06c666b` blobs are byte prefixes of `11f432cf` | yes, both files |
| `branch-local/META_LEDGER.md.appended` | equals the pre-merge tail (`11f432cf` minus `d06c666b`): sha256 `64561323...cd12`, 30159 bytes |
| `branch-local/SHADOW_GENOME.md.appended` | equals the pre-merge tail: sha256 `ba9d0df9...25ee`, 5927 bytes |
| META_LEDGER pre-merge tail vs re-appended tail (merge minus main) | 180 lines each; exactly 27 differ (9 headers, 9 Previous Hash, 9 Chain Hash); with `#N` and 64-hex masked, 0 differ |
| SHADOW_GENOME tails | 74 lines each; exactly 6 differ (3 headers #421-#423 -> #426-#428, 3 Verdict ID lines with `Entry #1154/#1156/#1158` -> `#1201/#1203/#1205`); masked, 0 differ |
| Chain recompute `SHA256(content + "\|" + previous)` (frozen `ledger_hash.chain_hash`) | #1150-#1209: 60 entries, 0 bad; #1200 links to main's #1199 `d4bb966f`; tail #1209 `320de0e1459edef86c4765d5638bb98ec7a2790a08a7f94fad89a85f8293aa57` |
| Content hashes | #1201/#1203/#1205/#1207 = `AUDIT-PLAN-iter1..4.md` (`bfac0641`, `8cf5e26b`, `447b207d`, `baa047a4`); #1206 = plan `c3d0c688`; #1208 = `IMPLEMENTATION.md` `c55dde9f`; #1209 = `IMPLEMENTATION-merge-a5cbf1a9.md` `af11066b`; `.agent/staging/AUDIT_REPORT.md` = `baa047a4` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)`, rc 0; DISCLOSED_PRE_ANCHOR residuals including BREAK #340 and #382 (expected) |
| `ledger_base_currency --base-ref origin/main` | `OK: branch entry #1200 chains from base tip d4bb966f...` |
| Lane tail encoding | the re-appended ledger tail is ASCII (main's prefix holds pre-existing non-ASCII); META_LEDGER and SHADOW_GENOME working copies CRLF (`git ls-files --eol`: i/lf w/crlf) |

## 2. Merge resolution

`git merge-tree --write-tree --name-only 11f432cf a5cbf1a9` reports eight conflicted paths: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md`, GOVERNANCE_INDEX, META_LEDGER, SHADOW_GENOME, SYSTEM_STATE. `docs/FEATURE_INDEX.md` auto-merged. Tree comparison over 4751 paths: 111 paths changed on the lane (`d06c666b..11f432cf`), 478 on main, 9 on both (the eight conflicts plus FEATURE_INDEX). Every other path at `537c921a` equals `11f432cf` (lane-changed) or `a5cbf1a9` (otherwise); the only exceptions are the four new re-chain records (`LEDGER-RECHAIN.md`, `rechain528.py`, `branch-local/*`). `de98b6b3` changes only governance records (IMPLEMENT report, logs, spec, gate script, implement gates, GOVERNANCE_INDEX, META_LEDGER, SYSTEM_STATE). Lane source and tests are unchanged since `002957a3` (empty diff).

Line-level three-way check (every line each side added against `d06c666b` present in the merge; no line either side removed kept):

| File | Result |
|---|---|
| CHANGELOG.md, FailSafe/extension/CHANGELOG.md | lane 3 and main 3 added lines present; 0 merge-only lines (one `### Fixed`, main's #505 bullet, the lane's #528 bullet) |
| FEATURE_INDEX | lane 2 and main 4 added lines present; 0 merge-only lines |
| GOVERNANCE_INDEX | lane 9 and main 53 present; 1 merge-only line (MERGE AND RE-CHAIN, line 3 at the merge) |
| SYSTEM_STATE | lane 8 and main 164 present (main's Last Updated line kept); 5 merge-only lines (one merge section) |
| AUDIT_REPORT | lane bytes (`baa047a4`, equal to `AUDIT-PLAN-iter4.md`, bound by the intent lock). Main's report blob `69b75efa` is preserved byte-identical as `issue-592/AUDIT-PLAN-iter1.md` |
| `.qor/session/current` | lane value `2026-12-22T0233-5953d6` |
| META_LEDGER, SHADOW_GENOME | section 1 |

## 3. Reality = Promise on the merged tree

| Check | Result |
|---|---|
| D2 files | the ten lane files under `FailSafe/extension/src` (crossProcessLock, lockOwnership, staleLockReap, five tests, riskStoreChild, staleRecoveryGates) have the `11f432cf` blobs; main changed none of them |
| Plan mocha command (four new test files) | 30 passing, 0 failing, rc 0 |
| Regression set (RiskStore, RiskStore.multiprocess, lockQueue, SecurityReplayGuard.multiprocess, openhands-import, RiskManager) | 131 passing, 1 pending, 1 failing: RiskStore T19 (b) planted symlinks (`true !== false`), the open #528 item; same row and count as #1208 and #1209 |
| P10 model (`iter4-probes/model.cjs`) | rc 0; every modelled mutant fails every named row (M17 by U16 (c)) |
| Qualification evidence (`qual/`, carried: source unchanged since `002957a3`) | 4 x 300 idle and 300 under `busy.cjs 24`: 600/600 acknowledged each, ackMissing 0, lockPath 0, tombstones 0, tombstonesForeign 0 |
| `npm run build:package` | rc 0; `npm run lint` 0 errors, 148 warnings |
| FEATURE_INDEX FX972, FX983; CHANGELOG [Unreleased] Fixed | present, scoped per LD11 |
| BACKLOG B224 | checked off by this seal, citing the plan, scoped per LD11 with Q1 Linux open (plan Phase 3) |

## 4. Gates

| Gate | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| intent_lock verify | `VERIFIED: 2026-12-22T0233-5953d6` |
| check_prior_artifact("substantiate") | found, valid (`implement-iter2.json`) |
| verdict_reconcile (AUDIT_REPORT vs audit.json) | 0 findings, rc 0 |
| skill_admission / session_id_lint / procedural_fidelity / dod_check | ADMITTED / rc 0 / rc 0 / rc 0 |
| merge_velocity_check | rc 0 (19 PRs in window >= 10) |
| install_drift_check | OK |
| feature_index_verify | total 823, verified 783, unverified 0, n/a 40, rc 0 |
| substantiate_gates | not run as a whole (crashes in this consumer layout, as at #1193, #1197, #1199); rows run individually above |
| seal_entry_check | rc 1 `no parseable latest entry`; identical rc 1 on main's ledger `a5cbf1a9`. Substituted by the direct chain recompute (section 1, re-run after #1210 is appended) |
| gate_chain_completeness --phase-min 52 | rc 0 with `inspected 0 sessions ... completeness is unverified, not confirmed` (layout limitation). Direct check: plan, audit and implement gates exist for this session; `substantiate.json` is written by this seal |
| publication_boundary_lint (structural) | rc 1, 872 findings repo-wide; 73 in files that differ from main: pre-existing ledger, Shadow Genome, SYSTEM_STATE and CHANGELOG content, test-fixture paths and cross-repo issue shapes in the redacted test logs, and `C:/WINDOWS/system32/tar.exe`. No finding is a home path or the account name |
| Account-name scan | before the seal: 0 whole-word matches in the messages and every blob reachable in `origin/main..de98b6b3` (14 commits, 145 blobs); re-run after the seal commit |

## 5. Test results (Judge runs on de98b6b3 content, Node v24.19.0)

| Run | Result | Classification |
|---|---|---|
| `npm run test:node` (after `build:package`) | 1634 tests, 1622 pass, 0 fail, 12 skipped, rc 0 | none of the known load flakes occurred |
| `npm test` (extension host, one attempt, from Git Bash so `tar` was Git's GNU tar) | default: 6360 passing, 29 pending, 3 failing, census 604/604; architecture-index: 21 passing, census 6/6; rc 1 | 1: RiskStore T19 (b) (open #528 item; not disabled or hidden). 2: `vendorVoiceSource` and `packageVoicePack` #707 tar tests (`Cannot connect to C: resolve failed`): host-tar dependent. Re-run alone: 12 passing, 4 pending with Windows `tar` first on PATH; 10 passing, 2 failing with GNU tar. Both test sources are identical at `11f432cf`, `a5cbf1a9` and HEAD. No #532 or deliveryReview timeout. The VS Code test instance logged `Error mutex already exists` from its own installer check and continued; the updater was not touched |

Attribution: the lane changes no voice-pack file. T19 (b) is recorded failing at `6e5cdae9` (product source equal to `d06c666b`; `impl/t19b-baseline.txt`, implementer evidence, not re-run by this Judge) and in the #1199 seal on main's content. No failure is attributable to this lane. `npm test` is not claimed as passing.

## 6. Open admission conditions

- Q1: Linux. The hosted Linux job's log for the four new test files and RiskStore T21 (e) on the pushed head, and the owner Linux re-run of the free-running harness. Nothing is claimed for Linux.
- Exact-head hosted CI on the pushed head (nothing pushed).
- #528: RiskStore T19 (b) planted symlinks stays open. Not disabled.
- D3: the factual #528 comment with the final counts and LD11 scope is not posted by this Judge (outward-facing).
- Not pushed, merged, released or tagged by this Judge. No version bump.
