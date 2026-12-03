# AUDIT REPORT: plan-v610-736-voice-pack-custody-reconciliation (iteration 2)

**Date**: 2026-12-03T17:23:43Z
**Phase**: GATE (native /qor-audit, Qor-logic 0.176.1), full re-audit of the whole plan, not only the delta
**Judge**: independent fresh-context Judge (the iteration-1 auditor; did not author either plan iteration)
**Mode**: solo (codex-plugin capability shortfall emitted); `audit_risk_score` -> `option_b_required: false`
**Session**: `2026-12-03T1654-ce3125` (gate `plan-iter2.json`, ts 2026-12-03T17:19:45Z)
**Target**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, sha256 `625a3b512b589a56d403e2caf61689ff627ed140d5a85bef46d855b3526debda` (verified)
**HEAD**: `2e2c67f1348a473b14eabd1bdfe378c6c012f84d` on `fix/732-persist-signed-voice-activation`, on top of `d8d11aff`. Remote PR head `d642913d`; `origin/main` `ad94b9dd` (`git ls-remote`, unchanged)
**Risk Grade**: L3

## Verdict: VETO

Iteration 2 closes G1-G5 from iteration 1, and its G1 fix is proven under execution (see below). Two new binding grounds (H1, H2) and one coverage ground (H3) remain. All three are plan-text defects introduced or exposed by the iteration-2 design. None needs a design change.

## Step 0 results

governance-health OK. Prior artifact found and valid. `plan_iteration_status_lint` exit 0. Unchanged-plan short circuit: `should_skip=False`. Escalator: none. Canaries exit 0. Lint ladder: `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint`, `runtime_contract_walk` and `prose_test_lint --enforce` all exit 0. `plan_grep_lint` 19 WARN, every one rechecked by hand (see "Citations").

## Iteration-1 grounds: disposition verified

- **G1 closed, proven.** New LD7 order: `identifyRealDir(final)`, then `assertRemovableVoicePack(final, io)`, then a recheck of `holdsIdentity(previous, final)`, storage root and prepared, with no other I/O before `rename(final, backup)`. I re-ran the model on real NTFS (`scratchpad/ld7order2.cjs`, scratch removed) with exactly the TC20 hook. On the first `readFileSync` of `<final>/voice-pack.manifest.json`, which is the last validation read, the hook moves `final` aside and creates a pack-shaped foreign directory (sentinel `builtAt`) that passes validation.
  - iteration-1 order: `{ hookFired: true, refused: false, foreignSurvives: false, sideOriginalSurvives: true }` -> red (foreign pack deleted).
  - iteration-2 order: `{ hookFired: true, refused: true, foreignSurvives: true, sideOriginalSurvives: true, oldEntry: false, preparedLeft: false }` -> green.
  - TC20 is therefore red under the iteration-1 order and green under the new one, as D4 claims. TC19's hook moved to the same last read (`readFileSync` of the manifest inside `assertRemovableVoicePack(packDir, io)`). Under LD9's identify, validate, recheck order it refuses, and under a reverted match check the foreign pack-shaped directory is deleted, so it is red-capable.
- **G2 closed.** The seam is declared: `assertRemovableVoicePack(folder, io: VoiceDirReadOps = fs)` with `VoiceDirReadOps = Pick<typeof fs, 'lstatSync' | 'readdirSync' | 'readFileSync'>`. The caller list is complete (`grep -rn assertRemovableVoicePack` over all `.ts/.cjs/.js` in `FailSafe/`: `install-handler.ts:15,166`, `transactional-swap.ts:12,125`, `uninstall-boundary.ts:85`; no script or test caller). `razor736.cjs` is tracked, and its content below line 1 is byte-identical to `razor703.cjs` (diff empty). The `createPrivateKey` line is 68.
- **G3 closed.** LD11 scope now includes `src/test/**`. The nested ternary at `voice-pack-install-test-helpers.ts:46` is replaced by `terminalSignedHandler`. E1-E3 are named with causes, and the bounds match my measurements: `bundle.cjs` main 93 on main, PR 111; validator main 131 -> 134 on the owner blob; `serveConsoleServerUI.ts` main 504, function 107, `buildController` 45. Every NEW test or fixture file is capped at 250 lines, with a split rule for the custody file.
- **G4 closed.** Entry #977 is legitimate. Its Content Hash `67d66c4a...` equals the LF-normalized SHA-256 of the committed brief (unchanged since `79f3699c`). Previous `3c34cc82...` is #976's chain. Its chain `933a57bf51ec07b6a924d577db2ad58f918c0d3c40a2034a12809cb1b7b51d37` recomputes as SHA256(content|prev). It is ASCII and carries the late-registration disclosure. #976 is byte-unchanged since `d8d11aff`. Ledger coordination lists all branch-local entries in the `MERGE.md` re-chain map.
- **G5 closed.** `reportCommitted(opts, evt)` wraps the post-commit progress event, its output line and each cleanup warning in try/catch. TC21 asserts `ok`, the new valid pack, staging removed, and no `error` event.
- **Iteration-1 notes:**
  - N1 the blobs are binding.
  - N2 `rmdirSync` cleanup is specified, but see H2 and H3.
  - N3 the boundary text and LD8 now say a leftover `.old-<token>` is never auto-deleted and is reported by a later install; no test, see H3.
  - N4 `wx` after `rmSync(force)`.
  - N5 disclosure under A1 (workflow lines 5-7 and 42-46 verified).
  - N6 reworded.
  - N7 plain function export.
  - N8 every `createPublicKey` exception maps to the canonical message, with no input or OpenSSL text.
  - N9 wording.

## Grounds

### H1 (specification-drift, coverage-gap): no rule for a staging-removal error after the commit, and the plan claims all 21 existing swap tests still pass, which cannot be true

LD6 moves staging removal out of the swap and into the installer ("The swap no longer removes staging ... Success and failure both end with `removeOwnedDir(staging)`; a `"foreign"` result is a warning on success"). `removeOwnedDir` calls `io.rmSync(path, { recursive: true, force: false })` on `"match"`. That call can throw after the commit, for example EBUSY or EPERM while Windows Defender is still scanning the freshly written model files in staging. The plan says only what happens on a `"foreign"` result. A thrown removal after the swap commits falls into the installer's catch path, so a committed install is reported as failed. That is the same truthful-reporting class as G5, and `reportCommitted` covers reports, not this cleanup.

Today the case is pinned by `transactional-swap.test.ts:194` ("staging cleanup failure is warning after successful promotion"), which injects a throwing `rmSync` on the staging path and asserts one swap-level warning. Once the swap no longer touches staging, that test cannot pass: no warning is produced. Yet the plan says "`transactional-swap.test.ts`: the existing 21 cases pass with the LD7 signature" (21 is the exact count). That is an internal contradiction, and the guard is dropped with no installer-level replacement.

**Required fix (Governor: amend plan text):** state in LD6 that any exception from `removeOwnedDir(staging)` after the commit becomes a cleanup warning reported through `reportCommitted`, and that the install still returns `ok`. Replace or move the `:194` case with a declared installer-level TC: inject `rmSync` on staging to throw after promotion, then assert `ok`, the new valid pack at `final`, a warning naming the staging path, and no `error` event. Correct the "existing 21 cases pass" claim to name which case moves or changes.

### H2 (infrastructure-mismatch): LD5 calls `io.rmdirSync` on an io type that has no `rmdirSync`

LD5: when capture fails right after creation, `createOwnedChildDir(dir, io)` "removes it with non-recursive `io.rmdirSync`". In LD7 `createOwnedChildDir` receives the swap's `io`, which is `VoiceSwapOps`. That exported interface (`transactional-swap.ts:15-24`) has `existsSync`, `lstatSync`, `readFileSync`, `readdirSync`, `mkdirSync`, `copyFileSync`, `renameSync` and `rmSync`, but no `rmdirSync`. The plan names neither the io type of the `owned-dir.ts` functions nor the change to `VoiceSwapOps`. The existing test ops spread `...fs` (`transactional-swap.test.ts:54,182,197`), so adding the member is compatible, but it is an undeclared change to a cross-module interface. The skill requires such changes to be declared.

**Required fix:** declare the `owned-dir.ts` io type (for example `Pick<typeof fs, 'lstatSync' | 'mkdirSync' | 'rmdirSync' | 'rmSync'>`) and the addition of `rmdirSync` to `VoiceSwapOps` in LD5/LD7 and Phase 3 Affected Files.

### H3 (coverage-gap): two behaviours promised in iteration 2 have no test

- N2: after a capture failure following creation, the just-created directory is removed, or the leftover is named in the error. TC17 asserts only the refusal.
- N3 (LD8): a later install that finds a leftover `voice-pack.old-<token>` reports its path as a warning and does not delete it. No TC covers this, and nothing would catch a regression to auto-deletion or silence.

**Required fix:** extend TC17 to assert that the created directory is gone after an injected `ino: 0n` capture failure. Add a TC in which a pre-existing `voice-pack.old-<token>` holding a sentinel survives a successful install and is named in `cleanupWarnings`.

## Confirmed (no regression)

- **Merge (LD1/D2):** unchanged and re-confirmed. One conflict from `d642913d` vs `origin/main` (`ad94b9dd`, unchanged). Blobs `e8ad26bb...`, `8fcda747...` and `6bd1efa5...` are binding. Validator lines 168/202/281 now match my measurement; `release.yml` keeps line 10 `!v*-voice` and four `runtime-release-block` calls (138, 186, 244, 311).
- **Pin rule (LD2-LD4):** unchanged except the N8 hardening. My 23-variant synthetic matrix from iteration 1 still applies: only canonical LF and CRLF are accepted.
- **Owner fencing:** A1 (with the N5 disclosure), A2 and A3 unchanged and correct. Signing job is skipped on PR events. One push, draft until the seal.
- **Test coverage:** TC1-TC6 map to the six owner probes. The extras are TC7-TC16 and TC18. TC17 covers identity refusal, TC19-TC21 the new cases. All four recovery states are covered. Directory cases run unelevated through junctions; file-symlink cases are skipped and disclosed.
- **Other passes:** Security, OWASP, Ghost UI, Dependency, Macro, Orphan and Feature Test Coverage are unchanged from iteration 1. FX491/FX492 at lines 619/620; NEW rows after FX1024.

## Citations (19 plan_grep_lint WARN)

The four "does not reproduce" lines reproduce by hand at `d642913d`: `gate:46`, `bundle.cjs:122`, `publisher-auth.ts:32`, `install-handler.ts:108`. New citations spot-checked:
- `install-handler.ts:15,166`, `transactional-swap.ts:12,125`, `uninstall-boundary.ts:85` and lines 16/23/45/53/66/76 match the `assertRemovableVoicePack` grep and its helpers.
- `crossSiteGuard.routes.test.ts:43` assigns `handler.uninstallVoicePack`.
- `voice-pack-install-test-helpers.ts:46` is the nested ternary.
- `voice-pack-candidate.yml` 5-7 is the `pull_request` paths trigger; 42-46 is `concurrency` (no `timeout-minutes`).

The remaining warnings are iteration-1 citations already verified. `install-handler.ts:30` is the portfolio's stale anchor, which the plan already notes as line 33.

## Notes (non-blocking)

- N10: the TC20 hook must match `path.join(final, 'voice-pack.manifest.json')` exactly and fire once. `verifyPrepared` reads the prepared manifest through the same `io` earlier, at a different path.
- N11: LD7 no longer mentions the staging/destination disjointness and absolute-path checks of today's `checkSwapPaths`. The adapted `rejects aliasing a destination inside staging` case needs them; state that they are kept.
- N12: E1-E3 file bounds use `wc -l`-style counts. `razor736.cjs` reports `split` lines, one more for a file ending in a newline (`bundle.cjs` 297 for 296). Name the convention for D2.
- N13: the FEATURE_INDEX evidence line still cites tree `fa4349a3`, an object present only in this clone. The line numbers are the same in `64be3960`.
- N14: when capture fails, `rmdirSync` on a junction swapped in after `mkdir` removes that link (not its target) on Windows. Non-recursive and link-only, but it is a removal of a path the transaction did not acquire; disclose it in the boundary text.

## Documentation Drift

Non-VETO advisory: the glossary term 'transaction-acquired directory' is not yet in `qor/references/glossary.md` (planned in Phase 4; must land before the seal).

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend the plan for H1-H3 (fold in N10-N14) and re-run `/qor-audit`. No implementation may begin.

## Constraint compliance

No plan or source edits. No push and no GitHub write. No downloads. No keys. Filesystem experiments only in the session scratchpad, removed afterwards. No environment, registry or system change. Other worktrees untouched (the vendored razor source was compared read-only against the main checkout).
