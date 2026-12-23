# AUDIT REPORT: plan-console-471-470, iteration 1

**Tribunal Date**: 2026-12-23 01:34 UTC
**Target**: `.failsafe/governance/plans/plan-console-471-470.md`, sha256 `2ba5e3b6c60934ecca96ac34ba956d20634dfef2d994cfa8c0a2540d50af3816`
**Author's material**: prototype.patch `c9c8fa2cd28628a93efda5da3e59831fdaae502cc5bab35920533c3eb470eed0`; ConsoleLifecycleRollback.test.ts `4ed8c992218297877bea86a8089cd20072aa2d931142b2f99dcd06859e6212c0`; TrustRoute.test.ts `dc5b877e5dc5efb285ea5b2ede3583fcdb7671e2a217f14af68e1836fb2fb092`
**Baseline**: `1aa2466f`
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the plan; no person reviewed it
**Human oversight**: none for this verdict; merge and release decisions stay with the owner's process

## VERDICT: VETO

## Summary

Both faults are real, and most of the design holds. Two things do not. The remembered port lets a second `stop()` mark another window's registry row as disconnected; today's code does not do that. And when the ledger database is not open, the trust route still answers 200 `no_evidence` and 0 although stored checkpoints exist, which is the fault #470 is about. A third finding is a claim that is not true for the whole Console. All fixes are small.

## Checks run

- Author's reproductions against compiled baseline: F1, F2 (#471) and A to D (#470) and F3 shown as the plan says.
- Prototype and both new test files applied in a separate copy; compile clean. The eight TDD files of the plan's CI command: 91 passing. On the baseline build R1 to R8 and T2 to T6 fail and T1 passes, as claimed.
- Integration contracts and architecture index: 123 pass, 0 fail with the prototype.
- `consoleServer.test.js` (bdd) with the prototype: 8 passing.
- plan_iteration_status_lint, plan_test_lint, plan_enumeration_lint, plan_grep_lint, plan_feature_tdd_lint: no finding printed.
- Own attacks (`/tmp/judge/console-471-470/attack.cjs`, `hub.cjs`, `real.cjs`): second window on a freed port, restart with an owed registry write, `stop()` from inside the start, joined and queued starts around a rollback, open connection, database not opened, read-only database, failed table creation, handle closed later, 510 failed writes, a real LedgerManager with a refusing secret store.
- Held: start after rollback, joined start, restart on the same port with an open request, original error kept, closed handle gives 503, no answer ever shows a score or a pass.
- Limits: `stop()` 25 lines, service file 241 lines, new functions short. Files over 250 lines were over before.

## Findings

### F1 (high, BLOCKS): a late stop() marks another window's Console as disconnected

LD5 keeps `registeredPort` after a failed registry write, while the HTTP server is now closed. The port is free, so another window can take it and register. The next `stop()` of the first window calls `markDisconnected(port)`, which looks only at the port.
Reproduced: A.stop() fails on the registry; B starts on the same port, row `[port, B, active]`; A.stop() again; row `[port, B, disconnected]` while B still answers. On the baseline A keeps the port, B moves to the next one, and B's row stays active. So this is a regression of the plan. The second stop is normal: teardown and the VS Code subscription both call it. The gap is short in a normal shutdown and can be long when activation failed after the start.
Smallest fix: mark the row only if it is this Console's own, by `pid` and `workspacePath` as well as port (optional second argument of `markDisconnected`, so its existing callers and tests stay). Tried: B stays active, R6 and the ServerRegistry tests pass. Add ServerRegistry.ts to Affected Files and a test: after a failed stop, a row of another workspace or pid on that port stays unchanged.

### F2 (high, BLOCKS): "database not open" is still reported as "no evidence, 0"

`countCheckpoints` returns the memory length without a database. In the product that state means the store could not be opened: `LedgerManager.getDatabase()` throws in stub mode (secret store refused or timed out, database failed to open), and a failed table creation ends in the same place.
Reproduced with the real LedgerManager and one ledger file: session 1 records 4 and answers 4; in session 2 the secret store refuses and the route answers 200 `no_evidence`, 0; session 3 answers 4 again. This contradicts LD6 ("a failed count is null, not 0") and D1 of the trust deliverable ("says so when it cannot"). T5 fixes the wrong answer in place; its own fixture says "database did not open". The #470 comment of 2026-12-03 03:47 refuses an absent database explicitly, and LD9 does not list this difference. The limitation line mentions session-only counts, but the answer itself does not tell a reader.
Smallest fix: the route answers 503 `unavailable` when the checkpoint store has no database; change T5 to expect that, with a case where rows exist on disk. If `countCheckpoints` itself returns null for no database, two FX319 tests (`empty -> total 0`, `latest fields`) must change too; deciding it only for the route leaves them alone. Correct LD6, LD9, the limitation line and "What a user will notice".

### F3 (medium, BLOCKS until fixed or stated): a failed start does not leave "nothing running"

`ConsoleServer.start()` does not release the hub's watcher on the ledger database when the lifecycle start fails. Reproduced: after the rejected start the ledger file watcher is still registered. `main.ts` never receives that ConsoleServer, so nobody can release it. The plan's D1 and the FX982 text ("releases its watchers") say otherwise.
Smallest fix: release the hub when `ConsoleServer.start()` rejects, with a test; or limit D1 and FX982 to the lifecycle service and name the hub watcher as a leftover.

### Non-binding

- N1 (low): memory rows are capped at 500 and dropped after 24 hours. 510 failed writes answer 500. "The real number of checkpoints" needs that limit stated.
- N2 (low): a failure in `bootstrapServers` after `start()` returned still leaves the Console answering, because `main.ts` has no handle and teardown does not reach the subscription. Unchanged by the plan; name it as a leftover.
- N3 (low): a failing dispose of the shared-bus ledger watcher is still swallowed. LD4 "failures are collected" should name this exception.
- N4 (info): in the ConsoleServer.ts prototype the long comment about `hub.dispose()` now stands below the code it explains. Keep it above if the line rule allows.
- N5 (info): a `stop()` called from inside the WebSocket setup of the same start still registers a row afterwards. Same on the baseline; no product path found.

## Conditions for the implementation

- Red and green evidence for the new tests of F1 and F2, and of F3 if it is fixed in code.
- Re-run the integration contract test; the line counts of both cited files stay as planned.
- Ledger entries are written at integration (stated condition, not a finding).

## Not run

Full test suite, lint, an installed VS Code, Windows or macOS (read only), Playwright.

## Disposition

Return to the author for iteration 2. No product file, ledger, gate or remote was changed by this audit.
