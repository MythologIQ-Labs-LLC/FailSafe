# AUDIT REPORT

**Tribunal Date**: 2026-11-30T17:21:04Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 7, sha256 47325c4284f3ce878c5578660b44668e42b32d02bdc97a45acbe72560a1bc88b)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter7.json`, which is byte-identical to `plan.json` (both sha256 e20c7d21...), with `iteration` 7, `source_revision` 9ba4c49e and `supersedes_plan_sha256` b438aed5... (iteration 6). `check_prior_artifact` resolves `plan-iter7.json`, valid. The plan was committed at 9ba4c49e and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `9ba4c49e`. `git diff --stat 938ed119 HEAD` is empty for `src/integrations`, `src/governance`, `src/core`, `src/shared`, `src/sentinel`, the credential command and evidence wiring, `meta-ledger-model.ts`, `package.json` and `package-lock.json`, so every LD25-LD31 citation below is the protected-main file.
**Session**: `2026-11-26T0731-e7a823` (passed explicitly; `.qor/session/current` names the PR-1 session and was left alone)
**Prior audits**: `AUDIT-PLAN-iter1.md` (V1-V10; ledger #1010, SG #352), `AUDIT-PLAN-iter2.md` (V11-V14; #1011, SG #353), `AUDIT-PLAN-iter3.md` (V15-V19; #1012, SG #354), `AUDIT-PLAN-iter4.md` (V20-V23; #1013, SG #355), `AUDIT-PLAN-iter5.md` (V24-V27; #1014, SG #356), `AUDIT-PLAN-iter6.md` (V28-V31; #1015). PR-1 plan audits gave V32-V45 (#1016-#1027).
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted (event ad2c5f26...).
**Tooling**: qor-logic 0.176.1 through `python -m qor...` (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. MCP SDK behavior was read from the installed `@modelcontextprotocol/sdk` 1.32.0 (`dist/cjs`), whose version equals `package-lock.json:1185` at `938ed119` and HEAD.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 7 records owner decision 13 accurately (decision 13, LD12, LD13, LD25-LD32, non-goals, limitations, Q8). The no-fallback rule is sound in the router: one route names one provider, and unsupported, absent, inactive, unqualified or revoked routes return `UNAVAILABLE` (T4.2-T4.4). The LD25 race is real and correctly diagnosed. Every new `git show 938ed119` citation reproduces. The hosted design is concrete, and most of it matches the installed SDK: `redirectPolicy`, `reconnectionOptions.maxRetries`, the 405 handling of the standalone GET, and OAuth requests routed through the supplied `fetch` all exist in 1.32.0.

Six design defects remain on the new hosted and provider surfaces. Each one either contradicts another part of the plan or rests on an SDK behavior the installed version does not have:

- **V46.** Token refresh can never succeed. The SDK refreshes only after a 401, and LD30 makes both the 401 and the refreshed token's Secret Storage write end the session as revoked.
- **V47.** LD26 requires the negotiated `protocolVersion`. `postConnectAssertion(client)` cannot read it in SDK 1.32.0.
- **V48.** LD29 says the transport sends the authorizer's exact bytes. The SDK re-serializes the whole JSON-RPC message itself, so that cannot happen as written.
- **V49.** The redaction LD28 relies on cannot hide tokens kept inside one JSON value.
- **V50.** The hosted tests T4.13 and T4.17 cannot reach a local fake server through the controls they test.
- **V51.** The new Smart App Control limitation says a blocked spawn is `UNAVAILABLE`. The embedded provider maps the measured block to `BLOCK` or `ERROR`.

The escalation was overridden by owner direction before this audit (event 2c8a58bf..., `orchestration_override`, "owner-directed scope change"). `cycle_count_escalator.check` and `check_session_total` both return None. The Judge does not re-escalate on cycle count.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan-iter7.json` found and valid; byte-identical to `plan.json`; `plan_sha256` = target sha |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 escalation | not fired (None/None); owner override 2c8a58bf... recorded before the audit |
| 0.6 lints | No findings from `plan_test_lint`, `plan_text_consistency_lint --check`, `plan_feature_tdd_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` or `delivery_branch_lint`. `plan_enumeration_lint` gives 1 WARN ("claimed 9, derived 10", the quoted upstream "exactly 9", a known lint artifact). `plan_grep_lint` gives 27 WARNs (N53). `ci_coverage_lint` gives 1 WARN (the unrelated oss-sast semgrep install). `workspace_fragility_check` reports high (LD17, pre-existing). |
| 0.7 spec-delta | delta-no-sections (no spec delta declared; does not apply) |
| Prompt injection | rc 0; three `<script` code-span WARNs in historic `META_LEDGER.md` text, not in the plan |
| Version applicability | `validate` raises `FileNotFoundError: pyproject.toml` (a Node repository; no Python version source). Recorded as not applicable, as in earlier iterations. |

### Empirical verification performed by the Judge

- **LD25.** `McpClientHost.ts` at 938ed119 has 215 lines. In order: `:115 if (this.client) return;`, `:140 this.client = client;`, `:148 await this.fetchCapabilities(client);`, `:154 await this.opts.postConnectAssertion(client);`, `:176`/`:178 this.capabilities = new Set();`, `:197` the not-connected throw, `:200 this.client.callTool(...)`, and `:47` the `.exe` refusal. The race is real: `isConnected()` and `callRaw` see the client before admission. SDK `Client.callTool(params, resultSchema?, options?: RequestOptions)` takes `signal` and `timeout` (`client/index.d.ts:431`, `shared/protocol.d.ts:71-77`), so (d) is sound.
- **LD26.** `intentDecision.ts:79 canonicalJson` and `OpenDesignMcpClient.ts:74 preCallGate` reproduce. `client/index.d.ts` exposes `getServerVersion()` (line 163) and no negotiated-protocol getter. `client/index.js:303-304` passes the negotiated version only to `transport.setProtocolVersion` when present. `StdioClientTransport` has no `setProtocolVersion`; only `StreamableHTTPClientTransport` does (`streamableHttp.d.ts:171-172`).
- **LD27.** `streamableHttp.d.ts:91 redirectPolicy?: 'same-origin' | 'follow'`. With `same-origin`, the SDK sends `redirect: 'manual'` and follows same-origin 3xx itself (`streamableHttp.js:107-108`). OAuth goes through `fetchFn: this._fetchWithInit` built from `opts.fetch` (`:37`, `:61`, `:292`, `:344`) or `this._fetch` (`:374`). A 405 on GET is tolerated (`:120`). `maxRetries` is honored (`:158-161`). `addressPolicy.ts:95 guardedLookup` and `:64 addressAllowed` reproduce; `FORBIDDEN_REMOTE` covers 10/8, 172.16/12, 192.168/16, 127/8, 169.254/16, 100.64/10, `fc00::/7` and `fe80::/10`. `llmTransport.ts:7` reproduces.
- **LD28.** Line counts and citations reproduce: `VscodeSecretStore.ts:19` (29 lines, `onDidChange` at :26 over `secrets.onDidChange`), `credentialRegistry.ts:63` (83 lines), `credentials-command.ts:52`, `credentialMigration.ts:157`, `integrationEvidenceWiring.ts:55`, `IntegrationCredentials.ts:195` (244 lines). `credentialRedaction.ts:11-15` replaces each `knownValues()` entry as a whole string (`out.split(v)`).
- **LD29-LD31.** `llmEgressAuthorizer.ts:100` (`modal: true`) and `meta-ledger-model.ts:39` reproduce. The SDK POST body is `JSON.stringify(message)` of the full JSON-RPC message (`streamableHttp.js:321`).
- **SDK refresh.** `_commonHeaders` (`streamableHttp.js:74-79`) sends the stored `access_token` without checking expiry. A refresh happens only inside the 401 branch (`:328-349`: `auth()` -> `refreshAuthorization` -> `saveTokens` -> `this.send(message)` retry).
- **Smart App Control.** `IMPLEMENTATION-PR1-iter11.md:34-35` records Code Integrity 3077 blocks of the extracted runtime's `python311.dll` and `launchers\qor-logic.exe`; probe steps exit `0xC0E90002`.
- **#682 head 89962fd8.** The plan file `plan-v610-668-qortara-native-status-pilot.md:94,115` (QST-27) requires the negotiated protocol to match. No source at that head reads it.

### Grounds

**V46 (specification-drift): hosted token refresh contradicts session revocation.** LD28 says "Token refresh through the stored refresh token is allowed during a call; a failed refresh is `UNAVAILABLE`." LD30 increments the generation on "any Secret Storage change to `qortara.hostedSession` (through `ISecretStore.onDidChange`...)" and on "a 401 or 403 from the hosted server", and a mismatch "marks the session revoked; it is never retried automatically". In SDK 1.32.0 the only refresh path starts with a 401 on a POST (`streamableHttp.js:328-349`). `_commonHeaders` never refreshes ahead of time. `saveTokens` then writes the one Secret Storage value, and VS Code fires `onDidChange` for this window's own write. Both events bump the generation, so the post-response check returns `qortara-session-stale` and the session is revoked. Every access-token expiry therefore ends the hosted session, and recovery needs a browser re-activation. LD28's allowed refresh is unreachable as a successful outcome. T4.14 tests only the failure branches, and T4.20 never separates an own-window write from a foreign one. Category: `specification-drift`.

**V47 (infrastructure-mismatch): the negotiated protocol version has no source in the admission hook.** LD26 requires "the negotiated `protocolVersion` equal to the pinned one" inside the Qortara `postConnectAssertion`, and T4.11 refuses a wrong one. `McpClientHostOptions.postConnectAssertion` receives only `client: Client` (`McpClientHost.ts` options). SDK 1.32.0 `Client` has no negotiated-version getter. It passes the value only to `transport.setProtocolVersion`, which `StdioClientTransport` (the native surface) does not implement. The plan names no capture mechanism in LD25, LD26 or the Affected Files, such as a transport wrapper or a hook argument. Category: `infrastructure-mismatch`.

**V48 (infrastructure-mismatch): "the transport sends those bytes" is not how the SDK sends.** LD29 has `qortaraEgress.ts` fix the bytes (`JSON.stringify` of the validated object), record their sha256, and says "the transport sends those bytes, not a re-serialized object". The call path is `McpClientHost.callRaw(name, args)` -> `client.callTool({ name, arguments })`. The SDK builds a JSON-RPC message (`jsonrpc`, `id`, `method`, `params`) and serializes it itself (`streamableHttp.js:321`). The authorized bytes are therefore never what is sent. T4.17's "received body sha256 equals the receipt's" cannot hold for a body that carries a per-request `id`, unless the check moves into the fetch adapter, and the plan does not place it there. LD29 also lists only route fields. It does not list or bound the protocol messages that also leave the machine: `initialize` (clientInfo, capabilities), `tools/list`, `qortara_capabilities`, and the dynamic-registration client metadata (redirect URI, client name). Decision 13(3) asks for a concrete data-egress design. Category: `infrastructure-mismatch`.

**V49 (security-l3): the cited redaction does not cover the stored token.** LD28 keeps "tokens and the registered client information" as one JSON value. It says the values "pass through the existing `credentialRedaction` before any message". `providerMessage` (`credentialRedaction.ts:11-15`) replaces each `knownValues()` entry as a whole string. An `access_token` or `refresh_token` appearing alone in an SDK or server error text is a substring of the stored JSON, so it is never matched. `readAll` (`IntegrationCredentials.ts:113-125`) also loads only `CREDENTIALS` keys. T4.16 asserts only that "a stored value", the whole JSON, never appears, so it would pass with a leaked token. Category: `security-l3`.

**V50 (test-failure): the hosted transport tests cannot run as declared.** T4.13 and T4.17 use a "fake HTTP server on a stub resolver; no network". They assert a 302 returned without a second request, the 1 MiB and deadline aborts, and the body received by the server. LD27's adapter refuses `http:`, checks every resolved address with `guardedLookup('public')`, refuses loopback and RFC 1918 addresses (`FORBIDDEN_REMOTE`), and keeps TLS at Node defaults. A local fake server can be reached only on a loopback or private address and needs a certificate the default store does not trust. The existing `llmTransport.test.ts` precedent works only because it tests the `loopback` class over `http`. The plan declares no seam that injects the request primitive or the agent without bypassing the guarded controls. Without one, the positive assertions cannot be produced, and a seam that bypasses the controls would test a different path. Category: `test-failure`.

**V51 (specification-drift): the Smart App Control limitation contradicts the embedded provider mapping.** The new limitation says that until signing "a blocked spawn must surface as `UNAVAILABLE`, never as a fallback, and PR-2's readiness panel must name the policy block". Phase 4 `embeddedQorProvider.ts` maps "exit 0 -> `ALLOW`, non-zero -> `BLOCK`, spawn failure -> `ERROR`". The measured block shows up as process exit `0xC0E90002`, so the mapping reports `BLOCK`: a false governance decision, such as "ledger damaged". A blocked `CreateProcess` on a launcher would report `ERROR`. Neither result is `UNAVAILABLE`. No Phase 2 or Phase 4 test, and no Feature Inventory row, covers the policy-block classification or the readiness text. Category: `specification-drift`.

### Prior ground dispositions

- V1-V27: not regressed. Iteration 7 changes only the header, the boundaries, the iteration history, the Open Questions, decision 13, LD12, LD13, LD25-LD32, Phase 4, the Phase 5 Q8 row, the Definition of Done and the Feature Inventory. Every other paragraph is byte-unchanged from iteration 6.
- V28-V31: answered in the PR-1 plan (iteration 10 PASS #1025, iteration 11 PASS #1027) and implemented at 77978fc2/84eb4d64. Phase 1 here is superseded by that plan (owner decision 10). Accepted.
- V4 (reopened by owner decision 13): partly closed. The transport (LD27), custody location (LD28), consent and routing (LD13, LD29) and the admission-before-publication fix (LD25) are concrete and grounded. V46, V48 and V49 remain open inside the hosted design.

### Audit Results

| Pass | Result |
|---|---|
| Security (L3) | VETO: V49. No placeholder auth; no hardcoded secret; OAuth with PKCE and checked `state`; no browser outside activation. |
| OWASP | A04: V46 fails closed (availability), not open. A02/A07 credential exposure: V49. No injection or deserialization surface. |
| Ghost UI | PASS (readiness panel and Console tile backed by payload and router; see N56 for the hosted disclosure) |
| Section 4 Razor | PASS. 13 new provider modules each have a narrow role. `McpClientHost.ts` (215) has a declared `mcpConnectSequence.ts` escape. `IntegrationCredentials.ts` (244) extracts `verifiedSecretWrite.ts` first. No touched file over 250 gains logic. |
| Self-application (#463/#668/#679) | #668's succession rule (no competing engine, no unqualified mutation) is applied by LD31 and T4.12. |
| Test Functionality | VETO: V50. T4.1-T4.20 otherwise invoke their units and assert outputs. T4.1 covers the `Decision` enum forward and inverse. |
| Feature Test Coverage | VETO, through V46/V49/V51: the FX962 and hosted rows' descriptors would pass with the defect present |
| Dependency | PASS. No new package; `@modelcontextprotocol/sdk` 1.32.0 already locked |
| Macro-Level Architecture | PASS. Provider code under `src/governance/provider/`; credential custody reuses `credentials/`; one MCP host |
| Infrastructure Alignment | VETO: V47, V48 |
| Plan-internal consistency | VETO: V46, V51 |
| Filter-Stage Ordering | PASS for the admission order (connect -> paged catalog -> pins -> digests -> publish); per-call order authorize -> generation -> dispatch -> generation -> validate -> generation is coherent except for V46 |
| Orphan Detection | PASS. Every new module is reached from the router, activation commands or `McpClientHost` |
| Execution-Continuity | does not apply (not declared) |

### Owner decision 13 conformance

(1) Both surfaces are first class (LD13). (2) Embedded is the default; activation supersedes; unsupported is `UNAVAILABLE` (LD12, T4.4). (3) V4 has a concrete design that reuses SecretStorage, `guardedLookup` and the LLM transport rules, but V46, V48 and V49 are defects inside it. (4) `canonicalJson`, the `preCallGate` allowlist pattern, `parseMetaLedgerEntries` and admission before publication (LD25a) are reused or required; V47 blocks the protocol pin. (5) LD31 and T4.12 satisfy it. (6) LD13, T4.5 and T4.15 satisfy it. (7) The LD31 consumer contract satisfies it. The four-PR sequence, the #682 dependency, decisions 9 and 11 and the LD23 supersession are retained.

### Required actions (Governor: amend plan text, re-run `/qor-audit`)

1. V46: define a refresh path that keeps the session valid. Either do not bump the generation on a 401 that a refresh then satisfies, or on FailSafe's own verified write, or refresh ahead of expiry outside a call. Add a test that a successful refresh returns the result and keeps the generation.
2. V47: name how the negotiated `protocolVersion` reaches admission, for example a transport wrapper that implements `setProtocolVersion` for stdio and remote transports. Declare the file and test it in T4.11.
3. V48: move the exact-bytes check into `qortaraHostedFetch.ts` on the outgoing `tools/call` POST: parse the body, require `params.arguments` to equal the authorized bytes, and record the body digest there. Enumerate and bound the non-route protocol and OAuth egress.
4. V49: redact each token and client secret as its own value (managed values reach `knownValues()` per field), and test redaction of an `access_token` alone.
5. V50: declare an injectable request or agent seam for `qortaraHostedFetch.ts` that keeps the guarded lookup, origin and TLS checks on the tested path, and state how T4.13 and T4.17 reach the fake server.
6. V51: classify a Code Integrity block (exit `0xC0E90002`, or a launch refusal) as `UNAVAILABLE` with a named reason in `embeddedQorProvider.ts`, keep `BLOCK` only for a decision exit, and add Phase 2 and Phase 4 tests and a Feature Inventory row.

### Non-blocking notes

- N53 `plan_grep_lint` gives 27 WARNs. The 17 "does not reproduce" WARNs are false positives (every LD25-LD31 citation was reproduced by hand above, and the rest match iteration 6). The `package-lock.json:7` WARN misparses the `-A1` context line `1185-`. The 10 "no grep-evidence" WARNs are unchanged from iteration 6.
- N54 LD25(e): today `transport.onclose` is assigned after `client.connect`, which overwrites the SDK's chained handler (`shared/protocol.js:228-231`). A transport close then leaves pending requests unrejected until their timeout. "Installed before admission" should mean before `client.connect`, so the SDK chains it.
- N55 With `redirectPolicy: 'same-origin'`, the SDK follows a same-origin 3xx itself if the adapter returns the 3xx as a response. Only a thrown error prevents the second request that T4.13 forbids. State which one the adapter does.
- N56 LD29 requires the Console tile to show `hosted` and the origin, but the "Console consumer" Affected Files entry names no file and no test covers the disclosure.
- N57 LD30 bumps the generation on connect and reconnect. An idle reconnect inside a call must happen before the pre-dispatch read, or it stales the call; the plan does not order them.
- N58 The plan's CI Commands and gate `ci_commands` still run `package-target.cjs win32-x64` without `--with-runtime` (the iteration-6 V28 item). This is superseded by the PR-1 plan (decision 10) but stale in the program text.
- N59 Phase 4 D4 (real embedded `ALLOW`/`BLOCK` on win32-x64, run locally) cannot be produced on the development host while Smart App Control enforces. The evidence host must be named (for example the offline qualification VM).
- N60 Open questions (d) #668 gate-1, (e) per-surface release pins and (f) OAuth client registration gate only qualification (`QORTARA_QUALIFIED` stays null). They do not make PR-3 unimplementable.
- N61 `workspace_fragility_check` remains high (pre-existing, LD17).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V46-V51 and re-run `/qor-audit` as iteration 8. PR-3's own plan (decision 10) must carry the corrected LD25-LD30. `/qor-implement` is not authorized for Phases 2-5 under this program plan. PR-1 remains governed by its own PASS (Entry #1027).
