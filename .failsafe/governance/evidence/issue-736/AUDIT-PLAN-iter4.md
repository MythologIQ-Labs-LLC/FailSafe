# AUDIT REPORT: plan-v610-736-voice-pack-custody-reconciliation (iteration 4)

**Date**: 2026-12-03T17:48:00Z
**Phase**: GATE (native /qor-audit, Qor-logic 0.176.1), full re-audit of the whole plan
**Judge**: fresh-context Judge. It saw no earlier iteration before this audit and wrote no plan iteration. This satisfies Option B (`audit_risk_score`: `option_b_required: true`, flag high-citation-surface).
**Session**: `2026-12-03T1654-ce3125`. Bound to gate `plan-iter5.json` (= `plan.json`, byte-identical; ts 2026-12-03T17:38:06Z, iteration 4, plan_sha256 `4c62c239...`, supersedes `49f00945...`)
**Target**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, sha256 (LF) `4c62c239ae3fbcfe292edef88de27e30d3d147dd9c88cc07460624ee5b701d7a` (recomputed)
**HEAD**: `5b8a06f5` on `fix/732-persist-signed-voice-activation`. PR head `d642913d` is an ancestor, with no `FailSafe/` difference to HEAD. `origin/main` is `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (checked).
**Risk Grade**: L3

## Verdict: VETO

J1 and J2 are closed, and no earlier ground (G1-G5, H1-H3) has regressed. One new binding ground, K1, follows from iteration 4's own LD5 change. `holdsIdentity`, and therefore `removeOwnedDir`, now rethrow every non-ENOENT `lstatSync` error. The swap's failure path relies on exactly these calls, and the plan gives no rule for what happens when one of them throws there: the rollback decision, the recovery classification and the prepared-directory cleanup. D1 promises "every failure reports a verified recovery state", and as written that promise cannot be met.

## Step 0 results

- governance-health: all OK.
- `check_prior_artifact(audit)`: found and valid (`plan-iter5.json`).
- `plan_iteration_status_lint`: 0.
- `cycle_count_escalator` (`check` and `check_session_total`): none.
- Lints `plan_test`, `plan_enumeration`, `delivery_branch`, `plan_text_consistency`, `runtime_contract_walk` (0 findings), `prose_test_lint --enforce` and `gate_schema_freeze_lint` (0) all exit 0.
- `signature_widening_lint`, `data_round_trip_lint` and `feature_tdd_lint` do not exist as modules in the 0.176.1 install on this host (`No module named ...`). They are recorded as not run. This is not a ground.
- `plan_grep_lint`: the same 20 WARNs as before. The four "does not reproduce" WARNs (`voice-publisher-release-gate.cjs:46`, `bundle.cjs:122`, `publisher-auth.ts:32`, `install-handler.ts:108`) were re-run by hand at `d642913d`, and each reproduces the quoted text on the cited line. So do `readApprovedPin` :17, `voice-pack-auth.cjs` :18 and :68, the `assertRemovableVoicePack` caller set (15, 166, 12, 125, 85), the nested ternary at helper :46, and `crossSiteGuard.routes.test.ts:43` (under `src/test/roadmap/`).
- doc_integrity (normal and strict): fails on `transaction-acquired directory` missing from `qor/references/glossary.md`. `canonical publisher pin` is also absent; the check stops at the first missing term. See Documentation Drift.

## Iteration-3 grounds: verified

- **J1 closed.** LD8 makes the N3 listing a post-commit, best-effort step with a named warning. LD14 states one rule for both commit points and enumerates S1-S3 and I1-I4. I checked each against the post-commit code at `d642913d`:
  - In the swap (`cleanupAfterPromotion`, lines 166-180), the post-commit work is backup removal (S1), the `staleBackup` decision (S2, today `existsSync`), and the old staging removal (moved to the installer by LD6).
  - S3 is the only new step.
  - In the installer (lines 137-142), the post-commit work is the warning loop (I2) and the return. LD6 adds the success event (I1) and the staging removal (I3/I4).
  - I found no post-commit statement outside the enumeration. The remaining statements build and return values from locals. The `promoted` assignment is a local boolean write; see N19 for its wording.
- **TC24/TC25 can go red.**
  - With S3 unwrapped, TC24's EMFILE propagates out of `atomicSwapVoicePack`, so the "returns without throwing" assertion fails.
  - With the wrapper removed from any one of S1, S2 or S3, TC25 fails. If S1 is unwrapped, the EACCES from `lstatSync(backup)` escapes. If S2 is unwrapped, the second `lstatSync(backup)` EACCES escapes after S1's was caught. If S3 is unwrapped, the EMFILE escapes.
  - The expected counts are consistent. TC24 gives one warning: S1 removes the backup with an unhooked `lstatSync`, and S2 then sees ENOENT, which is `"absent"` with no warning. TC25 gives exactly three: S1 and S2 rethrow EACCES under LD5, and S3 gives EMFILE.
  - Native recursive `fs.rmSync` does not call the injected `io.readdirSync`, so TC24's hook cannot fire inside S1.
  - Installer-side: TC21 exercises `reportCommitted`'s catch and TC22 exercises I3.
- **TC22's fs patch works with the codebase's import style.** The repo tsconfig is `module: commonjs`, `esModuleInterop: true`, `strict: true`. I re-ran the probe with the repo's TypeScript 5.9.3: a transpiled module that does `import * as fs from 'fs'` and calls `io.rmSync` with default `io = fs`. It sees a `require('fs').rmSync` patch through the `__importStar` getters (EBUSY for the `failsafe-voice-pack-staging-` basename only). The directory survives, and a `finally` restores the original after a simulated assertion throw. A later call removes the directory. The scratch files were deleted. The test must patch the module object returned by `require('fs')`, as the plan says (the helper uses the same `require` technique for `publisher-auth` at helper lines 29-34). Assigning through a test-side `import * as fs` namespace would hit a getter-only property.
- **J2.1 closed.** Each function now has one io type. `VoiceSwapOps` plus `rmdirSync` structurally satisfies `Omit<OwnedDirOps, 'mkdtempSync'>` (`lstatSync`, `mkdirSync`, `rmdirSync`, `rmSync`, all `typeof fs.X`). The alternative is deleted.
- **J2.2 closed.** `transactional-swap.test.ts` has 21 `test(` calls at the lines the plan lists:
  - changed: 63, 208, 248 and 260
  - call shape only: 71, 78, 88, 99, 108, 115, 126, 133, 143, 152, 160, 171, 179, 212 and 230
  - unchanged: 268
  - removed: 194, which becomes TC22
  - 4 + 15 + 1 = 20, plus 1 removed.
- **N15-N17**: present. TC22 states its conditions, Phase 4 records the stale gate, and Option B is disclosed. `plan-iter3.json` is not cited here.

## No regression

- The plan diff from `270e0d94` is confined to the iteration header, the iteration-4 history, LD5-LD8 word changes (per-function types, the N15 member-call rule, the ENOENT-only `"absent"` and rethrow, the `reportCommitted` cross-reference, the LD7 typing sentence, S1 as an LD14 step, and the LD8 listing sentence), NEW LD14, the Phase 3 file notes, TC24/TC25, TC22's conditions, the case accounting, the Phase 4 evidence note and D4.
- LD1, LD2, LD3, LD4, LD9, LD10, LD11, LD12, LD13 and A1-A3 are byte-identical to iteration 3.
- **Merge blobs, recomputed independently.** I ran `git merge-tree --write-tree d642913d origin/main`, which gives tree `64be3960...` and a single conflict in `validate-vsix.cjs`.
  - `release.yml` = `e8ad26bbe1b6888ebb7ff2efc561b9d307055842`.
  - `INTEGRATION_PORTFOLIO.md` = `6bd1efa51f80c86447d4e36e2624f01fe85a836f`.
  - The validator with both import lines kept in the LD1 order and the markers removed hashes to `8fcda74762f5900966949db1f9522727a69f6e2d`. It has 304 lines, two `requirePublisherPinForRelease` calls (168, 202) and one `validateRuntimeIfPresent` (281).
- G1: the LD7 identify, validate, recheck order is unchanged, and so is TC20. G2: `razor736.cjs` is tracked. G3: E1-E3 and the caps are unchanged. G4: #977 is unchanged. G5: `reportCommitted` and TC21 are intact. H1-H3 (TC22, `OwnedDirOps`/`rmdirSync`, TC17/TC23) are all present.

## Grounds

### K1 (specification-drift, coverage-gap): the swap failure path has no rule for identity-check exceptions, which iteration 4's LD5 rethrow makes reachable

LD5 (iteration 4) says `holdsIdentity` "returns `"absent"` only for an `ENOENT` from `lstatSync` and rethrows every other `lstatSync` error, so `removeOwnedDir` does too". That is the right rule for the call itself. LD7 and LD8 then use these calls in the window after `rename(final, backup)` and before the commit, and in the catch path, without saying what an exception there produces:

1. **Rollback decision and recovery classification.** Suppose `rename(prepared, final)` fails, or the post-move check fails. Rollback requires `holdsIdentity(previous, backup) === "match"`, and the recovery state is classified by the same call. If that `lstatSync` throws (EACCES, or EPERM from a pending delete or a scanner on Windows), no LD8 state fits. `retained` needs a verified identity, and `unverified` asserts that `movedTo` "no longer holds" the identity, which is unknown. Unless this is guarded, the new exception escapes the catch logic, replaces the primary rename error, and carries no `recovery` field. Custody itself holds, because nothing is renamed without `"match"`. Truthful recovery does not. D1 ("every failure reports a verified recovery state") and owner custody item 4 ("report truthful recovery") are not met for this case.
2. **Prepared cleanup in the catch path.** LD7 says "The catch path removes prepared only through `removeOwnedDir(prepared)`". Today that removal is guarded so the original error is kept (`transactional-swap.ts:208-210`, `catch { /* ... keep original error */ }`). The plan neither keeps nor replaces that guard, and `removeOwnedDir` can now throw. A literal implementation therefore lets an `lstatSync` error replace the original error. That contradicts LD8's "A single failure with nothing else to report rethrows the original error instance" and the TC14/TC18 "original error instance rethrown" expectations, and none of the TCs exercises it. The installer's failure path is already covered: `preserveVoiceInstallFailure` returns `AggregateError([primary, ...])`, and test :248 checks that.

This is the failure-path mirror of the post-commit class closed by LD14 (G5, H1, J1). It is the same shape: a step that can throw at a point where the plan defines the outcome only for non-throwing results.

**Required fix (one rule plus one or two TCs):**

- State one failure-path rule for the swap. No exception from an identity check or cleanup in the failure path (the post-move check, the rollback decision, recovery classification, `removeOwnedDir(prepared)`) replaces the primary error. Such an exception is either aggregated with `errors[0]` = primary, or, for prepared cleanup only, swallowed as today. Name which. Rollback is never attempted when the backup check throws.
- Define the recovery state when the backup identity cannot be checked. For example, widen `unverified` to "`movedTo` could not be verified as holding the previous pack's identity", with a message that claims neither outcome. Alternatively, add a state.
- Add a TC. `rename(prepared, final)` fails, and once it has failed, `lstatSync` of the backup path throws EACCES. Assert:
  - the result is a `VoiceSwapError` with `errors[0]` the rename error;
  - no rename back took place;
  - the backup still holds the previous manifest;
  - the recovery state is the one defined.
- Add a TC (or extend TC14). `lstatSync` of the prepared path throws during catch-path cleanup, and the original error is still `errors[0]` or is rethrown, as the rule states.

## Notes (non-blocking; checked again at substantiation)

- **N18.** LD14 says `describeError` is guarded "so the wrapper cannot throw". As written, `return e instanceof Error ? e.message : String(e)` returns `e.message` unconverted. An `Error` whose `message` was reassigned to a Symbol, or to an object with a throwing `toString`, makes `label + ': ' + ...` throw inside `afterCommit`'s catch. This is not reachable with `io = fs`: Node fs errors and the owned-dir errors carry string messages. The plan's stated property still binds the implementation, which must return a primitive string in every case (for example, convert with `String(...)` inside the `try`). The same applies to the installer's I3 warning text.
- **N19.** LD14's "After the commit no swap statement runs outside `afterCommit` except building and returning `VoiceSwapResult`" omits the `promoted = true` assignment that the same paragraph places on the line after the commit. This is wording only.

## Documentation Drift

Advisory, not a ground. doc_integrity (normal and strict) fails because neither declared term (`transaction-acquired directory`, `canonical publisher pin`) has a glossary entry yet. Both are Phase 4 deliverables (`qor/references/glossary.md`, D3 in two deliverables), and both homes are NEW or changed files that the implementation creates. The check is a `/qor-substantiate` Step 4.7 gate. Failing it before implementation is expected, and it was accepted on the same basis at iteration 3. It must pass before the seal.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

Disclosure: this is the fourth consecutive VETO on this plan (G, H, J, then K signatures). `cycle_count_escalator` reports no escalation. K1 is not a repeat of the post-commit class. It is the matching rule for the pre-commit failure path, and it became concrete when iteration 4 made the identity helpers throw. The Governor should state the failure-path rule once, for every identity check and cleanup call between `rename(final, backup)` and the commit and in the catch path, and should not add per-call fixes.

## Disposition

VETO. Governor: amend the plan for K1, fold in N18-N19, and re-run `/qor-audit`. No implementation may begin.

## Constraint compliance

- No plan or source edits.
- No push and no GitHub write. No downloads and no keys.
- The TC22 transpile probe ran in the session scratchpad (TypeScript read from the main checkout's `node_modules`) and was removed.
- The validator merge-tree resolution was hashed from a temporary file that was then deleted.
- Other worktrees were not modified.
