# AUDIT REPORT

**Date**: 2026-11-30T19:35:00Z
**Phase**: GATE (/qor-audit)
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 11
**Plan sha256**: `826e1b5bb4a0371d3baef94b509dce6c0e535db18f5875e3a11742a8bf8a8a58` (equal to `.qor/gates/2026-11-26T0731-e7a823/plan-iter11.json` `plan_sha256`)
**Branch HEAD**: `1626a9ba`; baseline `main@938ed119`
**Session**: `2026-11-26T0731-e7a823` (passed explicitly; `.qor/session/current` untouched)
**Risk Grade**: L3
**Judge**: fresh-context independent Judge (Option B); solo mode (no codex plugin; shortfall emitted)

## Verdict: VETO

Two grounds, V74 and V75. V69, V70, V71 and V72 are closed. V73 is closed for the registration POST it names, but its remediation adds an egress rule that the adapter cannot apply and that conflicts with T4.21 (V74).

## Step 0 results

- Governance-health preflight (`skill-entry`): all OK, exit 0.
- `plan_iteration_status_lint`: exit 0 (plan is ready for audit).
- Prior plan artifact: found and valid (`plan-iter11.json`). Unchanged-plan short-circuit: not triggered.
- Step 0.5: `cycle-count` and `session-total` both fire (signature `ebde687b6b884205`, count 3). Owner override `2c8a58bf` covers this plan's cycle count, so the audit continues.
- Prompt-injection canaries: exit 0. The only WARNs are three pre-existing `<script` code spans in `docs/META_LEDGER.md`; the plan has none.
- `plan_test_lint`, `plan_feature_tdd_lint`, `plan_text_consistency_lint`: no findings.

## Measurements (qor-logic 0.176.1, `python -I -B -m qor.cli verify-ledger --ledger <ws>/docs/META_LEDGER.md --post-anchor --boundary <B>`; scratch directory with no `.qorlogic/` ancestor; workspaces copied from the PR-1 fixtures)

| Case | CLI output (stdout / stderr) | Exit | LD33 result |
|---|---|---|---|
| intact, B=0 | OK #1, OK #2, `post-anchor clean (boundary=#0)` | 0 | ALLOW |
| altered, B=0 | OK #1 / FAIL #2, BREAK #2, `post-anchor DIRTY (boundary=#0; 2 ...)` | 1 | BLOCK |
| empty, B=0 | `post-anchor clean (boundary=#0)` only | 0 | ERROR |
| altered, workspace declares 1 | `DIRTY (boundary=#1; 2 ...)` | 1 | BLOCK |
| altered, workspace declares 999 | OK #1, two DISCLOSED lines, `clean (boundary=#999)` | 0 | ERROR (no OK above 999) |
| three entries broken at 2, B=0 | OK #1, OK #3 / FAIL #2, `DIRTY (boundary=#0; 1 ...)` | 1 | BLOCK |
| three entries broken at 2, workspace declares 2 | OK #1, DISCLOSED #2, OK #3, `clean (boundary=#2)` | 0 | ALLOW (N115 limitation) |
| V69: no workspace `.qorlogic`, parent declares 3, no `--boundary` | `clean (boundary=#3)` | 0 | (never run by FailSafe) |
| V69: same workspace, `--boundary 0` | `DIRTY (boundary=#0; 1 ...)` | 1 | BLOCK |
| intact, B=2 (at highest entry) | OK #1, OK #2, `clean (boundary=#2)` | 0 | ERROR |
| N114: declaration `true`, auto boundary | `DIRTY (boundary=#True; 2 ...)` | 1 | refused before spawn |
| N114: declaration `999.0`, auto boundary | `FAIL post-anchor: no boundary declared ...` | 1 | refused before spawn |

The stream split matches LD33: `OK` and `clean` lines go to stdout, and `FAIL`/`BREAK`/`DIRTY` go to stderr, with `DIRTY` last.

`python -I -B -m qor.scripts.governance_health --repo-root <ws> --profile skill-entry --format json`: intact gives exit 0 `ok`. Altered gives exit 2 `damaged`. Declaring 999 gives exit 0 `ok` with the disclosed-residuals reason, paired with the 999 verify capture, so the result is ERROR (V70 closed). Declaring 2 on the three-entry ledger gives exit 0 `ok`, so the pair is ALLOW. The V69 workspace gives exit 2 `damaged`, which shows that governance-health ignores an ancestor's declaration. An empty ledger gives exit 2 `damaged` ("file is empty"), which LD33 maps to BLOCK regardless of the pair.

## Findings

### V74 (specification-drift / infrastructure-mismatch): the V73 activation-window rule cannot be applied as written, and it conflicts with T4.21

LD29 "Activation window (V73)", the iteration-11 V73 disposition and T4.25 make the adapter refuse, outside activation, "an authorization-server metadata request other than the one the in-call refresh needs to locate `token_endpoint`". T4.25 states that "the same refusal applies to an authorization-server metadata ... request in a governed call". In SDK 1.32.0, every `auth()` call, whether the in-call refresh (`streamableHttp.js:340-346`) or the proactive refresh (LD28 a), runs discovery before it chooses between registration and refresh. Discovery is the protected-resource metadata GET followed by the authorization-server metadata GET (`auth.js:268`, `:776-800`, `:721`). The only exception is when the provider's `discoveryState()` returns cached `authorizationServerMetadata` (`auth.js:231`, `:246`). The branch decision comes after both GETs: register at `:304`/`:342`, refresh at `:376`/`:379`. The GET before a refresh is byte-identical to the GET before a re-registration, so the adapter cannot tell at request time which one it is. A refusal throws a `QortaraEgressError`, and `fetchWithCorsRetry` rethrows it (`:563` catches `TypeError` only), so `auth()` fails. If metadata were absent, `executeTokenRequest` would POST to `new URL('/token', ...)` (`:871`), which is not "the discovered `token_endpoint`".

I reproduced this by driving the real `auth()` with a stub fetch that models the rule:
- (A) Metadata GET admitted, no cache: PRM GET, AS metadata GET, token POST. Result `AUTHORIZED`.
- (B) Metadata GET refused, no cache (T4.25 read literally): the call throws `qortara-egress-outside-activation` and no token is stored. This breaks T4.21 and V46.
- (C) Metadata GET refused, with in-memory `discoveryState` carrying the AS metadata: only the token POST is sent. Result `AUTHORIZED`.
- (D) The V73 issuer-mismatch case with the metadata GET admitted: the registration POST is refused, nothing is stored. The V73 core holds.

The plan says "discovery state is held in memory only", but it never says the provider implements `discoveryState`/`saveDiscoveryState`, and it does not cover the first refresh after a restart, when no cache exists. T4.21 starts with only stored tokens, so under T4.25's rule it would fail.

**Remediation**: choose one rule and apply it in LD28, LD29, the V73 disposition, T4.21, T4.25 and the hosted-egress Feature Inventory row:
- (a) Admit the bodiless AS metadata GETs at the LD29 pinned paths outside activation, and remove the refusal claim. Registration POST refusal stays.
- (b) Have the provider implement `discoveryState`/`saveDiscoveryState` with the AS metadata cached from activation, state where that cache lives across restarts (or that a governed call without it is `UNAVAILABLE` until reactivation), and add a T4.21 case for the cold state.

Cite `auth.js:231`, `:246`, `:268`, `:376`.

### V75 (specification-drift): LD12 still routes embedded capabilities to the `qor-logic` launcher subcommands that LD33 forbids

LD12 (line 203) maps embedded `governance-health` to `qor-logic governance-health` and embedded `ledger-verify` to `qor-logic verify-ledger`, and calls these the reviewed route table. LD33 (line 249) and N116 say the opposite in two ways:
- `governance-health` runs as `python -I -B -m qor.scripts.governance_health ... --profile skill-entry --format json`, because the subcommand has no `--format` (measured exit 2).
- Both capabilities run through `embeddedArgv`, "never through the `qor-logic` launcher".

A PR-3 plan that draws on LD12 would carry this conflict forward, the same way the stale Affected Files line did in V71.

**Remediation**: restate LD12's embedded rows from LD33 (module invocations, explicit `--boundary`, the paired witness). Then grep every place that states embedded route argv.

## Notes (not blocking)

- **N118**: The Q1 `failsafe-nopython` branch is consistent with PR-1 iteration 17 LD21 (`failsafe-baseline` is taken before any staging) and decision 16 (the clone already holds Python 3.11.9). However, applying `failsafe-baseline` discards the VM's current state unless that state was checkpointed first. The PR-4 plan should name a checkpoint of the staged-Python evidence state taken before the branch is made. Otherwise "left as it is" is not guaranteed.
- **N119**: The Feature Inventory has a blank line before the last three rows (embedded result classification, hosted token refresh, Console provider disclosure), so they fall outside the markdown table. This was already present in iteration 10. The plan gate records only the 24 FX-keyed rows.
- **N120**: N117 is accurate, but `fetchLeavingRedirects` (`streamableHttp.js:41`) applies only when `redirectPolicy` is `follow`. With LD27's `same-origin`, only `fetchWithinOrigin` (`:325`, and in `auth.js` for metadata and registration) wraps the adapter.
- **N121**: The text needs a few fixes. In Q1, "If that cannot be shown, Q1 is not met. install the win32-x64 VSIX" is a run-on sentence. The FX962 row carries "(T4.22) (T4.16)". The LD33 header says `python -I -m` while the invocations use `-I -B`. N115 is recorded inside LD33 but not in the `boundaries.limitations` list.
- **N122**: "Any authorization request" in the V73 rule names a browser navigation, which never passes through the adapter. `redirectToAuthorization` covers it (LD28).

## Confirmations

- V69: closed by construction. The explicit `--boundary` comes from the workspace's own declaration or defaults to 0, and the measured table above matches every case in LD33.
- V70: closed. The pairing is measured, the disclosed-residual case is ERROR, and a disagreement is ERROR.
- N114: the type rule is consistent with the CLI's behaviour (it accepts `true` as an int and ignores `999.0`).
- V71: closed.
- V72: decision 16 is recorded as PR-1 only, and Q1's preconditions are consistent with LD21 and the offline-hyperv-qual-vm skill (see N118).
- V73: every cited line checks out: `auth.js:287` issuer, `:304` discard, `:189-197`, `:342` register, `:349` save. Registration is refused before the socket opens, and the refresh POST is admitted (but see V74 for the metadata GET).
- N116 and N117: confirmed.
- The recorded cross-check holds except for the V73 x V46 line, which depends on V74.
- End-to-end read: LD13, LD25-LD32, the Phase 4 files and tests, D4 and CI are otherwise consistent with owner decision 13 and the prior accepted decisions.

## Pass summary

Security (L3): no placeholders, credentials or bypasses in the plan text. OWASP: list-form argv, fail-closed classification. Ghost UI: the tile is backed by the payload. Razor: the file limits are declared. Dependencies: none added. Orphans: none. Macro architecture: no violation beyond V75. Test functionality: the described tests invoke their units. Infrastructure alignment: V74. Version applicability: feature class, v6.1.0.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
Step 0.5 escalation fired (cycle-count and session-total, count 3); owner override 2c8a58bf applies. Each of the last several iterations has failed on a remediation that was traced one hop and no further. Recommendation: before iteration 12, trace every adapter rule against the whole SDK `auth()` sequence (discovery, then branch), not only the hook that is named.

## Required next action

Governor: amend the plan for V74 and V75 (plan text), then re-run /qor-audit as iteration 12. /qor-implement is not authorized for Phases 2-5.
