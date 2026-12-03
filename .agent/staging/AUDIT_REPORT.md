# AUDIT REPORT: plan-v610-736-voice-pack-custody-reconciliation (iteration 3)

**Date**: 2026-12-03T17:31:17Z
**Phase**: GATE (native /qor-audit, Qor-logic 0.176.1), full re-audit of the whole plan
**Judge**: independent Judge dispatched by the coordinator; not the author of any plan iteration (also audited iterations 1 and 2)
**Session**: `2026-12-03T1654-ce3125`; bound to gate `plan-iter4.json` (= `plan.json`, sha256 `7243879c...`, ts 2026-12-03T17:28:13Z, iteration 3, plan_sha256 `49f00945...`)
**Target**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, sha256 `49f009458017463e650f0b4363fc6f9a495d02e261af04cdb724cf87d892c0c4` (verified)
**HEAD**: `270e0d9468397cbd317e28831ddad75649618705` (on `b99db6a1`). Remote PR head `d642913d`; `origin/main` `ad94b9dd` (`git ls-remote`, unchanged)
**Risk Grade**: L3

## Verdict: VETO

H1-H3 and N10-N14 are answered and verified, and G1-G5 have not regressed. One new binding ground (J1) comes from the iteration-3 N3 design itself: the post-commit listing of leftover backups is a post-commit operation with no isolation rule, the same truthful-reporting class as G5 and H1. One plan-text consistency ground (J2) is also listed. Both are narrow: one sentence and one test for J1, two wording corrections for J2.

## Option B and gate-artifact disclosures

- `audit_risk_score` now reports `option_b_required: true (flags: high-citation-surface)`; it was false in iterations 1 and 2. Option B guards against SG-007 author momentum, an author auditing their own plan. This audit is an independent, non-author reviewer dispatched by the coordinator, so the independence the mandate requires holds by construction. This Judge has no subagent tool (`permitted_subagents: []`) and cannot dispatch a further reviewer. Disclosed for the operator: the same Judge has reviewed iterations 1-3. That is reviewer continuity, not author momentum, but a fresh-context Judge for the next iteration would remove even that.
- Stale `plan-iter3.json` (sha256 `81260d52...`, ts 17:27:55Z): its content equals `plan-iter4.json` except `ts`, `plan_sha256` (`aa9795b0...`) and `ai_provenance`. `aa9795b0...` matches no committed plan version (committed iterations are `98e7acde`, `625a3b51`, `49f00945`). It was a first write against an intermediate, uncommitted draft. `plan.json` equals `plan-iter4.json`, so `check_prior_artifact` and the unchanged-plan check bind to the committed iteration 3. Gates under `.qor/` are gitignored, so nothing tracked is affected. Handling: keep it (gate history is append-only evidence), do not cite it, and record in the implementation evidence that `plan-iter3.json` is a superseded write of iteration 3 against hash `aa9795b0`. No ground.

## Step 0 results

governance-health OK. Prior artifact found and valid. Iteration lint 0. Unchanged-plan check `should_skip=False`. Escalator: none. Canaries 0. Lints `plan_test`, `plan_enumeration`, `plan_text_consistency`, `delivery_branch`, `signature_widening`, `data_round_trip`, `feature_tdd`, `gate_schema_freeze`, `runtime_contract_walk` and `prose_test_lint --enforce` all exit 0. `plan_grep_lint` 20 WARN: the 19 from iteration 2, rechecked earlier, plus `transactional-swap.ts:15` (`export interface VoiceSwapOps {`, verified; members at 16-23, closing brace at 24).

## Iteration-2 grounds: verified

- **H1 closed.** LD6 wraps the post-commit `removeOwnedDir(staging)` so that an exception or a `"foreign"` result becomes a warning through `reportCommitted`, and the install stays `ok`.
  - TC22 is feasible. I proved it on this host with a TS transpile (`module: commonjs`, `esModuleInterop: true`, the repo tsconfig settings) of a module that does `import * as fs from 'fs'` and calls `io.rmSync` with `io = fs` as default. Patching `require('fs').rmSync` to throw `EBUSY` for one path is seen through the `__importStar` getter. When the test body then throws (simulated assertion failure), the `finally` restores the original (`restored: true`), and a later call succeeds.
  - Conditions (N15): production must call `rmSync` through the `fs` namespace object (default `io = fs`), not a destructured `rmSync`. The test must match the staging path by the per-test temp root plus the `failsafe-voice-pack-staging-` prefix, because `mkdtemp` chooses the name. The restore must be in `finally`, which the plan states.
  - Case-by-case disposition checked against all 21 tests: `:194` removed (moved to TC22); `:63`, `:208`, `:248`, `:260` changed as described. The other 16 are 15 swap-calling cases with only the call shape changed, plus `:268`, which calls only `reportVoiceCleanupWarning` and needs no change. The plan omits `:268` from its accounting (see J2).
  - Spot-check that "call shape only" holds under the new order: `:78` (unowned destination) now fails after prepared is created and copied, not before, and still passes because the catch removes prepared through `removeOwnedDir`. `:99` keeps `.old-c` and `.new-c` absent through verified rollback plus prepared removal. `:115` needs the LD8 message to keep the backup path (`message.includes('.old-e')`), which "retained" with `path` permits. `:179` keeps a backup-removal throw as a warning with `staleBackup` set (LD8 compatible).
- **H2 closed.** `OwnedDirOps` is declared, `VoiceSwapOps` gains `rmdirSync`, and both are in Affected Files. Existing ops spread `...fs` (`transactional-swap.test.ts:54,182,197`), so they stay compatible. See J2 for one wording contradiction.
- **H3 closed.** TC17 now asserts that the directory is removed after an `ino: 0n` failure, and that the leftover is named when `rmdirSync` also throws. TC23 keeps a `voice-pack.old-earlier` directory with its sentinel and asserts the warning.
- **N3 regex safety:** `^voice-pack\.old-[A-Za-z0-9_-]{1,64}$` is anchored and is applied only to direct entries of FailSafe's own globalStorage root. Its effect is read-only (`readdirSync` plus a warning). LD8 says "it never removes them", and no removal path takes a listed name: `removeOwnedDir` needs an identity, and the swap removes only its own backup identity. An unrelated directory can at worst trigger a spurious warning if its name matches inside that extension-private root. Case-variant names (`Voice-Pack.OLD-x`) do not match, so they get no warning, which is harmless. It cannot touch anything outside the storage root.
- **N10-N14:**
  - N10: exact path match, fires once.
  - N11: checks kept.
  - N12: `wc -l` convention stated. My re-measure: `serveConsoleServerUI.ts` 503 on main, 559 at PR head, so E3 503 -> at most 509 is the same +6 budget as before. `bundle.cjs` 296/314 (E1 at most 300). `validate-vsix.cjs` 300, resolved merge blob 304 (E2).
  - N13: `origin/main` FEATURE_INDEX lines 619/620 verified; the PR does not touch the file (`git diff b03e47b7 d642913d -- docs/FEATURE_INDEX.md` is empty).
  - N14: disclosed in the boundary text.

## No regression

- **G1:** the LD7 order is unchanged: identify, validate, recheck with no I/O before the move. TC20's exact-path hook equals the model I executed in iteration 2 (iteration-1 order red, iteration-2 order green).
- **G2-G5:** seam and callers, razor script, E1-E3 and caps, #977, `reportCommitted` and TC21 are all intact. TC1-TC23 are all present.
- **Merge, pin and fencing:** LD1-LD4 are byte-unchanged, so the merge blobs (`e8ad26bb`, `8fcda747`, `6bd1efa5`), the release filter and the four calls, the canonical pin rule with N8, and A1-A3 fencing stand as verified. The signing job is skipped on PR events.

## Grounds

### J1 (specification-drift, coverage-gap): the new post-commit leftover listing is not isolated from the outcome

LD8 (iteration 3): "after a successful promotion the swap lists the storage root with `io.readdirSync` and adds one warning ... for every entry matching `^voice-pack\.old-...$`". This runs after `rename(prepared, final)` has committed, inside the synchronous swap. Nothing says that an exception from `readdirSync` (for example EMFILE, EACCES, or an injected failure) is caught. If it is not, it propagates out of `atomicSwapVoicePack`, and the installer's catch path reports a committed install as failed. That is the defect class G5 (callback) and H1 (staging removal) were vetoed for, introduced again by the N3 answer. The backup-removal step is pinned by the existing test `:179`; the listing has no such test.

**Required fix:** state in LD8 that the leftover listing is best-effort, and that any exception from it becomes one cleanup warning while the result is still returned. Add a TC: inject `readdirSync` to throw for the storage root after promotion; assert that the swap returns, `final` is the new pack, `cleanupWarnings` contains the listing-failure warning, and no error is thrown.

### J2 (specification-drift): two plan-text contradictions

1. LD5 says "All functions take `io: OwnedDirOps = fs`" (which includes `mkdtempSync`). LD7 says the swap passes its `VoiceSwapOps` (no `mkdtempSync`) to owned-dir calls typed `Omit<OwnedDirOps, 'mkdtempSync'>`, "the implementer picks the first". Both cannot hold: under TypeScript, the first reading fails to compile for the swap's calls. State per function: `createOwnedTempDir` takes `OwnedDirOps`; `createOwnedChildDir`, `identifyRealDir`, `holdsIdentity` and `removeOwnedDir` take `Omit<OwnedDirOps, 'mkdtempSync'>`. Delete the alternative.
2. The Phase 3 case accounting says 20 remain: 4 changed plus "the other 15", which totals 19. Name `:268` (`disposed warning channel ...`) as unchanged (it does not call the swap).

## Notes (non-blocking)

- N15: TC22 conditions (namespace-object `rmSync` call in production; staging path matched by temp root plus prefix; restore in `finally`), as above.
- N16: record the stale `plan-iter3.json` disposition in the implementation evidence, as above.
- N17: Option B disclosure, as above.

## Documentation Drift

Non-VETO advisory: glossary term 'transaction-acquired directory' is planned for Phase 4 and must land before the seal.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

Disclosure: this is the third consecutive VETO on this plan, with different finding signatures each time (G1-G5 categories, then H1-H3, then J1-J2). `cycle_count_escalator` reports no escalation. J1 repeats the post-commit isolation class of G5 and H1. The Governor should apply one rule to every step after the commit point, not one step per iteration.

## Disposition

VETO. Governor: amend the plan for J1 and J2 (fold in N15-N17) and re-run `/qor-audit`. No implementation may begin.

## Constraint compliance

No plan or source edits. No push and no GitHub write. No downloads. No keys. The scratch transpile probe ran in the session scratchpad and was removed. No environment, registry or system change. Other worktrees untouched (typescript read from the main checkout).
