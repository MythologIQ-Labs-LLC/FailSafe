# IMPLEMENT report: plan-528-b224-stale-lock-recovery iteration 4 (#528 B224)

**Session**: `2026-12-22T0233-5953d6`. **Plan**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` iteration 4, sha256 c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d (unchanged by this pass). **Audit**: PASS L2 at ledger #1160 (chain 28dad05acbafdce8e83fd61a2df0423931321e91f8916e975dc86c52a473d704), report `AUDIT-PLAN-iter4.md` (byte-identical to `.agent/staging/AUDIT_REPORT.md`, sha256 baa047a4...). **Branch**: `fix/528-b224-stale-lock-recovery` (isolated worktree, base protected main d06c666b, audited head ac588290). Not pushed, sealed or merged. origin/main 12666aee (ledger #1153-#1160 there) is not merged in this pass; a separate re-chain step follows (#748/#754/#756 precedent). The plan does not require that merge before implementation.

Specialist: Claude (AI). No human reviewed this pass. Host: Windows 11 Pro 10.0.26300 x64, NTFS, Node v24.19.0, npm 11.17.0. Nothing in this record is claimed for Linux.

## Gate and lock

| Step | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `gate_chain.check_prior_artifact("implement")` | found, valid (`audit-iter4.json`) |
| `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0233-5953d6/audit.json` | 0 findings, rc 0 |
| `intent_lock capture --session 2026-12-22T0233-5953d6 --plan <plan> --audit .agent/staging/AUDIT_REPORT.md` | `LOCKED`, before any change: plan_hash c3d0c688..., audit_hash baa047a4..., head_commit ac588290, captured 2026-12-22T19:04:44Z. `current_phase_plan_path()` raises "Not on a phase branch" for a `fix/` branch, so the plan path was passed explicitly |
| `workspace_fragility_check` | fragility high, `branch_only` (pre-existing ledger verifier findings, branch count, diff volume); this pass stayed inside the plan's file list |

## Commits

| Commit | Content |
|---|---|
| 6e5cdae9 | Phase 1 red, test files only: `staleRecoveryGates.ts` (new), `riskStoreChild.ts` (`gated-mutate` mode), `RiskStore.staleRecovery.test.ts` (new), and `impl/phase1-red-baseline.txt`. No product source change (`git diff --stat d06c666b` on `src/shared`, `src/governance`, `src/integrations` empty, recorded in the file) |
| 002957a3 | Phase 2: `lockOwnership.ts`, `staleLockReap.ts` (new), `crossProcessLock.ts`; `lockOwnership.test.ts`, `lockRelease.test.ts`, `staleLockReap.test.ts` (new); `RiskStore.test.ts` in-place line edits |
| records commit | this record, evidence under `impl/` and `qual/`, `qual/harness-qual.cjs`, CHANGELOG x2, FEATURE_INDEX, implement gate, ledger #1161, GOVERNANCE_INDEX, SYSTEM_STATE |

Blobs at 002957a3: `crossProcessLock.ts` e46df9e5 (200 lines), `lockOwnership.ts` 84a3b4de (164), `staleLockReap.ts` 23973d5b (93), `staleRecoveryGates.ts` 6ec6fb4c (164), `riskStoreChild.ts` 67d0af3c (179), `RiskStore.staleRecovery.test.ts` 2063f116 (98), `RiskStore.test.ts` 9e86d443 (608, 14 lines changed in place, none added), `lockOwnership.test.ts` 5dcd2c4d (133), `lockRelease.test.ts` 82680a70 (186), `staleLockReap.test.ts` fe422a04 (186). `git diff --stat d06c666b 002957a3 -- FailSafe .github`: 10 files, +1099/-85, nothing under `.github`.

## Phase 1: red on the unmodified baseline (D4)

`impl/phase1-red-baseline.txt` (6e5cdae9; product source identical to d06c666b). `npx mocha --ui tdd --exit --timeout 90000 out/test/shared/risk-store/RiskStore.staleRecovery.test.js`: **0 passing, 3 failing**, exit 3. Each cell failed in round 0 at the assertion the plan predicts:

| Cell | Failing assertion | Child results |
|---|---|---|
| `empty-fresh` | assertion 1: "acknowledged A is on disk" | both ok, on disk `["B"]`; B `freshRemoved`, A `readyWaited`, no gate timeout |
| `empty-held` | assertion 1: "acknowledged B is on disk" | both ok, on disk `["A"]`; B `freshRemoved` (baseline holds without a marker, so B's flagged rmdir removed A's held directory) |
| `marked` | assertion 2: "at least one child acknowledged" | both LOCK_BLOCKED; B `removalRefused`, B's G1 timed out waiting for `A-at-rename` (A never reaches its rename at baseline), as P9 recorded |

The gates follow the plan text and the P9 probe child (`iter3-probes/child-gated3.cjs`) call for call. G1 timeout is 1000 ms. `riskStoreChild.ts` dispatches the new mode at module level (`if (mode === "gated-mutate") gatedMutate(); else main();`) so the pre-existing 81-line `main()` is not lengthened.

## Phase 2: the fix

Implemented as LD4-LD7, LD9, LD10 and LD12 state. Points where the plan leaves a detail open, and the choice made:

- LD7 step 1 sleeps `RELEASE_RETRY_MS` only between rename attempts, not between the last attempt and the fallback (the iteration 3 sequence the Judge walked). `retryTransient` (the discard, the tombstone unlink and the tombstone `rmdir`) also sleeps `RELEASE_RETRY_MS` between its attempts, as the baseline release did.
- LD7: a rename ENOENT and any non-transient rename code end the release with a warning. Every LD7 refusal logs a warning and never throws.
- LD5 step 4/5 re-check: when `isRealDir` is false, a second `lstat` decides `ENOTDIR` (path exists) or `ELOCKED` (any error), as the P10 model does.
- `errorCode`, `sleepSync` and `TRANSIENT` moved to `lockOwnership.ts` (LD9) and are imported by `crossProcessLock.ts` and `staleLockReap.ts`. `CONTENTION` and `LOCK_MARGIN_MS` stay in `crossProcessLock.ts`. `LockIdentity`, `readIdentity`, `sameIdentity` and `removeOwnLockDir` are deleted; `RELEASE_ATTEMPTS`/`RELEASE_RETRY_MS` moved. `acquireFileLock`'s signature and `FileLock` are unchanged.

Unit rows (all new, in three files): U1-U3, U7, U8, U12 (`lockOwnership.test.ts`); U9 (owned, foreign, budget), U10, U11, U13 (i)-(vi) (`lockRelease.test.ts`); U4-U6, U14 (i) (ii), U15, U16 (a)-(c) (`staleLockReap.test.ts`). Rows that the plan states through `acquireFileLock` use `acquireRiskLock`, which is `acquireFileLock` with the risk store's typed errors (LOCK_BLOCKED, LOCK_TIMEOUT, LOCK_LOST). U13 (iii) and (iv) make the directory or the marker "older than 2000 ms" by dating it back 60 s with `utimes` instead of sleeping. U15 also drives EIO through `acquireRiskLock` for each of the four patched functions (LOCK_BLOCKED, message contains `(EIO)`). Every swap inside a patch uses functions captured before any patch and no `fs.rmSync` (test-construction rule).

`RiskStore.test.ts`: exactly the in-place edits the plan lists (lines 250, 258, 271 to `fs.rmSync(lockDir(), { recursive: true, force: true })`; T21 (e) seam lines 444, 446, 448, 459, 462, 463, 466, 471, 480, 483, 484 to `renameSync` with captured real functions; line 466 removes the held directory's entries by name with the captured `unlinkSync`, then the captured `rmdirSync`). 14 lines changed, none added, no assertion changed. Line 398 unchanged.

## Green (D4)

- Plan CI mocha command, four new files (`impl/green-new-tests.txt`): **30 passing, 0 failing**, exit 0. Phase 1 cells `empty-fresh`, `empty-held`, `marked` pass all 5 rounds each with assertion 4 holding (it is asserted every round). U1-U16 (27 rows) pass, including U3 (i)'s exact outside-mtime assertion (bigint `mtimeNs`), U13 (vi), U14 (ii) and U16 (c).
- Regression set outside the extension host (`impl/green-regression.txt`: `RiskStore.test.js`, `RiskStore.multiprocess.test.js`, `lockQueue.test.js`, `SecurityReplayGuard.multiprocess.test.js`, `openhands-import.test.js`, `RiskManager.test.js`): **131 passing, 1 pending, 1 failing**, exit 1. The failure is `RiskStore T19 (b) planted symlinks (dangling and live) are never followed` (`absent.txt` exists after the mutate). **It fails identically without this change**: `impl/t19b-baseline.txt` runs `RiskStore.test.js` from a detached worktree at 6e5cdae9 (product source equal to d06c666b): 34 passing, 1 failing, the same row. It concerns the corrupt-copy path, not the lock, and is reported as a pre-existing failure of that row under plain Node on this host (the file symlinks are created without EPERM here, so the row is not skipped). All lock rows pass: T18 (iii)/(iv), T21 (a)-(e)(iii), B243 (a)-(c), multiprocess T1, T1b, T2, T11, T18 (i)/(ii), lockQueue R1-R9/A4, the nonce-store and OpenHands B231 rows and RiskManager T22.

## Mutation kills on the real code (D4)

`impl/mutants528.py` applies each mutant to the committed 002957a3 source (each edit string must occur exactly once), runs `npx tsc -p ./` (rc 0 for every mutant), runs each named test alone with `mocha --exit --grep`, then restores with `git checkout --` and checks `git diff --quiet -- src` (clean after every mutant; final `tsc` rc 0). Raw result: `impl/mutation-real-code.json`. **All 17 mutants killed at every named test (24 of 24 rows); no mutant is left in the tree.**

| Mutant | Layer removed | Named test | Result (failing assertion) |
|---|---|---|---|
| M1 | `refuseRemoval` and the sole-entry check together | Phase 1 `empty-fresh` | killed: assertion 1 "acknowledged B is on disk" (round 0) |
| M1 | | Phase 1 `marked` | killed: assertion 2 "at least one child acknowledged" (both LOCK_BLOCKED) |
| M2 | LD4 step 4 sole-entry check | U2 | killed: "claim must be null" (claim returned) |
| M2 | | Phase 1 `empty-fresh` | killed: assertion 1 "acknowledged B is on disk" |
| M3 | LD5 step 3 marker age | U5 | killed: "fresh marker: nothing removed" |
| M4 | LD6 marker check in `isOwned` | U8 | killed: "not owned after the marker is unlinked" (true !== false) |
| M4 | | T21 (e)(ii) | killed: `calls` 2 !== 1 |
| M5 | `clearLibraryState` after `lockSync` (LD12) | U10 | killed: "no getLocks() entry after the failed claim" (entry for `risks.json` remains) |
| M6 | LD7 guard only in slot 1 | T21 (e)(ii) | killed: `calls` 2 !== 1 |
| M6 | | T21 (e)(iii) | killed: `calls` 3 !== 1 |
| M7 | LD10 origin read after the claim | U12 | killed: "Missing expected exception" (`assertHeld` did not throw LOCK_LOST) |
| M8 | LD5 step 1 `statSync` (re-checks stay) | U14 (i) | killed: "nothing behind the link is listed" (1 !== 0) |
| M8 | | U14 (ii) | killed: `ELOCKED` !== `ENOTDIR` |
| M9 | LD7 fallback `rmdir` retried | U13 (iii) | killed: "rmdirSync of the lock path called exactly once (got 3)" |
| M10 | LD5 error mapping | U15 | killed: `lstatSync ENOENT`: `THROWN ENOENT` !== `ELOCKED` |
| M11 | LD5 step 4 re-check | U16 (b) | killed: "the outside file is intact" |
| M12 | LD7 failed guard leads into the fallback | T21 (e)(iii) | killed: `assert.ok(fs.existsSync(lockDir()))` (directory removed) |
| M12 | | U9 budget | killed: "the directory stays" |
| M12 | | T21 (e)(ii) | killed: ENOENT on `lstat` of the lock path (replacement removed) |
| M13 | LD7 fallback slot unguarded | U13 (vi) | killed: "the directory and the marker stay" |
| M14 | LD4 step 2 real-directory check | U3 (i) link | killed: "nothing was written through the link" (outside `mtimeNs` changed by about 60 s) |
| M15 | LD4 step 5 re-check | U3 (ii) | killed: "the claim returns null" (claim returned) |
| M16 | LD6 real-directory part of `isOwned` | U8 link case | killed: "not owned through a link to a directory holding the marker" (true !== false) |
| M17 | LD5 step 5 re-check before `rmdir` | U16 (c) (Windows) | killed: `ELOCKED` !== `ENOTDIR` |

The plan's P10 model was re-run as its CI command lists (`node iter4-probes/model.cjs`): exit 0 (`impl/model-p10-rerun.json`).

## Phase 3: free-running qualification

`qual/harness-qual.cjs` (new evidence script, specified in Phase 3) runs the committed `repro/child.cjs`, same usage and rounds as `repro/harness.cjs`, and lists the risks folder before deleting each workspace. Commands from the repository root, against the fixed `FailSafe/extension/out` (002957a3):

| Run | Rounds | Attempts | Acknowledged | Refused | Acknowledged but missing | Lock path left | Tombstones (foreign) |
|---|---|---|---|---|---|---|---|
| idle 1 | 300 | 600 | 600 | 0 | 0 | 0 | 0 (0) |
| idle 2 | 300 | 600 | 600 | 0 | 0 | 0 | 0 (0) |
| idle 3 | 300 | 600 | 600 | 0 | 0 | 0 | 0 (0) |
| idle 4 | 300 | 600 | 600 | 0 | 0 | 0 | 0 (0) |
| `busy.cjs 24` | 300 | 600 | 600 | 0 | 0 | 0 | 0 (0) |

Totals: 1500 rounds, 3000 attempts, 3000 acknowledged, **0 acknowledged-but-missing**, no refusal code, no leftover entry of any kind, `tombstonesForeign` 0; no round had a tombstone, so there is no own/stranded breakdown to give. Output: `qual/qual-stdout.txt`, `qual/idle-run1..4.json`, `qual/busy24-run.json`. This is supporting evidence only (the pre-fix loss rate was about 1 in 300 under load); the Phase 1 test is the proof. After the runs no harness, child or busy-loop `node` process remained (checked by command line).

## CI commands (plan)

| Command | Result |
|---|---|
| `npm ci` | exit 0 (npm 11 `allow-scripts` notice: install scripts of better-sqlite3, esbuild, keytar not run) |
| `npm run compile` | exit 0 |
| `npm run lint` | 0 errors, 148 warnings tree-wide; `eslint` over `src/shared/fileLock`, `src/test/shared/fileLock`, `src/test/shared/risk-store` reports nothing |
| plan mocha command (four new files) | 30 passing, 0 failing (above) |
| `npm run test:node` | run 1 (after `npm run compile`, `dist/` moved aside; `npm ci` not repeated): 1610 tests, 1594 pass, **4 fail**, 12 skipped, exit 1; three failures are `bundleDeps.test.cjs` ("no bundle at dist/extension/main.js: run npm run bundle first", "missing distribution copy of Whisper"), the known bundleDeps-before-bundle condition, and one is the known host-load flake trustedExecutable T7 (`TrustedExecutableUnavailable` after 5.4 s; the suite re-run alone: 9 pass, 0 fail). After `npm run build:package` (exit 0), run 2: **1610 tests, 1598 pass, 0 fail, 12 skipped**, exit 0 (`impl/test-node.txt`) |
| `npm test` (extension host) | **not run: blocked**. One attempt, inside `prepush-validate.ps1`: the downloaded VS Code 1.122.1 test instance stopped with "checkInnoSetupMutex: vscode-updating still held ... Code is currently being updated" for both launches (main and architecture configuration). The updater and its lock were not touched (`impl/prepush-validate.txt`) |
| harness-qual x4 and `busy.cjs 24` | above |
| `node iter4-probes/model.cjs` | exit 0 |
| `prepush-validate.ps1` (no skip flags) | **exit 1** at "Extension tests (npm run test:all)": branch policy OK, compile OK, release metadata PASS, lint 0 errors, test-runner-coverage PASS (807 files, all claimed), citation-parity OK, build:package OK, then `npm test` blocked as above. Remaining gate steps run directly afterwards: see "Gate remainder" below |

Gate remainder (run directly after the gate stopped, with the gate's own commands; `impl/gate-remainder.txt`): `npm run test:ui` **264 passed, 4 skipped**, exit 0; the E2E coverage gate is skipped for change_class hotfix; `node scripts/package-target.cjs --host --out prepush-host.vsix` exit 0 and `node scripts/validate-vsix.cjs prepush-host.vsix` **PASS** (native SQLite binary matches win32-x64; packaged hygiene clean). `npm run test:node` is covered above. The gate as a whole is a **failure** (exit 1) because its `npm test` step could not run.

Known host timing flakes named by the caller (trustedExecutable T7, g4TokenTime, g4KeyTransition, safeGitTimeout T9): none failed in the test:node run 2 above; T7 failed once in run 1 under host load and passed alone. bundleDeps failed only before the bundle existed, as disclosed. The regression set was run twice: the first run also failed lockQueue R1 as inconclusive under host load ("the hot writer stored fewer than 20 updates within 4000 ms"); the recorded second run has only T19 (b).

## Razor (Section 4)

`impl/razor528.cjs` (TypeScript AST, inclusive function lengths, nesting counted per function; after `razor703.cjs`), output `impl/razor.txt`:

| File | Lines | Longest function | Max nesting | Nested ternaries |
|---|---|---|---|---|
| `crossProcessLock.ts` | 232 -> 200 | 37 -> 37 (`waitForLock`) | 4 -> 4 (pre-existing `waitForLock` try/for/if/if, unchanged shape) | 0 |
| `lockOwnership.ts` (new) | 164 | 17 (`claimOwnership`) | 3 | 0 |
| `staleLockReap.ts` (new) | 93 | 13 (`removeStale`) | 2 | 0 |
| `staleRecoveryGates.ts` (new) | 164 | 19 (`install`) | 2 | 0 |
| `riskStoreChild.ts` | 157 -> 179 | 81 -> 81 (`main`, pre-existing, unchanged); new `gatedMutate` 14 | 3 -> 3 | 0 |
| `RiskStore.staleRecovery.test.ts` (new) | 98 | 18 (`runChild`) | 2 | 0 |
| `RiskStore.test.ts` | 608 -> 608 (pre-existing over 250) | in-place edits only; no test body over 40 | 2 | 0 |
| `lockOwnership.test.ts` (new) | 133 | test bodies at most 40 | 1 | 0 |
| `lockRelease.test.ts` (new) | 186 | test bodies at most 40 | 1 | 0 |
| `staleLockReap.test.ts` (new) | 186 | test bodies at most 40 | 3 | 0 |

No new or increased violation against the baseline. Every new file is under 250 lines; every new or changed function and test body is at most 40 lines with nesting at most 3. The pre-existing findings are unchanged: `crossProcessLock.ts` `waitForLock` nesting 4, `riskStoreChild.ts` `main()` 81 lines, `RiskStore.test.ts` 608 lines. Mocha `suite()` registration callbacks exceed 40 lines in the three new U-test files (114, 165, 159), as in `RiskStore.test.ts` (557); they are containers of test registrations, measured and exempt under the repository precedent (Entry #940 note; plan-703 iteration 2 onward).

## Audit observations (#1160), handled in this record only

- "Guard layers" table: no table has that title; the plan's mutation table ("Guard layer removed" column) is the layer-to-mutant-to-test map, and the kill table above follows it.
- U9 foreign case: after the claim's marker is replaced, only the foreign marker exists; `lockRelease.test.ts` asserts the directory and the foreign marker stay (not "both markers").
- POSIX statements in U11, U16 (c) and the U11 resolution-map row are inference, not observation; nothing here is claimed for Linux.
- Stall residual: the `LOCK_MARGIN_MS` class also covers a stall between a release slot's passing guard and its rename (LD10 "the same budget guards every release slot"), as well as between the last `assertHeld` and the store's rename.

## Records

- FEATURE_INDEX: FX972 test column gains `RiskStore.staleRecovery.test.ts`; FX983 source list gains `lockOwnership.ts`, `staleLockReap.ts`, its test column gains the three U-test files, and its note "stale-takeover double holder disclosed (#528 follow-up)" is replaced with the closure scoped per LD11 plus the Q1 Linux status. FX985 n/a-justified (unchanged).
- CHANGELOG.md and FailSafe/extension/CHANGELOG.md: `[Unreleased]` `### Fixed` line with the all-fixed-builds scope (LD11) and the bounded release refusal (LD7). `[6.0.8]` Known limitations left as shipped.
- BACKLOG B224: not changed here; the plan checks it off at seal.
- Implement gate `.qor/gates/2026-12-22T0233-5953d6/implement.json` (qor-logic 0.176.1, human_oversight absent). Ledger #1161 (IMPLEMENTATION). GOVERNANCE_INDEX Last Reviewed line; SYSTEM_STATE entry.

## Open items

- Independent SESSION SEAL (Judge; `intent_lock verify`).
- `npm test` (extension host) not run on this host (VS Code update mutex); the hosted job must supply it.
- Linux (Q1, D4): hosted Linux job log for `RiskStore.staleRecovery.test.ts`, `lockOwnership.test.ts`, `lockRelease.test.ts`, `staleLockReap.test.ts` and `RiskStore.test.ts` T21 (e), and an owner or Quinn Linux re-run of the free-running harness. U16 (c) discriminates M17 on Windows only, by design.
- Re-chain against origin/main 12666aee (ledger #1153-#1160 collide with this lane's #1153-#1161) in a separate step.
- Pre-existing, unrelated: `RiskStore.test.ts` T19 (b) fails under plain Node on this host with and without this change.
- Stale wording, not edited (LD8 keeps `riskStoreLock.ts` unchanged): its header still says "identity-guarded release"; the lock is now marker-guarded.
- BACKLOG B224 check-off, the #528 comment with final counts and the LD11 scope (D3) are seal-time records.
