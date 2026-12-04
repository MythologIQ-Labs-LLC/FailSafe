# SESSION SEAL - #723 governed commit publication scope (plan iteration 3)

**Date**: 2026-12-03
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1), independent Judge, re-run after VETO #1064
**Session**: `2026-12-03T1651-b6fe26`
**Risk Grade**: L3
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 3, sha256 (LF) 7f5c938d4a23ce3e644b5c40bff8634f1301e058bd9e4afdf9e39feb6b4649c4; audit PASS #1062; implement #1063; substantiate VETO #1064
**Target**: local `pr723/fix-719-publication-scope` at 47e38c9c (merge fc71abc3, implementation 47bee2e9, records 60955edf, VETO records and redaction 47e38c9c); draft PR #723 head 1ce100c4a361563c0fb66004eaa1434bf3dd02c6; origin/main ad94b9dd5ee299eb05659f19a678dacb918e5ea9 (unchanged)
**Mode**: the same fresh-context Judge that issued #1064; it wrote none of the research, plan, audits, implementation or redaction

## Verdict: PASS (Reality = Promise, with disclosures)

## S1 (VETO #1064) is cleared

| Check | Result |
|---|---|
| Old commits gone | 11a57587 and 20212e6b are not ancestors of HEAD. |
| Rewrite scope | 47bee2e9 differs from 11a57587 only in `implement/red-phase1-isolation.txt` lines 21, 47, 65 and 83, now `FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs:<line>:<col>`. The diff 60955edf introduces over 47bee2e9 is byte-identical to the one 20212e6b introduced over 11a57587. |
| Tree versus the old head | 20212e6b..HEAD changes only those four lines plus the records: `REDACTION.md`, `SEAL-VETO.md` (content hash bd325e2a..., reproduced), the substantiate gate files, GOVERNANCE_INDEX, META_LEDGER #1064 and SHADOW_GENOME #386. There is no source, test or contract change, so every code-level finding of #1064 applies to this tree unchanged. |
| Ledger | #1063 is unchanged; `IMPLEMENTATION.md` still hashes to e6a165b4.... #1064 chain verifies (7ab0df80...). |
| Publication scan | Every commit in origin/fix/719-preconsent-discovery..HEAD that is not already on origin/main (10 commits, 558ae51e..47e38c9c, equal to `HEAD --not --remotes`) was checked: added lines, the merge's own resolution against `git merge-tree`, and commit messages. The patterns were drive-rooted dev and user paths, home paths, AppData, and owner name and e-mail terms. 0 hits. The rest of the range is main history already on origin/main. Commit author metadata is the owner's configured git identity, as on every commit already on the PR head and on main; it is not committed text. |
| Boundary totals (`collect_findings`, structural scope) | HEAD 729, main 698. Absolute local paths: 277 on both. The net +31 are all `foreign repository URL` hits on fictional fixture slugs (`acme/repo`, `acme/repo.git`, `o/r.git`) in #723 files, ruled non-blocking at #1064. One main finding moved from `governed-commit-pr.md:28` to `:31` (line shift from the contract edit). No main finding is lost. |

## Code verification (from #1064, tree unchanged)

| Check | Result |
|---|---|
| Red baseline | Plain Mocha 11.8.0 baseline exit 14, red exactly L0, G1-G8, G10, G11, G13, G15 and G16 (plan D4). |
| Module run | 27/27 with F1-F8. |
| Isolation | I1-I6 6/6 on a freshly built bundle. The bundle carries the create-only push and no `push -u`. |
| Judge mutations | Each caught: pre-consent `ls-remote` (F2, F4, F8); scope comparison dropped (HTTPS-to-SSH case, GRB-12, GRB-13: N2); lease removed (G5); parent check disabled (L0, G11, F7). |
| Ledger chain | #1056-#1063 recomputed from main #1055. Merge conflicts confined to the five record files. |
| Razor | `commitPushOpenPr` 171 lines (target 185); `governedCommit.ts` 331 (365); publication module 250 lines, max function 22, nesting 2. The pre-existing nested ternary in `readBeforeCommit` is unchanged and disclosed. |
| Deviations 1-11 | Rulings stand as written in `SEAL-VETO.md`, including the #10 correction and the Judge-found INTEGRATION_SCENARIOS.md anchor. |

## Tests at this head

Source and tests are identical to 20212e6b, where #1064 ran `npm run compile` and `npm run build:package` (exit 0). `npm test`'s pretest rebuilt the package again at this head.

| Suite | Result |
|---|---|
| test:node (at 20212e6b, identical tree) | 1289 tests: 1276 pass, 2 fail, 11 skipped. The failures are T13 (g) and the LD20 wrapper, which fail identically on main ad94b9dd. |
| vscode-test default configuration (`npx vscode-test` from Git Bash, System32 first on PATH, pinned cached VS Code 1.122.1, no download) | 6396 passing, 34 pending, 2 failing; census 602/602. |
| vscode-test architecture-index configuration | 19 passing; census 5/5. |
| test:ui (Playwright, cached Chromium revision 1208, no download) | 264 passed, 4 skipped, rc 0. |
| plain-Mocha guard, remote and flow suites | 27/27 (#1064). |
| FX1003 | 91/91. |
| test:citation-parity | rc 0. |
| test:runner-coverage | PASS (794 files). |
| lint | 0 errors, 139 warnings (existing). |

**vscode-test failures**:
- The two failures are the `integrations/bicameral install-handler` pip pair ("runStep timeout: a spawned child that never closes is killed and errors" and "spawn throw becomes a structured error"; `no trusted pip executable`).
- They fail identically on main ad94b9dd: the same grep-filtered extension-host run there gives 17 passing and 2 failing.
- The PR touches no Bicameral file.

**First full run**:
- The default extension host exited mid-run (no summary, after about 2245 passes) at the start of the "#719 D1-D5 pre-consent discovery, real Git" suite.
- That suite passes 6/6 alone. It also passed in the full re-run, which completed as above.
- Disclosed as a transient host exit, not a test failure. The synchronous real-Git suites make the host report UNRESPONSIVE (profiling) without failing.
- The full `npm test` was not separately run on main. Comparison with main is by the failing set only.

## Gates

| Gate | Result |
|---|---|
| governance-health skill-entry | 8/8 OK |
| intent lock | VERIFIED |
| skill_admission | ADMITTED |
| gate_skill_matrix | 32 skills, 0 broken |
| substantiate_gates | 10 gates, order verified. Run with `--skill` on the installed skill; the default source-layout path does not exist in this consumer repo, as at the #682 seal. |
| session_id_lint | rc 0 |
| procedural_fidelity | rc 0 |
| dod_check | rc 0 |
| merge_velocity | rc 0 |
| skill_size_budget | WARN, `qor-substantiate` SKILL.md 37.0 KB |
| data_api_acl | SKIP, no SQL migrations (disclosed skip) |
| install_drift | OK |
| verify-ledger `--post-anchor --boundary 382` | clean |
| governance:ledger-fork | rc 0 |
| strict Step 4.7 doc_integrity | PASS (standard tier) |
| governance-index `--advance-last-reviewed 2026-12-03 --enforce` | rc 0 |
| feature_index_verify `--snapshot 2026-12-02T0439-1cb474` | rc 0: Total 811 / verified 771 / unverified 0 / n/a 40, no newly unverified |
| feature_index surface lint | WARN FX922 untagged (pre-existing; degradation event recorded) |

**secret_scanner**:
- `--staged` over the seal records: rc 0, no finding (records only).
- `--files` over the 77 files the PR adds or modifies relative to main: 2 findings, both pre-existing fake test credentials not changed by this cycle:
  - `githubPushBinding.security.test.ts:195`, the `FAKEPASSWORD` URL from PR commit ca293ecc
  - `credentialConsumers.test.ts:26`, `tok_SECRET_value_1234`, the same finding at line 25 on main
- Not allowlisted; recorded for the owner in `MERGE-ADMISSION.md`.

**Disclosed SKIPs** (as at the #682 seals):
- seal_artifacts: `.claude/agents` is absent (gitignored) in the worktree.
- seal_entry_check: the ledger dialect has a non-numeric `**Phase**` line and a plan filename that is not phase-tagged, giving "no parseable latest entry"; this is the same as at the #682 seals. Equivalent proof: verify-ledger post-anchor clean, ledger-fork rc 0, and the Judge recomputed #1065 from #1064.
- gate_chain_completeness: rc 0 but inspected 0 sessions, because no SESSION SEAL in this dialect carries a numeric phase; this is the same as at the #682 seals. Equivalent proof: plan, audit, implement and substantiate gate artifacts all exist for session `2026-12-03T1651-b6fe26`.
- Version bump, CHANGELOG stamp and tag: SKIP (plan non-goal; no release).
- Spec fold: no deltas declared (LD12).

## Merge admission

Not merge-admissible. Open items are listed in `.failsafe/governance/evidence/issue-723/MERGE-ADMISSION.md`:
- O1: single-parent publication policy.
- O2: owner GO; installed VS Code on Windows and Dev Container acceptance; the #705 credential gate.
- O3: #715 consent scope.
- The #701/#723 re-chain order.
- ARCHITECTURE_PLAN drift (reported, not reconciled).
- Exact-head CI.

#476 stays open. #719 is an already-closed pull request.

## Disposition

Sealed on the branch. Push of this head as a normal fast-forward from 1ce100c4 to `fix/719-preconsent-discovery`; draft kept. No comment, label, ready, merge or dispatch.
