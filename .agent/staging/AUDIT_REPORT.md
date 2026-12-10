# AUDIT REPORT

**Date**: 2026-12-10
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), re-audit of a post-seal amendment
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 9, sha256 ab52431c1e88bacb39a2e24d7aff83e62a5e4bee0fb5b9da2747dfde806d1782, verified on the committed blob; supersedes iteration 8 74dd17d4..., preserved in Git at 94dc47be). Judged as the whole of iterations 8 and 9: LD19, Phase 7, E1-E3, the residual and the baseline corrections.
**Branch / head**: local `work/723-execbit` at b16f9f41 (plan commit); parent eb173cb7 (audit #1179 VETO)
**Session**: `2026-12-10T0440-c9c1ea` (plan #1180, chained from GATE #1179)
**Risk Grade**: L3
**Mode**: solo, by an independent fresh-context Judge that wrote neither the plan nor audit #1179. `audit_risk_score` requires Option B (high-citation-surface); this fresh-context audit is that independent review. No Codex plugin or external reviewer is configured.

## Verdict: VETO

### Summary

The two grounds of #1179 are closed on substance:

- **#1179 V1 (equivalence)** is answered. E1 binds the result to the owner-tested candidate blobs, and every #1179 mutant changes those bytes. The Judge prototyped E2 on the blobs and reproduced the plan's numbers exactly. The Judge's own normalized moved-line diff shows no condition, literal, argv or ordering change.
- **#1179 V2 (baseline)** is answered. The baseline is now stated separately for each finding, with correct values.

The records hold, and d5dccdf4 remains correctly excluded.

The iteration-9 text nevertheless introduces three new plan-text defects:

- **V1**: the N1 fix is half-applied, and the plan requires a stale "unadmitted" label to remain in the architecture contract.
- **V2**: deliverable D2 contradicts the new FX885 label change.
- **V3**: E2's line-diff acceptance criterion, read as written, would stop a correct implementation.

None of these is a code defect. Each needs a plan-text amendment of a line or two.

## Diff scope (eb173cb7..b16f9f41)

Files changed:
- the plan (34 lines changed);
- `.failsafe/governance/evidence/issue-723/plan-iter9-gate.py` and `entry-1180-spec.json` (new);
- `plan-iter2.json` and `plan-iter2.provenance` (new), with `plan.json` and `plan.provenance` updated to match;
- GOVERNANCE_INDEX (one Last Reviewed line);
- META_LEDGER (#1180).

No source, test, contract or workflow file is touched.

Plan hunks (from `git diff 94dc47be b16f9f41`):
- iteration header;
- the per-finding baseline correction;
- the LD19 V1 paragraph;
- Phase 7 Affected Files (FX885 label and the evidence script);
- a new "Equivalence proof" subsection with E1-E3 and the residual;
- the Unit Tests heading and lead;
- Simplification items 4 and 7;
- the Razor correction row;
- the #1179 note dispositions;
- D4.

LD1-LD18 and Phases 1-6 are unchanged.

## 1. Did #1179 V1, V2 and N1 get answered?

| #1179 item | Answer in iteration 9 | Judge assessment |
|---|---|---|
| V1 (a) non-vacuous native proof | E1 blob identity (32c8deaf, bf62daf5); E2 literal multiset and ordered argv and refusal comparison plus a normalized line diff; E3 self-test | Substantive. Adopts the remedy #1179 offered (blob identity plus a recorded normalized diff). See section 2. |
| V1 (b) claims restated | LD19 V1 paragraph, Simplification items 4 and 7 and D4 now name E1-E3; the suites are "regression guard only", and identity is "necessary but not sufficient" | Done. LD19's sentence "No refusal text, Git argv, call order or result changes" is now backed by E1 plus the reviewed diff. |
| V1 (c) residual | "Residual (disclosed)" paragraph; E3's undetected-class clause | Honest (section 3). |
| V2 | The correction and the Razor row state the file finding as introduced (main 209, within 250) and the function finding as pre-existing on main (58, nesting 1, already over 40) and grown to 171 (nesting 4) | Correct. Values match #1179's measurements and the Judge's TypeScript-AST run on the result blobs (188/27/2; 189/35/2). |
| N1 | The FX885 label changes. "No other docs text changes" | **Half-applied** (V1 below). |
| N2 | `npm test` and full `test:node` at implement (CI Commands) | Acceptable for a plan. |

## 2. E1-E3 feasibility and fail-capability (Judge-prototyped on the blobs)

**Inputs**: the Judge extracted d494940f (pre-image), 32c8deaf and bf62daf5 into scratch, then wrote an independent E2 prototype:
- a difflib line diff of the pre-image against the result `governedCommit.ts` gives the removed and added lines; all of `governedCommitStaging.ts` counts as added;
- string and template literals are compared as multisets, ignoring comment lines;
- `git([...])` argv arrays and `warning:` refusal values are compared as ordered sequences, with the staging helpers concatenated in file order.

**E2 results on the true blobs**:
- 111 literals removed and 118 added;
- nothing removed that is not added;
- the extra literals are exactly `'./governedCommit'`, `'./governedCommitSelection'`, `'./governedCommitStaging'` (one each) and `'step'` (four);
- the argv sequence matches in order (12 arrays);
- the refusal sequence matches in order (19 values);
- rc 0.

This reproduces the plan's "111 / 118 / 7 extra" claim exactly. The helpers in `governedCommitStaging.ts` appear in call order, so a file-order concatenation is a valid reading of "ordered ... per moved function".

**E1 trial**: in a trial in this worktree, `git cherry-pick -n 87c18f73 3838517d` gave index blobs 32c8deaf and bf62daf5. The trial was aborted and reset; the tree is clean.

**E3: Judge mutants applied to copies of bf62daf5**:

| Mutant | E1 (blob differs) | E2 prototype |
|---|---|---|
| A: `verifyManifest` call removed | fails (afff4527) | passes (not detected) |
| D: raw re-hash removed | fails | fails |
| H: `--ignore-submodules=none` dropped | fails | fails |
| I: refusal text reworded | fails | fails |
| J: manifest set check block removed | fails | fails |
| K: staged-mode check block removed | fails | fails |
| J2: condition only (`approved.size !==` clause removed) | fails | passes |
| K2: condition only (`stagedEntry.mode !== file.mode` removed) | fails | passes |

E1 fails on every mutant. E2 fails on each mutant that changes a literal or argv array, which is what the plan claims. Condition-only and call-removal mutants (A, J2, K2) are caught by E1 alone, and the plan states this ("Any mutant class E2 does not detect ... remains covered by E1 only").

**Owner evidence (read via API)**:
- Reply 4813335993 states 69 scenario pairs with identical argv, results and status, on transpileModule only.
- Staging comment 7462614243 states that 87c18f73's two result blobs match the recovered tested candidate (32c8deaf, bf62daf5).

E1's claim to bind the result to the owner-tested candidate is therefore supported.

**Judge's statement-level review of the moved code** (normalized diff, all differences listed):
- import lines;
- the `prepareCommit` call site and the `'step' in prepared` / `{ prefix }` destructure;
- the `StagedEntry` type alias and its two uses;
- `req.approvedFiles` -> `approvedFiles` in `readApprovedIndex` (2 lines);
- helper headers and their returns (`{ literalPaths }`, `{ prefix }`, `{ actual }`, implicit undefined);
- `continue` -> `return undefined`;
- the `if (req.approvedFiles)` block -> `if (!req.approvedFiles) return;`;
- the `verifyManifest` loop and the `prepareCommit` composition;
- two dropped comment lines.

No condition, literal, argv, refusal or call order differs. The moved code is behavior-equivalent, which confirms #1179 section 3. E1 pins these exact bytes.

## 3. Residual disclosure

The residual is honest about what matters:
- the suites do not detect the #1179 deviations;
- no test is added;
- E1 binds the result to the owner-tested candidate, and the owner's pairs are cited, not re-run;
- mutant-killing tests are an owner follow-up.

It is incomplete in one respect: it says "E2 binds the moved literals and argv" without saying that E2 does not bind conditions, call presence or regex literals (path and prefix validation regexes, the `ls-files` row regex). E3 states the condition point; the regex point is unstated. Non-blocking (note N2), because E1 covers all of these.

## Findings

### V1 (specification-drift, new in iteration 9): the N1 label fix is half-applied, and the plan requires the architecture contract to keep a false status

Phase 7 Affected Files (iteration 9) changes 3838517d's FX885 label `unadmitted #723 staging refactor` to `#723 staging refactor, plan-723 iteration 8`, "because this cycle is its admission route", and then states "No other docs text changes."

3838517d also writes into `docs/architecture/integrations/governed-commit-pr.md`. In the Judge's trial that line auto-merges outside the conflict region and lands at line 9:

```
- `FailSafe/extension/src/extension/governedCommitStaging.ts` (staged-index ownership, scope and manifest verification; unadmitted #723 staging refactor, not released)
```

#1179 N1 named both locations. Implemented as written, the plan leaves FEATURE_INDEX saying the module is admitted by plan-723 iteration 8, while the architecture contract says it is unadmitted. The plan's own rationale applies equally to both texts.

The disposition "N1: adopted (FX885 label)" and the #1180 body ("the FX885 label drops unadmitted") do not disclose that the contract text is kept.

**Required next action (Governor: amend plan text, re-run /qor-audit):** apply one decision to both 3838517d label sites. For example, change `unadmitted #723 staging refactor, not released` in `governed-commit-pr.md` to wording consistent with the FX885 change, keeping "not released" while it is true. Otherwise state explicitly why the contract keeps "unadmitted". Correct the N1 disposition to match.

### V2 (specification-drift, new in iteration 9): D2 contradicts the iteration-9 docs change

D2 (iteration 8 deliverable, unchanged in iteration 9) reads: "exactly `87c18f73` in production and `3838517d` in docs (conflicts resolved as stated)".

Iteration 9 adds a docs change that is in neither 3838517d nor the stated conflict resolution: the FX885 label, and under V1 possibly the contract label too. A substantiation check of D2 as written fails, or has to ignore the Affected Files bullet. Phase 7's file list and D2 must agree.

**Required next action (Governor: amend plan text, re-run /qor-audit):** restate D2 to name the label change or changes as the only permitted deviations from 3838517d.

### V3 (feasibility of E2 as specified): the line-diff acceptance criterion would stop a correct implementation

E2 states: "every remaining difference must be a wrapper change (helper signature, `continue` -> `return undefined`, early return, removed comment)". The Equivalence proof section states: "any failure stops implementation".

The Judge's normalized diff of the true blobs (section 2) contains differences outside those four categories:
- the `StagedEntry` type alias replacing the inline Map value type;
- `req.approvedFiles` replaced by the `approvedFiles` parameter in two statements;
- import-line changes;
- the helpers' result returns;
- the `prepareCommit` composition and its call site with the `'step' in` discriminators.

All of these are equivalence-preserving, but none is one of the four named kinds. Read as an exhaustive list, the criterion fails the correct, owner-tested result. Read as examples, it has no bound, and the implementer decides alone what counts as a wrapper change.

**Required next action (Governor: amend plan text, re-run /qor-audit):** enumerate the permitted difference kinds exhaustively against the blobs. Section 2 lists them, and #1179 section 3 lists most of them. Alternatively, state that the expected normalized diff is fixed by E1, recorded at plan time, and must be reproduced byte for byte.

## Confirmations (not grounds)

- **Records**:
  - the committed plan blob sha256, the `plan.json` / `plan-iter2.json` `plan_sha256` and the #1180 Content Hash are all ab52431c...;
  - `supersedes_plan_sha256` is 74dd17d4...;
  - `plan.json` is byte-identical to `plan-iter2.json`;
  - `verify_sidecar` gives payload_ok and hmac_ok for `plan.json`, `plan-iter2.json` and `plan-iter1.json`;
  - #1180's Previous Hash is d0d762fe... (#1179's chain), and `chain_hash(ab52431c..., d0d762fe...)` = ce87cfc45bd1b3665b7cb2cc0caef48ecba3d8bbe69cbc13607bb8199bdac18a, recomputed with the qor-logic primitive;
  - #1179's chain d0d762fe was also recomputed from cd4d1185 and d040d160;
  - `verify-ledger --post-anchor --boundary 382` is post-anchor clean;
  - `human_oversight` is absent from the plan gate.
- **d5dccdf4 exclusion**:
  - the iteration-7 exclusion text is unchanged ("not a rejection, an implementation or a resolution of that candidate");
  - O4 is unchanged (owner decision, not inferred);
  - the gate payload `excluded_candidates` carries the same negation;
  - the #1180 body reads "not rejected, implemented or resolved";
  - Phase 7 and `carried_commits` (87c18f73, 3838517d) do not take it;
  - `git cat-file -t d5dccdf4...` fails here, so the candidate is not in the repository;
  - the candidate itself was not judged.
- **Razor**: TypeScript compiler API on the result blobs: `governedCommit.ts` 188 lines, 10 functions, max 27, nesting 2; `governedCommitStaging.ts` 189 lines, 16 functions, max 35, nesting 2; no over-limit unit; no nested ternary.
- **Scope**:
  - 87c18f73 applies cleanly on b16f9f41;
  - 3838517d conflicts only in FX885 and the `governed-commit-pr.md` #719 paragraph, where 3838517d is the superset (`:312-331` -> `:169` and the `:136` owner-bit citation added);
  - trial aborted and reset.
- **Publication boundary**: `publication_boundary_lint` gives 754 at b16f9f41, which equals the plan's figure. The iteration-9 commit adds no local path or account identifier to tracked text; the author e-mail appears only in Git metadata.

## Adversarial passes

| Pass | Result |
|---|---|
| governance-health skill-entry | 8/8 OK |
| Plan-iteration status lint (Step 0.3) | rc 0 |
| Prompt injection canaries (ARCHITECTURE_PLAN, CONCEPT, plan) | rc 0 |
| plan_text_consistency_lint | rc 0 |
| plan_grep_lint | 4 WARNs at plan lines 51 and 412, from earlier iterations; none in iteration-9 text |
| Version applicability | not applicable (`change_class: feature`; no version bump or release) |
| Security L3 / OWASP | no auth, credential or bypass change; argv list-form unchanged; fail-closed refusals moved intact (section 2) |
| Ghost UI | none (no UI) |
| Razor | within limits (confirmations) |
| Test functionality | #1179 V1 closed by E1-E3; suites correctly demoted to a regression guard |
| Dependency | none added; E2 script uses Git and the standard library only, as specified |
| Macro architecture / orphans | new module imported by `governedCommit.ts`; back-import is type-only |
| Feature test coverage | FX885 row extended; descriptor unchanged |
| Infrastructure alignment | E1 blobs, E2 prototype numbers, owner-comment claims and baselines re-measured and matched |
| Filter-stage ordering | argv and refusal order equal (E2 prototype); call order equal (diff review) |
| Docs consistency | **V1, V2** |
| Evidence-spec executability | **V3** |

## Notes (non-blocking)

- **N1**: ledger #1179's Timestamp (05:10:00Z) is later than its own commit eb173cb7 (05:04:27Z) and later than #1180 (05:06:44Z), so ledger timestamps run backwards between those two entries. Committed entries are not rewritten; this is disclosed here so that a later CORRECTION entry can record it if the owner wants.
- **N2**: the residual should say that E2 does not bind conditions, call presence or regex literals, which are covered by E1 only.
- **N3**: E2(b)'s "per moved function" works only if the staging helpers are read in file order. The script should say so, because one function becomes eight.
- **N4**: the Judge did not run the extension-host suite (`npm test`) or the full `npm run test:node`, and did not re-run the nine plain-Mocha suites (#1179 ran them on the identical bytes).

## Audit gate

**Not written.** The human_oversight value for this cycle is pending an owner decision, so `.qor/gates/2026-12-10T0440-c9c1ea/audit.json` stays absent whatever the verdict.

## Disposition

VETO (V1, V2 and V3; plan text only). #1179 V1 and V2 are closed. Next: the Governor amends plan iteration 10 per the required actions above, then re-runs an independent /qor-audit. No implementation, push or GitHub write.
