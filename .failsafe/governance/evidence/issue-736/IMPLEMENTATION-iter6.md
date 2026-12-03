# IMPLEMENTATION ADDENDUM: #736 plan iteration 6, Phase 5 (post-seal, test-only)

**Plan**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md` (iteration 6, sha256 `b2b2a0f7af600505aac7e9f96e5463bb6a5d7a28624713fb280c1ae591a69c00`)
**Audit**: PASS L3, `.failsafe/governance/evidence/issue-736/AUDIT-PLAN-iter6.md` (ledger #1067, commit `e07f2927`; notes N23-N25)
**Session**: `2026-12-03T1654-ce3125`
**Skill**: native `/qor-implement`, Qor-logic 0.176.1
**Base**: HEAD `e07f2927` (sealed `c091166c` plus the iteration-6 plan and audit records)
**Prior record**: `IMPLEMENTATION.md` (ledger #1064) covers Phases 1-4 and is unchanged.
**Status**: implemented locally; not pushed, sealed, merged or released.

## Preflight

- Gate check: `.agent/staging/AUDIT_REPORT.md` is the iteration-6 PASS report.
- `verdict_reconcile` against `audit.json`: the raw report again gives "no **Target** line", for the same reason as at #1064 (a comma follows the backticked path). A temporary copy with only that comma normalized gives 0 findings. The committed report was not edited.
- `intent_lock capture --session 2026-12-03T1654-ce3125` with the iteration-6 plan and the PASS report: `LOCKED`, before any test edit.

## Changes (P2)

Only TC3 and TC4 in `src/test/voice-pack/transactional-swap-substitution.test.ts`, and TC15 and TC16 in `src/test/extension/voice-pack-install-custody.test.ts`, were changed, plus one local `assertDistinct` helper in each file.

- TC3, TC4: `fs.rmdirSync(staging.path)` becomes `fs.renameSync(staging.path, path.join(root, 'stage-original-side'))`. The replacement (a sentinel directory for TC3, a junction for TC4) is then checked by `assertDistinct(staging.path, side, staging)`. N23: it first checks that the replacement's bigint dev/ino differs from the recorded `staging` identity, which is the comparison production makes, and then that it differs from the original kept alive at the side path.
- TC15, TC16: `fs.rmSync(foreign, { recursive: true, force: true })` becomes `fs.renameSync(foreign, path.join(temp.root, 'side-original-staging'))`, followed by `assertDistinct(foreign, side)`. The side name does not start with `failsafe-voice-pack-staging-`, so `stagings()` ignores it.
- In TC15 the identity assertion runs after `install(...)` resolves, not inside `onProgress`. The installer deliberately swallows errors from the post-commit callback (LD6/LD14 `reportCommitted`), so an assertion made inside the callback could never fail the test. The original stays at the side path for the whole test, so checking afterwards is equivalent.
- Every existing assertion in the four tests is kept.

D2: `git diff c091166c -- FailSafe/extension/src/voice-pack` is empty (0 bytes). No production file and nothing under `.github/workflows/**` changed.

## Red/green

| Step | Result | Evidence |
|---|---|---|
| Red: the new assertions added while the fixtures still remove and recreate | TC3, TC4, TC15, TC16 all fail (ENOENT on the side path: the assertion needs the original kept alive) | `tdd/phase5-red.txt` |
| Green: rename aside plus the assertions | 4/4 pass | `tdd/phase5-green.txt` |
| M10: side rename dropped, the old removal restored (compiled tests) | 4/4 red | `tdd/phase5-mutation-reds.txt` |
| M11: the replacement holds the recorded staging identity (models immediate inode reuse; TC3) | red, "replacement shares the recorded staging identity" | `tdd/phase5-mutation-reds.txt` |

M11 is not applied to TC4, because TC4 substitutes a junction, which is foreign by type. Under M11 its link creation fails at setup, so that result says nothing. The runner is `mutate736-p5.cjs`; it patches compiled `out/` test files and restores them.

Inode reuse on this host: `probes/inode-recycle.cjs 2000` (output in `probes/inode-recycle.out.txt`) gives 0 of 2000 equal identities for remove-then-recreate on NTFS, and 0 for rename-aside. The reviewer's 30/30 reproduction (Linux) could not be repeated here: WSL is not installed and nothing was downloaded. M11 shows deterministically that the new assertion catches an equal identity.

## N24 (Windows rename robustness)

No flake was seen in any of these runs:
- the five full focused runs below;
- 30 repeated runs of TC3, TC4, TC15 and TC16, with 0 failures.

So no retry was added. The fixtures contain no fixed sleep.

## Local gate

| Check | Result |
|---|---|
| `npm run compile` | rc 0 |
| `npm run lint` | 0 errors, 150 warnings (unchanged from #1064; no new warning in the two changed files) |
| D3 focused Windows mocha (plan CI command), 5 runs | each 125 passing, 1 pending (the file-symlink privilege case), 0 failing |
| `npm run test:citation-parity` | rc 0: 57 tracked plans, 1 declares Locked Decisions, 0 with LDs the lint cannot see |
| `npm run test:node` | 1340 tests, 1322 pass, 5 fail, 13 skipped. The 5 failures are the environmental set that main `ad94b9dd` and the sealed head also fail (no dist, planted-Python check): bundleDeps chokidar 4, bundleDeps picomatch, "never changes committed browser voice assets", "bundled dependencies (C2 T5)", "LD20 planted-Python suite", "T13 (g)". |
| `secret_scanner --files` (the 2 tests and 7 evidence files) | 0 findings |
| Section 4 razor (`razor736.cjs`) | substitution test 165 lines (`wc -l`), installer custody test 174; nesting at most 2; no nested ternary; every `test(...)` body at most 40 lines (suite wrappers excluded as LD11 says) |
| doc_integrity, verify-ledger, ledger-fork, secret_scanner, publication boundary | run after the ledger append; see the commit message |

## Deviations

1. `verdict_reconcile` needed the same comma normalization as at #1064.
2. Red/green and the mutations were shown on Windows NTFS, which does not reuse directory identities immediately. The Linux inode-reuse failure was not reproduced locally. The assertion's sensitivity to it is shown by M11 instead.
