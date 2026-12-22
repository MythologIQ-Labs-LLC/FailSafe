# Plan evidence, iteration 3: ws 8.23.4 lockfile update (#695)

Collected 2026-12-22 (UTC, 03:13 to 03:17) by the Governor (AI) for `plan-695-ws-8-23-2-lockfile.md`, iteration 3. No human reviewed it. It answers GATE TRIBUNAL VETO #1160 finding V1 (coverage-gap, `AUDIT-PLAN-iter2.md`) and nothing else. Iteration 1 evidence (E1 to E9) and iteration 2 evidence (F1 to F8) stay valid; the Judge reproduced every F item at #1160. Read-only against the repository; the qualification runs used a scratch tree outside it.

- Host toolchain: Node v24.19.0, npm 11.17.0 (system), Windows 11.
- Iteration 2 plan preserved byte-identical as `plan-iter2.md` (sha256 `4a95777c426091c2cb1c02be4f757ab44ecc4b081cb1d87a3e63a58f9411f49e`).
- Scratch tree: `git archive cd67d7d8 FailSafe/extension`, then `lock-tools/setws-8.23.4.cjs` on its lock: lock blob `3393021f7b57b18570419eb6acf38df91f9ef3ea` and `package.json` blob `58dbcd373e02a414c2bd15554ef13f10a0d736a9`, as in F4. `npm ci --ignore-scripts` rc 0 (674 packages); `npm ls ws --all`: `ws@8.23.4` at the root and deduped under jsdom; lock blob unchanged after install; `npm run compile` rc 0.

## G1 Test set derivation

The three commands of plan LD10 and their output, run from `FailSafe/extension` at cd67d7d8, are in `test-derivation-iter3.txt` in this folder. Rule A selects 9 files, Rule B 3 and Rule C 2. Supporting reads:

- `WebSocketManager.setup` is the only place the Console builds a `WebSocketServer` (`src/roadmap/services/WebSocketManager.ts` line 24). The UI harness calls it (`src/test/ui/helpers/serveConsoleServerUI.ts` line 265 `wsm.setup(harness`).
- `ConsoleServer.ts` line 87 constructs a `WebSocketManager`, but `consoleServer.test.ts`, `CommitCheckRoute.test.ts` and `securityHardening.test.ts` call neither `setup(` nor `start()` (`git grep -nE "\.setup\(|\.start\(\)"` over the three: no output). `securityHardening.test.ts` imports `vscode`.
- `ConsoleLifecycleService.test.ts` (line 68) and `ConsoleLifecycleServiceBusMigration.test.ts` (line 24) pass a stub `wsManager`, as does `lifecycle-console-server.test.ts` (line 31).
- `connection.test.ts` installs a `MockWebSocket`; `install-skills-modal-origin.test.ts` a `FakeWebSocket`. Neither loads ws. They are kept from iteration 2 by name.
- `src/test/ui/helpers/serveCompactUI.ts` line 119 builds `new WebSocketServer({ noServer: true })`, its own test double.
- `src/test/docs/integration-contracts.test.cjs` matches Rule A only through regular-expression and string literals (lines 211, 1118, 1408, 1414, 1415). It is a `*.test.cjs` suite, so `scripts/run-node-tests.cjs` runs it under `npm run test:node`.
- Playwright specs: 61 (`git ls-files 'src/test/ui/*.spec.ts' | wc -l`). `playwright.config.ts` runs `src/test/ui/**/*.spec.ts` only (line 40), so the mocha suite under `src/test/ui/helpers/` is not a Playwright test.
- Where the 59 other specs run: `.github/workflows/pr-full-test.yml` job `full-test` (`runs-on: ubuntu-24.04`, Node 22, `npx playwright install --with-deps chromium`, `xvfb-run -a npm run test:all`, lines 27 to 48) and `.github/workflows/release.yml` line 87. `package.json` line 833 `test:all` ends with `npm run test:ui`, and line 830 is `"test:ui": "playwright test"`. These were read from the workflow files, not observed running.

## G2 Mocha, the ten suites against ws 8.23.4

`timeout 600 npx mocha --exit --ui tdd --timeout 15000 --reporter dot --require src/test/testHomeGuard.cjs` over the ten files of plan Phase 2 step 3, started 2026-12-22T03:15:34Z: rc 0, **85 passing**, 0 failing, 0 pending. `node -p "require('./node_modules/ws/package.json').version"` -> 8.23.4.

Per-file counts: the six iteration 2 suites together 49 (the eight-suite run gave 78 = 49 + 4 + 25, matching the Judge's R15 and R17); `WebSocketDuplicateHost` 4 (alone: 4 passing), including "a trusted Host followed by another Host gets 403 before the connection callback"; `IdeActivityTracker` 25 (alone: 25 passing), of which the `WebSocketManager (FX458)` suite is 4; `ConsoleHostGuard` 4 and `serveConsoleServerUI-hub-override` 3 (together: 7 passing). 49 + 4 + 25 + 4 + 3 = 85.

Before and 3 seconds after each run, a process query for `node.exe` whose command line names the scratch tree returned 0.

## G3 Playwright Chromium against ws 8.23.4

The specs ran on this host with nothing installed and no setting changed:

- `@playwright/test` 1.58.1 from the lock (`npx playwright --version`); its `browsers.json` names chromium and chromium-headless-shell revision 1208 (Chrome for Testing 145.0.7632.6).
- `playwright.config.ts` resolves the browser cache to the per-user default `%LOCALAPPDATA%\ms-playwright`, which already held `chromium-1208` and `chromium_headless_shell-1208`. No `playwright install` was run. The config redirects HOME and USERPROFILE to a disposable temporary directory for the run.
- `npx playwright test src/test/ui/websocket-origin.spec.ts --workers=1 --reporter=list`: rc 0, 3 passed.
- `npx playwright test src/test/ui/websocket-origin.spec.ts src/test/ui/ws-broadcasts.spec.ts --workers=1 --reporter=list`, started 2026-12-22T03:16:34Z: rc 0, **19 passed** (15.4 s): `websocket-origin.spec.ts` 3 (Console origin opens and receives; another local origin cannot open; a DNS-rebinding origin gets 403 on `/api/hub` and a late route and cannot open the socket) and `ws-broadcasts.spec.ts` 16 (one per broadcast type, no page error). Output: `playwright-ws-specs-iter3.txt` in this folder.
- Afterwards, a process query for `node.exe`, `chrome-headless-shell` or any command line naming the scratch tree or `ms-playwright` (other than the query itself) returned 0.

## G4 Escalation check and minimatch wording

- `cycle_count_escalator.check("2026-12-22T0245-195c06")` -> None (`stall_walk.run` -> count 1, signature `d3d29c40b9855932`); `check_session_total` -> None (totals `{d3d29c40b9855932: 1}`). Threshold 3. No escalation.
- The F7 fact that the shipped inlined minimatch 11.0.5 falls within GHSA-49wm-jrhm-7jr8's range (>= 11.0.3 <= 11.0.11) is now stated in plan Q1. The decision stays with the owner; the plan changes neither minimatch copy.
