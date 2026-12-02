# AUDIT REPORT

**Date**: 2026-12-02T01:28:08Z
**Phase**: GATE (/qor-audit)
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` iteration 13
**Plan sha256**: `b1f80dbf5039a3929c1c731daa52bc400da690179718546b57f749cb252290b4` (equal to `.qor/gates/2026-11-26T0731-e7a823/plan-iter13.json` `plan_sha256`)
**Branch HEAD**: `3a0133d1`
**Session**: `2026-11-26T0731-e7a823` (passed explicitly; `.qor/session/current` untouched)
**Risk Grade**: L3
**Judge**: fresh-context independent Judge (Option B, required by `audit_risk_score`: high-citation-surface). Solo mode: Codex is not installed on this host (no CLI, no plugin), so the `codex-plugin` capability shortfall was emitted.
**Scope**: the iteration-13 changes and anything they break. Earlier iterations' full-plan reads stand.

## Verdict: PASS

V76 is closed, confirmed by measurement. N123-N127 are disposed correctly against the installed SDK. The diff against `plan-iter12.md` contains only the V76 and N123-N127 dispositions and the iteration header. No new ground.

## Step 0 results

- Governance-health preflight (`skill-entry`): all OK, exit 0.
- `plan_iteration_status_lint`: exit 0.
- Unchanged-plan short-circuit: does not apply, because the hash differs from iteration 12.
- Step 0.5:
  - `cycle-count`: none.
  - `session-total`: fires (signature `ebde687b6b884205`, count 4).
  - Owner override `2c8a58bf` covers this plan's cycle count, so the audit continues.
- Prompt-injection canaries: exit 0. The only WARNs are four existing `<script` code spans in `docs/META_LEDGER.md`.
- `plan_test_lint`, `plan_feature_tdd_lint` and `plan_text_consistency_lint`: no findings.
- Version applicability: the helper needs a `pyproject.toml`, which this Node repository does not have. Recorded as feature class, v6.1.0, as in prior iterations.

## V76 re-measurement (qor-logic 0.176.1, `python -I -B -m qor.cli`)

Fixtures: two real three-entry hash chains.

- `intact`: an unaltered chain.
- `ws`: the same chain with entry 2's content hash altered.

| Case | Command form | Env and cwd | Output | Exit | Classification |
|---|---|---|---|---|---|
| A | iteration-12 LD12 form (no `--ledger`), `--post-anchor --boundary 0` | `QOR_ROOT`=intact, cwd=ws | `OK Entry #1-#3`, `post-anchor clean (boundary=#0)` | 0 | false ALLOW (reproduces V76) |
| B | iteration-13 form `--ledger ws/docs/META_LEDGER.md --post-anchor --boundary 0` | `QOR_ROOT`=intact, cwd=ws | `FAIL Entry #2`, `post-anchor DIRTY (boundary=#0; 1 post-boundary failures)` | 1 | BLOCK |
| C | same as B | `QOR_ROOT`=intact, cwd=intact | DIRTY | 1 | BLOCK |
| D | `--ledger intact/...` | `QOR_ROOT`=ws, cwd=ws | clean | 0 | ALLOW (correct ledger) |

Neither `QOR_ROOT` nor the cwd changes the result once `--ledger` and `--boundary` are both explicit:

- `qor/cli.py:66-67` uses the explicit ledger.
- `verify_post_anchor` consults `_declared_boundary` only when `boundary_entry is None`.

**V76: closed.**

### Search of every embedded argv statement

- LD12 (line 215) and LD33 (line 261) are token-identical for both capabilities:
  - `governance_health --repo-root <workspace> --profile skill-entry --format json`
  - `verify-ledger --ledger <workspace>/docs/META_LEDGER.md --post-anchor --boundary <B>`
- The Phase 4 `embeddedQorProvider.ts` line (425) and the T4.23 argv assertion (491) require `--ledger` and `--boundary`.
- The remaining `verify-ledger` mentions are history (97, 104, 118, 124, 126, 137), the LD18 launcher probe (232), and T4.23 capture labels.
- The iteration-12 cross-check line is corrected.

## Note dispositions (SDK 1.32.0 `dist/cjs`)

- **N123**: `auth.js:779-787` is the `try { discoverOAuthProtectedResourceMetadata }` with a bare `catch`. The N64 text now limits the `TypeError` claim to `fetchWithCorsRetry` and records the measured fail-closed fallback. Closed.
- **N124 and N125**: both are in open question (f). `auth.js:55-83` is `selectClientAuthMethod`. `applyBasicAuth` sets `Authorization: Basic` (`:118-125`). Closed. With `client_secret_post`, the secret would go in the body, which LD29's body-key list also refuses, so "until the method is `none`" covers it.
- **N126**: `refreshAuthorization` builds `new URLSearchParams` (`:933`). `executeTokenRequest` passes it as `body` (`:887-890`). LD29 now serializes it before the field and size checks. Closed.
- **N127**: the `fetchWithinOrigin` calls are at `streamableHttp.js:324` and `:462`. Closed. See N128 for a labeling issue.

## Findings

None blocking.

## Notes (not blocking)

- **N128**: LD27 line 241 says `fetchWithinOrigin` wraps "every POST (`:324`, `:462`)". `:462` is the `terminateSession` `DELETE`, not a POST. The claim still holds for both requests: the adapter's 3xx throw runs inside the wrapper, and the session `DELETE` is in the LD29 table (line 251). The label should read "the POST and the session DELETE".
- **N129**: T4.23 feeds captured output. The new `QOR_ROOT` case can tell a correct argv from a wrong one only if the fake spawn picks its capture by the argv's `--ledger` path and env. Without that, the argv assertion in the same test does the protecting. The real-runtime evidence (line 494) has no `QOR_ROOT` run.
- **N130**: the Feature Inventory row (line 602) names `--boundary` but not `--ledger`. The V76 disposition's search summary (line 143) omits LD12 and T4.23 from the places it found.

## Confirmations

- The only changes from `plan-iter12.md` are the iteration header, the N64 text, the N120 text, the iteration-12 cross-check correction, the iteration-12 history block (V76 and the notes), open question (f), the `--ledger` additions at LD12, line 425 and T4.23, the `:324`/`:462` citations at 241 and 243, and the N126 text in LD29.
- No new dependency, file or capability was added.

## Pass summary

| Pass | Result |
|---|---|
| Security (L3) | No placeholders or bypasses. The V76 fail-open is closed. |
| OWASP | A04 closed. No A03/A05/A08 issue introduced. |
| Ghost UI | None |
| Razor | Declared files unchanged. |
| Dependencies | None added |
| Orphans | None |
| Macro architecture | Consistent. LD12 and LD33 are a single source. |
| Test functionality | T4.23 invokes the unit (N129) |
| Infrastructure alignment | SDK and qor-logic citations verified (N128) |
| Version applicability | Feature class, v6.1.0 |

## Documentation Drift

Advisory only. The glossary entry for the declared term 'governance provider' is not yet present. Its home is created by PR-3, as declared.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases. Step 0.5 session-total fired (count 4); owner override 2c8a58bf applies.

## Required next action

`/qor-implement` is authorized for the program plan at iteration 13 (sha256 b1f80dbf...). Each later per-PR plan carries its own gate. N128-N130 can be folded into the PR-3 plan.
