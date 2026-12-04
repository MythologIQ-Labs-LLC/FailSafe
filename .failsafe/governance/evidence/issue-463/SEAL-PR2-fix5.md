# SUBSTANTIATE: #463 PR-2 fail-closed restore verdicts and intent lock (plan iteration 11)

## Verdict: PASS; session sealed

**Date**: 2026-12-02
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation or the records under review.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 11, sha256 `bee0c1790d85a1ed778951dce33e5abd85e86e285b4a641ad09424fc99b99ce8` (equal to `plan.json`, `audit.json` `target_content_hash`, `implement.json` `plan_sha256` and the intent lock)
**Audit**: PASS L3 #1082 (`AUDIT-PR2-PLAN-iter11.md`, sha256 `3ffd114d...`)
**Implement**: #1083 (`IMPLEMENTATION-PR2-fix5.md`, sha256 `51781b12...`, chain `664e0f92...`)
**Prior seal**: VETO #1081 at `893f7072` (`SEAL-PR2-fix4.md`, S1 intent lock drift, observation O1); Shadow Genome #397
**Under review**: `8557166c` (plan iteration 11), `7e638bbf` (audit #1082), `52dfa17b` (fix), `d7c1b7fa` (implement record), `00338d3a` (implement gate, ledger #1083)
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `00338d3a` (clean tree at start)
**Ledger**: Entry #1084 (SESSION SEAL)
**Host**: Windows 11, Node v24, CPython with qor-logic 0.176.1. Local paths and user names are redacted.

## Item 1: intent lock (seal #1081 S1)

`qor-logic reliability intent_lock verify --session 2026-12-02T0315-a147ec` prints `VERIFIED: 2026-12-02T0315-a147ec`, exit 0. The lock binds:

| Field | Lock value | Independent check |
|---|---|---|
| `plan_hash` | `bee0c179...` | equals the plan file at HEAD; the lock's plan snapshot is byte-identical to the plan |
| `audit_path` / `audit_hash` | `.agent/staging/AUDIT_REPORT.md` / `3ffd114d...` | the staging report, the audit snapshot and `AUDIT-PR2-PLAN-iter11.md` all hash to `3ffd114d...`, the #1082 Content Hash |
| `head_commit` | `7e638bbf` | the audit commit for #1082, before the fix commit `52dfa17b` |
| `captured_ts` | 2026-12-02T20:24:49Z | after #1082 (20:23:34Z), before #1083 (20:43:31Z) |

S1 is resolved: the lock binds iteration 11 and its PASS audit, and it was captured before the first source edit.

## Item 2: the iteration-11 change, verified independently

`restoreAuthorization.ts` (71 lines) read in full. `evaluateDestination` returns `undefined` (authorize) on exactly one statement, `if (verdict?.status === 'ALLOW') return undefined;`. Every other path returns a non-empty string:

| Input | Result |
|---|---|
| status exactly `'ALLOW'` | authorized |
| `BLOCK` with a non-blank string `violation` | the violation text |
| `BLOCK` with `violation` missing, `''`, whitespace-only or not a string | `verdict-malformed` (`refusalText`, `:36-38`) |
| `ESCALATE` with the same four `reason` cases | `verdict-malformed` |
| `null`, no status, unknown status (`DENY`), lowercase `allow` | `evaluation-failed` (final return, `:58`) |
| throw or rejection of the intent read or evaluation | `evaluation-failed` (`:53`) |
| timeout | `evaluation-timeout` (`:54`) |

`refusalText` only ever returns its argument when that is a string with non-whitespace content, so it cannot return `undefined` or `''`. `authorizeRestore` treats any defined return as a refusal and stops. The `ProposedAction` is still built from `dest.exists` and `dest.path` only; `rel` is read once, in the refusal label `${dest.rel ?? dest.path}` (`:68`), after the refusal is decided. The authorized set is still `destinations.map((d) => d.path)`. No new fail-open path: the diff `893f7072..00338d3a` in `FailSafe/` touches only this module (+9 -3) and the test file (+28, appended), so every #1081 finding on `skillBackups.ts`, `skillBackupFs.ts`, `embeddedRuntimeActivation.ts`, `main.ts` and the engine still holds.

Judge mutations on the compiled `out/qorlogic/restoreAuthorization.js` (baseline 28/28 pass; each mutant restored from a copy, `cmp` equal afterwards, `git status` showed no source change):

| Mutant | `skillBackupRestore.test.cjs` |
|---|---|
| `refusalText` returns `text` unchanged | 18 pass, 10 fail |
| final `return 'evaluation-failed'` -> `return undefined` | 23 pass, 5 fail |
| whitespace check removed (`typeof text === 'string' ? text : ...`) | 22 pass, 6 fail |
| `typeof` check removed (`String(text ?? '').trim() !== ''`) | 24 pass, 4 fail |
| case-insensitive ALLOW (`String(status).toUpperCase() === 'ALLOW'`) | 26 pass, 2 fail |
| BLOCK branch back to `return verdict.violation` | 23 pass, 5 fail |

Every mutant is killed. The first matches the implementer's post-fix mutation (18/10).

## Item 3: red-first and mutation records; disclosure; hash-bound records

- The implement record's red run (28 tests, 18 pass, 10 fail against the unchanged module) is consistent with the tests: (h) and (i) have four variants each (8 subtests) and the parent `test` of each fails as well (2), giving 10; (j) passed against the unchanged code, as its rows show it should (the final `evaluation-failed` already existed). Its (j) mutation result (all four (j) subtests red) agrees with the Judge's second mutant. Its per-variant table agrees with the code at `7e638bbf`: only the missing-text variants authorized and wrote; `''`, whitespace and `42` refused with the wrong label.
- Disclosure: `IMPLEMENTATION-PR2-fix5.md` states that iteration 10 was implemented without the Step 5.5 capture and that the seal vetoed on it, and names the unchanged records.
- Hash-bound records: `git diff --diff-filter=MD 893f7072 00338d3a` lists only the plan (iteration 11 itself), `.agent/staging/AUDIT_REPORT.md` (now the iteration-11 report), the `latest` gate pointers `plan/audit/implement/substantiate.json` and their provenance, `audit_history.jsonl` (one appended line), the two source files, and the governance docs. Each overwritten pointer was archived unchanged apart from line endings: the old `implement.json` equals `implement-iter5.json`, the old `plan.json` equals `plan-iter10.json`, and the old `substantiate.json` equals `substantiate-iter4.json`. META_LEDGER, SHADOW_GENOME and GOVERNANCE_INDEX have zero removed lines. `IMPLEMENTATION-PR2-fix4.md` (`22845463...`), `SEAL-PR2-fix4.md` (`2c3c890b...`) and `pr2-plan-iter10.md` (`c1ed83b1...`) still match their ledger Content Hashes. #1082 and #1083 Content and Chain Hashes recompute with `qor.scripts.ledger_hash.chain_hash`.

## Item 4: scope of `git diff 893f7072 00338d3a`

31 files. Source and contract: `restoreAuthorization.ts`, `skillBackupRestore.test.cjs`, `qor-logic-consumer.md` (the restore paragraph, with citations re-anchored to `:50`, `:56`, `:58`, `:65`, `:54`; integration-contracts 91/91 confirms them), `FEATURE_INDEX.md` (the FX1025 row only). Governance: the plan, `pr2-plan-iter10.md`, `AUDIT-PR2-PLAN-iter11.md`, `IMPLEMENTATION-PR2-fix5.md`, `SEAL-PR2-fix4.md`, `pr2-implement-gate-fix5.py`, the session gate artifacts, `.agent/staging/AUDIT_REPORT.md`, META_LEDGER (#1081-#1083), SHADOW_GENOME (#397) and GOVERNANCE_INDEX (+1 line). No workflow, `package.json`, other source or frozen Qor package path changed. There is no source change after `52dfa17b`, the tree on which the implementer ran the full vscode-test.

## Section 4 Razor

ESLint with `max-depth: 3`, `max-lines-per-function: 40` and `no-nested-ternary` on `restoreAuthorization.ts`: 0 problems (the same command with `max-depth: 0` reports 9, so the rule ran). `refusalText` is 3 lines; `evaluateDestination` is 19 lines with nesting 2. No TODO, stub, `console.log` or new dependency. Observation (not a ground): on `skillBackupRestore.test.cjs` the same rules report one `max-depth` 4 at line 59, a T2.8 case from `9799422f` sealed at #1075 and unchanged by this revision; `npm run lint` covers `src --ext ts` only, so it does not see `.cjs` tests.

## Verification commands (HEAD `00338d3a`)

| Check | Result |
|---|---|
| `intent_lock verify` | VERIFIED |
| `npm run compile` | exit 0 |
| `npm run lint` | 0 errors, 137 warnings |
| `npm run test:node` | 1331 tests, 1320 pass, 0 fail, 11 skipped, 110 suites |
| `skillBackupRestore.test.cjs` | 28/28; six mutations each red |
| `npm run test:runner-coverage` | PASS, 785 files |
| `integration-contracts.test.cjs` | 91/91 |
| vscode-test | not re-run: no source change after `52dfa17b`, where the implementer recorded 6263 passing, 0 failing; nothing in this review put that in doubt |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `npm run governance:ledger-fork` | exit 0 (1101 entries, before #1084) |
| skill_admission / gate_skill_matrix / session_id_lint | ADMITTED / 32 skills, 156 handoffs, 0 broken / exit 0 |
| secret_scanner `--files` (files changed since `ad94b9dd` and since `893f7072`) | exit 0 |
| procedural_fidelity, dod_check, merge_velocity_check | exit 0 |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no SQL migrations) |
| install_drift | OK |
| substantiate_gates `--skill` | 10 gates, order verified |
| Step 4.7 doc_integrity strict (tier `standard`) | PASS |
| Step 6.5 documentation currency | WARN: README.md and CHANGELOG.md not touched (release-time items; no release claimed) |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 817 rows counted, 777 verified, 0 unverified, 40 n/a; rc 0 |
| feature_index surface lint | WARN only (FX922 untagged, pre-existing) |
| governance_index `--advance-last-reviewed 2026-12-02 --enforce` | run with this record |

## Notes carried

- The #463 install-gap tracking note (consented `qor.cli install` does not consult `EnforcementEngine`) is still recorded in-repo only; posting it on #463 is an owner or Governor action (N49/N54).
- Ledger re-chain R2, #682 preservation and the four `runtime-release-block` steps were verified at #1081 and nothing they cover changed since `893f7072`.
- SKIP: version bump, CHANGELOG stamp, tag, dist_compile, session rotation (branch seal, not a release).

## Disposition

PASS; the session is sealed at ledger #1084 for HEAD `00338d3a`. Not claimed: push, exact-head CI, PR comments, merge, release or signing. The Judge made no source, test, workflow, plan or Qor package edit and no push, dispatch or comment; it committed only these records.
