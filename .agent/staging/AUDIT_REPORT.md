# AUDIT REPORT - #463 PR-2 plan iteration 23 (post-seal CodeQL amendment)

**Date**: 2026-12-03
**Phase**: GATE (independent /qor-audit, native Qor-logic 0.176.1, fresh context)
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 23, sha256 9893a4ec0b4abc82c492a35a1eaeb2dd5a1f15e3e1dfe38934b7c4ab468a313c
**Supersedes**: iteration 22, sha256 6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e (preserved at `.failsafe/governance/evidence/issue-463/pr2-plan-iter22.md`; recomputed: byte-identical to the plan at `4092da0e`)
**Head audited**: `9cb2188a` on the sealed head `4092da0e` (seal #1100); ledger #1101 (PLAN)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3

## Verdict: PASS

## Scope

Iteration 23 changes the plan in four places only: an iteration-23 amendment block (C1, C1 sweep, C2, reachability delta none), owner decision P2-1, the Affected Files note for `embeddedRuntime.test.cjs`, and the T2.2 acceptance text (exact message by string equality). `git diff 4092da0e 9cb2188a -- FailSafe/` is empty: the amendment commit changes no source, test or build file. No LD, RC line or CI command changes.

## Findings

### C1 - js/incomplete-sanitization (PR alert #55, `embeddedRuntime.test.cjs:39`)

- **Defect confirmed in the tree.** Line 39 at HEAD builds `new RegExp` from `expectPath` with only `.` escaped. The production message is `embedded-runtime-corrupt:${problemPath(problems[0])}` (`src/qorlogic/embeddedRuntime.ts:85`), so the exact expected value is `'embedded-runtime-corrupt:' + expectPath`.
- **The fix is exact.** A validation function `e instanceof Error && e.message === 'embedded-runtime-corrupt:' + expectPath` passed to `assert.rejects` is strict equality on the message. `assert.rejects` with a validation function fails with `ERR_ASSERTION` when the function returns anything other than `true`, so a mismatch cannot pass silently.
- **The red step works (independent probe).** A scratch script outside the repository loaded the real fixtures and the compiled `out/qorlogic/embeddedRuntime.js` (Node 24.19.0). It ran the 3 distinct T2.2 mutations (extra `__pycache__/x.pyc`, deleted `launchers/qor-logic`, changed `Lib/site-packages/qor/__init__.py`), each against 3 expected spellings:

  | Expected spelling | Old helper | New helper |
  |---|---|---|
  | true path | accept | accept |
  | metacharacter alias (`__pycache__/x.py[c]`, `launchers/qor-logi.`, `Lib/site-packages/qor/__init__.p+y`) | **accept** (vacuous) | reject |
  | wrong suffix (`...x`) | reject | reject |

  The plan's in-repository red step (`__pycache__/x.py[c]`: the old helper accepts it, the new one rejects it) matches this result.
- **No other effect.** The 4 call sites and their expected paths are unchanged. The file has 246 lines at HEAD, and a one-line helper body keeps it at net 0, within the 250-line budget (LD12). No nested ternary and no new dependency.

### C1 sweep

- Base `ad94b9dd` is the merge-base with `main`. `git diff --name-only ad94b9dd HEAD -- FailSafe/extension/src` filtered to tests gives 43 paths (38 present, 5 deleted).
- Added lines across the whole PR-2 diff (all paths, not only tests) that match `new RegExp(`: one in source, the T2.2 helper. The only other hit is the plan's own text quoting it. Added `RegExp`/`.replace(/[` lines in `src`: `asciiUpper` and `upper` (`/[a-z]/g` case folds), the ISO-timestamp `replace(/[:.]/g, '-')` and two `instanceof RegExp` dispatches. None of these builds a pattern from input.
- Full-file `RegExp(` in the 38 present test files: 9 constructions. The one PR-2 adds is line 39. The 8 pre-existing ones are not in PR-2's hunks (`integration-contracts.test.cjs` has a 1-line PR-2 change, the deleted-installer path; the PR-2 changes to `no-bare-exec.test.cjs` and `pythonResolution.tempHygiene.test.cjs` touch no `RegExp` line):
  - `integration-contracts.test.cjs` 314, 351, 959 and 988 use `escapeRe`, which escapes every metacharacter.
  - `no-bare-exec.test.cjs` 169 uses `esc`, which also escapes every metacharacter.
  - `no-bare-exec.test.cjs` 27 interpolates the constant `NAMES`.
  - `pythonResolution.tempHygiene.test.cjs` 57 interpolates literal keys.
  - `integration-contracts.test.cjs` 841 interpolates a parsed backlog item id without escaping. It is pre-existing and does no partial escaping, so it is not the `js/incomplete-sanitization` pattern, and PR-2 does not touch it. The plan's parenthetical names three representative sites. The claim that matters, that PR-2 adds no other partially escaped RegExp built from a variable, holds.
- The sweep is complete for the defect class.

### C2 - js/missing-rate-limiting, alert #31 (`ConsoleRouteRegistrar.ts:485`)

All claims below were checked with read-only `gh api` code-scanning and check-run endpoints. Nothing was dismissed and nothing was written to GitHub.

- **The alert predates PR-2.** Alert #31 was created 2026-06-25T02:01:49Z and is open. Its instances:
  - `refs/heads/main` at `ad94b9dd`, line 487 (open)
  - `refs/pull/740/head` (PR-1) at `b2199ecd`, line 487 (open)
  - `refs/pull/742/head` at `4092da0e`, line 485 (open)
  - `refs/pull/658/head`, line 487 (fixed)

  The alert number is the same across the 2-line shift, so the fingerprint matched. It is not a new alert.
- **PR-2's change to the file is far from the alert.** `git diff ad94b9dd 4092da0e -- ConsoleRouteRegistrar.ts` has one hunk, `@@ -286,11 +286,9 @@`: the disabled `loadShadowGenome` call loses its stub `run` and `python` (V18/LD2), which shifts the following lines up by 2. Line 485 at HEAD is `app.get("/api/v1/tracker", ...)`, about 190 lines below the hunk.
- **The check attributes alerts by file.**
  - The PR's open-alert list has 8 entries: #55, #54, #53, #52, #51, #31, #24, #9.
  - Only `embeddedRuntime.test.cjs` (#55) and `ConsoleRouteRegistrar.ts` (#31) are in the PR-2 diff. The files of #54, #53, #52/#51, #24 and #9 are not modified.
  - The CodeQL check summary at `4092da0e` reads "Alerts not introduced by this pull request might have been detected because the code changes were too large", over a diff of 383 files against `ad94b9dd`.
  - So the plan is right that this is file-level attribution on a large diff.
- **The disposition is correct.**
  - Padding the line positions back would be cosmetic: the file stays in the diff.
  - Leaving the file untouched would require the disabled call to keep a stub spawner, which reverses V18/LD2.
  - Recording P2-1 as an owner decision, with no agent dismissal, is the correct governance disposition for a security-control alert.
- **The precedent for option (a) checks out.** Siblings #27-#30 are `won't fix`, dismissed 2026-10-22, with the comment "Read-only loopback route ... Console binds 127.0.0.1 ...; consoleHostGuard refuses non-loopback Host on every route ...; no CORS". #30 is the adjacent `/console/tracker` route (main line 486). `TrackerRoute.ts` has `readFileSync` and `existsSync` calls only and no write. `ConsoleServer.ts:47` binds `127.0.0.1`. Option (a) is a factual extension of the recorded rationale. The choice stays with the owner.

### Production behaviour

None. The amendment commit touches no file under `FailSafe/`. The planned change is test-only (one helper in one test file).

### Plan consistency

- The amendment text matches the tree: 4 call sites, 246 lines, alert numbers, line numbers, the dates, the 8/2/6 alert split, 383 files and the 286-294 hunk.
- T2.2 and the Affected Files entry agree with C1.
- P2-1 uses a PR-local number and does not collide with program decisions 1-20.
- The reachability delta is none, which is consistent with a test-matcher change that adds, moves and removes no check.

## Audit Checklist

- [x] Section 4 Razor: no function changes length (one-line helper body). No nesting. No nested ternary.
- [x] No security stubs, no logic stubs, no hardcoded allow/deny.
- [x] No ghost paths; no UI change.
- [x] No hallucinated dependency (`node:assert` only).
- [x] Build path connected: `embeddedRuntime.test.cjs` runs under test:node (unchanged).
- [x] Merkle chain valid.

## Checks (run by this auditor at `9cb2188a`)

- **Plan lints**:
  - rc 0, no findings: `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `plan_iteration_status_lint`.
  - `gate_schema_freeze_lint`: rc 0, 0 unjustified new schemas.
  - `plan_grep_lint`: rc 0 with 18 WARNs, the same set as on the preserved iteration-22 copy (diff empty after path and line normalization).
- **Citation parity**: `test:citation-parity` rc 0 (56 tracked plans).
- **Gate**:
  - `plan.json` is byte-equal to `plan-iter24.json` (payload `iteration: 23`, `plan_sha256` 9893a4ec..., `supersedes_plan_sha256` 6835d5f7..., `source_revision` 4092da0e).
  - Both HMAC sidecars verify (payload_ok, hmac_ok).
  - The `4092da0e` copy `plan-iter23.json` keeps payload `iteration: 22`.
- **Ledger**:
  - `verify-ledger --post-anchor --boundary 382`: post-anchor clean, including #1101.
  - `governance:ledger-fork`: rc 0.
  - #1101: Content Hash equals the plan sha256, and Previous Hash equals the #1100 seal c6871c1c....
- **`governance-health --profile skill-entry`**: all OK.

## Required Actions

None. Next: `/qor-implement` of iteration 23 (C1 helper change, in-repository red step recorded in the implement record), then substantiation. P2-1 stays with the owner. No agent dismisses alert #31.
