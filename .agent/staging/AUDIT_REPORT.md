# AUDIT REPORT

**Date**: 2026-12-10
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), audit of a post-seal amendment
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 8, sha256 74dd17d4199d8fe470355cdda157cfdd3aa5353a69c45a44525567cca992e1ab, verified on the committed blob; supersedes iteration 7 b58ddd63..., preserved in Git at e6f387a7)
**Branch / head**: local `work/723-execbit` at 94dc47be (plan commit); parent ff607167 (merge of main 9c70ad92 and round-4 re-chain)
**Session**: `2026-12-10T0440-c9c1ea` (plan #1178, chained from seal #1177)
**Risk Grade**: L3
**Mode**: solo, by an independent fresh-context Judge that did not write the plan. `audit_risk_score` requires Option B (high-citation-surface); this fresh-context audit is that independent review. No Codex plugin or external reviewer is configured.

## Verdict: VETO

### Summary

The defect is real. The line counts are correct. The scope is exactly 87c18f73 plus 3838517d, and the two conflicts resolve as the plan states. The Judge's own statement-level diff shows that the moved code is behavior-equivalent. The records verify.

The plan nevertheless fails on two plan-text grounds:

- **V1**: the native evidence the plan cites for equivalence is the unchanged test suites. Judge-run mutation shows those suites cannot detect refusal-text changes, argv changes, or the deletion of the entire staged-manifest verifier on this host.
- **V2**: the baseline correction calls the `commitPushOpenPr` finding "not pre-existing" relative to main and "introduced by this PR". On main 9c70ad92 that function is already 58 lines, over the 40-line limit.

Neither ground is a code defect. Both require amending the plan text.

## Diff scope (ff607167..94dc47be)

Files changed:
- the plan (72 lines changed);
- `.failsafe/governance/evidence/issue-723/plan-iter8-gate.py` and `entry-1178-spec.json` (new);
- `plan-iter1.json` and `plan.json` gates with provenance (new session);
- `.qor/session/current`;
- GOVERNANCE_INDEX (one Last Reviewed line);
- META_LEDGER (#1178).

No source, test, contract or workflow file is touched.

Plan hunks:
- iteration header;
- one iteration-8 exclusion (the commits taken and not taken);
- the iteration-8 baseline correction;
- LD19;
- Phase 7 (verification, affected files, preservation tests, Simplification Test, publication boundary);
- one boundary-regression row;
- two Razor rows;
- the iteration-8 review dispositions;
- iteration-8 DoD D1-D4.

LD1-LD18 and Phases 1-6 are unchanged.

## 1. Defect and line counts (Judge-measured)

Measurements used the TypeScript compiler API (every function-like node's line span, plus if/loop/try/switch nesting) and `wc -l`.

| Unit | main 9c70ad92 | 1ce100c4 | 0c335c92 / ff607167 | 87c18f73 |
|---|---|---|---|---|
| `governedCommit.ts` lines | 209 | 407 | 331 | 188 |
| `commitPushOpenPr` lines (nesting) | 58 (1), lines 83-140 | 227 (4) | 171 (4), lines 71-241 | 27 (2) |
| `governedCommitStaging.ts` | absent | absent | absent | 189 lines; longest function 35 (`verifyFile`); nesting at most 2 |

- **Blob identity**: `governedCommit.ts` has blob d494940f at both 87c18f73^ and ff607167, so the pre-image is byte-identical. The result blobs are 32c8deaf (`governedCommit.ts`) and bf62daf5 (`governedCommitStaging.ts`), as the plan and staging comment 7462614243 state.
- **LD19 grep evidence**: all four lines (83, 71, 72, 178) were re-checked and match.
- **Codex P1 4794400635** (read via API) is on 0c335c92, `governedCommit.ts:170`, and cites AGENTS.md line 19 ("max 40 lines/function, 250 lines/file, nesting <=3").
- **Main is not the iteration-1 baseline**: `merge-base --is-ancestor 1ce100c4 9c70ad92` returns 1 (not on main), and 1ce100c4 is an ancestor of ff607167. So the iteration-1 numbers (407/227) were PR-branch values.
- **The file finding is introduced by this PR**: 209 -> 331. The function finding is not: see V2.

## 2. Scope and conflicts (Judge-run trial, reverted)

- **The commits**:
  - 87c18f73 (parent a1105538) touches only `governedCommit.ts` and the new `governedCommitStaging.ts`.
  - 3838517d touches only `docs/FEATURE_INDEX.md` and `governed-commit-pr.md`.
- **The trial**: `git cherry-pick -n 87c18f73` applies cleanly on 94dc47be. `git cherry-pick -n 3838517d` conflicts in exactly the two places the plan names.
- **The resolution**: a word-level diff of the conflict sides confirms both as the plan states.
  - FX885: 3838517d's row adds `governedCommitStaging.ts` and differs from HEAD only in `M1-M4` versus `M1-M6`. The resolution takes 3838517d's row and restores `M1-M6`.
  - `governed-commit-pr.md`: 3838517d's paragraph re-anchors `statusPaths` (`:312-331` -> `:169`) and adds the `governedCommitSelectionFiles.ts:136` owner-bit citation. It is a superset.
- **Match with the plan's own trial**: the Judge's resolved diff has the same changed lines as the plan's scratch-trial diff.
- **3b2eb15d, 1c3909cc and 504d9ecc** are listed as not taken. `carried_commits` in the gate payload matches.

## 3. Behavior equivalence (Judge-run diff)

The Judge extracted the 87c18f73 removed lines and compared them with `governedCommitStaging.ts`, normalized for indentation. The only differences are:
- the helper signatures and their returns: `{ literalPaths }`, `{ prefix }`, `{ actual }`, `undefined`, plus the `prepareCommit` composition;
- the `StagedEntry` type alias;
- `req.approvedFiles` passed in as the `approvedFiles` parameter;
- `continue` becoming `return undefined` inside the per-file loop body;
- the `if (req.approvedFiles)` block becoming an early return;
- two dropped comment lines ("Directory consent is a finite list...").

Every refusal string, every Git argv array and every condition is byte-identical. The call order is preserved:

1. path validation
2. exact selection
3. status
4. initial index
5. `checkout -b`
6. `symbolic-ref`
7. switched index
8. `add`
9. `show-prefix`
10. outside-selection
11. `ls-files --stage`
12. per-file mode, raw hash, filtered hash and raw re-hash

Further checks:
- **Return discrimination**: every `GovernedCommitResult` carries `step`, which is a required field. The `{ prefix }` and `{ literalPaths }` shapes do not, so `'step' in x` discriminates correctly, including for the bare `{ step: 'noop' }` from an empty status.
- **No runtime cycle**: `governedCommitStaging.ts` imports `governedCommit` types with `import type` only.
- **Toolchain on the trial**: `npm run compile` rc 0, `eslint --max-warnings 0` on both modules rc 0, and the module is emitted and connected through `commitPushOpenPr`.
- **Owner reply 4813335993** was read via API: 69 scenario pairs, identical argv and results, transpileModule only. The plan quotes it accurately.

## 4. Preservation tests: adequacy and non-vacuity (Judge-run)

The plan names nine plain-Mocha suites. The Judge ran them on Node 22.24.0 and Git 2.55 Windows:

| Run | Result |
|---|---|
| before, at 94dc47be | 125 passing, 1 pending |
| after the resolved trial | 125 passing, 1 pending |
| test names | identical |
| FX1003 (`integration-contracts.test.cjs`) on the trial | 91/91 |

Single mutants were then applied to the trial's `governedCommitStaging.ts`. Each was compiled and run against all nine suites, and the file was restored afterwards.

| Mutant | Change | Result |
|---|---|---|
| A | `verifyManifest` not called (entire staged-manifest verifier removed) | **survives**, 125 pass |
| B | `symbolic-ref` branch-identity check disabled | killed (1 fail) |
| D | raw re-hash after the filtered hash disabled | **survives** |
| E | `stageFiles` before `createBranch` | killed (33 fail) |
| F | `${prefix}` dropped from the exclusion pathspec | killed (1 fail) |
| G | switched-index check disabled | killed (1 fail) |
| H | `--ignore-submodules=none` dropped from the initial-index argv | **survives** |
| I | refusal text "require manual review" reworded | **survives** |
| J | manifest set-size and membership check disabled | **survives** |
| K | staged-mode-equals-approved-mode check disabled | **survives** (M5 pending on win32; not established on Linux) |

The suites guard the call order, branch identity, scope prefix and switched index. They do not guard refusal texts, the initial-index argv, or any part of the staged-manifest verification. The manifest verification is the larger half of the moved code: `readApprovedIndex` and `verifyFile` are 61 of its 189 lines, and they implement the #715 consent contract's post-staging checks.

## Findings

### V1 (test-failure; SG-035 acceptance question at refactor scope): the plan's native equivalence evidence is vacuous for the moved manifest verifier, refusal texts and argv

LD19 asserts "No refusal text, Git argv, call order or result changes". Simplification Test item 4 cites "the unchanged suites above and the owner's 69 scenario pairs". Item 7 claims "Equivalence: identical suite results before and after on the same host and toolchain". D4 makes identical suite results the deliverable.

The SG-035 acceptance question asks: if the unit's behavior were silently broken, would the guard fail? Mutants A, D, H, I, J and K show the answer is no for most of the moved code. The owner's 69 scenario pairs are the only evidence that covers those paths, and the plan records them as "not re-run here". The owner's archive is excluded as unavailable to this cycle. As written, the plan's in-repository proof of equivalence does not establish what LD19 asserts.

The Judge's statement-level diff (section 3) shows that this particular patch is in fact equivalent. The ground is the plan's evidence claim, not the code.

**Required next action (Governor: amend plan text, re-run /qor-audit):**
- (a) Declare a non-vacuous native equivalence proof for the implement and seal phases. For example:
  - result blob identity, `governedCommit.ts` 32c8deaf and `governedCommitStaging.ts` bf62daf5, checked after the cherry-pick;
  - a recorded, indentation-normalized statement-level diff of the moved lines whose only differences are the enumerated wrapper changes.
  Or add preservation tests that kill mutants A, D, H, I, J and K. Adding tests requires the owner's decision, because Phase 7 excludes test changes.
- (b) Restate items 4 and 7 and D4 so that suite identity is not presented as proof of equivalence.
- (c) Disclose the mutation-surviving coverage gap (manifest verifier, refusal texts, initial-index argv) as a residual.

### V2 (specification-drift): the baseline correction misstates the function finding relative to main

The iteration-8 correction states "Against main the findings are not pre-existing". The Razor row "(iteration 8, correction)" calls both the file and the `commitPushOpenPr` findings "introduced by this PR relative to main".

On main 9c70ad92, `commitPushOpenPr` spans 58 lines (83-140), already over the 40-line limit. This PR grows it to 171 lines and raises nesting from 1 to 4. The file finding (209 -> 331) is introduced. The function finding pre-exists and is enlarged. The correction's own next sentence ("grows the function excess") contradicts its "not pre-existing" clause.

**Required next action (Governor: amend plan text, re-run /qor-audit):**
- state the main baseline per finding: the file limit is crossed by this PR; the function limit was exceeded on main at 58 and grown by this PR to 171 with nesting 4;
- correct the Razor row's status column to match.

## Confirmations (not grounds)

- **Records**:
  - the committed plan blob sha256, `plan.json` / `plan-iter1.json` `plan_sha256` and the #1178 Content Hash are all 74dd17d4...;
  - `supersedes_plan_sha256` is b58ddd63...;
  - #1178's Previous Hash is a5203fe5... (#1177's chain);
  - `chain_hash(74dd17d4..., a5203fe5...)` = d040d160ddb70ffba44ff1a6ca4ba8ca16a714cd49f167981915d56ccfd3800b, recomputed with the qor-logic primitive.
- **Gate provenance**: `verify_sidecar` gives payload_ok and hmac_ok for `plan.json` and `plan-iter1.json`.
- **Ledger**: `verify-ledger --post-anchor --boundary 382` is post-anchor clean.
- **Exclusion of d5dccdf4**:
  - the iteration-7 exclusion text is unchanged: "not a rejection, an implementation or a resolution of that candidate";
  - the gate payload `excluded_candidates` carries the same negations;
  - the #1178 body reads "not rejected, implemented or resolved";
  - Phase 7 does not take it;
  - `git cat-file -t d5dccdf4...` fails here (not in the repository);
  - the candidate itself was not judged.
- **Publication boundary**: `publication_boundary_lint` gives 754 both at 94dc47be and with the trial applied, which equals the plan's claim. The new module adds no slug, path or identifier.

## Adversarial passes

| Pass | Result |
|---|---|
| governance-health skill-entry | 8/8 OK |
| Plan-iteration status lint (Step 0.3) | rc 0 |
| Prompt injection canaries | rc 0; 4 `<script` WARNs in META_LEDGER beyond 870 KB, pre-existing ledger prose, none in the plan |
| Version applicability | not applicable (`change_class: feature`; no version bump or release in scope) |
| Security L3 / OWASP | no auth, credential or bypass change; argv list-form unchanged; no deserialization; fail-closed refusals moved intact |
| Ghost UI | none (no UI) |
| Razor | trial: `governedCommit.ts` 188, max function 27, nesting 2; `governedCommitStaging.ts` 189, max function 35, nesting 2; no nested ternary. Within limits |
| Test functionality | **V1** |
| Dependency | none added |
| Macro architecture / orphans | new module imported by `governedCommit.ts`; type-only back-import; no cycle at runtime |
| Feature test coverage | FX885 row extended; behavioral descriptor unchanged |
| Infrastructure alignment | every iteration-8 citation re-measured (LD19 greps, blobs, comment ids); `plan_grep_lint` 4 WARNs are at lines 51 and 411 from earlier iterations |
| Filter-stage ordering | order unchanged (section 3); mutant E confirms the suites guard it |
| Baseline correction | **V2** |

## Notes (non-blocking)

- **N1**: 3838517d's text labels `governedCommitStaging.ts` "unadmitted #723 staging refactor, not released" in `governed-commit-pr.md`, and "unadmitted #723 staging refactor" in FX885. After this cycle admits the module, "unadmitted" is stale. The plan forbids deviating from 3838517d's text, so the amendment should state whether the label stands or changes.
- **N2**: the extension-host suite (`npm test`, including `governedCommitLink.test`) and the full `npm run test:node` were not run by the Judge.

## Audit gate

**Not written.** The human_oversight value for this cycle is pending an owner decision, so `.qor/gates/2026-12-10T0440-c9c1ea/audit.json` stays absent whatever the verdict.

## Disposition

VETO (V1, V2; plan-text). Next: the Governor amends plan iteration 9 per the required actions above, then re-runs an independent /qor-audit. No implementation, push or GitHub write.
