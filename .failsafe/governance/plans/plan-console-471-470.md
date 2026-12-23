# Plan: a Console start or stop that fails halfway is cleaned up, and the trust count is real

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2
**Risk Grade**: L2
**Baseline**: `main` at `fad6546e` (same tree as `1aa2466f`)
**Branch**: `fix/console-471-470`

This plan is written before the change. No product file is changed until it has a PASS. A prototype outside the repository was used to check the design; the red and green results below come from it. The whole change, with tests and documents, is one patch that applies on the baseline.

**boundaries**:
- limitations: tests run on Linux with real HTTP listeners, a real registry file in a temporary home and a real SQLite file, not in an installed VS Code and not on Windows or macOS; closing the server stops new connections but does not cut a request that is still being answered; a checkpoint whose write failed is kept in memory only, at most 500 and for 24 hours, so the count can miss older ones of those
- not fixed here: when activation fails after `ConsoleServer.start()` returned, the Console keeps answering, because `main.ts` has no handle yet (new BACKLOG entry); a `stop()` called from inside the WebSocket setup of the same start still leaves a registry row, as today, and no product code does that
- non_goals: a positive trust score, or any rule for what counts as a verified pass; repairing a damaged registry file; starting the Console without a registry entry when the registry cannot be written; the chain-valid flag of the hub
- exclusions: any new dependency; any change to the port range, the listening address, the WebSocket checks, the startup checkpoint's verdict or the database format; version bump, tag or publication

## Open Questions

None.

## Changes since iteration 1

The independent audit of iteration 1 refused the plan. Each finding:

- **F1** a late `stop()` marked another window's row: `markDisconnected` takes an optional owner and then also compares `pid` and `workspacePath` (LD5). Tests R10 and R11.
- **F2** a database that did not open was reported as 0: the count is `null` and the route answers 503 (LD6, LD7). T5 now expects that, with the real ledger manager and stored rows. Two older FX319 tests used "no database" as a stand-in for "empty": one now uses an empty database and keeps its assertions, the other expects a `null` total.
- **F3** the hub's watcher stayed after a failed start: `ConsoleServer.start()` releases the hub when it rejects (LD10). Test R9.
- **N1**, **N2**, **N5** are named under boundaries; N2 also gets a BACKLOG entry. N5 is not changed because nothing in the product reaches it.
- **N3** a failing release of the shared ledger watcher is collected like the other steps (LD4).
- **N4** the comment about `hub.dispose()` stands above the call again, and that file keeps its line count.

## Locked Decisions

- **LD1 What is wrong today (#471), reproduced on compiled code.** (a) When the WebSocket setup, the registry write or the startup checkpoint throws after the port is bound, `start()` fails but the server keeps answering, and the next `start()` returns at once without registering or recording anything. During activation nobody holds the server at that point, so nothing can stop it until the window reloads. (b) An older start that was cancelled writes its port over the port of the newer one; `getPort()` then names a port nobody listens on, and `stop()` leaves the real registry row `active`. (c) A failed registry write or WebSocket close in `stop()` ends the cleanup, so the HTTP server keeps answering, and `ConsoleServer.stop()` never releases the hub's watcher.
- **LD2 What is wrong today (#470), reproduced over HTTP.** `GET /api/v1/trust` reads `checkpoints` from the hub snapshot, which has no such field. With three stored checkpoints it answers `no_evidence` and 0. When the count query fails, the hub reports the number of checkpoints in memory, usually 0, as the total; it does the same when the ledger database did not open. When a write failed, that checkpoint is missing from the total.
- **LD3 Undo with `stop()`.** A failure after the bind runs the same cleanup as a normal stop and then throws the original error unchanged. `main.ts` decides by the error text (`EADDRINUSE`), so the error is not wrapped. An error of the cleanup itself is logged.
- **LD4 Every cleanup step runs.** Failures, the shared ledger watcher included, are collected and thrown at the end as one error whose message names each step. Both callers, `disposeResources` and the VS Code subscription, already handle a throwing dispose; `disposeResources` logs only the message, so the details are in it. Nothing is swallowed that was visible before.
- **LD5 Only a port that was registered is marked disconnected.** The service remembers it, and forgets it only after the registry was written, so the second `stop()` of a normal shutdown repairs a row the first could not write. By then the port is free and another window can own it, so a row is changed only when port, `pid` and `workspacePath` are this Console's own (one extension host runs one Console). `markDisconnected(port)` without an owner works as before; this service is its only product caller.
- **LD6 A count that cannot be read is `null`, not 0.** That is a failed query and also a missing database: the hub has none only when the ledger database did not open (locked secret store, damaged file, failed table creation), and its file can hold any number of checkpoints. Checkpoints of the session alone would be a wrong total. With a database, stored rows and memory rows never overlap, because a checkpoint goes to memory only when its write failed; the count is their sum. The rule is in `countCheckpoints`, so the hub payload and the route say the same. No page of the Console, no script and no test reads `checkpointSummary.total` from the hub today; its only other users are the hub payload and this route.
- **LD7 The answer.** `overall` stays `null` and `passCount` stays 0 in every case. Status 200 with `no_evidence` (0) or `unverified` (more than 0). When the count is not available (LD6): status 503 with `status: "unavailable"` and `checkpointCount: null`. The repository's web client already throws on a 503, so its type stays right for every answer it returns.
- **LD8 No line moves.** Integration contracts cite lines of `ConsoleRouteRegistrar.ts` and `ConsoleServer.ts`. Both files keep their exact number of lines, before and after each cited place. `trustOverview` goes into `CheckpointRoute.ts`, which the registrar already imports.
- **LD9 Credit.** The rollback, the local port and the independent cleanup follow the candidate in the #471 comment of 2026-11-28; the count that refuses a failed query and an absent database follows the two #470 comments of 2026-12-03. Different here: the start error is not wrapped (LD3), and rows in memory after a failed write are added instead of making the count unavailable (LD6).
- **LD10 A failed `ConsoleServer.start()` releases the hub too.** `main.ts` never receives that server, so nobody else could. The hub's watcher only refreshes a cached flag, and a server that was stopped is without it today as well; no product code starts the same server twice.

## Phase 1: start and stop (#471)

### Affected Files

- `FailSafe/extension/src/roadmap/services/ConsoleLifecycleService.ts` - undo a failed start, keep the probed port local, independent cleanup steps (207 to 240 lines)
- `FailSafe/extension/src/roadmap/ConsoleServer.ts` - release the hub in `stop()` in every case, and when `start()` fails (396 lines, unchanged)
- `FailSafe/extension/src/roadmap/services/ServerRegistry.ts` - optional owner for `markDisconnected` (122 to 125 lines)
- `FailSafe/extension/src/test/roadmap/ConsoleLifecycleRollback.test.ts` - NEW

### Changes

- `startBound`: the probe result is a local value; `actualPort` is set only after this attempt has bound and is still the current one. `announceListening` runs in a `try`; on an error `undoStart()` runs and the error is thrown again. The line "Roadmap server: http://localhost:PORT" is logged after everything has started.
- `announceListening`: sets `registeredPort` after `registerServer` returned.
- `stop()`: registry, ledger watcher, shared ledger watcher, WebSocket and HTTP server each run through one small `attempt` helper; at the end an `AggregateError` with the message `Console cleanup failed: <step>: <reason>; ...` when something failed.
- `ConsoleServer.stop()`: `try { lifecycle.stop() } finally { hub.dispose() }`. `ConsoleServer.start()`: on an error `hub.dispose()`, then the same error again.
- `markDisconnected(port, owner?)`: with an owner the row must also have its `pid` and `workspacePath`. The service passes its own.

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
- R9: a failed `ConsoleServer.start()` leaves no watcher, neither the hub's nor the ledger's
- R10: after a stop that could not write the registry, a second Console takes the port; a late `stop()` of the first leaves its row `active`, and it still answers
- R11: the same for a row of the same workspace with another live `pid`

R9 to R11 also fail on the code of iteration 1.

The existing lifecycle, bus migration, WebSocket, registry and teardown tests stay as they are and must pass.

## Phase 2: the trust answer (#470)

### Affected Files

- `FailSafe/extension/src/roadmap/services/CheckpointUtils.ts` - NEW function `countCheckpoints`
- `FailSafe/extension/src/roadmap/services/CheckpointStore.ts` - the summary uses it (267 to 258 lines)
- `FailSafe/extension/src/roadmap/routes/CheckpointRoute.ts` - NEW function `trustOverview`
- `FailSafe/extension/src/roadmap/services/ConsoleRouteRegistrar.ts` - the route uses the summary count (586 lines, unchanged)
- `FailSafe/extension/src/test/roadmap/TrustRoute.test.ts` - NEW
- `FailSafe/extension/src/test/roadmap/ConsoleRouteRegistrar.test.ts` - the two trust tests that feed the obsolete shape move to the new file
- `FailSafe/extension/src/test/roadmap/CheckpointStore.test.ts` - two FX319 tests: an empty database instead of none, and a `null` total without one
- `docs/BACKLOG.md` - one new open item for the leftover named under boundaries (number given at integration)
- `docs/FEATURE_INDEX.md` - rows FX065, FX319 and FX982
- `docs/wiki/API-Reference.md` - a row for `GET /api/v1/trust` with its three states
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - two lines under Unreleased, Fixed

### Changes

- `countCheckpoints(db, memory)`: stored count plus memory length; `null` without a database, with a warning in the log when the query fails, and when the result is not a whole number from 0 up.
- The route calls `trustOverview(hub.getCheckpointSummary().total)` and no longer builds a whole hub snapshot, which also refreshed plans and looked up the installed Qor-logic version for one number.

### Unit Tests

All in `TrustRoute.test.ts`, over HTTP against the real Console routes. T2 to T6 fail on today's code; T1 passes there and guards the empty case.

- T1: an empty store answers `no_evidence` and 0
- T2: five stored checkpoints (UNKNOWN, PASS without and with a reference, VIOLATION, PENDING) are counted one by one, `overall` stays null and `passCount` 0; a malformed row earns nothing. These are the cases of the two moved tests, with real rows
- T3: with the table gone the answer is 503 `unavailable`, and the hub total is `null`
- T4: a checkpoint whose write failed is counted with the stored ones
- T5: real ledger manager on one file: a session with 2 checkpoints answers 2; two sessions whose secret store is locked answer 503 `unavailable`, also after recording one, and the hub total is `null`; the next healthy session answers 2 again
- T6: seven malformed count results give `null`

### What a user will notice

- A Console that could not start no longer keeps a port busy, and stopping it also works when `~/.failsafe/servers.json` cannot be written. A window that closes late does not mark the Console of another window as disconnected. The log names the step that failed.
- `/api/v1/trust` shows the real number of checkpoints with `unverified` where it always showed 0 and `no_evidence`, and answers 503 `unavailable` when it cannot count, also for a whole session in which the ledger database did not open. In the hub answer `checkpointSummary.total` is then `null`. Nothing in the Console's pages changes.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX065 | MODIFIED | `FailSafe/extension/src/test/roadmap/TrustRoute.test.ts` | the route returns the real checkpoint count, never a score or a pass, and 503 when the count cannot be read |
| FX319 | MODIFIED | `FailSafe/extension/src/test/roadmap/TrustRoute.test.ts` | the summary total is null when the count query fails or no database is open, and includes checkpoints kept in memory after a failed write |
| FX982 | MODIFIED | `FailSafe/extension/src/test/roadmap/ConsoleLifecycleRollback.test.ts` | a start that fails after the bind closes the port and releases its watchers and the hub watcher, the next start completes, and a late stop leaves the row of another Console alone |

## Definition of Done

### Deliverable: start and stop

- **D1**: a start that fails leaves no listener, no watcher and no active registry row of its own when the registry can be written, one failing cleanup step does not stop the others, and no stop changes the row of another Console. A failure of activation after the start is not covered (boundaries).
- **D2**: `start()`, `stop()`, `getPort()` and `getServer()` keep their signatures; `stop()` may throw, as before, now after all steps ran. `markDisconnected` gets one optional argument.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: R1 to R11 red before and green after the change; existing Console tests green.

### Deliverable: the trust answer

- **D1**: the endpoint counts the checkpoints that exist and says so when it cannot, also when the database did not open.
- **D2**: response fields unchanged; one new `status` value `unavailable`, sent only with status 503; `checkpointSummary.total` may be `null`.
- **D3**: as above.
- **D4**: T2 to T6 red before and green after the change; the integration contract citations still resolve.

## CI Commands

- `cd FailSafe/extension && npx tsc -p ./` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/roadmap/ConsoleLifecycleRollback.test.js out/test/roadmap/TrustRoute.test.js out/test/roadmap/ConsoleLifecycleService.test.js out/test/roadmap/ConsoleLifecycleServiceBusMigration.test.js out/test/roadmap/CheckpointStore.test.js out/test/roadmap/ConsoleRouteRegistrar.test.js out/test/roadmap/HubSnapshotService.test.js out/test/extension/lifecycle-console-server.test.js` - new and neighbouring tests
- `cd FailSafe/extension && npx mocha --ui bdd --exit out/test/consoleServer.test.js out/test/roadmap/ServerRegistry.test.js` - `ConsoleServer.stop()` and the registry
- `cd FailSafe/extension && node --test src/test/docs/integration-contracts.test.cjs src/test/docs/architecture-index.test.cjs src/test/docs/backlog-version-status.test.cjs src/test/governance/feature-index-id-integrity.test.cjs` - cited lines and the indexes
