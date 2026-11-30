# AUDIT REPORT

**Tribunal Date**: 2026-11-30T17:06:44Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 11, sha256 c1a5893efc32fd1e921c1a4a93467562a5112b5288bd469ff9dafe8397034db2)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter11.json`. That file is byte-identical to `plan.json` (both sha256 96d74784...; same provenance tag cbcd8a52...), with `iteration` 11, `source_revision` 1f7e5c44 and `supersedes_plan_sha256` e30281d4... (iteration 10). `check_prior_artifact` resolves `plan-iter11.json`, valid. The plan was committed at 1f7e5c44 and not edited after the gate was written.
**Baseline**: protected `main@938ed119`; iteration 10 implemented on the branch at heads `4ede0c14..77978fc2`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `1f7e5c44`. Working tree: only `plan.json` and `plan.provenance` modified (the iteration-11 plan gate, uncommitted).
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter10.md` (PASS, ledger #1025, notes N44-N48). Iteration 10 is preserved at `pr1-plan-iter10.md`; I diffed `git diff 77978fc2 1f7e5c44 -- <plan>`.
**Scope**: the iteration-11 amendment only (owner decision 12, LD19, T1.25, and the touched Affected Files, D4, Feature Inventory and CI Commands lines). Decisions 1-11 and iteration-10 content are not reopened.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. `should_run_adversarial_mode()` is false and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `4697e30e...`).
**Tooling**: qor-logic 0.176.1 (host CPython 3.11), `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`; Git Bash on win32; `gh` read-only queries.

---

## VERDICT: PASS

---

### Executive Summary

Iteration 11 adds one owner-decided seam: a `qualification_only` boolean `workflow_dispatch` input that skips only the qualification rehearsal's published lookup. I checked the two `if` expressions under GitHub Actions semantics, the consumers that could treat a qualification run as release eligibility, the protected-workflow constraints, T1.25's feasibility and the two new grep-lint WARNs. Nothing mandates rejection. Five non-blocking notes (N49-N53; N44-N48 are already used by the iteration-10 report).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Merkle validation at session start | `verify-ledger --post-anchor --boundary 382` clean (head #1026); `governance:ledger-fork` 1044 entries inspected |
| Step 0 prior artifact | found, valid (`plan-iter11.json`) |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` false (c1a5893e...) |
| 0.5 cycle-count / session-total | both None |
| 0.6 lints | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`: no findings. `plan_grep_lint`: 14 WARNs (12 carried, 2 new; N51). `ci_coverage_lint`: 1 unrelated WARN (oss-sast semgrep). |
| 0.7 spec-delta | `delta-no-sections` (does not apply) |
| Prompt Injection | rc 0; no plan hit (3 historical META_LEDGER code-span WARNs) |
| Version applicability | unchanged from iteration 10 (manual): `package.json` 6.0.13 = latest tag `v6.0.13` (non-draft, `gh release view`); feature toward v6.1.0; owner decision 12 keeps 6.0.13 and PR-1 ships no release (owner decision 9). |

### Empirical verification performed by the Judge

#### Diff against iteration 10

Confined to: the iteration line; a new iteration-10 history paragraph; owner decision 12; LD19; the `releaseWorkflow.test.cjs`, `docs/RELEASE_RECOVERY.md` and `native-vsix-qualification.yml` Affected Files rows; the T1.25 bullet; D4; the FX974 row; two CI Commands lines. LD1-LD18, decisions 1-11, T1.1-T1.24 and D1-D3 are byte-unchanged.

#### Factual premises

- Run 46306461963 (`gh run view`): `workflow_dispatch` at `77978fc2...`, conclusion failure; the only failing step is "Rehearse the release guard published lookups"; the upload and every smoke leg were skipped. As stated.
- `v6.0.13` is a published, non-draft GitHub Release. As stated.
- `git show 938ed119:.github/workflows/native-vsix-qualification.yml | grep -n already-published` -> `95:` (the `--checks "vscode,openvsx,release"` line); HEAD line 95 is the same line.
- `git show 938ed119:.github/workflows/release.yml | grep -n already-published` -> `115:` (default checks, `--self-step`).
- `git show 77978fc2:docs/RELEASE_RECOVERY.md | grep -n 'fails by design'` -> `101:` with the quoted text (the plan's `(...)` elides only the workflow name).

#### LD19 truth table (GitHub Actions expression semantics)

`A = github.event_name != 'workflow_dispatch' || !inputs.qualification_only` (lookup), `B = github.event_name == 'workflow_dispatch' && inputs.qualification_only` (scope step).

| Case | `inputs.qualification_only` | A | B |
|---|---|---|---|
| push `release/v*-rc*` | not provided -> null | `true \|\| ...` = run | `false && ...` = skip |
| dispatch, input omitted | default `false` (boolean) | `false \|\| !false` = run | skip |
| dispatch, `false` | `false` | run | skip |
| dispatch, `-f qualification_only=true` | `true` (the `inputs` context preserves booleans; gh's string is coerced for `type: boolean`) | `false \|\| !true` = skip | run |

- A and B are exact complements in all four cases (De Morgan), so exactly one of the two steps runs.
- Fail direction: every falsy or missing value (null, `''`, `false`) makes A run the lookup. Only a truthy value skips it.
- Push-event precedent in-repo: `release.yml:56` reads `${{ inputs.diff_category || 'none' }}` in a workflow also triggered by `push: tags`, so dereferencing `inputs.*` on a push evaluates to a falsy value, not an error.
- Coercion trap checked: the string form `github.event.inputs.qualification_only` would be `'false'`, which is truthy, so `!'false'` would skip the lookup on every default dispatch. LD19 uses `inputs.*` (boolean), and T1.25 pins the exact strings, so a regression to the string form fails T1.25.
- An implicit `success() &&` applies to both `if`s (neither names a status function), so neither runs after an earlier failure; a skipped step does not fail the job, so `smoke` (`needs: package-all`) proceeds.

#### Nothing else becomes conditional

- `package-all` (`native-vsix-qualification.yml:27-112`) has no step with `if:` today; LD19 adds exactly two, and T1.25 asserts they are the only two. The history lookup (`:84-88`) stays unconditional and keeps its own self-step.
- `smoke` (`:114-`) keeps its two existing `${{ !matrix.docker }}` conditions (`:135`, `:143`), its 8 legs and the unconditional probe; T1.25 asserts no smoke step mentions the input.
- `push: branches: ["release/v*-rc*"]` (`:16-17`) stays; T1.25 asserts it.

#### No path from a qualification run to release eligibility

- `release.yml` is triggered only by `push: tags v*` and its own `workflow_dispatch` (`:6-9`). It never names `native-vsix-qualification`.
- The guard "Refuse to rebuild a version that is already published" (`release.yml:115`) has no `if:` and no `--checks`, so it runs `history,vscode,openvsx,release` (`release-artifacts-cli.cjs:54`). Its history lookup reads only `release.yml` runs: `liveLookups(... workflow = "release.yml")` (`release-github.cjs:162`, `:173`), filtered by the tag ref (`:131`).
- Release artifacts come from the run's own `vsix-targets` (`release.yml:146`, `:168`, `:226`; no `run-id`), never `qualification-vsix-targets`.
- The LD15 `runtime-release-block` steps, the `production` environments (`:159`, `:217`) and every publish step are untouched; T1.25 asserts `release.yml` does not contain `qualification_only`.
- No script under `FailSafe/extension/scripts` reads qualification runs. In docs, only `RELEASE_RECOVERY.md:101` names the workflow; it gains the "not release evidence" sentence.

#### Protected-workflow rules

No new trigger type (an input on the existing `workflow_dispatch`); concurrency (`:19-21`), permissions (`:23-24`, `:32-34`), runners, matrix and timeouts are unchanged; no `release.yml` edit. Owner GO at merge remains required.

#### T1.25 feasibility

`releaseWorkflow.test.cjs` already runs in `test:node` with `js-yaml` (`:10`; `package.json:880`). Reading `on.workflow_dispatch.inputs`, `on.push.branches` and step `if` strings is direct. Evaluating the two strings over the cases needs only a small evaluator for `==`, `!=`, `!`, `&&`, `||`, string literals and two context paths. The test therefore invokes the condition logic and asserts run/skip outcomes. It is a functionality test, not presence-only. Replacing the old `unconditional(lookups)` assertion is required, because that assertion would otherwise fail.

### Grounds

None.

### Prior ground dispositions

| Ground | Disposition |
|---|---|
| V1-V45 | CLOSED, no regression (the text they rest on is byte-unchanged) |
| iter-10 N44-N48 | carried to the implement/seal records; untouched by the amendment |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. The skip is opt-in, fails toward running the lookup, and every publication safeguard stays. |
| OWASP Top 10 | PASS. A03: the scope step writes static text and interpolates no input into `run`. A04: fail-closed default. |
| Ghost UI | does not apply |
| Section 4 Razor | PASS (two `if` lines, one short step, one test) |
| Self-application | PASS |
| Test Functionality | PASS (T1.25 evaluates the conditions) |
| Feature Test Coverage | PASS (FX974 descriptor names the skip-only and unconditional-guard assertions) |
| Dependency | PASS. js-yaml already present. actionlint is a local, pinned scratch binary already used in the implement record (`IMPLEMENTATION-PR1.md:54`, 1.7.12, 0 findings), and it is not added to the repository. |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | PASS (all citations verified above) |
| Filter-Stage Ordering | PASS (the scope step sits directly after the lookup it replaces) |
| Orphan Detection | PASS |
| Execution-Continuity | does not apply |

### Non-blocking notes

- **N49.** The concurrency group `native-vsix-qualification-${{ github.ref }}` has `cancel-in-progress: true`. On a `release/v*-rc*` ref, a `qualification_only` dispatch cancels an in-progress push qualification, and a push cancels the dispatch. Any dispatch already behaves this way, and no consumer reads these runs. On that ref, the latest green run may be a qualification-only run, and the `::notice::` is its only marker.
- **N50.** A `qualification_only` run on a published version uploads `qualification-vsix-targets` with version 6.0.13 and bytes different from the published 6.0.13 (embedded runtime). It has 14-day retention and is labeled "not a release". `release.yml` cannot consume it. The scope summary should say the artifact is not the published 6.0.13.
- **N51.** grep-lint shows 14 WARNs against 12 at iteration 10. The two new WARNs are `native-vsix-qualification.yml:95` ("does not reproduce", because the plan quotes only `95:`) and `docs/RELEASE_RECOVERY.md:101` ("no grep-evidence", because the evidence is pinned at `77978fc2` with a `(...)` elision while the lint compares at 938ed119, where the line is `:97`). Only the second concerns `RELEASE_RECOVERY.md`. Both citations reproduce by hand. They are lint false positives, not defects.
- **N52.** T1.25's evaluator is test-authored. The push case is only as faithful as its handling of a missing `inputs` property (null, falsy). The implement record should cite actionlint on the edited workflow (it type-checks `inputs.qualification_only` as bool) and, after merge, the owner-dispatched run's skipped/ran step conclusions.
- **N53.** I found no residue of the reported duplicate plan-gate write. `plan.json` and `plan-iter11.json` are byte-identical with identical provenance. There is no `plan-iter12.*`, and `audit_history.jsonl` has no stray entry. The only trace is mtime (`plan.json` 12:02, `plan-iter11.json` 12:03). `plan.json` and `plan.provenance` are uncommitted.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory and carried from iteration 10. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

`/qor-implement` is authorized for the LD19/T1.25 amendment at plan sha256 c1a5893e..., session `2026-11-29T1625-7fd869`. The protected edit to `native-vsix-qualification.yml` still needs owner GO at merge. The implement record should address N50 and N52.
