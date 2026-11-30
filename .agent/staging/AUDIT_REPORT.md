# AUDIT REPORT

**Tribunal Date**: 2026-11-30T18:31:01Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 9, sha256 6e5fca447aacd51919f21ce50af77fa00499df85d72c3b7da23eb8e95e30032b)
**Plan binding**: the raw sha256 of the plan equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter9.json` (iteration 9, `source_revision` 6b1b46c8, `supersedes_plan_sha256` 687283c7... = iteration 8). Its 9 `ci_commands` equal the plan's CI Commands section line for line (N67).
**Baseline**: protected `main@938ed119`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `72736120`, clean tree.
**Session**: `2026-11-26T0731-e7a823`, passed explicitly. `.qor/session/current` stayed `2026-11-29T1625-7fd869` throughout; `session_id()` was not called.
**Prior**: iteration 8 VETO V52-V55, notes N62-N71, Entry #1031, SG #369, report `AUDIT-PLAN-iter8.md`.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this dispatch is the Option B review. Solo mode; a `codex-plugin` capability shortfall was emitted for the session.
**Sources read**: the installed `@modelcontextprotocol/sdk` 1.32.0 `dist/cjs` under `FailSafe/extension/node_modules`, and the installed qor-logic 0.176.1 package (`importlib.metadata` reports 0.176.1). The Judge also ran the qor-logic 0.176.1 CLI.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 9 closes V52, V53 and V55 against the SDK and the owner record. The V52 authorization lifecycle matches the only path where the SDK re-sends a `tools/call` body. The V53 scope pin covers every point where `auth.js` puts a scope on the wire. Every new SDK citation reproduces at its stated line.

The V54 remediation does not survive contact with the CLI it cites. `qor-logic governance-health` has no `--format` option and exits 2 with a usage line, so the planned witness can never be produced. When `verify-ledger --post-anchor` exits 0, it always prints `post-anchor clean (boundary=#N)`, and it prints disclosed breaks as `DISCLOSED_PRE_ANCHOR BREAK ...`. The planned ALLOW witness therefore fails on any intact ledger, including this repository's own ledger. The plan's iteration-9 cross-check traced the SDK but not the CLI.

The N71 split was applied to LD33 but not to T2.10, T4.23, the Feature Inventory row or the readiness panel. Line 152 says decision 15 was recorded in the owner's words, which is wrong.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan-iter9.json` present; `plan_sha256` = target sha |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | sha differs from iteration 8 (687283c7...); no short-circuit |
| 0.5 escalation | `check` None, `check_session_total` None: the escalation did not fire. Owner override 2c8a58bf stands. |
| 0.6 lints (WARN-only) | text-consistency clean; `plan_grep_lint` 28 WARNs, the known false-positive class (N53/N70) |
| Prompt injection | rc 0; 4 `<script` code-span WARNs in META_LEDGER only |
| Version applicability | `validate()` needs `pyproject.toml`, which this Node repository does not have, so it SKIPs for the missing prerequisite. Manual check: v6.1.0 > tag v6.0.13 = package 6.0.13 |

### Empirical verification performed by the Judge

- `python -m qor.cli governance-health --format json` (empty scratch dir): `qor-logic: error: unrecognized arguments: --format json`, exit 2.
- `python -m qor.cli governance-health` (same dir): prose lines, exit 1.
- `python -m qor.cli scripts governance_health --format json`: one JSON object with `"profile": null`.
- `python -m qor.cli verify-ledger --post-anchor --boundary 382` on this repository: exit 0. Last lines: `DISCLOSED_PRE_ANCHOR BREAK Entry #382: ...` and `post-anchor clean (boundary=#382)`.
- SDK: `streamableHttp.js` 37, 78, 114, 321, 332, 334, 339, 352, 356, 379; `auth.js` 211-227, 299, 376-400, 413, 563, 584, 664-704, 834, 932-936, 985-989, 1038; `client/index.js` 282, 304; `protocol.js` 228; `transport.js` 100; `stdio.js` has 0 occurrences of `setProtocolVersion`.
- CLI: `cli.py` 87-90, 222-224 and the closing `raise SystemExit(main())`; `governance_health.py` 283, 285, 296-320; `ledger_hash.py` 667, 876-880, 883-947.

### Grounds

**V61 (infrastructure-mismatch): the LD33/V54 decision witnesses cannot be obtained from the CLI as specified.**

1. **governance-health.** LD12 routes embedded `governance-health` to `qor-logic governance-health`, and LD33 runs `governance-health --format json`. The CLI subparser defines only `--repo-root` and `--profile` (`cli.py:222-224`), and `_do_governance_health` passes only those two to `gh.main` (`cli.py:87-90`). The call above exits 2 with a usage line, which LD33 maps to `ERROR`, so the capability can never return `ALLOW` or `BLOCK`. `--format` exists only in `qor.scripts.governance_health.main` (`:301`). That entry point defaults to profile `None`, while the CLI defaults to `skill-entry`, so changing the invocation also changes the set of required artifacts.
2. **verify-ledger ALLOW witness.** LD33 says exit 0 needs "only `OK Entry #<n>` and `DISCLOSED_PRE_ANCHOR Entry #<n>` lines". The real output breaks that rule in three ways:
   - every exit-0 run ends with `post-anchor clean (boundary=#N)` (`ledger_hash.py:941`);
   - disclosed breaks print as `DISCLOSED_PRE_ANCHOR BREAK Entry #n` (`:935`);
   - ladder-verified entries print their own wording (`:890`).

   So the witness fails on every intact ledger (measured above), and the Phase 4 D4 real `ALLOW` cannot be met. The rule is also vacuous for a ledger with zero entries, which exits 0 with only the clean line (`:875`, boundary 0). If the rule were loosened, an empty or unparseable ledger would become `ALLOW`, a case the plan itself records upstream exits 0 on.
3. **verify-ledger BLOCK witness.** With no boundary declared (`:876-880`), a failure prints an indented refusal block, and a ledger that fails only by a break or a duplicate prints no `FAIL Entry #<n>:` line. These cases fall to `ERROR`, which is fail-closed, but the plan names neither the boundary source nor how the line pattern is anchored.

T4.23 uses outputs invented for the fake `run`, so no planned test exposes any of this. The SG #367/#369 pattern recurs, this time in the CLI layer.

**Remediation:**
- Name the exact governance-health invocation and profile, with a measured run on the pinned wheel.
- Define the verify-ledger witness from the actual grammar in `ledger_hash.py:883-947`, including the terminal line, at least one `OK Entry`, and the boundary source.
- Copy the T4.23 fixtures from captured real output.
- Add a real-runtime `governance-health` decision case.

**V62 (specification-drift): the N71 split was not propagated.** LD33 gives `EACCES`, `EPERM` and `UNKNOWN` the reason `embedded-runtime-launch-refused`. The rest of the plan still disagrees:
- T4.23 maps those same three errors to `embedded-runtime-blocked-by-policy`, and the same bullet later maps `EACCES` to `launch-refused`, which contradicts itself.
- T2.10 maps `EPERM` to `blocked-by-policy`.
- The Feature Inventory row (line 568) says a refused launch is `embedded-runtime-blocked-by-policy`.
- LD33 and Phase 2 show the readiness panel giving the definite "blocked by Windows code integrity policy" line for "the same state", although LD33 itself says the cause of a refused launch is uncertain.

**Remediation:** make T2.10, T4.23, row 568 and the Phase 2 panel text carry the two LD33 reasons and their distinct wording.

**V63 (specification-drift): owner-decision provenance is misstated.**
- Line 152 says decision 15 is "recorded with the owner's words in the PR-1 plan". PR-1 plan line 131 is a restatement ("Owner's answer for PR-1: reclassify ..."), not a quotation. N84 is upheld.
- Line 151 correctly calls the Phase 2-5 evidence host "this program plan's own planning choice". But Phase 2-3 D4 (line 505), LD23 "Where they run (owner decision 14, V55)" and CI Commands line 578 (`test:runtime`, which decision 14's quoted words do not cover) still give "owner decision 14" as their authority.

**Remediation:** describe decision 15 as an accepted restatement, and label each Phase 2-5 use as the plan's application of decision 14.

### Prior ground dispositions

V52 closed (N91). V53 closed (N92). V54 open as V61. V55 closed: decision 14 is quoted in PR-1 plan line 130 and recorded here as PR-1 only, with the planning-choice disclaimer; the labelling issue is part of V63.

### Note dispositions (N62-N71)

- N62-N65 verified at `protocol.js:228`, `index.js:282`, `auth.js:563/584/664-704`.
- N66: the split into three files is declared in Affected Files and LD27, each file under 250 lines.
- N67: verified.
- N68 and N70: accepted.
- N69: accepted, apart from V63.
- N71: carried as V62.

### Audit Results

| Pass | Result |
|---|---|
| Security (L3) | No stubs, credentials or bypasses. The V61 failure is fail-closed (ERROR), never ALLOW. |
| OWASP | A03/A04/A05/A08: no violation found |
| Ghost UI | No ghost UI. The panel wording is covered by V62. |
| Razor | Every new file is under 250 lines; LD21 dispositions are unchanged |
| Test functionality | T4.23 invokes the unit, but against fabricated CLI output (V61) |
| Dependency | No new dependency |
| Macro architecture / orphans | Every new module is connected (Phase 4 Affected Files) |
| Infrastructure alignment | **VETO: V61** |
| Plan consistency | **VETO: V62, V63** |
| Owner decision 13 | Satisfied: native and hosted surfaces, embedded default, no fallback, no lifecycle mutation |
| Delivery | Four PRs, the #682 dependency and decisions 9/10/11 are preserved |

### Non-blocking notes

- **N91** The V52 binding is sound against the SDK. The only re-send is `streamableHttp.js:352`. The 403 upscope re-send (`:379`) cannot be reached because the adapter throws on `insufficient_scope`. SSE resumption uses GET, which the adapter answers locally. The `_hasCompletedAuthFlow` breaker (`:334`) makes a second 401 throw. The lifecycle does not say what state an authorization is in after the adapter throws (deadline, abort, size cap) before any response. No SDK path re-sends in that case, but the PR-3 plan should make the lifecycle total.
- **N92** The scope reaches the wire only through `:299` -> `:1038`/`:834`. `fetchToken` passes `clientMetadata.scope` to `prepareTokenRequest` (`:985-989`), so the PR-3 provider must not implement that hook, or the egress table must refuse it.
- **N93** The cross-check leaves out `auth()`'s own recovery (`auth.js:211-227`). On `InvalidClientError`, `invalidateCredentials('all')` is followed by a dynamic registration and a `saveClientInformation` write inside a governed call, outside activation. The outcome is still UNAVAILABLE, because the identity bump revokes and the redirect throws. The PR-3 plan should state whether the provider implements `invalidateCredentials` and whether registration is refused outside activation.
- **N94** The refresh x scope trace (`auth.js:376-413`) is correct. In the 401 branch, `_scope` takes the server's scope (`streamableHttp.js:339`), and the authorization-URL check rejects it either way.
- **N95** The LD25 (f) wrapper does not forward `finishAuth`. Activation has to keep the inner transport to call it.

## Documentation Drift

None new. The `system`-tier gap is reported on #463 under PR-1 (decision 15).

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
`veto_pattern.check`: No repeated-VETO pattern detected in the last 2 sealed phases.

Judge observation: iterations 7, 8 and 9 were all vetoed for the same reason: a remediation was checked against one layer but not the next (SG #367, #369). The owner override 2c8a58bf covers the cycle count.

### Next action

Governor: amend the plan text for V61-V63, then re-run `/qor-audit` as iteration 10. `/qor-implement` is not authorized for Phases 2-5.
