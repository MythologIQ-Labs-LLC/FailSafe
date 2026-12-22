# SUBSTANTIATE report: plan-748 iteration 1 (PR #748)

**Session**: `2026-12-22T0026-e7c5e0`. **Plan**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638 (re-hashed at seal). GATE TRIBUNAL PASS L2 #1154; IMPLEMENT #1155.

**Pre-seal head**: `4126686e8fb363705362e4f8fb18f6756822629f` on `dependabot/github_actions/actions/setup-node-7.2.0`. **Merged main**: `d06c666b10ce622ed25868aa3f9b84aa025233fc` (equal to `origin/main` and to the live `heads/main` ref via gh api at seal time). **Candidate**: Dependabot `d16627498f4b2e341c2a37e8c1851c25ce6a74b4` (PR #748 head, unchanged on GitHub).

**Judge**: the Qor-logic Judge, a fresh-context AI subagent under frozen qor-logic 0.176.1. It wrote none of the plan, the audit or the implementation records. No human reviewed this substantiation. Every check below was re-run by the Judge; no implementer result is reused unless stated.

## Verdict: PASS (Reality = Promise; declared deviation accepted as UNPLANNED, non-blocking)

## Declared deviation: main merge despite the plan's non_goals

The plan's `non_goals` list "merging or rebasing onto current main". Merge commit `345ba640` (parents `bfe342d6`, `d06c666b`) was made on the coordinator's instruction and declared in the implement gate's `plan_deviation`. Audit merge-time condition 4 requires a re-check under the seal. Re-check results:

| Check | Result |
|---|---|
| `git merge-tree --write-tree bfe342d6 d06c666b` vs `345ba640^{tree}` | both `fdad0ca56ae25198e5f214b55ded7fc4495dc92e`: a clean merge, no conflict resolution, no extra content |
| `git diff --name-only d06c666b HEAD` outside `.agent/`, `.failsafe/`, `.qor/`, `docs/` | exactly the seven workflow files |
| `git diff --stat d06c666b HEAD -- .github` | 7 files, 10 insertions, 10 deletions |
| `git diff d06c666b HEAD -- .github` vs `git diff 9c70ad92 d1662749 -- .github` | byte-identical (both sha256 45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06) |
| changed `.github` lines other than the v7.1.0 / v7.2.0 setup-node pin lines | none |
| `git grep setup-node@ HEAD -- .github` other than 8fccf151 | none |
| `git diff d06c666b HEAD -- FailSafe` | empty; tree `HEAD:FailSafe` = `d06c666b:FailSafe` = `4458727e4f38978156db1b4f5983de5944499581` |
| `9c70ad92..d06c666b` | `FailSafe/extension/package.json` and `package-lock.json` only |
| `intent_lock verify --session 2026-12-22T0026-e7c5e0` | VERIFIED (lock head bfe342d6, plan 37394f33..., audit b03d0dd2...) |

Ruling: acceptable, not a refusal ground. Under this skill, work beyond the blueprint is UNPLANNED (WARNING, documented in the ledger); only MISSING planned work is a FAIL. The merge adds nothing to the delivered change: the PR's non-governance diff against main is still exactly Dependabot's ten pin lines, and `FailSafe/` is main's tree. Every plan claim (P1-P5) and locked decision (LD1-LD5) stays true, the plan and audit bytes are unchanged, and the intent lock verifies. The audit anticipated a merge and made a seal re-check its only condition; that re-check passes. The non-goal was a scope exclusion and the plan's "Not claimed" compatibility with main is not newly claimed, beyond the observation that test:node passes on the merged tree. Recorded as UNPLANNED: `main d06c666b merge 345ba640 (plan non_goal; declared deviation; clean merge, no content beyond main)`.

## Reality audit (plan Phase 1, D1-D4)

| Item | Status | Evidence |
|---|---|---|
| D2 ten pin lines in seven workflows | EXISTS | table above; the ten sites match LD1's lines |
| P1 diff identity | EXISTS | 7 files +10/-10 against base 9c70ad92 and against main d06c666b |
| P2 pin identity | EXISTS | gh api (read-only), below |
| P3 interface | EXISTS | unchanged; no `.github` content beyond the pins, so FailSafe still sets none of `mirror`, `allow-alpha`, `registry-url`, `check-latest`; `node-version` stays `22` |
| P4 actionlint | EXISTS | below |
| P5 exact-head CI at d1662749 | EXISTS (reused, read only) | the seven run ids in plan LD5; not re-queried at seal |
| D3 records | EXISTS | plan #1153, audit #1154, implement #1155, seal #1156 on this branch under one session; evidence under `issue-748/` |
| D4 exact-head CI at the pushed records head | PENDING | nothing is pushed; not claimed |

MISSING: none. UNPLANNED: the main merge (above). No source file, test or skill file changed, so the Section 4 Razor, presence-only test gate, Visual Silence and console.log checks have nothing to inspect. The governance helper `substantiate-gate.py` added by this seal is outside the build path.

## Pin identity (gh api, read-only, at seal)

- `repos/actions/setup-node/git/ref/tags/v7.2.0` -> `commit 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`
- `.../git/ref/tags/v7.1.0` -> `commit 949feb2413d6458794dcd2491c4babbbce0c15c1`
- `.../releases/tags/v7.2.0` -> immutable true, draft false, prerelease false, published 2026-12-02T02:48:31Z
- `.../commits/8fccf151...` -> verified true, reason valid, committer GitHub
- `.../compare/8fccf151...main` -> ahead, ahead_by 4, behind_by 0
- PR #748: head d16627498f4b... unchanged, OPEN, not draft, mergeStateStatus CLEAN, base main

## actionlint (independent)

rhysd/actionlint v1.7.12 downloaded with `gh release download` into the Judge's own scratch directory. Archive sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9` equals the release checksums file; `actionlint.exe` sha256 `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`; `-version` 1.7.12. With `-shellcheck= -pyflakes=` on the working tree at 4126686e (`.github` clean against HEAD): the seven changed files exit 0, no findings; all 11 workflows exit 0, no findings.

## test:node (independent)

Host: Windows 11 Pro 10.0.26300; Node v24.19.0; npm 11.17.0; Python 3.11.9; qor-logic 0.176.1. The workflows run Node `22` (from `node-version: 22`); this local qualification used the host's Node 24, not 22. `.nvmrc` files are outside #748 and unchanged against main (both read 20.18.1).

- `FailSafe/extension`: `npm ci` rc 0 (npm 11 `allow-scripts` left the install scripts of better-sqlite3, esbuild and keytar unrun), `npm run build:package` rc 0.
- `npm run test:node`: 1610 tests, 110 suites, **1598 pass, 0 fail**, 0 cancelled, 12 skipped (duration 324 s).
- `trustedExecutable.adversarial.test.cjs` T7 "resolvePrNumber(ws) never runs the planted gh" passed in this run (2927 ms). The implementer's single failure was in that test, where the real `gh --version` probe exceeded `PROBE_TIMEOUT_MS` 5000 (`src/shared/exec/trustedExecutable.ts:80`). The Judge timed `C:\Program Files\GitHub CLI\gh.exe --version` three times during the suite run: 4557 ms, 2750 ms, 475 ms. The outcome depends on host process-start latency. The `FailSafe/` tree is byte-identical to main d06c666b (tree 4458727e), so main's test and product code on this host are the same bytes; the failure is host-environmental and not attributable to #748, which changes no `FailSafe/` file.
- `pro-retirement.test.cjs`: 4/4.

## Gate ladder and checks

| Step | Result |
|---|---|
| governance-health --profile skill-entry | 8/8 OK |
| Step 0 check_prior_artifact(substantiate) | found True, valid True, errors [] |
| Step 2 PASS verdict | `.agent/staging/AUDIT_REPORT.md` PASS; LF sha256 b03d0dd2... equals `AUDIT-PLAN-iter1.md` and the #1154 content hash |
| Step 2.5 version | change_class governance: version-not-applicable; no bump, tag or CHANGELOG stamp. Newest local tag v6.0.13 |
| Step 3.5 BACKLOG | no open Security Blocker |
| 4.6 substantiate_gates | `--skill .claude/skills/qor-substantiate/SKILL.md`: 10 gates parsed, order verified (the default path `qor/skills/...` does not exist in this repository; FileNotFoundError without the flag) |
| 4.6 intent_lock verify | VERIFIED |
| 4.6 skill_admission qor-substantiate | ADMITTED |
| 4.6 gate_skill_matrix | 32 skills, 156 handoffs, 0 broken |
| 4.6.5 secret_scanner --staged | rc 0, 0 findings over the staged seal files (consumer allowlist 1 token); re-run on the full staged set before the seal commit |
| 4.6.6 procedural_fidelity | rc 0, findings [] |
| 4.6.7 dod_check | rc 0 |
| 4.6.8 merge_velocity_check | healthy, merge_ok (3 PRs in 7 days) |
| 4.6.9 skill_size_budget_lint | rc 0; WARN qor-substantiate SKILL.md 37.0 KB |
| 4.6.10 data_api_acl_lint | SKIP: no SQL migrations (disclosed); `gate_skipped_prerequisite_absent` event 17f5cb2f emitted to `docs/PROCESS_SHADOW_GENOME.md`, closed at emission by the declared permanent skip |
| 4.6.12 continuity receipt | not applicable (plan declares no execution_continuity) |
| 4.6.13 install_drift_check --host claude --scope auto | OK, local install matches repo source (drift 0) |
| 4.6.14 publication_boundary_lint | rc 1 pre-existing: 725 findings, all in tracked files that #748 does not change; 0 findings in the 37 files changed against main; scope structural |
| 4.7 doc_integrity strict (tier minimal) | PASS |
| 4.7.5 governance-index enforce | `--advance-last-reviewed 2026-12-22 --enforce` rc 0 after the seal line was added |
| 6 FEATURE_INDEX | total 823, verified 783, unverified 0, n/a 40; `feature_index_verify --snapshot 2026-12-10T0048-4531c8` rc 0; surface lint WARN FX922 missing surface tag (pre-existing, WARN-only; degradation event 3f45032c appended to `docs/PROCESS_SHADOW_GENOME.md`) |
| 6 ac_close_guard | not run: the seal closes no issue (Dependabot PR, no closing keyword) |
| 6.5 documentation currency | no warnings |
| 7.4 SSDF | `tools/governance/ssdf_governance_emit.py --change-class governance --expect-head 4126686e --expect-base d06c666b` on a clean tree: `**SSDF Practices**: PS.2.1`. Independent: frozen `compute_tags("governance", files_touched_from_git(".", "origin/main"))` over 37 files -> `["PS.2.1"]` |
| Merkle | #1154 and #1155 chain hashes recomputed (sha256(content + "\|" + previous)); IMPLEMENTATION.md LF sha256 equals #1155's content hash; `verify-ledger --post-anchor --boundary 382` post-anchor clean |

Steps 7.7 (seal_entry_check) and 7.8 (gate_chain_completeness) run after Entry #1156 is appended and the gate is written, so their results are recorded in the seal commit message, not in this hashed report. Step 8.5 dist_compile and Steps 7.5, 7.6 and 9.5.5 (version, CHANGELOG, tag) do not apply to this governance-class cycle.

## Oversight

Gate human_oversight `override` under owner authorization 8 (`.failsafe/governance/evidence/issue-748/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855, verified at seal; its text matches the owner's message). It covers the #748 independent audit and seal gates only and does not override technical findings, VETOs, tests or evidence requirements. No human reviewed this gate. The verdict is the independent AI Judge's. Not the #739 pass/veto labelling; not a standing policy.

## Open, not claimed

- D4: exact-head CI at the pushed records head (required check `Full Test Suite (test:all)`); nothing is pushed.
- Merge-time conditions 1 and 2 of the audit: PR head unchanged at merge; whether `require_extra_approval_for_unattributed_changes` raises an approval requirement for records pushed under the owner's identity.
- Owner merge authorization.
- Not claimed: line-level review of the action's `dist/` bundles; exercise of the five `uses:` sites that PR CI does not run; local qualification under Node 22; compatibility with main past d06c666b.

No push, tag, version change, release or merge.
