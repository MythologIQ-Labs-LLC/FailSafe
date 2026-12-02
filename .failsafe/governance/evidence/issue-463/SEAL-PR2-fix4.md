# SUBSTANTIATE: #463 PR-2 restore authorization (plan iteration 10) and merge of main ad94b9dd (#682)

## Verdict: VETO; session NOT sealed

**Date**: 2026-12-02
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation, the merge or the re-chain.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 10, sha256 `c1ed83b1ad08ea7d3ff0dac5f29973bb08e44b9e3810e3fe4f037b4241c7918a` (unchanged since plan commit `ae35664f`; equal to `plan.json` `plan_sha256` and `audit.json` `target_content_hash`)
**Audit**: PASS L3 #1079 (recorded as #1073 before the re-chain; `AUDIT-PR2-PLAN-iter10.md`, sha256 `ce71ff1e...`)
**Prior seal**: #1077 (recorded as #1071), sealed head `11ad3cef` (`SEAL-PR2-iter4.md`); the GitHub Codex P1 under fix was raised on `10006693`
**Under review**: `06417080` (restore authorization), `39bc8617` (merge of main `ad94b9dd` with ledger re-chain R2), `d577182c` and `893f7072` (implement record, gate, ledger #1080)
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `893f7072` (clean tree)
**Ledger**: Entry #1081 (SUBSTANTIATE VETO; not sealed)
**Host**: Windows 11, Node v24, CPython 3.11 with qor-logic 0.176.1 run through `python -m`. Local paths and user names are redacted.

## Ground for VETO

**S1 (Step 4.6 reliability sweep, policy ABORT): the intent lock does not verify.** `python -m qor.cli reliability intent_lock verify --session 2026-12-02T0315-a147ec` exits 1 with `DRIFT: plan`. The session lock (`.qor/intent-lock/2026-12-02T0315-a147ec.json`, captured 2026-12-02T04:31:50Z) binds plan iteration 8 (`plan_hash` `2ec39ffc...`), audit `AUDIT-PR2-PLAN-iter8.md` (`9cc5e76a...`) and head `6623f36f`. The plan is now iteration 10 (`c1ed83b1...`), audited PASS at #1079. The implementation of iteration 10 (`06417080`) was written without the qor-implement Step 5.5 re-capture, and `IMPLEMENTATION-PR2-fix4.md` does not mention an intent-lock capture. The skill's ladder row is `intent_lock verify ... || ABORT`; no Judge override exists for this row, and Phase 75 tolerance does not apply because the module is present. The Judge does not capture the lock itself: a capture by the sealing Judge would make the gate pass by construction and would not show the implementer's bound intent.

Substance, recorded so the next pass is short: there is no actual intent drift. The plan file is byte-identical from `ae35664f` (the audited plan commit) to HEAD (`git log ae35664f..HEAD -- <plan>` is empty), and its hash equals the audit gate's `target_content_hash` and the implement gate's `plan_sha256`. `.agent/staging/AUDIT_REPORT.md` equals `AUDIT-PR2-PLAN-iter10.md` apart from line endings. The failure is procedural: the binding the gate checks was never refreshed for iteration 10.

Everything else below passed. Items 1-4 requested by the owner are answered in full so that the re-run only has to re-verify S1 and re-run the gate ladder.

## Item 1: restore authorization and the declared `rel` deviation

Read in full: `restoreAuthorization.ts` (65 lines), `skillBackups.ts` (`verifyRestore`, `checkStored`, `checkDestination`, `verifiedRestore`, `destinationsOf`, `sameSet`, `planRestore`, `restoreBackup`, `writeRestored`), `skillBackupFs.ts` (`makeDirs`, `realDirChain`, `writeExclusive`), `embeddedRuntimeActivation.ts` (`setEmbeddedRestoreGate`, `deactivateEmbeddedRuntime`, `restoreSkillsCommand`, `authorizedRestore`), `main.ts:162-165`, `EnforcementEngine.evaluateAction` and every evaluator under `governance/enforcement/`, and `GovernanceRouter`'s action construction.

| Property | Finding |
|---|---|
| `rel` reaches the engine | No. `evaluateDestination` builds the `ProposedAction` from `dest.exists` (type) and `dest.path` (targetPath) only; `rel` is not a field of the action. T2.15 (e) `deepEqual`s the recorded actions against `{ type, targetPath, intentId, proposedAt, proposedBy }`, so an added field would fail it. Mutation `targetPath: dest.path -> dest.rel` on the compiled module: 12 pass, 1 fail. |
| `rel` in any decision | No. Its single read is the refusal label `${dest.rel ?? dest.path}` (`restoreAuthorization.ts:62`), evaluated only after a refusal is already decided. The authorized set is `destinations.map((d) => d.path)`; `sameSet` compares `d.path` only; `destinationsOf` derives `rel` and `path` from the same verified manifest entry. Deviation accepted as declared. |
| Real path vs evaluated path | The evaluated `path` is `path.join(hostRoot, ...rel.split('/'))` where `hostRoot` is `realpathSync` and contained in the real workspace (`hostRootFor`). `relIsSafe` refuses absolute, drive-qualified and `..` paths. `checkDestination` refuses a linked or non-directory nearest parent, a real parent outside the host root, and a linked or non-file destination. At write time `makeDirs` refuses any linked or non-directory component from `hostRoot` down, and `writeRestored` refuses a linked result. So the written file is the evaluated path; a directory link inside the host root cannot redirect a write away from the path the engine judged. The same-user TOCTOU residual carries forward from the prior seals. |
| Gate absent | `authorizeRestore(undefined, ...)` returns `enforcement-unavailable` before any evaluation. The gate is set only after `bootstrapGovernance` resolves (`main.ts:165`), so a throw there leaves it undefined; `deactivateEmbeddedRuntime` clears it. Mutation removing the check: 12 pass, 1 fail. |
| Throw, rejection, timeout | The intent read and the evaluation run inside one `try` and one `withinTimeout` race (`Promise.resolve().then(work)` also captures a synchronous throw); any throw or rejection gives `evaluation-failed`, a hang gives `evaluation-timeout`, and the timer is cleared on either outcome. Mutation making timeout return ALLOW: 12 pass, 1 fail. |
| Non-ALLOW verdicts | `BLOCK` and `ESCALATE` refuse with the engine text and stop the loop; a null, undefined or unknown-status verdict gives `evaluation-failed`. Mutation letting `ESCALATE` pass: 12 pass, 1 fail. |
| Authorized set equals planned set | `authorizeRestore` returns the set only when every destination is ALLOWed. `restoreBackup` re-verifies the backup, recomputes the destinations and refuses `unauthorized-destination` unless the sizes are equal and every recomputed path is in the set (equality, so a missing or extra path both refuse). Mutation disabling the check: 12 pass, 1 fail. The only production caller of `restoreBackup` is `authorizedRestore`, which always passes `authorized`. |
| Action shape | Matches `GovernanceRouter` (`targetPath` absolute fsPath, `proposedBy: 'vscode-user'`, fresh intent id read before each evaluation). |

Observation (not a ground): `evaluateDestination` returns `verdict.violation` for `BLOCK` and `verdict.reason` for `ESCALATE`; if either were `undefined`, the function would return `undefined`, which `authorizeRestore` treats as ALLOW. Judge probe on the compiled module: `{status:'BLOCK'}` and `{status:'ESCALATE'}` without the text field both return `ok: true`. This is unreachable through the production gate: `Verdict` types both fields as required `string`, and every `BLOCK` and `ESCALATE` constructed by `Axiom1Enforcer`, `Axiom2Enforcer` and `Axiom3Enforcer` (the only sources `evaluateEnforceMode` returns) carries a non-empty literal or template string; observe and assist modes return only ALLOW. It is recorded as a hardening candidate (for example `return verdict.violation || 'blocked'`), which would need its own plan and implement cycle; it is not a condition of this verdict.

## Item 2: ledger re-chain R2 revalidated

Independent script (Judge scratch, not committed) against `git show ad94b9dd:docs/META_LEDGER.md`, `git show 06417080:docs/META_LEDGER.md` and HEAD:

- Main's entries through #1055 are unchanged in HEAD (only a trailing blank line after #1055 differs). Main #1055 chain `404c6f50...`.
- For every pre-merge #1050-#1073 and HEAD #1056-#1079: Content Hash equal; Previous Hash equal to the preceding chain; Chain Hash equal to `qor.scripts.ledger_hash.chain_hash(content, previous)`; the entry body after replacing the header number and the two hash lines is identical (Decision text unchanged, whitespace at the entry end aside). #1079 chain `aa983608...`; #1080 previous equals it and its chain `206bade0...` recomputes.
- Every row of `LEDGER-RECHAIN-R2.md` (old and new number, old and new Previous, old and new Chain, Content) matches the recomputation.
- Shadow Genome: main's #382 unchanged; pre-merge #382-#395 equal HEAD #383-#396 except the header number, the cited `ledger Entry #N` (each exactly +6) and the one `SG #392 -> SG #393` back-reference in the entry now #394 (exactly +1). `SG #381` (on main) is untouched. Every ledger number cited by #383-#396 names the matching verdict (for example #1056 iteration 14 VETO, #1071 iteration 8 SUBSTANTIATE VETO, #1078 iteration 9 VETO). No reference was shifted twice.
- Prior report content hashes still resolve: for #1056-#1080, the `**Report**` file's LF-normalized SHA256 equals the entry's Content Hash (25/25). #682's SESSION SEAL entries #1053 and #1055 bind the plan hash `4b9dd2a5...` (their convention), which resolves; their report files are unchanged from `ad94b9dd`.
- As in round 1, the bodies of re-appended ledger entries keep their original cross-numbers (for example #1077 cites "audit PASS L3 #1063"), and hash-bound gate artifacts keep pre-chain `ledger_entry` values. Disclosed in `LEDGER-RECHAIN-R2.md` and `GOVERNANCE_INDEX`; not a ground.
- `python -m qor.cli verify-ledger --post-anchor --boundary 382`: exit 0, "post-anchor clean (boundary=#382)". `npm run governance:ledger-fork`: exit 0 (1098 entries inspected, before #1081).

## Item 3: merge preserved #682

- `git diff ad94b9dd HEAD` restricted to the 61 paths `d851947c..ad94b9dd` touched: every source and test path (`McpClientHost.ts`, `mcpSession.ts`, `mcpDiscovery.ts`, `mcpDeadline.ts`, `protocolCaptureTransport.ts`, the admission and sdkStdio suites, the fixture server, plans and #682 evidence and gates) is identical. Only governance documents differ: META_LEDGER and SHADOW_GENOME (append only), FEATURE_INDEX (FX1023 and FX1024 rows present; header totals recomputed to 836 / 777 verified), SYSTEM_STATE (Last Updated rewritten by the branch, #682 still cited 5 times), GOVERNANCE_INDEX (+5 lines), PROCESS_SHADOW_GENOME (+2), `bicameral.md` and `open-design.md` (citations re-anchored; integration-contracts 91/91), `.agent/staging/AUDIT_REPORT.md` (branch side; the #682 audit stays in `evidence/issue-682/AUDIT-PLAN-iter2.md`) and `.qor/session/current`.
- `.github/workflows/release.yml`: identical to `ad94b9dd`; the four `runtime-release-block` steps are present (lines 134-136, 182-184, 240-242, 307-309).

## Item 4: install-gap tracking (N49)

The gap (consented `qor.cli install` does not consult `EnforcementEngine`; only restore does) is stated in the plan's Not-claimed line (line 208), in `IMPLEMENTATION-PR2-fix4.md` N49, and now in this report. Disposition: adequate as the in-repo record for this PR, because the plan does not claim install authorization and LD5 scopes the engine check to restore. The plan's "tracked under #463 for PR-4" wording is not yet true on GitHub; posting that tracking note on #463 is an open pre-merge action for the owner or Governor. It is not a seal ground, and the Judge posted nothing.

## Section 4 Razor

ESLint `max-depth: 3`, `max-lines-per-function: 40` and `no-nested-ternary` on `restoreAuthorization.ts`, `skillBackups.ts` and `embeddedRuntimeActivation.ts`: 0 problems (the same command with `max-depth: 0` reports 9, so the rule ran). Files 65, 244 and 140 lines; tests 212 and 250 (at the plan bound). No TODO, stub, `console.log` or new dependency. The fix record's metrics table matches.

## Verification commands (merged tree, HEAD `893f7072`)

| Check | Result |
|---|---|
| `npm run compile` | exit 0 |
| `npm run lint` | 0 errors, 137 warnings |
| `npm run test:node` | 1316 tests, 1305 pass, 0 fail, 11 skipped |
| `skillBackupRestore.test.cjs` | 13/13; five mutations each red (above) |
| `npm run test:runner-coverage` | PASS, 785 files |
| `integration-contracts.test.cjs` | 91/91 |
| vscode-test | not re-run; the implementer's 6263 passing, 0 failing on this tree was not put in doubt by the review |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `npm run governance:ledger-fork` | exit 0 |
| `intent_lock verify` | **DRIFT: plan, exit 1 (S1)** |
| `substantiate_gates --skill .claude/skills/qor-substantiate/SKILL.md` | 10 gates, order verified (without `--skill` it looks for the package-relative path and fails to open it) |
| skill_admission / gate_skill_matrix | ADMITTED / 32 skills, 156 handoffs, 0 broken |
| secret_scanner `--files` (files changed since `ad94b9dd`) | exit 0 |
| procedural_fidelity, dod_check, merge_velocity_check | exit 0 |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no SQL migrations) |
| install_drift | OK |
| Step 4.7 doc_integrity strict (tier `standard`) | PASS |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 817 rows counted, 777 verified, 0 unverified, 40 n/a; rc 0 |
| governance_index `--advance-last-reviewed 2026-12-02 --enforce` | run with this record |

## Required actions (to reach PASS)

1. The Governor (not the Judge) captures the intent lock for iteration 10: `python -m qor.cli reliability intent_lock capture --session 2026-12-02T0315-a147ec --plan .failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md --audit .failsafe/governance/evidence/issue-463/AUDIT-PR2-PLAN-iter10.md`, then confirms `intent_lock verify` prints `VERIFIED`.
2. Record the late capture in an implement addendum (a new IMPLEMENT ledger entry and a short record): Step 5.5 was skipped for iteration 10; the lock now binds plan `c1ed83b1...`, audit `ce71ff1e...` and the head at capture; the plan is unchanged since `ae35664f`. Do not edit hash-bound records.
3. Re-run `/qor-substantiate`. No source, test, plan or workflow change is required by this verdict.

## Disposition

VETO; the session is not sealed. Shadow Genome Failure Entry #397. The Judge made no source, test, workflow, plan or Qor package edit and no push, dispatch, comment, merge or release; it committed only these records.
