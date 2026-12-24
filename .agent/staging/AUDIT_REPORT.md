# AUDIT REPORT: the corrupt-copy backup never creates a file through a planted link on Windows (#528, RiskStore T19 (b)), iteration 2

**Tribunal Date**: 2026-12-23 (UTC)
**Target**: `.failsafe/governance/plans/plan-528-t19b-dangling-symlink.md`, iteration 2, sha256 2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787 (verified; supersedes iteration 1, sha256 50a0cf7856a3706d0d39df31c7193503c6f2d79817af66182c1d5b2f67cf7337, kept at `plan-iter1.md` in this folder, digest verified)
**Baseline**: `0debfad1` (main); branch `fix/528-t19b-dangling-symlink` at `02a54c71`. `git diff 0debfad1 02a54c71 -- FailSafe/` is empty: records only, no product or test code.
**Session**: `2026-12-23T2214-6ed85b`; plan gate `.qor/gates/2026-12-23T2214-6ed85b/plan-iter2.json` (found, valid; `plan_sha256` and `supersedes_plan_sha256` match)
**Risk Grade**: L2
**Auditor**: a fresh-context AI Judge (subagent) that wrote none of the plan, the probes or the iteration-1 audit. Mode: solo with respect to Codex (`should_run_adversarial_mode()` false). `audit_risk_score` again requires Option B (flag `high-citation-surface`). This audit is that independent review.
**Human oversight**: `override`, under owner override authorization 18 (`OWNER-OVERRIDE-AUTHORIZATION-18.md` in this folder, sha256 5160f3132ecb80710113f1d08c8c17abe711fd1dd86a4d37d8b2674a48066450; the scratchpad original has the same digest). Override means that no human reviewed this gate. It overrides no technical finding, test, evidence requirement, release control or merge authorization.

## VERDICT: PASS

## Summary

All three grounds of VETO #1298 are resolved, and the Judge's own re-run on this host matches every baseline and fixed outcome that D4 declares. The Judge wrote its own prototype of U1 to U7 from the iteration-2 text and ran it against the compiled baseline (fresh `tsc` at `0debfad1`) and against a scratch copy that adds only LD2's line. At the baseline U1, U3, U4 and U7 fail, and U2, U5 and U6 pass. With LD2 all seven pass. T19 (b) fails at the baseline (34 passing, 1 failing). With LD2 the whole `RiskStore.test.js` passes (35 passing, T19 (a) to (d) green). All 30 citations hold at `0debfad1`. The Razor holds with no margin (249 to 250 lines). No pass found a violation.

## Reproduction (this host: Windows 11, Node v24.19.0, Developer Mode on and unchanged, no elevation)

Baseline = `FailSafe/extension/out/` compiled fresh with `npx tsc -p ./` from a tree identical to `0debfad1`. Fixed = a scratch copy of the compiled `riskDocument.js` with `if (exists(full)) return false;` as the first statement of `writeFresh` (diff: +2 compiled lines, nothing else). No product file in the worktree was changed.

| Test | Plan D4 baseline | Judge baseline | Plan after Phase 2 | Judge with LD2 |
|---|---|---|---|---|
| U1 dangling link at draw 1 | fail | FAIL (`target created true !== false`) | pass | PASS |
| U2 live link at draw 1 | pass | PASS | pass | PASS |
| U3 dangling links at all three draws | fail | FAIL (`target created`) | pass | PASS |
| U4 lstat EACCES at draw 1 | fail | FAIL (`d1 opened`); an empty draw-1 file is left behind (size 0), as the plan says | pass | PASS |
| U5 open seam plants the link at draw 1 | pass | PASS; target on Windows exists, size 0 | pass | PASS; target exists, size 0 |
| U6 empty folder | pass | PASS | pass | PASS |
| U7 junction at draw 1 to an absent folder | fail | FAIL (`junction target created true !== false`) | pass | PASS; draw 1 still reports `isSymbolicLink()` |
| T19 (b), `RiskStore.test.js` unchanged | fail | FAIL at the `absent.txt` assertion (34 passing, 1 failing) | pass | PASS (35 passing, 0 failing; (a), (c), (d) green, bearing out LD6) |

**U5 pins the LD3 window.** The Judge's prototype also wraps `fs.lstatSync` and records whether `lstat(draw 1)` ran before the seam planted the link. Baseline: `false` (no pre-open lstat exists, so the open seam is the only point both versions reach). With LD2: `true`. The plant therefore lands after the new check and immediately before the open, which is exactly the residual window. In both versions the post-open identity check refuses the handle, the copy moves to draw 2 with the input bytes, and draw 1 stays a symlink. U5 also guards the identity check: if it were removed, the bytes would go to the planted target and the call would return draw 1, so U5 would fail.

Evidence: `judge2-proto-tests.cjs` (argument: a folder holding `riskDocument.js` and `riskStoreError.js`), `judge2-proto-tests-0debfad1.out.txt`, `judge2-proto-tests-with-LD2.out.txt`, `judge2-riskstore-0debfad1.out.txt`, `judge2-riskstore-with-LD2.out.txt`, `judge2-redirect.cjs` (a `--require` hook that resolves the compiled `riskDocument.js` to the scratch copy). The Governor's `governor-proto-iter2.out.txt` and the iteration-1 Judge's `judge-proto-tests-*.out.txt` agree with these.

## POSIX reasoning (not run; checked for soundness)

- open(2): with `O_CREAT|O_EXCL`, a symbolic link at the name counts as existing, whatever it points to, so the open fails with EEXIST. LD2's lstat therefore changes no outcome on POSIX and adds one lstat per draw. Sound.
- U7 on POSIX: Node documents the `type` argument of `fs.symlinkSync` as Windows-only and ignored elsewhere, so `'junction'` makes a plain symlink to an absolute directory path. The exclusive open gives EEXIST, the target is not created, and `lstat` reports a link. U7 passes at the baseline and after Phase 2 on POSIX. The plan says it is red at the baseline "on Windows" only. Sound.
- U5 on POSIX: the seam-planted link makes the open fail with EEXIST, so the target does not exist. The assertion "does not exist (POSIX) or has size 0 (Windows)" covers both. Sound.
- Junctions need no privilege on Windows: libuv creates them with `FSCTL_SET_REPARSE_POINT` rather than `CreateSymbolicLinkW`. The plan states that this is documented behaviour that was not shown on this host. The Judge also did not turn Developer Mode off. The claim is disclosed, not asserted as observed.

## Prior findings (VETO #1298)

| # | Finding | Resolution in iteration 2 | Judge check |
|---|---|---|---|
| B1 | specification-drift: U5 declared green at the baseline but red there (lstat seam) | U5 now plants from an `fs.openSync` seam. D4 lists every test's baseline outcome | Resolved. Reproduced green at the baseline and with LD2, and shown to plant after the new lstat when LD2 is present |
| B2 | coverage-gap: no junction test | U7 added: a junction at draw 1, runs without symlink privilege. F1, limitations, D1 and the CHANGELOG line name junctions | Resolved. U7 is red at the baseline and green with LD2 on this host. The limitations line and D4 list U7 among the tests that run without privilege |
| B3 | LD3 rationale wrong ("can already create that file itself") | The grounds are now: an unpredictable name not on disk before the open, three draws, and an empty file as the only outcome | Resolved. The rationale matches the code: a 48-bit suffix drawn per attempt, and the identity check before any write (lines 180 to 188) |

## Audit passes

| Pass | Result |
|---|---|
| Governance health preflight (`governance-health --profile skill-entry`) | all OK |
| Step 0 prior artifact | `plan-iter2.json` found and valid; no override needed |
| Step 0.3 readiness lint | exit 0 |
| Step 0.4 unchanged plan | `should_skip=False`: the hash differs from audit-iter1's `target_content_hash` |
| Step 0.5 cycle count | `check` and `check_session_total` both None: one VETO, no streak |
| Step 0.6 lints | `plan_test_lint` exit 0. `plan_text_consistency_lint`, `plan_feature_tdd_lint`, `plan_enumeration_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`: no output. `plan_grep_lint`: 28 citations truth-checked, none failed. `runtime_contract_walk`: 0 findings. `gate_schema_freeze_lint`: 0. `ci_coverage_lint`: one WARN (oss-sast semgrep install, outside this lane). `workspace_fragility_check`, `plan_live_progress_lint` (51, all in unrelated UI files), `publication_boundary_lint` (844, repository-wide): repository-wide signals, none in this plan's files. `sg_closure_lint` could not run (the frozen runtime looks for a `qor/references/...` path that is not in this repository). All WARN-only |
| Step 0.7 spec delta | the plan declares no spec deltas |
| Prompt injection | exit 0. Four WARN hits are `<script` in code spans of older META_LEDGER entries, not in the plan |
| Version applicability | `change_class: hotfix`; no version change |
| Security L3 / OWASP | no auth, secrets, subprocess or deserialization. A04: fails closed (UNSAFE_PATH from `exists()` is caught by the loop at line 221, giving no copy, and the UNREADABLE refusal stands). No violation |
| Ghost UI / live progress | not applicable (no UI) |
| Section 4 Razor | `riskDocument.ts` 249 lines at `0debfad1` (`grep -c ''`), 250 after (limit 250, ARCHITECTURE_PLAN line 107). `writeFresh` is lines 172 to 196 (25 lines), 26 after (limit 40). Nesting is unchanged. No nested ternary. The new test file is capped at 250 lines and 40 per test body. OK |
| Self-application (`originating_remediation` set) | the plan introduces no new discipline; nothing to apply |
| Test functionality | U1 to U7 each call `saveCorruptCopy` and assert its return value, the copy's bytes, the state of the link at draw 1 and the outside target. U4 and U5 also assert seam behaviour (open never called for draw 1; seam fired). None is presence-only. Each would fail if the unit were silently broken (shown by the baseline reds) |
| Dependency | none added |
| Macro architecture | one line inside an existing module; one new test file beside the existing one |
| Feature Test Coverage | FX972 (present in FEATURE_INDEX at `0debfad1`) names a new test path and a behavioural descriptor |
| Infrastructure alignment | 30 of 30 citations re-walked by the Judge's own parser against `git show 0debfad1:...` (the 28 grep-n lines, the `grep -c` line count and `RiskStore.ts:206`). `exists()` throws at line 44. `writeFresh` has one caller (line 220). `saveCorruptCopy` has one production caller (`RiskStore.ts:206`). Patching `fs` on the module object reaches `riskDocument` through `__importStar` getters, and the Judge's seams worked against the compiled file. CHANGELOG has `[Unreleased]` / `### Fixed` |
| Filter-stage ordering | reuse scan, then draw, then lstat (new), then exclusive open, then fstat/lstat identity, then write. Each stage runs after its precondition |
| Orphan | the new `src/test/shared/risk-store/riskDocument.copy.test.ts` is claimed by `test-file-discovery.cjs` `runnerFor` (`.test.ts` gives vscode-test) and picked up by the `**/*.test.js` glob in `test/suite/index.ts:20`. It therefore runs in ubuntu `test:all`. Connected |
| Workflows | no `.github/workflows` change (exclusions, LD8) |
| Definition of Done / CI Commands | D1 to D4 are concrete and checkable. D4's baseline split matches the Judge's run exactly. The six CI commands exist (`build:package`, `test:runner-coverage` and `test:node` in package.json). The label of the third command reads "U1 to U6", but the command runs the whole new file, U7 included, so nothing that runs or is asserted changes |
| Scope | product change limited to `riskDocument.ts`. New test file. Records: FEATURE_INDEX, CHANGELOG, ledger and index. No version, tag or dependency change |

## Ledger and gates

- Chain #1296 to #1299 recomputed as SHA256(content|previous): #1297 f211062d, #1298 acf3d4de, #1299 1277c0e8. All match. #1298's content hash equals `content_hash(AUDIT-PLAN-iter1.md)` (8650fdd7).
- Gates present: plan-iter1, audit-iter1 (VETO, override), plan-iter2 (human_oversight absent); `audit_history.jsonl` holds the one VETO.

## Documentation Drift

None (`render_drift_section` returned empty).

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Next action

`/qor-implement` on this plan, iteration 2: tests first (U1 to U7, red as tabulated above at the baseline), then the one-line LD2 change, then records. Implementation evidence must keep both runs (D4).
