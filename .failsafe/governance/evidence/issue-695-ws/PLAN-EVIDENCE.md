# Plan evidence: ws 8.23.2 lockfile update (#695)

Collected 2026-12-22 (UTC) by the Governor (AI) for `plan-695-ws-8-23-2-lockfile.md`, iteration 1. No human reviewed it. Read-only against the repository; prototypes ran in a scratch directory outside it. Every path in this record is repository-relative or names a scratch copy by role only.

- Host toolchain: Node v24.19.0, npm 11.17.0 (system), git 2.55.0.windows.3, Windows 11. The `.nvmrc` files still say 20.18.1 on this branch; #592 moves them to 22.
- Baseline: protected main `d06c666b10ce622ed25868aa3f9b84aa025233fc` (`git fetch` on 2026-12-22: origin/main unchanged, an ancestor of the branch head).
- Branch head: `fix/minimatch-11.0.8-lockfile` at `eec938efe1bbd941adaa8e06f3b73673b48dec2f`, the sealed minimatch 11.0.10 update (SESSION SEAL #1157, chain `140ea4df5fb0a9eaa64102c58427b807739dd1c547e7f56c93f2a7bed7598347`). `FailSafe/extension/package-lock.json` blob `c3deba54a289d5b15d82b3377fa31cc1a78d3db3`, sha256 (git blob bytes, LF) `b2a3356db5c74c46bf3247f08bc2517b2be78bbddceb8ff1b4fbb515d0b9bcc0`; `FailSafe/extension/package.json` blob `58dbcd373e02a414c2bd15554ef13f10a0d736a9` (equal to main). The working copy is CRLF under `core.autocrlf=true`, so its file sha256 differs; every hash here is of the LF blob bytes.
- Owner decision: authorization 9, copied verbatim to `OWNER-AUTHORIZATION-9.md` in this folder, sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437` (verified equal to the scratch original before and after the copy). Section 1 extends authorization 8's oversight terms to the combined minimatch and ws update.

## E1 Every ws copy in the branch lock

`node -e` over `packages` of the branch lock (one entry ends in `node_modules/ws`; `node_modules/@types/ws` is a different package):

| Lock path | Version | Flag | resolved / integrity | engines | peers |
|---|---|---|---|---|---|
| `node_modules/ws` | 8.21.0 | production (no `dev`, `optional` or `devOptional`) | `ws-8.21.0.tgz`, `sha512-Vsp28b7D...cCH+g==` | `node >=10.0.0` | `bufferutil ^4.0.1`, `utf-8-validate >=5.0.2`, both optional |

Requirers (every `dependencies`, `devDependencies`, `optionalDependencies` and `peerDependencies` map in the lock that names `ws`):

| Requirer | Kind | Range |
|---|---|---|
| root `FailSafe/extension/package.json` | `dependencies` (direct, production) | `^8.21.0` (`package.json` line 887) |
| `node_modules/jsdom` 27.0.1 | `dependencies` of a dev package | `^8.18.3` |

`overrides` (lines 893-899) has no `ws` key. ws 8.23.2 satisfies `^8.21.0` and `^8.18.3`, so neither `package.json` nor `overrides` changes.

## E2 Advisories

Repository Dependabot alerts (read with `gh api repos/MythologIQ-Labs-LLC/FailSafe/dependabot/alerts`, read-only, 2026-12-22): one open ws alert, none fixed or dismissed.

| Alert | GHSA / CVE | Severity | Vulnerable (8.x) | Patched | Scope |
|---|---|---|---|---|---|
| #197 | GHSA-37g9-w4hg-h9qr / CVE-2026-140009 | high | >= 8.0.0, < 8.23.0 | 8.23.0 | runtime, `FailSafe/extension/package-lock.json`, open since 2026-12-02 |

Global GitHub Advisory Database (`gh api advisories?ecosystem=npm&affects=ws`): eight ws advisories; only GHSA-37g9 covers 8.21.0 (GHSA-96hv `< 8.21.0`, GHSA-58qx `< 8.20.1` and GHSA-3h5v `< 8.17.1` are already cleared; the rest are pre-8.x).

Advisories published by the ws maintainers in the `websockets/ws` repository and cited in its release notes, read with `gh api repos/websockets/ws/security-advisories/<id>`. `gh api advisories/<id>` returns 404 for all four on 2026-12-22, so they are not yet in the global database, Dependabot or npm audit:

| GHSA | Severity | Published | Vulnerable (8.x) | Fixed | Summary |
|---|---|---|---|---|---|
| GHSA-rx28-c24h-x234 | high | 2026-12-09 | >= 8.0.0 < 8.23.2 | 8.23.2 | memory exhaustion via retained backing buffers |
| GHSA-w7p6-25gg-jppr | high | 2026-12-09 | >= 8.0.0 < 8.23.2 | 8.23.2 | uncaught TypeError when parsing frames |
| GHSA-8862-65x6-997w | high | 2026-12-18 | >= 8.0.0 < 8.23.4 | 8.23.4 | decompression not aborted after the payload limit (`permessage-deflate` only) |
| GHSA-25qv-j4h4-x525 | high | 2026-12-18 | >= 8.0.0 < 8.23.4 | 8.23.4 | quadratic time on many tiny buffered chunks |

Coverage by candidate: 8.21.0 (now) is inside all five. 8.23.1 is outside GHSA-37g9 only. 8.23.2 is outside GHSA-37g9, GHSA-rx28 and GHSA-w7p6 and inside GHSA-8862 and GHSA-25qv. 8.23.4 is outside all five.

## E3 Release dates and the cooling period

`npm view ws time --json` (2026-12-22T02:30Z): 8.23.0 2026-11-12T21:39:13.861Z; 8.23.1 2026-11-27T18:19:04.388Z; 8.23.2 2026-12-09T20:45:29.909Z; 8.23.3 2026-12-16T10:50:58.443Z; 8.23.4 2026-12-18T17:26:21.695Z (`latest`).

Policy text found in the repository (`grep -rniE 'min-release-age|cooldown|cooling'`, node_modules excluded):

- `docs/security/SUPPLY_CHAIN_BASELINE.md` line 25: "| Dependency cooling-period policy | **Documented policy** | New direct dependencies (and major bumps) should age **>= 7 days** on the registry before adoption, to let the ecosystem surface a compromised publish. Dependabot's `github-actions` updates are reviewed under the same window. |" (the file uses the U+2265 sign; quoted here as `>=`).
- `.github/dependabot.yml` lines 6-9: "npm dependency currency for the extension is handled through the dependency-review gate + the cooling-period policy in docs/security/SUPPLY_CHAIN_BASELINE.md, not by an auto-PR firehose." No `cooldown` key; npm is not a Dependabot ecosystem here.
- `.github/CODEOWNERS` lines 13-14: "Dependency manifests and lockfiles anywhere in the tree -- dependency admission control (frozen-install + cooling-period policy live here)." (an em dash in the file)
- `FailSafe/extension/src/qorlogic/substrate/dependency-admission-core.ts` line 172: `export const DEFAULT_THRESHOLD_DAYS = 14;` with the header "flag any newly-added or version-changed dependency whose target version was published within a cooling-period window (default 14 days) - unless an explicit override exists in docs/META_LEDGER.md" and "Lockfile-resolved transitive coverage is deferred". `DependencyAdmissionLintModule.ts` line 24: "WARN-only: never blocks any workflow". The upstream `qor.scripts.dependency_admission_lint` (frozen 0.176.1) also defaults to 14 days and reads a lockfile.
- No `.npmrc` exists in the repository outside the downloaded `.vscode-test` VS Code archive; there is no `min-release-age`.

`lock-tools/cooling.cjs` runs the repository's own compiled `diffDeps`, `parseDirectDeps` and `evaluateBumps` (output `cooling-2026-12-22.txt`):

| Version | Age (floor days) | 14-day rule | 7-day rule | Clean under 14 days from |
|---|---|---|---|---|
| 8.23.0 | 39 | clean | clean | 2026-11-26T21:39:13Z |
| 8.23.1 | 24 | clean | clean | 2026-12-11T18:19:04Z |
| 8.23.2 | 12 | violation | clean | 2026-12-23T20:45:29.909Z |
| 8.23.3 | 5 | violation | violation | 2026-12-30T10:50:58Z |
| 8.23.4 | 3 | violation | violation | 2027-01-01T17:26:21Z |

The lint's own view of this change is `bumps []`: `package.json` does not change, so the shipped lint would not see it. The 7-day documented policy names new direct dependencies and major bumps; this is a minor bump of an existing direct dependency, so it is not literally covered either. Read conservatively (both rules applied), 8.23.2 is admissible from 2026-12-23T20:45:29.909Z; the same run with `now` = 2026-12-23T20:45:30Z rates it `clean` (age 14).

## E4 ws 8.23.2

- `npm view ws@8.23.2`: engines `node >=10.0.0`, no dependencies, the same optional peers as 8.21.0, no install or postinstall script (scripts are `lint`, `test`, `integration`).
- `npm pack ws@8.23.2`: integrity `sha512-k8Zc7HsqpROHbKpQHKLrwhmxCjtQjinQaM0+9KTmMvwl+kKvLKS3DZWvJYcBVcc1bRX0lo9T0zgVwmmclQ9V7g==`, equal to the registry `dist.integrity`; the tarball `package.json` repeats engines and peers.
- Engines admit `.nvmrc` 20.18.1, the CI and #592 Node 22 and the local Node v24.19.0.

## E5 Lock prototype

1. Scratch copies of the branch `package.json` and lock (git blob bytes).
2. `node lock-tools/setws.cjs <head lock> <out>` rewrites only `version`, `resolved` and `integrity` of `node_modules/ws`. Result: blob `10094b32ac6f77251d760c6d853c7f7969e4a125`, sha256 `a84a0faa9c9930124f5d4cd72123b6a687424fc8468b589ebd56f421f1b9e9fa`.
3. `npm install --package-lock-only --ignore-scripts` with the unchanged `package.json`: sha256 and blob identical before and after.
4. `node .failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <head lock> <prototype lock>` (`lockdiff-head-to-prototype.txt`): removed 0, added 0, changed 1 (`node_modules/ws 8.21.0 -> 8.23.2 version,resolved,integrity`), top-level diffs none. Against main d06c666b: changed 2 (minimatch 11.0.5 -> 11.0.10 and ws 8.21.0 -> 8.23.2), nothing else. `git diff --no-index --stat`: 3 insertions, 3 deletions.
5. `npm ci --ignore-scripts` from a `git archive` of the head with the prototype lock: exit 0, 674 packages (the same count as the head lock), installed ws 8.23.2, lock blob unchanged afterwards.

## E6 npm audit (registry, same host, scratch copies)

| Lock | `--omit=dev` | Full | ws record |
|---|---|---|---|
| head eec938ef (ws 8.21.0) | 1 high, rc 1 | 22: 8 high, 14 moderate | high, range 8.0.0 - 8.22.2, node `node_modules/ws`, via GHSA-37g9 |
| prototype (ws 8.23.2) | 0, rc 0 | 21: 7 high, 14 moderate | none |
| alternative (ws 8.23.1, blob `4daf7725`) | 0 | not run | none |

Full audit: the only record removed is `ws`; no record is added and no other record changes. The four maintainer advisories of E2 are not in npm's feed today, so `--omit=dev` passing does not mean 8.23.2 is free of known advisories.

## E7 Runtime and what ships

- One runtime importer: `FailSafe/extension/src/roadmap/services/WebSocketManager.ts` line 1 `import { WebSocketServer, WebSocket, type VerifyClientCallbackAsync } from "ws";`, line 24 `this.wss = new WebSocketServer({ server, verifyClient });`. `ConsoleServer.ts` line 87 constructs it and line 47 binds `const HOST = "127.0.0.1";`. `verifyClient` refuses any upgrade that fails `consoleWebSocketRefusal` (`routes/consoleRequestGuard.ts` line 159: version 13, loopback peer, single Host, Host and Origin checks). No production package in the lock requires ws.
- Server options are defaults: ws `websocket-server.js` sets `perMessageDeflate: false` and `maxPayload: 104857600`. Because the server does not negotiate `permessage-deflate`, GHSA-8862 needs the extension to be configured in a way it is not; GHSA-25qv does not depend on it. Exposure to every listed advisory needs a client that passed the loopback, Host and Origin guard. This is reasoned from source, not measured.
- Bundling: `scripts/bundle.cjs` line 107 `external: ["vscode", "better-sqlite3"]`, so esbuild inlines ws; `.vscodeignore` line 50 `node_modules/**` keeps `node_modules/ws` out of the VSIX. The ws code that runs is the copy inside `dist/extension/main.js`.
- Reference builds (`git archive` of eec938ef, `npm ci --ignore-scripts`, `node scripts/bundle.cjs`), head lock and prototype lock: 151 dist files each; exactly one differs, `dist/extension/main.js`, sha256 `2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8` -> `92d5e68271e18c0978f45fb96bed821b0c2298a7a9b78de2d180bab4ebbf57e8`. `dist/acp-proxy.js` stays `af22740b...7e30` and has no ws module. The head value equals the minimatch seal's main reference bundle.
- `lock-tools/sectiondiff.cjs` (`sectiondiff-main-js-head-to-prototype.txt`): 1031 module sections in each bundle; 6 differ, all ws (`buffer-util`, `permessage-deflate`, `receiver`, `sender`, `websocket`, `websocket-server`). The GHSA-37g9 fix option `maxPendingAutoPongs` occurs 0 times in the head bundle and 5 times in the prototype bundle.

Consequence: unlike minimatch, this lock change changes the shipped JavaScript. The extension's Console WebSocket server moves from ws 8.21.0 to 8.23.2 code.

## E8 Console and WebSocket tests

Suites that open real sockets or import `ws` are mocha `tdd` TypeScript suites that `npm test` runs in the VS Code host (`.vscode-test.mjs` `ui: 'tdd'`). The minimatch cycle could not run `npm test` on this host. Compiled with `npx tsc -p ./` and run with plain mocha (`--ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs --exit`) in both reference trees:

| Suite (`out/test/...`) | head (8.21.0) | prototype (8.23.2) |
|---|---|---|
| `roadmap/WebSocketManager.test.js` + `roadmap/WebSocketOriginPolicy.test.js` + `extension/lifecycle-console-server.test.js` | 22 passing | 22 passing |
| `roadmap/connection.test.js` | 17 passing | 17 passing |
| `roadmap/install-skills-modal-origin.test.js` | 3 passing | 3 passing |
| `scripts/serveConsoleServerUI.test.js` | 7 passing | 7 passing |

Without `--exit` a run that includes the last three suites does not return (an open handle; the same on both trees). `src/test/ui/websocket-origin.spec.ts` is a Playwright spec (`test:ui`) and was not run.

## E9 Interactions

- #750 (PR head `aa4ce78a`): `git merge-tree --write-tree aa4ce78a d06c666b` gives tree `e34b5599`; its lock does not change `node_modules/ws`. A three-way `git merge-file` of the prototype lock and #750's merged lock over main's lock exits 0 (no conflict) and holds ws 8.23.2, minimatch 11.0.10 and vsce 4.1.1.
- `fix/592-node22-toolchain` (bd0d28a8) and `fix/502-package-target-binding` (a573b7ca) do not touch `package.json` or the lock.
