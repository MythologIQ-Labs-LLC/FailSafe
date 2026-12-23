# IMPLEMENT report (second merge): plan-528-b224-stale-lock-recovery iteration 4, main 8397e792 merged, qualification rerun

**Session**: `2026-12-22T0233-5953d6`. **Plan**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` iteration 4, sha256 c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d (unchanged; no plan change, so no return to /qor-audit). GATE TRIBUNAL PASS L2, now ledger #1222 (#1207 after the first merge, branch-local #1160).

**Merge**: `0d22051ea9218df3577803e01ad2b7d103f40118` = `git merge --no-ff` of `origin/main` `8397e7926637f6800d1024e035fb5bf9597921b7` (merge commit of PR #760, MCP client ignores server output schemas, on top of `44dde47e` PR #759, commit hook runs the repository's own checks) into pre-merge head `17359ac2d108a0307a753f8b5cf517ec19220763` (the SESSION SEAL of the first merged tree; first parent; never pushed; no rebase or amend, every earlier lane commit is unchanged). Merge base `a5cbf1a9fb0c62af72258e4a431efc675ed02742`. Authority: owner authorization 12 and `REDACTION.md` section 7, relayed by the coordinator.

**Prior records**: `IMPLEMENTATION.md` (now #1223), `IMPLEMENTATION-merge-a5cbf1a9.md` (now #1224), `SUBSTANTIATE-merge-a5cbf1a9.md` (the SESSION SEAL, now #1225), the four `AUDIT-PLAN-iter*.md` reports (now #1216, #1218, #1220, #1222) and the plan records (now #1215, #1217, #1219, #1221) are ledger-hashed and unchanged. The seal #1225 sealed the tree merged with `a5cbf1a9` (pre-seal head `de98b6b3`); it does not carry over to this tree. Re-chain record: `LEDGER-RECHAIN-merge-8397e792.md` (script `rechain528-merge-8397e792.py`, pre-merge tails `branch-local-merge-8397e792/META_LEDGER.md.appended` and `branch-local-merge-8397e792/SHADOW_GENOME.md.appended`). The first pass's `LEDGER-RECHAIN.md`, `rechain528.py` and `branch-local/` are unchanged.

**Implementer**: the Qor-logic Specialist, an AI subagent under frozen qor-logic 0.176.1 (model family claude). No human reviewed this implementation record.

## Merge and resolution

- `git merge-tree --write-tree --name-only 17359ac2 8397e792` listed exactly seven conflicted paths: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`. No `FailSafe/` source or test path, no `.github/` path and no `package*.json` conflicted. `docs/FEATURE_INDEX.md` auto-merged; every line either side added is present and no line either side removed remains.
- Main did not change any lane source or test file, any `package*.json` or `.nvmrc`. Each of the ten lane files under `FailSafe/extension/src` has the same blob at `0d22051e` as at `17359ac2`. `git diff --name-only 8397e792 0d22051e -- FailSafe .github` is exactly those ten paths plus `FailSafe/extension/CHANGELOG.md` (the union below). Over all 4860 index paths, every other path equals `17359ac2` (124 lane-changed) or `8397e792` (100 main-changed), apart from the both-changed paths, `docs/SYSTEM_STATE.md` (merge note) and the three new re-chain records.
- CHANGELOG.md and FailSafe/extension/CHANGELOG.md: one `[Unreleased]` `### Fixed` heading with main's #505, #759 (two) and #760 bullets and then this lane's #528 bullet, all verbatim.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` keep the lane's bytes (AUDIT_REPORT LF sha256 `baa047a4...`, equal to `AUDIT-PLAN-iter4.md`; session `2026-12-22T0233-5953d6`), as precedent.
- META_LEDGER, SHADOW_GENOME, GOVERNANCE_INDEX and SYSTEM_STATE were resolved as `LEDGER-RECHAIN-merge-8397e792.md` describes. Shift: main's tail 1214 minus the merge base's 1199 = +15, so lane #1200-#1210 are #1215-#1225; Shadow Genome 428 minus 425 = +3, so #426-#428 are #429-#431. Main's entries, including its unsealed tail #1214, are not modified. Main did not change SYSTEM_STATE; its header is unchanged, so the Current Release marker stays at character 11882 (inside the 12000-character window of `check-governance-currency.cjs`).

## Intent lock and gate checks

| Check | Command | Result |
|---|---|---|
| Intent lock | `qor-logic reliability intent_lock verify --session 2026-12-22T0233-5953d6` | `VERIFIED: 2026-12-22T0233-5953d6` at `0d22051e` (not modified, not re-captured) |
| Governance health | `qor-logic governance-health --profile skill-entry` | 8 of 8 OK |
| Prior gate | `gate_chain.check_prior_artifact("implement", session_id=...)` | found True, valid True, errors [] (`audit-iter4.json`) |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0233-5953d6/audit.json` | 0 findings, rc 0 |
| Ledger | `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)` (DISCLOSED_PRE_ANCHOR BREAK #340 and #382 as before); tail before this entry #1225, chain `65e76941911eec9a6bef45ef174b0f51e9256f95d71503aef04f174813ac6834` |

## Qualification rerun on the merged tree `0d22051e`

Host: Windows 11 Pro 10.0.26300, NTFS, Node v24.19.0, npm 11.17.0. Commands from `FailSafe/extension` unless noted. `npm ci` was not repeated: main changed no `package*.json`, so `package-lock.json` is the blob the first pass installed from. Logs, redacted with `<HOME>`, `<TEMP>`, `<WT>` and `<USER>` before hashing, are in `impl-merge-8397e792/`.

| Step | Command | Result |
|---|---|---|
| Build | `npm run compile`, `npm run build:package` (on the staged merge tree, the same tree as `0d22051e`) | both rc 0; `git status` clean afterwards |
| Lint | `npm run lint` | 0 errors, 148 warnings (unchanged) |
| Plan mocha command | `npx mocha --ui tdd --exit --timeout 90000 out/test/shared/risk-store/RiskStore.staleRecovery.test.js out/test/shared/fileLock/lockOwnership.test.js out/test/shared/fileLock/lockRelease.test.js out/test/shared/fileLock/staleLockReap.test.js` | **30 passing, 0 failing**, rc 0 (`green-new-tests.txt`, sha256 `2c948f45ccfcd8f8664ac07870a5159f960540ac69ffe65b5f8c2f0b9aab15d4`) |
| Regression set | `npx mocha --ui tdd --exit --timeout 90000` over `RiskStore.test.js`, `RiskStore.multiprocess.test.js`, `lockQueue.test.js`, `SecurityReplayGuard.multiprocess.test.js`, `openhands-import.test.js`, `RiskManager.test.js` | **131 passing, 1 pending, 1 failing**, rc 1 (`green-regression.txt`, sha256 `5e2a3669620cf334953364b7e2aa13b306c5bf60df89e058e1a7cc9b66633d18`). The failure is RiskStore T19 (b) `planted symlinks (dangling and live) are never followed` (`true !== false`), the same row and count as both earlier records |
| P10 model | `node iter4-probes/model.cjs` (from the evidence directory) | rc 0; output byte-identical to the first pass (`model-p10-rerun.json`, sha256 `12e1ae9ffe7d61cdc21c1c27964901384481b7aeee28edd12692dd2137ce585c`) |
| Node suites | `npm run test:node` (before the merge commit, on the staged merge tree, after `build:package`) | rc 0; **tests 1634, pass 1622, fail 0, skipped 12** (165589 ms; `test-node.txt`, sha256 `d577110802e60746656039f10bc307d23befbcc9c115eaf44177f65152499590`). No load-flaky failure in this run |
| Extension host | `npm test` (one attempt, from PowerShell so `tar` is `C:\WINDOWS\system32\tar.exe`, started 2026-12-23T00:43:46Z) | **Ran** (the instance logged `Error mutex already exists` from its own installer check and continued; the updater mutex was not touched). Default configuration: **6426 passing, 31 pending, 1 failing** (20 min; census executed 609/609, missing 0); architecture-index configuration: 21 passing, census 6/6, exit 0. Overall rc 1 (`npm-test.txt`, ANSI codes stripped, sha256 `2f9bd3c936f12aea5376ac8c2d2b61421636699baf8a2b4bc28257b143a53037`). The one failure is RiskStore T19 (b) (`RiskStore.test.js:345`, `true !== false`) |

RiskStore T19 (b) is the known open #528 acceptance item: it fails with and without this lane's change (`impl/t19b-baseline.txt`) and fails on main. It is not disabled, skipped or hidden. No #707 tar, #532 or deliveryReview failure occurred in this `npm test` run, so no isolation rerun was needed. The higher passing count than the first pass (6426 against 6362) comes from main's #759 and #760 tests.

No `FailSafe/`, `.github/` or `package*.json` file was changed to make any test pass; `git status` was clean after every run. Mutation runs, the free-running qualification harness, `test:ui` and VSIX packaging were not repeated: the lane's source and test files are byte-identical to `002957a3`, and main changed no file in `src/shared/fileLock` or `src/test/shared/risk-store`.

## Not claimed

No push, seal or merge to main; no exact-head CI (nothing pushed). `npm test` ran once and did not pass, because of T19 (b) only. Nothing is claimed for Linux (Q1): the hosted Linux job and the owner Linux re-run are still open. Next: an independent /qor-substantiate on a pre-seal head descending from this merge, pinned to main `8397e792`, then the outgoing-history privacy scan over `origin/main..HEAD` before any push.
