# AUDIT REPORT

**Date**: 2026-12-09
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), audit of a post-seal amendment
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 7, sha256 b58ddd635dbc3f005ce09bae8afb6a49ad069fbded480c2797cd9747dd856153, verified on the committed blob; supersedes iteration 6 0172950f..., preserved as blob 4e21f8eb at 0c335c92)
**Branch / head**: local `work/723-execbit` at e6f387a7 (plan commit); parent 0c335c92 is the sealed PR #723 head (seal #1148)
**Session**: `2026-12-09T2337-54a5f8` (plan #1149, chained from seal #1148)
**Risk Grade**: L3
**Mode**: solo, by an independent fresh-context Judge that did not write the plan. `audit_risk_score` requires Option B (high-citation-surface); this fresh-context audit is that independent review. No Codex plugin or external reviewer is configured.

## Verdict: PASS

### Summary

Iteration 7 adds LD18, Phase 6, owner item O4, two exclusions, a review disposition, a DoD deliverable and one CI line. Phases 1-5 and LD1-LD17 are untouched. The defect is real, and the one-expression fix matches Git's staging rule. The Judge ran M6 on this host: it is red on the 0c335c92 source and green with the a1105538 change. The scope is exactly the fix, M5, M6 and the two documentation touches. The exclusion of receipt candidate d5dccdf4 is recorded as neither rejection, implementation nor resolution. The records verify.

## Diff scope (0c335c92..e6f387a7)

Files changed:
- the plan (61 lines changed);
- `.failsafe/governance/evidence/issue-723/plan-iter7-gate.py` and `entry-1149-spec.json` (new);
- the `plan-iter1.json` and `plan.json` gates and their provenance (new session);
- `.qor/session/current`;
- GOVERNANCE_INDEX (one Last Reviewed line);
- META_LEDGER (#1149).

No source, test, contract or workflow file is touched.

Plan hunks:
- iteration header;
- two exclusions (d5dccdf4; the untaken staging commits);
- O4;
- LD18;
- Phase 6 (verification, affected files, M5, M6, red-first protocol, publication boundary);
- one boundary-regression row;
- one Razor row;
- the iteration-7 review dispositions;
- the FX885 inventory text;
- iteration-7 DoD D1-D4;
- one CI command.

The header, LD1-LD17 and Phases 1-5 are unchanged apart from the iteration header.

## Defect and Git's rule

- **Codex P2 4794400631** is on exact head 0c335c92, `governedCommitSelectionFiles.ts:136`, and was read through the API. The report: a file with a group or other execute bit but no owner execute bit is approved as `100755`, and Git records `100644`.
- **The code at 0c335c92**: line 136 is `const observed: FileMode = info.mode & 0o111 ? '100755' : '100644';`. Any execute bit therefore gives `100755`.
- **Git's rule**: when Git stages a regular file with the executable bit trusted, it builds the mode as `S_IFREG | ce_permissions(st_mode)`, where `ce_permissions(mode)` is `(mode & 0100) ? 0755 : 0644`. Only the owner execute bit counts. The owner's Linux oracle confirms this:
  - comment 7418875365, Git 2.47.3: the exact 0c335c92 module agrees with `git add` in 54 of 72 cells; the candidate agrees in 72 of 72. All 18 disagreements are 0645, 0654 and 0655 under true or unset.
  - comment 7489203802: M1-M5 at 4023f132 pass 5 of 5. The falsifying control (restoring `0o111`) gives 4 passes and 1 failure, with M5 failing at `new-645`.
  The plan's citations of both comments match their text.
- **Effect**: a false refusal after `checkout -b` and `git add`, never a wider publication. The post-consent verifier still refuses any staged mode that differs from the approval. LD18 states this correctly.
- **The fix**: `a1105538` has parent 0c335c92 and changes that one expression to `0o100`. Nothing else changes, and the file stays at 155 lines, so the FX1003 anchors `governedCommitSelectionFiles.ts:63` and `:146` (`governed-commit-pr.md:137`) still resolve.

## Scope

- **Staging branch**: `fix/723-unadmitted-review-staging` is a1105538, 87c18f73, 3b2eb15d, 1c3909cc, 3838517d, 504d9ecc, 4023f132 on 17453f72. The plan takes a1105538 and 4023f132 and lists the other five as not taken. That matches.
- **M5 applies cleanly**: the test file at `4023f132^` is byte-identical to 0c335c92's, so 4023f132 adds M5 only (+30). Both commits pass `git apply --check` on e6f387a7.
- **Documentation touches**:
  - `governed-commit-pr.md` line 137 contains "otherwise the observed bit (always 100644 on Windows)".
  - `FEATURE_INDEX.md` FX885 contains exactly two `M1-M4` references.
  - No anchor moves.
- **Gate payload**: `carried_commits` (a1105538, 4023f132), `excluded_candidates` and the boundary exclusions match the plan.
- **D2** forbids any other production, dependency, workflow or allowlist change.

## M6 non-vacuity (Judge-run, this host)

Environment: Git 2.55.0.windows.3, Node 22.24.0, win32. The draft M5+M6 test file (189 lines; M6 body 24 lines) was applied as uncommitted changes to e6f387a7, which has the same source as 0c335c92. From FailSafe/extension the Judge ran `npm run compile` and then `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js`.

| Source | M1-M4 | M5 | M6 |
|---|---|---|---|
| 0c335c92 (`0o111`) | 4 pass | pending (win32) | **fail** at `645`: approved `100755`, expected `100644` |
| with the a1105538 expression (diff lines identical to a1105538) | 4 pass | pending | pass |

On win32, Node's `lstat` reports no execute bit for the real file. A red result at 645 is therefore itself proof that the injected bits reach `resolveApprovedMode`. The 0744 and 0700 controls stay green on both sources, as the plan says. The stub keeps the real file type, so `governedCommitSelection.ts:88`'s `lstatSync` on the same path still sees a regular file. The production `import * as fs` resolves through the shared module object. Both changes were reverted and the tree recompiled; the worktree was clean before this record was written.

## Exclusion record (d5dccdf4)

- **Plan exclusions**: "not a rejection, an implementation or a resolution of that candidate: it remains a separate candidate". Whether it is required for release acceptance "is established separately (O4)". LD4's exit-0 receipt rule and the disclosed residual are unchanged.
- **O4**: an owner decision, "not inferred, and not blocking this cycle".
- **Gate payload and ledger #1149**: `owner_items`, `excluded_candidates`, `boundaries.exclusions` and the #1149 body carry the same three negations.
- **Not in the repository**: `git cat-file -t d5dccdf4...` fails here, which matches "present only in an owner archive".
- The candidate itself was not judged.

## Adversarial passes

| Pass | Result |
|---|---|
| Plan-iteration status lint (Step 0.3) | rc 0 |
| Unchanged-plan short-circuit / cycle-count escalation | not triggered / none |
| Prompt injection canaries | rc 0; 4 `<script` WARNs in META_LEDGER at offsets beyond 870 KB, pre-existing ledger prose, none in the plan |
| Version applicability | not applicable: no `pyproject.toml` (prerequisite absent); the plan excludes version bump and release |
| Security L3 / OWASP | no auth, credential or bypass; no subprocess or deserialization change; fail-closed verifier retained |
| Ghost UI | none (no UI) |
| Razor | `governedCommitSelectionFiles.ts` 155 lines, unchanged; test file 135 -> 189 (limit 200 declared); M5 and M6 bodies under 40; no nested ternary |
| Test functionality | M5 drives `runGovernedCommitFlow` and asserts the prompt mode and the committed mode; M6 calls `snapshotExactSelection` and asserts the approved mode; both non-vacuous (M6 Judge-run, M5 owner falsifying control) |
| Dependency | none added |
| Macro architecture / orphans | no new module; the test file is in the existing compiled suite and is covered by `test:all` on ubuntu-24.04 (pr-full-test) |
| Feature test coverage | FX885 row extended with a behavioral descriptor |
| Infrastructure alignment | every iteration-7 citation re-measured; `plan_grep_lint`'s 4 WARNs are at lines 49 and 403 from earlier iterations and not in iteration-7 text |
| Filter-stage ordering | unchanged; LD16 read before the first `lstat` stands |

## Records

| Check | Result |
|---|---|
| Plan hash | committed blob b58ddd63... = `plan.json` / `plan-iter1.json` `plan_sha256` = #1149 Content Hash; `supersedes_plan_sha256` 0172950f... |
| #1149 chain | `chain_hash(b58ddd63..., b9eed1c1...)` = 2bbb6d201c228a39f55f77a04b1cf4640a65e57b79bf15711c6e853d2944219a, recomputed |
| Gate provenance | `verify_sidecar` plan.json and plan-iter1.json: payload_ok, hmac_ok |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | rc 0 (1167 entries) |
| governance-health skill-entry | 8/8 OK |
| Publication boundary | `publication_boundary_lint` 754 (= #1148 seal count); iteration-7 added lines carry 0 non-ASCII bytes and 0 local-path or owner-identifier hits |
| Audit gate | **not written**. The frozen 0.176.1 `build_manifest("audit", ...)` rejects `human_oversight=absent` (audit has an operator decision gate and requires pass, veto or override). No human reviewed this audit, so `pass` was not recorded on the operator's behalf. `.qor/gates/2026-12-09T2337-54a5f8/audit.json` stays absent until the operator decides which oversight value to record. |

## Notes for the implement and seal Judges (non-blocking)

- **N1**: after the fix, the docstrings at `governedCommitSelectionFiles.ts:56` and `:131` and the FX885 prose ("true or unset the observed bit") still say "observed bit", not "owner execute bit". The statement stays true but less precise. The plan updates only the contract line, which is within D1.
- **N2**: the plan records the medium of the 2026-12-09 owner direction excluding d5dccdf4 only as "owner direction". Comment 7491073538 is the candidate, not the direction. Name the medium (chat or comment id) in the implement report, as iteration 1 did for its 2026-12-03 directive.
- **N3**: M5's red evidence is the owner's Linux run, not this host's. The exact-head Linux CI leg is its only native proof in this repository; read its M5 result at the seal.

## Disposition

PASS. Next: the operator records the audit gate (oversight value), then /qor-implement Phase 6 under the red-first protocol (steps 1-3), then independent substantiation. Branch-local; nothing pushed.
