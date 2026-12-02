# AUDIT REPORT

**Date**: 2026-11-30T19:45:13Z
**Phase**: GATE (/qor-audit)
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 12
**Plan sha256**: `37ff269bccf85824dc62cf6559158520f97b70a48d42b27bb5a6d3cbe1cfd2b0` (equal to `.qor/gates/2026-11-26T0731-e7a823/plan-iter12.json` `plan_sha256`)
**Branch HEAD**: `18177cf7`; baseline `main@938ed119`
**Session**: `2026-11-26T0731-e7a823` (passed explicitly; `.qor/session/current` untouched)
**Risk Grade**: L3
**Judge**: fresh-context independent Judge (Option B, required by `audit_risk_score`: high-citation-surface); solo mode (no codex plugin; shortfall emitted)

## Verdict: VETO

One ground, V76. V74 and V75's launcher finding are closed, and N118-N122 are closed. However, the V75 restatement of LD12 dropped the `--ledger` argument that LD33 passes. Measured: the LD12 form verifies a different ledger from the workspace whose boundary FailSafe read, and returns a false `ALLOW` for a damaged workspace ledger.

## Step 0 results

- Governance-health preflight (`skill-entry`): all OK, exit 0.
- `plan_iteration_status_lint`: exit 0. Prior plan artifact `plan-iter12.json` is valid. The plan hash differs from iteration 11, so the unchanged-plan short-circuit does not apply.
- Step 0.5: `cycle-count` and `session-total` both fire (signature `ebde687b6b884205`, count 4). Owner override `2c8a58bf` covers this plan's cycle count, so the audit continues.
- Prompt-injection canaries: exit 0. The only WARNs are four pre-existing `<script` code spans in `docs/META_LEDGER.md`; the plan has none.
- `plan_test_lint`, `plan_feature_tdd_lint`, `plan_text_consistency_lint`: no findings.

## V74 re-measurement (real SDK 1.32.0 `dist/cjs` `auth()` and `StreamableHTTPClientTransport`)

The stub fetch implements exactly the iteration-12 rule for requests outside activation:

- Admitted:
  - Route `tools/call`.
  - `GET` requests with no body, no `Authorization` and no cookie, carrying only `mcp-protocol-version`/`accept` headers, to the two protected-resource paths on the resource origin and the three authorization-server paths on the authorization origin.
  - A `grant_type=refresh_token` `POST` to the discovered `token_endpoint`, with body keys limited to `grant_type`, `refresh_token`, `client_id` and `resource`, at most 4 KiB.
- Header allowlist as in LD29, with `Authorization` allowed on the resource origin only.
- Everything else is refused (`QortaraEgressError`).

| Case | Requests the SDK sent | Result |
|---|---|---|
| `auth()` direct, cold (no `discoveryState`) | GET PRM `/mcp` [mcp-protocol-version]; GET AS metadata [mcp-protocol-version, accept]; POST `/token` [accept, content-type], body keys grant_type, refresh_token, resource, client_id | `AUTHORIZED`, new token stored once |
| Real in-call path: `send(tools/call)` -> 401 (pinned `resource_metadata`) -> `auth(fetchFn: _fetchWithInit)` -> resend | POST `/mcp`, the same three requests as above, POST `/mcp` | tool result returned; token stored |
| In-call path, 401 with no `resource_metadata` | as above | result returned |
| Path issuer `/tenant` | AS GET `/.well-known/oauth-authorization-server/tenant` | `AUTHORIZED` |
| Issuer-mismatch stamp (V73) | two GETs, then POST `/register`, refused `qortara-egress-outside-activation` | throws; nothing stored |

Every request carries `redirect: 'manual'` from `fetchWithinOrigin` (`transport.js:100`), and the adapter throws on any 3xx before that wrapper can follow it. **V74: closed.** The header, body and redirect constraints match what the SDK sends.

## Findings

### V76 (specification-drift): LD12's restated embedded `ledger-verify` invocation omits `--ledger`, so it is not LD33's invocation, and it can verify the wrong ledger

LD12 (line 210) says embedded `ledger-verify` is `python -I -B -m qor.cli verify-ledger --post-anchor --boundary <B>`. LD33 (line 256) says `... verify-ledger --ledger <workspace>/docs/META_LEDGER.md --post-anchor --boundary <B>`. The iteration-12 cross-check states "V75 x LD12/LD33: each embedded capability has exactly one invocation". That statement is false.

Without `--ledger`, qor-logic 0.176.1 resolves the ledger through `workdir.meta_ledger()`:

- pinned wheel `qor/cli.py:66-67`;
- `qor/workdir.py` `root()`: `$QOR_ROOT`, else `Path.cwd()`.

LD7's `isolatedPythonEnv` removes only `PYTHON*` variables, and the plan does not fix the spawn cwd. FailSafe reads `B` from `<workspace>/.qorlogic/config.json`, but the CLI then verifies whichever ledger `QOR_ROOT` or the cwd names.

Measured with the LD12 form, cwd set to a workspace whose ledger is altered at entry 2, and `QOR_ROOT` naming an intact tree: `OK Entry #1`, `OK Entry #2`, `post-anchor clean (boundary=#0)`, exit 0. Every LD33 `ALLOW` condition holds, so the result would be a false `ALLOW`. The LD33 form with `--ledger` under the same `QOR_ROOT` gives `post-anchor DIRTY (boundary=#0; 2 post-boundary failures)`, exit 1 (`BLOCK`). `governance-health --repo-root` is not affected (measured: exit 2 `damaged` under the same `QOR_ROOT`).

This is the defect class that V75 targeted: LD12 is the route table that a PR-3 plan draws on.

**Remediation**:
- Restate LD12's embedded `ledger-verify` row exactly as LD33's, including `--ledger <workspace>/docs/META_LEDGER.md`.
- Make T4.23's argv assertion and the Phase 4 `embeddedQorProvider.ts` Affected Files line require `--ledger <workspace>/docs/META_LEDGER.md` as well as `--boundary`.
- Correct the iteration-12 cross-check line.
- Then grep every statement of embedded argv.

## Notes (not blocking)

- **N123**: `discoverOAuthServerInfo` wraps protected-resource discovery in a bare `catch` (`auth.js`, the `try` around `discoverOAuthProtectedResourceMetadata`, `:779-787`). Any adapter refusal of a PRM `GET` (redirect, unpinned path, size or time) is therefore silently replaced by the legacy fallback, which uses the resource origin root as the authorization server. N64's claim is true of `fetchWithCorsRetry` only.
  - Measured (a 3xx on the PRM `GET`, and a 401 `resource_metadata` on an unpinned path): the fallback authorization-server `GET` on the resource origin is refused and nothing is stored.
  - The result is fail-closed under the origin pin and the issuer stamp. LD27/N64 should still say so.
- **N124**: a hosted 401 whose `resource_metadata` names a path outside the five pinned paths makes every in-call refresh `UNAVAILABLE` (measured). Like open question (g), this is a hosted-server qualification input.
- **N125**: LD28 lists `client_secret` as a stored secret. If registration returns a secret with `client_secret_basic`, `selectClientAuthMethod` (`auth.js:55-83`) puts `Authorization: Basic` on the token `POST` to the authorization origin. LD29's header rule refuses this, so refresh fails closed. Open question (f) should name it.
- **N126**: the token `POST` body arrives at the fetch as a `URLSearchParams` object, not a string (measured). The adapter's field and 4 KiB checks must serialize it first.
- **N127**: `streamableHttp.js:325` is a comment. The `fetchWithinOrigin` POST call is at `:324` (also `:462`). The citation is off by one.

## Confirmations

- V75 (launcher): only the V61 history, LD33's measurement note and the LD18 launcher probe step still name `qor-logic governance-health`/`verify-ledger`. LD12's `governance-health` row equals LD33's.
- N118: the Q1 pre-baseline checkpoint is present.
- N119: the Feature Inventory is one contiguous table of 43 rows with 5 pipes each. The LD29 table is consistent.
- N120 and N122: present in LD27 and LD29.
- N121: the Q1 sentence, the FX962 row, the LD33 `-I -B` header and the N115 limitation are all fixed.
- SDK citations re-read at their lines: `auth.js` 189, 197, 211, 231, 246, 268, 287, 299, 304, 342, 349, 376, 388, 413, 563, 584, 591, 664, 721, 723, 834, 932-933, 988, 1038; `streamableHttp.js` 37, 41, 78, 283, 321, 332, 352, 356, 379; `transport.js` 100; `client/index.js` 282, 304; `protocol.js` 228.
- End-to-end read:
  - LD13, LD25-LD32, the Phase 2-5 files and tests, D4 (T2.1-T2.10, T4.1-T4.25), CI Commands and boundaries are consistent apart from V76.
  - Owner decisions 1-16 are recorded. Decisions 14-16 are scoped to PR-1, and the program applies them only as its own stated choice. Owner decision 13 is honoured.
- The iteration-12 cross-check holds except for the V75 x LD12/LD33 line.

## Pass summary

| Pass | Result |
|---|---|
| Security (L3) | No placeholders or bypasses (V76 is a fail-open classification input) |
| OWASP | A04: V76 |
| Ghost UI | None |
| Razor | Declared |
| Dependencies | None added |
| Orphans | None |
| Macro architecture | Consistent |
| Test functionality | Units invoked |
| Infrastructure alignment | SDK citations verified (N127) |
| Version applicability | Feature class, v6.1.0 |

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases. Step 0.5 escalation fired (count 4); owner override 2c8a58bf applies. A restatement must be diffed token by token against its source, not checked for the token the prior ground named.

## Required next action

Governor: amend the plan for V76 (plan text), then re-run /qor-audit as iteration 13. /qor-implement is not authorized for Phases 2-5.
