# Draft plan: #463 PR-3 — first-class Qortara provider integration and qualified embedded fallback

**change_class**: feature
**doc_tier**: standard
**iteration**: 2 (review draft; source-backed SDK correction; native registration and audit not performed)
**Risk Grade**: L3 — external authentication/egress and governance decision routing
**Current Version**: v6.0.13 (release-track baseline; native tag check required)
**Target Version**: v6.1.0
**Branch**: `plan/v610-463-pr3-provider-integration` (planning only; implementation branch after admission)
**Baseline**: protected main `17453f72d5fd8840083e0a4a91544f048e9f76b6`
**Issues**: #463, #668, #679
**Parent**: `plan-v610-463-embedded-governance.md`, iteration 19, Git blob `20788ee0d8ec818d950a29b0fdcd763caa9ebac1`, Phase 4; preserve every applicable LD12–34 requirement, V52–55, V84–95, O1–O6 and T4.1–T4.29 except explicit proposed corrections below. Owner decisions take precedence: #668 comment 7317425282; review method 7322936263; admission handoff 7432666195.
**terms**:
- term: governance provider
  home: docs/architecture/integrations/governance-provider.md
- term: capability route
  home: docs/architecture/integrations/governance-provider.md
- term: provider surface
  home: docs/architecture/integrations/governance-provider.md
- term: egress contract
  home: docs/architecture/integrations/governance-provider.md

**boundaries**:
- limitations: this is a draft for the native plan/audit cycle, not an audit verdict, intent lock, sealed artifact, implementation approval or qualification record. Latest 47-file patch is unavailable; no exact candidate diff or complete candidate path reconciliation is claimed. Actual locked SDK is unavailable in the chat environment. No native qualification or provider parity demonstrated. Same-user package modifications, filesystem races and cross-window credential custody remain governed by the parent limitations; specifically require independent review of cross-window revocation and refresh races. No new system-tier requirement.
- non_goals: upstream changes to Qortara or frozen Qor; dependency upgrade, extra runtime, new authority or ledger store, Qortara write tools, widening egress, automatically retiring skills, altering signed artifacts, release/signing/publication, weakening existing Sentinel/SHIELD/G4/owner approval, replacing merged PR-1/PR-2/#682 scope, bypassing #679.
- exclusions: none; unsupported and unqualified routes remain visibly unavailable.

## 1. Why and delivery boundary

FailSafe must remain independently useful without hosted access. Qortara is a separately owned engine consumed through explicit, qualified native and hosted routes. A capacity refusal is not a governance decision. A provider denial is never converted into local approval. No Qor skill is retired by this PR. Per-skill acceptance, real installed task/refusal and owner cutover are separate from source admission and release.

Prerequisites now merged: #740 PR-1; #742 PR-2 at `7312c2a93910d472d11bf2719186cb75670e36c8`; #682 at `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`. Do not redo their scope. PR-4 installed qualification and release-integration plan remain mandatory. Candidate delivery target is a working opt-in integration, not an enabled-by-default or merely mapped provider.

## 2. Candidate custody and entry criteria

- Latest archive `failsafe-668-mcp-host-candidate.zip`, SHA256 `ec179872eb10940b69cd2f1b051871290f2afa5ed4a039c010ecce96b31e0537`; flat patch SHA256 `c18c607cfab4aed8f60fc09e0c7f7ec4f8718574dac4847b6e42a70292df3121`; path manifest SHA256 `11c4ede9ac0fe7e275f0cc1ebad3037a7de70c39026463b6293f1e120a9035f4`. Expected 47 unique paths (+2014/-76), seven existing preimages and 40 new paths. Combined TAP digest `54561879eadb0c693b8ee2b81acb1733ec76e8c898a5452157c4496770b7c9ff`. Prior 606/606 isolated tests are recorded, not rerun here; structural SDK fixture is not SDK proof. Reference #668 comment 7432020179.
- Recovered older handoff (7285164070 and 7319239563): archive SHA256 `3290232cee228ddd2f2c1db46018ebdf69a232c3edd2818516dcbb32fa23427e`; compressed amendment `4cf152929b7d58d0c8597bcb79eb6a3688f6c20d05a1dd0e8eeaca0e50c385fa`. Earlier 160-test baseline is not a substitute.
- Before implementation, retrieve the exact latest bytes, verify all hashes and path inventory, inspect safe regular-file archive contents, verify base preimages/absent paths in a disposable checkout, and compare candidate postimages to manifest. Reconcile the exact inventory with this draft before requesting an independent audit. Never apply predecessor patches on top of the flat patch. Missing or changed bytes hold admission; rebuild only as a newly identified candidate, never under the old identity.
- Run native status/plan registration and independent audit on the reconciled exact plan. No implementation until PASS. Preserve all evidence and record native gate, exact source/plan identity and authorized write path. No new Qortara entitlement or quota is needed for offline/loopback tests.

## 3. Proposed locked-decision corrections

### LD-P3-1: one provider router; no authority transfer (LD12, LD13, LD31, LD33, LD34)

Closed capability set and routes remain the parent set:

| Capability | Embedded Qor | Qortara native | Qortara hosted |
| --- | --- | --- | --- |
| governance-health | paired real health + ledger witness | qortara_status (mapped, unqualified) | unsupported |
| ledger-verify | real post-anchor ledger witness | unsupported | unsupported |
| gate-validate | unsupported | qortara_gate_validate | qortara_gate_validate |

Default embedded; opt-in machine settings only. Surface activation requires consent and independently verified surface-specific identity/artifact/catalog pins. Qualification absent means no capability and no connection; there is no self-qualifying path. Native executable trusted absolute path, Windows .exe, exact digest, explicit workspace root and read-only mode. Use real Qor witness grammar, exact frozen runtime and bounded spawn; no exit-code-only ALLOW, no interpretation of an empty chain as verified. Native status is not evidence of paired behavioral equivalence until independently accepted. All writes and enforcement continue through existing host gates.

### LD-P3-2: hosted quota contract correction (LD34 and T4.26)

The parent's HTTP 429 clause conflicts with the gateway source. Replace only that clause in the per-PR scope: HTTP 200, authenticated and admitted generation, exact JSON-RPC id/tool correlation to an approved exact request body, `isError:true`, `structuredContent.status:refused`, `refusalType:capacity`, `decision:null`, exact allowed capacity code (`daily-quota`, `paid-daily-quota`, `platform-budget`), validated retry header/structured metadata and consistent text witness. Observe bounded original response bytes before SDK normalization; ambiguous/duplicate/malformed JSON cannot qualify. Generic 429, paused, rate-limit, concurrency, auth/revoke, timeout, unknown outcome, veto or deny must not fail over. No payment action. Preserve prior reset cap, current-generation window invalidation, independent embedded authority and typed start/end receipts. Test fixture codes are not real acceptance pins.

Qortara source baseline `11ae90e47547642b9ead829e3f0d51e917c37ee1`: `services/remote-mcp/gateway/src/gateway.ts` blob `0bf3ef38b6e1f3080b379bc1a1d5a7408ee2675d` lines 512–517, 635–647, 731–743; `src/mcp.ts` blob `b112fe7476f35b5bd7000045c2bd4964e0695a52` lines 75–86; `test/gateway.spec.ts` blob `01137d19c58a34c6774648a358472fbd31b8bfc4` lines 370–380 (all under same gateway directory). This establishes source contract, not live deployment identity.

There are zero hosted/embedded overlap pairs today. A recognized hosted refusal for gate-validate yields UNAVAILABLE, zero embedded invocations and zero failover ledger starts. Native governance-health is the only mapped overlap, not a qualified pair. Scope change needed for any new pair; prove equivalence before adding a route. Embedded independently supported operations remain usable without hosted credentials.

### LD-P3-3: actual MCP host and transport (LD25–30)

Use merged #682 session owner, private admission, deadline and protocol capture; no second client lifecycle. Strict guarded remote opt-in only; legacy Bicameral/Open Design behavior stays unchanged. Eight pages, 128 tools, aggregate 256 KiB, one monotonic discovery deadline, no duplicate names or cursors, no partial publication. Preserve strict raw tool error only after the runtime guard and current-generation check, not a stringified error receipt. Before/after every awaited admission/authorization/call step recheck generation and cancellation; bound late approval, abort underlying work, and revoke its grant. Never dispatch before private admission or after pre-abort.

Use locked `@modelcontextprotocol/sdk` 1.32.0, lock blob `1d80949ac1ff49f85b0f1055464e53b0dd61c88b`, registry integrity `sha512-8BviX/hK4Gd2eL1KdTwm0gfl4d3wdoErW0Jd00h6nomUAtk6IJk5vwQJc6kfWtJTzN5OEV/lgIiJKI8fiDGAlA==`. Use one Streamable HTTP SDK transport/fetch/OAuth owner. Explicit redirect policy same-origin as parent; guarded fetch rejects every redirect including same-origin 307, no unguarded discovery or token request, no fallback fetch. Use the existing public-address/DNS guard, pinned TLS origins, request method/path/header/body allowlists, bounds and scope `qortara.mcp.read`. SDK redirect hardening advisory GHSA-6prh-2h8m-c8cw is additional defense, not a replacement for the stricter host egress guard. Refuse unknown messages, unapproved tool names/fields or local paths. One identical same-id/body retry after 401 only with same-identity refresh under same generation; all other responses consume authorization. No cross-origin credentials, no new grant/browser outside activation, no widened scope, no secrets in logs. Close/terminate remote sessions according to actual SDK behavior; no generation reuse. Verify real SDK in isolated loopback, then actual host. Synthetic tests and structural types cannot discharge this requirement.

### LD-P3-3a: exact SDK characterization and hosted stateless boundary (iteration 2)

Source tag `1.32.0` resolves to commit `32549b00a9a808265f35a29f92fdf27fa4aac2ef`. Review these actual source paths, not structural types or assumed SDK behavior:

- `src/client/index.ts` blob `ae0e698ec3d33adefb4a824cea31e68a8ec34024`, lines 787–824: each listTools call clears output-validator and task-support caches before caching that page. Host must retain complete validated catalog, pin declarations relevant to routes, reject required-task/unsupported execution modes, and independently enforce route-specific result schema on all admitted pages. Lines 714–764: SDK may validate structuredContent even on an isError result; no dependence on SDK returning a refusal unchanged. Do not infer a quota refusal from an SDK exception: only exact authenticated bounded correlated wire evidence, validated independently under LD-P3-2, can establish capacity, and any contradictory or uncertain outcome fails closed. Extra output schemas and task-mode changes must invalidate reviewed route admission; no permissive omission due to pagination.
- `src/shared/protocol.ts` blob `b3e547222a3da88dcefef15431b20fdfeb9d6f68`, lines 1198–1219, 1244–1251 and 1280–1284: request cancel rejects the SDK request and sends a cancellation notification, but transport.send does not receive the per-call signal. `src/client/streamableHttp.ts` blob `8512418b7d71fdaa08b5f3c4c9d8d1fe82e30524`, lines 509–517: HTTP request uses transport-level abort controller. Guarded fetch must bind operation deadline, authorization and abort signal to actual outbound request and response reader/socket, not only SDK promise. Refuse late dispatch, consume/revoke grant, drop any late receipt; abort does not establish non-execution. Cancellation notification, if allowed by reviewed egress table, must be request-correlated, bounded, carry no sensitive free-form reason and never enable fallback. Any uncertain cancellation remains unavailable/unknown, not proof of refusal.
- Same transport lines 481–488 and 666–698: close aborts locally, terminateSession is separate, no-ops without sessionId, accepts 405, and clears local session ID only after supported result. Qortara gateway at `11ae90e47547642b9ead829e3f0d51e917c37ee1`, gateway.ts blob `0bf3ef38b6e1f3080b379bc1a1d5a7408ee2675d`, lines 413–415, 843–855 is POST-only and creates stateless transport without sessionIdGenerator; this is source observation, not deployment attestation. For pinned stateless hosted surface require fresh local generation and protocol negotiation, no server session ID as admission condition, no fabricated remote termination receipt or unnecessary DELETE/GET. Optional SSE GET must be locally refused/405 per parent. Unexpected stateful headers/mode require reviewed admission, not auto-adaptation. Stateful compatibility fixture must distinguish supported DELETE, 405 and failure; SDK-cleared local session ID is not evidence that remote server actually terminated. Revocation always closes local ownership and drops credentials/grants regardless of best-effort remote termination. Use real installed SDK tests for both modes, keeping legacy stdio regressions.
- Gateway line 496 creates a separate correlationId; preserve exact envelope JSON-RPC id correlation to outbound request and check the provider's internal requestId as its own identifier with matching text/structured witness; do not require those two different identifiers to be equal, or use provider-controlled identifier as substitute for host correlation.

Additional acceptance tests Q3-02a–d: two pages with invalid earlier-page and last-page structured results, and required-task declaration on earlier page; demonstrate upstream cache-loss characterization separately and require host to reject both invalid outputs and unqualified task route. Held local HTTP response, per-call cancellation/timeout/revoke: actual exchange aborted, no later publication, no retry or fallback, no claim of remote non-execution. Stateful and stateless initialize/protocol/close; exact stateless no-DELETE/no remote-session receipt; unexpected session mode fails admission. Raw capacity fixture with differing valid RPC id and internal requestId, matching inner witnesses; mismatched envelope ID/inner witness rejected. Include bounded stream read before allocation/publication; overflow and abort publish no receipt. Revised supplemental probe `failsafe-668-sdk-intake-v2.zip` SHA256 `8671461bb5d2634b595ef03830079a2ae9a423bde7bcac281a7cb5902fef31ca`: 3/3 direct loopback fixture tests executed, real SDK still absent, not product or native qualification evidence. No production dependencies upgraded.

### LD-P3-4: composition and payload (O1–O6, LD34)

Existing source at pinned base:
- `extension/main.ts` blob `efdeb6b46dc02334557027fc7de66bc417f33e6f`: lines 144 (spawner), 159–161 (credentials), 165 (gov), 172–174 (bootstrapQorLogic), 350–378 (server deps).
- `extension/embeddedRuntimeActivation.ts` blob `da2e46fb118e71c71751fdcde6f945dbfbeaefe3` lines 60–69: single EmbeddedSpawner.
- `extension/bootstrapQorLogic.ts` blob `8a3a4f0a5458d9085fb636e3762a2030277c94b6` lines 19–42, 103–112, 135–147: substrate, existing adapter and return.
- `governance/GovernanceAdapter.ts` blob `9f6caba28f1f87846d1013528647d842c56cd230` lines 79, 101, 134: private LedgerRecorder. `governance/adapters/LedgerRecorder.ts` blob `606a7dd3698a118f81e168af7b1b84bdd2a28970`.
- `extension/bootstrapServers.ts` blob `5ce9573517a935fad29d01965361750a811a666e` lines 98–129, 168–169: existing spawner and credentials, existing verifier returns embeddedRuntimeStatus.
- `qorlogic/qorLogicInstallRecord.ts` blob `9c7debf40669539b03beeba381766087745c77df` lines 41–67, 106–157: existing version/install status. Hub assembler blob `55fa696dffd5876e2f6e07a1f3c6d6564c3a2fc7` emits existing install object.

All relative source paths above are under `FailSafe/extension/src/`. Proposed injection: pass one typed dependency value containing the already created spawner and credentials.creds into bootstrapQorLogic on its existing call line before the optional trust-engine callback; update every caller and test. Construct provider composition after GovernanceAdapter exists, sharing exactly that spawner, credential instance and recording port. Bind lifecycle cleanup before async activation work; cover activation failure as well as normal dispose. Register activate/revoke/forget approvals and configuration/secret listeners in one declared activation module; no commands re-create providers. Qualification reads reviewed immutable qualification pins and checks identity on activation/reconnect and setting changes; no UI self-qualification or implicit persistence of qualification. Record disqualification and clear windows on removal, failed verification or changed pins. Final concrete caller/record location must be verified in the native plan, not invented as an approved record.

Return composition as QorLogicSubstrate.governanceProvider, pass it once through existing bootstrapServers deps. Modify getQorLogicVerifier to extend current embeddedRuntimeStatus result with router.view(), not replace runtime/legacy readiness. Copy once through QorLogicInstallStatus; hub assembler and ConsoleServer unchanged. Render only `bootstrapState.qorLogicInstall.governanceProvider`, missing field is unavailable, no stale cached value. O1 exact shape: `{ capabilities: Array<{ capability, provider, origin?, lastDecision?, lastDecisionAt? }>, failover: Array<{ surface, capability, resetAt, generation }> }`; origin only hosted, no initial decision before actual call. Do not represent mapped provider as last executed provider on fallback. Explicitly show fallback provider/reset/reason and recording outcome through existing parent semantics. Measure parent LD21/O5 net main.ts delta <= +3 vs d851947c; PR-3 adds at most one net line. If a needed change exceeds this budget, revise plan and audit rather than hiding new complexity in compressed code.

Add typed PROVIDER_FAILOVER to existing ledger type, schema 1.2 -> 1.3 and README, tests and discriminating typo negative. GovernanceAdapter forwards to existing private recorder, exact bounded start/end payload, no request bytes; disabled stub/id=0 or failed append is not recorded. One FailoverState instance injected across router/session/activation/qualification. No second ledger, direct authority writes or copied credentials.

## 4. Proposed implementation sequence and file scope

This is the parent Phase 4 inventory, grouped by function. The final exact recovered manifest and proposed additional paths must be reconciled and approved before implementation; do not treat this as permission to edit arbitrary files. Paths relative to extension/src unless marked.

1. Tests first: parent T4.1–29 suites in test/governance, test/integrations/mcp, test/integrations/credentials, test/contracts, test/roadmap; add real-SDK loopback suite alongside existing McpClientHost.sdkStdio.test.ts; preserve existing runner/coverage rules. No new workflow or runner.
2. Host: integrations/mcp/McpClientHost.ts, mcpDiscovery.ts, proposed mcpHostOptions.ts; existing protocolCaptureTransport.ts, session owner and deadline helpers reused, edit only if exact audit scope warrants. Extend existing real stdio/host regressions. No second MCP owner.
3. Provider: governance/provider/{types,router,failoverState,embeddedQorProvider,qortaraRoutes,qortaraAdmission,qortaraSession,qortaraNativeProvider,qortaraHostedProvider,qortaraHostedFetch,qortaraEgressTable,qortaraCallAuthorization,qortaraOAuthProvider,qortaraEgress,qortaraQualification,qortaraActivation,providerWiring}.ts (parent names; exact manifest may identify narrower helper splits). Existing qorlogic/embeddedRun.ts and qorRunTypes.ts only if recovered bounded-spawn changes are reviewed against merged PR-2. Use shared trusted executable/address policy, no duplicated decision engine.
4. Credentials: integrations/credentials/{credentialRegistry,credentialRedaction,IntegrationCredentials,verifiedSecretWrite}.ts; no plain-text settings/picker/migration. Bind only user-scope managed entry and redacted errors.
5. Composition: governance/GovernanceAdapter.ts, governance/adapters/LedgerRecorder.ts, shared/types/ledger.ts, contracts/{ledger_entry.json,README.md}, extension/{bootstrapQorLogic,main,bootstrapServers}.ts, qorlogic/qorLogicInstallRecord.ts, roadmap/ui/modules/{governance-provider-tile.js,governance.js}; extension/package.json machine settings, commands and onUri. Existing hub assembler unchanged. Exact command/activation module and all calling tests named before audit.
6. Contract: new docs/architecture/integrations/governance-provider.md under existing index authority, register in ARCHITECTURE_INDEX.md and docs/GOVERNANCE_INDEX.md; existing citation verification and FEATURE_INDEX inventory reconciled. No new canonical architecture outside this contract. No release changes.

## 5. Qualification and completion criteria

Run inherited T4.1–T4.29 with the LD-P3-2 correction, plus discriminating negatives below. Red before production code, pass after correction, retain exact logs and negative-control evidence. Fixture and real runtime counts separate.

| Gate | Positive evidence | Required negative |
| --- | --- | --- |
| Q3-01 route/authority | embedded paired witnesses, independently configured native/hosted | every non-ALLOW; no cross-provider reinterpretation, absent or unqualified provider, no machine settings override by workspace |
| Q3-02 actual SDK | pinned clean lock install, initialize, protocol/session, two explicit list pages, actual tool call and HTTP 200 structured refusal wire/body correlation, DELETE termination | no dependency or wrong pin fails; duplicate/cycle/catalog oversize, timeout and revoke before publication; legacy stdio unchanged |
| Q3-03 egress & auth | exact origins, scope, consent, one same-id/body retry after same-identity refresh | 3xx incl same origin, private DNS/IP, extra headers/fields, unlisted methods, unknown body, late approval after revoke, malformed/duplicate keys, stale generation, second retry, scope escalation, uncertain execution; zero unapproved network calls |
| Q3-04 failover | independently qualified overlapping pair and explicit capacity receipt; new local evaluation, single start/end, reset/renewal | actual hosted zero-overlap fixture => unavailable, no local call or start; 429/paused/concurrency/denial/revocation; stale window cannot survive; missing or invalid reset bounded per parent |
| Q3-05 real native runtime | trusted pinned executable, read-only real status task/refusal; embedded paired health/ledger on intact and damaged real chain | wrong root/worktree, missing/tampered package, malformed or stale governance, blocked OS launch, empty ledger, boundary mismatch |
| Q3-06 wiring | same spawner/credentials/failover object; registered command/listener, exact hub view, schema 1.3 event and receipt | disabled stub, failed ledger, missing payload, escaped strings, stale view, cross-window revoke/identity changes, activation failure disposes resources; typo event rejected |
| Q3-07 delivery | exact-head compile/lint/test:node, existing extension-host and UI suites through existing approved PR workflow; actual installed-host task/refusal and rollback evidence | no false release/parity claim, no implicit egress or old-skill retirement, blocked Windows policy reported truthfully |

Commands for admitted isolated checkout: `git apply --check <verified-flat-patch>`, `git diff --check`, `npm ci` under FailSafe/extension using pinned lock, `npm run compile`, `npm run lint`, `npm run test:runner-coverage`, `npm run test:citation-parity`, `npm run test:node` and existing full native/UI qualification path (`npm run test:all`). No custom runtime runner (owner decision 11). No unapproved CI allocation. Real SDK intake probe from #668 comment 7432450429 is a standalone supplemental preflight; verify artifact digest and use actual installed SDK, not fixtures. Add executable SDK/host cases to reviewed source; use existing suite runner. Record real environment/version/hash/exit and exact source. The probe's current loopback fixture is not product qualification. For installed native/hosted tests require approved representative environment and credential/egress consent; no production call in this draft.

## 6. Independent audit and exit

Native planner must verify all cited source preimages, exact recovered path inventory, every inherited test/citation, architecture registry entry and affected callers. Resolve pending native qualification record location/caller, real host custody, OAuth/refresh race handling and exact permitted source list. Challenge no-overlap honesty, dual independent local authority, late authorization, cross-window credential races, no hidden side effects and retained Qor capabilities. Recheck parent O1–O6, V52–55, V84–95. The separate reviewer (Codex acceptable under owner decision) must review the exact registered plan, not this comment history or a self-assessment. No audit PASS claimed.

After independently audited admission, implement and substantiate on exact revision, preserve native ledger/evidence, merge only on applicable owner authority and passed gates. Do not advance the tested-against version, qualification pins, release readiness or per-skill retirement on fixture counts. PR-4 and #679 remain separate. Rollback disables the opt-in surface, revokes hosted credential, invalidates window and restores prior route configuration without rewriting prior evidence; never use rollback as a bypass for a denial.

## 7. Current gate state

- Prerequisite PR-1, PR-2 and #682: merged.
- Candidate 47-file archive: missing; exact inventory/reconciliation blocked.
- Pinned real SDK execution: blocked in chat environment.
- Native registration/independent audit: outstanding.
- Installed host and real parity: outstanding (zero qualified hosted/local pairs).
- No implementation, no release, no new quota usage authorized or represented by this draft.
