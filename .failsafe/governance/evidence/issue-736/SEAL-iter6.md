# SUBSTANTIATE: #736 re-seal after the post-seal amendment (plan iteration 6)

## Verdict: PASS - SESSION SEALED (Reality = Promise)

**Date**: 2026-12-03 (UTC)
**Judge**: independent Qor-logic Judge, native `/qor-substantiate`, Qor-logic 0.176.1 (frozen package not modified). It did not write the iteration-6 plan, the audit or the Phase 5 implementation.
**Risk Grade**: L3
**Session**: `2026-12-03T1654-ce3125`
**Plan**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, iteration 6, sha256 `b2b2a0f7af600505aac7e9f96e5463bb6a5d7a28624713fb280c1ae591a69c00` (recomputed; the plan, audit and implement gates all bind it). Iteration 5 is preserved as `plan-iter5.md` (LF sha256 `fe83deec...`, recomputed).
**Audit**: iteration 6 PASS L3, Entry #1067 (report `AUDIT-PLAN-iter6.md`, LF sha256 `2e8153c5...`, recomputed; equal to `.agent/staging/AUDIT_REPORT.md`)
**Implementation**: Entry #1068, `IMPLEMENTATION-iter6.md` LF sha256 `986073c1...`, recomputed; chain `74eab52048b558d588753507624fad28f5a977cf18e0d9333413352f849aca58`
**Prior seal**: Entry #1065 at `c091166c` (`SEAL.md`); every finding there stands unless stated below
**Verified head**: `378c6d7e` (commits `c00ad38e` plan #1066, `e07f2927` audit #1067, `378c6d7e` Phase 5 #1068). Base `origin/main` `ad94b9dd`, unchanged at seal time.

## Scope since the prior seal

`git diff --stat c091166c..378c6d7e`: 15 files. Two are tests (`transactional-swap-substitution.test.ts` +18/-2 net, `voice-pack-install-custody.test.ts` +13/-2 net). The others are the plan (iteration 6) and governance records (audit and implementation reports, `.agent/staging/AUDIT_REPORT.md`, `plan-iter5.md`, `mutate736-p5.cjs`, the inode probe and its output, three `tdd/phase5-*` files, META_LEDGER #1066-#1068, GOVERNANCE_INDEX). `git diff c091166c..378c6d7e -- FailSafe/extension/src/voice-pack .github` is empty, so D2 holds: there is no production or workflow change.

## Findings

- **P1 (citation parity)**: the iteration-5 plan line 154 began `LD2-LD4.` outside the LD heading. It now reads `Implements LD2-LD4.`, with no semantic change. `npm run test:citation-parity` rc 0 (57 tracked plans, 1 declares LDs, 0 with LDs the lint cannot see).
- **P2 (inode recycling)**:
  - TC3 and TC4 now rename the original staging directory aside instead of `rmdirSync`. TC15 and TC16 rename instead of `rmSync`. Every existing assertion is kept.
  - TC3 and TC4 call `assertDistinct(staging.path, side, staging)`. N23 is present: the first comparison is against the recorded `staging` dev/ino, the same comparison production makes, and the second is against the original kept alive at the side path. TC15 and TC16 compare against the side path, the available proxy noted in the audit's N23.
  - The side names avoid the `failsafe-voice-pack-staging-` filter.
- **Non-vacuity (Judge-run mutations on compiled `out/`, each restored afterwards)**:
  - M10 (removal restored): TC3, TC4, TC15 and TC16 all red.
  - M11 (the replacement holds the recorded identity, modelling immediate inode reuse): TC3 red with "replacement shares the recorded staging identity".
  - M5 (custody reverted): TC3, TC4 and TC16 red.
  - Judge-added check: the same custody revert applied with a TC15 grep turns TC15 red (the foreign staging is deleted), and it is green again after restore.
  - So each of the four tests still fails when production deletes a directory it did not acquire, and TC3 fails under identity reuse.
- **Departure (TC15's identity assertion runs after `install()` resolves, not inside `onProgress`): ACCEPTED.** The post-commit `onProgress` call goes through `reportCommitted`, which swallows callback errors by design (LD6/LD14, TC21). An assertion inside the callback could therefore never fail the test, which would make it vacuous. The original stays alive at the side path for the whole test, so checking after resolution compares the same two directories. The custody-revert mutation above shows the post-resolution placement is effective.
- **Razor**: substitution test 165 lines (`wc -l`), installer custody test 174. Nesting at most 2, no nested ternary, and every `test(...)` body at most 40 lines (suite wrappers excluded, per LD11).

## Verification (Judge re-run on `378c6d7e`)

| Check | Result |
|---|---|
| `npm run compile` | rc 0 |
| focused Windows mocha (plan CI command), 3 runs | each 125 passing, 1 pending (disclosed file-symlink case), 0 failing |
| `npm run test:citation-parity` | rc 0 |
| `npm run test:node` | 1340 tests, 1322 pass, 5 fail, 13 skipped. The failing set is identical to the #1065 head and to main `ad94b9dd` on this host (dist-absent and planted-Python environment). On a first run, `T7: resolvePrNumber(ws) never runs the planted gh` (`trustedExecutable.adversarial.test.cjs`, unchanged by the PR) also failed, with a transient host gh-trust probe error. Its file then passed 9/9 three times on its own, and the full repeat run gave the 5 baseline failures only. |
| `npm run lint` | rc 0, 0 errors, 150 warnings (unchanged from #1065) |
| doc_integrity strict (plan gate) | PASS |
| plan_text_consistency_lint --check | rc 0 |
| intent lock verify | `VERIFIED: 2026-12-03T1654-ce3125` |
| verdict_reconcile | Raw: one finding, the same comma-after-path format issue ruled at #1065. With that comma normalized: 0 findings including the digest. Accepted on the same grounds. |
| ledger chain #1050-#1068 | recomputed as SHA256 of content, a pipe character and previous, concatenated; every link matches; #1066-#1068 content hashes reproduce; ASCII |
| verify-ledger `--post-anchor --boundary 382` / `governance:ledger-fork` | clean / rc 0 |
| governance-health | 8/8 OK |
| secret_scanner `--files` (13 added or modified files) | rc 0 |
| publication_boundary_lint (structural) | 698 repo-wide, per-file counts equal to main |
| workflows | no `.github/**` change since `c091166c` |

## Owner admission

Unchanged and open: A1 (workflow content GO), A2 (merge GO) and A3 (#732 stays open; #710 closes only if the owner accepts or waives installed-host item 6). See `MERGE-ADMISSION.md`.

## Not claimed

Exact-head CI on the pushed re-seal head; Linux reproduction of the inode-reuse failure (not possible on this host; M11 shows the assertion is sensitive to it); the Codex re-review; merge or release.

## Disposition

Re-sealed. The seal records add no source, test, workflow or plan change.
