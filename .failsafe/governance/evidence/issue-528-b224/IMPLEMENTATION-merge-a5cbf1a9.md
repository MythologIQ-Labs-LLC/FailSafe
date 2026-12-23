# IMPLEMENT report (merge): plan-528-b224-stale-lock-recovery iteration 4, main a5cbf1a9 merged, qualification rerun

**Session**: `2026-12-22T0233-5953d6`. **Plan**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` iteration 4, sha256 c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d (unchanged; no plan change, so no return to /qor-audit). GATE TRIBUNAL PASS L2, now ledger #1207 (branch-local #1160).

**Merge**: `537c921a7360146a785f943622c7510219d0486f` = `git merge --no-ff` of `origin/main` `a5cbf1a9fb0c62af72258e4a431efc675ed02742` (merge commit of PR #755, #592, on top of `ad117c35` PR #757, `63bbd5cf` PR #756, `df785c35` PR #748, `ca910543` PR #754 and `12666aee` PR #753) into pre-merge head `11f432cf668941c5c7b41bef9bf78431425b3c0f` (first parent; never pushed; no rebase, the lane's 12 commits are unchanged). Merge base `d06c666b10ce622ed25868aa3f9b84aa025233fc`. Authority: owner authorization 12 (same ledger reconciliation discipline for #528, serialized after #755) and `REDACTION.md` section 7, relayed by the coordinator.

**Prior records**: `IMPLEMENTATION.md` (now #1208), the four `AUDIT-PLAN-iter*.md` reports (now #1201, #1203, #1205, #1207) and the plan records (now #1200, #1202, #1204, #1206) are ledger-hashed and unchanged. The lane was never sealed. Re-chain record: `LEDGER-RECHAIN.md` (script `rechain528.py`, pre-merge tails `branch-local/META_LEDGER.md.appended` and `branch-local/SHADOW_GENOME.md.appended`).

**Implementer**: the Qor-logic Specialist, an AI subagent under frozen qor-logic 0.176.1 (model family claude). No human reviewed this implementation record.

## Merge and resolution

- `git merge-tree --write-tree --name-only 11f432cf a5cbf1a9` listed exactly eight conflicted paths: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`. No `FailSafe/` source or test path, no `.github/` path and no `package*.json` conflicted. `docs/FEATURE_INDEX.md` auto-merged; every line either side added is present and no line either side removed remains.
- Main did not change any lane source or test file. Each of the ten lane files under `FailSafe/extension/src` has the same blob at `537c921a` as at `11f432cf`. `git diff --name-only a5cbf1a9 537c921a -- FailSafe .github` is exactly those ten paths plus `FailSafe/extension/CHANGELOG.md` (the union below). Every other path equals `11f432cf` (lane-only) or `a5cbf1a9` (main-only), checked over all 4747 tracked paths.
- `FailSafe/extension/package-lock.json` is main's (blob `3393021f`, unchanged by `npm ci`, sha256 `2693ca7a9529cafde83396bbd5c9daca404ddac43f89a29e8a5c329e9ad5704f`).
- CHANGELOG.md and FailSafe/extension/CHANGELOG.md: one `[Unreleased]` `### Fixed` heading with main's #505 bullet and then this lane's #528 bullet, both verbatim.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` keep the lane's bytes (AUDIT_REPORT LF sha256 `baa047a4...`, equal to `AUDIT-PLAN-iter4.md`; session `2026-12-22T0233-5953d6`), as precedent.
- META_LEDGER, SHADOW_GENOME, GOVERNANCE_INDEX and SYSTEM_STATE were resolved as `LEDGER-RECHAIN.md` describes: lane #1153-#1161 are #1200-#1208 (+47); Shadow Genome #421-#423 are #426-#428 (+5). SYSTEM_STATE keeps main's Last Updated line, so the Current Release marker stays at character 11882 (inside the 12000-character window of `check-governance-currency.cjs`).

## Intent lock and gate checks

| Check | Command | Result |
|---|---|---|
| Intent lock | `qor-logic reliability intent_lock verify --session 2026-12-22T0233-5953d6` | `VERIFIED: 2026-12-22T0233-5953d6` at `537c921a` (not modified, not re-captured) |
| Governance health | `qor-logic governance-health --profile skill-entry` | 8 of 8 OK |
| Prior gate | `gate_chain.check_prior_artifact("implement", session_id=...)` | found True, valid True, errors [] (`audit-iter4.json`) |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0233-5953d6/audit.json` | 0 findings, rc 0 |
| Ledger | `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)` (DISCLOSED_PRE_ANCHOR BREAK #340 and #382 as before); tail before this entry #1208, chain `b11e1277681ac10549bc02dd552b5c7b0c3148b825a885475578253379948d57` |

## Qualification rerun on the merged tree `537c921a`

Host: Windows 11 Pro 10.0.26300, NTFS, Node v24.19.0, npm 11.17.0. Commands from `FailSafe/extension` unless noted. Logs, redacted with `<HOME>`, `<TEMP>`, `<WT>` and `<USER>` before hashing, are in `impl-merge-a5cbf1a9/`.

| Step | Command | Result |
|---|---|---|
| Clean install and build | `npm ci`, `npm run compile`, `npm run build:package` | all rc 0; `package-lock.json` unchanged, `git status` clean |
| Lint | `npm run lint` | 0 errors, 148 warnings (unchanged) |
| Plan mocha command | `npx mocha --ui tdd --exit --timeout 90000 out/test/shared/risk-store/RiskStore.staleRecovery.test.js out/test/shared/fileLock/lockOwnership.test.js out/test/shared/fileLock/lockRelease.test.js out/test/shared/fileLock/staleLockReap.test.js` | **30 passing, 0 failing**, rc 0 (`green-new-tests.txt`, sha256 `6f23bfc46ac1f72f38c0870193a80c6b1fdbb05c9b5b8867fb0ccb8a3be3235c`). Phase 1 cells `empty-fresh`, `empty-held`, `marked` pass; U1-U16 pass |
| Regression set | `npx mocha --ui tdd --exit --timeout 90000` over `RiskStore.test.js`, `RiskStore.multiprocess.test.js`, `lockQueue.test.js`, `SecurityReplayGuard.multiprocess.test.js`, `openhands-import.test.js`, `RiskManager.test.js` | **131 passing, 1 pending, 1 failing**, rc 1 (`green-regression.txt`, sha256 `28fe90d19c6099d57395c254ec2d6649dbea0a3f3684701d3d00fa0d81681610`). The failure is RiskStore T19 (b) `planted symlinks (dangling and live) are never followed` (`true !== false`), the same row and count as the pre-merge record |
| P10 model | `node iter4-probes/model.cjs` (from the evidence directory) | rc 0 (`model-p10-rerun.json`, sha256 `12e1ae9ffe7d61cdc21c1c27964901384481b7aeee28edd12692dd2137ce585c`) |
| Node suites | `npm run test:node` (run before the merge commit, on the staged merge tree, after `build:package`) | rc 0; **tests 1634, pass 1622, fail 0, skipped 12** (158880 ms; `test-node.txt`, sha256 `8afb534ea567bf0f347b1431aa1c4924fcaa7041b27af507cf5a2acb38ba05c6`). No T7, g4TokenTime, safeGitTimeout or containmentMatrix failure in this run |
| Extension host | `npm test` (one attempt, from PowerShell so `tar` is `C:\WINDOWS\system32\tar.exe`, started 2026-12-22T23:43:05Z) | **Ran** (the VS Code update mutex did not block it; the instance logged `Error mutex already exists` from its own installer check and continued). Default configuration: **6362 passing, 29 pending, 1 failing** (15 min; census executed 604/604, missing 0); architecture-index configuration: 21 passing, census 6/6, exit 0. Overall rc 1 (`npm-test.txt`, sha256 `17e890bc49380739dfc0c0968841f2c87703a99506b3abdfb8241753742e355d`). The one failure is RiskStore T19 (b) (`RiskStore.test.js:345`, `true !== false`) |

RiskStore T19 (b) is the known open #528 acceptance item: it fails with and without this lane's change (`impl/t19b-baseline.txt`, at `6e5cdae9` with product source equal to `d06c666b`) and fails on main. It is not disabled, skipped or hidden. No #532 or deliveryReview timeout occurred in this `npm test` run, so no isolation rerun was needed.

No `FailSafe/`, `.github/` or `package*.json` file was changed to make any test pass; `git status` was clean after every run. Mutation runs, the free-running qualification harness, `test:ui` and VSIX packaging were not repeated: the lane's source and test files are byte-identical to `002957a3`, and main changed no file in `src/shared/fileLock` or `src/test/shared/risk-store`.

## Not claimed

No push, seal or merge to main; no exact-head CI (nothing pushed). `npm test` ran once and did not pass, because of T19 (b) only. Nothing is claimed for Linux (Q1): the hosted Linux job and the owner Linux re-run are still open. The independent SESSION SEAL, BACKLOG B224 check-off and the #528 comment are seal-time records. Next: independent /qor-substantiate on a pre-seal head descending from this merge, pinned to main `a5cbf1a9`, then the outgoing-history privacy scan over `origin/main..HEAD` before any push.
