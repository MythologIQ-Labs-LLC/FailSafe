# IMPLEMENT report (merge): plan-592 Node 22 toolchain parity iteration 1, main 63bbd5cf merged, qualification rerun

**Session**: `2026-12-22T0110-5220fd`. **Plan**: `.failsafe/governance/plans/plan-592-node22-toolchain.md` iteration 1, sha256 e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201 (unchanged; no plan change, so no return to /qor-audit). GATE TRIBUNAL PASS L2, now ledger #1195 (branch-local #1154).

**Merge**: `99a0371090ceebd6fc32541876d1fa65e69489ca` = `git merge --no-ff` of `origin/main` `63bbd5cf6addd0bd3dd7eb98a520fb44707f0e0d` (merge commit of PR #756 on top of `df785c35` PR #748, `ca910543` PR #754 and `12666aee` PR #753) into pre-merge head `d3d7c1ce4af3d262292e06266c2d1e162394587e` (the branch-local seal head; first parent; no rebase). Merge base `d06c666b10ce622ed25868aa3f9b84aa025233fc`. Authority: owner authorization 13, verbatim: "#755 Advance next in merge order. Reconcile against updated main, refresh the governance chain and obtain fresh CI. Return for merge authorization." (relayed by the coordinator), and owner authorization 12 (same ledger reconciliation discipline for #755).

**Prior records**: `IMPLEMENTATION.md` (now #1196), `SUBSTANTIATE.md` (SESSION SEAL, now #1197), `AUDIT-PLAN-iter1.md` (now #1195) and the plan record (now #1194) are ledger-hashed and unchanged. The #1197 seal was made at pre-seal head `bd0d28a8` against main `d06c666b` and does not carry over to this merged tree. Re-chain record: `LEDGER-RECHAIN.md` (script `rechain592.py`, pre-merge ledger tail `branch-local/META_LEDGER.md.appended`).

**Implementer**: the Qor-logic Specialist, an AI subagent under frozen qor-logic 0.176.1 (model family claude). No human reviewed this implementation record.

## Merge and resolution

- `git merge-tree --write-tree --name-only d3d7c1ce 63bbd5cf` listed exactly seven conflicted paths, all governance records: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/FEATURE_INDEX.md`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/PROCESS_SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`. No `FailSafe/`, `.github/` or `.nvmrc` path conflicted. `docs/ARCHITECTURE_PLAN.md` auto-merged (main changed the #463 packaging paragraph, the lane the Toolchain bullet); the result differs from main only in the lane's Toolchain bullet.
- Main did not change `FailSafe/extension/scripts/package-target.cjs` or either `.nvmrc`. Every lane file (`.nvmrc`, `FailSafe/extension/.nvmrc`, `README.md`, `package-target.cjs`, `run-node-tests.cjs`, `nodeToolchainParity.test.cjs`, `nodeVersionPreload.cjs`, `packageTargetNodeGuard.test.cjs`, the two wiki pages) has the same blob at `99a03710` as at `d3d7c1ce`. `git diff --name-only 63bbd5cf 99a03710 -- FailSafe .github .nvmrc` is exactly those eight paths.
- `FailSafe/extension/package-lock.json` (blob `3393021f`) and `package.json` (blob `58dbcd37`) are main's.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` keep the lane's bytes (AUDIT_REPORT LF-equal to `AUDIT-PLAN-iter1.md`, LF sha256 `b61ad823...`; session `2026-12-22T0110-5220fd`).
- META_LEDGER, GOVERNANCE_INDEX, SYSTEM_STATE, PROCESS_SHADOW_GENOME and FEATURE_INDEX were resolved as `LEDGER-RECHAIN.md` describes: lane #1153-#1156 are #1194-#1197 (+41); no Shadow Genome entry moved; FX950 holds main's #502 unit A text with the lane's guard test and #592 sentence appended (audit note F13).

## Intent lock and gate checks

| Check | Command | Result |
|---|---|---|
| Intent lock | `qor-logic reliability intent_lock verify --session 2026-12-22T0110-5220fd` | `VERIFIED: 2026-12-22T0110-5220fd` (not modified, not re-captured) |
| Governance health | `qor-logic governance-health --profile skill-entry` | 8 of 8 OK |
| Prior gate | `gate_chain.check_prior_artifact("implement", session_id=...)` | found True, valid True, errors [] (`audit-iter1.json`) |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0110-5220fd/audit.json` | 0 findings, rc 0 |
| Ledger | `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)` (DISCLOSED_PRE_ANCHOR BREAK #340 and #382 as before); tail before this entry #1197, chain `6752bd133ab8f83f1d86a7686c72cbec0ac26330a8ad4e9d5bad42200eef8f01` |

## Qualification rerun on the merged tree `99a03710`

Host: Windows 11 Pro 10.0.26300. Qualification toolchain: Node v22.24.0 and npm 10.9.9 from the verified win-x64 zip (zip sha256 `4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366` re-checked this run; extracted `node.exe` byte-equal to the zip member), used only through a per-process `PATH` prefix. Negative-case toolchain: Node v20.18.1 (zip sha256 `56e5aacdeee7168871721b75819ccacf2367de8761b78eaceacdecd41e04ca03`, `node.exe` byte-equal to the zip member). Comparison toolchain: the host's Node v24.19.0 / npm 11.17.0. Commands from `FailSafe/extension`. Logs are in the session scratchpad (`<TEMP>`, not committed).

| Step | Command | Result |
|---|---|---|
| Clean install | `npm ci` (Node 22.24.0) | rc 0; `package-lock.json` unchanged (sha256 `2693ca7a9529cafde83396bbd5c9daca404ddac43f89a29e8a5c329e9ad5704f`, `git status` clean) |
| Compile | `npm run compile` | rc 0 |
| Lint | `npm run lint` | rc 0; 0 errors, 148 warnings (unchanged) |
| #592 tests | `node --test src/test/scripts/nodeToolchainParity.test.cjs src/test/scripts/packageTargetNodeGuard.test.cjs` | 7 tests, 7 pass, 0 fail. The parity test now also reads main's #748 setup-node pins: every workflow `node-version` is still `22` |
| Node 20 negative | `<TEMP>/node-dl/n20/node-v20.18.1-win-x64/node.exe FailSafe/extension/scripts/package-target.cjs --host --out <TEMP>\592-merge\n20-out\n20.vsix` (repository root) | `[FAIL] unsupported-packaging-node: 20.18.1; use Node 22 (see .nvmrc) and run npm ci.`, exit 1; output directory empty; no `FailSafe/extension/runtime` directory |
| Node 22 host package | `node scripts/package-target.cjs --host --out <TEMP>\592-merge\n22-out\n22-host.vsix` | exit 0 (195 files, 7.49 MB, sha256 `4c4f1124184e36f89ec3e955d7e8e8c29eea8f9eda644f434bfa8e39d48e0d80`) |
| Validate (main's #502 unit A validator) | `node scripts/validate-vsix.cjs <vsix>` and `... <vsix> --expected-target win32-x64` | both exit 0: source metadata v6.0.13, native SQLite binary matches win32-x64, hygiene, VSIX validated |
| Node suites, Node 22.24.0 | `npm run test:node` | rc 1; **tests 1494, pass 1479, fail 3, skipped 12** (396572 ms; log sha256 `5531a06dc1e7b27a99675ec06aba6ddcc399883c28f7cec0f24ecc21efc016f5`). Failures: `containmentMatrix.read.test.cjs` and `containmentMatrix.write.test.cjs` (process exit 3221226505 = 0xC0000409 under Node 22.24.0; the pre-existing crash the #1197 seal recorded at head and baseline, N1; files unchanged by this lane) and `trustedExecutable.adversarial.test.cjs` T7 `resolvePrNumber(ws) never runs the planted gh` (`TRUSTED_EXECUTABLE_UNAVAILABLE`, known flake) |
| T7 isolation, Node 22.24.0 | `node --test src/test/shared/exec/trustedExecutable.adversarial.test.cjs` | 9 tests, 9 pass |
| containmentMatrix isolation | `node --test src/test/qorlogic/containmentMatrix.read.test.cjs` (Node 22.24.0); read and write together (Node 24.19.0) | Node 22.24.0: fail, exit 3221226505 again (deterministic, not a flake). Node 24.19.0: 142 tests, 142 pass |
| Node suites, Node 24.19.0 | `npm run test:node` | rc 0; **tests 1634, pass 1622, fail 0, skipped 12** (419429 ms; log sha256 `0d53622f6837bb120d78e5cdb600cbb1d3cf35a01e8ff76e4de91cc0c35fa627`). The Node 22 count is lower because each crashed containmentMatrix file counts as one test |
| Extension host | `npm test` (one attempt, Node 22.24.0, started 2026-12-22T17:26:42Z from Git Bash) | **Ran this time** (the VS Code update mutex was not held). Default configuration: **6328 passing, 29 pending, 4 failing** (16 min; census executed 600/600); architecture-index configuration: 21 passing, exit 0. Both #502 Shadow Genome activation tests passed. Overall rc 1. Failures below |

### Extension-host failures and isolation reruns

1. `voice vendor source pins #707` / `tar extracts approved member bytes without writing arbitrary paths`: `tar (child): Cannot connect to C: resolve failed`. 2. `package-voice-pack.cjs exact asset inventory #707` / `positive producer creates archive ...`: `tar: C\:\\Users\\<user>\\...: Cannot open`. Both are this host's shell environment: `npm test` was started from Git Bash, whose `/usr/bin/tar` (GNU tar) shadows `C:\Windows\System32\tar.exe` and reads `C:` as a remote host. Rerun from PowerShell (tar resolves to `C:\WINDOWS\system32\tar.exe`), Node 22.24.0: `npx mocha --ui tdd --timeout 30000 --require src/test/testHomeGuard.cjs out/test/scripts/packageVoicePack.test.js out/test/scripts/vendorVoiceSource.test.js` -> 12 passing, 4 pending (the symlink cases, skipped as in the full run), 0 failing.
3. `#532 governed commit link (B286)` / `a commit outside HEAD's 50 most recent and an already-linked commit are refused before any dialog`: `Timeout of 15000ms exceeded`. Rerun in the extension host, PowerShell, Node 22.24.0: `npx vscode-test --grep "governed commit link|T19 no predictable copy target"` -> passed (12573 ms, close to the 15 s limit; the host reported itself unresponsive and then responsive during the run). Load timing, not attributed to this lane (no lane file is on that path).
4. `RiskStore (#517 FX972)` / `T19 no predictable copy target` / `(b) planted symlinks (dangling and live) are never followed`: fails in the full run and again in the isolation run above (`RiskStore.test.js:345`, `true !== false`). This is the known T19 (b) failure that also fails on main with Developer Mode on (open #528 item); not disabled, not attributed to this lane.

No `FailSafe/`, `.github/` or `package*.json` file was changed to make any test pass; `git status` was clean after every run.

## Not claimed

No push, seal or merge to main; no exact-head CI (nothing pushed). `npm test` ran once but did not pass (4 failures: two environment, one timing, one known #528 item), so A1 is not met locally: it needs the hosted Full Test Suite on the exact pushed head. A2 is unchanged: LD9 eight-target packaging under Node 22 and installed-host SQLite persistence (with #502, which coordinates installed-host persistence) are not claimed; #592 stays open. Owner decision recorded, not applied: when #750 lands, align the packaging minimum with Node 22.12.0 while keeping major-only `22` in both `.nvmrc` files; #750 has not landed, so the guard still refuses only majors below 22. Targets other than win32-x64, Playwright (`test:ui`) and the full `test:all` chain: not rerun for this record.
