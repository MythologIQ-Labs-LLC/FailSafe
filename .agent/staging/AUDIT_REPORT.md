# AUDIT REPORT: plan-v610-736-voice-pack-custody-reconciliation (iteration 5)

**Date**: 2026-12-03T18:05:00Z
**Phase**: GATE (native /qor-audit, Qor-logic 0.176.1), full re-audit of the whole plan
**Judge**: independent, non-author Judge. It audited iteration 4 (Entry #981) and wrote no plan iteration. Option B (`audit_risk_score`: mandatory, high-citation-surface) is satisfied by non-authorship. Reviewer continuity from iteration 4 is disclosed; the fresh-context property applied to iteration 4 only.
**Session**: `2026-12-03T1654-ce3125`. Bound to gate `plan-iter6.json` (= `plan.json`, byte-identical; ts 2026-12-03T17:54:03Z, iteration 5, plan_sha256 `fe83deec...`, supersedes `4c62c239...`)
**Target**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, sha256 (LF) `fe83deec4e523f3cbe76d68fe05a2c140ba28c707d77f639bf22d7c76cdb0bb8` (recomputed). Iteration 4 is preserved byte-identical as `evidence/issue-736/plan-iter4.md` (`4c62c239...`, recomputed).
**HEAD**: `20ad9406` (parent `93253cce`). PR head `d642913d`; `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (checked).
**Risk Grade**: L3

## Verdict: PASS

K1 is closed by LD15, which is one failure-path rule with every step enumerated. I checked it against the real failure path at `d642913d` and against every existing caller and test that depends on error identity or `instanceof`. TC26-TC28 can go red as claimed. Every catch-path and post-commit statement now sits under exactly one rule. There is no regression: LD1-LD4, LD6, LD9-LD13, E1-E3, A1-A3, TC20-TC22 and S1/I3 are byte-identical to iteration 4. Three non-blocking notes (N20-N22) are recorded for implementation and substantiation.

## Step 0 results

- governance-health: all OK.
- `check_prior_artifact(audit)`: valid (`plan-iter6.json`).
- `cycle_count_escalator`: none.
- `plan_iteration_status_lint`, `plan_test`, `plan_enumeration`, `delivery_branch`, `plan_text_consistency`, `runtime_contract_walk` (0) and `prose_test_lint --enforce`: all exit 0.
- `plan_grep_lint`: the same 20 WARNs as iteration 4, each re-verified by hand there.
- The new LD15 citations hold at `d642913d`:
  - `transactional-swap.ts` 151-161 (`promotePrepared` catch, unconditional `rename(backup, final)`, AggregateError)
  - 207-212 (outer catch)
  - 208 (`entryExists(prepared, io)` outside the 209-210 guard; `entryExists` rethrows non-ENOENT, lines 110-116)
  - 221
  - `install-handler.ts` 143-149, including 144 `String(err)` and 148 (the emit guard)
- The author's real-code finding is correct. At `d642913d`, a non-ENOENT lstat on the prepared path already replaces the primary error, and `String(err)` on line 144 throws for a throwing `toString` before the failure is preserved.
- `signature_widening_lint`, `data_round_trip_lint` and `feature_tdd_lint` are absent from this 0.176.1 install (as at iteration 4); recorded as not run.

## K1: verified closed

- **The rule.** The primary is never replaced. Secondaries are attached only as `AggregateError`/`VoiceSwapError` with `errors[0]` = the primary instance. The bare primary is thrown only when nothing is attached and recovery is `untouched` or `restored`. Rollback never runs after a throwing backup check. Each case was walked:
  - W1: a throw is the primary, recovery `indeterminate`, R1-R4 skipped. A mismatch gives `unverified`.
  - R1: a throw gives `indeterminate` and no rollback.
  - R2: a throw or a present `final` gives `retained`.
  - R3: success gives `restored`, a throw continues to R4.
  - R4: `retained`, `unverified` or `indeterminate`.
  - C1: guarded `removeOwnedDir(prepared)`; this replaces the line-208 defect.
  - C2: string-only composition.
  - IF1-IF4 and the pre-`try` case.
  - `duringFailure` catches into an array and returns `undefined`.
- **AggregateError availability and typing.** The repo tsconfig is `target`/`lib` `ES2022`, which includes `es2021.promise` (`AggregateError`). The class is already compiled and used in production at `transactional-swap.ts:156,223` and `roadmap/services/audioVaultIo.ts:27`. The host runs Node v24.19.0. `engines.vscode ^1.101.0` implies an Electron Node runtime that has `AggregateError` (Node 15 and later). `class VoiceSwapError extends AggregateError` with an ES2022 class target is a native subclass, so `instanceof AggregateError` holds.
- **Rethrowing an aggregate does not break callers or tests:**
  - `VoicePackRoute.ts:75-78` (`e instanceof Error ? e.message : String(e)`) and the `failsafe.installVoicePack` command (`bootstrapServers.ts:413-416`, same shape) only display the message. No source outside `src/voice-pack` references `VoiceSwapError`, `recovery` or `.errors`. The plan's consumer claim holds.
  - Existing swap tests that expect the bare primary (`:81`, `:92`, `:102` restored, `:111`, `:129`, `:138`, `:146`, `:155`, `:166`, `:174`, `:210`, `:220`, `:238`) are all pre-move or `restored` cases with nothing attached, so the primary is rethrown unchanged.
  - `:115` (double rename failure) needs `instanceof AggregateError`, `errors.length === 2` and `.old-e` in the message. Under LD15: primary is W3, R3 throws (secondary), R4 matches, recovery is `retained`, C1 removes prepared with nothing added. That gives exactly two errors, and the `retained` phrase carries the backup path.
  - `:248` and `:260`: IF2 keeps `errors[0] === original` and `errors[1] === cleanupError`, because `duringFailure` pushes the `Error` instance itself. The message is prefixed and still matches `/rollback failed; prior pack/`. The bare primary is returned on clean cleanup. The io change for `:248` was already planned in Phase 3.
  - Installer tests that match `err.message` with an anchored prefix (`voice-pack-install-redirects.test.ts:128-232`, for example `/^download failed: /`) keep passing. Staging cleanup succeeds in those tests, so IF2 returns the primary itself. `currentPhaseFromError` classifies a composite `Voice pack installation failed: ...` message as `install`, the same phase the old swap AggregateError produced.
- **TC26-TC28 go red as claimed:**
  - TC26: the lstat hook activates only after `rename(prepared, final)` fails, so W1 and W2 are unaffected. Without isolation, R1's EACCES escapes as the thrown error; with isolation but a rollback-on-undefined bug, the rollback spy is non-zero. With LD15 it is consistent: two errors, `indeterminate` with `movedTo` = backup, C1 removes prepared (its path is unhooked), and `final` is absent.
  - TC27: without isolation the EACCES replaces the copy error. With LD15, `errors[0]` is the copy error, the EACCES is second, recovery is `untouched`, and prepared survives.
  - TC28: I executed the plan's `describeError` on this host. Every case returns `typeof 'string'` (`p`, `Symbol(s)`, `unknown error`, `unknown error`, `str`). The unconverted iteration-4 form returns the Symbol, and `'L: ' + it` throws `TypeError`, so the red case is real.
- **No statement left outside both rules.**
  - Swap catch path: W1, R1-R4, C1, C2, then a single final `throw`.
  - Installer catch: IF1 (`describeError`), IF2, IF3 (guarded), then `throw`.
  - Post-commit: S1-S3, I1-I4, `promoted = true` and the pure result construction (N19 fixed).
  - Pre-commit steps throw the primary by definition.
  - The LD5 capture-failure cleanup uses the same attachment shape, and TC17 still expects the leftover path in the message.
- **The five states are consistent across the plan.** They are defined in LD8 with fixed phrases, used by D1, named in the NEW inventory descriptor ("untouched, restored, retained, unverified or indeterminate ... never replaces the primary error"), and documented in `voice-pack.md` per LD15 under LD13 (LD13's "LD8 recovery states" now covers five). The boundaries' ReFS/FAT case is a W1 mismatch, so `unverified` is still correct. TC6 (`unverified`), TC8 (`untouched` with an attachment), TC9 and TC11 (bare primary), TC10 (`retained`) and TC18 (bare `restored`) all agree with LD15's test-text convention.

## Notes (non-blocking; checked at substantiation)

- **N20.** TC26 says "The message contains the indeterminate phrase and neither `restored` nor `retained`." The fixed `indeterminate` phrase (and the `unverified` one) ends "nothing was restored or deleted", so a literal `includes('restored')` would make TC26 unpassable. The sentence parallels "the indeterminate phrase", so the coherent reading is phrase checks. The implementation must assert the absence of the `restored` phrase (`previous voice pack restored at`) and the `retained` phrase (`previous voice pack retained at`), not the bare words.
- **N21.** `duringFailure`'s catch evaluates `e instanceof Error` outside `describeError`'s guard (C2 and IF2 normalization do the same). A Proxy whose `getPrototypeOf` trap throws would make that throw. This is not reachable with `io = fs` or the owned-dir errors. The stated "cannot throw" property binds the implementation (for example, evaluate the check inside a `try`).
- **N22.** When R2 skips the restore (`final` is present, or its check throws), recovery is `retained` with the phrase "...; restore failed". No restore was attempted in those cases. The pack location the phrase reports is truthful. The `voice-pack.md` text should say "not restored (restore failed or was not attempted)", or the phrase should be adjusted, without changing the state.

## Documentation Drift

Advisory, unchanged since iteration 4: this commit does not touch the glossary (`git diff --stat 93253cce HEAD`). doc_integrity still fails until Phase 4 adds `transaction-acquired directory` and `canonical publisher pin`. It is a substantiate Step 4.7 gate and must pass before the seal.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

This PASS follows four VETOs (G, H, J and K signatures). Iterations 4 and 5 replaced per-step fixes with two rules (LD14 post-commit, LD15 failure path), each with an enumerated sweep. The implementation record must list every statement after each commit point and in each catch path with its wrapper, as Phase 4 already requires.

## Disposition

PASS. Implementation may begin at Phase 1 (LD1 merge, the three-blob check before any other edit). N20-N22 and the Phase 4 glossary terms are checked at substantiation. Owner admission items A1-A3 remain merge-time decisions and are not granted by this verdict.

## Constraint compliance

- No plan or source edits.
- No push and no GitHub write. No downloads and no keys.
- The `describeError` probe ran inline in Node with no files written.
- Other worktrees were not modified.
