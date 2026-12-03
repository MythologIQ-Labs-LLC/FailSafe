# IMPLEMENTATION: #736 Voice Pack custody reconciliation (plan iteration 5)

**Plan**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md` (iteration 5, sha256 `fe83deec4e523f3cbe76d68fe05a2c140ba28c707d77f639bf22d7c76cdb0bb8`)
**Audit**: PASS L3, `.failsafe/governance/evidence/issue-736/AUDIT-PLAN-iter5.md` (ledger #1063 after the re-chain; notes N20-N22)
**Session**: `2026-12-03T1654-ce3125`
**Skill**: native `/qor-implement`, Qor-logic 0.176.1 (frozen package not modified)
**Branch**: `fix/732-persist-signed-voice-activation`; start HEAD `c51b0968` (PR head on origin `d642913d`)
**Status**: implemented locally; not pushed, sealed, merged or released.

## Commits

| Commit | Phase | Content |
|---|---|---|
| `036a6f23` | 1 (LD1) | merge of main `ad94b9dd`; the three owner-fixed blobs reproduced; branch-local ledger #976-#983 re-chained after #1055 as #1056-#1063 and Shadow Genome #337-#340 renumbered #383-#386 (`MERGE.md`) |
| `d228d491` | 2 (LD2-LD4) | public-only canonical publisher pin in the release gate, bundle, test mirror, signer and runtime loader |
| `edf06411` | 3-4 (LD5-LD12) | transaction custody (`owned-dir.ts`), swap and installer rework, LD14/LD15 isolation, Section 4 splits, Windows junction coverage, TC1-TC28 |
| this commit | 4 (LD13, D3) | citation rebinding, threat boundary and recovery states in `voice-pack.md`, glossary, FEATURE_INDEX, GOVERNANCE_INDEX, this record, ledger #1064 |

## Preflight

- Gate check: `.agent/staging/AUDIT_REPORT.md` is the iteration-5 PASS report.
- `verdict_reconcile`: the raw report gives "no **Target** line" because the Target line has a comma after the backticked path. A temporary copy with only that comma normalized gives 0 findings, including the digest check. The committed report was not edited.
- `intent_lock capture` ran for the session before the first write (`.qor/intent-lock/2026-12-03T1654-ce3125.json` with plan and audit snapshots).

## N16: stale `plan-iter3.json`

`.qor/gates/2026-12-03T1654-ce3125/plan-iter3.json` (ts 2026-12-03T17:27:55Z, plan_sha256 `aa9795b0...`) is a superseded first write of plan iteration 3 against an intermediate, uncommitted draft. It is kept because gate history is append-only, but it is not cited. The binding plan gate is `plan.json` = `plan-iter6.json` (iteration 5, plan_sha256 `fe83deec...`). Gates under `.qor/` are gitignored, so nothing tracked is affected.

## Red/green per TC

Red first: before the Phase 3 source existed, the new and changed test files did not compile against the old API (`tdd/phase3-red-compile.txt`, 56 TypeScript errors across `transactional-swap{,-custody,-substitution,-isolation}.test.ts`, the swap fixture and `voice-pack-install-custody.test.ts`). Green: `tdd/phase3-4-focused-green.txt`. Behavioural red: each mutation below is applied to compiled `out/` JavaScript in place and then restored; no source file was changed (`mutate736.cjs`, output `tdd/phase3-mutation-reds.txt`).

| TC | Red (compile) | Behavioural red under | Green |
|---|---|---|---|
| TC1, TC2 | yes | none (they stay green under M5; D4 does not require them to go red) | yes |
| TC3-TC9 | yes | M5 custody reverted | yes |
| TC10 | yes | none under M5 (D4 does not require it) | yes |
| TC11 | yes | M9 rollback state set before the move (d642913d unconditional rollback); green under M5, see Deviations | yes |
| TC12, TC13, TC15 | yes | none required by D4 | yes |
| TC14, TC17, TC18 | yes | none under M5 (D4 does not require it) | yes |
| TC16, TC19 | yes | M5 | yes |
| TC20 | yes | M4 LD7 in the iteration-1 order | yes |
| TC21 | yes | M6 `reportCommitted` replaced by a direct emit | yes |
| TC22 | yes | M7 I3 staging removal unwrapped | yes |
| TC23 | yes | M8 leftover listing removed (green under M5) | yes |
| TC24, TC25 | yes | M1 `afterCommit` replaced by a direct call | yes |
| TC26, TC27 | yes | M2 `duringFailure` replaced by a direct call | yes |
| TC28 | yes | M3 `describeError` returns `e.message` unconverted | yes |

Phase 2 (LD2-LD4): `tdd/phase2-voicePublisherReleaseGate-red.txt` (17 failing), `tdd/phase2-voicePackAuth-red.txt` (1 failing), `tdd/phase2-publisher-auth-red.txt` (TS2305, missing `parseCanonicalPinnedKey`); green in the matching `*-green.txt` files (gate 28 pass and 1 platform skip, signer 13/13, runtime suite 15 passing).

Audit notes:
- N20: TC26 asserts the full indeterminate phrase and the absence of the `previous voice pack restored at` and `previous voice pack retained at` phrases, not the bare words.
- N21: `asError` evaluates `instanceof` inside a `try` (`transactional-swap.ts:46-49`), and `describeError` keeps its own guard, so `duringFailure`, C2 and IF2 cannot throw from a hostile prototype trap.
- N22: the fixed `retained` phrase is kept, unchanged. `voice-pack.md` says that `retained` means "not restored, because the restore failed or was not attempted (destination present or its check failed)".

## Post-commit (LD14) and failure-path (LD15) statements

Swap commit point: `io.renameSync(tx.prepared, tx.final)` (`transactional-swap.ts:117`). Installer commit point: the `atomicSwapVoicePack` return inside `promoteStagedPack`. Every post-commit statement in `installVoicePack` sits outside its `try`.

| Step | Statement | Wrapper |
|---|---|---|
| S1 | `removeOwnedDir(moved, tx.io)` and the foreign warning (`finishCommitted`, swap) | `afterCommit` |
| S2 | `holdsIdentity(previous, tx.backup)` for `staleBackup` | `afterCommit` |
| S3 | `listLeftoverBackups` (`readdirSync`, regex, warnings) | `afterCommit` |
| I1 | success event `{ phase: 'install', status: 'success' }` | `reportCommitted` (try/catch around `emit`) |
| I2 | each swap `cleanupWarnings` entry | `reportVoiceCleanupWarning` (own try/catch; see Deviations) |
| I3 | `removeOwnedDir(staging)` in `removeStagingAfterCommit` | try/catch returning a warning |
| I4 | reporting the I3 warning | `reportVoiceCleanupWarning` (own try/catch; see Deviations) |
| W1 | `holdsIdentity(previous, tx.backup)` right after `rename(final, backup)` | none by design: a throw is the primary (`tx.postMove` stays undefined, so recovery is `indeterminate` and R1-R4 are skipped) |
| W2/W3 | prepared and storage-root rechecks, then `rename(prepared, final)` | none by design: the primary |
| R1 | rollback decision `holdsIdentity(previous, movedTo)` | `duringFailure` |
| R2 | `!entryExists(tx.final)` | `duringFailure` (a throw or present gives `retained`, no rollback) |
| R3 | `renameSync(movedTo, tx.final)` | `duringFailure` |
| R4 | classification `holdsIdentity(previous, movedTo)` | `duringFailure` |
| C1 | `removeOwnedDir(prepared)` when not promoted | `duringFailure`; `"foreign"` adds a secondary |
| C2 | primary or `new VoiceSwapError([asError(primary), ...secondaries], message, recovery)` | strings only, `asError` and `describeError` are guarded |
| IF1 | `describeError(err)` for the installer message | guarded |
| IF2 | `preserveVoiceInstallFailure(staging, err)`: `removeOwnedDir(staging)` | `duringFailure`; `"foreign"` adds a secondary; `AggregateError` only when a secondary exists |
| IF3 | failure progress `emit` | try/catch |
| IF4 | `currentPhaseFromError(originalMessage)` | string matching on a primitive string |
| LD5 | capture failure right after creation: `io.rmdirSync` | `AggregateError([captureError, rmdirError])` naming the leftover path |

## Section 4 Razor

Run with `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension <every changed .ts/.cjs under src/ and scripts/>`. The script counts one more line than `wc -l` (the final newline). Mocha `suite(...)` wrapper callbacks are reported but excluded, as LD11 says.

- Production in scope: `install-handler.ts` 230 (`wc -l`), `transactional-swap.ts` 230, `owned-dir.ts` 74, `prepared-pack.ts` 110, `voice-storage.ts` 59, `uninstall-boundary.ts` 99, `voice-pack-detector.ts` 220, `voice-publisher-release-gate.cjs` 119, `voice-pack-sign-candidate.cjs` 140. Every function is at most 40 lines, nesting is at most 3, and there are no nested ternaries.
- New test and fixture files: each is at most 250 lines; every `test(...)` body is at most 40 lines.
- E1 `bundle.cjs`: file 300 (`wc -l`; the script prints 301), `main` 96 and `bundlePattern` 46. Nesting 4 at the `bundlePattern` line is pre-existing on main (main: 296/93/46, nesting 4).
- E2 `validate-vsix.cjs`: 304 / `main` 134 (main 300/131).
- E3 `serveConsoleServerUI.ts`: 446 (`wc -l`; the script prints 447), `serveConsoleServerUI` 100 and `buildController` 45.

## Documentation (LD13, D3)

- FX1003 anchors rebound: in `docs/architecture/integrations/voice-pack.md` (22 stale citations), `docs/architecture/integrations/acp-devin.md:44` (`bundle.cjs:159`) and `INTEGRATION_PORTFOLIO.md` F07 (`install-handler.ts:32`). `node --test src/test/docs/integration-contracts.test.cjs`: 91/91 pass. The portfolio scan-count table was not changed, because the check did not require it.
- `voice-pack.md` now has a "Transaction custody and recovery states (#736)" section with the LD5 threat boundary and the five LD8 states, plus a canonical publisher pin sentence.
- Glossary: `transaction-acquired directory` (home `owned-dir.ts`) and `canonical publisher pin` (home `voice-publisher-release-gate.cjs`), both referenced by `voice-pack.md`. `doc_integrity.run_all_checks_from_plan(..., strict=True)` passes.
- `docs/FEATURE_INDEX.md`: FX491 and FX492 updated in place; FX1025 (transaction custody) and FX1026 (canonical publisher pin custody) added; header count 829 -> 831.
- `docs/GOVERNANCE_INDEX.md`: Last Reviewed line added for this implementation.

## Local gate

These checks were run on this host (Windows) against the final source, before the ledger append:

| Check | Result |
|---|---|
| `npm run compile` | rc 0 |
| `npm run lint` | 0 errors, 150 warnings (main `ad94b9dd`: 0 errors, 139 warnings). All 11 extra warnings are `no-var-requires` in test files and fixtures; 8 of them are in `voicePackConsoleFixture.ts`, whose code moved out of the PR's `serveConsoleServerUI.ts`. |
| `npm run test:node` | 1340 tests, 1321 pass, 6 fail, 13 skipped. Five of the failures are the same on main `ad94b9dd` (main: 1283 tests, 5 fail), and they are environmental: dist is absent, and the planted-Python check (bundleDeps chokidar 4, bundleDeps picomatch, "never changes committed browser voice assets", "bundled dependencies (C2 T5)", "LD20 planted-Python suite", "T13 (g)"). The sixth was FEATURE_INDEX header drift (`featureIndexClassifier.test.cjs`: 771 verified in the header, 773 in the table) caused by the two new rows. The header was corrected, and that file now passes 33/33. The full run is repeated after the ledger append. |
| focused mocha (plan CI command) | 125 passing, 1 pending (the file-symlink case needs the Windows symlink privilege, which LD5 discloses); TC1-TC28 all pass |
| `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 |
| `npm run test:runner-coverage` | PASS, 796 test files all claimed |
| `doc_integrity` strict (plan gate) | PASS |
| `plan_text_consistency_lint --check` | rc 0 |
| `secret_scanner --files` (all added and modified files, 91) | 0 findings |
| `publication_boundary_lint` (full finding list, not the 200-line print) | repo-wide 698 findings, the same as main's 698; 0 findings in the added files; each modified file has the same count as on main (scope `structural`) |
| Section 4 razor | above |

`build:package` is not in the plan's CI Commands list and was not run; there is no network, and dist is absent. Exact-head CI on PR #736 is still pending, because nothing was pushed. `verify-ledger --post-anchor --boundary 382`, `governance:ledger-fork`, the repeat of `test:node` and the repeat of the boundary lint depend on the ledger append. They are reported in the commit message and in the implementation hand-off.

## Deviations

1. **Merge conflict set.** From the actual merge HEAD `c51b0968`, the merge had four governance conflicts beyond the plan's single source conflict (`validate-vsix.cjs`): `META_LEDGER`, `SHADOW_GENOME`, `GOVERNANCE_INDEX` and `.agent/staging/AUDIT_REPORT.md`. They come from the branch-local plan and audit commits after `d642913d`, and they were resolved under the plan's Ledger coordination rule (`MERGE.md`). The source conflict set and all three binding blobs match the plan.
2. **Ledger number.** The IMPLEMENTATION entry is #1064, chained to #1063 (`d05b4cb6...`), because the plan's re-chain moved the branch tail after main's #1055. It is not the pre-merge #984 chained to `551e4404...`.
3. **TC11 under M5.** D4 lists TC11 among the tests that fail when custody is reverted. Under the M5 identity revert, TC11 stays green: the uninstall happens inside `rename(final, backup)`, so that rename throws and nothing is moved, and no identity check decides the outcome. TC11 does go red under M9, which restores the `d642913d` unconditional-rollback order, so its property is still falsifiable. M9 was added at implementation close.
4. **I2/I4 wrapper name.** LD14 names `reportCommitted` for I2 and I4. The code uses `reportVoiceCleanupWarning`, which has its own try/catch around the output-channel write. Warnings go to the output channel, not to `emit`, so the isolation is the same.
5. **verdict_reconcile** needed the comma normalization described above.
6. **`npm ci --offline`** was run from the local cache with no network, so install scripts did not run; the main-baseline worktree is set up the same way.
7. **A1.** Nothing under `.github/workflows/**` was created or edited by this implementation. The `release.yml` blob is main's merge result, as LD1 fixes it.
