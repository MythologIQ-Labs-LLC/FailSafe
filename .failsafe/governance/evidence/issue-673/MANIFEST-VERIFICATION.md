# PR #680 kit manifest correction: verification record (plan-680 iteration 4, Phase 1)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 4, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`
- Audit: PASS, ledger `#973` (provisional), report `.failsafe/governance/evidence/issue-673/AUDIT-PR680-PLAN-iter4.md`; `verdict_reconcile` 0 findings; intent lock captured at HEAD `9d85c6b9c1b4367c9a55ffbc510c82aa30774bb0`
- Session: `2026-12-03T0325-3a18dd`
- Starting point: HEAD `9d85c6b9`; the kit tree at HEAD is identical to the PR baseline `0b46e41c` (`git ls-tree -r` of `docs/marketing` equal, 104 entries)
- Tools (scratchpad, not committed; run with `python -I`):

| Tool | sha256 | Role |
|---|---|---|
| `pr680_verify.py` | `7cc06001c23ad584e9057448e9174569812abd59ebcba8ed979c6346b21a33e8` | plan-named verifier (blob bytes plus working-tree equality) |
| `impl680/tools/verify680.py` | `9bbe3eb691b98809cae789cc30fbaae6c419ca401767a94455862d8c482bd050` | LD3 verifier: adds the path-set and retained-row assertions and a plain-directory mode for the negative control |
| `impl680/tools/edit680.py` | `d4f97cc27b9fcc867ff691bf2a1c7efb14026e6a02a77ec43e69f6b263f69592` | LD2 edit script |
| `impl680/tools/test_edit680.py` | `775cdfcc09c4995b2611b0754ecee3faf5d87ca4f5eacd1fe6f27c42851556ab` | LD2 negative tests (a)-(d) plus a positive dry run |
| `impl680/tools/naive_edit.py` | `0486deb635b3f252eedf5aa67de9316f2d53661e93dede6f0d9fa2dd318a5c68` | red baseline: an unguarded replace with none of the LD2 checks |
| `pr680_md_digests.py` | `2d518b6dac1d30c2e95b781212a77986fe54e4040c461e712d680e44960f5de2` | plan-named markdown digest audit |
| `impl680/tools/mddigest680.py` | `010fd0dbc98849d3247601bf10ef6182a172e54a36a814f6a9d77661824464f1` | independent cross-check of the digest audit (implementer) |
| `judge680/tools/digestrefs3.py` | `c117a4e79c7eff3f53fd77916a3c465b6ebf826f995948888e321dba5348eefa` | independent cross-check of the digest audit (auditor) |

## 1. Markdown digest audit before the edit (LD3)

`python -I pr680_md_digests.py <worktree> HEAD --expect 27/7/3` at `9d85c6b9`: exit 0, `COUNTS {'INTERNAL': 27, 'EXTERNAL': 7, 'KNOWN-WRONG': 3, 'UNKNOWN': 0} triple 27/7/3`, `RESULT PASS`. Cross-checks: `mddigest680.py` gives 27/7/3 with 0 UNKNOWN; `digestrefs3.py` gives `{'external': 7, 'internal': 27, 'WRONG': 3} 37`, with 14 quotes in `PROVENANCE.md`, 13 in `alt-signedout/PROVENANCE.md` and 10 in `RETAINED-OUTSIDE-GIT.md`.

The known-wrong quotes reported at their file and line: `PROVENANCE.md:53` `a3079284...14e3b` (E1), `alt-signedout/PROVENANCE.md:36` `a3079284...14e3b` (E2), `alt-signedout/PROVENANCE.md:29` `74d5e8c6...f80e53cb0` (E3); see `KNOWN-ERRATA.md`. The two quotes at `PROVENANCE.md:46` are prefix-only and are labelled `PREFIX-ONLY` (matched to the logo blobs at tag `v6.0.13`).

Negative controls: each ran on its own commit in a temporary scratchpad clone, with that clone's `origin/main` ref set to `ad94b9dd` so the external record resolves. Each run exits 1:
- An altered full digest (`PROVENANCE.md:77`, last character changed) -> `PROVENANCE.md:77 FULL ... UNKNOWN 0 candidates`, triple 26/7/3, `RESULT FAIL`.
- A one-character suffix change on a quote that matches today (`alt-signedout/PROVENANCE.md:35`, the narrator `e3d0b639...afead17f6` changed to `...afead17f7`; the prefix still matches) -> `UNKNOWN 0 candidates`, `RESULT FAIL`. This shows that suffixes are compared.
- One enumerated wrong quote corrected (`alt-signedout/PROVENANCE.md:29` changed to `74d5e8c6...e80f53cb0`) -> triple 27/8/2 with KNOWN-WRONG 2 of the 3 enumerated, `RESULT FAIL`. **Deviation from the plan text:** the plan expects the message "enumerated as wrong but now matches". The script keys the enumeration on the quoted text, so correcting the text removes it from the enumeration, and the run fails on the count check instead. That message path is reachable only when an enumerated quote, unchanged, starts to match a digest. The control still fails as required: a corrected erratum cannot pass silently.

## 2. Verifier before the edit (red)

`python -I pr680_verify.py <worktree> HEAD` at `9d85c6b9`: exit 1.
- `SHA256SUMS.txt`: `entries=102 committed_match=100 committed_mismatch=2` (line 5 `PROVENANCE.md`, line 12 `alt-signedout/PROVENANCE.md`).
- `SHA256SUMS-full-deliverable.txt`: `entries=108 committed_match=96 committed_mismatch=2` (lines 4 and 8), with 10 retained paths absent from the worktree.

`verify680.py git <worktree> HEAD` gives the same four mismatches, `path set: listed=102 tracked_minus_self=102 equal=True`, `retained rows: full_manifest=10 equal_to_RETAINED-OUTSIDE-GIT=True`, `RESULT FAIL (4)`.

`pr680_verify.py <worktree> HEAD --corrected` (kit bytes equal to `0b46e41c`) reproduces `corrected full sha ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c short sha 5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`.

Verifier negative control: a `git archive` copy of the kit with the corrected manifests from the LD2 positive dry run passes (`RESULT PASS`). After one byte is flipped in `source/narration/lines.json`, the run exits 1 and names only that path, once per manifest (`SHA256SUMS.txt:40` and `SHA256SUMS-full-deliverable.txt:46`), `RESULT FAIL (2)`.

## 3. LD2 edit-script tests (red, then green)

Each case runs on a temporary copy of both manifests and then checks that both copies are byte-identical to their starting bytes.

| Case | Red (unguarded baseline) | Green (`edit680.py`) |
|---|---|---|
| (a) one byte appended to the full manifest | exit 0, copy modified: FAIL | exit 11 `FAIL step 1` (whole-file digest), bytes unchanged |
| (b) CR inserted into the committed manifest, test-only `--test-short-pre <own digest>` | exit 0, copy modified: FAIL | step 1 OK, exit 12 `FAIL step 2: SHA256SUMS.txt contains CR`, bytes unchanged |
| (c) target digest altered in the full manifest, test-only `--test-full-pre <own digest>` | exit 0, copy modified: FAIL | steps 1-2 OK, exit 13 `FAIL step 3 ... line 4 digest is not the expected old digest`; same copy with production constants: exit 11 at step 1. Bytes unchanged |
| (d) test-only expected corrected digest off by one character | exit 0, copy modified: FAIL | `--test-full-post`: exit 14 at step 4; `--test-short-post`: exit 15 at step 5. Bytes unchanged |
| positive dry run (production constants, unmodified copy) | exit 0 | exit 0, `ca62469c...b55c` 11637 bytes lines [4, 8]; `5843fb3b...ae70` 10462 bytes lines [5, 8, 12] |

No `.ld2tmp` file was left in any case.

## 4. Production run

Exact production command line (working directory `<worktree>/docs/marketing/failsafe-v6.0.13`):

```
python -I <scratchpad>/impl680/tools/edit680.py .
```

No test-only override flag (`--test-full-pre`, `--test-short-pre`, `--test-full-post`, `--test-short-post`) was passed. The output had no `TEST-ONLY override` line. Exit 0:

```
step 1 OK: both starting digests
step 2 OK: no CR, one final LF, 108 and 102 lines
step 3 OK: five target lines carry old digests and unchanged path text
step 4 OK: corrected full manifest ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c size 11637 lines [4, 8]
step 5 OK: corrected committed manifest 5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70 size 10462 lines [5, 8, 12]
step 6 OK: written and re-hashed from disk: ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c 5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70
```

## 5. Result after the edit

| File | Before | After | Size |
|---|---|---|---|
| `SHA256SUMS-full-deliverable.txt` | `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0` (blob `01383c42`) | `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` (blob `1450713e`) | 11637 |
| `SHA256SUMS.txt` | `5bea65646321df8d5f991d39f5044d39360dc78e6cafaf52584f6ac6dad89411` (blob `84baa5ba`) | `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70` (blob `a44cfd72`) | 10462 |

`git diff --cached --numstat`: `2 2` for the full manifest and `3 3` for the committed manifest, so exactly five lines in two files. `git diff -U0` shows only the first 64 characters of full-manifest lines 4 and 8 and committed-manifest lines 5, 8 and 12. Per-file blob comparison of `git ls-tree -r` over `docs/marketing` (104 entries) before and after: only the two manifest blobs differ.

Verification against the staged tree (`git write-tree` = `7eccb89b6f1883786adacc60a265e60237ec5afa`, exact blob bytes plus working-tree equality):
- `pr680_verify.py`: exit 0, `SHA256SUMS.txt: entries=102 committed_match=102 committed_mismatch=0`; `SHA256SUMS-full-deliverable.txt: entries=108 committed_match=98 committed_mismatch=0`, with 10 retained.
- `verify680.py`: 102/102, 98/98, `path set ... equal=True`, `retained rows ... equal_to_RETAINED-OUTSIDE-GIT=True`, `RESULT PASS`. Line 8 of `SHA256SUMS.txt` matches the corrected full manifest.
- `pr680_md_digests.py ... --expect 27/7/3`: exit 0, `triple 27/7/3`, `UNKNOWN` 0. `mddigest680.py` agrees.

Retained paths (the 10 full-manifest rows that are not committed): reported per path in `RETAINED-ASSETS.md` (Phase 2, LD6) as `match`, `mismatch` or `absent`. The re-run at the committed head is recorded in the implementation record.
