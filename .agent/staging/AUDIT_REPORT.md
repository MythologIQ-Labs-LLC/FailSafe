# AUDIT REPORT

**Date**: 2026-12-03
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), binding re-audit
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 2, sha256 b16722aea2d10a0e9e26cfa7079bbae2ca285023ea5e5007913dcba72ec910b5, verified; supersedes 5386a2f5..., preserved byte-identical (CR-stripped) at `.failsafe/governance/evidence/issue-723/plan-iter1.md`)
**Branch / head**: local `pr723/fix-719-publication-scope` at eb7325e6 (on d0e1501e); PR head 1ce100c4a361563c0fb66004eaa1434bf3dd02c6; origin/main ad94b9dd5ee299eb05659f19a678dacb918e5ea9
**Session**: `2026-12-03T1651-b6fe26` (plan #979, chained from audit #978)
**Risk Grade**: L3
**Mode**: solo, by a fresh-context Judge that is not the plan author. `audit_risk_score` sets `option_b_required: true`, and this independent audit is the Option B review.

## Verdict: VETO

Category: `coverage-gap` (two grounds).

### Summary

Iteration 2 closes every ground of the first audit (V1 to V4), and the closures reproduce. The Judge re-ran the 1ce100c4 push against the plan's push for G3, G5, G8 and G12. The baseline is red for G3 (the remote gets the moved tip), G5 (the competing base-SHA branch is fast-forwarded to the approved SHA) and G8 (the annotated tag is published). G12 fails closed on both sides (rc 128). The module push is green in all four cases. This matches the red/green table at plan:128-146.

The merge conflict list re-measures exactly at the new head. The test-file sizes and the 46-line `runGovernedCommitFlow` re-measure exactly. LD5's full-name comparison behaves as G16 needs (`ls-remote` returns both tail-matched decoys). LD1 to LD12 are unchanged apart from LD5, which tightens.

Two new plan-text defects remain, both in the tests that are meant to prove the L3 boundaries.

1. Iteration 2 introduces an environment switch that swaps the publication guard for the 1ce100c4 behaviour. The plan places it in a test fixture. It does not commit that production code never reads it, and nothing tests that commitment.
2. The F2 allowlist strips `-c core.fsmonitor=<any>` and `-c filter.<driver>.(clean|process|required)=<any>` before matching. A pre-consent command that sets a program-running value for those keys would therefore pass the test meant to prove "only local commands before consent".

## Step 0 and preflight

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | all OK (0 non-OK lines) |
| Plan hash | b16722ae... equals the expected value, `plan.json` `plan_sha256` and the #979 Content Hash; `plan.json` is byte-identical to `plan-iter2.json`; `supersedes_plan_sha256` = 5386a2f5... |
| #979 chain | Chain = SHA256(content \| prev #978 2d937475...) = 6ec2ed65f1b6c00aee685a3f61581e60487cd6f0ca68652770f57aa497960382, recomputed |
| Step 0 prior artifact | found, valid, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 (`**iteration**: 2`, no draft marker) |
| Step 0.4 unchanged-plan | should_skip false |
| Step 0.5 `cce.check` / `check_session_total` | None / None (one prior VETO in the session) |
| Step 0.6 lints | plan_test, enumeration, grep (5 citations truth-checked), text_consistency, delivery_branch, signature_widening, data_round_trip, feature_tdd, gate_schema_freeze, runtime_contract_walk: rc 0. ci_coverage: WARN (semgrep pip install), unchanged from iteration 1. The repo-wide lints (workspace_fragility, live_progress, publication_boundary, sg_closure crash) are unchanged and out of plan scope. |
| Prompt injection canaries | rc 0 |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |

## Closure of audit #978 grounds

| Ground | Iteration 2 | Judge re-check | Status |
|---|---|---|---|
| V1 red-first stub undefined | `baselineGuard`: the four checks return ok and run no Git; `pushCreateOnly` = 1ce100c4 `push -u origin <branch>`; per-case table; G8 asserts branch = SHA and ok; G5 competing branch at base SHA | exp3 re-probe: baseline G3, G5 and G8 FAIL, G12 PASS; module G3, G5, G8 and G12 PASS. The logic rows (L0, G1, G2, G4, G6, G7, G10, G11, G13, G15, G16a red; G9, G14, G16b/c green) follow from the baseline definition. The deviation rule (plan:148) forbids re-labelling | closed |
| V2 F2 denylist | explicit allowlist of discovery, snapshot and LD7 prefixes; non-empty requirement (each expected prefix must be seen); denylist kept for No | prefixes match every pre-consent `git(` call in `governedCommitSelection.ts` (lines 46, 58, 99, 119, 121, 131, 200, 215) and LD7. One new defect, see V2 below | closed, new defect |
| V3 Affected Files, conflicts | Discovery and Selection tests, `github-checks.md:12`, `INTEGRATION_PORTFOLIO.md:197` listed; five-file conflict list with a rule per file | `git merge-tree --write-tree --name-only eb7325e6 origin/main`: CONFLICT in exactly `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`; `INTEGRATION_PORTFOLIO.md` auto-merges. Main's AUDIT_REPORT.md equals `evidence/issue-682/AUDIT-PLAN-iter2.md` (sha256 b189cdff... both, CR-stripped); main's session is `2026-12-02T0439-1cb474` (#682, sealed) | closed |
| V4 Razor | table at plan:263-273; `runGovernedCommitFlow` to at most 40 lines through `recheckSelection` and `offerLink`; new test files at most 250 lines, fixture at most 150; over-limit files do not grow | sizes re-measured at 1ce100c4: Selection 428, delivery-assessment 339, `runGovernedCommitFlow` 46 (47-92). Iteration 1 measured the others (455, 425, 351, 285, 247, 193, 247, 174, 60) | closed |
| N1 | directive identified as the owner's chat instruction, not a recorded artifact; explicitly does not answer O1-O3 | O1-O3 still fenced; closure stays conditional (step 8) | closed |
| N3 | LD5 full-string equality; decoys discarded; G16 (a)(b)(c); residual in limitations | exp3: `ls-remote --refs origin refs/heads/main refs/heads/fix/x` returns the exact line plus both decoys | closed |
| N4-N6 | dispositions recorded; N5 named in limitations and contract | accepted | closed |

## Security Pass (L3)

- [x] No placeholder auth, no hardcoded secrets, no mock auth in production design.
- [ ] **No bypassed security checks.** The plan adds a guard-replacement switch (`FAILSAFE_PUBLICATION_BASELINE=1` read by `guardUnderTest()`). It names no prohibition on production code and no check that enforces one. See V1.

Structural note: today the switch cannot reach an installed extension. `.vscodeignore` excludes `src/**` and `out/**`, and the VSIX runs the esbuild bundle `./dist/extension/main.js`, which contains only what production imports. No production module reads `process.env.FAILSAFE*` today. That holds only as long as no implementer imports the fixture or reads the variable from production code, and the plan neither forbids that nor tests for it.

## OWASP Top 10 Pass

A04 (insecure design): a guard-disabling switch with no stated or tested containment is the V1 ground. A03, A05 and A08 are unchanged from iteration 1, with no violation.

## Ghost UI Pass

The prompt string and LD8 enforcement are unchanged. No violation.

## Section 4 Razor Pass

| Check | Limit | Blueprint proposes | Status |
|---|---|---|---|
| `governedCommitPublication.ts` | 250 / 40 / 3 | declared | OK |
| `governedCommit.ts` / `commitPushOpenPr` | 250 / 40 | 407 -> at most 365 / 227 -> at most 185, disclosed reduction, no new logic | OK (#703 and #707 precedent, accepted at #978) |
| `runGovernedCommitFlow` | 40 | 46 -> at most 40 (two helpers of at most 15 lines) | OK |
| `governedCommitFlow.ts` | 250 | at most 215 | OK |
| new test files / fixture | 250 | at most 250 each; fixture at most 150 | OK |
| over-limit test files | 250 | no growth; any exception named per file | OK (disclosed, as in #703) |
| added or changed test bodies | 40 | at most 40; `suite()` callbacks measured and disclosed | OK |
| nested ternaries | 0 | none | OK |

## Test Functionality Pass

| Test | Invokes unit? | Asserts output? | Verdict |
|---|---|---|---|
| L0, G1-G16 | yes | yes (return values, remote refs, trees, tags) | PASS |
| G8 | yes | ok, branch = SHA, 0 tags | PASS (V1 of #978 closed) |
| F1, F3-F7 | yes | yes | PASS |
| F2 | yes | allowlist plus non-empty | **VETO (V2)**: unpinned `-c` values |
| Production never selects `baselineGuard` | no test | n/a | **VETO (V1)** |

## Dependency Audit

No new package. PASS.

## Macro-Level Architecture Pass

The guard module, the scope value object, one-way imports and helper extraction in the flow all stay coherent. The baseline lives in `src/test/shared`. PASS, subject to V1 (the test seam must not cross into production).

## Feature Test Coverage Pass

The FX885 rows (three test paths) carry behavioural descriptors. FX1008 n/a-justified is unchanged. PASS.

## Infrastructure Alignment Pass

Full re-walk of LD1 to LD12 at 1ce100c4. The LD1 (`:91`, `:41`), LD4 (`:287`), LD6 (`githubPushBinding.ts:18`) and LD9 (`:144`) citations match. LD5's new tail-match statement matches observed Git behaviour (exp3). The listed contract anchors exist (`github-checks.md:12` -> `governedCommit.ts:309`; `INTEGRATION_PORTFOLIO.md:197` -> `:293`). The Discovery D5 regex is at `governedCommitDiscovery.test.ts:170`. The precedent `issue-682/AUDIT-PLAN-iter2.md` is on origin/main. No mismatch.

## Filter-Stage Ordering Coherence

Unchanged from #978. Destination is checked before the first egress, LD5 before the push and LD5(sha) before the PR. No inversion.

## Orphan Detection

The new `governedCommitPublication.remote.realGit.test.ts` is collected by the `npm test` glob, like its sibling. `baselineGuard` and `guardUnderTest` live in `publicationGitFixture.ts` and are imported by both guard suites. Connected.

## Documentation Drift

None (`terms: []`).

## Grounds (VETO)

### V1 (coverage-gap): the guard-replacement switch has no stated or tested production exclusion

Plan:121-126 add `baselineGuard`, which runs no checks and pushes the branch name, as 1ce100c4 did. They also add `guardUnderTest()`, which returns `baselineGuard` when `FAILSAFE_PUBLICATION_BASELINE=1`. The plan says these live in `publicationGitFixture.ts` and that "CI and the normal gate never set it". It does not:

- state that only `src/test/**` may define or read `FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest` or `baselineGuard`;
- state that `governedCommit.ts` and `governedCommitFlow.ts` import the publication functions statically from `./governedCommitPublication`, never through a selector;
- add any test or lint that fails when a non-test source file, or the built `dist/extension/main.js`, contains those identifiers.

Without these, nothing at implement or substantiate time can show that an installed extension cannot run with the guard replaced. The planned suites run the same bodies against both implementations, so they cannot detect production selecting the baseline either. With the variable unset, production selecting the module looks the same as production selecting nothing.

**Required next action:** Governor: amend the plan to state the restriction as a Locked Decision. Add a `test:node` check that scans `FailSafe/extension/src` (excluding `src/test/**`) and the packaged bundle (`dist/extension/main.js` after `npm run compile` or `build:package`) for `FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest` and `baselineGuard`, and fails on any hit. Add a red proof: a scratch insertion of the identifier into a production file makes it fail. Re-run `/qor-audit`.

### V2 (coverage-gap): the F2 allowlist accepts program-running `-c` values before consent

Plan:219 strips `-c <key>=<value>` "where the key is `core.fsmonitor` or `filter.<driver>.(clean|process|required)`" before prefix matching. The value is not constrained. Git runs `core.fsmonitor=<path>` as a hook on `status` and `ls-files`, and it runs `filter.<d>.clean=<cmd>` and `filter.<d>.process=<cmd>` on racy entries. A pre-consent argv such as `-c core.fsmonitor=/tmp/x status ...` would pass F2, even though it runs a program before consent: the class `preConsentGitOptions` (`governedCommitSelection.ts:44-59`) exists to suppress.

Coordinator question: the blanking options themselves are acceptable before consent. `core.fsmonitor=false`, `filter.<d>.clean=` (empty), `filter.<d>.process=` (empty) and `filter.<d>.required=false` disable execution, and the `config --get-regexp` read that names the drivers runs nothing. Only those exact values may be stripped. The existing behavioural tests (`governedCommitDiscovery.test.ts:76`, `governedCommitSelection.test.ts:250`) catch the configured hook and filter running. They do not catch a regression that injects a different program through `-c`.

**Required next action:** Governor: amend F2 so that the matcher strips only `-c core.fsmonitor=false`, `-c filter.<driver>.clean=`, `-c filter.<driver>.process=` and `-c filter.<driver>.required=false`, where `<driver>` is a driver named by the same run's `config --get-regexp ^filter\.` output. Any other `-c` before consent fails the test. Re-run `/qor-audit`.

## Notes (non-blocking)

- **N1 (G16(a) fixture).** Deleting `refs/heads/main` through a push to the bare remote is refused (`receive.denyDeleteCurrent`, exp3). The fixture must delete it with `update-ref -d` in the bare repository, or use a base branch that is not the bare HEAD.
- **N2 (baseline run).** The plan should name the exact command that sets `FAILSAFE_PUBLICATION_BASELINE=1` for the extension-host run, and confirm the variable reaches the extension host under `vscode-test`. Use a process-local variable only, never a user or system environment change.
- **N3 (LD5 change).** Iteration 1 refused extra lines; iteration 2 discards lines whose name is not exactly requested. This is safe, because only exact-name lines can satisfy or block, and duplicates of an exact name still refuse.
- **N4.** Issue closure stays fenced: #715 conditional, #476 open, #719 a closed pull request, and no closing keywords in the PR body (re-read at #978).
- **N5.** Judge scratch scripts and outputs (`exp3.sh`, `exp3.out`) are in the session scratchpad and not committed.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

Cycle-count note: this is the second VETO in session `2026-12-03T1651-b6fe26`. The signatures differ ({test-failure, coverage-gap, infrastructure-mismatch, razor-overage}, then {coverage-gap}), and the escalator returned None. `coverage-gap` recurs. Before iteration 3, for each L3 boundary the plan tests (no egress before consent, guard always active, create-only, exact base), name the regression the test must catch and check that the assertion fails under it.

## Disposition

VETO. Governor: amend the plan for V1 and V2 (plan text only; LD1 to LD12 and the iteration-2 closures stand) and re-run `/qor-audit`.
