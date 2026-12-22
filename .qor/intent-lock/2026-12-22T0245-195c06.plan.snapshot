# Plan: lock the production ws at 8.23.4 (lockfile only) on the minimatch 11.0.10 branch

**change_class**: governance
**doc_tier**: minimal
**terms**: none
**iteration**: 3
**Supersedes**: iteration 2 (ws 8.23.4), sha256 `4a95777c426091c2cb1c02be4f757ab44ecc4b081cb1d87a3e63a58f9411f49e`, preserved byte-identical as `.failsafe/governance/evidence/issue-695-ws/plan-iter2.md` (PLAN ledger #1159; GATE TRIBUNAL VETO #1160, finding V1 coverage-gap, `.failsafe/governance/evidence/issue-695-ws/AUDIT-PLAN-iter2.md`). Iteration 1 (ws 8.23.2, sha256 `8c123ec0cf642ab710405eec2b234806924e6bfcc0875727a8247b18192d7d79`) stays preserved as `plan-iter1.md` (PLAN ledger #1158)
**Iteration 3 changes**: answers V1 only. The relevant Console/WebSocket test set is now derived by stated commands (LD10); Phase 2 step 3 runs ten mocha suites (85 tests) and a new step 4 runs two Playwright Chromium specs (19 tests), both gating; P5, D4 and the FX458 Feature Inventory row are restated; the shipped minimatch 11.0.5 range fact moves into Q1. Every other decision, the lock blob and the scope are unchanged from iteration 2
**Risk Grade**: L2
**Current Version**: v6.0.13 (`FailSafe/extension/package.json` version 6.0.13, newest tag v6.0.13)
**Target Version**: unchanged; the release version stays undecided
**Change Type**: hotfix (dependency lock only)
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc` (origin/main unchanged on 2026-12-22)
**Candidate**: `fix/minimatch-11.0.8-lockfile` at `cd67d7d8c103a49c336e501127ecf3cd5722d85f`: the sealed minimatch 11.0.10 update `eec938efe1bbd941adaa8e06f3b73673b48dec2f` (SESSION SEAL #1157) plus the plan iteration 1 and 2 records and the iteration 2 audit record; no file under `FailSafe/` differs from eec938ef; local only
**Branch**: `fix/minimatch-11.0.8-lockfile` (name not changed). The plan file name keeps `8-23-2` so the plan path stays the same across iterations; the target is 8.23.4.
**Owner decisions**: authorization 9 (`.failsafe/governance/evidence/issue-695-ws/OWNER-AUTHORIZATION-9.md`, sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437`) section 1: ws alongside minimatch 11.0.10, lockfile only; verify advisories and cooling periods before admission; `npm audit --omit=dev` must pass; keep ranges; no unrelated lock churn; clean install, compile, bundle, regression and Console/WebSocket tests; authorization 8's human_oversight override terms extend to the audit and seal gates. Authorization 10 (`.failsafe/governance/evidence/issue-695-ws/OWNER-AUTHORIZATION-10.md`, sha256 `09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698`): ws 8.23.4 with a one-time exception to the seven-day cooling period, for ws 8.23.4 only; integrity verification, independent audit, regression testing and substantiation requirements are kept; minimatch 11.0.10 is kept unless current advisory evidence requires reconsideration. This plan gate is human_oversight absent.
**originating_remediation**: Dependabot alert #197 (GHSA-37g9-w4hg-h9qr, high) on `node_modules/ws` 8.21.0, and the ws maintainer advisories GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525; program issue #695
**Evidence**: `.failsafe/governance/evidence/issue-695-ws/PLAN-EVIDENCE.md` (E1 to E9, iteration 1), `.failsafe/governance/evidence/issue-695-ws/PLAN-EVIDENCE-iter2.md` (F1 to F8) and `.failsafe/governance/evidence/issue-695-ws/PLAN-EVIDENCE-iter3.md` (G1 to G4)

**boundaries**:
- limitations: the change moves the one locked ws copy, which esbuild inlines into `dist/extension/main.js`, so it changes shipped JavaScript (LD6); ws 8.23.4 is admitted 3 days after publication under the owner's one-time exception to the seven-day rule (LD4); the exposure reasoning for the Console server is from source, not measured (LD7); local qualification runs on system Node v24.19.0 / npm 11.17.0 while CI runs Node 22 (#592); packaging is checked for the host target win32-x64 only
- non_goals: ws versions other than 8.23.4; minimatch, already sealed at #1157 (its maintainer advisories are reported as Q1, not changed here); @vscode/vsce 4.1.1 (#750); the Node 22 `.nvmrc` change (#592); #502 package-target binding; every other npm audit record; the earlier minimatch records' absolute-path findings (N6 of #1157); the release version
- exclusions: any change to `FailSafe/extension/package.json`, including `overrides`; any source, test or script change under `FailSafe/`; any change under `.github/workflows/`; any dependency-admission exception other than ws@8.23.4; rebase, force-push or history rewrite; push, PR or merge; edits to the frozen qor-logic 0.176.1 runtime or other worktrees

## Open Questions

- **Q1 minimatch 11.0.10 has newer maintainer advisories** (disclosed, owner decision; not changed by this plan): the `isaacs/minimatch` repository has published three advisories whose ranges include 11.0.10 and that return 404 from the global advisory database, so neither Dependabot nor npm audit reports them: GHSA-2mvf-44v5-7m6v (low, >= 11.0.6 <= 11.0.10, fixed 11.0.11), GHSA-49wm-jrhm-7jr8 (low, >= 11.0.3 <= 11.0.11, fixed 11.0.12) and GHSA-x3pc-7mcg-p4r2 (medium, >= 11.0.8 < 11.0.14, fixed 11.0.14). All three concern minimatch's compiled-pattern cache with caller-supplied options. The locked 11.0.10 copy is not in the VSIX, so moving it changes no shipped byte. What ships is glob 14.0.6's own inlined minimatch 11.0.5 (#1157 Q1), and 11.0.5 falls within GHSA-49wm-jrhm-7jr8's range (>= 11.0.3 <= 11.0.11); it is outside GHSA-2mvf and GHSA-x3pc. #1157 already records that the shipped minimatch is not remediated by the lock change, and no lock edit reaches it. Authorization 10 keeps 11.0.10 "unless current advisory evidence requires reconsideration"; whether this evidence, including the shipped 11.0.5 copy's place in GHSA-49wm's range, requires reconsideration is the owner's call (F7). This plan changes neither copy.
- **Q2 npm audit or a new advisory may move before seal** (disclosed, stop condition): if any new advisory affecting ws 8.23.4 appears (global database, npm audit, Dependabot or the `websockets/ws` repository) before seal, the implementer stops and reports; it does not change version or add an audit exception.
- **Q3 extension-host tests** (disclosed, non-blocking): `npm test` (VS Code host) was blocked on this host by a VS Code update; the owner is finishing that update. No relevant Console/WebSocket suite depends on it: every mocha suite of the LD10 set runs under plain mocha from `out/` in Phase 2 step 3, which is gating (G2). `npm test` is retried when the update mutex clears.
- **Q4 second-lander re-merge** (disclosed, non-blocking): if #750 or another lock change reaches main first, this branch merges the new main (merge commit) and reruns Phase 1 checks 3 to 5 and Phase 2. A three-way merge with #750's merged lock is conflict-free (LD8).

## Locked decisions and evidence

- **LD1 (copies)**: one ws entry, `node_modules/ws` 8.21.0, production. Requirers: the root `dependencies` `^8.21.0` and dev `jsdom` 27.0.1 `^8.18.3`. No `ws` key in `overrides` (E1).
  - `git show eec938ef:FailSafe/extension/package.json | grep -nE '"ws": "\^8\.21\.0"'` -> 887:    "ws": "^8.21.0",
  - `git show eec938ef:FailSafe/extension/package-lock.json | grep -nE '"node_modules/ws": \{'` -> 9116:    "node_modules/ws": {
- **LD2 (advisories)**: every advisory the `websockets/ws` repository has published for 8.x ends below 8.23.4; the newest two (GHSA-8862, GHSA-25qv) are fixed in 8.23.4, and 8.23.4 is `latest` with no later release (F2). Alert #197 GHSA-37g9 is the only ws Dependabot alert.
- **LD3 (target)**: ws 8.23.4: published 2026-12-18T17:26:21.695Z; engines `node >=10.0.0`; no dependencies; the same optional peers as 8.21.0; no install script; `npm pack` integrity `sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==` equals the registry's. `semver.satisfies` is true for `^8.21.0` and `^8.18.3`, so no `package.json` or override change (F1).
- **LD4 (admission)**: on 2026-12-22 ws@8.23.4 is 3 days old. It fails the seven-day documented policy and the repository lint's 14-day default (`cooling-2026-12-22-iter2.txt`). Admission rests on authorization 10, which names the seven-day rule only. The 14-day threshold is WARN-only and does not fire on this change because `package.json` does not change (`bumps []`); it is not claimed as waived. The decision is recorded in the repository's override form as a field of PLAN ledger #1159, `**Dependency admission override**: ws@8.23.4; upload_age_days=3; justification=...`, which the repository's `parseOverrideEntries` reads as `ws@8.23.4` and with which `evaluateBumps` rates the bump `override` (F3). The exception covers ws 8.23.4 only.
  - `git show eec938ef:docs/security/SUPPLY_CHAIN_BASELINE.md | grep -nE 'Dependency cooling-period policy'` -> 25 (">= 7 days" for new direct dependencies and major bumps)
  - `git show eec938ef:FailSafe/extension/src/qorlogic/substrate/dependency-admission-core.ts | grep -nE 'export const DEFAULT_THRESHOLD_DAYS = 14;'` -> 172:export const DEFAULT_THRESHOLD_DAYS = 14;
- **LD5 (lock method)**: npm has no command that moves a dependency to one named version without editing `package.json`. The update rewrites the three fields of the one entry with `lock-tools/setws-8.23.4.cjs`; `npm install --package-lock-only --ignore-scripts` then proves npm accepts the lock unchanged, and `npm ci` checks the integrity (F4).
- **LD6 (shipped code)**: `WebSocketManager.ts` imports ws; `bundle.cjs` externalizes only `vscode` and `better-sqlite3`, so ws is inlined into `dist/extension/main.js`, and `.vscodeignore` drops `node_modules/**`. The 8.23.4 prototype bundle differs from the head's in `dist/extension/main.js` only, and inside it only in six ws module sections; from the 8.23.2 bundle it differs in four ws sections including `permessage-deflate` and `receiver` (F5).
  - `git show eec938ef:FailSafe/extension/src/roadmap/services/WebSocketManager.ts | grep -nE '^import \{ WebSocketServer'` -> 1:import { WebSocketServer, WebSocket, type VerifyClientCallbackAsync } from "ws";
  - `git show eec938ef:FailSafe/extension/scripts/bundle.cjs | grep -nE 'external: \["vscode", "better-sqlite3"\]'` -> 107:    external: ["vscode", "better-sqlite3"],
- **LD7 (exposure, reasoned)**: the Console server binds `127.0.0.1` and completes an upgrade only after `consoleWebSocketRefusal` passes, so every fixed advisory was reachable only by a client that passed the loopback, Host and Origin guard. Not measured.
  - `git show eec938ef:FailSafe/extension/src/roadmap/ConsoleServer.ts | grep -nE 'const HOST = "127\.0\.0\.1";'` -> 47:const HOST = "127.0.0.1";
- **LD8 (#750)**: #750's merged lock does not touch `node_modules/ws` (E9); the change is to the same lock entry as iteration 1, so the conflict-free three-way result holds.
- **LD9 (publication hygiene)**: every record of this cycle names paths relative to the repository root; scratch locations are described by role. Phase 3 checks each new record with `publication_boundary_lint.scan_text` and requires 0 findings.
- **LD10 (relevant test set, derived)**: the change replaces the ws library only, and its server and client code paths run in a test only when the test imports `ws`, constructs `WebSocketManager` (whose `setup` builds the `WebSocketServer`), or boots the real Console server through the UI harness `serveConsoleServerUI`, which calls `wsm.setup`. The set is the union of three commands run from `FailSafe/extension` (output: `.failsafe/governance/evidence/issue-695-ws/test-derivation-iter3.txt`, G1):
  - Rule A: `git grep -lE "from ['\"]ws['\"]|require\(['\"]ws['\"]\)|WebSocketManager|WebSocketServer|new WebSocket\(" -- src/test` -> 9 files: `src/test/docs/integration-contracts.test.cjs`, `src/test/roadmap/IdeActivityTracker.test.ts`, `src/test/roadmap/WebSocketDuplicateHost.test.ts`, `src/test/roadmap/WebSocketManager.test.ts`, `src/test/roadmap/WebSocketOriginPolicy.test.ts`, `src/test/scripts/serveConsoleServerUI.test.ts`, `src/test/ui/helpers/serveCompactUI.ts`, `src/test/ui/helpers/serveConsoleServerUI.ts`, `src/test/ui/websocket-origin.spec.ts`
  - Rule B: `git grep -lE "serveConsoleServerUI['\"]" -- 'src/test/*.test.ts' 'src/test/**/*.test.ts'` -> 3 files: `src/test/roadmap/ConsoleHostGuard.test.ts`, `src/test/scripts/serveConsoleServerUI.test.ts`, `src/test/ui/helpers/serveConsoleServerUI-hub-override.test.ts`
  - Rule C: `git ls-files 'src/test/ui/*.spec.ts' | grep -iE 'websocket|/ws-'` -> 2 files: `src/test/ui/websocket-origin.spec.ts`, `src/test/ui/ws-broadcasts.spec.ts`
  - Gating mocha set (Phase 2 step 3, ten files): the five mocha suites of Rule A (`WebSocketManager`, `WebSocketOriginPolicy`, `serveConsoleServerUI`, `WebSocketDuplicateHost`, `IdeActivityTracker` with its `WebSocketManager (FX458)` suite), the two further suites of Rule B (`ConsoleHostGuard`, `serveConsoleServerUI-hub-override`), and three suites kept from iteration 2 that no rule selects because they load no ws code: `src/test/extension/lifecycle-console-server.test.ts` (Console listener lifecycle with a stub `wsManager`), `src/test/roadmap/connection.test.ts` and `src/test/roadmap/install-skills-modal-origin.test.ts` (Console browser client with a fake `WebSocket`). They stay as Console regression checks.
  - Gating Playwright set (Phase 2 step 4): the two specs of Rule C. `websocket-origin.spec.ts` is also in Rule A.
  - Exclusions, each with its reason: `src/test/docs/integration-contracts.test.cjs` (Rule A) is a static text scan of source that loads no ws; it runs under `npm run test:node` in Phase 2 step 2, which is gating. `src/test/ui/helpers/serveConsoleServerUI.ts` and `src/test/ui/helpers/serveCompactUI.ts` (Rule A) are helpers, not tests; the first runs inside every Rule B suite and both Rule C specs; the second builds its own `WebSocketServer({ noServer: true })` test double for UI specs, not the Console's `WebSocketManager`. The other 59 of the 61 Playwright specs (`git ls-files 'src/test/ui/*.spec.ts' | wc -l` -> 61) are UI renderer suites that use the harness socket only as a transport; they run in `.github/workflows/pr-full-test.yml` job `full-test` (ubuntu-24.04, Node 22, `xvfb-run -a npm run test:all`, whose last step is `npm run test:ui`, that is `playwright test`) and in `.github/workflows/release.yml` (`xvfb-run -a npm run test:all`); this plan does not run them on this host and claims no result for them. `src/test/consoleServer.test.ts`, `src/test/roadmap/CommitCheckRoute.test.ts` and `src/test/securityHardening.test.ts` construct `ConsoleServer` but never call `setup(` or `start()` (`git grep -nE "\.setup\(|\.start\(\)"` over the three returns nothing), so no `WebSocketServer` is built; `securityHardening` also needs the VS Code host. `ConsoleLifecycleService.test.ts` and `ConsoleLifecycleServiceBusMigration.test.ts` pass a stub `wsManager`.

## Phase 1: Lock ws 8.23.4

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/package-lock.json` entry `node_modules/ws` | MODIFIED (version, resolved, integrity only) | `git show eec938ef:FailSafe/extension/package-lock.json \| grep -n '"node_modules/ws": {'` -> 9116 | MODIFIED-VERIFIED |
| `.failsafe/governance/evidence/issue-695-ws/lock-tools/setws-8.23.4.cjs` | NEW (committed with this plan) | `git log -- .failsafe/governance/evidence/issue-695-ws/lock-tools/setws-8.23.4.cjs` returns empty before this commit | NEW-VERIFIED |
| `.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs` | EXISTING-USE (REUSE) | `git log --oneline -1 -- .failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs` non-empty | EXISTING-VERIFIED |

### Changes

Run from `FailSafe/extension`, after the independent audit PASS:

1. Advisory recheck: re-read alert #197, the global database (`gh api advisories?ecosystem=npm&affects=ws`) and every published `websockets/ws` repository advisory; stop if any range includes 8.23.4 (Q2). Record the result.
2. `npm view ws@8.23.4 dist.integrity` equals `sha512-fCvBW950...DeDv3DMw==`.
3. `git fetch origin`; if origin/main moved, merge it first (merge commit, Q4).
4. `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/setws-8.23.4.cjs package-lock.json package-lock.json`; `npm install --package-lock-only --ignore-scripts` leaves the lock byte-identical.
5. `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <head lock> package-lock.json` reports removed 0, added 0, changed 1 (`node_modules/ws 8.21.0 -> 8.23.4 version,resolved,integrity`), top-level diffs none; against main d06c666b, changed 2 (minimatch and ws). With main at d06c666b the lock blob is `3393021f7b57b18570419eb6acf38df91f9ef3ea`; `package.json` blob stays `58dbcd373e02a414c2bd15554ef13f10a0d736a9`.
6. One commit, `build(deps): lock ws 8.23.4 for the Console WebSocket server (lockfile only)`, with the co-author line.

### Unit Tests

- None new. Existing Console/WebSocket suites run in Phase 2.

## Phase 2: Qualification

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/test/roadmap/WebSocketManager.test.ts` | EXISTING-USE (run) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/WebSocketManager.test.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/roadmap/WebSocketOriginPolicy.test.ts` | EXISTING-USE (run) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/WebSocketOriginPolicy.test.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/extension/lifecycle-console-server.test.ts`, `src/test/roadmap/connection.test.ts`, `src/test/roadmap/install-skills-modal-origin.test.ts`, `src/test/scripts/serveConsoleServerUI.test.ts` | EXISTING-USE (run) | `git log --oneline -1 -- FailSafe/extension/src/test/scripts/serveConsoleServerUI.test.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/roadmap/WebSocketDuplicateHost.test.ts` | EXISTING-USE (run, LD10 Rule A) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/WebSocketDuplicateHost.test.ts` non-empty | EXISTING-VERIFIED |
| `WebSocketDuplicateHost.test.ts` test `a trusted Host followed by another Host gets 403 before the connection callback` | EXISTING-USE (run) | `grep -n 'a trusted Host followed by another Host gets 403' FailSafe/extension/src/test/roadmap/WebSocketDuplicateHost.test.ts` -> 72 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/roadmap/IdeActivityTracker.test.ts` | EXISTING-USE (run, LD10 Rule A) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/IdeActivityTracker.test.ts` non-empty | EXISTING-VERIFIED |
| `IdeActivityTracker.test.ts` suite `WebSocketManager (FX458)` | EXISTING-USE (run) | `grep -n "suite('WebSocketManager (FX458)'" FailSafe/extension/src/test/roadmap/IdeActivityTracker.test.ts` -> 168 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/roadmap/ConsoleHostGuard.test.ts`, `src/test/ui/helpers/serveConsoleServerUI-hub-override.test.ts` | EXISTING-USE (run, LD10 Rule B) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/ConsoleHostGuard.test.ts` non-empty | EXISTING-VERIFIED |
| `src/test/ui/helpers/serveConsoleServerUI.ts` call `wsm.setup(harness` | EXISTING-USE (harness boots the real ws server) | `grep -n 'wsm.setup(harness' FailSafe/extension/src/test/ui/helpers/serveConsoleServerUI.ts` -> 265 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/ui/websocket-origin.spec.ts`, `src/test/ui/ws-broadcasts.spec.ts` | EXISTING-USE (run, LD10 Rule C) | `git log --oneline -1 -- FailSafe/extension/src/test/ui/ws-broadcasts.spec.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/playwright.config.ts` and locked `@playwright/test` 1.58.1 | EXISTING-USE (REUSE) | `grep -n "testMatch: '\*\*/\*.spec.ts'" FailSafe/extension/playwright.config.ts` -> 40; `grep -n -A1 '"node_modules/@playwright/test": {' FailSafe/extension/package-lock.json` -> 1274 `"version": "1.58.1"` | EXISTING-VERIFIED |
| `FailSafe/extension/scripts/bundle.cjs`, `scripts/package-target.cjs`, `scripts/validate-vsix.cjs` | EXISTING-USE (REUSE) | `git log --oneline -1 -- FailSafe/extension/scripts/validate-vsix.cjs` non-empty | EXISTING-VERIFIED |
| `.failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs` | EXISTING-USE (REUSE, committed with iteration 1) | `git log --oneline -1 -- .failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs` non-empty | EXISTING-VERIFIED |
| `WebSocketManager.ts` symbol `new WebSocketServer({ server, verifyClient })` | EXISTING-USE (runtime under test) | `grep -n 'new WebSocketServer({ server, verifyClient })' FailSafe/extension/src/roadmap/services/WebSocketManager.ts` -> 24 | FITNESS-VERIFIED |

### Changes

From `FailSafe/extension` on the Phase 1 head; record each command, exit code, count and hash in `IMPLEMENTATION.md`, with `node --version` and `npm --version`:

1. `npm ci`; `npm ls ws --all` shows `ws@8.23.4` at the root and deduped under `jsdom`; the lock is byte-identical after `npm ci`.
2. `npm run compile`; `npm run lint`; `node --test src/test/scripts/dependencyFloor.test.cjs`; `npm run test:node`. A failure is compared with the head eec938ef on the same host before it is called pre-existing.
3. Console/WebSocket, mocha (gating; the ten suites of LD10): `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs out/test/roadmap/WebSocketManager.test.js out/test/roadmap/WebSocketOriginPolicy.test.js out/test/extension/lifecycle-console-server.test.js out/test/roadmap/connection.test.js out/test/roadmap/install-skills-modal-origin.test.js out/test/scripts/serveConsoleServerUI.test.js out/test/roadmap/WebSocketDuplicateHost.test.js out/test/roadmap/IdeActivityTracker.test.js out/test/roadmap/ConsoleHostGuard.test.js out/test/ui/helpers/serveConsoleServerUI-hub-override.test.js` passes 85 of 85 (the six iteration 2 suites 49, `WebSocketDuplicateHost` 4, `IdeActivityTracker` 25 of which the `WebSocketManager (FX458)` suite is 4, `ConsoleHostGuard` 4, `serveConsoleServerUI-hub-override` 3), and afterwards no node process started by the run remains. `npm test` is retried when the VS Code update mutex clears (Q3); no update lock is removed and no session is terminated.
4. Console/WebSocket, Playwright Chromium (gating; the two specs of LD10 Rule C): `npx playwright test src/test/ui/websocket-origin.spec.ts src/test/ui/ws-broadcasts.spec.ts --workers=1 --reporter=list` passes 19 of 19 (`websocket-origin.spec.ts` 3, `ws-broadcasts.spec.ts` 16), and afterwards no node or browser process started by the run remains. It uses the browser already in the per-user Playwright cache that `playwright.config.ts` selects (`%LOCALAPPDATA%\ms-playwright`, chromium-headless-shell revision 1208 for Playwright 1.58.1); the config moves HOME to a disposable temporary directory. If that browser is absent, the implementer stops and reports; it does not run `playwright install` or change any setting.
5. `npm audit --omit=dev --json` exits 0 with 0 records; `npm audit --json` loses only the `ws` record against the head (22 -> 21 on 2026-12-22).
6. `node scripts/bundle.cjs` in a scratch archive of the head and of the Phase 1 head: only `dist/extension/main.js` differs; `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs <head main.js> <new main.js>` lists only `node_modules/ws/...` sections (six); `maxPendingAutoPongs` is present after.
7. `node scripts/package-target.cjs --host --out <scratch>/failsafe-ws-host.vsix`; `node scripts/validate-vsix.cjs <scratch>/failsafe-ws-host.vsix`; the VSIX has no `node_modules/ws` entry and its `extension/dist/extension/main.js` equals the step 6 build.

### Unit Tests

- None new. The ten mocha suites of step 3 and the two Playwright specs of step 4 are the LD10 set: they cover the WebSocket server lifecycle, origin and Host refusal including the raw two-Host handshake refused with 403 before the connection callback (`WebSocketDuplicateHost`), the FX458 `WebSocketManager` broadcast and close contract, the HTTP Host guard on the server the socket attaches to, broadcast and client reconnection against the real ws library, and a real Chromium page that opens the Console socket from the Console origin, is refused from another local origin and from a DNS-rebinding origin, and survives each of 16 broadcast types without a page error.

## Phase 3: Records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `.failsafe/governance/evidence/issue-695-ws/IMPLEMENTATION.md` | NEW | `ls .failsafe/governance/evidence/issue-695-ws/IMPLEMENTATION.md` returns no such file | NEW-VERIFIED |
| `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` | MODIFIED (IMPLEMENT entry, one index line) | `git log --oneline -1 -- docs/META_LEDGER.md` non-empty | MODIFIED-VERIFIED |

### Changes

1. `IMPLEMENTATION.md` holds the Phase 1 recheck output and the Phase 2 results; repository-relative paths only (LD9).
2. `publication_boundary_lint.scan_text` over each new record of this cycle reports 0 findings.
3. IMPLEMENT ledger entry (ASCII, CRLF) and one GOVERNANCE_INDEX line.

### Unit Tests

- None.

## Definition of Done

### Deliverable: production ws 8.23.4 on the minimatch branch, lock only

| Row | Claim | Proof |
|---|---|---|
| P1 | ws 8.23.4 is admitted under authorization 10's one-time seven-day exception, recorded in the repository's override form, and no advisory covers it at lock time | LD4, Phase 1 checks 1 and 2 |
| P2 | The diff from the head is the `node_modules/ws` version, resolved and integrity, nothing else under `FailSafe/` | Phase 1 check 5 |
| P3 | npm accepts the lock unchanged and installs 8.23.4 with a matching integrity | Phase 1 check 4, Phase 2 step 1 |
| P4 | `npm audit --omit=dev` passes; the full audit loses only the ws record | Phase 2 step 5 |
| P5 | Compile, lint, floors and test:node match the head on the same host; the LD10 Console/WebSocket set passes against ws 8.23.4: 85 of 85 mocha tests (ten suites) and 19 of 19 Playwright Chromium tests (two specs), with no process left behind | Phase 2 steps 2, 3 and 4 |
| P6 | The shipped bundle changes only in ws module sections and carries the 8.23.4 code; the host VSIX validates | Phase 2 steps 6 and 7 |

**Not claimed**: any change to minimatch or its maintainer advisories (Q1); Node 22 behaviour (CI runs it); results for the 59 other Playwright specs, which run in CI only (LD10); targets other than win32-x64; closure of alert #197 before merge; a measured exploit test.

- **D1**: one lock commit on the branch after the plan and audit; no `package.json` change.
- **D2**: `FailSafe/extension/package-lock.json` `node_modules/ws` = 8.23.4 with integrity `sha512-fCvBW950...DeDv3DMw==`; lock blob `3393021f` while main is d06c666b.
- **D3**: PLAN (#1158, #1159), GATE TRIBUNAL, IMPLEMENT and SESSION SEAL ledger entries (branch-local numbering, re-chained at merge); #1159 carries the `Dependency admission override` field for ws@8.23.4; evidence under `.failsafe/governance/evidence/issue-695-ws/`; one GOVERNANCE_INDEX line per phase.
- **D4**: against ws 8.23.4 the ten mocha suites of Phase 2 step 3 pass 85 of 85 and the two Playwright specs of Phase 2 step 4 pass 19 of 19, `npm audit --omit=dev` reports 0, and `sectiondiff.cjs` lists only ws sections.

## Feature Inventory Touches

- FX458 WebSocketManager - n/a-justified: no source change; the inlined ws library under it changes. Test paths `src/test/roadmap/IdeActivityTracker.test.ts` (suite `WebSocketManager (FX458)`, the FX458-tagged suite: broadcast and close before setup are silent, close after setup unsets the server, broadcast sends JSON to open clients only), `src/test/roadmap/WebSocketOriginPolicy.test.ts` and `src/test/roadmap/WebSocketDuplicateHost.test.ts`; descriptor: a handshake that fails the loopback, Host or Origin check, or carries two Host headers, is refused with 403 before the connection callback and never joins the broadcast set, and an accepted client receives broadcasts, against ws 8.23.4.

## CI Commands

- `npm ci` - clean install from the lock (in `FailSafe/extension`)
- `npm install --package-lock-only --ignore-scripts` - npm accepts the lock unchanged
- `npm ls ws --all` - installed ws copies
- `npm run compile` - TypeScript build
- `npm run lint` - lint
- `node --test src/test/scripts/dependencyFloor.test.cjs` - dependency floors
- `npm run test:node` - node --test suites
- `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs out/test/roadmap/WebSocketManager.test.js out/test/roadmap/WebSocketOriginPolicy.test.js out/test/extension/lifecycle-console-server.test.js out/test/roadmap/connection.test.js out/test/roadmap/install-skills-modal-origin.test.js out/test/scripts/serveConsoleServerUI.test.js out/test/roadmap/WebSocketDuplicateHost.test.js out/test/roadmap/IdeActivityTracker.test.js out/test/roadmap/ConsoleHostGuard.test.js out/test/ui/helpers/serveConsoleServerUI-hub-override.test.js` - the ten LD10 Console/WebSocket mocha suites against the installed ws
- `npx playwright test src/test/ui/websocket-origin.spec.ts src/test/ui/ws-broadcasts.spec.ts --workers=1 --reporter=list` - the two LD10 Console/WebSocket Chromium specs against the installed ws
- `npm test` - extension-host suites, when the VS Code update mutex clears
- `npm audit --omit=dev --json` - production advisories (must report 0)
- `npm audit --json` - full advisory records, before and after
- `node scripts/bundle.cjs` - reference bundle for the section diff
- `node scripts/package-target.cjs --host --out <scratch>/failsafe-ws-host.vsix` - host package
- `node scripts/validate-vsix.cjs <scratch>/failsafe-ws-host.vsix` - package, README and native SQLite validation
- `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <head-lock> package-lock.json` - entry-level lock diff
- `git diff --stat origin/main HEAD` - branch diff from main
