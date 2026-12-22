# AUDIT REPORT

**Tribunal Date**: 2026-12-22T03:26:45Z
**Target**: `.failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md`
**Plan iteration**: 3, sha256 `fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2` (verified; equals the Content Hash of PLAN ledger #1161, chain `e47af64ca817371043046bc0cda0d7b8e412766c3c4adf21777db084e8b77f34`)
**Branch / head**: `fix/minimatch-11.0.8-lockfile` at `167d135fa6afd33a4ddf4ec13f20fb838d0b59bc` (plan iteration 3 record) on the sealed minimatch 11.0.10 update (SESSION SEAL #1157); baseline protected main `d06c666b10ce622ed25868aa3f9b84aa025233fc`. origin/main is `12666aee` (checked with `git ls-remote`); its `FailSafe/extension/package-lock.json` blob is `1a4727fc`, the same as d06c666b's.
**Session**: `2026-12-22T0245-195c06`
**Risk Grade**: L2
**Auditor**: The Qor-logic Judge, a fresh-context independent AI reviewer that wrote none of the reviewed work and did not use the planner's evidence files as proof. No human reviewed this audit.
**Human oversight**: override, recorded under owner authorization 8 (`.failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`, verified), extended to the combined bounded ws and minimatch update by owner authorization 9 section 1 (`OWNER-AUTHORIZATION-9.md` in this folder, sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437`, verified). Override means no human reviewed this gate. It does not soften any finding and authorizes no merge, push, publication, tag or version change.
**Owner authorization 10**: `OWNER-AUTHORIZATION-10.md` in this folder, sha256 `09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698`, verified (ws 8.23.4 one-time seven-day cooling exception).

---

## VERDICT: PASS

---

### Executive Summary

Iteration 3 closes iteration 2's single finding (V1, coverage-gap, ledger #1160). The plan now derives the relevant Console/WebSocket test set by three stated commands (LD10). I re-ran them and got the same file lists. `WebSocketDuplicateHost.test.ts` and `IdeActivityTracker.test.ts`, which holds the `WebSocketManager (FX458)` suite, are now in a gating mocha step. `websocket-origin.spec.ts` and `ws-broadcasts.spec.ts` are in a gating Playwright step. Every other candidate is excluded with a stated reason. On a scratch tree locked to ws 8.23.4, I got 85 of 85 mocha tests passing and 19 of 19 Playwright Chromium tests passing, from the browser already in the per-user cache. Nothing was installed and no setting was changed. Neither run left a process behind.

Nothing else regressed:
- The scope is still ws 8.23.4 only.
- The lock edit gives blob `3393021f` and touches three fields of one entry.
- The cooling override parses as the ledger's only key, `ws@8.23.4`.
- `npm audit --omit=dev` reports 0.
- The bundle is byte-identical to the prototype iteration 2 audited (`6360d781`).

The FX458 row and the minimatch Q1 statement match primary sources. The shipped glob 14.0.6 inlines minimatch 11.0.5 source byte for byte, and 11.0.5 lies inside GHSA-49wm-jrhm-7jr8's range (`>= 11.0.3, <= 11.0.11`).

### Reproduction (scratch tree from `git archive HEAD FailSafe/extension`, host Windows 11, system Node v24.19.0, npm 11.17.0)

| R | Check | Result |
|---|---|---|
| R1 | Plan, iteration 2 and iteration 1 hashes; authorizations 8, 9, 10 | plan `fcbf2d84...edbf2`; `plan-iter2.md` `4a95777c...` equals `git show 23cb7bae:<plan path>`; `plan-iter1.md` `8c123ec0...`; authorization hashes all equal the values above |
| R2 | Ledger chain | Entries #1100 to #1161 re-verified with `ledger_hash.chain_hash` (62 entries, 0 breaks). The tail #1161 chain is `e47af64c...b8e412766c3c4adf21777db084e8b77f34`. The full-ledger `verify` reports duplicate numbers (113, 204 to 236) and breaks at #340 and #382. The same three findings appear when the same verifier runs on origin/main's ledger, so they existed before this branch |
| R3 | `git diff` scope | `git diff --name-only d06c666b HEAD -- FailSafe .github` lists only `FailSafe/extension/package-lock.json` (the sealed minimatch entry). There is no `FailSafe/` change since eec938ef. Iteration 2 to 3 changed only governance records |
| R4 | `setws-8.23.4.cjs` on the head lock | lock blob `3393021f7b57b18570419eb6acf38df91f9ef3ea`; `package.json` blob `58dbcd373e02a414c2bd15554ef13f10a0d736a9`; `diff` shows exactly version, resolved and integrity of `node_modules/ws` |
| R5 | `npm view ws` | `dist.integrity` `sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==`; 8.23.4 published `2026-12-18T17:26:21.695Z`; `latest` = 8.23.4; there is no later release |
| R6 | `npm ci`; lock after; `npm ls ws --all` | rc 0; lock byte-identical (`cmp`); `ws@8.23.4` at the root and deduped under `jsdom@27.0.1` |
| R7 | `gh api repos/websockets/ws/security-advisories` | 9 published advisories. The newest are GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (8.x `< 8.23.4`), then GHSA-w7p6 and GHSA-rx28 (`< 8.23.2`), GHSA-37g9 (`< 8.23.0`), GHSA-96hv, GHSA-58qx, GHSA-3h5v and GHSA-6fc8. Every range ends below 8.23.4 |
| R8 | `gh api advisories?ecosystem=npm&affects=ws`; open Dependabot alerts | 8 global advisories; none includes 8.23.4. The only ws alert is #197 GHSA-37g9 (`>= 8.0.0, < 8.23.0`). The minimatch alerts #196, #193, #192 and #183 concern main's 11.0.5 lock and are outside this plan |
| R9 | `npm audit --omit=dev --json` (prototype) | rc 0; total 0 |
| R10 | `parseOverrideEntries` / `evaluateBumps` / `diffDeps` (freshly compiled scratch `out/`) | ledger override keys: exactly `ws@8.23.4`. `ws@8.23.4` rates `override` (age 3 days) at both 14 and 7 days. The `ws@8.23.3` control rates `violation`, and so does a minimatch control. `diffDeps` of main's and the head's `package.json` returns `[]` |
| R11 | `node scripts/bundle.cjs` (prototype) | `dist/extension/main.js` sha256 `6360d78166b81ee1...`, equal to the prototype that iteration 2 audited; `maxPendingAutoPongs` 5 occurrences. The only glob or minimatch section is `node_modules/glob/dist/esm/index.min.js` |
| R12 | LD10 Rule A, Rule B and Rule C, run from `FailSafe/extension` | Rule A: 9 files. Rule B: 3 files. Rule C: 2 files. Total Playwright specs: 61. All lists are identical to the plan's |
| R13 | LD10 completeness probe: every non-UI test file that names `ConsoleServer`, `new ConsoleLifecycleService(`, `.setup(` or `.start(` | The suites outside the set either construct `ConsoleServer` without `setup`/`start` (`consoleServer`, `CommitCheckRoute`, `securityHardening`: `git grep` for `.setup(` or `.start()` returns nothing), pass a stub `wsManager` (both `ConsoleLifecycleService` suites), or start an HTTP-only `RouteHarness` around an Express app (`checkpoint-route`, `actionsResumeVerifyGuard`, `installAuthorization.routes`, `l3RoutesGuard`). No mocha suite outside the ten builds a ws server |
| R14 | The ten gating mocha suites, `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs ...` (plan Phase 2 step 3 command verbatim) against installed ws 8.23.4 | rc 0, **85 passing, 0 failing**. By file (JSON reporter): WebSocketManager 4, WebSocketOriginPolicy 14, lifecycle-console-server 4, connection 17, install-skills-modal-origin 3, serveConsoleServerUI 7 (these six give 49), WebSocketDuplicateHost 4, IdeActivityTracker 25 (of which `WebSocketManager (FX458)` has 4), ConsoleHostGuard 4, serveConsoleServerUI-hub-override 3. This includes "a trusted Host followed by another Host gets 403 before the connection callback". A PID census showed no process left by the run (the new PIDs belonged to another session's unrelated `npm run test:node`, by command line and parent) |
| R15 | The two gating Playwright specs, `npx playwright test src/test/ui/websocket-origin.spec.ts src/test/ui/ws-broadcasts.spec.ts --workers=1 --reporter=list` (locked @playwright/test 1.58.1) | `chromium_headless_shell-1208` was already present in the per-user cache; nothing was installed and no setting was changed. rc 0, **19 passed** (websocket-origin 3, ws-broadcasts 16). Afterwards there were 0 headless-shell processes and no new node process of this run |
| R16 | Fitness greps cited by the plan | `WebSocketDuplicateHost.test.ts`:72; `IdeActivityTracker.test.ts`:168; `serveConsoleServerUI.ts`:265 `wsm.setup(harness`; `playwright.config.ts`:40; lock 1273-1274 `@playwright/test` 1.58.1; `WebSocketManager.ts`:24. All match |
| R17 | `.github/workflows/pr-full-test.yml` (read only) | `on: pull_request` to main; job `full-test` runs `npx playwright install --with-deps chromium` and `xvfb-run -a npm run test:all`; `test:all` ends with `npm run test:ui` (`playwright test`). The excluded specs therefore run at PR time, as LD10 states |
| R18 | `gh api repos/isaacs/minimatch/security-advisories`; global lookups | GHSA-2mvf-44v5-7m6v low `>= 11.0.6, <= 11.0.10` -> 11.0.11; GHSA-49wm-jrhm-7jr8 low `>= 11.0.3, <= 11.0.11` -> 11.0.12; GHSA-x3pc-7mcg-p4r2 medium `>= 11.0.8, < 11.0.14` -> 11.0.14. `gh api advisories/<id>` returns 404 for all three |
| R19 | Shipped minimatch version: the minimatch sources embedded in glob 14.0.6's `dist/esm/index.min.js.map` and `dist/commonjs/index.min.js.map`, compared with each packed minimatch's own `dist/esm/*.js.map` `sourcesContent` (11.0.4, 11.0.5, 11.0.6, 11.0.7) | `index.ts` is EQUAL only for 11.0.5, in both maps; the other three files are equal across all four versions. So the shipped glob inlines minimatch 11.0.5, which lies inside GHSA-49wm's range and outside GHSA-2mvf (starts at 11.0.6) and GHSA-x3pc (starts at 11.0.8), as Q1 states |
| R20 | FX458 in `docs/FEATURE_INDEX.md` line 978 | Test paths: `IdeActivityTracker.test.ts`; `WebSocketOriginPolicy.test.ts` (14); `ConsoleHostGuard.test.ts` (4); `ui/websocket-origin.spec.ts` (3, Playwright). The observed counts are 14, 4 and 3 (R14, R15). The plan's FX458 row names the FX458-tagged suite and gives an accurate behaviour descriptor (broadcast and close before setup are silent; close after setup unsets the server; broadcast sends JSON to open clients only). All four index paths are inside the gating set |

### Audit Results

#### Security Pass

**Result**: PASS
The plan contains no auth placeholder, credential, bypassed check or mock authentication. The change is a three-field lock edit whose integrity was verified against the registry and by `npm ci` (R5, R6). LD7 is still labelled as reasoned from source and not measured. The handshake-refusal path (two Host headers, loopback, Origin) now has gating tests against the real ws 8.23.4 server (R14) and a real browser (R15).

#### Ghost UI Pass

**Result**: PASS
No UI is added or changed.

#### Section 4 Razor Pass

**Result**: PASS
Iteration 3 changes no source file. The evidence tool `setws-8.23.4.cjs` has not changed: 7 lines, one regex replacement, no nesting, no ternary.

| Check | Limit | Blueprint Proposes | Status |
| --- | --- | --- | --- |
| Max function lines | 40 | 0 new source functions | OK |
| Max file lines | 250 | 0 new source files | OK |
| Max nesting depth | 3 | 1 (evidence tool) | OK |
| Nested ternaries | 0 | 0 | OK |

#### Dependency Pass

**Result**: PASS

| Package | Justification | <10 Lines Vanilla? | Result |
| --- | --- | --- | --- |
| ws 8.23.4 (existing direct dependency, `^8.21.0` kept) | `WebSocketManager` uses it. It fixes alert #197 GHSA-37g9 and the repository-only GHSA-rx28, GHSA-w7p6, GHSA-8862 and GHSA-25qv (R7, R8) | no (RFC 6455 server) | PASS |

No advisory covers 8.23.4 (R7, R8). The cooling exception covers ws@8.23.4 only (R10): authorization 10 names the seven-day rule, and the 14-day lint is WARN-only and does not fire (`diffDeps` `[]`). Nothing else is admitted.

#### Orphan Pass

**Result**: PASS

| Proposed File | Entry Point Connection | Status |
| --- | --- | --- |
| `FailSafe/extension/package-lock.json` (`node_modules/ws`) | `npm ci` -> `WebSocketManager.ts` import -> `bundle.cjs` -> `dist/extension/main.js` (R11) | Connected |
| `lock-tools/setws-8.23.4.cjs` | Phase 1 step 4 | Connected |
| `IMPLEMENTATION.md`, ledger, index line | Phase 3 | Connected |

#### Macro-Level Architecture Pass

**Result**: PASS
No module boundary, layering or build-path change. The only runtime change is the inlined ws library (R11), and the plan states this (LD6, P6).

#### Repository Governance Pass

**Result**: PASS
README.md, LICENSE, SECURITY.md, CONTRIBUTING.md, `.github/ISSUE_TEMPLATE/` and `.github/PULL_REQUEST_TEMPLATE.md` exist.

#### Qualification Coverage (owner authorization 9: "relevant Console/WebSocket tests"; iteration 2 V1)

**Result**: PASS
Each item of iteration 2's required remediation is answered:
1. `WebSocketDuplicateHost` and `IdeActivityTracker` are in the Phase 2 step 3 gating command. The count is restated from a real run (85), and P5 and D4 carry it. I got 85 (R14).
2. `websocket-origin.spec.ts` runs in the gating Phase 2 step 4 together with `ws-broadcasts.spec.ts`, 19 tests. I got 19 (R15). The plan stops if the browser is absent; it does not install one.
3. The derivation is stated as three commands, and they repeat exactly (R12).
4. The FX458 row names the FX458-tagged suite (R20).

On completeness: the LD10 principle selects any test that boots the real Console server through `serveConsoleServerUI`. Rule B applies that principle to mocha suites. For Playwright, Rule C selects by file name, and the plan explicitly excludes the other 59 of 61 specs. It gives a reason and routes them to `pr-full-test.yml` and `release.yml`, which run them at PR and release time (R17). It also claims no result for them. My probe (R13) found no mocha suite outside the ten that builds a ws server. Two of the excluded specs, `monitor.spec.ts` and `monitor-theme-inheritance.spec.ts`, drop every socket with `closeAllSockets` and then assert on UI state after the browser reconnects. Their ws-side behaviour is server-side termination followed by acceptance of a new handshake that gets `init` again. Gating suites against the real ws library already cover that behaviour: `serveConsoleServerUI.test` "case 5: closeAllSockets terminates open client sockets" and `WebSocketOriginPolicy` "reconnect: a closed Console socket can connect again and gets init again" (both passing in R14). So the stated reason for excluding them holds for what ws 8.23.4 changes. The derivation is repeatable, and every candidate is either in the set or excluded with a reason.

#### Specific scrutiny items (caller's list)

- V1 closed: yes (above).
- Scope ws 8.23.4 only: yes (R3, R4). The minimatch decision stays with the owner (Q1), and `package.json`, `.github` and `FailSafe/` sources do not change.
- Lock blob `3393021f`: reproduced (R4).
- Cooling override scoped to ws@8.23.4: reproduced (R10).
- FX458 row: accurate against `docs/FEATURE_INDEX.md` and the suite source (R20).
- Minimatch Q1: the three ranges are confirmed and all three are 404 in the global database (R18). The shipped inlined copy is 11.0.5 by source equality (R19). It lies inside GHSA-49wm and outside GHSA-2mvf and GHSA-x3pc. The statement is accurate. Main's Dependabot alerts on 11.0.5 (GHSA-cf2h, GHSA-c859, GHSA-hqmv) also cover the shipped 11.0.5 logic. #1157 recorded that, and this plan does not claim otherwise.

### Violations Found

| ID | Category | Location | Description |
| --- | --- | --- | --- |
| - | - | - | None |

### Required Remediation

None. Implementation may proceed as written. The plan's own stop conditions still apply: Q2 (a new advisory before seal) and the Phase 2 step 4 browser-absence stop.

### Verdict Hash

SHA256(this_report, LF-normalized) is recorded as the Content Hash of GATE TRIBUNAL ledger #1162.

---

_This verdict is binding. Implementation may proceed without modification._
