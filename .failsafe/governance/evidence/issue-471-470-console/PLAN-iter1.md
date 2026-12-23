# Plan: a Console start or stop that fails halfway is cleaned up, and the trust count is real

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `main` with the text corrections of #505 (`1aa2466f`) below it
**Branch**: `fix/console-471-470`

This plan is written before the change. No product file is changed until it has a PASS. A prototype outside the repository was used to check the design; the red and green results below come from it.

**boundaries**:
- limitations: tests run on Linux with real HTTP listeners, a real registry file in a temporary home and a real SQLite file, not in an installed VS Code and not on Windows or macOS; closing the server stops new connections but does not cut a request that is still being answered; without a database the count covers this session only
- non_goals: a positive trust score, or any rule for what counts as a verified pass; repairing a damaged registry file; starting the Console without a registry entry when the registry cannot be written; the chain-valid flag of the hub
- exclusions: any new dependency; any change to the port range, the listening address, the WebSocket checks, the startup checkpoint's verdict or the database format; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 What is wrong today (#471), reproduced on compiled code.** (a) When the WebSocket setup, the registry write or the startup checkpoint throws after the port is bound, `start()` fails but the server keeps answering, and the next `start()` returns at once without registering or recording anything. During activation nobody holds the server at that point, so nothing can stop it until the window reloads. (b) An older start that was cancelled writes its port over the port of the newer one; `getPort()` then names a port nobody listens on, and `stop()` leaves the real registry row `active`. (c) A failed registry write or WebSocket close in `stop()` ends the cleanup, so the HTTP server keeps answering, and `ConsoleServer.stop()` never releases the hub's watcher.
- **LD2 What is wrong today (#470), reproduced over HTTP.** `GET /api/v1/trust` reads `checkpoints` from the hub snapshot, which has no such field. With three stored checkpoints it answers `no_evidence` and 0. When the count query fails, the hub reports the number of checkpoints in memory, usually 0, as the total. When a write failed, that checkpoint is missing from the total.
- **LD3 Undo with `stop()`.** A failure after the bind runs the same cleanup as a normal stop and then throws the original error unchanged. `main.ts` decides by the error text (`EADDRINUSE`), so the error is not wrapped. An error of the cleanup itself is logged.
- **LD4 Every cleanup step runs.** Failures are collected and thrown at the end as one error whose message names each step. Both callers, `disposeResources` and the VS Code subscription, already handle a throwing dispose; `disposeResources` logs only the message, so the details are in it. Nothing is swallowed that was visible before.
- **LD5 Only a port that was registered is marked disconnected.** The service remembers it, and forgets it only after the registry was written, so the second `stop()` of a normal shutdown repairs a row the first could not write.
- **LD6 A failed count is `null`, not 0.** Stored rows and memory rows never overlap: a checkpoint goes to memory only when its write failed or there is no database. So the count is their sum. No page of the Console, no script and no test reads `checkpointSummary.total` from the hub; its only other users are the hub payload and this route.
- **LD7 The answer.** `overall` stays `null` and `passCount` stays 0 in every case. Status 200 with `no_evidence` (0) or `unverified` (more than 0). When the count is not available: status 503 with `status: "unavailable"` and `checkpointCount: null`. The repository's web client already throws on a 503, so its type stays right for every answer it returns.
- **LD8 No line moves.** Integration contracts cite lines of `ConsoleRouteRegistrar.ts` and `ConsoleServer.ts`. Both files keep their exact number of lines, before and after each cited place. `trustOverview` goes into `CheckpointRoute.ts`, which the registrar already imports.
- **LD9 Credit.** The rollback, the local port and the independent cleanup follow the candidate in the #471 comment of 2026-11-28; the count that refuses a failed query follows the two #470 comments of 2026-12-03. Different here: the start error is not wrapped (LD3), and rows in memory are added instead of making the count unavailable (LD6).

## Phase 1: start and stop (#471)

### Affected Files

- `FailSafe/extension/src/roadmap/services/ConsoleLifecycleService.ts` - undo a failed start, keep the probed port local, independent cleanup steps (207 to 241 lines)
- `FailSafe/extension/src/roadmap/ConsoleServer.ts` - release the hub in `finally` (396 lines, unchanged)
- `FailSafe/extension/src/test/roadmap/ConsoleLifecycleRollback.test.ts` - NEW

### Changes

- `startBound`: the probe result is a local value; `actualPort` is set only after this attempt has bound and is still the current one. `announceListening` runs in a `try`; on an error `undoStart()` runs and the error is thrown again. The line "Roadmap server: http://localhost:PORT" is logged after everything has started.
- `announceListening`: sets `registeredPort` after `registerServer` returned.
- `stop()`: registry, ledger watcher, WebSocket and HTTP server each run through one small `attempt` helper; at the end an `AggregateError` with the message `Console cleanup failed: <step>: <reason>; ...` when something failed.
- `ConsoleServer.stop()`: `try { lifecycle.stop() } finally { hub.dispose() }`.

### Unit Tests

All in `ConsoleLifecycleRollback.test.ts`; each fails on today's code.

- R1: with an unusable registry the start is rejected, the port stops answering, watcher and WebSocket are released; after the registry is usable again the next start registers and records one checkpoint on the same port
- R2: a failing startup checkpoint does the same and the registry row reads `disconnected`
- R3: a failing WebSocket setup does the same
- R4: when undoing fails too, the caller still gets the start error and the port is closed
- R5: a cancelled older start does not change the port, and `stop()` marks the right row
- R6: a registry that cannot be written does not keep the server listening; a later `stop()` repairs the row
- R7: two failing steps are both named and the HTTP server closes
- R8: `ConsoleServer.stop()` releases the hub watcher although the lifecycle cleanup failed

The existing lifecycle, bus migration, WebSocket and teardown tests stay as they are and must pass.

## Phase 2: the trust answer (#470)

### Affected Files

- `FailSafe/extension/src/roadmap/services/CheckpointUtils.ts` - NEW function `countCheckpoints`
- `FailSafe/extension/src/roadmap/services/CheckpointStore.ts` - the summary uses it (267 to 258 lines)
- `FailSafe/extension/src/roadmap/routes/CheckpointRoute.ts` - NEW function `trustOverview`
- `FailSafe/extension/src/roadmap/services/ConsoleRouteRegistrar.ts` - the route uses the summary count (586 lines, unchanged)
- `FailSafe/extension/src/test/roadmap/TrustRoute.test.ts` - NEW
- `FailSafe/extension/src/test/roadmap/ConsoleRouteRegistrar.test.ts` - the two trust tests that feed the obsolete shape move to the new file
- `docs/FEATURE_INDEX.md` - rows FX065, FX319 and FX982
- `docs/wiki/API-Reference.md` - a row for `GET /api/v1/trust` with its three states
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - two lines under Unreleased, Fixed

### Changes

- `countCheckpoints(db, memory)`: memory length without a database; otherwise stored count plus memory length; `null` with a warning in the log when the query fails, or without one when the result is not a whole number from 0 up.
- The route calls `trustOverview(hub.getCheckpointSummary().total)` and no longer builds a whole hub snapshot, which also refreshed plans and looked up the installed Qor-logic version for one number.

### Unit Tests

All in `TrustRoute.test.ts`, over HTTP against the real Console routes. T2 to T6 fail on today's code; T1 passes there and guards the empty case.

- T1: an empty store answers `no_evidence` and 0
- T2: five stored checkpoints (UNKNOWN, PASS without and with a reference, VIOLATION, PENDING) are counted one by one, `overall` stays null and `passCount` 0; a malformed row earns nothing. These are the cases of the two moved tests, with real rows
- T3: with the table gone the answer is 503 `unavailable`, and the hub total is `null`
- T4: a checkpoint whose write failed is counted with the stored ones
- T5: without a database the checkpoints of this session are counted
- T6: seven malformed count results give `null`

### What a user will notice

- A Console that could not start no longer keeps a port busy, and stopping it also works when `~/.failsafe/servers.json` cannot be written. The log names the step that failed.
- `/api/v1/trust` shows the real number of checkpoints with `unverified` where it always showed 0 and `no_evidence`, and answers 503 when it cannot count. Nothing in the Console's pages changes.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX065 | MODIFIED | `FailSafe/extension/src/test/roadmap/TrustRoute.test.ts` | the route returns the real checkpoint count, never a score or a pass, and 503 when the count cannot be read |
| FX319 | MODIFIED | `FailSafe/extension/src/test/roadmap/TrustRoute.test.ts` | the summary total is null when the count query fails and includes checkpoints kept in memory |
| FX982 | MODIFIED | `FailSafe/extension/src/test/roadmap/ConsoleLifecycleRollback.test.ts` | a start that fails after the bind closes the port and releases its watchers, and the next start completes |

## Definition of Done

### Deliverable: start and stop

- **D1**: a failed start leaves nothing running, and one failing cleanup step does not stop the others.
- **D2**: `start()`, `stop()`, `getPort()` and `getServer()` keep their signatures; `stop()` may throw, as before, now after all steps ran.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: R1 to R8 red before and green after the change; existing Console tests green.

### Deliverable: the trust answer

- **D1**: the endpoint counts the checkpoints that exist and says so when it cannot.
- **D2**: response fields unchanged; one new `status` value `unavailable`, sent only with status 503; `checkpointSummary.total` may be `null`.
- **D3**: as above.
- **D4**: T2 to T6 red before and green after the change; the integration contract citations still resolve.

## CI Commands

- `cd FailSafe/extension && npx tsc -p ./` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/roadmap/ConsoleLifecycleRollback.test.js out/test/roadmap/TrustRoute.test.js out/test/roadmap/ConsoleLifecycleService.test.js out/test/roadmap/ConsoleLifecycleServiceBusMigration.test.js out/test/roadmap/CheckpointStore.test.js out/test/roadmap/ConsoleRouteRegistrar.test.js out/test/roadmap/HubSnapshotService.test.js out/test/extension/lifecycle-console-server.test.js` - new and neighbouring tests
- `cd FailSafe/extension && npx mocha --ui bdd --exit out/test/consoleServer.test.js` - `ConsoleServer.stop()`
- `cd FailSafe/extension && node --test src/test/docs/integration-contracts.test.cjs src/test/docs/architecture-index.test.cjs` - cited lines and the index
