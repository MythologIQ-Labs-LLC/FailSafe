# IMPLEMENT report (merge): plan-748 iteration 1 (PR #748), main ca910543 merged

**Session**: `2026-12-22T0026-e7c5e0`. **Plan**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638 (unchanged; no plan change, so no return to /qor-audit). GATE TRIBUNAL PASS L2, now ledger #1172 (branch-local #1154, round-1 #1162).

**Merge**: `438b1c663f6b768cca78b5c5725fac208b504e20` = `git merge --no-ff` of `origin/main` `ca910543e0c106d2fbe520f567fcd53589352e57` (merge commit of PR #754, #502 unit B) into pre-merge head `5bc8c33835f344266070dd78eeb5111c304eaa58` (first parent; the pushed seal head stays an ancestor; no rebase). Merge base `12666aee1b56a3500bb7e522634a91546420b132`. `git ls-remote origin refs/heads/main` -> `ca910543...` when this record was written. Authority: owner authorization 12 ("#748: Do not merge the existing head after #754. Reconcile against the resulting main, re-chain, refresh the seal and repeat required checks. Return the new head for GO."), relayed by the coordinator.

**Prior records**: `IMPLEMENTATION.md` (now #1173), `SUBSTANTIATE.md` (now #1174), `IMPLEMENTATION-merge-12666aee.md` (now #1175) and `SUBSTANTIATE-merge-12666aee.md` (SESSION SEAL, now #1176) are ledger-hashed and unchanged. The #1176 seal was made at pre-seal head `1666feca` against main `12666aee` and does not carry over to this merged tree. Re-chain record: `LEDGER-RECHAIN-R2.md` (script `rechain748-r2.py`, pre-merge tail `branch-local-r2/META_LEDGER.md.appended`).

**Implementer**: the Qor-logic Specialist, an AI subagent under frozen qor-logic 0.176.1 (model family claude). No human reviewed this implementation record.

## Declared deviation (UNPLANNED)

The plan's `non_goals` list "merging or rebasing onto current main". The first two main merges (`345ba640`, main `d06c666b`; `bac6ec53`, main `12666aee`) were declared and accepted by their seals as UNPLANNED. This third main merge (`438b1c66`, main `ca910543`) is a further deviation from the same non-goal, made on owner authorization 12 through the coordinator. It is declared here and recorded as UNPLANNED: `main ca910543 merge 438b1c66 (plan non_goal; declared deviation; governance-record conflicts only; no content beyond main and the Dependabot pin lines)`. The re-seal must re-check it.

## Merge and resolution (re-checked)

- `git merge-tree --write-tree --name-only 5bc8c338 ca910543` lists exactly six conflicted paths, all governance records: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/PROCESS_SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`. No `.github/` or `FailSafe/` path conflicted. Main's `FailSafe/` changes (#502 unit B Shadow Genome sources and tests) merged cleanly.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` keep the lane's bytes, as in round 1: `git diff --quiet 5bc8c338 HEAD -- .agent/staging/AUDIT_REPORT.md .qor/session/current` -> no difference. The session pointer reads `2026-12-22T0026-e7c5e0`. Main's #502 unit B audit report stays in main's history and its evidence directory.
- META_LEDGER, GOVERNANCE_INDEX, SYSTEM_STATE and PROCESS_SHADOW_GENOME were resolved as `LEDGER-RECHAIN-R2.md` describes (main verbatim, then the lane's material; lane ledger #1161-#1166 re-appended as #1171-#1176, header and Previous/Chain Hash only; SHADOW_GENOME taken from main, the lane has no Shadow Genome entries). On main, #1161-#1170 now belong to #502 unit B; this lane's older records keep the numbers of their time (disclosed in `LEDGER-RECHAIN-R2.md`).

## Intent lock

`qor-logic reliability intent_lock verify --session 2026-12-22T0026-e7c5e0` -> `VERIFIED: 2026-12-22T0026-e7c5e0`, rc 0. The lock (`.qor/intent-lock/2026-12-22T0026-e7c5e0.json`, not modified) binds plan hash `37394f33...` and audit hash `b03d0dd2d0f312d7e150bf7e8034d010f7dc15343828fbc9f6fd88218d9852ee` at head `bfe342d6`. At HEAD the plan's LF-normalized sha256 is `37394f33...` and `.agent/staging/AUDIT_REPORT.md`'s LF-normalized sha256 is `b03d0dd2...`, equal to the lock; `bfe342d6` is an ancestor of HEAD. The lock was not re-captured.

## Diff identity at the merge

- `git diff origin/main HEAD -- .github | sha256sum` -> `45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06`; `--stat` -> 7 files changed, 10 insertions(+), 10 deletions(-). `git diff 9c70ad92 d1662749 -- .github | sha256sum` gives the same digest, and `git diff d1662749 HEAD -- .github` is empty: the `.github` content is Dependabot's candidate.
- `git diff --name-only origin/main HEAD` outside `.agent`, `.failsafe`, `.qor` and `docs` is exactly the seven workflow files.
- `git rev-parse HEAD:FailSafe` = `git rev-parse origin/main:FailSafe` = `b2c4d5e71b1b66e4f2682fa2c35d8c205d7c318c`.

## Ledger

`qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)`, rc 0 (pre-boundary residuals #235, #236, #340, #382 reported as DISCLOSED_PRE_ANCHOR, as before). Tail chain before this entry: `fe66edcd575083777881af1573dd417a536cfb27676003ac0cbb38ba97d6ba4e` (#1176).

## Gate checks

- `qor-logic governance-health --profile skill-entry` -> 8/8 OK, rc 0.
- `gate_chain.check_prior_artifact("implement", session_id=...)` -> found True, valid True, errors [] (`audit-iter1.json`).
- `python -m qor.scripts.verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0026-e7c5e0/audit.json` -> 0 findings, rc 0.

## actionlint (re-run)

rhysd/actionlint v1.7.12 from the session scratchpad (`<TEMP>/actionlint-748/x/actionlint.exe`). Re-verified first: archive `actionlint_1.7.12_windows_amd64.zip` sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9` equals the release checksums file; `actionlint.exe` sha256 `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`; `-version` -> 1.7.12. `actionlint -shellcheck= -pyflakes=` over all 11 files in `.github/workflows/` at `438b1c66`: exit 0, no output (output file sha256 `e3b0c442...b855`, the empty digest).

## test:node on the merged tree (pass)

Host: Windows 11, Node v24.19.0, npm 11.17.0. Main changed TypeScript under `FailSafe/extension/src` (`VerdictEngine.ts`, `qorelogic/shadow/*`), and `bootstrapSentinel-open-design.test.cjs` loads the compiled `out/sentinel/engines/VerdictEngine.js`, so `npm run compile` was run first in `<WT>/FailSafe/extension` (rc 0; `out/` is ignored, no tracked file changed; log sha256 `1bb9ec440363c963da34086f835275f1e0ff8730e4e36e5c6b9ac69339957609`).

`npm run test:node` -> 142 `.cjs` suites, 1627 tests, 110 suites, 1615 pass, 0 fail, 0 cancelled, 12 skipped, rc 0. Log `<TEMP>/r2/testnode.log`, sha256 `ffd09269653813382910217bd0b8f2535b480807e3b389b1a03661720f4b0391`. The safeGitTimeout T9 (d) checks that failed under load in round 1 passed in this full run (precondition 2385 ms, live check 3137 ms); they remain known load-timing flakes and were not re-run alone. `npm test` (VS Code extension host) was not run.

## Not claimed

No push, seal or merge. No new source commit. No exact-head CI at `438b1c66` or at this records head (nothing pushed). The pin identity (tag, immutable release, verified commit) was not re-queried for this record; `IMPLEMENTATION.md` and `SUBSTANTIATE.md` hold those checks.

## Next

Independent /qor-substantiate on a pre-seal head that descends from this records commit, pinned to main `ca910543`, re-checking the UNPLANNED merge; exact-head CI after the push; owner merge GO.
