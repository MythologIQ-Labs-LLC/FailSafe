# AUDIT REPORT

**Tribunal Date**: 2026-12-22T03:08:54Z
**Target**: `.failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md` (iteration 2, sha256 4a95777c426091c2cb1c02be4f757ab44ecc4b081cb1d87a3e63a58f9411f49e, verified)
**Branch / head**: `fix/minimatch-11.0.8-lockfile` at `23cb7bae` (plan iteration 2 record) on the sealed minimatch 11.0.10 update (SESSION SEAL #1157); baseline protected main `d06c666b10ce622ed25868aa3f9b84aa025233fc`. origin/main is now `12666aee`; its `FailSafe/extension/package-lock.json` blob is `1a4727fc`, the same as d06c666b's, so the lock comparison below holds against both.
**Session**: `2026-12-22T0245-195c06`; PLAN ledger #1159, chain `78f39b99dbab50906a4e7ffc19be8e13bc65c339fc995c07cdbd88743463e0f1` (branch-local)
**Risk Grade**: L2
**Auditor**: The Qor-logic Judge, a fresh-context independent AI reviewer that wrote none of the reviewed work. No human reviewed this audit.
**Human oversight**: override, recorded under owner authorization 8 (`.failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`). Owner authorization 9 (`OWNER-AUTHORIZATION-9.md` in this folder, sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437`, verified) extends that override to the combined bounded ws and minimatch update. The override covers this gate only and does not change the technical verdict below. It authorizes no merge, push, publication, tag or version change.
**Owner authorization 10**: `OWNER-AUTHORIZATION-10.md` in this folder, sha256 `09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698`, verified.

---

## VERDICT: VETO

---

### Executive Summary

I reproduced almost every factual claim in the plan from primary sources on this host. These include the ws advisory table, the publish time and integrity, the scope of the cooling exception, the single-entry lock edit, npm's acceptance of the lock, `npm audit --omit=dev` = 0, the bundle section diff and the minimatch Q1 disclosure. The plan is honest about the shipped-code effect and about minimatch, and it leaves the minimatch decision to the owner. One requirement fails. Owner authorization 9 requires "relevant Console/WebSocket tests". The plan defines that set as six mocha suites (49 tests) and says they cover "origin and host refusal ... against the real ws library". The repository has another suite, `src/test/roadmap/WebSocketDuplicateHost.test.ts`, that drives a raw handshake through `WebSocketManager` and the real ws server and asserts a 403 refusal before the connection callback. The plan does not list it. It is also left out of every gate in the Definition of Done. Only `npm test` would run it, and the plan marks that step as non-blocking (Q3). The same applies to the FX458 WebSocketManager suite in `src/test/roadmap/IdeActivityTracker.test.ts` and to the Chromium spec `src/test/ui/websocket-origin.spec.ts`. The plan names none of these and gives no reason for leaving them out. ws 8.23.4 changes the bundled `websocket-server.js` section. The plan could therefore be sealed without running the one test of the handshake-refusal path in that file. That is a coverage gap against an explicit owner requirement, so the verdict is VETO. The fix is small (see Required Remediation).

### Reproduction (scratch `judgews/`, host Windows 11, system Node v24.19.0, npm 11.17.0)

| R | Check | Result |
|---|---|---|
| R1 | Repository Dependabot alerts, open, ws and minimatch (`gh api repos/.../dependabot/alerts`, read-only) | ws: only #197 GHSA-37g9-w4hg-h9qr high `>= 8.0.0, < 8.23.0` patched 8.23.0. minimatch: #196, #193, #192, #183 (main still carries 11.0.5; expected, outside this plan) |
| R2 | `gh api repos/websockets/ws/security-advisories` (read-only) | 9 published: GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (high, 2026-12-18, 8.x `< 8.23.4`); GHSA-w7p6-25gg-jppr and GHSA-rx28-c24h-x234 (high, 2026-12-09, 8.x `< 8.23.2`); GHSA-37g9 (`< 8.23.0`); GHSA-96hv (`< 8.21.0`); GHSA-58qx (`< 8.20.1`); GHSA-3h5v (`< 8.17.1`); GHSA-6fc8 (7.x and lower). Every range ends below 8.23.4 |
| R3 | `gh api advisories?ecosystem=npm&affects=ws` | 8 global advisories; the newest is GHSA-37g9 (`< 8.23.0`); none includes 8.23.4. GHSA-8862, GHSA-25qv, GHSA-w7p6 and GHSA-rx28 return 404 from the global DB (repository-only), as the plan states |
| R4 | `npm view ws`; `npm pack ws@8.23.4`; local sha512 of the tarball | published `2026-12-18T17:26:21.695Z` (3.4 days before this audit); dist-tag `latest` = 8.23.4; engines `node >=10.0.0`; no `dependencies`; optional peers `bufferutil ^4.0.1`, `utf-8-validate >=5.0.2`; no preinstall/install/postinstall script; integrity `sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==` from `npm view`, from `npm pack` and from a local sha512 of the tarball, all equal; shasum `b941c4bf` |
| R5 | `setws-8.23.4.cjs` on the head lock (git archive of 23cb7bae) | lock blob `3393021f7b57b18570419eb6acf38df91f9ef3ea`; `package.json` blob `58dbcd37` unchanged; `diff` shows exactly the three lines (version, resolved, integrity) of `node_modules/ws` |
| R6 | `npm install --package-lock-only --ignore-scripts` | lock byte-identical (`cmp` equal) |
| R7 | `lockdiff.cjs` head -> prototype; main (12666aee) -> prototype | head: removed 0, added 0, changed 1 (`node_modules/ws 8.21.0 -> 8.23.4 version,resolved,integrity`), top-level diffs none. main: changed 2 (minimatch 11.0.5 -> 11.0.10, ws 8.21.0 -> 8.23.4), top-level diffs none |
| R8 | `npm ci`; `npm ls ws --all`; lock after ci | rc 0; `ws@8.23.4` at the root and deduped under jsdom; lock byte-identical after ci |
| R9 | `npm audit --omit=dev --json` (prototype) | rc 0; total 0. Head: 1 (ws, high) |
| R10 | `npm audit --json` head vs prototype | 22 -> 21; the only removed key is `ws`, nothing added. The remaining `minimatch` record is the four dev nested copies (9.x/10.x; GHSA-g3hv, GHSA-c859) |
| R11 | `parseOverrideEntries` (freshly compiled `out/` of the head) over `docs/META_LEDGER.md` | the whole ledger yields exactly 1 key, `ws@8.23.4` |
| R12 | `evaluateBumps` with publish 2026-12-18T17:26:21.695Z, now, thresholds 14 and 7 | `ws@8.23.4`: ageDays 3, status `override` at both thresholds; control `ws@8.23.3`: `violation` at both. So the exception is scoped to ws@8.23.4 by name and version. `diffDeps` head vs main package.json: `[]` (no bump, so the lint does not fire) |
| R13 | `DependencyAdmissionLintModule.ts` | "WARN-only: never blocks any workflow" (line 24), `ok: true` (line 143); `DEFAULT_THRESHOLD_DAYS = 14` (core line 172); SUPPLY_CHAIN_BASELINE line 25 is the seven-day policy |
| R14 | `npm run compile` then `node scripts/bundle.cjs` in head and prototype trees | `diff -rq dist`: only `dist/extension/main.js` differs. sha256 head `2908666c...`, prototype `6360d781...` (equal to the plan's 6360d781). `sectiondiff.cjs`: 1031/1031 sections, 6 differ, all `node_modules/ws/lib/` (`buffer-util`, `permessage-deflate`, `receiver`, `sender`, `websocket`, `websocket-server`). `maxPendingAutoPongs` occurs 0 times in head and 5 times in prototype. `.vscodeignore` line 50 drops `node_modules/**`; `bundle.cjs` line 107 externalizes only `vscode` and `better-sqlite3` |
| R15 | The plan's six suites with `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs`, against installed ws 8.23.4 | rc 0, **49 passing**. A node process census before and after showed no new process |
| R16 | Search of `src` for ws users (`from "ws"`, `WebSocketManager`, `WebSocketServer`, `new WebSocket(`) | test files that the plan's set does not include: `src/test/roadmap/WebSocketDuplicateHost.test.ts`, `src/test/roadmap/IdeActivityTracker.test.ts` (suite `WebSocketManager (FX458)`), `src/test/ui/websocket-origin.spec.ts` (Playwright, real Chromium against the Console socket), and `src/test/docs/integration-contracts.test.cjs` (static contract, run by test:node) |
| R17 | `WebSocketDuplicateHost` and `IdeActivityTracker` under the same mocha flags, ws 8.23.4 | rc 0, 29 passing, including "a trusted Host followed by another Host gets 403 before the connection callback" (raw `net` socket through `WebSocketManager` and the real ws server). No process left |
| R18 | Which gate runs those suites | `test:node` (`scripts/run-node-tests.cjs`) runs only `*.test.cjs`, so it runs neither suite. `npm test` (vscode-test, `**/*.test.js`) runs them, but the plan marks it as non-blocking, retried when the update mutex clears (Q3), and absent from P1-P6 and D1-D4 |
| R19 | `gh api repos/isaacs/minimatch/security-advisories`; global lookups | GHSA-2mvf-44v5-7m6v low `>= 11.0.6, <= 11.0.10` -> 11.0.11; GHSA-49wm-jrhm-7jr8 low `>= 11.0.3, <= 11.0.11` -> 11.0.12; GHSA-x3pc-7mcg-p4r2 medium `>= 11.0.8, < 11.0.14` -> 11.0.14. All three include 11.0.10 and all three return 404 from the global DB. The global DB and Dependabot report nothing that covers 11.0.10 |
| R20 | Bundle census for minimatch | no `node_modules/minimatch` section in either bundle. The only glob section is `node_modules/glob/dist/esm/index.min.js` (glob 14.0.6, which carries its own prebuilt minimatch). The locked `node_modules/minimatch` 11.0.10 is not shipped (`.vscodeignore`) |

### Audit Results

#### Security Pass

**Result**: PASS
No auth placeholders, credentials, bypassed checks or mock authentication. The change is a three-field lock edit. Its integrity was verified independently (R4). The tarball has no install-time script. LD7 (loopback bind plus `consoleWebSocketRefusal`) is correctly labelled as reasoned from source, not measured.

#### Ghost UI Pass

**Result**: PASS
No UI is added or changed.

#### Section 4 Razor Pass

**Result**: PASS
No source change under `FailSafe/`. The new evidence tool `setws-8.23.4.cjs` is 7 lines with one regex replacement, no nesting and no ternary.

| Check | Limit | Blueprint Proposes | Status |
| --- | --- | --- | --- |
| Max function lines | 40 | 0 new source functions; evidence tool 7 lines | OK |
| Max file lines | 250 | 0 new source files | OK |
| Max nesting depth | 3 | 1 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Dependency Pass

**Result**: PASS
| Package | Justification | <10 Lines Vanilla? | Verdict |
| --- | --- | --- | --- |
| ws 8.23.4 (existing direct dependency, `^8.21.0` kept) | WebSocketManager uses it. Fixes GHSA-37g9 (alert #197), GHSA-rx28, GHSA-w7p6, GHSA-8862 and GHSA-25qv (R2) | no (RFC 6455 server) | PASS |

Every advisory, whether in the repository, the global DB or the ws repository, ends below 8.23.4 (R1-R3). 8.23.4 is `latest`. `semver` ranges `^8.21.0` and jsdom's `^8.18.3` are kept. `package.json` is not changed. The cooling exception is recorded once in the repository's override form (#1159), and the repository's own parser reads it as `ws@8.23.4` only (R11-R12). That record is accurate: the seven-day rule is excepted by the owner by name, and the 14-day threshold is WARN-only and does not fire (`bumps []`). One fact goes beyond the ledger's wording, and the plan states it (LD4: "evaluateBumps rates the bump override"). The override key would also rate a future `package.json` bump to ws@8.23.4 as `override` at the 14-day threshold (R12). That matches the owner's one-time, ws-8.23.4-only exception and does not widen it to any other package or version.

#### Orphan Pass

**Result**: PASS
| Proposed File | Entry Point Connection | Status |
| --- | --- | --- |
| `FailSafe/extension/package-lock.json` (`node_modules/ws`) | `npm ci` -> `WebSocketManager.ts` import -> `bundle.cjs` -> `dist/extension/main.js` (R14) | Connected |
| `lock-tools/setws-8.23.4.cjs` | Phase 1 step 4 command (evidence tool, not shipped) | Connected |
| `IMPLEMENTATION.md`, ledger, index line | Phase 3 records | Connected |

#### Macro-Level Architecture Pass

**Result**: PASS
No module boundary, layering or build-path change. The only runtime change is the inlined ws library (R14), and the plan states this (LD6, P6).

#### Repository Governance Pass

**Result**: PASS
README.md, LICENSE, SECURITY.md and CONTRIBUTING.md exist at the repository root (checked at 23cb7bae). No L3 surface.

#### Qualification Coverage (owner authorization 9: "relevant Console/WebSocket tests")

**Result**: FAIL (V1)
The plan's Phase 2 step 3 set and its Unit Tests note ("the six existing suites ... cover the WebSocket server lifecycle, origin and host refusal, broadcast and client reconnection against the real ws library") leave out:
- `src/test/roadmap/WebSocketDuplicateHost.test.ts` (#564 D1). This is the only suite that sends a raw two-Host handshake through `WebSocketManager` into the real ws `WebSocketServer` and asserts 403 with no frame before the connection callback (R16, R17). ws 8.23.4 changes the bundled `websocket-server.js` and `receiver.js` sections (R14).
- `src/test/roadmap/IdeActivityTracker.test.ts`, suite `WebSocketManager (FX458)`. This is the suite tagged with the feature id that the plan's Feature Inventory Touches cites. That row names a different test path (`WebSocketOriginPolicy.test.ts`) without noting the FX458-tagged suite.
- `src/test/ui/websocket-origin.spec.ts`, a real-browser check of the Console socket against the ws server. The plan neither runs it nor records why it is excluded.
No DoD row (P1-P6, D1-D4) requires any of them. `test:node` does not run them (R18). Seal could therefore proceed on the 49 tests alone.

### Specific scrutiny items (caller's list)

- Advisory table: correct and complete (R1-R3). 8.23.4 is outside all of them.
- Publish time and integrity: correct (R4).
- Cooling exception record: accurate and scoped to ws@8.23.4 only. The 14-day WARN-only lint is not claimed as waived, and the plan states that the override key rates the bump `override` (R11-R13).
- Lockfile-only and minimal; `npm install --package-lock-only` leaves the lock unchanged: confirmed (R5-R8).
- `npm audit --omit=dev` 0: confirmed (R9). Full audit 22 -> 21, ws only (R10).
- ws bundled into main.js; the section diff: confirmed, 6 ws sections, main.js `6360d781` (R14).
- The 49 Console/WebSocket tests: they pass on 8.23.4 (R15), but they are not the complete relevant set (V1).
- minimatch Q1: the three advisories and their ranges are confirmed (R19), as are their absence from the global DB and the non-shipping of the locked 11.0.10 copy (R20). The plan reports this as an open owner decision and changes neither minimatch nor scope. That is an honest representation. One fact is not stated in the plan body, only in PLAN-EVIDENCE-iter2 F7: the shipped inlined 11.0.5 lies inside GHSA-49wm's range. #1157 already established that the shipped minimatch is not remediated.

### Violations Found

| ID | Category | Location | Description |
| --- | --- | --- | --- |
| V1 | coverage-gap | plan Phase 2 step 3, Unit Tests note, P5, D4, Feature Inventory Touches (FX458) | The relevant Console/WebSocket test set required by authorization 9 is incomplete. `WebSocketDuplicateHost.test.ts` (real-ws handshake refusal), the FX458 `WebSocketManager` suite in `IdeActivityTracker.test.ts`, and `src/test/ui/websocket-origin.spec.ts` are neither run by a gating step nor excluded with a stated reason. The only route that runs the first two, `npm test`, is non-blocking (Q3) |

### Required Remediation

1. Add `out/test/roadmap/WebSocketDuplicateHost.test.js` and `out/test/roadmap/IdeActivityTracker.test.js` to the Phase 2 step 3 mocha command (same `--exit` and timeout), and restate the expected count from an actual run against ws 8.23.4. On this host the eight suites give 49 + 29 = 78. Update P5 and D4 to that count.
2. For `src/test/ui/websocket-origin.spec.ts`, do one of two things. Either run it in Phase 2 (`npx playwright test src/test/ui/websocket-origin.spec.ts`, with the result recorded), or record in the plan a specific reason why it is excluded and which suite covers the same behaviour.
3. State how the relevant set was derived (for example, every test file under `src/test` that imports `ws`, `WebSocketManager` or `WebSocketServer`, or opens `new WebSocket(`), so that the substantiation can repeat it.
4. Correct the FX458 Feature Inventory Touches row so that it names the FX458-tagged suite (or both suites).
5. Re-run /qor-audit as iteration 3.

### Verdict Hash

SHA256(this_report, LF-normalized) is recorded as the Content Hash of GATE TRIBUNAL ledger #1160.

---

_This verdict is binding. Implementation may NOT proceed without modification._
