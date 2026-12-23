# AUDIT REPORT: plan-console-471-470, iteration 2

**Tribunal Date**: 2026-12-23 02:17 UTC
**Target**: `.failsafe/governance/plans/plan-console-471-470.md`, sha256 `9d788c97df32624c1634cca18b02e25ed78de1edacf1edbaa757c06e55902572`
**Change under audit**: `/tmp/lanes/console-471-470/iter2/full.patch`, sha256 `7293fce72994af951f760499315f3450f8195ee75ea702e786493fd8f01958ec`
**Baseline**: `fad6546e` (same tree as `1aa2466f`, checked)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the plan or the patch and did not write the first report; no person reviewed it
**Human oversight**: none for this verdict; merge and release decisions stay with the owner's process

## VERDICT: PASS

## Summary

The three binding findings of iteration 1 are closed at their cause, shown by repeating the earlier attacks. The patch does what the plan says and nothing else that was found. New attacks found no regression. The two changed FX319 tests are right and hide no loss.

## Checks run (own copies, patch applied unchanged)

- `git apply` clean, no whitespace errors; `npx tsc -p ./` clean; `npx eslint` on the 11 changed code and test files: 0 errors, 32 warnings, none in a line the patch adds.
- The eight TDD files of the plan's CI command: 94 passing. The two BDD files: 21 passing. The four node test files: 128 pass, 0 fail (line citations and indexes hold).
- Neighbours (vscode stubbed where needed): WebSocketManager, CommitCheckRoute, transparency-events-hub, hook-route, qor-route, serveConsoleServerUI, consumer-diagnostics, intentDecision, scaffold-callback-ordering, securityHardening: pass. governanceReadiness, integration-claims, doc-command-titles: 15 pass. Test runner coverage: pass.
- Red on the baseline: R1 to R11 and T2 to T6 fail, T1 passes, as claimed. On iteration 1 the author's log shows R9, R10, R11 and T5 failing; this was read, not run again.
- 13 mutations of the compiled change, one at a time (no undo, no owner, no pid, no path, null to memory length, null to 0, no memory rows, 503 to 200, port forgotten first, port written early, errors not thrown, hub kept after a failed start, hub kept after a failed stop): each is caught by at least one named test.
- The two new test files five times in a row: green, no temporary folders left.
- plan_iteration_status_lint, plan_test_lint, plan_enumeration_lint, plan_grep_lint, plan_feature_tdd_lint: exit 0, no finding.
- Line counts in the plan are exact. New and changed product functions are at most 35 lines (limit 40). CheckpointStore.ts (258), ConsoleServer.ts and ConsoleRouteRegistrar.ts were over 250 before and did not grow.

## Earlier binding findings

- **F1 closed.** Window A fails to write, B takes the port, A stops again: B stays `active` and answers. Without the pid or the path comparison R11 or R10 fails.
- **F2 closed.** Real ledger manager on one file: 4, then with a refusing secret store 503 `unavailable` with a null count, then 4 again. Also 503 with one new checkpoint in memory, for a failed table creation and for a handle closed later. The hub total is null as well.
- **F3 closed.** After a rejected `ConsoleServer.start()` no watcher is registered. The same server can start again and answers the trust route.
- N1, N2, N3, N4 and N5 of iteration 1 are stated or fixed as the plan says.

## The two changed FX319 tests

- **"empty, total 0"**: the old input was no database and an empty memory. That is the state F2 showed to be a wrong 0. With an empty real table the title is now literally true, and all three assertions stay. It passes on the baseline too, so it guards and does not prove the fix. What is no longer asserted at summary level is `chainValid` true and `latestType` null without a database; the parts behind it are still tested (`verifyLatestCheckpoint(null, [])`), and that code is unchanged.
- **"latest fields"**: only the total changed, from 1 to null, with its reason in the message. The other three assertions stay without a database, so that mode keeps its coverage. The lost statement "memory rows are counted" is tested in T4 for the case where it is still true. Going back to the memory length makes this test and T5 fail.
- The changed expectation is a changed contract, not a weakened check: nothing in the product, its pages, scripts or tests reads the old value, and the plan and the changelog state the new one.
- The two tests removed from ConsoleRouteRegistrar.test.ts fed a hub field that does not exist. T2 covers the same verdicts with real rows over HTTP.

## Other attacks that held

Five starts cancelled in turn (only the last registers, its port is reported and its row is marked on stop); registry holding `null`, `[]`, a null row or a wrong type (server closes, the step is named, a later stop repairs the row); joined and queued starts around a rollback; restart with an open request; read-only database; hub answer without a database.

## Findings

None that blocks.

### Non-binding

- NB1 (low, wording): the BACKLOG item and the plan's boundary say "when activation fails after `consoleServer.start()` returned, nothing in `main.ts` stops the Console". That holds only while `bootstrapServers` is still running; once it has returned, `main.ts` has the handle and its teardown does stop it. The explanation in the same sentence points at this, but "fails inside `bootstrapServers`, after ..." would be exact.
- NB2 (info): when `servers.json` holds unparseable text during `stop()`, it reads as an empty list, so the stop counts as done and a file restored later keeps an `active` row until that process ends. The baseline behaves the same.
- NB3 (info): a database connection set to return big integers would give null, not a count. The product does not set that.

## Conditions for the implementation

- Apply exactly the patch with the sha256 above; only the `B-NEW` number and the merging of changelog, index and backlog lines may differ. NB1 may be corrected while numbering only if the integration rules allow that text change; it is not required.
- Run the plan's CI commands again on the merged tree, the integration contract test above all, because it depends on line positions other lanes may move.
- Ledger entries are written at integration (stated condition, not a finding).

## Not run

Full test suite, an installed VS Code, Playwright, Windows or macOS (read only). The iteration 1 code was not rebuilt with the new tests.

## Disposition

PASS for the plan and the patch named above. No product file, ledger, gate or remote was changed by this audit.
