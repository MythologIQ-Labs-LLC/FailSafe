# PR #680 kit: privacy review (plan-680 iteration 4, Phase 2, LD5)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 4, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`
- Measured at: HEAD `f3cc2efe`, with the kit media bytes equal to `0b46e41c`. The identifier scan was re-run with this lane's Phase 2 evidence files staged (section 4).
- Evidence only: no redaction, re-encode or text change was made.
- Tools: installed `ffmpeg` / `ffprobe`, plus scratchpad scripts run with `python -I`. They are not committed. The identifier pattern list lives only in a scratchpad file, and this record gives hit classes and line numbers, never patterns.

| Tool | sha256 | Role |
|---|---|---|
| `impl680/tools/redaction680.py` | `2f559c5361cfe6652ecf941c6619a9b82954d163dda8cd5034890baf10bb4ae4` | covered-box uniformity per frame (std <= 1.0, mean difference from header colour <= 4 levels, per channel) |
| `impl680/tools/idscan680.py` | `2e96355eff08fe340415ebe1ba9e69db31e3b3f56f85992777d8ffe4bf8ed29c` | identifier scan: ASCII/UTF-8 and UTF-16LE substrings, user-profile path class, standalone initials (case-sensitive) |
| `impl680/tools/meta680.py` | `f6a423cb567712d674d1a9814e3d45e002e00bc699f03e52b171f2ab48cd38dc` | metadata listing (PNG, RIFF, container tags) |

## 1. Frame review (each frame inspected)

Frames were extracted as full-resolution PNG into the scratchpad only. Each was then viewed, either individually at full resolution or in contact sheets of at most 16 frames. The full toolbar and header strips were also viewed at native resolution.

| Source | Extraction | Frames | Viewed |
|---|---|---|---|
| main MP4 | `fps=2` | 129 | 9 contact sheets, plus full-resolution views of the Statewright frames (for example 2 fps frames 12 and 22, and film frame 45 s) |
| alt MP4 | `fps=2` | 124 | 8 contact sheets |
| scene boundaries | `fps=10` over +/-0.5 s around each boundary; main 4.5, 17.219, 37.494, 55.894, 56.394 s; alt 4.5, 17.219, 52.819, 53.319 s | 99 (9 x 11) | 7 contact sheets |
| `console.mkv` | `-fps_mode passthrough` | 67 (= `nb_read_frames` 67) | 8 contact sheets covering all 67, 8 native-resolution toolbar/address-bar strips covering all 67, full-resolution frames 1, 16 and 67 |
| redacted clip | frame 0, frame 599, and `fps=1` | 22 | 1 contact sheet, plus full-resolution frames 0 and 599, plus a contrast-enhanced zoom of the covered header area |

The boundary times come from the edit-decision lists: the title card and crossfade, the narration line starts, and the Statewright segment edges.

**What was seen:**
- **Owner identifiers:** none in any frame. No name, email, login, avatar image or initials are visible.
- **VS Code:** the workspace is `tasklet-6013`, and the generic accounts icon shows no signed-in name.
- **Console browser window:**
  - The Chrome profile icon is the generic placeholder, and the bookmarks bar is empty.
  - The address bar shows only `localhost:9376` (Console on the demo workspace `c:\demo\tasklet-6013`), `about:blank`, `statewright.ai/runs` and `statewright.ai/login?redirect=/runs`. This includes the new-tab frames after the film's cut at source 38.283 s.
- **Main cut Statewright segment:** the header area right of the theme icon, which holds the account name and avatar, is uniformly covered in every viewed frame. The page shows an empty Run History.
- **Alt cut Statewright segment:** the signed-out Log in page. "Continue with email" is collapsed and no account field is prefilled.

## 2. Statewright segment uniformity (targeted): PASS

The box is located from clip frame 0. In clip coordinates it covers x 1500-1879 and y 3-60, from right of the theme icon to the viewport edge. The header colour reference is the same frame's x 3-383, y 3-60, left of the logo. In the main film the clip sits at offset (20, 104).

| Run | Command | Frames | Max std | Max mean diff | Result |
|---|---|---|---|---|---|
| clip frame 0 | `redaction680.py <clip frame 0 PNG> 0 0` | 1 | 0.260 | 0.001 | PASS |
| redacted clip, all frames | `redaction680.py <clip> 0 0` | 600 | 0.466 | 0.069 | PASS |
| main film 37.47-55.87 s | `redaction680.py <main mp4> 20 104 --from 37.47 --to 55.87` | 552 | 0.931 | 0.041 | PASS |
| negative control: frame 0 with a 10-pixel white patch inside the box | `redaction680.py <patched frame 0 PNG> 0 0` | 1 | 4.432 | 0.094 | FAIL (exit 1), detected |

The alt cut's segment is the signed-out page, with no covered box. Its 2 fps frames were inspected for a prefilled account field (section 1), and none was found.

## 3. Positive control for the identifier scan: PASS

`idscan680.py control` planted a synthetic token in a temporary ASCII file (upper-case, on line 2) and in a UTF-16LE file. The scanner found both (`CONTROL PASS`). The results below count only after this control.

## 4. Identifier scan: exactly the six pre-declared hits

Scope:
- Every file differing between the merge-base `26c1161a` and the working tree, except the three history files. That is 144 files before the Phase 2 evidence: the 104 kit files (103 under `failsafe-v6.0.13/` plus `docs/marketing/README.md`) and 40 lane governance files (plans, preserved plan copies, research brief, audit reports, evidence, gates, session pointer).
- Lines added since `0b46e41c` to `docs/GOVERNANCE_INDEX.md` (1), `docs/META_LEDGER.md` (106) and `docs/SHADOW_GENOME.md` (56).
- The retained music-bed copy (section 7).

Search method:
- raw bytes, case-insensitive, in ASCII/UTF-8 and UTF-16LE views;
- the drive-letter user-profile path class;
- the initials, case-sensitive and standalone, in text files and in the container tag text of every MP4, MKV and WAV.

| # | File | Line | Class | Disposition (pre-declared) |
|---|---|---|---|---|
| 1 | `docs/marketing/failsafe-v6.0.13/PROVENANCE.md` | 27 | initials | erratum E4, Owner-only item 4 |
| 2 | `docs/marketing/failsafe-v6.0.13/source/music/music-generation-log-redacted.json` | 54 | user-profile path | already redacted: the user segment is a 6-character placeholder, not the Windows user name |
| 3 | same file | 80 | user-profile path | as 2 |
| 4 | same file | 106 | user-profile path | as 2 |
| 5 | `.failsafe/governance/evidence/issue-673/plan-iter1.md` | 58 | user-profile path | byte-exact preserved plan copy quoting the scan pattern; not reworded |
| 6 | `.failsafe/governance/evidence/issue-673/plan-iter2.md` | 82 | user-profile path | as 5 |

The scan found **6 hits in total, all six pre-declared, and 0 other hits.**
- Name, email, login, user-name and machine-name classes: 0 hits in every file, including all binaries (MP4, MKV, WAV, PNG, TTF) and the retained copy.
- Every other scanned file has 0 hits. That includes this plan, the research brief, the four audit reports, `MANIFEST-VERIFICATION.md`, `KNOWN-ERRATA.md`, and the added ledger, Shadow Genome and index lines.
- Re-scan with the four Phase 2 evidence files staged (`AV-QUALIFICATION.md`, this file, `RETAINED-ASSETS.md`, `OWNER-ACCEPTANCE.md`), after a fresh control (`CONTROL PASS`): 148 changed files plus the same added lines and retained copy, `TOTAL 6`, the same six hits, 0 in the evidence files. The final re-scan of this file's committed text is recorded in `IMPLEMENT-PR680.md`.

## 5. Working paths (organisation tree, no user name)

The organisation's `C:\dev` tree appears as absolute paths, in backslash, forward-slash and `/c/dev` forms. It occurs in the same 14 kit files the plan lists, on 57 lines. None of these paths contains a user-profile segment. Lines per file:

| File | Lines |
|---|---|
| `alt-signedout/edit-decision-list.json` | 42, 51, 60, 69, 78, 87 |
| `alt-signedout/mix/cues.json` | 4, 13, 22, 31, 40, 49 |
| `source/edit/edit-decision-list.json` | 29, 53, 62, 71, 80, 89, 98 |
| `source/mix/cues.json` | 4, 13, 22, 31, 40, 49 |
| `source/music/music-generation-log-redacted.json` | 22, 52, 78, 104 |
| `source/narration/picks-signedout.json` | 2, 3, 4, 5, 6, 7 |
| `source/narration/picks.json` | 2, 3, 4, 5, 6, 7 |
| `source/rig/launch-6013.ps1` | 7, 8 |
| `source/rig/lib.cjs` | 4, 5 |
| `source/rig/open-console.cmd` | 5, 6 |
| `source/rig/prep-6013.ps1` | 6, 7, 8 |
| `source/tools/build_6013.py` | 24, 32, 235 |
| `source/tools/run_narration.sh` | 3, 6 |
| `source/tools/run_narration_n5v2.sh` | 3, 6 |

Paths are relative to `docs/marketing/failsafe-v6.0.13/`. These paths are recorded and were not edited (directive 1).

## 6. Metadata: PASS

`meta680.py` reports `FLAGS 0`:
- **PNG (6 files):** chunks are only `IHDR`, `pHYs` (both thumbnails), `IDAT` and `IEND`; no `tEXt`/`zTXt`/`iTXt`/`eXIf`.
- **WAV (34 files):** RIFF chunks are only `fmt ` and `data`; no `LIST/INFO`, `bext` or `iXML`; ffprobe tags are empty.
- **MP4 (2 files):** title `FailSafe v6.0.13: Open Statewright run history from FailSafe`, encoder `Lavf63.1.101`, stream encoder `Lavc63.1.101 libx264`, handler `SoundHandler`, language `und`, plus brand fields.
- **MKV (2 files):** `ENCODER` and stream `ENCODER`, plus stream `DURATION` on the redacted clip.
- **Font** `source/fonts/DMSans[opsz,wght].ttf` (third-party, OFL): scanned as binary for owner identifiers, 0 hits.

The only container text is the title and encoder strings.

## 7. Retained copy

The retained copy present on this machine is the v6.0.12 music bed. It is the same bytes as `source/music/MUSIC_bed_takeC.wav` (see `RETAINED-ASSETS.md`). It was scanned as a binary read-only and has 0 hits.

## Result

Frame review, segment uniformity (with its control detected), identifier scan (with its control detected), working-path listing and metadata are complete. No privacy defect was found beyond the pre-declared items, which are E4 (owner decision) and the already-redacted log paths.
