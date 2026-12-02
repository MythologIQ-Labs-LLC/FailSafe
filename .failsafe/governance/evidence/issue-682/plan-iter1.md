# Plan: #682 shared MCP admission correction for McpClientHost (atomic admission, generation-owned teardown, strict discovery opt-in, bounded calls)

**change_class**: feature
**doc_tier**: standard
**iteration**: 1
**Risk Grade**: L3 (changes the shared trust and lifecycle path every MCP stdio integration uses: when a server's tools become callable, when a session is torn down, and whether a late or revoked response can be returned)
**Baseline**: protected `main@d851947c` (Merge #740, PR-1; tree `306edba6`). The #682 branch head `19208d70` contains it and adds only the prospective pilot plan.
**Branch**: `plan/v610-668-qortara-native-status-pilot` (worktree `.failsafe/worktrees/pr682`)
**Issues**: #682, #668, #463; prerequisite named by the #463 program plan (iteration 13, PASS #1042) LD25 for PR-3
**terms**:
- term: admitted MCP session
  home: FailSafe/extension/src/integrations/mcp/McpClientHost.ts

**boundaries**:
- limitations: a deadline or abort stops FailSafe waiting and discards the result; it does not prove the server stopped work it already started; strict discovery reads one `tools/list` page and refuses any `nextCursor` rather than paginating (enough for the first strict consumer, which declares few tools); the legacy discovery behaviour of Bicameral and Open Design (a failed `tools/list` leaves them connected with no capabilities) is kept because their contracts permit it; real-SDK evidence uses a local stdio fixture server, not a third-party server
- non_goals: any Qortara adapter, status pilot activation, routing, provider interface or hosted transport (the #463 PR-3 plan and the prospective #682 pilot plan); the program plan's LD25 (c) remote transport option; catalog pins and schema digests against a reviewed contract (program LD26, PR-3); widening any consumer allowlist or restoring an Open Design write approval path (#481); changing Bicameral or Open Design public APIs; release, signing or packaging changes (the PR-1 release block stays)
- exclusions: none

## Iteration history

Iteration 1 (this document) separates the shared MCP security correction from Qortara provider activation, as the owner directed for the case where Qortara distribution qualification is unavailable (it is: the #668 gate-1 decision is open). Its requirements come from the prospective pilot plan's "Required shared-host admission correction" section and QST-28..36 (`plan-v610-668-qortara-native-status-pilot.md`), and from the #463 program plan's LD25 (a), (b), (d), (e) and (f), which name what PR-3 needs from this correction. Its starting implementation is the tested candidate retrieved from #682 comment 7332357299 (archive sha256 `ee5432f7b8764fe9c160455473ca530ef2a5ed79fb1976d08856341cac0db1cd`, patch `830d3ccdaaaa3a50e382ac81e0a5cdc3208bfeea97e1c92ced9cd051a7d1aad0`, candidate `McpClientHost.ts` sha256 `d0ff58c444b0220a4183a0d8691bf214c2081e0cbd21d11b53aa0689771d5ed6` LF-normalized). Re-run on 2026-12-02 with the repository's TypeScript: 6 pass and 10 fail against the original `McpClientHost.ts` (blob `16838352`), 16 pass against the candidate. The candidate's README lists four gaps this plan closes: bounded handshake, list and assertion deadlines; real SDK close ownership; strict declaration validation with pagination refused; generation-safe calls.

## Open Questions

None blocking. The strict-discovery bounds (LD4) are set here and may be tightened by the PR-3 plan for the Qortara catalog.

## Owner decisions

1. Owner directive (2026-12-02): "Execute the shared MCP admission correction for FailSafe #682 at head 19208d70. Codex independent review completed with no major findings. Retrieve the existing tested implementation from comment 7332357299. Complete native plan registration and audit, then integrate the correction into production source. Execute the actual MCP SDK regression tests, existing consumer tests and native substantiation. Coordinate ledger ownership with the active PR-2 session. Do not duplicate work, expand scope or introduce another prototype. If Qortara distribution qualification remains unavailable, separate the shared MCP security correction from provider activation through the existing governed plan. Progress toward a legitimate merge."
2. Owner directive (2026-12-02, earlier): reuse the tested source patch and regression harness from #682 comment 7332357299 and integrate it against the current audited requirements, "preserving existing Bicameral and Open Design security behavior".
3. #463 program decisions that bind here: 9 (the release block stays), 10 (one audited plan per PR; this is the #682 lane's own plan), and 20 with LD34 (verified usage-exhausted failover exists only in PR-3; this correction adds no routing and no failover).

## Ledger coordination

This lane writes its governance records (plan and audit gates, ledger entries, Shadow Genome) on its own branch while #463 PR-2 does the same on `feat/463-pr2-embedded-consumption`. Both branch from `d851947c`, so both append entries after #1049 with overlapping numbers. Whichever merges second re-chains its own entries after the other's tip at merge time, as the repository already does (`git log -1 --format=%s a1922f6b` -> `merge(main): take #739 (33e8262b) and re-chain #731 governance entries after it (LD8 round 2)`), and records the re-chain in its evidence folder; neither lane edits the other's entries.

## Locked decisions and evidence

- **LD1 (atomic admission, program LD25 (a))**: today the client is published before discovery and assertion (`git show d851947c:FailSafe/extension/src/integrations/mcp/McpClientHost.ts | grep -n 'this.client = client;'` -> `140:`; `grep -n 'await this.fetchCapabilities(client);'` -> `148:`; `grep -n 'await this.opts.postConnectAssertion(client);'` -> `154:`), so a second `connect()` returns early (`grep -n 'if (this.client) return;'` -> `115:`) and `callRaw` can dispatch (`grep -n 'const raw = await this.client.callTool({ name, arguments: args });'` -> `200:`) to a server that later fails admission. After the change, each connect attempt builds a private session `{ generation, client, transport, declarations, capabilities, protocolVersion, admitted: false }`; concurrent `connect()` callers share the one pending promise before admitted state is considered; the session is published (one synchronous assignment, no `await` between the final generation check and the assignment) only after `client.connect`, discovery (LD4), protocol capture (LD3) and `postConnectAssertion` all succeed for the same current generation. Until then `isConnected()` is false, `getCapabilities()` returns an empty set, and `callRaw` throws the consumer's not-connected message. `postConnectAssertion(client, admission)` receives the private client and a frozen `admission = { protocolVersion, declarations, capabilities }` (defensive copies); its first parameter stays the client, so Bicameral's existing hook (`git show d851947c:FailSafe/extension/src/integrations/bicameral/BicameralMcpClient.ts | grep -n 'postConnectAssertion: (client) => { assertBicameralProtocolFloor(client); },'` -> `86:`) is unchanged. Any failure closes only that attempt's client and clears only ownership that still matches it.
- **LD2 (generation-owned teardown, program LD25 (e))**: a monotonic host-owned generation increments on every `disconnect()`, idle disconnect and external close, and is never reused. Invalidation is synchronous (the session is detached and the generation bumped) before any `await` on close, including while `initialize` is pending. Late completions of connect, discovery or assertion for an old generation close their own client and cannot publish. The teardown handler is assigned as `onclose` on the transport object passed to `client.connect` (the LD3 wrapper) before that call, so the SDK chains it (`node_modules/@modelcontextprotocol/sdk/dist/cjs/shared/protocol.js` in the locked 1.32.0, `git show d851947c:FailSafe/extension/package-lock.json | grep -n '"version": "1.32.0",'` -> `1185:`; `grep -n 'const _onclose = this.transport?.onclose;'` -> `228:`) instead of replacing it as today (`grep -n 'transport.onclose = () => {'` -> `141:`). The handler acts only if its session is still the current one, so an old close, `finally` or idle callback cannot clear or close a replacement. The idle scheduler's in-flight count and timer belong to the session: each session owns an `IdleScheduler` (`git show d851947c:FailSafe/extension/src/integrations/mcp/idle-scheduler.ts | grep -n 'export class IdleScheduler'` -> `23:`), cancelled when the session is invalidated; `idle-scheduler.ts` itself is unchanged. Each owned session is closed exactly once.
- **LD3 (protocol capture, program LD25 (f))**: NEW `integrations/mcp/protocolCaptureTransport.ts` wraps every stdio transport before `client.connect`. It forwards `start`, `send`, `close`, `sessionId` and the `onmessage`, `onclose` and `onerror` callbacks to the inner transport, and implements `setProtocolVersion(v)`, recording `v` and forwarding it when the inner transport has the method; the SDK passes the negotiated version only through that method (`node_modules/@modelcontextprotocol/sdk/dist/cjs/client/index.js` in 1.32.0 lines 303-304, `if (transport.setProtocolVersion) {` / `transport.setProtocolVersion(result.protocolVersion);`). The captured version goes into `admission.protocolVersion`; strict mode (LD4) refuses an undefined version. It exposes no other `Transport` member.
- **LD4 (discovery: legacy default, strict opt-in, program LD25 (b))**: today a failed or non-array `tools/list` becomes an empty capability set (`grep -n 'this.capabilities = new Set();'` -> `176:`, `178:`). Default mode (every existing consumer) keeps that behaviour and FX800 case 6 unchanged. A new option `requireCapabilities: true` makes discovery strict: `listTools` throwing, a missing or non-array `tools`, a non-empty or malformed `nextCursor` (pagination is refused, not implemented), any duplicate name, a tool without a non-empty string name or with a non-object `inputSchema`, more than 128 tools, or a serialized declaration list over 256 KiB fails the attempt (fail-closed teardown, LD1). Strict mode passes the validated declarations (name, description, inputSchema) to the assertion; it never turns a failed assertion into success and never widens what a consumer may call: `preCallGate` stays the consumer's allowlist.
- **LD5 (bounded admission)**: `client.connect(transport, { timeout })`, `client.listTools(undefined, { timeout })` and the assertion run under per-phase deadlines (options `connectTimeoutMs`, `listTimeoutMs`, `assertionTimeoutMs`, defaults 15000, 10000 and 10000 ms) enforced twice: through the SDK request `timeout` option where the SDK accepts one (`grep -n 'async connect(transport, options)'` in `client/index.js` -> `278:`; `async listTools(params, options)` -> `558:`) and through a host monotonic deadline (`performance.now()` based race) that also covers the assertion. A phase past its deadline fails the attempt; its late completion is closed and discarded (LD2).
- **LD6 (generation-bound calls, program LD25 (d))**: `callRaw(name, args, options?: { signal?: AbortSignal; timeoutMs?: number })`. Order: `preCallGate(name)` first, as today (precedence kept); then capture the admitted session and its generation, or throw the not-connected message; then an optional async `authorizeCall(name, args, signal)` hook (no consumer sets it in this change; the #682 pilot and PR-3 use it), followed by a generation recheck; then `session.idle.beginCall()` and `client.callTool({ name, arguments: args }, undefined, { signal, timeout })` with a host monotonic deadline (default 30000 ms when `timeoutMs` is absent); then a generation recheck before `runtimeGuard` and again before returning. A generation change at any check discards the result with `${errorPrefix} session changed during call` and returns nothing from the old session; `endCall` runs on the owning session's scheduler only. Arguments are not re-read after authorization (the same object reference is passed). No implicit retry. `runtimeGuard` keeps its place before `isError` interpretation, and the 200-character cap on upstream error detail stays.
- **LD7 (consumers preserved)**: `BicameralMcpClient.ts`, `protocol-floor.ts`, `OpenDesignMcpClient.ts` and `OpenDesignMcpAllowlist.ts` are not changed. Open Design's unconditional refusal stays: both `executeApprovedCreateArtifact` and `callRaw('create_artifact', ...)` throw before any transport dispatch (`git show d851947c:FailSafe/extension/src/integrations/open-design/OpenDesignMcpClient.ts | grep -n "throw new Error('WRITE_TOOL_NOT_APPROVED"` -> `104:`, `120:`), and a test proves zero `callTool` calls on both paths, including a claimed approval argument. Bicameral's protocol floor runs as its `postConnectAssertion`, now before publication.
- **LD8 (Razor and file split)**: `McpClientHost.ts` is 215 lines today; the candidate is 220 before the LD4-LD6 additions, so the logic is split: NEW `integrations/mcp/mcpSession.ts` (session record, generation counter, owned close and idle per session), NEW `integrations/mcp/mcpDiscovery.ts` (legacy and strict `tools/list` validation, LD4 bounds), NEW `integrations/mcp/protocolCaptureTransport.ts` (LD3), NEW `integrations/mcp/mcpDeadline.ts` (monotonic deadline race used by LD5 and LD6). Each file at most 250 lines, functions at most 40 effective lines, nesting at most 3, no nested ternaries. `integrations/mcp/index.ts` re-exports only what consumers already import plus the new option types.
- **LD9 (evidence)**: the 16 candidate cases are ported to the repository's Mocha suite format and run red against the `d851947c` host before the change and green after; the existing FX800 cases 1-15 keep passing except case 13, which now asserts the assertion's second argument and that public capabilities are empty while the assertion is pending. Real-SDK behaviour is proven against a local stdio fixture server spawned through the locked SDK (no mock client): initialize, list, close, abort and timeout. Bicameral and Open Design suites run unchanged plus the LD7 refusal test. All run under vscode-test (`git show d851947c:FailSafe/extension/scripts/test-file-discovery.cjs | grep -n 'const TEST_FILE_RE'` -> `18:`, `.test.ts` files go to the extension-host runner). The development host enforces Smart App Control; the fixture server runs on the signed Node that runs the tests, so no unsigned binary is involved.

## Phase 1: shared host correction

### Affected Files

- `FailSafe/extension/src/integrations/mcp/McpClientHost.ts` - LD1, LD2, LD5, LD6 orchestration; at most 250 lines
- `FailSafe/extension/src/integrations/mcp/mcpSession.ts` - NEW (LD2, LD8)
- `FailSafe/extension/src/integrations/mcp/mcpDiscovery.ts` - NEW (LD4)
- `FailSafe/extension/src/integrations/mcp/protocolCaptureTransport.ts` - NEW (LD3)
- `FailSafe/extension/src/integrations/mcp/mcpDeadline.ts` - NEW (LD5, LD6)
- `FailSafe/extension/src/integrations/mcp/index.ts` - option type exports
- `FailSafe/extension/src/test/integrations/mcp/McpClientHost.test.ts` (319 lines; FX800) - case 13 updated (LD9), net delta at most +6
- `FailSafe/extension/src/test/integrations/mcp/McpClientHost.admission.test.ts` - NEW: the 16 ported cases and QST-28..34, QST-36
- `FailSafe/extension/src/test/integrations/mcp/McpClientHost.sdkStdio.test.ts` - NEW: QST-35 real-SDK cases
- `FailSafe/extension/src/test/integrations/mcp/admission-mcp-server.ts` - NEW fixture server on the locked SDK's stdio server; behaviour chosen by an environment variable (normal, slow list, slow tool, `nextCursor`, duplicate tool, close mid-call), at most 120 lines
- `FailSafe/extension/src/test/integrations/open-design/OpenDesignMcpClient.test.ts` (FX722) - one added case: both `create_artifact` entry points, with and without a claimed approval, reject with `WRITE_TOOL_NOT_APPROVED` and make zero `callTool` calls
- `qor/references/glossary.md` - one entry, `admitted MCP session` (home `FailSafe/extension/src/integrations/mcp/McpClientHost.ts`)
- `docs/FEATURE_INDEX.md` - rows per Feature Inventory Touches
- `.failsafe/governance/plans/plan-v610-668-qortara-native-status-pilot.md` - addendum recording the split (plan text only)

### Changes

Port the candidate's session and admission structure into `McpClientHost.ts` and `mcpSession.ts`, then add LD3-LD6. Order: tests first (ported cases red on the baseline host), then `mcpDeadline.ts` and `protocolCaptureTransport.ts` with their unit cases, then `mcpDiscovery.ts`, then the host and session, then the real-SDK fixture and suite, then the Open Design refusal case.

### Unit Tests

- `McpClientHost.admission.test.ts`:
  - A1-A16: the 16 candidate cases (pending assertion not public and concurrent connect shares refusal; assertion receives private defensive capabilities; disconnect during handshake, listTools and assertion revokes late success; stale transport close cannot revoke a new session; an old in-flight response cannot gain authority after reconnect; legacy degraded discovery; strict discovery failure with retry; handshake rejection closes and permits retry; SDK close callback stays functional; preCallGate precedence; runtimeGuard before error interpretation; error detail cap; one spawn for parallel connects; defensive capabilities after connection)
  - QST-28 held assertion with a second connect and a public call, then rejection: both callers get the rejection and no call dispatches
  - QST-29 disconnect during initialize, discovery and assertion, each delayed promise released afterwards: nothing published, own attempt closed once
  - QST-30 old close, `finally` and idle callbacks after a new generation is admitted: the new session and its in-flight count are untouched
  - QST-31 strict mode with throwing, non-array, malformed, `nextCursor`, duplicate and oversized discovery: every case refused, no partial admission
  - QST-32 disconnect while `authorizeCall` is pending, then reconnect: the original call never dispatches
  - QST-33 disconnect during the call and during `runtimeGuard`: the late result is discarded with the session-changed error
  - QST-34 delayed deadline, abort signal and a stale idle timer with concurrent calls: no late success, `endCall` balanced on the owning scheduler
  - QST-36 the host never routes or retries: a refused or timed-out call makes exactly one `callTool` attempt
  - D1 `mcpDeadline` rejects at the deadline even when the timer fires late, and never resolves after rejecting
  - P1 `protocolCaptureTransport` forwards the five members and three callbacks and records `setProtocolVersion`; strict mode refuses an undefined version
- `McpClientHost.sdkStdio.test.ts` (QST-35, real locked SDK, fixture server): connect, list and call succeed and the negotiated protocol version is recorded; the fixture closing mid-call rejects the pending call through the SDK's chained close handler and the host clears that session only; a slow tool past `timeoutMs` rejects and a second call after reconnect succeeds; an aborted signal rejects; strict mode against the `nextCursor` and duplicate behaviours refuses admission
- `McpClientHost.test.ts` case 13: the assertion's second argument carries `protocolVersion`, `declarations` and `capabilities`, and `getCapabilities()` is empty while the assertion is pending
- `OpenDesignMcpClient.test.ts`: the LD7 refusal case
- Unchanged and run: all Bicameral suites (including `BicameralMcpClient.protocolFloor.test.ts`, `BicameralMcpClient.connectRace.test.ts` and `echo-mcp-server.test.ts`), the rest of the Open Design suites, FX800 cases 1-12 and 14-15

## Definition of Done

- **D1**: every LD satisfied in source; new files within LD8; consumers unchanged (LD7).
- **D2**: the ported cases red on the `d851947c` host and green after; all Unit Tests above pass in `npm test` (vscode-test); `npm run test:node` 0 failures; `npm run compile` and `npm run lint` (0 errors); `npm run test:runner-coverage` attributes the new files.
- **D3**: implement and seal ledger entries on this branch, re-chained at merge per the ledger coordination section; glossary entry; evidence under `.failsafe/governance/evidence/issue-682/` with local paths redacted.
- **D4**: the exact-head CI on the #682 PR passes before merge evidence is presented; the PR stays draft until the seal.

**Not claimed**: any Qortara behaviour; pagination; proof that a server stopped work after an abort; installed-host qualification of a Qortara surface.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX800 | MODIFIED | `src/test/integrations/mcp/McpClientHost.test.ts` | the host publishes a session only after connect, discovery, protocol capture and assertion succeed for the current generation; case 13 sees the private admission argument and empty public capabilities while pending |
| FX722 | MODIFIED | `src/test/integrations/open-design/OpenDesignMcpClient.test.ts` | both `create_artifact` entry points reject with `WRITE_TOOL_NOT_APPROVED` and make zero transport calls, with or without a claimed approval |
| NEW (MCP admission safety) | NEW | `src/test/integrations/mcp/McpClientHost.admission.test.ts` | atomic admission, generation-owned teardown, strict discovery refusal, bounded and generation-checked calls (A1-A16, QST-28..34, QST-36) |
| NEW (MCP real-SDK lifecycle) | NEW | `src/test/integrations/mcp/McpClientHost.sdkStdio.test.ts` | against the locked SDK and a stdio fixture server: protocol capture, chained close, timeout, abort and strict discovery refusal (QST-35) |

FEATURE_INDEX row numbers for NEW entries are assigned at implementation; FX800 and FX722 are at `docs/FEATURE_INDEX.md` lines 1029 and 1025 (`git show d851947c:docs/FEATURE_INDEX.md | grep -n '^| FX800 '` -> `1029:`).

## CI Commands

- `npm run compile` (in `FailSafe/extension`)
- `npm run lint`
- `npm test` (vscode-test) - FX800, admission, real-SDK, Bicameral and Open Design suites
- `npm run test:node`
- `npm run test:runner-coverage`
- exact-head CI on the #682 PR
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-v610-682-mcp-admission.md`
