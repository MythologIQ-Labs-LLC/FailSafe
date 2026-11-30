# AUDIT REPORT

**Tribunal Date**: 2026-11-30T18:25:00Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 13, sha256 d5bf61d8c009959d920978b35d3f14fee3d0903c04a0cddf68be6548118a019c)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter13.json`, which is JSON-identical to the working-tree `plan.json` (updated, uncommitted). The gate records `iteration` 13, `source_revision` 6b1b46c8, `doc_tier` standard and `supersedes_plan_sha256` 6c58ca2b... (iteration 12). `git diff 6b1b46c8 fc2624d4` touches only `plan-gate-iter9.py`.
**Baseline**: protected `main@938ed119`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `fc2624d4`.
**Session**: `2026-11-29T1625-7fd869`, passed explicitly everywhere (N83).
**Prior**: iteration 12 VETO V56-V58 (Entry #1032, `AUDIT-PR1-PLAN-iter12.md`, SG #370).
**Owner decisions**: 14 and 15 are not reopened. The audit checks whether the plan carries them out correctly.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this dispatch is the Option B review. The Codex plugin is unavailable, so this is a solo audit; a `codex-plugin` shortfall was emitted (c02c3214...).
**Tooling**: qor-logic 0.176.1 (`python -m qor...`), `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.

---

## VERDICT: VETO

---

### Executive Summary

V57 and V58 are closed. The Judge's re-run of strict Step 4.7, using the iteration-13 candidate entries, passes at `standard`. Every `referenced_by` file and home holds up once step 6 is reworded. The drift report has a place (one comment on open issue #463, repeated in the seal record) and is a D3 deliverable. Decision 15 is restricted to PR-1.

V56 is only partly closed. Keeping build and validation on the development host is consistent with decision 14 as the owner worded it. The guest sha256 recomputation, the VSIX-to-head record, and the host annotations in D4 and the CI Commands are present. But LD21 justifies the host choice with a claim that is false. It also left the real-artifact checks line, which V56 explicitly named, without host annotations.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact (session explicit; `session_id()` not called) | found, valid |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` false |
| 0.5 escalation | `check` None; `check_session_total` **fired**: signature ebde687b6b884205, count 3, `/qor-remediate` (N82) |
| 0.6 lints | test, enumeration, text-consistency, delivery-branch, signature-widening, data-round-trip, feature-TDD and gate-schema-freeze clean; `plan_grep_lint` 16 WARN (N89); `ci_coverage_lint` 1 pre-existing WARN (semgrep) |
| Prompt injection | rc 0; 4 pre-existing `<script` code-span WARNs in META_LEDGER |
| Version applicability | SKIP (no pyproject.toml; same as #1030/#1032) |

### Diff scope

`diff pr1-plan-iter12.md <plan>` touches only the iteration number, the iteration-12 history block, decisions 14-15, LD20, LD21, one Affected File (`docs/ARCHITECTURE_PLAN.md` step 6), D3, D4 and one CI Command. No test, Razor, workflow, source or dependency decision changed. The Security, OWASP, Ghost UI, Razor, Dependency, Macro, Orphan, Test Functionality and Feature Test passes from iteration 11 (PASS #1027) still apply. The new Affected File is a documentation edit with no orphan risk.

### V56 verification

- **Decision 14 consistency.** The owner's words move "the local probe and test:node" to the VM and say nothing about build or validation. Leaving those on the host, where iterations 1-11 put them, is consistent with that answer. LD17 (a), LD21, D4 and CI Commands lines 271-273 agree.
- **Evidence and binding.** LD21 records the host build, the reproduction build, the validation output, the manifest digest equal to the lock, and the VSIX sha256 with the head commit. The guest recomputes the sha256 before probing. Present.
- **What the host path executes (checked).** See V59: Smart App Control does reach this path.
- **Annotations.** D4 and the CI Commands are annotated. The real-artifact checks line (line 241) is not (V60).

### V57 verification (Step 4.7 simulation)

Script: `<scratchpad>/judge463-pr1-iter13/jsim.py`. It loads `plan-iter13.json` unmodified (adding only `plan_slug`, as at seal) and appends the iteration-13 candidate entries to a glossary copy under gitignored `.failsafe/judge-sim/`, with a relative path. The entries have definitions limited to PR-1, `referenced_by` set to THIRD_PARTY_NOTICES for the first term and ARCHITECTURE_PLAN for the other two, and the LD20 homes. The directory was deleted afterwards and verified absent.

| Tier | Entries | Result |
|---|---|---|
| standard | appended | **PASS**; lenient drift and cross-doc findings `[]` |
| standard | absent | FAIL S2 |
| system | either | FAIL S1 (two registered architecture authorities) |
| later seal (other plan slug) | appended | orphan check PASS via `referenced_by` |

`docs/ARCHITECTURE_PLAN.md` lies outside the strict scan, because `_excluded_by_scope_fence` treats non-living `docs/*` as archive. So no temporary copy of that file was needed. The step-6 rewording is a truth requirement, not a mechanical one. Truth check:

- `THIRD_PARTY_NOTICES.md:4` contains "embedded governance runtime".
- After the planned rewording, ARCHITECTURE_PLAN.md contains all three terms. Today it contains none (`git show 6354d9a2:... | grep -c` = 0, as cited).
- All three homes exist.
- `runtime-manifest.cjs:37` carries `signed: false`, as cited.
- No in-scope `.md` file uses any of the terms.

V57 is closed.

### V58 verification

- LD20 and D3 name one comment on #463 (open; checked with `gh issue view`) and require the seal record to repeat it. Decision 15 reads "It covers PR-1 only". The program plan's lines 151-152 record 14 and 15 as "PR-1 only", which is all PR-1 depends on.
- **Notes**: N72 is recorded, and N76 and N77 are handled (N87). V58 is closed.

---

## Grounds

### V59 - infrastructure-mismatch: LD21's reason that Smart App Control does not reach build and validation is false

LD21 (line 165) and the V56 disposition (line 96) say: "the build executes no target interpreter (LD6) and validation is Node only, so Smart App Control does not reach them". Measured on the development host (`VerifiedAndReputablePolicyState` = 1):

- `package-target.cjs:92` spawns `npx.cmd` through a shell, which runs `vsce package`. That runs `vscode:prepublish` -> `build:package` (`package.json:817-818`) -> `bundle.cjs:1` `require("esbuild")`, which executes `node_modules/@esbuild/win32-x64/esbuild.exe`. `Get-AuthenticodeSignature`: **NotSigned**.
- `validate-vsix.cjs:14-24,134-147` spawns `unzip` when it is on PATH (Git's `usr/bin/unzip.exe`: **NotSigned**), and falls back to `tar` (Microsoft-signed). Validation is not Node only.
- Smart App Control evaluates these binaries. They ran at #1030 only because SAC currently allows them by reputation: SEAL-PR1 "Local real artifact at HEAD" passed under enforcement, and the Code Integrity log has no 3077 event for esbuild or unzip.

The decision is defensible, but the plan's stated reason is false and uncited, while the measured evidence that would support it exists in the repo and is not cited (NR-002). The plan also does not say what happens if SAC later blocks a host step. That evidence is what decision 8 (signing) relies on.

**Required next action:** Governor: amend LD21 and the line-96 disposition. Replace the claim with the measured fact: host build and validation passed under SAC enforcement at #1030 (cite SEAL-PR1), and the host path executes unsigned `esbuild.exe` and, if on PATH, `unzip.exe`, which SAC currently allows. Add the host's SAC state and Code Integrity log for those steps to the LD21 evidence. State that a host block leaves D4 unmet, or name the fallback. Re-run `/qor-audit`.

### V60 - specification-drift: the real-artifact checks line still names no host

V56's remediation required annotating "the CI Commands, line 233 and D4". Line 241 (formerly 233) is unchanged. It lists build, validation, probe and the second build as one sequence, "local at the exact head". Under LD17 (a), "local" means the LD21 host, but LD21 splits those steps between the development host and the VM.

**Required next action:** Governor: annotate line 241 with the host of each step, matching LD21, D4 and CI Commands lines 271-273. Re-run `/qor-audit`.

---

## Notes (non-blocking)

- **N82** Step 0.5 `check_session_total` fired (signature ebde687b6b884205, 3 cumulative, `/qor-remediate`), while the consecutive `check` returned None. The Judge cannot obtain the owner's decline, so no override was recorded. The owner must choose `/qor-remediate` or decline (recorded through `orchestration_override.record`) before iteration 14 is audited.
- **N83** `session_id()` was not called, and `.qor/session/current` was unchanged throughout (`2026-11-29T1625-7fd869`).
- **N84** Decision 15 is a restatement of the proposal the owner accepted, labelled "Owner's answer for PR-1", not a quotation. The content matches. The program plan's line 152 says 15 is "recorded with the owner's words in the PR-1 plan", which is inaccurate. That belongs to the program-plan audit.
- **N85** The host runs Node v24.19.0, so LD21's "npm ci under Node 22 on the host" needs Node 22 installed there. A guest `npm run compile` before `test:node` is still unstated (carried from N76).
- **N86** Two host builds are made, but LD21 does not say which VSIX is staged. Only the manifest, not the VSIX bytes, is required to reproduce.
- **N87** N76 (Node 22 for native modules) and N77 (definitions limited to PR-1) are handled.
- **N88** The PR-1 plan header still cites program plan iteration 6. This is pre-existing.
- **N89** `plan_grep_lint`: 14 WARNs are pre-existing. Two are new: `RELEASE_RECOVERY.md:101` and `THIRD_PARTY_NOTICES.md:4`. Both citations were verified true by the Judge. Force-add `plan-iter13.json` and `plan.json` with the gate records (N78).
- **N90** The Judge's `audit-iter13.json` payload omitted `target_content_hash`. The plan sha256 is in this report and in the ledger entry. The Judge did not rewrite the gate, because a second write would create `audit-iter14.json` and a second history line, which would inflate the session-total count. Effect: Step 0.4 cannot short-circuit a byte-identical resubmission, so such a resubmission gets a full re-audit (fail-safe).

## Documentation Drift

Non-VETO advisory. `render_drift_section` on the iteration-13 gate reports: "Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md." This is expected until the LD20 entries land, and the seal blocks on it.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. `/qor-implement` is not authorized for iteration 13. The owner decides N82. The Governor amends the plan for V59 and V60 and re-runs `/qor-audit` as iteration 14. The Judge did not edit any plan, glossary, workflow or source file, and made no commit, push or dispatch.
