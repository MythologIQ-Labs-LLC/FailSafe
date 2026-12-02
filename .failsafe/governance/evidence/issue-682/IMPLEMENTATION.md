# IMPLEMENTATION - #682 shared MCP admission correction (plan iteration 2)

**Session**: `2026-12-02T0439-1cb474`
**Plan**: `.failsafe/governance/plans/plan-v610-682-mcp-admission.md` iteration 2, sha256 4b9dd2a5e0d16be6b7ef3bfccc2656e1db649947ef5a83cd07b4538467a50fcb
**Audit**: PASS L3, Entry #1051 on this branch (`AUDIT-PLAN-iter2.md`); `verdict_reconcile` 0 findings; intent lock captured
**Base**: main `d851947c` (PR-1 merged)
**Commits**: `954ec908`, `ce87d606`, `2b48befe`, `2eb2e464`

## Source

`FailSafe/extension/src/integrations/mcp/`: `McpClientHost.ts` (249 lines) plus new `mcpSession.ts` (93), `mcpDiscovery.ts` (87), `mcpDeadline.ts` (53), `protocolCaptureTransport.ts` (41); `index.ts` exports the new types. Atomic admission (LD1), generation-owned teardown with the SDK close handler chained and a session-owned idle scheduler (LD2), protocol capture (LD3), lenient default discovery with opt-in strict mode refusing cursors, duplicates, malformed and oversized declarations (LD4), deadlines enforced by the SDK timeout and a host deadline, 60 s for legacy consumers and the shorter bounds only in strict mode (LD5, QST-35a), generation-checked calls on a deep-frozen snapshot of name and arguments taken before `authorizeCall`, with late results discarded and no retry (LD6). Bicameral and Open Design are unchanged; Open Design refuses `create_artifact` on both entry points with zero dispatch (LD7).

## Tests and TDD

- A1-A16 ported to `McpClientHost.admission.test.ts`: on the original host 6 pass (A8, A12-A16) and 10 fail (A1-A7, A9-A11), as LD9 predicts; all 16 pass after the change.
- QST stage on the original host: 7 pass (A8, A12-A16, QST-28) and 20 fail; all pass after. QST-28 was not red on the original host.
- Real SDK: `McpClientHost.sdkStdio.test.ts` (QST-35, 8 cases) against the locked `@modelcontextprotocol/sdk` 1.32.0 and `admission-mcp-server.ts`, a stdio fixture whose holds block until a release file appears (no fixed sleeps), run under the VS Code test Electron binary with `ELECTRON_RUN_AS_NODE=1`.
- FX800 suite +4 lines (case 13 inspects the assertion's second argument); FX806's existing refusal test extended with claimed-approval calls on both entry points.

## Validation (pr682 worktree)

- `npm run compile`: exit 0. `npm run lint`: 0 errors (139 warnings, existing).
- `npm run test:node`: 1281 tests, 1270 pass, 0 fail, 11 skipped (FX1003 passes). A first run had 3 failures because the fresh worktree had no `dist/` bundle; after `npm run bundle` it is clean.
- `npm test` (vscode-test): 6267 passing, 34 pending, 0 failing; FX800 15/15, admission 16/16 and QST 11/11, real-SDK 8/8, every Bicameral suite (client 18, protocol floor 5, connect race 4, idle 5, deferred tools 22, callRaw 5, vendored echo 5) and Open Design suites (client 15, allowlist 9, launch spec 10, L3 executor 6, route 5) green.
- `npm run test:runner-coverage`: PASS (783 files). docs suites after renumbering: 145/145.

## Departures from the plan (disclosed)

- `idleFactory` option added as a test seam for fake idle schedulers.
- `withDeadline` also honours the caller's abort signal, so an aborted call rejects at once.
- Non-strict discovery publishes an empty declarations list.
- Deadline assertions accept either the SDK timeout or the host deadline message, since both are armed with the same value (consistent with LD5's double enforcement).
- New FEATURE_INDEX rows renumbered FX1017-FX1018 -> FX1023-FX1024 to avoid colliding with #463 PR-2's FX1017-FX1022 on its branch.
- Two test files were already over 250 lines before this change (FX800 323, Open Design 286); both grew by 4 lines within the plan's bounds.

## Ledger coordination

This branch's ledger continues from #1049 (#1050-#1052 here). #463 PR-2's branch also continues from #1049. Whichever merges second re-chains its own entries after the other's tip at merge time, as at `a1922f6b` (#731).

## Outstanding

Independent substantiation; push of the sealed head to #682 (draft); GitHub Codex review at that head; exact-head CI; owner GO. Not a seal, merge or release.
