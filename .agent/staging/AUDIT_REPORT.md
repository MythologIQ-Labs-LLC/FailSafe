# AUDIT REPORT

**Date**: 2026-12-10
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), re-audit of a post-seal amendment
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 10, sha256 d42f08c02c4a0e7eca21616d81d698ad2c6cac4a5b7e688a58b85efda0be489e, verified on the LF-normalized committed blob; supersedes iteration 9 ab52431c..., preserved in Git at b16f9f41). Judged as the whole of iterations 8-10: LD19, Phase 7, E1-E3, the residual, the baseline corrections and the label and D2 amendments.
**Branch / head**: local `work/723-execbit` at 2a4ced4f (plan commit); parent e7199ac5 (audit #1181 VETO)
**Session**: `2026-12-10T0440-c9c1ea` (plan #1182, chained from GATE #1181)
**Risk Grade**: L3
**Mode**: solo, by an independent fresh-context Judge that wrote neither the plan nor audits #1179 and #1181. `audit_risk_score` requires Option B (high-citation-surface); this fresh-context audit is that independent review. No Codex plugin or external reviewer is configured.

## Verdict: PASS

### Summary

All three grounds of #1181 are closed on substance, and the #1179 grounds stay closed:

- **#1181 V1 (label half-applied)**: both places where `3838517d` writes `unadmitted` now change, with exact before and after text. The Judge's trial reproduces the result: after the change, `grep -c unadmitted` returns 0 on both files.
- **#1181 V2 (D2)**: D2 now names exactly the two label changes. In the Judge's trial, the docs differ from `3838517d` by exactly those two labels plus the two stated `M1-M6` restorations.
- **#1181 V3 (E2 unbounded)**: E2c pins the SHA-256 of the complete normalized moved-code diff. The committed script reproduces the pinned hash, passes on `87c18f73` and on a trial implementation, and detects 8/8 plan mutants and 7/9 Judge mutants. Both Judge mutants it misses are caught by E1.

No new defect is a ground. Four non-blocking notes are recorded for the implement and seal Judges.

## Diff scope (e7199ac5..2a4ced4f)

Files changed:
- the plan (33 lines changed);
- `razor8-equivalence.py`, `plan-iter10-gate.py` and `entry-1182-spec.json` (new);
- `plan-iter3.json` and `plan-iter3.provenance` (new), with `plan.json` and `plan.provenance` updated to match;
- GOVERNANCE_INDEX (one Last Reviewed line);
- META_LEDGER (#1182).

No source, test, contract or workflow file is touched. The added lines contain no drive path, user-profile path or e-mail address.

Plan hunks (from `git diff b16f9f41 2a4ced4f`):
- iteration header;
- Phase 7 Affected Files: the two-location label change and the evidence script committed now;
- E2, rewritten as E2a, E2b and E2c with the pinned hash, the list of allowed kinds and the `--rev` behaviour;
- E3, now eight in-memory mutants;
- the residual, now stating the limits of E2;
- the #1179 N1 disposition corrected;
- new #1181 dispositions;
- D2 and D4.

LD1-LD18 and Phases 1-6 are unchanged.

## 1. Did #1181 V1-V3 and its notes get answered?

| #1181 item | Answer in iteration 10 | Judge assessment (measured) |
|---|---|---|
| V1 | Both label sites change. Exact before and after text is given for FX885 and for the contract's `governedCommitStaging.ts` bullet. `grep -c unadmitted` returns 0 on both files after implement. | **Closed.** See section 2. |
| V2 | D2 allows `87c18f73` in production (E1). In docs it allows `3838517d` with the two conflict resolutions and exactly the two label changes, nothing else. | **Closed.** See section 2. |
| V3 | The script is committed now. E2c pins the diff SHA-256 `ef2edcef...819c`, and the allowed kinds are listed. | **Closed.** See section 3. The listed kinds omit one pair of lines (note N1). The hash, not the prose, is the acceptance test. |
| Note on E2 scope | The residual now says E2a and E2b do not check conditions, that E2c binds conditions and regex literals, and that whitespace-only and comment-only changes are covered by E1 alone. | Adopted. The residual is slightly incomplete (note N2). |
| Note on ledger ordering | Recorded in the plan; #1182 is timestamped from the clock. | Adopted. #1182 05:18:22Z is later than #1181 05:12:37Z. |

## 2. Label sites and D2 (Judge-measured)

`git show 3838517d | grep '^+.*unadmitted'` returns exactly two lines:
- diff line 16, the FX885 row: `extension/governedCommitStaging.ts (index, scope and manifest verification; unadmitted #723 staging refactor)`;
- diff line 28, the contract bullet: `` `FailSafe/extension/src/extension/governedCommitStaging.ts` (staged-index ownership, scope and manifest verification; unadmitted #723 staging refactor, not released) ``.

The plan's two "before" strings equal these byte for byte. At HEAD, neither file contains `unadmitted`.

**Implement-path trial** (scratch worktree detached at 2a4ced4f, removed afterwards; HEAD tree untouched):
1. `git cherry-pick -x 87c18f73` applied cleanly.
2. `git cherry-pick -x 3838517d` conflicted in exactly one hunk per file:
   - the FX885 row in `FEATURE_INDEX.md`;
   - one paragraph in `governed-commit-pr.md`, at lines 138-142.
3. Both hunks were resolved by taking `3838517d`'s side and restoring `M1-M6` in the FX885 row (2 occurrences).
4. Applying the plan's two replacements found each "before" string exactly once.
5. After that, `grep -c unadmitted` returned 0 on both files.
6. The word-level diff of the trial result against `3838517d` for both docs files contains only:
   - `M1-M4` -> `M1-M6` (x2);
   - the FX885 label: `unadmitted ... refactor)` -> `refactor, plan-723 iteration 8)`;
   - the contract label: `unadmitted ... refactor,` -> `refactor (plan-723 iteration 8),`.

   This is exactly what D2 permits.
7. FX1003 (`node --test src/test/docs/integration-contracts.test.cjs`) on the trial: 91/91.

D2, the Affected Files list and the dispositions now agree.

## 3. The equivalence script (Judge-run)

**Pins**:
- The script's `DIFF_SHA256` and the hash the plan states in E2c are both `ef2edcef70495a48fea24d2ef414a606d576b5e986528fb2982dc6cb0fe6819c`.
- The script file's SHA-256 is aef6a9f6e5e80e04986f5911bcf2a5394a91c5bbfb76a0dfc1e9c748fe2e9139, the same for the committed blob and the working copy (ASCII, LF). It equals the plan gate's `equivalence_script_sha256`.
- The script's constants equal the plan's E1 and E2 values: `PRE` d494940f, `POST_GC` 32c8deaf, `POST_ST` bf62daf5.
- `d494940f` is the `governedCommit.ts` blob at HEAD, at ff607167 and at 87c18f73^.

**Runs** (from the worktree root):

| Command | Output | rc |
|---|---|---|
| `--rev 87c18f73` | `E1, E2a, E2b, E2c: pass at 87c18f73` | 0 |
| `--self-test` | E1 FAIL 8/8; E2 FAIL 8/8: A, J2 and K2 by E2c alone; D, H, I, J and K also by E2a or E2b; `E3: E1 detects 8/8 mutants` | 0 |
| default (HEAD 2a4ced4f) | `E1 not applicable: ... absent at HEAD (the split is not yet committed)` | 1 |
| `--rev ff607167` | E1 not applicable | 1 |
| `--print-diff` | 66 diff lines plus the `SHA-256 ef2edcef...` line, 67 output lines in all | 0 |
| default, on the trial commit after both cherry-picks | `E1, E2a, E2b, E2c: pass at HEAD` | 0 |

**Mutants hit real code.** Each `MUTANTS` target is asserted to occur exactly once in blob bf62daf5, and the self-test passed that assertion for all eight. Applying each mutant gives a new staging blob, so E1 fails.

**E2 is not vacuous.** The Judge loaded the script as a module from a scratch file outside the repository and ran nine further mutants:

| Mutant | E1 | E2 |
|---|---|---|
| X1 prefix regex `/^[A-Za-z]:/` -> `/^[a-z]:/` | FAIL | FAIL (E2a, E2c) |
| X2 double space inside a refusal literal | FAIL | **pass** |
| X3 `if ('step' in prepared) return prepared;` removed from `governedCommit.ts` | FAIL | FAIL (E2a, E2c) |
| X4 `createBranch` and `stageFiles` swapped in `prepareCommit` | FAIL | FAIL (E2c) |
| X5 `StagedEntry` mode union narrowed | FAIL | FAIL (E2a, E2c) |
| X6 condition negated in `bindCommit`, a region the split leaves unchanged | FAIL | FAIL (E2c) |
| X7 inserted line `/**/ await git(['reset', '--hard'], cwd);` | FAIL | **pass** |
| X8 trailing comment added to a code line | FAIL | FAIL (E2c) |
| X9 `return undefined;` -> `return;` | FAIL | FAIL (E2c) |

E2c binds condition changes, call order and changes to regions the split leaves unchanged, as the plan claims. The two E2 misses are both caught by E1, which is mandatory. They are recorded as note N2 because the residual describes them only partly.

**The listed kinds against the printed diff.** Every line of the 66-line diff was checked against the plan's list of kinds:
- the two `governedCommit.ts` import lines;
- the 3-line `prepareCommit` call site;
- the two staging imports and `StagedEntry`;
- the eight helper signatures with their braces and the `{ literalPaths }`, `{ prefix }` and `{ actual }` returns;
- `if (req.approvedFiles) {` -> signature plus `if (!req.approvedFiles) return;`;
- the `Map<string, StagedEntry>` line;
- the two `approvedFiles` set-check lines;
- `continue;` -> `return undefined;`;
- the moved `for` loop with `verifyFile` and `if (failure) return failure;`;
- the 5-step `prepareCommit` composition ending in `return manifestFailure ?? scope;`.

All are listed except `const index = await readApprovedIndex(git, cwd, req, literalPaths, req.approvedFiles);` and `if ('step' in index) return index;` inside `verifyManifest`. That `'step' in index` is the fourth of the four allow-listed `'step'` literals. See note N1.

## 4. Razor counts (Judge-measured)

Measured with the TypeScript compiler API from the worktree's `node_modules`: line spans of function-like nodes, and if/loop/try/switch nesting that does not descend into nested functions. File lengths from `wc -l`.

| Unit | main 9c70ad92 | ff607167 | 87c18f73 | Plan claim |
|---|---|---|---|---|
| `governedCommit.ts` lines | 209 | 331 | 188 | 209 / 331 / 188 (match) |
| `commitPushOpenPr` lines (own nesting) | 58 (1), starts at line 83 | 171 (4), starts at line 71 | 27 (1), starts at line 72 | 58 / 171 (4) / 27 (2) |
| maximum nesting in `governedCommit.ts` | 1 | 4 | 2 (`statusPaths`) | n/a |
| `governedCommitStaging.ts` | absent | absent | 189 lines; longest `verifyFile` 35 at line 132, then `selectedPaths` 31 and `createBranch` 26; maximum nesting 2 | 189 / 35 / at most 2 (match) |

Every unit is within 250 / 40 / 3. No nested ternaries.

The plan's "27 (nesting 2)" for `commitPushOpenPr` is the file maximum. The function's own nesting is 1 under this method. This is non-blocking and does not affect compliance (note N3).

## 5. Records (Judge-verified)

**Plan hash**: the sha256 of the LF-normalized plan blob at HEAD is d42f08c0.... It equals all of the following:
- `plan.json` `plan_sha256`;
- `plan-iter3.json` `plan_sha256` (`plan.json` is byte-identical to it);
- the #1182 Content Hash.

`supersedes_plan_sha256` is ab52431c....

**Gate provenance**: `verify_sidecar` gives payload_ok, hmac_ok and key_present for `plan.json`, `plan-iter3.json` and `plan-iter2.json`. The plan gate's `ai_provenance.human_oversight` is `absent`, and the gate has no top-level `human_oversight` key. `carried_commits` is [87c18f73, 3838517d]. `excluded_candidates` keeps d5dccdf4 with the negation "exclusion is not rejection, implementation or resolution".

**Ledger**:
- #1182's Previous Hash is 0c459506... (#1181).
- `chain_hash(d42f08c0..., 0c459506...)` = c93e162a074dce9f1b0fc7220303755d2a4e5bada0dba06519bbdb729cded2f6, recomputed with the qor-logic primitive. This equals the stated #1182 chain hash.
- `ledger_hash verify` reports only the known pre-anchor breaks (#340, #382).
- `verify-ledger --post-anchor --boundary 382`: post-anchor clean, rc 0.

## Findings

No V-grade finding. All #1181 grounds are closed (section 1), and all #1179 grounds stay closed.

### Notes (non-blocking, for the implement and seal Judges)

- **N1 (specification-drift, cosmetic): the listed kinds miss one pair of lines.** Plan line 631 says the diff "consists of exactly these kinds and no others". The list omits the `readApprovedIndex` call and its `'step' in index` discriminator inside `verifyManifest` (2 of the 66 lines). The same sentence makes the pinned diff content the complete set of allowed differences, so E2c accepts or rejects mechanically and the omission cannot pass or stop any implementation. The implement report, which lists each difference, should name these two lines.
- **N2 (residual completeness): two E2 blind spots are only partly described.** E2 collapses whitespace before extracting literals, so a whitespace change inside a refusal or argv literal passes E2 (X2) although it changes runtime text. E2 also drops any line whose first non-blank characters are `//`, `*` or `/*`, so a code line hidden behind a leading `/**/` passes E2 (X7). The residual says "whitespace-only and comment-only changes" are covered by E1 alone. That is true for both cases, but X7 is not comment-only. Both are caught by E1, which is mandatory, so there is no gap in the proof.
- **N3 (measurement wording)**: "27 (nesting 2)" for `commitPushOpenPr` is the file-level maximum; the function's own nesting is 1. Both are within 3.
- **N4 (test scope)**: the Judge did not run the extension-host suite (`npm test`), the full `npm run test:node` or the nine plain-Mocha suites; on the trial, only FX1003 was run (91/91). The plan's D4 requires all of them at implement.

Two further observations:
- The `[UNADMITTED]` subject lines carried by `cherry-pick -x` follow the iteration-7 precedent (a1105538). Commit history is not docs text, so they are not covered by the label change.
- The script's `assert` uniqueness check is skipped under `python -O`. The plan's command runs without `-O`.

## Adversarial passes

| Pass | Result |
|---|---|
| Plan grep lint | rc 0; the same 4 WARNs at plan lines 51 and 412 as #1181, from earlier iterations; none in iteration-10 text |
| Version applicability | not applicable (`change_class: feature`; no version bump or release) |
| Security L3 / OWASP | no auth, credential or bypass change; argv stays list-form; fail-closed refusals moved intact (E2a/E2b/E2c on the candidate) |
| Ghost UI | none (no UI) |
| Razor | within limits (section 4) |
| Logic stubs / placeholders | none in the plan scope or the evidence script |
| Hallucinated dependencies | none; the script uses Git and the Python standard library only |
| Macro architecture / orphans | the new module is imported by `governedCommit.ts`; the back-import is type-only |
| Docs consistency | the labels, D2 and Affected Files agree (section 2) |
| Evidence-spec executability | E1, E2 and E3 run and are reproducible; no vacuous check (section 3) |
| Merkle chain | valid post-anchor (section 5) |

## Audit gate

**Not written.** The human_oversight value for this cycle is pending an owner decision, so `.qor/gates/2026-12-10T0440-c9c1ea/audit.json` stays absent whatever the verdict. The owner reviews the gate.

## Disposition

PASS (L3). Phase 7 may proceed to implementation once the owner records the audit gate oversight decision. Implementation steps:
1. Cherry-pick `87c18f73` and `3838517d` with `-x`.
2. Resolve the two conflicts as stated.
3. Apply the two label changes.
4. Run E1-E3 and the full CI Commands.
5. Commit the run log.

The implement report must name the two `readApprovedIndex` lines (N1). No push or GitHub write was made.
