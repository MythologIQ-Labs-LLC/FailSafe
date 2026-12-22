# SUBSTANTIATE report (merge re-seal, round 2): plan-748 iteration 1 (PR #748), main ca910543 merged

**Session**: `2026-12-22T0026-e7c5e0`. **Plan**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638 (LF-normalized, re-hashed at seal; unchanged, so no return to /qor-audit). GATE TRIBUNAL PASS L2 #1172; IMPLEMENT #1173; SESSION SEAL #1174 (at `4126686e` against main `d06c666b`); IMPLEMENT (merge of main 12666aee) #1175; SESSION SEAL #1176 (at `1666feca` against main `12666aee`); IMPLEMENT (merge of main ca910543) #1177. Neither earlier seal carries over to this tree.

**Pre-seal head**: `a77676f9b74618bb11385f7412ff05381943a514` on `dependabot/github_actions/actions/setup-node-7.2.0` (descends from merge `438b1c66`). **Pinned main**: `ca910543e0c106d2fbe520f567fcd53589352e57` (`git ls-remote origin refs/heads/main` and `origin/main` at seal time; merge commit of PR #754). **Candidate**: Dependabot `d16627498f4b2e341c2a37e8c1851c25ce6a74b4`. **Remote PR head at seal time**: `5bc8c338` (nothing from this round pushed).

**Judge**: the Qor-logic Judge, a fresh-context AI subagent under frozen qor-logic 0.176.1 (model family claude). It wrote none of the plan, audit, implementation, merge, re-chain or earlier seal records. No human reviewed this substantiation. Every check below was re-run by the Judge from primary evidence; prior reports were read but not relied on.

## Verdict: PASS (Reality = Promise; third main merge accepted as UNPLANNED, non-blocking)

## Authority

- Owner authorization 8 (`.failsafe/governance/evidence/issue-748/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855; the committed file and the coordinator's scratchpad copy both re-hashed to this value at seal): human_oversight `override` for the #748 independent audit and seal gates only. It does not override technical findings, VETOs, tests or evidence requirements.
- Owner authorization 12 (coordinator scratchpad copy `OWNER-AUTHORIZATION-12.md`, sha256 e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8, re-hashed at seal; not committed): "#748: Do not merge the existing head after #754. Reconcile against the resulting main, re-chain, refresh the seal and repeat required checks. Return the new head for GO." It also states that no release, publication, version bump or ruleset bypass is authorized. This seal is the "refresh the seal" step; it does not grant GO.

## Declared deviation: third main merge despite the plan's non_goals

The plan's `non_goals` list "merging or rebasing onto current main". Merge commit `438b1c66` (parents `5bc8c338` first, `ca910543`) was made under owner authorization 12 and declared in `IMPLEMENTATION-merge-ca910543.md` (#1177). Re-check:

| Check | Result |
|---|---|
| `git cat-file -p 438b1c66` parents | `5bc8c33835f3...` then `ca910543e0c1...`; both are ancestors of HEAD |
| `git merge-tree --write-tree --name-only 5bc8c338 ca910543` | six conflicted paths, all governance records: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/PROCESS_SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md` |
| `git diff --name-status origin/main HEAD` outside `.agent/staging/`, `.failsafe/governance/`, `.qor/`, `docs/{GOVERNANCE_INDEX,META_LEDGER,PROCESS_SHADOW_GENOME,SYSTEM_STATE}.md` | exactly the seven workflow files (67 paths changed in total) |
| `git diff origin/main HEAD -- .github \| sha256sum` | `45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06` |
| `git diff 9c70ad92 d1662749 -- .github \| sha256sum` | `45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06` (identical; 7 files, 10 insertions, 10 deletions); `git diff --quiet d1662749 HEAD -- .github` rc 0 |
| changed `.github` lines | 10 `-` lines `actions/setup-node@949feb24... # v7.1.0`, 10 `+` lines `actions/setup-node@8fccf151... # v7.2.0`, nothing else; `git grep setup-node@ HEAD -- .github` finds no pin other than 8fccf151 |
| `git rev-parse HEAD:FailSafe` vs `origin/main:FailSafe` | both `b2c4d5e71b1b66e4f2682fa2c35d8c205d7c318c` |
| `git diff --stat 438b1c66 a77676f9` | governance records only (10 files: #1177 report, spec, gate script, implement gates, GOVERNANCE_INDEX, META_LEDGER, SYSTEM_STATE) |
| committed `.lock` files | none (`git ls-files` has no `*.lock`); an ignored, untracked `docs/PROCESS_SHADOW_GENOME.md.lock` exists in the worktree and is not committed |

Ruling: acceptable, not a refusal ground. Work beyond the blueprint is UNPLANNED (WARNING, recorded in the ledger); only MISSING planned work fails. The merge adds nothing to the delivered change. Recorded UNPLANNED: `main ca910543 merge 438b1c66 (plan non_goal; declared deviation; governance-record conflicts only; no content beyond main and the Dependabot pin lines)`, alongside `main d06c666b merge 345ba640` and `main 12666aee merge bac6ec53`.

## Conflict resolutions (re-checked against merge base 12666aee, lane 5bc8c338, main ca910543)

- `docs/META_LEDGER.md`: main's committed blob (3115187 bytes, sha256 prefix 43dea822e33c0d37) is an exact byte prefix of HEAD's blob.
- `docs/SHADOW_GENOME.md`: HEAD equals main byte for byte (418588 bytes); the lane has no Shadow Genome tail.
- `docs/PROCESS_SHADOW_GENOME.md`: main's blob (29996 bytes) is an exact byte prefix of HEAD's; the merged file equals main plus the lane's 3-line tail (12666aee -> 5bc8c338: events 3f45032c, 17f5cb2f, b0c8245a) exactly.
- `docs/GOVERNANCE_INDEX.md`: all 7 lane-added and all 11 main-added lines (relative to 12666aee) present in the merge; one new line (the round-2 MERGE AND RE-CHAIN entry); #1177 added one more line.
- `docs/SYSTEM_STATE.md`: every main-added and lane-added line kept, except the two competing `Last Updated` headers. The merged header names this merge and carries main's header text verbatim after "Previously on main:" (substring check passes); the lane's earlier header is superseded, its content survives in the lane's dated sections. New: the round-2 merge section; #1177 added its own section.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`: lane bytes kept (audit LF sha256 b03d0dd2... = `AUDIT-PLAN-iter1.md` = #1172 content hash = intent-lock audit hash; session pointer `2026-12-22T0026-e7c5e0`). Main's #502 unit B audit report stays in main's history.

## Ledger re-chain (independently recomputed)

- Starting from HEAD's ledger, the Judge recomputed every link #1159..#1177 with `qor.scripts.ledger_hash.chain_hash`: every Previous Hash equals the prior Chain Hash and every Chain Hash recomputes. #1160 `cd60bfca...`, #1170 (main's head) `2093c4846435fa656baf0a4dbab7f8e443f729f4f54f1d953181f0b2eaac8fc3`, #1171 `dcee0de9...`, #1172 `0245c8f2...`, #1173 `80d2d79d...`, #1174 `a2c4638f...`, #1175 `767121b7...`, #1176 `fe66edcd575083777881af1573dd417a536cfb27676003ac0cbb38ba97d6ba4e`, #1177 `8ff21cf422fe1fbe914ff48dcca1b95d336a63b4783d796ccfb48931409a1975`. Values equal the `LEDGER-RECHAIN-R2.md` table.
- `branch-local-r2/META_LEDGER.md.appended` (sha256 `7a75d3ee4f62818c36cbd862abcbca1bd0a4e9b347bb4c91990ce7d1707d9cbb`) equals the `5bc8c338` ledger minus the `12666aee` prefix. Masked-diff check: the `438b1c66` tail after main's prefix and the branch-local tail both have 130 lines; exactly 18 differ (6 headers, 6 Previous Hash, 6 Chain Hash), and with entry numbers and 64-hex hashes masked every changed line is identical. After the merge, HEAD appends only #1177.
- Content hashes re-derived (LF-normalized sha256): plan 37394f33 (#1171), `AUDIT-PLAN-iter1.md` b03d0dd2 (#1172), `IMPLEMENTATION.md` 70ce5f79 (#1173), `SUBSTANTIATE.md` 7893c1fa (#1174), `IMPLEMENTATION-merge-12666aee.md` 4bd6e4d8 (#1175), `SUBSTANTIATE-merge-12666aee.md` 1d12a455 (#1176), `IMPLEMENTATION-merge-ca910543.md` 797eb5e6 (#1177).
- The lane tail is ASCII. `qor-logic verify-ledger --post-anchor --boundary 382`: `post-anchor clean (boundary=#382)`, rc 0 (pre-boundary residuals disclosed as before).
- Number collision disclosed in `LEDGER-RECHAIN-R2.md` (on main #1161-#1170 are #502 unit B; this lane's older records quote the numbers of their time) re-read and accepted; no historical text was rewritten.

## Reality audit (plan Phase 1, D1-D4)

| Item | Status | Evidence |
|---|---|---|
| D2 ten pin lines in seven workflows | EXISTS | table above |
| P1 diff identity | EXISTS | byte-identical `.github` diffs against base 9c70ad92 and against main ca910543 |
| P2 pin identity | EXISTS | gh api (read-only) at seal: tag v7.2.0 -> commit 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce (lightweight ref, type commit); release v7.2.0 immutable true, draft false, prerelease false, published 2026-12-02T02:48:31Z; commit 8fccf151 verification verified true, reason valid |
| P3 interface | EXISTS | no `.github` content beyond the pins; `node-version` stays `22` |
| P4 actionlint | EXISTS | below |
| P5 exact-head CI at d1662749 | EXISTS (reused, read only) | plan LD5 run ids; not re-queried |
| D3 records | EXISTS | #1171-#1177 and this seal under one session |
| D4 exact-head CI at the pushed records head | PENDING | nothing pushed |

MISSING: none. No source, test or skill file changed, so the Razor, presence-only test gate, Visual Silence and console.log checks have nothing to inspect. The governance helper `substantiate-merge-ca910543-gate.py` added by this seal is outside the build path.

## actionlint (independent)

`actionlint.exe` v1.7.12 from the coordinator's session scratchpad (`actionlint-748/x/actionlint.exe`). Re-verified first: exe sha256 `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`, equal to the `actionlint.exe` member of `actionlint_1.7.12_windows_amd64.zip` (zip sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9`, equal to the release checksums file); `-version` 1.7.12. `-shellcheck= -pyflakes=` over all 11 files in `.github/workflows/` at a77676f9: exit 0, empty output.

## test:node (independent)

Host: Windows 11 Pro 10.0.26300; system Node v24.19.0; npm 11.17.0; Python 3.11.9; qor-logic 0.176.1. The workflows run Node 22; this local qualification is on Node 24, not 22.

- `npm run compile` in `FailSafe/extension` first (main changed TypeScript under `FailSafe/extension/src` in #754): rc 0; log sha256 `1bb9ec440363c963da34086f835275f1e0ff8730e4e36e5c6b9ac69339957609`. `out/` is ignored; no tracked file changed.
- `npm run test:node`: **1627 tests, 110 suites, 1615 pass, 0 fail, 0 cancelled, 12 skipped**, duration 154 s, rc 0. Log sha256 `ef2bedbf78f0bbc1a620c6bc92549deb12e210f2ed8a0b7b8f718b79e452c6d8` (session scratchpad `judge748r2/testnode.log`). safeGitTimeout T9 (d) precondition and live check passed in this run (2652 ms and 3143 ms); they remain timing-sensitive on this host (main-side observation). `pro-retirement.test.cjs` is part of the run and passed.
- `npm test` (VS Code extension host): one attempt, **not run**. Both launches stopped with `checkInnoSetupMutex: vscode-updating still held ... giving up` / `Error: Code is currently being updated`, exit 1 (log sha256 `f865f335453ad3a5d566fa09a5726307adccef3bec52db31639a55bbf9240f02`). The updater was not touched. This is not a pass and not a product failure; hosted CI at the pushed head stands in for it under D4.

## Gate ladder and checks

| Step | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| Step 0 check_prior_artifact(substantiate) | found True, valid True, errors [] |
| Step 2 PASS verdict | `.agent/staging/AUDIT_REPORT.md` PASS, LF sha256 b03d0dd2... |
| Step 2.5 version | change_class governance: version-not-applicable; no bump, tag or CHANGELOG stamp; newest tag v6.0.13 |
| Step 3.5 BACKLOG | Security Blockers section empty |
| 4.6 substantiate_gates | `--skill .claude/skills/qor-substantiate/SKILL.md`: 10 gates parsed, order verified |
| 4.6 intent_lock verify | `VERIFIED: 2026-12-22T0026-e7c5e0` (lock head bfe342d6, plan 37394f33..., audit b03d0dd2...; not re-captured) |
| 4.6 skill_admission qor-substantiate | ADMITTED |
| 4.6 gate_skill_matrix | 32 skills, 156 handoffs, 0 broken |
| 4.6 session_id_lint | rc 0 |
| 4.6.5 secret_scanner --staged | run on the staged seal set before the commit (result in the commit message) |
| 4.6.6 procedural_fidelity | rc 0 |
| 4.6.7 dod_check | rc 0 (`--plan` passed explicitly) |
| 4.6.8 merge_velocity_check | healthy, merge_ok (8 PRs in 7 days) |
| 4.6.9 skill_size_budget_lint | rc 0; WARN qor-substantiate SKILL.md 37.0 KB |
| 4.6.10 data_api_acl_lint | SKIP: no SQL migrations; disclosed by the permanent-skip event 17f5cb2f already on this branch; no new event emitted |
| 4.6.12 continuity receipt | not applicable (no execution_continuity) |
| 4.6.13 install_drift_check | OK, drift 0 |
| 4.6.14 publication_boundary_lint | rc 1 pre-existing: 809 findings, none in the 67 files changed against main (the rise from 727 comes from main's #502 evidence); re-run on the staged seal set before the commit; scope structural |
| 4.7 doc_integrity strict (tier minimal) | PASS |
| 4.7.5 governance-index enforce | run after the seal line is added (result in the commit message) |
| 6 FEATURE_INDEX | total 823, verified 783, unverified 0, n/a 40; `feature_index_verify --snapshot 2026-12-10T0048-4531c8` rc 0; surface lint WARN FX922 (pre-existing; degradation event a43ebe7d appended to `docs/PROCESS_SHADOW_GENOME.md` by the lint) |
| 6 ac_close_guard | not run: the seal closes no issue |
| 6.5 documentation currency | no warnings |
| 7.4 SSDF | `tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --expect-head a77676f9 --expect-base ca910543 --plan <plan> --expect-plan-sha256 37394f33... --evidence-issue 748 --session 2026-12-22T0026-e7c5e0`: `**SSDF Practices**: PS.2.1, RV.1.1, RV.1.2`, rc 0. Independent: frozen `compute_tags("governance", files_touched_from_git(".", "origin/main"))` over 67 files gives the same three tags |

Steps 7.7 (seal_entry_check) and 7.8 (gate_chain_completeness) run after Entry #1178 is appended and the gate is written; their results are in the seal commit message, not this hashed report. Steps 7.5, 7.6, 8.5 and 9.5.5 do not apply to this governance-class cycle. Session not rotated, per the earlier #748 seals.

## Oversight

Gate human_oversight `override` under owner authorization 8; owner authorization 12 directed this reconciliation and re-seal. No human reviewed this gate. The verdict is the independent AI Judge's. The override softens nothing: every technical check above ran and is reported as observed. Not a standing policy.

## Open, not claimed

- D4: exact-head CI at the pushed head (required checks); nothing is pushed.
- `npm test` (VS Code integration) not run: host VS Code update mutex. Hosted CI at the pushed head stands in for it.
- PR head unchanged and push-identity approval rule at merge; owner merge GO (authorization 12: "Return the new head for GO").
- Not claimed: line-level review of the action's `dist/` bundles; exercise of the five `uses:` sites PR CI does not run; local qualification on Node 22; compatibility with main past ca910543.

No push, tag, version change, release or merge.
