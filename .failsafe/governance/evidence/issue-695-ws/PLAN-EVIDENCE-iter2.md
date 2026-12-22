# Plan evidence, iteration 2: ws 8.23.4 lockfile update (#695)

Collected 2026-12-22 (UTC, 02:52 to 02:56) by the Governor (AI) for `plan-695-ws-8-23-2-lockfile.md`, iteration 2. No human reviewed it. Read-only against the repository; prototypes ran in a scratch directory outside it. Iteration 1 evidence (E1 to E9, `PLAN-EVIDENCE.md`) stays valid for the facts not restated here: the ws copy table, requirers, runtime use, bundling and #750 interaction.

- Host toolchain: Node v24.19.0, npm 11.17.0 (system), git 2.55.0.windows.3, Windows 11.
- Owner authorization 10, copied verbatim to `OWNER-AUTHORIZATION-10.md` in this folder, sha256 `09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698` (verified equal to the scratch original). It replaces iteration 1's Q1 and Q2 with an owner decision: ws 8.23.4.
- Iteration 1 plan preserved byte-identical as `plan-iter1.md` (sha256 `8c123ec0cf642ab710405eec2b234806924e6bfcc0875727a8247b18192d7d79`).

## F1 ws 8.23.4 from primary sources

- `npm view ws time --json`: 8.23.4 published 2026-12-18T17:26:21.695Z; `dist-tags.latest` is 8.23.4; no later version; registry `modified` 2026-12-18T17:28:28Z. Age at 2026-12-22T02:52:18Z: 3 days 9 hours 26 minutes (floor 3 days).
- `npm view ws@8.23.4`: engines `node >=10.0.0`; no `dependencies`; peers `bufferutil ^4.0.1` and `utf-8-validate >=5.0.2`, both optional (the same as 8.21.0); scripts `lint`, `test`, `integration` (no install or postinstall).
- `npm pack ws@8.23.4`: integrity `sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==`, equal to the registry `dist.integrity`; size 36752; the tarball `package.json` repeats version, engines, empty dependencies and peers.
- `semver.satisfies('8.23.4', r)` with the installed semver: `^8.21.0` true, `^8.18.3` true.

## F2 Advisories against 8.23.4

Every published `websockets/ws` repository advisory (`gh api repos/websockets/ws/security-advisories?state=published`), 8.x ranges:

| GHSA | Severity | Vulnerable 8.x | Fixed | In global DB | 8.23.4 |
|---|---|---|---|---|---|
| GHSA-25qv-j4h4-x525 | high | >= 8.0.0 < 8.23.4 | 8.23.4 | no (404) | outside |
| GHSA-8862-65x6-997w | high | >= 8.0.0 < 8.23.4 | 8.23.4 | no (404) | outside |
| GHSA-w7p6-25gg-jppr | high | >= 8.0.0 < 8.23.2 | 8.23.2 | no (404) | outside |
| GHSA-rx28-c24h-x234 | high | >= 8.0.0 < 8.23.2 | 8.23.2 | no (404) | outside |
| GHSA-37g9-w4hg-h9qr | high | >= 8.0.0 < 8.23.0 | 8.23.0 | yes; Dependabot #197 | outside |
| GHSA-96hv-2xvq-fx4p | high | >= 8.0.0 < 8.21.0 | 8.21.0 | yes | outside |
| GHSA-58qx-3vcg-4xpx | medium | >= 8.0.0 < 8.20.1 | 8.20.1 | yes | outside |
| GHSA-3h5v-q93c-6h6q | high | >= 8.0.0 < 8.17.1 | 8.17.1 | yes | outside |
| GHSA-6fc8-4gx4-v693 | medium | none in 8.x | - | yes | outside |

No ws advisory in either source includes 8.23.4. Open Dependabot ws alerts: #197 only.

## F3 Cooling period and the owner exception

`lock-tools/cooling.cjs` with the repository's compiled `dependency-admission-core.js` (`cooling-2026-12-22-iter2.txt`): ws@8.23.4 age 3, 14-day rule `violation`, 7-day rule `violation`, clean under 14 days from 2027-01-01T17:26:21.695Z; the lint's own view of this change is `bumps []`.

- The owner's exception names the seven-day dependency cooling period: `docs/security/SUPPLY_CHAIN_BASELINE.md` line 25. It covers ws 8.23.4 only.
- The 14-day threshold (`FailSafe/extension/src/qorlogic/substrate/dependency-admission-core.ts` line 172) belongs to a WARN-only lint (`DependencyAdmissionLintModule.ts` line 24) that compares `package.json` direct-dependency specs. `package.json` does not change, so it does not fire. Authorization 10 does not name it, and no record of this cycle says it was waived.
- Override form: `dependency-admission-core.ts` documents `**Dependency admission override**: <pkg>@<version>; upload_age_days=<n>; justification=<text>`, read from `docs/META_LEDGER.md`. PLAN ledger #1159 carries that line as a field. Checked in scratch with the compiled core: `parseOverrideEntries` returns `['ws@8.23.4']`; `evaluateBumps` for ws 8.21.0 -> 8.23.4 at 14 days returns `status: override` with that set, instead of `violation`.

## F4 Lock prototype

1. `node lock-tools/setws-8.23.4.cjs <head lock> <out>`: blob `3393021f7b57b18570419eb6acf38df91f9ef3ea`, sha256 `3ba5e958ddff130467d1c42c4ebc644b871dcb8c912d3b942551e9d73f768a6d`.
2. `npm install --package-lock-only --ignore-scripts`: exit 0; sha256 identical before and after.
3. `lockdiff.cjs` head -> prototype (`lockdiff-head-to-prototype-8.23.4.txt`): removed 0, added 0, changed 1 (`node_modules/ws 8.21.0 -> 8.23.4 version,resolved,integrity`), top-level none. Main d06c666b -> prototype: changed 2 (minimatch 11.0.5 -> 11.0.10, ws 8.21.0 -> 8.23.4). Unified diff: 3 insertions, 3 deletions at line 9116.
4. `npm ci --ignore-scripts` in a `git archive` of eec938ef with the prototype lock: exit 0, 674 packages, ws 8.23.4 installed, lock blob unchanged; `npm ls ws --all`: `ws@8.23.4` at the root and `ws@8.23.4 deduped` under jsdom.

npm audit, scratch copies: `--omit=dev` 0 records, rc 0 (head: 1 high, ws). Full: 21 (7 high, 14 moderate), rc 1; against the head's 22, only the `ws` record is removed; none added or changed.

## F5 Bundle

`node scripts/bundle.cjs` in the 8.23.4 tree: 151 dist files; only `dist/extension/main.js` differs from the head build (`2908666c...a4c8` -> `6360d78166b81ee169e968fec9c2dc3b0d3f57691b2dd051ab438935cb74c824`); `dist/acp-proxy.js` unchanged.

- `sectiondiff.cjs` head -> 8.23.4 (`sectiondiff-main-js-head-to-prototype-8.23.4.txt`): 1031 sections each, 6 differ, all ws (`buffer-util`, `permessage-deflate`, `receiver`, `sender`, `websocket`, `websocket-server`). `maxPendingAutoPongs` occurs 5 times.
- `sectiondiff.cjs` 8.23.2 -> 8.23.4 (`sectiondiff-8.23.2-to-8.23.4.txt`): 4 ws sections differ (`permessage-deflate`, `receiver`, `websocket`, `websocket-server`), consistent with the GHSA-8862 (decompression) and GHSA-25qv (frame parsing) fixes reaching the bundle.

## F6 Console and WebSocket tests

`npx tsc -p ./` rc 0, then `timeout 300 npx mocha --exit --ui tdd --timeout 15000 --reporter dot --require src/test/testHomeGuard.cjs` over the six suites of the plan in the 8.23.4 tree: rc 0, **49 passing**. Three seconds later, a process query for node processes whose command line names the scratch tree returned 0.

Process note: in iteration 1, two runs without `--exit` did not return. The Governor stopped its base-tree mocha processes (2 PIDs); the coordinator confirmed and stopped the remaining four from the prototype tree, under the owner's authorization to clean up orphaned test processes from this work. No other process was touched.

## F7 minimatch re-check (authorization 10: keep 11.0.10 unless current advisory evidence requires reconsideration)

- Global database (`gh api advisories?ecosystem=npm&affects=minimatch`): the newest advisory is GHSA-3924-r96c-gp9w (>= 11.0.6 <= 11.0.9); none includes 11.0.10. Open Dependabot minimatch alerts: #196, #193, #192 (runtime, expected to close after merge per #1157) and #183 (development).
- `isaacs/minimatch` repository advisories (`gh api repos/isaacs/minimatch/security-advisories?state=published`): three published after 11.0.10, each returning 404 from the global database:

| GHSA | Severity | Published | Vulnerable | Fixed | Summary |
|---|---|---|---|---|---|
| GHSA-2mvf-44v5-7m6v | low | 2026-12-07 | >= 11.0.6 <= 11.0.10 | 11.0.11 | cache poisoning through `defaults()` (residual of GHSA-3924) |
| GHSA-49wm-jrhm-7jr8 | low | 2026-12-08 | >= 11.0.3 <= 11.0.11 | 11.0.12 | cache poisoning via `optionsKey()` JSON coercion |
| GHSA-x3pc-7mcg-p4r2 | medium | 2026-12-17 | >= 11.0.8 < 11.0.14 | 11.0.14 | cache weight ignores optimizationLevel 2 expansion (heap exhaustion) |

- minimatch 11.0.14 was published 2026-12-17T17:22:48Z (age 4 days, inside the seven-day window); `latest` is 11.0.21 (2026-12-21).
- What ships: the VSIX carries no `node_modules/minimatch`; the bundle uses glob 14.0.6's inlined minimatch 11.0.5 (#1157 Q1). 11.0.5 is inside GHSA-49wm's range and outside GHSA-2mvf and GHSA-x3pc.
- Result: current advisory evidence includes 11.0.10 in three maintainer advisories that npm audit does not yet report. This plan does not change minimatch; the reconsideration decision is the owner's (plan Q1).

## F8 Interactions

Unchanged from E9: #750 does not change `node_modules/ws`; #592 and #502 do not touch the lock. The Phase 1 edit is to the same entry as iteration 1.
