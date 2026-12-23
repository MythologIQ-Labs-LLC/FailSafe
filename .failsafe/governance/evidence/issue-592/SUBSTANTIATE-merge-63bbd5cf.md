# SUBSTANTIATION REPORT: plan-592-node22-toolchain (iteration 1), merged tree after main 63bbd5cf

**Timestamp**: 2026-12-22T19:30:00Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audit, code, tests, merge, re-chain or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T0110-5220fd`
**Target**: branch `fix/592-node22-toolchain` (PR #755; isolated worktree; not pushed by this Judge)
**Pre-seal head**: `0ced2263d3843022b38ec66e1d35806e53c176e8` (IMPLEMENT record #1198 on merge `99a0371090ceebd6fc32541876d1fa65e69489ca`)
**Pinned base**: main `63bbd5cf6addd0bd3dd7eb98a520fb44707f0e0d` (ledger tail #1193, chain `74713ae8cc737dd3c149425b729365897ed056e01800bf6e22de644425b1d027`); merge base `d06c666b`; pre-merge lane head `d3d7c1ce`
**Plan**: `.failsafe/governance/plans/plan-592-node22-toolchain.md` iteration 1, sha256 `e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201` (recomputed)
**Authority chain**: #1194 PLAN, #1195 GATE TRIBUNAL PASS L2, #1196 IMPLEMENT, #1197 SESSION SEAL (pre-merge; branch-local #1153-#1156, does not carry over), #1198 IMPLEMENT (merge and qualification rerun)
**Risk Grade**: L2
**change_class**: hotfix (no version bump, tag, CHANGELOG stamp, release, signing or publication)
**Oversight**: `human_oversight: override` under owner authorization 8 (committed copy `.failsafe/governance/evidence/issue-592/OWNER-OVERRIDE-AUTHORIZATION-8.md`; original `<TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-8.md`; both sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`, recomputed). It covers the #592 audit and substantiation/seal gates and overrides no technical finding, test or evidence requirement. "override" means no human reviewed this gate. The verdict is technical only.
**Tooling**: qor-logic 0.176.1 (frozen, not modified); QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11; Windows 11 Pro 10.0.26300 x64
**Qualification toolchains**: Node v22.24.0 / npm 10.9.9 and Node v20.18.1, from the verified release zips, through a per-process PATH prefix only; system Node v24.19.0. Logs are in the session scratchpad (`<TEMP>/...`, not committed).

## VERDICT: PASS (SESSION SEAL, Entry #1199), with open admission conditions

The merge and re-chain are exact, no content from main or the lane was dropped, every non-governance lane file is byte-identical to `d3d7c1ce`, and the #592 deliverable holds on the merged tree. No failure observed in any run is attributable to this lane. Not claimed: A1 (hosted Full Test Suite on the pushed head; local `npm test` ran and did not pass, see section 5) and A2 (LD9 eight-target packaging under Node 22 and installed-host SQLite persistence with #502). #592 stays open. The Node 22.12.0 packaging minimum waits for #750 (open); not applied.

## 1. Re-chain (merge 99a03710)

| Check | Result |
|---|---|
| main `63bbd5cf` META_LEDGER blob is a byte prefix of the merge and HEAD blobs | yes (3204007 bytes, LF). The working tree is CRLF through `core.autocrlf=true`; the comparison is on git blobs |
| pre-merge tail (`d3d7c1ce` minus `d06c666b`) vs re-appended tail (merge minus main) | 82 lines each; exactly 12 differ (4 headers, 4 Previous Hash, 4 Chain Hash); with `#N` and 64-hex masked every changed line is identical |
| `branch-local/META_LEDGER.md.appended` | sha256 `88f21cbc...70ed`, 14345 bytes, equal to the pre-merge tail bytes |
| Chain recompute `SHA256(content + "\|" + previous)` (frozen `ledger_hash.chain_hash`) | #1150-#1198: every entry recomputes and links to its predecessor; #1194 links to main's #1193 `74713ae8`; HEAD tail #1198 `5b10eaf6ead758213ffd4a4edb6234ef277bf15338efa60eb3f6c804c78cb87a` |
| Content hashes | #1195 = `.agent/staging/AUDIT_REPORT.md` `b61ad823`; #1196 = `IMPLEMENTATION.md` `e311f57a`; #1197 = `SUBSTANTIATE.md` `8f9dca43`; #1198 = `IMPLEMENTATION-merge-63bbd5cf.md` `dfbae688`; #1194 = plan `e32c46ed` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)`, rc 0; pre-boundary residuals DISCLOSED_PRE_ANCHOR, including BREAK #340 and #382 (expected) |
| `ledger_base_currency --base-ref origin/main` | `OK: branch entry #1194 chains from base tip 74713ae8...` |

## 2. Merge resolution

`git merge-tree --write-tree --name-only d3d7c1ce 63bbd5cf` reports seven conflicted paths: META_LEDGER, GOVERNANCE_INDEX, SYSTEM_STATE, PROCESS_SHADOW_GENOME, FEATURE_INDEX, `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`. `docs/ARCHITECTURE_PLAN.md` auto-merged without conflict (each side added one line; both present). Line-level three-way check of every line each side added against the merge base:

| File | Result |
|---|---|
| GOVERNANCE_INDEX | lane 4 lines and main 46 lines all present; one new MERGE AND RE-CHAIN line; no base line removed |
| SYSTEM_STATE | all section lines present (lane 7, main 133, one merge section). The two Last Updated lines are folded into one: main's text verbatim after "Previously on main"; the lane's own #592 clause verbatim after "earlier,"; the remainder of the lane's line is the merge-base history, which is present verbatim in main's text. Nothing dropped |
| PROCESS_SHADOW_GENOME | main's 10 lines and the lane's 1 line (`d5f76a1a`) present |
| FEATURE_INDEX FX950 | main's #502 unit A cells (binding script, two tests, unit A sentence) plus the lane's guard test and #592 sentence; no other row differs |
| AUDIT_REPORT | lane bytes (`b61ad823`, intent lock). Main's report is preserved byte-identical in main's tree as `issue-695-ws/AUDIT-PLAN-iter3.md` (`dbab8ee4`) |
| `.qor/session/current` | lane value `2026-12-22T0110-5220fd` |
| ARCHITECTURE_PLAN | clean auto-merge, both added lines present |

Non-governance lane files: of the 59 paths changed in `d06c666b..d3d7c1ce`, every path outside the governance documents above is byte-identical at `99a03710` and at HEAD to `d3d7c1ce`. Every path main changed (`d06c666b..63bbd5cf`) outside those documents is byte-identical to main at the merge, including `.github/workflows/**`, `package-lock.json` and `package.json`. 0ced2263 changes only governance records; `implement.json` mirrors `implement-iter2.json` and `implement-iter1.json` keeps the prior singleton (`eb58af77`).

## 3. Reality = Promise on the merged tree

| Check | Result |
|---|---|
| `.nvmrc`, `FailSafe/extension/.nvmrc` | both 3 bytes `22\n` (blob and worktree) |
| `package-target.cjs` vs main | exactly the 7-line #592 guard hunk; main did not change the file |
| Toolchains | Node 22.24.0 zip `4263b6f7...3366` and 20.18.1 zip `56e5aacd...ca03` equal their SHASUMS256 lines; extracted `node.exe` equals the zip member (`f691be79...`, `06c1dec1...`); SHASUMS256 signatures good (`5BE8A3F6...D356`, `CC68F5A3...215F`) |
| Real Node 20.18.1: `package-target.cjs --host --out <scratch>` and `win32-x64 --with-runtime --out <scratch>` | both `[FAIL] unsupported-packaging-node: 20.18.1; use Node 22 (see .nvmrc) and run npm ci.`, exit 1; output directory empty; no `runtime/`; git status clean |
| #592 parity and guard tests (`nodeToolchainParity.test.cjs`, `packageTargetNodeGuard.test.cjs`) | 7/7 on Node 22.24.0; 7/7 on Node 24.19.0. N2 confirms every workflow Node declaration (including #748's setup-node pin) equals the `.nvmrc` major |
| Razor | `package-target.cjs` 105 lines, guard nesting 1; tests 83 and 77 lines, preload 34; no nested ternary, console.log, TODO or stub in lane code |
| `npm run compile` (Node 22.24.0) | rc 0 |

## 4. Gates

| Gate | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| intent_lock verify | `VERIFIED: 2026-12-22T0110-5220fd` |
| check_prior_artifact("substantiate") | found, valid (`implement-iter2.json`) |
| verdict_reconcile (AUDIT_REPORT vs audit.json, plan digest e32c46ed) | 0 findings, rc 0 |
| skill_admission / gate_skill_matrix / session_id_lint | ADMITTED / 32 skills, 0 broken / rc 0 |
| procedural_fidelity / dod_check | rc 0 / rc 0 |
| merge_velocity_check | rc 0, `strained` (16 PRs in 7 days), action narrow_scope |
| skill_size_budget_lint | WARN only (qor-substantiate SKILL.md 37.0 KB), rc 0 |
| data_api_acl_lint | SKIP: no SQL migrations |
| install_drift_check | OK |
| doc_integrity strict (plan tier standard) | PASS; documentation currency: no warnings |
| feature_index_verify --snapshot | total 823, verified 783, unverified 0, n/a 40, rc 0 |
| feature_index surface-lint | WARN FX922 (pre-existing); event `888bd316` appended to PROCESS_SHADOW_GENOME |
| ssdf_tagger (hotfix) | PS.2.1, RV.1.1, RV.1.2, RV.2.1 |
| substantiate_gates | crashes in this consumer layout (`FileNotFoundError` for `qor/skills/governance/qor-substantiate/SKILL.md`), as at #1193 and #1197; rows run individually above |
| seal_entry_check | rc 1 `no parseable latest entry`; identical rc 1 on main's ledger `63bbd5cf`. Substituted by the direct chain recompute in section 1 (and re-run after the seal entry is appended) |
| gate_chain_completeness --phase-min 52 | rc 0 with `WARN: ... inspected 0 sessions (phase >= 52) ... completeness is unverified, not confirmed` (layout limitation). Direct check: `plan.json`, `audit.json`, `implement.json` exist for this session; `substantiate.json` is written by this seal |
| publication_boundary_lint (structural) | rc 1, 838 findings repo-wide; 36 in lane files, all system paths (`C:\ProgramData\chocolatey`, `C:\Windows\System32\tar.exe`), the worktree path in qual logs, a `<user>`-redacted path, or repository URLs. Not recorded at #1193 or #1197. No finding is a home path or the account name |
| Account-name scan | 0 occurrences in the messages and every blob of the 8 commits `origin/main..0ced2263` |
| seal_trailer_check | run on the seal commit; result reported with the commit |

## 5. Test results (Judge runs on 99a03710 content at 0ced2263)

| Run | Result | Classification |
|---|---|---|
| test:node, Node 22.24.0, Windows tar first on PATH | 1494 tests, 1473 pass, 9 fail, 12 skipped | containmentMatrix read and write 0xC0000409 (pre-existing on Node 22.24.0); g4TokenTime TSA expiry (14/14 alone, twice); 6 `verifyVoiceReleaseCandidate` tests: the script splits `tar -tzf` output on LF and Windows bsdtar prints CRLF (`'piper/\r'`). 14 pass, 1 skip with Git GNU tar; 8 pass, 6 fail with Windows tar. Script and test blobs (`be7fcb92`, `be279d83`) are identical at base, main and HEAD. This is host-tar dependent and not from this lane. It is the reverse of the #707 sensitivity, and the test:node runs in the earlier records used GNU tar |
| test:node, Node 22.24.0, Git GNU tar | 1494 tests, 1480 pass, 2 fail, 12 skipped | containmentMatrix read and write only (pre-existing) |
| test:node, Node 24.19.0, Git GNU tar | 1634 tests, 1620 pass, 2 fail, 12 skipped | safeGitTimeout T9 (d) precondition and live check (timing; 7/7 alone, twice; file unchanged since base) |
| npm test (extension host), Node 22.24.0, Windows tar | default: 6311 passing, 29 pending, 20 failing; architecture-index: 21 passing. Both #502 Shadow Genome activation tests passed; no #707 voice-pack test failed | 19 are mocha 15 s timeouts in the #532 git-backed suites (governedCommitLink B286, deliveryReviewCommand B344 hook, workspaceHead W9, DeliveryRoute B344 R7, 15 in deliveryReview B320/B344). 1 is RiskStore T19 (b) planted symlinks (open #528 item; not disabled). Host CPU was at 100% from parallel lanes (23 node processes) |
| Isolated rerun of those six files | 148 passing, 9 failing | governedCommitLink, deliveryReviewCommand, workspaceHead and DeliveryRoute all pass. RiskStore T19 (b) fails again (#528). 8 deliveryReview timeouts, one of them the 300 s hook timeout |
| Second isolated rerun, deliveryReview.test.js alone | 65 passing, 6 failing | all timeouts, a different set of tests each time ((c), (f), (h), fold 1 and others; 15 -> 8 -> 6 failures). CPU 94-100% |

Attribution: the lane changed no file under `FailSafe/extension/src` except three `node --test` .cjs files (`nodeToolchainParity`, `packageTargetNodeGuard`, `nodeVersionPreload`) that the extension host does not load. `deliveryReview.test.ts` (`97f3e574`) and every source it exercises are byte-identical at main `63bbd5cf` and HEAD. The #1198 implementer's `npm test` on the same merged content, under lower load, had 4 failures (two #707 tar, #532 timeout, T19 (b)). The deliveryReview timeouts were not reproduced green locally under the current host load. They are recorded as unresolved, load-dependent and not attributable to this lane, and they are not claimed as passing. A1 stays open: the hosted Full Test Suite on the exact pushed head is required.

## 6. Open admission conditions

- A1: hosted Full Test Suite (test:all) on the exact pushed head. Local `npm test` ran and did not pass (section 5).
- A2: LD9 eight-target packaging under Node 22 and installed-host SQLite persistence by #502 evidence. #592 stays open.
- #750 (open): align the packaging minimum to Node 22.12.0 when it lands. Not applied.
- #528: RiskStore T19 (b) planted symlinks stays open. Not disabled.
- Not pushed, merged, released or tagged by this Judge. No version bump.
