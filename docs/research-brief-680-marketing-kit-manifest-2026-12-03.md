# Research Brief

**Date**: 2026-12-03T03:56:47Z
**Analyst**: The Qor-logic Analyst
**Target**: FailSafe v6.0.13 Marketing Kit on draft PR #680 (`docs/marketing/failsafe-v6.0.13/`, branch `feat/673-v6013-marketing-kit`, head `0b46e41c10fc5ea6c6912d7e6908d8b799ea65ee`), issue #673
**Scope**: (1) manifest integrity of the 102 committed and 108 full-deliverable entries and the owner's five-line correction (PR comment 7365667842); (2) every digest quoted in the kit's markdown; (3) presence of the ten retained-outside-Git assets on this workstation; (4) media facts that qualification must expect; (5) reconciliation with main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` and ledger handling; (6) seal-time behaviour of the `governance` change class in the installed Qor-logic 0.176.1
**Session**: `2026-12-03T0325-3a18dd`

---

## Executive Summary

Two committed manifest entries are stale because both PROVENANCE files were edited after the manifests were written; the owner's five-line correction reproduces exactly from committed bytes. Two digest quotes in PROVENANCE prose are wrong (music bed), nine of the ten retained assets are not on this workstation, and the console capture is variable frame rate. The installed seal skill does not fully support the `governance` class: Step 7.4 rejects it and Step 7.6 raises when no version is produced.

## Superseded research gate

`.qor/gates/2026-12-03T0325-3a18dd/research-iter1.json` (and its singleton copy at that time, sha256 `efc41c9e604670dac2eb29498630a87b691928b3ffc201d4f51212c4f070387b`) was written by the plan author on 2026-12-03 outside this skill: no brief, no RESEARCH ledger entry, no `brief_path`. Audit `#970` rejected it (ground W1). It is not deleted (no history rewrite); it is superseded by this brief, ledger entry `#971` and the gate `research-iter2.json` written under this skill, which also replaces `research.json`.

## Findings

### F1. Manifest integrity (Step 4a: the kit's integrity surface)

- `docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt` (10462 bytes, 102 lines, LF, sha256 `5bea65646321df8d5f991d39f5044d39360dc78e6cafaf52584f6ac6dad89411`): 100 entries match exact blob bytes; line 5 (`PROVENANCE.md`, listed `8edffb19...`, actual `585575b7b8e87fbce62f56c25e050befac932b00b50020bccac72670f5cbd5b3`) and line 12 (`alt-signedout/PROVENANCE.md`, listed `e41e6e5a...`, actual `0c4e0ff236b705ab44b52e4ee9547f7bed5fbae7e5c9b975c1bb43caebe959d5`) do not. Line 8 lists the full manifest as `317651bf...`.
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt` (11637 bytes, 108 lines, sha256 `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0`): 98 committed rows (96 match; lines 4 and 8 are the same two stale provenance digests) and 10 retained rows.
- The committed path set equals the tracked kit set minus `SHA256SUMS.txt`; `docs/marketing/failsafe-v6.0.13/.gitattributes:2` is `* -text`, so working-tree bytes equal blob bytes.
- Correction (owner comment 7365667842), recomputed in memory: full manifest lines 4 and 8 -> sha256 `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c`; committed manifest lines 5, 8 and 12 -> sha256 `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`; sizes unchanged; after it, 102/102 and 98/98.

### F2. Recent changes (Step 4b)

`git log --format='%h %s' 26c1161a..0b46e41c -- docs/marketing`:

| Commit | Change | Impact | Action |
|---|---|---|---|
| `3ec3b1f6` | creates the kit and both manifests (#673) | baseline; at this commit both PROVENANCE files hash to the listed digests | none |
| `8818c869` | `PROVENANCE.md` lines 3 and 71 reworded | HIGH: listed digest stale | five-line correction |
| `0b46e41c` | `alt-signedout/PROVENANCE.md` lines 3 and 65 reworded | HIGH: listed digest stale | five-line correction |

### F3. Digests quoted in kit markdown

37 quotes in `PROVENANCE.md` and `alt-signedout/PROVENANCE.md`:
- 27 equal kit bytes or manifest rows (25 full, 2 abbreviated: narrator voice at `PROVENANCE.md:52` and `alt-signedout/PROVENANCE.md:35`).
- 8 external references, verified: VSIX `84d64b91...` (`PROVENANCE.md:10`, `alt-signedout/PROVENANCE.md:10`) equals the row in `origin/main:.failsafe/governance/evidence/v6013-release/published/SHA256SUMS.txt:1` (a record match, not a byte check); `statewright-handoff.js` `70313f48...` (line 11 of both) equals the tag source blob `v6.0.13:FailSafe/extension/src/roadmap/ui/modules/statewright-handoff.js` (PROVENANCE describes the installed `dist/` copy; the evidence says "equals tag source"); logos `74d5e8c6...` and `c0141a60...` (`PROVENANCE.md:46`, `alt-signedout/PROVENANCE.md:29`) equal the blobs of `FailSafe/extension/assets/release-branding/source-failsafe-studio.png` and `source-mythologiq-studio.webp` at `v6.0.13`.
- 2 wrong: music bed quoted `a3079284...14e3b` at `PROVENANCE.md:53` and `alt-signedout/PROVENANCE.md:36`; the actual and manifest digest ends `d5282`; `14e3b` is the tail of the `VO_N6_m3-take1.wav` digest.

### F4. Retained assets (Step 4c: deliverable dependencies outside Git)

`RETAINED-OUTSIDE-GIT.md:3` places them under `_work/v6013-demo/deliver/`; that directory does not exist in the main checkout. A complete file-name search of `C:\dev`, the user profile (AppData excluded except the temporary folder), `C:\LocalAI` and `D:\` found one: `MUSIC_bed_takeC.wav` in the v6.0.12 local kit copy (`.local-docs/marketing/failsafe-v6.0.12/audio/music-candidates/`), 33408044 bytes, SHA-256 (Git for Windows `sha256sum`) equal to the manifest row. A search by exact size timed out at 590 s with no match (incomplete). The other nine (take1 `vscode.mkv`; two mix export sets) are absent here. The ten digests in `RETAINED-OUTSIDE-GIT.md` equal the ten retained manifest rows.

### F5. Media facts (Step 4d: media configuration)

`ffprobe -count_frames`:
- main MP4: H.264 1920x1080 30/1, 1929 frames, 64.300 s, AAC 48 kHz stereo; container title tag only;
- alt MP4: 1855 frames, 61.833 s;
- `source/captures/take1/console.mkv`: 1920x1188, variable frame rate, time base 1/1000, 67 decoded frames, pts 16.874 to 42.468 s, no audio, no container duration; a 1 fps extraction yields 26 frames;
- `source/captures/edge-signedin/statewright-runs-signedin-redacted.mkv`: 1880x870, 600 frames, 20.000 s, no audio;
- SRT: 12 cues (main), 10 (alt).
Privacy-relevant text: `PROVENANCE.md:27` describes the content of the covered avatar; `source/music/music-generation-log-redacted.json:54`, `:80` and `:106` carry user-profile paths whose user segment is a 6-character redaction placeholder (not the Windows user name); 14 kit files carry organisation working paths under the `C:\dev` tree.

### F6. Reconciliation and ledger

Branch ledger tip `#970` (provisional, after audits `#969` and `#970`); main tip `#1055`. `git merge-tree --write-tree --name-only a86655d0 origin/main` conflicts in `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/META_LEDGER.md` and `docs/SHADOW_GENOME.md`; this brief's `docs/GOVERNANCE_INDEX.md` refresh adds a fifth. Precedent: `a1922f6b` (merge and re-chain), `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md` (format). Chain hash formula on this ledger: `SHA256(content_hash + "|" + previous_hash)` (verified on `#970`).

### F7. Seal behaviour of `change_class: governance` (installed Qor-logic 0.176.1)

- Step 7.5 skips the bump for a non-release class, and the "Non-release (GH #282)" paragraph skips the Step 9.5.5 tag.
- Step 7.4 runs `ssdf_tagger --change-class "$CHANGE_CLASS"`; `qor/scripts/ssdf_tagger.py:78` declares `choices=["feature", "breaking", "hotfix"]`, so `governance` is rejected.
- Step 7.6 calls `changelog_backends.stamp(Path("CHANGELOG.md"), new_version, ...)` without a guard; with `new_version=None` it raises (`TypeError`, reproduced by the iteration-2 auditor on a scratch copy).
- Main precedent for governance seals: `Entry #1000` (plan-708) and `Entry #1004` (plan-739) record "SKIP or inapplicable: version bump, CHANGELOG stamp and tag (governance class)" and disclose that the SSDF tagger refused the class and was run as hotfix. The lane's own `#968` is the v6.0.13 release seal (release class), not a governance-class precedent.

## Blueprint Alignment

`docs/ARCHITECTURE_PLAN.md` (Last Updated 2026-07-13) makes no claim about marketing media; no runtime boundary is affected. The claims checked are the kit's own documents, the owner comment and plan-680 iteration 2.

| Blueprint Claim | Actual Finding | Status |
|---|---|---|
| `PROVENANCE.md:85` "`SHA256SUMS.txt` lists every file in this folder" | 102 entries; path set complete; 2 digests stale | DRIFT (F1) |
| Owner comment: 100/102 match; correction gives `ca62469c...`, `5843fb3b...` | reproduced exactly | MATCH |
| `PROVENANCE.md:53`, `alt-signedout/PROVENANCE.md:36` music bed `a3079284...14e3b` | actual ends `d5282` | DRIFT (F3) |
| `RETAINED-OUTSIDE-GIT.md:3` assets kept under `_work/v6013-demo/deliver/` | directory absent here; 1 of 10 found elsewhere | DRIFT (F4) |
| `PROVENANCE.md:77-79` main MP4 64.3 s, SRT 12 cues, thumbnail 0:35.0 | 64.300 s, 12 cues; thumbnail timestamp to be checked by SSIM | MATCH |
| Plan iteration 2: installed substantiate skips the CHANGELOG stamp under `governance` | Step 7.6 raises; Step 7.4 rejects the class | DRIFT (F7) |
| Plan iteration 2: research gate attests a research phase | written outside this skill | DRIFT (superseded above) |

## Recommendations

1. (High) Apply only the owner's five digest replacements, all-or-nothing, and verify 102/102 and 98/98 afterwards.
2. (High) Route the two wrong music-bed quotes and the avatar description to the owner; any PROVENANCE edit changes the five replacement values and requires a re-plan.
3. (High) Review all 67 decoded frames of `console.mkv`; scan all 104 added files plus the lane's added governance lines.
4. (Medium) Declare Step 7.4 and Step 7.6 as disclosed seal skips under `governance`, with a test that both CHANGELOG files are unchanged.
5. (Medium) Record retained-asset statuses per path; never count an absent file as verified.

## Updated Knowledge

Recorded in `docs/SHADOW_GENOME.md` (SG Event 2026-12-03, research for PR #680): a media kit's checksum manifests were written before its provenance prose was final, and the prose itself quoted an abbreviated digest from the wrong file. Generate manifests last, and check every quoted digest, full or abbreviated, against bytes.

---

_Research complete. Findings are advisory - implementation decisions remain with the Governor._
