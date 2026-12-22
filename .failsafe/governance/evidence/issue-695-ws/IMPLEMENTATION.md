# IMPLEMENTATION - ws 8.23.4 lockfile update (#695)

**Plan**: `.failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md` (iteration 3, sha256 fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2)
**Audit**: `.failsafe/governance/evidence/issue-695-ws/AUDIT-PLAN-iter3.md` (copy at `.agent/staging/AUDIT_REPORT.md`, content hash dbab8ee4b38e8b41e85715f4ae9ad36906fb6e1b853814ff27699696bd57f291), GATE TRIBUNAL PASS L2, ledger #1162, chain d8bf6609f3a28b9193e0b3b950203867f2017da89cc3e8e4cadccdecef953eb1
**Session**: `2026-12-22T0245-195c06`
**Branch**: `fix/minimatch-11.0.8-lockfile`; implement pass started at HEAD `76e7d708df33989deb72ffe8085b248fa075679b`. The branch name still says 11.0.8; the head locks minimatch 11.0.10 and, after Phase 1, ws 8.23.4.
**Implementer**: AI Specialist (claude). No human reviewed this record.
**Toolchain (qualification host)**: Windows 11 Pro 10.0.26300; `node --version` v24.19.0; `npm --version` 11.17.0 (system Node). CI runs Node 22; Node 22 behaviour is not claimed here.

## Gate entry

| Check | Command | Result |
|---|---|---|
| Governance health | `qor-logic governance-health --profile skill-entry` (qor-logic 0.176.1) | rc 0, 8 of 8 OK |
| Prior gate | `gate_chain.check_prior_artifact("implement", session_id=...)` | found, valid, 0 errors |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0245-195c06/audit.json` | 0 findings, rc 0 |
| Intent lock | `qor-logic reliability intent_lock capture --session 2026-12-22T0245-195c06 --plan .failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md --audit .agent/staging/AUDIT_REPORT.md` | `LOCKED: 2026-12-22T0245-195c06`, rc 0; plan hash fcbf2d84..., audit hash dbab8ee4..., head 76e7d708, captured 2026-12-22T03:30:11Z |
| Fragility (WARN-only) | `qor-logic scripts workspace_fragility_check --repo-root .` | fragility high, action `branch_only`; this pass stays inside the plan's one lock entry |

Deviation: `governance_helpers.current_phase_plan_path()` raises `InterdictionError: Not on a phase branch: 'fix/minimatch-11.0.8-lockfile'`, so the plan path was passed explicitly. It is the target recorded in `audit.json`.

## Pre-change observations (red, on HEAD 76e7d708, before the lock edit)

Recorded at 2026-12-22T03:30:52Z, before any change to `FailSafe/extension/package-lock.json`.

| Observation | Command (from `FailSafe/extension`) | Result |
|---|---|---|
| Locked ws | `grep -n -A4 '"node_modules/ws": {' package-lock.json` | line 9116, `"version": "8.21.0"`, integrity `sha512-Vsp28b7D...CH+g==` |
| Lock and manifest blobs | `git hash-object package-lock.json package.json` | lock `c3deba54a289d5b15d82b3377fa31cc1a78d3db3`; `package.json` `58dbcd373e02a414c2bd15554ef13f10a0d736a9` |
| Production audit | `npm audit --omit=dev --json` | **rc 1 (fails)**: 1 high, the `ws` record, range `8.0.0 - 8.22.2`, via GHSA-37g9-w4hg-h9qr. Report sha256 855e36f62015a09a0e59a17bce3827d33826a6ed362df9762c8a43ef2194c5b1 |
| Full audit | `npm audit --json` | rc 1; 22 records (8 high, 14 moderate) including `ws`. Report sha256 399718791dcc3db05852daf9b21f346580c06c23b09c7110182a6298221c4677 |
| Head bundle | scratch `git archive 76e7d708 FailSafe/extension`, `npm ci --ignore-scripts`, `node scripts/bundle.cjs` | `dist/extension/main.js` 6005388 bytes, sha256 2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8; `grep -c maxPendingAutoPongs` -> **0** (the 8.23.x ws code is absent) |

## Phase 1: lock ws 8.23.4

### Step 1: advisory recheck (Q2 stop condition), 2026-12-22T03:30Z

- Global database, `gh api "advisories?ecosystem=npm&affects=ws"`: 8 advisories. The 8.x ranges all end below 8.23.4: GHSA-37g9-w4hg-h9qr (< 8.23.0), GHSA-96hv-2xvq-fx4p (< 8.21.0), GHSA-58qx-3vcg-4xpx (< 8.20.1), GHSA-3h5v-q93c-6h6q (< 8.17.1); GHSA-6fc8, GHSA-5v72, GHSA-6663 and GHSA-2mhh have no 8.x range.
- `websockets/ws` repository advisories, `gh api repos/websockets/ws/security-advisories`: 9, all `published`. Highest 8.x bounds: GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (< 8.23.4, patched 8.23.4, published 2026-12-18); GHSA-w7p6-25gg-jppr and GHSA-rx28-c24h-x234 (< 8.23.2); GHSA-37g9 (< 8.23.0); GHSA-96hv (< 8.21.0); GHSA-58qx (< 8.20.1); GHSA-3h5v (< 8.17.1); GHSA-6fc8 (7.x and below).
- Dependabot, open alerts for `ws`: one, #197 (GHSA-37g9-w4hg-h9qr, `>= 8.0.0, < 8.23.0`, `FailSafe/extension/package-lock.json`).
- Result: **no advisory range includes 8.23.4**. The Q2 stop condition did not fire.

### Step 2: registry integrity

- `npm view ws@8.23.4 dist.integrity` -> `sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==`, equal to the plan's value. `dist-tags.latest` 8.23.4; published 2026-12-18T17:26:21.695Z; no later 8.x release.

### Step 3: origin/main (deviation, disclosed)

- `git fetch origin`: origin/main is `12666aee1b56a3500bb7e522634a91546420b132` (merge of #753, the #502 package-target binding), not the plan baseline `d06c666b`. Merge base of HEAD and origin/main is still `d06c666b`.
- origin/main's lock blob is `1a4727fc`, the same as d06c666b's, so the moved main carries no lock change and the Q4 lock re-merge case does not arise. Its `FailSafe/` changes are seven `scripts/` and `src/test/scripts/` files of #502 (package-target binding); none touches ws, the lock or `package.json`.
- `git merge-tree --write-tree HEAD origin/main` reports content conflicts in `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md`, `docs/SHADOW_GENOME.md`, `docs/PROCESS_SHADOW_GENOME.md`, `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`: both sides carry branch-local ledger entries numbered from #1155. Resolving them re-chains the ledger, which the plan's D3 assigns to merge time ("branch-local numbering, re-chained at merge"), and it would move this implement entry off the audited chain (#1163 must follow #1162, chain d8bf6609...).
- Decision: **not merged in this pass**. The literal Step 3 text ("if origin/main moved, merge it first") was not executed; the reasons are above. The lock edit and its blob (3393021f, computed against the d06c666b lock, which is byte-identical to origin/main's) are unaffected. The merge of main, with the ledger re-chain and a rerun of Phase 1 checks 3 to 5 and Phase 2 per Q4, remains open for the Judge or the merge step.

The pre-change observations and Steps 1 to 3 above were committed as `94ce4887` before the lock edit.

### Step 4: lock edit

- From `FailSafe/extension`: `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/setws-8.23.4.cjs package-lock.json package-lock.json`.
- Lock blob `3393021f7b57b18570419eb6acf38df91f9ef3ea` (as planned). Work-tree sha256 (CRLF, core.autocrlf) `2693ca7a9529cafde83396bbd5c9daca404ddac43f89a29e8a5c329e9ad5704f`.
- `npm install --package-lock-only --ignore-scripts`: "up to date, audited 675 packages", rc 0, run twice; lock sha256 2693ca7a... and blob 3393021f before and after both runs.

### Step 5: lock diff

- `lockdiff.cjs <head lock> package-lock.json` (head = 76e7d708): removed 0, added 0, changed 1 (`node_modules/ws 8.21.0 -> 8.23.4 version,resolved,integrity`), top-level diffs `[]`.
- `lockdiff.cjs <main d06c666b lock> package-lock.json`: removed 0, added 0, changed 2 (`node_modules/minimatch 11.0.5 -> 11.0.10`, `node_modules/ws 8.21.0 -> 8.23.4`, both version, resolved, integrity), top-level diffs `[]`.
- `git diff` of the lock: 3 lines changed (version, resolved, integrity of `node_modules/ws`). `package.json` blob `58dbcd373e02a414c2bd15554ef13f10a0d736a9`, unchanged; no `overrides` change.

### Step 6: commit

- `240c9e43` `build(deps): lock ws 8.23.4 for the Console WebSocket server (lockfile only)`; `git show --stat`: `FailSafe/extension/package-lock.json | 6 +++---` only. Commit hooks ran (no `--no-verify`).

## Phase 2: qualification on 240c9e43

All commands from `FailSafe/extension`, Node v24.19.0, npm 11.17.0.

| Step | Command | Result |
|---|---|---|
| 1 Clean install | `npm ci` | rc 0. npm 11.17.0 printed `allow-scripts` warnings for @vscode/vsce-sign, better-sqlite3, esbuild and keytar; better-sqlite3 opens `:memory:` (ABI 137). Lock blob 3393021f and sha256 2693ca7a unchanged after `npm ci`. |
| 1 Copy census | `npm ls ws --all` | rc 0; root `ws@8.23.4`; `jsdom@27.0.1` -> `ws@8.23.4 deduped`. `node_modules/ws/package.json` version 8.23.4 |
| 2 Compile | `npm run compile` | rc 0 |
| 2 Lint | `npm run lint` | rc 0; 0 errors, 148 warnings (the minimatch 11.0.10 record also reports 148 warnings) |
| 2 Dependency floors | `node --test src/test/scripts/dependencyFloor.test.cjs` | rc 0; tests 7, pass 7, fail 0 |
| 2 Node suites | `npm run test:node` | rc 0; tests 1610, suites 110, pass 1598, fail 0, cancelled 0, skipped 12, duration 142788 ms. No failure, so no comparison run on eec938ef was needed. |
| 3 Console/WebSocket mocha (gating) | `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs` with the ten `out/test/...` files of the plan, verbatim | rc 0; **85 passing, 0 failing, 0 pending** (2 s). Includes `a trusted Host followed by another Host gets 403 before the connection callback` and the `WebSocketManager (FX458)` suite. The line `WebSocket attempts failing, failing over to SSE...` is console output of the passing `FX171 scheduleReconnect` test, not a failure. |
| 3 Process census | `tasklist` node/chrome PIDs before and after | identical (39 entries before and after); no process left by the run |
| 3 Extension host | `npm test` (one attempt, 2026-12-22T03:37:02Z) | rc 1, **not run**. pretest `build:package` completed, then VS Code 1.122.1 refused to launch twice: `checkInnoSetupMutex: vscode-updating still held after 31057ms, giving up` / `Error: Code is currently being updated. Please wait for the update to complete before launching.` A VS Code installer (`CodeSetup-stable-5333c1dd...`, PIDs 42456 and 40816) held the update mutex. It was not touched. No extension-host result is claimed. No node or Code process from the attempt remained. |
| 4 Console/WebSocket Playwright (gating) | `npx playwright test src/test/ui/websocket-origin.spec.ts src/test/ui/ws-broadcasts.spec.ts --workers=1 --reporter=list` | rc 0; **19 passed** (19.0 s): `websocket-origin.spec.ts` 3, `ws-broadcasts.spec.ts` 16. Browser: the per-user Playwright cache already held `chromium_headless_shell-1208`; nothing installed, no setting changed. Process census before and after identical; no node or browser process left. |
| 5 Production audit | `npm audit --omit=dev --json` | **rc 0, 0 records** (`total: 0`). Report sha256 1bab3aa693035d8e99e9322305575f63ebb15ce9b7784e696ce92dcef6a33296 (before: rc 1, `ws` high) |
| 5 Full audit | `npm audit --json` | rc 1; 21 records (7 high, 14 moderate). Against the pre-change report: removed `ws` only, added none, the other 21 records byte-equal as JSON. Report sha256 f5b8ffe6017937ee58a817c7eddd8572f2aad09a80a257ffbe5ee135e7f63f30 |
| 6 Bundle | scratch `git archive` of 76e7d708 and of 240c9e43, each `npm ci --ignore-scripts`, `node scripts/bundle.cjs` | of 151 `dist/` files only `dist/extension/main.js` differs: head 2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8 (6005388 bytes) -> new 6360d78166b81ee169e968fec9c2dc3b0d3f57691b2dd051ab438935cb74c824, equal to the audited prototype. `acp-proxy.js` af22740b unchanged. |
| 6 Section diff | `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs <head main.js> <new main.js>` | `sections 1031 1031 differing 6`: `node_modules/ws/lib/` `buffer-util.js`, `permessage-deflate.js`, `receiver.js`, `sender.js`, `websocket.js`, `websocket-server.js`; no other section. `maxPendingAutoPongs` count 0 -> 5 |
| 7 Package | `node scripts/package-target.cjs --host --out <scratch>/failsafe-ws-host.vsix` | rc 0, 195 files, 7.49 MB; VSIX sha256 b605ea08fb038e967f921ba50e26735996621cfc2a4c8b472875e43692d3368e (the package-target.cjs of this branch, which predates #502 on main) |
| 7 Validate | `node scripts/validate-vsix.cjs <scratch>/failsafe-ws-host.vsix` | rc 0; release metadata v6.0.13, native SQLite matches win32-x64, packaged hygiene PASS, `VSIX validated` |
| 7 VSIX content | `unzip -l`; sha256 of extracted files | no `node_modules/ws` entry; `extension/dist/extension/main.js` 6360d781..., equal to the Step 6 build; all 143 packaged `dist/` files equal the Step 6 build (the 8 `ui/vendor/piper` and `ui/vendor/whisper` files are not packaged on either side) |

LD10 derivation rerun on 240c9e43 (unchanged since the plan): Rule A 9 files, Rule B 3 files, Rule C `websocket-origin.spec.ts` and `ws-broadcasts.spec.ts`.

No known host timing flake occurred in this pass: test:node reported 0 failures in its single run, the mocha set and the Playwright set passed on their first and only runs.

## Feature Inventory

- FX458 WebSocketManager: `n/a-justified` per the plan; no source change, so `docs/FEATURE_INDEX.md` row 978 is not edited. Its descriptor was exercised against ws 8.23.4: `WebSocketManager (FX458)` (4), `WebSocketOriginPolicy` (14) and `WebSocketDuplicateHost` (4) pass in Step 3.

## Section 4 and TDD

- No source, test or script under `FailSafe/` changed; the change is three fields of one lock entry. No function or file was written, so the Razor has nothing to measure. The plan declares no new tests; the red observation is the pre-change production audit failure and the absence of the 8.23.x ws code in the head bundle, and both turned green (audit 0, `maxPendingAutoPongs` present).

## Phase 3: records

- This record, `implement-gate.py` (gate writer), `entry-1163-spec.json` (ledger spec); IMPLEMENT ledger #1163 appended with `.failsafe/governance/evidence/issue-699/append_entry.py --expect-previous d8bf6609...` (ASCII, CRLF); one GOVERNANCE_INDEX line; one SYSTEM_STATE section.
- `publication_boundary_lint.scan_text` (no terms file) over this record, `implement-gate.py` and `entry-1163-spec.json` in their final text: 0 findings each.

## Not verified or not done

- origin/main 12666aee was not merged (Phase 1 Step 3 deviation above); Phase 1 checks 3 to 5 and Phase 2 must be rerun after that merge per Q4.
- `npm test` (extension host): not run, blocked by the VS Code update mutex.
- The other 59 Playwright specs, Node 22 behaviour, targets other than win32-x64, closure of alert #197 (after merge only), a measured exploit test: not claimed (plan "Not claimed").
- minimatch 11.0.10 and its maintainer advisories (Q1): unchanged, owner decision.

Not sealed, pushed or merged.
