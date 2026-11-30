# AUDIT REPORT

**Tribunal Date**: 2026-11-30T17:50:23Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 8, sha256 687283c71e6db89174dce3839c3e505f100ca92ec885fff5f1e1f925a19f9b15)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter8.json`, which is byte-identical to `plan.json` (both sha256 c737e8ba...). The gate records `iteration` 8, `source_revision` 82ad8453 (HEAD) and `supersedes_plan_sha256` 47325c42... (iteration 7). `check_prior_artifact` resolves `plan-iter8.json` as valid.
**Baseline**: protected `main@938ed119`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `82ad8453`.
**Session**: `2026-11-26T0731-e7a823`, passed explicitly. `.qor/session/current` was not touched.
**Prior**: iteration 7 VETO V46-V51, notes N53-N61, Entry #1029, SG #367, report `AUDIT-PLAN-iter7.md`, plan copy `plan-iter7.md`. PR-1 seal VETO: Entry #1030, SG #368.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this dispatch is the Option B review. The Codex plugin is unavailable, so the audit ran in solo mode and a `codex-plugin` shortfall was emitted (412ffa60...).
**Tooling**: qor-logic 0.176.1 through `python -m qor...`, with `QOR_SKILL_ACTIVE=audit` and `QOR_MODEL_FAMILY=claude`. SDK behavior was read from the installed `FailSafe/extension/node_modules/@modelcontextprotocol/sdk` 1.32.0 `dist/cjs`. The qor-logic behavior was read from the pinned 0.176.1 wheel, extracted to a scratch directory.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 8 answers V46-V51 one by one, and each answer holds when read alone. Every new SDK citation reproduces at the stated line in 1.32.0. The wheel citations for LD33 reproduce in 0.176.1. The identity-bound generation (V46), the protocol-capture wrapper (V47), the adapter-side `tools/call` check with its closed egress table (V48), per-field redaction (V49) and the `agentFactory` seam (V50) are all grounded.

Four defects remain. Each appears only when two answers are read together, or when an answer is traced one layer deeper into the SDK or the CLI. This is the SG #367 pattern again, now between remediations.

- **V52.** The in-call refresh that V46 adds (T4.21) re-sends the same `tools/call` body after the adapter has already consumed the single-use authorization that V48 adds. The retry is therefore refused.
- **V53.** The SDK chooses the OAuth scope from the server, not from FailSafe. LD28's `qortara.mcp.read` is never enforced on registration, on authorization, or on the token response.
- **V54.** LD33's "documented decision exits" 1 and 2 are not unique to decisions. An uncaught Python exception exits 1 and an argparse error exits 2, and both map to `BLOCK`.
- **V55.** LD23 still runs `test:runtime` "on this Windows host". LD33 and Entry #1030 S3 measured that host blocking the runtime, and the runner "fails, never skips".

The owner override of the cycle-count escalation (2c8a58bf...) stands. `cycle_count_escalator.check` and `check_session_total` both return None, and the Judge does not re-escalate on cycle count.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan-iter8.json` found and valid; equals `plan.json`; `plan_sha256` = target sha |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` false |
| 0.5 escalation | None/None; owner override 2c8a58bf recorded |
| 0.6 lints | No findings from `plan_test_lint`, `plan_text_consistency_lint`, `plan_feature_tdd_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `delivery_branch_lint` or `gate_schema_freeze_lint` (0). Warnings: `plan_enumeration_lint` 1 (known "claimed 9, derived 10"); `plan_grep_lint` 28 (N70); `ci_coverage_lint` 1 (oss-sast semgrep). Pre-existing and not caused by this plan: `workspace_fragility_check` high (LD17), `plan_live_progress_lint` 65, `publication_boundary_lint` 612. `sg_closure_lint` crashed because `qor/references/doctrine-shadow-genome-countermeasures.md` is missing in this repository (a tool or host issue). |
| 0.7 spec-delta | delta-no-sections (does not apply) |
| Prompt injection | rc 0; four `<script` code-span warnings in historic `META_LEDGER.md` text, none in the plan |
| Version applicability | `validate` raises `FileNotFoundError: pyproject.toml` (Node repository); not applicable, as in earlier iterations |

### Empirical verification performed by the Judge

The SDK paths below are relative to `node_modules/@modelcontextprotocol/sdk/dist/cjs`. `package.json` gives version 1.32.0.

- **V46 refresh.** `client/streamableHttp.js:78` sends the stored token with no expiry check. `:332` is the 401 branch. `:335` is the second-401 circuit breaker ("Server returned 401 after successful authentication"). `:352` is the retry `return this.send(message)`. `:356` handles `insufficient_scope`. `client/auth.js:211` exports `auth`. With a stored `refresh_token`, `authInternal` refreshes unconditionally (`:376`, `:388 saveTokens({...newTokens, issuer})`). A refresh that is rejected with `InvalidGrantError` calls `invalidateCredentials('tokens')` and runs again (`:221-223`), falling through to `redirectToAuthorization` (`:413`). `refreshAuthorization` keeps the old refresh token when the server does not rotate it (`:932-947`). The proactive `auth()` is therefore sound, and the identity-bound generation removes the iteration-7 contradiction.
- **V47.** `client/index.js:304` calls `setProtocolVersion` only when the transport defines it. `client/stdio.js` contains 0 occurrences of it. `types.js:35` includes `2025-06-18` in `SUPPORTED_PROTOCOL_VERSIONS`, so the T4.9 fixture is admissible. `shared/protocol.js:228-231` chains a pre-set `onclose`, which confirms N54.
- **V48.** `client/streamableHttp.js:321` is `body: JSON.stringify(message)`. `shared/transport.js:100` follows a returned same-origin 3xx, so throwing on every 3xx is required. The token, registration and discovery requests go through the supplied fetch (`auth.js:558-560`, `:870-891`, `:1020-1037`). Their headers are `Content-Type`, `Accept` and `MCP-Protocol-Version`, all on the LD29 header allowlist.
- **V49.** `credentialRedaction.ts` has 18 lines. It already handles the URL-encoded form (`:14-15`) and skips values shorter than 4 characters (`:12`).
- **V50.** `addressPolicy.ts:31-44`: `203.0.113.10` lies outside every `FORBIDDEN_REMOTE` range, so `addressAllowed('public')` admits it. `guardedLookup(cls, resolve)` (`:95`) accepts the stub resolver. An `https.Agent` subclass whose `createConnection` returns a plain socket to an in-process server is a workable Node seam. TLS is the only layer replaced.
- **V51/LD33.** In the 0.176.1 wheel, `qor/scripts/governance_health.py:283` is `return 2` and `:285` is `return 1 if statuses & blocking else 0`. `qor/scripts/ledger_hash.py:667` and `:947` are `return 1 if errors else 0`. `qor/cli.py` ends with `raise SystemExit(main())` and has no exception handler, and `governance_health.main` uses `argparse`. `0xC0E90002` equals 3236495362, which is -1058471934 as a signed 32-bit value.
- **938ed119 citations, new or changed.** `addressPolicy.ts:31`, `credentialRedaction.ts:13` and `McpClientHost.ts:140/:141` reproduce. File sizes: `McpClientHost.ts` 215, `IntegrationCredentials.ts` 244, `governance.js` 427, `hub-payload-assembler.ts` 129.

### Grounds

**V52 (specification-drift): the V46 in-call refresh and the V48 single-use authorization contradict each other.**
- LD29 says the adapter "requires `params.name` and `sha256(canonicalJson(params.arguments))` to equal one pending authorization for the current generation, consumes it". T4.17 refuses "a replay of a consumed authorization".
- In SDK 1.32.0, the in-call refresh that LD28(b) keeps works like this: the first `tools/call` POST returns 401 (`streamableHttp.js:332`), `auth()` refreshes, and the SDK then calls `return this.send(message)` (`:352`). That builds a second POST with the same `JSON.stringify(message)` body (`:321`), same id, through the same adapter.
- The authorization was consumed by the first POST, so the retry fails as `qortara-egress-unauthorized`.
- T4.21's first branch ("the fake returns 401 for the old token ... the call returns the fake's result") cannot pass under LD29 as written.
- The Feature Inventory rows carry the same drift. The hosted transport row still "maps 401/403/429 to `UNAVAILABLE`", which contradicts T4.21. The hosted egress row still claims "the exact authorized bytes", the iteration-7 V48 wording. No row cites T4.25.
- Category: `specification-drift`.

**V53 (infrastructure-mismatch): the OAuth scope is chosen by the server, not pinned to `qortara.mcp.read`.**
- LD28 states scope `qortara.mcp.read` and stores it as an identity field. LD27 blocks the 403 `insufficient_scope` upscope "so the SDK's automatic scope widening never runs".
- The SDK's main scope path is `client/auth.js:299`: `resolvedScope = scope || resourceMetadata?.scopes_supported?.join(' ') || provider.clientMetadata.scope`. Here `scope` is the 401 `WWW-Authenticate` value (`streamableHttp.js:337-339`).
- That value is sent in the dynamic registration body (`auth.js:1036-1039`) and in the authorization URL that `redirectToAuthorization` opens.
- FailSafe's `clientMetadata.scope` therefore applies only when the server advertises neither. A hosted server whose protected-resource metadata lists write scopes gets a FailSafe token carrying them, stored in Secret Storage under an identity that claims read-only.
- Nothing checks the value. The LD29 registration row lists `scope` as a field without bounding it. T4.25 tests only an "extra field". The plan never checks the authorization URL's `scope` before opening the browser, or the token response's `scope`.
- Category: `infrastructure-mismatch` (SDK behavior not read), with an L3 least-privilege consequence.

**V54 (infrastructure-mismatch): LD33's decision exits are not unique to decisions.**
- LD33 maps `governance-health` exits 1 and 2 and `verify-ledger` exit 1 to `BLOCK` as "documented decision exits". It asserts "any other exit ... is `ERROR`".
- In 0.176.1, `qor/cli.py` dispatches through `raise SystemExit(main())` with no exception handler. CPython exits 1 on any uncaught exception, for example an unreadable or undecodable ledger, or a module import failure in a runtime damaged after the activation check. `governance_health.main` and the CLI use `argparse`, which exits 2 on a usage error.
- Each of these is reported as a governance decision (`BLOCK`, "missing/incomplete" or "damaged"). That is the false-decision class V51 rejected.
- T4.23 asserts only exit-code mapping and has no traceback case.
- The CLI offers witnesses that would separate the two cases: `governance-health --format json` returns `overall` and `findings` (`governance_health.py:306-316`), and `verify-ledger` prints `FAIL Entry`/`post-anchor` lines. The plan does not require either.
- Category: `infrastructure-mismatch`.

**V55 (specification-drift): the real-runtime test host is the host LD33 says cannot run the runtime.**
- LD23 (unchanged) says the `*.runtime.cjs` cases run "locally at the exact head of each PR on this Windows host". The runner "fails, never skips" when no verified runtime runs.
- LD33 records that this host enforces Smart App Control and blocks `python311.dll` (exit `0xC0E90002`). Entry #1030 S3 reproduced the block: the local probe fails 10 of 13 steps.
- N59 moved only the Phase 4 D4 evidence to the offline Hyper-V VM. LD23 still names this host for T1.6, T1.10, T3.3, T2.7 and `embeddedProviderReal.runtime.cjs`. Phase 2 D4 requires T2.1-T2.10 to pass, which includes T2.7. The Feature Inventory rows still say "(`test:runtime`, local)".
- PR-2 and PR-3 therefore have Definition of Done clauses the named host cannot produce. SG #368 says to avoid exactly this ("write host-dependent DoD clauses with a fallback evidence path ... accepted in advance").
- Category: `specification-drift`.

### Prior ground dispositions

| Ground | Disposition |
|---|---|
| V46 | Closed as specified: identity-bound generation, a 401 is not a generation event, proactive `auth()`, verified as above. The new interaction with V48 is V52. |
| V47 | Closed. The wrapper is the one protocol source for both surfaces. See N62 and N63. |
| V48 | Closed in placement and enumeration. The scope value is open (V53), and so is the refresh replay (V52). |
| V49 | Closed. `redactValues` takes per-field values, and T4.22 covers a lone, a URL-encoded and a `Bearer` token. |
| V50 | Closed. The seam keeps the origin, scheme, address, redirect, cap and body checks on the tested path, and the wiring test asserts no `ca`, `rejectUnauthorized` or `createConnection`. |
| V51 | The policy block is closed (`UNAVAILABLE`, T2.10, T4.23, Feature Inventory row). Decision-exit uniqueness is open as V54. |
| V1-V45 | Not regressed. Iteration 8 changes only the iteration header, the iteration history, LD25-LD30, the new LD33, the Phase 2 readiness text and T2.10, the Phase 4 Affected Files and tests, D4 text, CI Commands and three Feature Inventory rows. |

### Note dispositions (N53-N61)

- N53, N60, N61: accepted.
- N54: answered (LD25 e). The wrapper ordering is still unstated (N62).
- N55: answered. The adapter throws on every 3xx.
- N56: answered with `governance-provider-tile.js` and T4.24. `governance.js` (427 lines) gets a call-site edit only (LD21).
- N57: answered with the per-surface call lock.
- N58: answered in the plan text. The `plan-iter8.json` `ci_commands` field is still stale (N67).
- N59: answered for Phase 4 D4 only. LD23 is not answered (V55).

### Audit Results

| Pass | Result |
|---|---|
| Security (L3) | VETO through V53 (over-broad stored credential). No placeholder auth, no hardcoded secret; PKCE and `state` are checked; no browser opens outside activation. |
| OWASP | A01/A04 least privilege: V53. A04 fail-closed holds (V52 fails closed, V54 fails non-ALLOW). No injection or deserialization surface. |
| Ghost UI | PASS. The tile and readiness line are driven by payload fields from `route(...)` and `embeddedRuntime.ts`. |
| Section 4 Razor | PASS. The new files `protocolCaptureTransport.ts` and `governance-provider-tile.js` are small and single-role. `credentialRedaction.ts` grows from 18 lines to roughly 30. `governance.js` gets a +2 call-site edit. `McpClientHost.ts` keeps its declared escape. See N66 on `qortaraHostedFetch.ts`. |
| Self-application (#463/#668/#679) | PASS. No competing engine; mutations stay unroutable (LD31, T4.12). |
| Test Functionality | VETO through V52: T4.21's in-call branch is infeasible under LD29. T2.10, T4.22-T4.25 and the rest of T4.21 invoke their units and assert outputs. T4.23 has no traceback case (V54). |
| Feature Test Coverage | VETO through V52: two hosted rows describe superseded behavior, and no row cites T4.25. |
| Dependency | PASS. No new package. |
| Macro-Level Architecture | PASS. |
| Infrastructure Alignment | VETO: V53, V54. |
| Plan-internal consistency | VETO: V52, V55. |
| Filter-Stage Ordering | PASS for admission (connect, capture, paged catalog, pins, publish) and the per-call order, except the V52 retry. |
| Orphan Detection | PASS. `protocolCaptureTransport.ts` is reached from `McpClientHost`, the tile from `governance.js`, `redactValues` from `providerMessage` and the Qortara paths. |
| Execution-Continuity | Does not apply. |

### Owner decision 13 conformance

Items 1, 2, 4, 5, 6 and 7 are satisfied as in iteration 7. Item 4 now includes the protocol pin, through LD25(f). Item 3 (V4 concrete transport, auth, custody and egress) is satisfied except for V52 and V53.

### Required actions (Governor: amend plan text, re-run `/qor-audit`)

1. **V52.** Make the authorization survive the SDK's same-message 401 retry, for example by consuming it on a non-401 response or binding it to the JSON-RPC id. Keep T4.17's replay refusal for a different id, generation or body. Correct the two hosted Feature Inventory rows and add T4.25 to one of them.
2. **V53.** Pin the scope. Refuse a registration body, authorization URL, or token response whose `scope` is not exactly `qortara.mcp.read`, before any browser opens or any write to Secret Storage. Add these cases to T4.25 and T4.14.
3. **V54.** Require a decision witness alongside the exit code, for example `governance-health --format json` `overall`/`findings` and `verify-ledger` result lines, and classify everything else as `ERROR`. Add a traceback exit 1 and a usage exit 2 to T4.23.
4. **V55.** Name a `test:runtime` host that can run the unsigned runtime (for example the offline qualification VM), or an owner-accepted alternative, in LD23, Phase 2 and Phase 3 D4 and the Feature Inventory rows.

### Non-blocking notes

- **N62.** LD25(e) and (f) together: the teardown `onclose` must be set on the wrapper, the object passed to `client.connect`. The wrapper must take over the inner transport's callbacks when it is constructed. Otherwise the SDK chains the wrong handler (`protocol.js:228`). State this.
- **N63.** `Client.connect` skips `initialize` when `transport.sessionId` is defined (`client/index.js:282-284`). A reconnect that reuses a session id gets `protocolVersion` undefined and fails closed as `qortara-protocol-unknown`. LD30 reconnect should name a fresh transport.
- **N64.** `fetchWithCorsRetry` (`auth.js:558-575`) turns a `TypeError` thrown by fetch into a retry without headers, and then into "metadata absent", which leads to fallback discovery. Adapter refusals should not be `TypeError`.
- **N65.** For an issuer with a path, OIDC discovery builds `<path>/.well-known/openid-configuration` (`buildWellKnownPath`, `prependPathname`). The LD29 "`/.well-known/` paths only" rule would refuse it, which fails closed. Name the exact path set.
- **N66.** `qortaraHostedFetch.ts` now holds about 11 checks plus the 8-row egress table and the header allowlist. It may exceed 250 lines. LD21 binds; declare the split in the PR-3 plan.
- **N67.** The `ci_commands` field in `plan-iter8.json` still lists `package-target.cjs win32-x64` without `--with-runtime` and `validate-vsix ... win32-x64`. Only the plan text was corrected for N58.
- **N68.** The iteration-7 V4 history line still says "authorized per call against the exact request bytes". This is history text and does not block.
- **N69.** The Documentation Drift below blocked the PR-1 seal (#1030 S1/S2, SG #368). The program plan carries the same `doc_tier: system` and terms, so it will block the PR-2 to PR-4 seals unless resolved.
- **N70.** `plan_grep_lint` gives 28 warnings. Two are new false positives: the shortened SDK path at `streamableHttp.js:78` and the wheel member path, both reproduced by hand above. The rest match N53.
- **N71.** LD33 classifies `EACCES`/`EPERM` as a policy block even when the cause is an ordinary permission error. The result is non-ALLOW, but the reason text may mislead.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory at audit; this hard-blocks at /qor-substantiate. See N69.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V52-V55 and re-run `/qor-audit` as iteration 9. `/qor-implement` is not authorized for Phases 2-5 under this program plan. PR-1 remains governed by its own plan (Entries #1027 and #1030).
