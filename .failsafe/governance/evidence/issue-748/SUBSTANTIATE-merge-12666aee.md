# SUBSTANTIATE report (merge re-seal): plan-748 iteration 1 (PR #748), main 12666aee merged

**Session**: `2026-12-22T0026-e7c5e0`. **Plan**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638 (LF-normalized, re-hashed at seal; unchanged, so no return to /qor-audit). GATE TRIBUNAL PASS L2 #1162; IMPLEMENT #1163; earlier SESSION SEAL #1164 (made at `4126686e` against main `d06c666b`; does not carry over); IMPLEMENT (merge of main 12666aee) #1165.

**Pre-seal head**: `1666fecace7c50d7059cc8ffb31da766ead9f387` on `dependabot/github_actions/actions/setup-node-7.2.0` (descends from merge `bac6ec53`). **Pinned main**: `12666aee1b56a3500bb7e522634a91546420b132` (`git ls-remote origin refs/heads/main` and `origin/main` at seal time). **Candidate**: Dependabot `d16627498f4b2e341c2a37e8c1851c25ce6a74b4`.

**Judge**: the Qor-logic Judge, a fresh-context AI subagent under frozen qor-logic 0.176.1 (model family claude). It wrote none of the plan, audit, implementation, merge, re-chain or earlier seal records. No human reviewed this substantiation. Every check below was re-run by the Judge from primary evidence; prior reports were read but not relied on.

## Verdict: PASS (Reality = Promise; second main merge accepted as UNPLANNED, non-blocking)

## Declared deviation: second main merge despite the plan's non_goals

The plan's `non_goals` list "merging or rebasing onto current main". Merge commit `bac6ec53` (parents `17dd9e47` first, `12666aee`) was made on the coordinator's instruction and declared in `IMPLEMENTATION-merge-12666aee.md` (#1165). Re-check:

| Check | Result |
|---|---|
| `git log -1 --format='%P' bac6ec53` | `17dd9e47...` `12666aee...`; `17dd9e47` (pushed seal head) and `12666aee` are ancestors of HEAD |
| `git diff --name-only origin/main HEAD` outside `.agent/`, `.failsafe/governance/`, `.qor/`, `docs/{GOVERNANCE_INDEX,META_LEDGER,PROCESS_SHADOW_GENOME,SYSTEM_STATE}.md` | exactly the seven workflow files (54 paths changed in total) |
| `git diff origin/main HEAD -- .github \| sha256sum` | `45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06` |
| `git diff 9c70ad92 d1662749 -- .github \| sha256sum` | `45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06` (identical; 7 files, 10 insertions, 10 deletions) |
| changed `.github` lines | 10 `-` lines `actions/setup-node@949feb24... # v7.1.0`, 10 `+` lines `actions/setup-node@8fccf151... # v7.2.0`, nothing else |
| `git grep setup-node@ HEAD -- .github` other than 8fccf151 | none |
| `git rev-parse HEAD:FailSafe` vs `origin/main:FailSafe` | both `226a9168e035f0c9eea2074bbc364f885c7f7b14` |
| `git diff --stat bac6ec53 1666feca` | governance records only (10 files under `.failsafe/governance/evidence/issue-748/`, `.qor/gates/`, `docs/`) |
| `docs/SHADOW_GENOME.md` vs main | identical |
| `docs/PROCESS_SHADOW_GENOME.md` vs main | main's file plus two appended lane events (3f45032c, 17f5cb2f) |
| `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` vs main | only added lane lines and sections, plus the one replaced SYSTEM_STATE `Last Updated` line; no main line removed otherwise |
| `.agent/staging/AUDIT_REPORT.md` | LF sha256 b03d0dd2... = `AUDIT-PLAN-iter1.md` = #1162 content hash = intent-lock audit hash |

Ruling: acceptable, not a refusal ground. Work beyond the blueprint is UNPLANNED (WARNING, recorded in the ledger); only MISSING planned work fails. The merge adds nothing to the delivered change: the non-governance diff against main is still exactly Dependabot's ten pin lines and `FailSafe/` is main's tree. Recorded UNPLANNED: `main 12666aee merge bac6ec53 (plan non_goal; declared deviation; governance-record conflicts only; no content beyond main and the Dependabot pin lines)`, alongside the earlier `main d06c666b merge 345ba640`.

## Ledger re-chain (independently recomputed)

- Main's committed `docs/META_LEDGER.md` at `12666aee` is an exact byte prefix of HEAD's blob; entries #1153-#1160 are byte-identical to main's (main's file ends at #1160's `---` separator; the lane tail starts with the blank separator line).
- Starting from main's #1160 chain `cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c`, the Judge recomputed every link with `qor.scripts.ledger_hash.chain_hash`: #1161 `574921f3...`, #1162 `c2aff8c0...`, #1163 `6f6b5ccb...`, #1164 `b4c4a391c5bc3cb0a8c60b23ac618b83864188bbf237a8149a1b4d19c220118a`, #1165 `1a99c1758967f96f9b1ba8feeb8eb111cf7a45034180c11c3f0c87398ee8739c`. Every Previous Hash links and every Chain Hash matches; the values equal the `LEDGER-RECHAIN.md` table.
- `branch-local/META_LEDGER.md.appended` (sha256 `d80c675c...`) equals the `17dd9e47` ledger minus the `d06c666b` prefix. Against it, #1161-#1164 differ in exactly 12 lines (4 headers, 4 Previous Hash, 4 Chain Hash); with entry numbers and 64-hex hashes masked the texts are identical.
- Content hashes re-derived (LF-normalized sha256): plan 37394f33 (#1161), `AUDIT-PLAN-iter1.md` b03d0dd2 (#1162), `IMPLEMENTATION.md` 70ce5f79 (#1163), `SUBSTANTIATE.md` 7893c1fa (#1164), `IMPLEMENTATION-merge-12666aee.md` 4bd6e4d8 (#1165).
- The lane tail is ASCII. `qor-logic verify-ledger --post-anchor --boundary 382`: `post-anchor clean (boundary=#382)`, rc 0 (pre-boundary residuals disclosed as before).

## Reality audit (plan Phase 1, D1-D4)

| Item | Status | Evidence |
|---|---|---|
| D2 ten pin lines in seven workflows | EXISTS | table above |
| P1 diff identity | EXISTS | 7 files +10/-10 against base 9c70ad92 and against main 12666aee, byte-identical diffs |
| P2 pin identity | EXISTS | gh api (read-only) at seal: tag v7.2.0 -> commit 8fccf151 (lightweight), v7.1.0 -> 949feb24; release v7.2.0 immutable true, draft false, prerelease false, published 2026-12-02T02:48:31Z; commit 8fccf151 verification verified true, reason valid |
| P3 interface | EXISTS | no `.github` content beyond the pins; `node-version` stays `22` |
| P4 actionlint | EXISTS | below |
| P5 exact-head CI at d1662749 | EXISTS (reused, read only) | plan LD5 run ids; not re-queried |
| D3 records | EXISTS | #1161-#1165 and this seal under one session |
| D4 exact-head CI at the pushed records head | PENDING | nothing pushed; GitHub PR #748 head is still `17dd9e47` (OPEN, mergeStateStatus DIRTY against main until this merge is pushed) |

MISSING: none. No source, test or skill file changed, so the Razor, presence-only test gate, Visual Silence and console.log checks have nothing to inspect. The governance helper `substantiate-merge-gate.py` added by this seal is outside the build path.

## actionlint (independent)

`actionlint.exe` v1.7.12 from the session scratchpad (`actionlint-748/x/actionlint.exe`), sha256 re-verified at seal: `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`. `-shellcheck= -pyflakes=` over all 11 files in `.github/workflows/` at HEAD: exit 0, no findings.

## test:node (independent)

Host: Windows 11 Pro 10.0.26300; system Node v24.19.0; npm 11.17.0; Python 3.11.9; qor-logic 0.176.1. The workflows run Node 22; this local qualification is on Node 24, not 22. `node_modules` and `out/` were left as installed and built by the earlier agents; between `d06c666b` and `12666aee` main changed only `.cjs` scripts and tests plus one TypeScript test that `test:node` does not run, so no compiled production source is stale.

- `npm run test:node` in `FailSafe/extension` (`node --test` over 142 `.cjs` suites; mocha is not used, so `--exit` does not apply): **1627 tests, 110 suites, 1615 pass, 0 fail, 0 cancelled, 12 skipped**, duration 142 s, rc 0. Log sha256 `458e249347a36dff85436aef9dadb8f04e65dbd5a14ccc509d995eaa63e31b35` (session scratchpad `judge748b/testnode-run1.log`).
- `pro-retirement.test.cjs` is part of that run and passed.

### Ruling on safeGitTimeout T9 (d)

The implementer's full run on the same tree had 2 failures: `safeGitTimeout.test.cjs` "T9 (d) precondition (no timeout)" (`git has exited`, exitCode null after a fixed 1500 ms wait) and "T9 (d): the live check" (1 kill, expected 0). In the Judge's full-suite run both passed: precondition 2318 ms, live check 2805 ms; T9 (d2) also passed. The tests assert that a `git -c alias.bg='!sleep 30 & exit 0'` child exits within a fixed 1500 ms; under the parallel full-suite load on this Windows host git and its shell can take longer, which makes the earlier failures a host-load timing effect, not a product defect. The failing code and tests are main's: `HEAD:FailSafe` is byte-identical to `origin/main:FailSafe`, and #748 changes no `FailSafe/` file. Because the re-run was clean, the main-checkout comparison was not needed and was not run. Ruling: not attributable to #748 and not a seal blocker. The earlier failing run stays recorded as a FAIL in #1165 and is not reclassified; the claim here is only that the Judge's own full run passed. The tests remain timing-sensitive on this host; that is a main-side observation, out of scope for #748.

## Gate ladder and checks

| Step | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| Step 0 check_prior_artifact(substantiate) | found True, valid True, errors [] |
| Step 2 PASS verdict | `.agent/staging/AUDIT_REPORT.md` PASS, LF sha256 b03d0dd2... |
| Step 2.5 version | change_class governance: version-not-applicable; no bump, tag or CHANGELOG stamp; newest tag v6.0.13 |
| Step 3.5 BACKLOG | Security Blockers section empty |
| 4.6 substantiate_gates | `--skill .claude/skills/qor-substantiate/SKILL.md`: 10 gates parsed, order verified |
| 4.6 intent_lock verify | `VERIFIED: 2026-12-22T0026-e7c5e0` (lock head bfe342d6, an ancestor; plan 37394f33..., audit b03d0dd2...; the lock file has one commit, 4126686e, and is unmodified since) |
| 4.6 skill_admission qor-substantiate | ADMITTED |
| 4.6 gate_skill_matrix | 32 skills, 156 handoffs, 0 broken |
| 4.6 session_id_lint | rc 0 |
| 4.6.5 secret_scanner --staged | run on the staged seal set before the commit (result in the commit message) |
| 4.6.6 procedural_fidelity | rc 0, findings [] |
| 4.6.7 dod_check | rc 0 (`PLAN_PATH` passed explicitly; `current_phase_plan_path()` refuses the Dependabot branch name) |
| 4.6.8 merge_velocity_check | healthy, merge_ok (5 PRs in 7 days) |
| 4.6.9 skill_size_budget_lint | rc 0; WARN qor-substantiate SKILL.md 37.0 KB |
| 4.6.10 data_api_acl_lint | SKIP: no SQL migrations; disclosed by the permanent-skip event 17f5cb2f already on this branch; no new event emitted |
| 4.6.12 continuity receipt | not applicable (no execution_continuity) |
| 4.6.13 install_drift_check | OK, drift 0 |
| 4.6.14 publication_boundary_lint | rc 1 pre-existing: 727 findings in 61 files, none of them among the 54 files changed against main; scope structural |
| 4.7 doc_integrity strict (tier minimal) | PASS |
| 4.7.5 governance-index enforce | run after the seal line is added (result in the commit message) |
| 6 FEATURE_INDEX | total 823, verified 783, unverified 0, n/a 40; `feature_index_verify --snapshot 2026-12-10T0048-4531c8` rc 0; surface lint WARN FX922 (pre-existing; degradation event b0c8245a appended to `docs/PROCESS_SHADOW_GENOME.md`) |
| 6 ac_close_guard | not run: the seal closes no issue |
| 6.5 documentation currency | no warnings |
| 7.4 SSDF | `tools/governance/ssdf_governance_emit.py --change-class governance --expect-head 1666feca --expect-base 12666aee` on a clean tree: `**SSDF Practices**: PS.2.1, RV.1.1, RV.1.2`. Independent: frozen `compute_tags("governance", files_touched_from_git(".", "origin/main"))` over 54 files gives the same three tags. RV.1.1 and RV.1.2 are new against #1164 because `docs/PROCESS_SHADOW_GENOME.md` now differs from main (the two lane events committed with the earlier seal) |

Steps 7.7 (seal_entry_check) and 7.8 (gate_chain_completeness) run after Entry #1166 is appended and the gate is written; their results are in the seal commit message, not this hashed report. Steps 7.5, 7.6, 8.5 and 9.5.5 do not apply to this governance-class cycle.

## Oversight

Gate human_oversight `override` under owner authorization 8 (`.failsafe/governance/evidence/issue-748/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855, byte-identical to the scratchpad copy the coordinator cited; hash re-verified at seal). It covers the #748 independent audit and seal gates only and does not override technical findings, VETOs, tests or evidence requirements. No human reviewed this gate. The verdict is the independent AI Judge's. Not a standing policy.

## Open, not claimed

- D4: exact-head CI at the pushed head (required check `Full Test Suite (test:all)`); nothing is pushed.
- `npm test` (VS Code integration) was not run: the host's in-progress VS Code update holds its mutex. Hosted CI at the pushed head stands in for it under D4.
- PR head and push-identity approval rule at merge; owner merge GO.
- Not claimed: line-level review of the action's `dist/` bundles; exercise of the five `uses:` sites PR CI does not run; local qualification on Node 22; compatibility with main past 12666aee.

No push, tag, version change, release or merge.
