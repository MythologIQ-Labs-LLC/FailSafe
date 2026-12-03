# PR #680 kit remediation: boundary, privacy and media qualification (plan-680 iteration 7, Phase 2)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7 (sha256 `f4c463e3...157f`), audit PASS #1066.
- Measured at: the Phase 1 commit `cc80ca5baa8c997b5fe640c1e8c1beba44c02f18`.
- Main: `origin/main` = `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`. It was re-fetched and is unchanged, so no merge is needed (LD12).
- Tools: scratchpad scripts, not committed, run with `python -I`:

| Tool | sha256 | Role |
|---|---|---|
| `impl680i7/tools/identity7.py` | `9b832630dac6131c7fa5ab3cc2f1571d56d2df33c2c1d74fa4204d2c845f5c8f` | LD7 identity rule. It extends the plan author's `identity6.py` with the exact 35-row comparison and an overlay option for controls. |
| `p5/identity6.py` | `d234db7729fd3c6424da2f77d40973611565eb99d920d862d9fa1854f822e57a` | plan author's identity check (cross-check) |
| `impl680/tools/idscan680.py` | `2e96355eff08fe340415ebe1ba9e69db31e3b3f56f85992777d8ffe4bf8ed29c` | iteration-4 identifier scanner. Its pattern list is a scratchpad-only file; output gives classes and line numbers only. |
| `impl680/tools/captions680.py` | `fe83815facfb19d769ee7a0fc531d55a4c82b010829e8ae1fd732cb7469ccb9f` | iteration-4 caption timing checker |

## 1. Boundary identity rule and count (LD7): PASS

**Installed lint:** `qor-logic scripts publication_boundary_lint` (0.176.1, unchanged, run from the repository root) prints `733 finding(s) [scope: structural]`. Main's own `scan_text` total at `ad94b9dd` is 698, and 698 + 35 = 733.

**`python -I identity7.py . origin/main HEAD`:**
- **Files present on main:** the multiset of (file, message) at the head equals that at main for every file. The seven files changed against main and their counts:

  | File | Main | Head |
  |---|---|---|
  | `docs/META_LEDGER.md` | 26 | 26 |
  | `docs/SHADOW_GENOME.md` | 4 | 4 |
  | `docs/SYSTEM_STATE.md` | 4 | 4 |
  | `docs/GOVERNANCE_INDEX.md` | 0 | 0 |
  | `docs/PROCESS_SHADOW_GENOME.md` | 0 | 0 |
  | `.qor/session/current` | 0 | 0 |
  | `.agent/staging/AUDIT_REPORT.md` | 0 | 0 |

  Result: `files-on-main rule: PASS`.
- **Files absent on main:** 35 findings, equal to exactly the 35 kept rows of the LD7 table, at the stated files and lines. Rows 18-20 sit at `ev/plan-iter4.md` lines 73, 73 and 115. Each message equals the message the same detector produced at that file and line in `8494bb1c`.
- **Every other added file has 0 findings.** That includes `KIT-REMEDIATION-ITER7.md`, `RIGHTS-BASIS.md`, this file and `OWNER-ACCEPTANCE-ITER7.md`.
- Result: `RESULT PASS`.

**Cross-check:** `identity6.py` gives `modified-files rule: PASS` and `added-file findings: 35`.

**Controls, run on overlays of single head blobs:**

| Control | Result |
|---|---|
| one `<repo>` placeholder reverted in `source/narration/picks.json` | added files 36 findings, `unexpected docs/marketing/failsafe-v6.0.13/source/narration/picks.json 2 absolute local path`, `RESULT FAIL` |
| `docs/SYSTEM_STATE.md` with one blank line inserted after line 1, above all four of its findings | `files-on-main rule: PASS`, total 733, `RESULT PASS` (line shifts cannot fail the rule) |
| `docs/SYSTEM_STATE.md` with one new synthetic absolute path appended | `files-on-main DIFF docs/SYSTEM_STATE.md: main 4 head 5`, total 734, `RESULT FAIL` |

## 2. Identifier re-scan (LD14): PASS

The positive control ran first: a synthetic token was planted in ASCII and UTF-16LE temporary files, and the scanner found both (`CONTROL PASS`).

| Scope | Files | Added lines | Hits |
|---|---|---|---|
| LD14: the 26 changed text files, both manifests and both Phase 1 evidence files (changed against `39ea5a7c`) | 30 | none | **0** |
| Whole lane: every file differing from `origin/main`, plus the lines the lane adds to `docs/GOVERNANCE_INDEX.md` (9), `docs/META_LEDGER.md` (259) and `docs/SHADOW_GENOME.md` (108) | 188 | 376 | **2**: `.failsafe/governance/evidence/issue-673/plan-iter1.md` line 58 and `plan-iter2.md` line 82, both user-profile path class |

The two lane hits are the pre-declared, byte-exact preserved plan copies. The iteration-4 kit hits are gone:
- `PROVENANCE.md` line 27: the initials were removed by E4 / LD2 P2.
- The three redacted profile prefixes in the music-generation log are now `<user-home>` (R7).

This file and `OWNER-ACCEPTANCE-ITER7.md` were scanned again before commit (see `IMPLEMENT-PR680-ITER7.md`).

## 3. Media unchanged (LD13): PASS

| File | SHA-256 | Equal to `8494bb1c` |
|---|---|---|
| `FailSafe-v6.0.13-Statewright-Demo.mp4` | `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` (4269897 bytes) | yes |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.mp4` | `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` (4243593 bytes) | yes |
| `FailSafe-v6.0.13-Statewright-Demo.en.srt` | `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5` | yes |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.en.srt` | `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb` | yes |
| `thumbnail.png` | `1a5938c809e9e940ed5033a61c16bf2ce8de108fb6577cffd592d3fb95b0f0f9` | yes (same blob) |
| `alt-signedout/thumbnail.png` | `8b1dcbab15e17cc78430852a8b693f7e6473d820f73c492b3342ae1ff732897b` | yes (same blob) |
| `source/captures/take1/console.mkv` | `185f44a56e45d370cfbc933b135018bd5144a5a0fa2dbe596bd55bba76d8fd3c` | yes (same blob) |
| `source/captures/edge-signedin/statewright-runs-signedin-redacted.mkv` | `723e7b9f9ddaac45b02b04d839609cb679672c9b6461cd3635838d6af8b9f2d3` | yes (same blob) |

Paths are relative to `docs/marketing/failsafe-v6.0.13/`.

`ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames` gives 1929 frames (main) and 1855 frames (alt).

## 4. Caption re-check against the derived cue sheets: PASS, identical

- `captions680.py FailSafe-v6.0.13-Statewright-Demo.en.srt source/mix/cues.json 64.300` and the alt equivalent (`alt-signedout/mix/cues.json`, 61.833) both exit 0.
- The output is byte-identical to the iteration-4 run recorded in `AV-QUALIFICATION.md`: 12 and 10 cues, `structure_problems=[]`, start deltas 0-88 ms, every end delta +300 ms.
- The derivation changed only path leaves, so every `text`, `start`, `seconds` and `take` value is unchanged (semantic equivalence 11/11, `KIT-REMEDIATION-ITER7.md` section 5).
