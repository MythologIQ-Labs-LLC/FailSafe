# IMPLEMENT report (merge): plan-748 iteration 1 (PR #748), main 12666aee merged

**Session**: `2026-12-22T0026-e7c5e0`. **Plan**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638 (unchanged; no plan change, so no return to /qor-audit). GATE TRIBUNAL PASS L2, now ledger #1162 (branch-local #1154).

**Merge**: `bac6ec53db5dad84dda3e5e9ff27e75ad343ae49` = `git merge --no-ff` of `origin/main` `12666aee1b56a3500bb7e522634a91546420b132` (merge commit of PR #753, #502 unit A) into pre-merge head `17dd9e47` (first parent; the pushed seal head stays an ancestor; no rebase). Merge base `d06c666b10ce622ed25868aa3f9b84aa025233fc`. `git ls-remote origin refs/heads/main` -> `12666aee...` when this record was written.

**Prior records**: `IMPLEMENTATION.md` (IMPLEMENT, now #1163) and `SUBSTANTIATE.md` (SESSION SEAL, now #1164) are ledger-hashed and unchanged. The #1164 seal was made at pre-seal head `4126686e` against main `d06c666b` and does not carry over to this merged tree. Re-chain record: `LEDGER-RECHAIN.md` (script `rechain748.py`).

**Implementer**: the Qor-logic Specialist, an AI subagent under frozen qor-logic 0.176.1 (model family claude). No human reviewed this implementation record.

## Declared deviation (UNPLANNED)

The plan's `non_goals` list "merging or rebasing onto current main". The first main merge (`345ba640`, main `d06c666b`) was declared in `IMPLEMENTATION.md` and accepted by the seal as UNPLANNED. This second main merge (`bac6ec53`, main `12666aee`) is a further deviation from the same non-goal, made on the coordinator's instruction. It is declared here and recorded as UNPLANNED: `main 12666aee merge bac6ec53 (plan non_goal; declared deviation; governance-record conflicts only; no content beyond main and the Dependabot pin lines)`. The re-seal must re-check it.

## Merge and resolution (re-checked)

- `git merge-tree --write-tree --name-only 17dd9e47 12666aee` lists exactly six conflicted paths, all governance records: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/PROCESS_SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`. No `.github/` or `FailSafe/` path conflicted.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` keep the lane's bytes, as in #723 round 4 and the #699 precedent (`issue-699/IMPLEMENTATION-merge.md`): `git diff --quiet 17dd9e47 HEAD -- .agent/staging/AUDIT_REPORT.md .qor/session/current` -> no difference. The session pointer reads `2026-12-22T0026-e7c5e0`. Main's #502 audit report stays in main's history and its evidence directory.
- META_LEDGER, GOVERNANCE_INDEX, SYSTEM_STATE and PROCESS_SHADOW_GENOME were resolved as `LEDGER-RECHAIN.md` describes (main verbatim, then the lane's material; lane ledger #1153-#1156 re-appended as #1161-#1164, header and Previous/Chain Hash only). This record does not repeat that verification beyond the ledger check below.

## Intent lock

`qor-logic reliability intent_lock verify --session 2026-12-22T0026-e7c5e0` -> `VERIFIED: 2026-12-22T0026-e7c5e0`, rc 0. The lock (`.qor/intent-lock/2026-12-22T0026-e7c5e0.json`, not modified) binds plan hash `37394f33...` and audit hash `b03d0dd2d0f312d7e150bf7e8034d010f7dc15343828fbc9f6fd88218d9852ee` at head `bfe342d6`. At HEAD the plan's LF-normalized sha256 is `37394f33...` and `.agent/staging/AUDIT_REPORT.md`'s LF-normalized sha256 is `b03d0dd2...`, equal to the lock and to the audit snapshot; `bfe342d6` is an ancestor of HEAD. The lock was not re-captured.

## Diff identity at the merge

- `git diff origin/main HEAD -- .github | sha256sum` -> `45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06`; `--stat` -> 7 files changed, 10 insertions(+), 10 deletions(-). `git diff 9c70ad92 d1662749 -- .github | sha256sum` gives the same digest, and `git diff d1662749 HEAD -- .github` is empty: the `.github` content is Dependabot's candidate.
- `git diff --name-only origin/main HEAD` outside `.agent`, `.failsafe`, `.qor` and `docs` is exactly the seven workflow files.
- `git rev-parse HEAD:FailSafe` = `git rev-parse origin/main:FailSafe` = `226a9168e035f0c9eea2074bbc364f885c7f7b14`.

## Ledger

`qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)`, rc 0 (pre-boundary residuals #235, #236, #340, #382 reported as DISCLOSED_PRE_ANCHOR, as before). Tail chain before this entry: `b4c4a391c5bc3cb0a8c60b23ac618b83864188bbf237a8149a1b4d19c220118a` (#1164).

## Gate checks

- `qor-logic governance-health --profile skill-entry` -> 8/8 OK, rc 0.
- `gate_chain.check_prior_artifact("implement", session_id=...)` -> found True, valid True, errors [] (`audit-iter1.json`).
- `python -m qor.scripts.verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0026-e7c5e0/audit.json` -> 0 findings, rc 0.

## test:node on the merged tree (not a pass)

Host: Windows 11, Node v24.19.0. Full run log (by the reconciliation agent, read here, not re-run): `748-merge-testnode.log` in the session scratchpad, sha256 `382ed69a5ae5976ce532e3b09e84fc92419c78dadf15875b69fbb231ebbbb807`. Summary lines: 142 `.cjs` suites, 1627 tests, 110 suites, 1613 pass, 2 fail, 0 cancelled, 12 skipped, rc 1. The full run is a FAIL and is not claimed as a pass.

- Both failures are in `FailSafe/extension/src/test/integrations/agent-cli/safeGitTimeout.test.cjs`: "T9 (d) precondition (no timeout): git exits while a background sleep keeps its output open" (`git has exited`: exitCode null, expected 0, after a fixed 1500 ms wait; test took 6538 ms) and "T9 (d): the live check: an exited git is not killed, and the read still settles timed out" (`no kill: git had already exited`: 1 kill, expected 0; test took 9878 ms). Both assume git exits within 1500 ms.
- Re-run of that file alone: `node --test src/test/integrations/agent-cli/safeGitTimeout.test.cjs` in `FailSafe/extension` -> 7 tests, 7 pass, 0 fail, rc 0 (T9 (d) precondition 1957 ms, T9 (d) live check 2133 ms). Log sha256 `1b906b02ce16325f3684d907417d62ea2a91841c875aab0e2201f1b069217321`.
- Reading: a load-timing failure under the full parallel run, unrelated to this lane. `FailSafe/` at HEAD is main's tree, and this lane changes no file under `FailSafe/`. It is disclosed here, not hidden. Whether it also fails on main under the same load was not tested.
- The two suites added by main (`packageTargetBinding.test.cjs`, `validateVsixTargetBinding.test.cjs`) appear in the log and pass (for example B1 and B5).
- Compiled output: `FailSafe/extension/out` and `dist/extension/main.js` were last built at 2026-12-21 20:48 local, before this merge. Between `d06c666b` and `12666aee` main changed no compiled production source under `FailSafe/extension/src`; it changed `.cjs` scripts and tests (run from source) and one TypeScript test, `packageAllTargetsRuntime.test.ts`, which `test:node` does not run. No rebuild was made for this record.

## Not claimed

No push, seal or merge. No new source commit. No exact-head CI at `bac6ec53` or at this records head (nothing pushed). The pin identity (tag, immutable release, verified commit) was not re-queried for this record; `IMPLEMENTATION.md` and `SUBSTANTIATE.md` hold those checks. actionlint was not re-run: the `.github` diff is byte-identical to the candidate already linted.

## Next

Independent /qor-substantiate on a pre-seal head that descends from this records commit, pinned to main `12666aee`, re-checking the UNPLANNED merge; exact-head CI after the push; owner merge GO.
