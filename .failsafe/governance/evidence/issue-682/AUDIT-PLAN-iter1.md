# AUDIT REPORT

**Tribunal Date**: 2026-12-02T04:45:22Z
**Target**: `.failsafe/governance/plans/plan-v610-682-mcp-admission.md` (iteration 1, sha256 68fb3fed9095218cb222f854ff3f7558ed047009e422db5370e190b79ef35772, committed at `03f9343d`)
**Plan binding**: gate `.qor/gates/2026-12-02T0439-1cb474/plan-iter1.json` byte-identical to `plan.json`; `check_prior_artifact` found and valid.
**Baseline audited against**: `main@d851947c` (all source citations read with `git show d851947c:<path>`); installed SDK `@modelcontextprotocol/sdk` 1.32.0 CommonJS build read from the sibling worktree's `node_modules`, read-only (this worktree has no `node_modules`).
**Session**: `2026-12-02T0439-1cb474`. `.qor/session/current` holds exactly that value.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge. This is a fresh-context subagent that did not write the plan. `audit_risk_score` returned `option_b_required: true` (high-citation-surface), and this dispatch is the Option B review. Codex is not installed on this host, so this is a solo audit. The `codex-plugin` shortfall was emitted (b78ee320...). The owner reports that a GitHub Codex review of #682 completed with no major findings. This audit did not re-verify that review.
**Step 0.5**: `check` None; `check_session_total` None.
**Lints**: governance-health 8/8 OK; `plan_iteration_status_lint` 0; prompt-injection canaries exit 0 (three pre-existing `<script` code-span WARNs in META_LEDGER, none in the plan); `plan_test_lint`, `plan_feature_tdd_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_text_consistency_lint` clean; `plan_grep_lint` 5 WARNs, all false positives (N1).
**Ledger**: `verify-ledger --post-anchor --boundary 382` post-anchor clean.

---

## VERDICT: VETO

---

### Executive Summary

The split is legitimate and the evidence base is sound. Every source and SDK citation reproduces. The candidate hash matches. The design meets most of the pilot's shared-host requirements: atomic publication, a synchronous generation bump before close, a session-owned idle scheduler, the chained SDK close handler, protocol capture, strict opt-in discovery, generation rechecks and no retry. Six plan-text grounds still block it:

- an authorization time-of-check/time-of-use gap on call arguments, which contradicts the pilot's "immutable admitted arguments";
- new default deadlines that silently tighten both legacy consumers;
- a red/green accounting that contradicts the plan's own measurement;
- missing no-fixed-sleep and real-SDK coverage commitments;
- canonical contract citations that the change will break, in files the plan does not declare;
- a duplicated Open Design test filed under the wrong feature id.

### Independent verification

- `McpClientHost.ts` at d851947c: `115: if (this.client) return;`, `140: this.client = client;`, `141: transport.onclose = () => {`, `148:`, `154:`, `176:`/`178: this.capabilities = new Set();`, `200:` callTool. File 215 lines; FX800 test 319 lines.
- SDK 1.32.0 (lock `1185: "version": "1.32.0"`): `shared/protocol.js:228 const _onclose = this.transport?.onclose;` chains onclose/onerror/onmessage; `client/index.js:278 connect(transport, options)`, `:282 sessionId` skip, `:303-304 setProtocolVersion`, `:316-318 void this.close()` on initialize failure, `:483 callTool(params, resultSchema = ..., options)`, `:558 listTools(params, options)`; `DEFAULT_REQUEST_TIMEOUT_MSEC = 60000`.
- `idle-scheduler.ts`: `IdleScheduler` with `beginCall/endCall/cancel/dispose`, so a per-session scheduler is possible without editing the file.
- Bicameral `postConnectAssertion: (client) => { assertBicameralProtocolFloor(client); }` (line 86) reads only `client.getServerVersion()`. A second argument is compatible. Consumer `callRaw(name, args)` overrides stay valid TypeScript overrides of a 3-parameter base.
- Open Design `WRITE_TOOL_NOT_APPROVED` at lines 104 and 120 is unchanged by the plan.
- The candidate `candidate.ts` hashes to d0ff58c4... after LF normalization. The README records "6 pass, 10 fail" on the original. The 16 test names match the plan's A1-A16 summary. The candidate passes a `Set` as the second assertion argument; the plan changes this to `admission.capabilities`, which is a legitimate port.
- Ledger precedent: `a1922f6b` subject is "merge(main): take #739 (33e8262b) and re-chain #731 governance entries after it (LD8 round 2)".
- FEATURE_INDEX: FX722 at line 1025 and FX800 at line 1029 are correct. FX806 is at line 1051.

### Grounds

**V1 (security-l3; Plan-text)**: LD6 inserts an async `authorizeCall(name, args, signal)` hook and then says "Arguments are not re-read after authorization (the same object reference is passed)". The caller still holds that object while the hook awaits, so the caller, or any code sharing the reference, can mutate it between authorization and `client.callTool`. The bytes that get dispatched are then not the bytes that were authorized. The pilot requires "Immutable admitted arguments/route", and program LD29 authorizes "against the exact request bytes". The hook ships in this change as the contract PR-3 and the pilot will consume. **Remediation**: amend LD6 so that the host takes an immutable snapshot of `args` before `authorizeCall`, such as a bounded structured clone that is deep-frozen or kept as canonical JSON. That one snapshot is the value passed to both the hook and `callTool`. Add a QST-32 variant that mutates the caller's object while authorization is pending and asserts that the dispatched arguments equal the authorized snapshot.

**V2 (specification-drift; Plan-text)**: LD5 and LD6 set default deadlines for every consumer: connect 15000 ms, list 10000 ms, assertion 10000 ms, and calls 30000 ms when `timeoutMs` is absent. Today Bicameral and Open Design inherit the SDK default of 60000 ms for initialize, `tools/list` and `tools/call`. Bicameral routes `ingest({ repoPath })` (`bicameralToolRoutes.ts:126`), which can be long-running. LD7 claims "consumers preserved", but nothing supports the halved call deadline or the 4-6x shorter handshake and list deadlines. The boundaries section does not list the change either. **Remediation**: give legacy mode defaults equal to today's effective SDK timeouts (60000 ms), or make the shorter deadlines strict-mode or opt-in. Otherwise, state the behaviour change as a non-preserved item with Bicameral and Open Design evidence, and add an FX800 case that asserts the legacy default.

**V3 (specification-drift; Plan-text)**: LD9 says "the 16 candidate cases ... run red against the `d851947c` host before the change and green after". D2 repeats "the ported cases red on the `d851947c` host". The plan's own iteration history (line 21) records 6 pass and 10 fail against the original. The 6 passing cases are compatibility cases (legacy degraded discovery, preCallGate precedence, runtimeGuard order, error cap, one spawn, defensive capabilities), and they cannot be red. The pilot's Qualification boundary also requires "Codex's previous six mocked probes must be red before fix and green after". The plan never identifies or maps those six probes. **Remediation**: list which ported cases must be red on baseline (the 10 security cases) and which are compatibility cases expected green on both. Map the six Codex probes to named cases, or record why they are subsumed. Make D2 match.

**V4 (coverage-gap; Plan-text)**: The pilot requires "deterministic promise barriers ... no fixed sleep race assumptions". The plan does not state that rule. It also leaves undefined how the fixture's "slow list" and "slow tool" behaviours are slow, whether they block until released or closed, or sleep a fixed time. The fixture declares a "slow list" behaviour, but no listed real-SDK case uses it. LD9 claims real-SDK proof of "initialize, list, close, abort and timeout", yet the QST-35 list has no initialize-phase case (disconnect or deadline while `initialize` is pending) and no list-deadline case. **Remediation**: state the no-fixed-sleep rule for all new suites. Define the slow behaviours as blocking until an explicit release or close signal. Add real-SDK cases for an initialize-pending disconnect or deadline and for a list deadline using the slow-list behaviour, or remove the unused behaviour.

**V5 (infrastructure-mismatch; Plan-text)**: The canonical integration contracts cite the file the plan restructures, by line and anchor, and FX1003 (`src/test/docs/integration-contracts.test.cjs`, run by `npm run test:node`, a D2 gate) requires each anchor within 3 lines. The cited lines are `docs/architecture/integrations/bicameral.md:47`, which cites `McpClientHost.ts:44-46` (`export function assertLaunchableCommand(...)`), and `docs/architecture/integrations/open-design.md:58`, which cites `McpClientHost.ts:193` (`async callRaw(name: string, args: Record<string, unknown>)`) and describes "the tool list, cached as the client's capability set". The plan changes the `callRaw` signature, moves logic into four new modules and changes capability-publication semantics. None of these contracts appears in Affected Files. **Remediation**: add `bicameral.md` and `open-design.md`, plus `docs/INTEGRATIONS.md:267` if it is restated, to Affected Files. Re-anchor the citations and restate the admission semantics there.

**V6 (infrastructure-mismatch; Plan-text)**: LD7 and Phase 1 add "one added case" proving that both `create_artifact` entry points reject with zero `callTool` calls, and file it under FX722. That case already exists: `OpenDesignMcpClient.test.ts:201-212`, "FX806 public approved-create method cannot mint its own approval (#481)", connects, calls both entry points and asserts `calls.length === 0`. The behaviour belongs to FX806 (FEATURE_INDEX line 1051), not FX722. The owner directive forbids duplication. **Remediation**: extend the existing FX806 case with a claimed-approval argument, which is the only new element. Change the Feature Inventory row to FX806 with operation MODIFIED, and correct LD7's wording.

### Notes

- **N1**: The `plan_grep_lint` WARNs (lines 140, 1185, `client/index.js:278`, 104, 18) were verified manually. Every cited line holds its quoted text. The WARNs come from several citations sharing one line.
- **N2**: Program LD26 has the Qortara assertion follow `nextCursor` for up to 8 pages. LD4's strict mode refuses any cursor. PR-3 would have to loosen or bypass strict mode, which is the opposite of the plan's "may be tightened". This is acceptable for the first slice, but record the direction.
- **N3**: LD3 says the wrapper "forwards" callbacks to the inner transport. Program LD25 (e)/N62 says the wrapper installs its own callbacks on the inner transport at construction. The ported A4 and A11 cases and FX800 case 7 fire the inner transport's `onclose`, so the implementation must use the N62 shape.
- **N4**: "Each owned session is closed exactly once" can only be a host-side count. The SDK itself calls `void this.close()` on initialize failure.
- **N5**: LD9's "signed Node" is, under vscode-test, the VS Code test binary run with `ELECTRON_RUN_AS_NODE`, following the echo fixture precedent.
- **N6**: The QST-30 description omits the pilot's "old SDK cleanup still runs". The real-SDK chained-close case covers it.
- **N7**: The scope split is legitimate: no Qortara adapter, routing, provider interface, hosted transport (LD25 c), catalog pins (LD26), allowlist widening or release change. The ledger coordination section is consistent with repository practice.
- **N8**: Section 4 Razor: the four-module split keeps each file at or under 250 lines and each function at or under 40. Ghost UI: none. Dependencies: none new. Orphans: none; every new module is imported by the host, and the fixture is spawned by its suite.
- **N9**: `npm run governance:ledger-fork` was not run because this worktree has no `node_modules`.

### Documentation Drift

Glossary: the declared term `admitted MCP session` has no entry in `qor/references/glossary.md` yet. This is expected at implement time; it is advisory now and binding at seal.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Required next action

Governor: amend plan text for V1-V6 and re-run `/qor-audit` as iteration 2.
