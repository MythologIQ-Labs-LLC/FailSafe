# PR #680 kit remediation: implementation record (plan-680 iteration 7)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7, sha256 `f4c463e3b663f4295a7ef9c6500a1ed35e7cc7f3cc0d0f3bb36dbaf52cbc157f`.
- Audit: PASS, ledger #1066 (`AUDIT-PLAN-iter7.md`), at commit `39ea5a7c`.
- Sealed pushed head before this work: `8494bb1c`. PR #680 stays draft and on HOLD. These commits are local; nothing was pushed, marked ready, sealed or merged.
- Main: `origin/main` = `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, re-fetched and unchanged, so no merge was needed (LD12). The FailSafe product tree and the CHANGELOGs equal main.

## 1. Commits

| Phase | Commit | Content |
|---|---|---|
| 1 | `cc80ca5baa8c997b5fe640c1e8c1beba44c02f18` | the 28 LD1 kit files, `KIT-REMEDIATION-ITER7.md` and `RIGHTS-BASIS.md` (30 files, 477 insertions, 150 deletions against `39ea5a7c`; the kit alone is 28 files, 152 insertions, 150 deletions against `8494bb1c`) |
| 2 | `90b633b9a5ca856d2fa8d88044f09c7e7ad6ee12` | `QUALIFICATION-ITER7.md` and `OWNER-ACCEPTANCE-ITER7.md` |
| 3 | the commit that adds this file | this record, the implement gate, ledger #1067 and the `docs/GOVERNANCE_INDEX.md` entry |

The Phase 1 commit message names iteration 7 (audit obligation).

## 2. Digests (all equal the plan's pins)

- All 28 per-file digests equal the LD1 pins; the table is `KIT-REMEDIATION-ITER7.md` section 2.
- Full-deliverable manifest `SHA256SUMS-full-deliverable.txt`: `7b15e8a5...286c`, 11637 bytes (LD4 pin).
- Committed manifest `SHA256SUMS.txt`: `ee2ff75f...9755`, 10462 bytes (LD4 pin).
- Films byte-identical to `8494bb1c`: main `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231`, alt `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4`.
- The 10 retained-asset digests are unchanged.

## 3. Verifier re-run in git mode at the Phase 1 commit (LD6)

`python -I verify680i7.py . cc80ca5baa8c997b5fe640c1e8c1beba44c02f18 --names <scratchpad name list>` compares blob bytes and working-tree bytes. Exit 0:

- `manifests: committed_match=102/102 full committed_match=98/98 path_set_equal=True retained_rows_equal=10/10`
- `unchanged: 76/76 films_equal=True`
- `re-derivation: 26/26`
- `semantic equivalence: 11/11`
- `residual paths: 3`
- `claim search: 4 matches on 4 lines; negations 4/4`
- `outside-name search: 12 names, 4 hits; kept library identity (Recon) 4/4; other 0`
- `note N truth check: PASS`
- `RESULT PASS`

`pr680_verify.py . HEAD`: `committed_match=102`, full `committed_match=98`, exit 0.

The red run at `39ea5a7c`, the LD5 red and green tests, the verifier negative controls and the digest audit (29/8/0, with its E1-revert control) are recorded in `KIT-REMEDIATION-ITER7.md` section 5.

## 4. Boundary identity rule and identifier scans

- The rule was measured at the Phase 1 commit (`QUALIFICATION-ITER7.md` section 1): installed lint 733 findings (main 698 + 35); files-on-main rule PASS; added files carry exactly the 35 kept rows; every other added file has 0 findings. Controls: placeholder revert FAIL (36), line shift PASS (733), synthetic path FAIL (734).
- The rule and lint were run again at the Phase 2 commit and at the records commit (section 6), with the same results.
- Identifier re-scan of the Phase 2 files and of this commit's new text (scanner `idscan680.py`, positive control first): 0 hits. The lane-wide scan remains exactly the two pre-declared lines in `plan-iter1.md` and `plan-iter2.md` (`QUALIFICATION-ITER7.md` section 2).

## 5. Node test suite

`npm run test:node` in `FailSafe/extension` at the Phase 2 commit `90b633b9`: 1283 tests, 1269 pass, 3 fail, 11 skipped (exit 1).

The three failures are all in `bundleDeps.test.cjs` (bundled dependencies, C2 T5): the chokidar 4 layout check, the no-braces/picomatch/anymatch/micromatch check, and the committed browser voice asset check (`piper.min.js` changed by the bundle step). `SEAL-PR680.md` section 5 recorded, at the sealed iteration-4 head (FailSafe tree equal to main), 1283 tests, 1267 pass, 5 fail, 11 skipped: these same three, plus pythonResolution T13 (g) and LD20 (which wraps it), all confirmed pre-existing on `origin/main` (`ad94b9dd`) by execution in a temporary checkout. T13 (g) and LD20 pass in this run. This branch's FailSafe product tree is byte-identical to main, so no failure comes from this change. The working tree was clean after the run (the bundle step left no tracked change).

## 6. Records checks

This file is frozen before the ledger entry that hashes it, so the checks on the records commit (ledger verification from the post-anchor boundary, the ledger fork check, governance health at the skill-entry profile, the plan text consistency lint, the staged secret scan, and the identity rule and lint at the records commit) are reported in the implementation hand-off and must be repeated by the sealing Judge. The identity rule's on-main multisets for `docs/META_LEDGER.md` and `docs/GOVERNANCE_INDEX.md` must stay 26 and 0: the new ledger entry and index line carry no path, URL or issue shape that the lint detects.

## 7. Deviations

1. **Line-ending profile.** The plan recon says none of the 28 files contains CR. In fact 10 derived JSON files and `build_6013.py` contain CR, and all 11 JSON files lack a final LF (the kit's `.gitattributes` is `* -text`). Step 1 of the application script checks each file against the measured profile (CR count and final LF) instead of "no CR". All output digests still equal the pins.
2. **`docs/marketing/README.md` working copy.** That file has no `-text` attribute, so with `core.autocrlf=true` its working copy is CRLF while the blob is LF. The script reads it LF-normalised and writes LF; the blob digest equals the pin.
3. **Markdown digest tool.** The plan-named `pr680_md_digests.py` exits 1 on the corrected tree, because it requires the three enumerated errata quotes that E1-E3 remove. The copy with that table emptied gives 29/8/0 and exit 0 (`KIT-REMEDIATION-ITER7.md` section 5).
4. **Intent lock captured late.** The session intent lock was recaptured for iteration 7 (plan hash `f4c463e3...157f`) after the Phase 2 commit, not before Phase 1. No kit byte depends on it. `verdict_reconcile` was also run late: 0 findings.
5. **Outside-name list.** The repository's own demo work-folder name was dropped from the private name list, because it is this repository's path, not an outside project. The four Recon-declared lines naming the third-party voice-encoder library are allowed by identity (file and line), not by name.
6. **Edit source.** The edit text and placeholder rules were taken from the plan author's builder `build680i7.py` (sha256 `15a89379...a710`, the value pinned in the plan), as `KIT-REMEDIATION-ITER7.md` line 25 states; the output digests equal the pins in every case.
