# Plan: PR #680 v6.0.13 Marketing Kit manifest correction and media qualification (GH #673)

**change_class**: governance
**doc_tier**: minimal
**doc_tier_rationale**: docs and media package only; no product code, no new terms, no contracted behaviour
**iteration**: 2
**Risk Grade**: L2 (no runtime code; corrects integrity manifests of a public media package and gates its merge on privacy and rights evidence)
**Version disposition**: version-not-applicable. `governance` is the non-release class: the installed `/qor-substantiate` (Qor-logic 0.176.1, paragraph "Non-release (GH #282)") skips the Step 7.5 version bump, the CHANGELOG stamp that depends on it, and the Step 9.5.5 tag. No version file, CHANGELOG or tag changes; consistent with LD9.
**Baseline**: draft PR #680 head `0b46e41c10fc5ea6c6912d7e6908d8b799ea65ee` (branch `feat/673-v6013-marketing-kit`, worktree `.failsafe/worktrees/pr680`), merge-base with main `26c1161adc440c00ee29c6b053bb5953d27e8a38`; current main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`. Lane commits so far: plan iteration 1 `220b6f78`, audit iteration 1 VETO `c2e5b445` (provisional ledger `#969`).
**Issues**: #673 (media), PR #680
**Source of the correction**: owner PR comment 7365667842 (2026-12-02, "Full committed byte-inventory closure").
**Research gate**: `.qor/gates/2026-12-03T0325-3a18dd/research.json` (sha256 `efc41c9e604670dac2eb29498630a87b691928b3ffc201d4f51212c4f070387b`), written by the Governor after the iteration-1 VETO from the recon recorded below and in iteration 1 (six questions, six findings, sources listed). It is not a separate `/qor-research` brief; it closes audit ground V6 without a gate override, and no `gate_override` event was emitted.

## Iteration history

Iteration 1 (`.failsafe/governance/evidence/issue-673/plan-iter1.md`, sha256 `830a119783e59b5b22edf225f43258cc995a6674c928040e81a231e3608ca828`) was vetoed by audit `#969` (report `.failsafe/governance/evidence/issue-673/AUDIT-PR680-PLAN-iter1.md`). The auditor confirmed every LD1 digest, line number and size. Disposition:

- **V1** (`console.mkv` is variable frame rate; 1 fps review skips most frames) -> LD4 records its stream facts (67 decoded frames, pts 16.874-42.468 s, 1/1000 time base); LD5 reviews all 67 frames at full resolution with `-fps_mode passthrough`.
- **V2** (scan scope 102, not 104; initials missing from the identifier set; no owner disposition for the known avatar description) -> LD5 scans all 104 added files plus this lane's committed governance text and any retained copy; the scratchpad-only identifier set includes the owner's initials; Owner-only item 4 covers the avatar description in `PROVENANCE.md` section 3 (line 27).
- **V3** (wrong music-bed digest abbreviation in both PROVENANCE files undetected) -> LD3 audits every full and abbreviated digest quoted in the kit markdown (37 quotes, measured); Owner-only item 5 covers `PROVENANCE.md` line 53 and `alt-signedout/PROVENANCE.md` line 36, with the manifest consequence stated.
- **V4** (edit script could write partially and did not check whole-file pre-digests) -> LD2 rewritten: both pre-digests asserted, both outputs built and checked in memory, then both written, then re-hashed.
- **V5** (`hotfix` triggers a version bump and tag at seal) -> `change_class: governance`, version disposition above.
- **V6** (missing research gate bypassed without an override event) -> research gate written for the session (header); plan gate re-emitted as iteration 2.
- **V7** (`.qor/session/current` conflict undeclared; LD7 no-conflict claim wrong) -> LD7 lists the four measured conflicts and the resolution of each; Phase 3 Affected Files lists them.
- **Notes**: N1 -> option (b) recorded verbatim as "listed, not verified", option (c) accepts byte-identical digests only, and LD6 names the tool that established the music-bed match; N2 -> the 6 dB cue-versus-gap rule is replaced by a take-envelope correlation that cannot pass without the selected narration take at the cued time (LD4); N3 -> the `C:\dev\...` working paths in both `cues.json`, both `picks*.json` and both edit-decision lists are listed in the privacy evidence (LD5).

## Open Questions

None blocking the audit. Owner-dependent items are listed under Owner-only items; the phases define what happens for each answer.

## Owner decisions

1. Owner directive (2026-12-02, chat): continue PR #680 through the native SHIELD lifecycle with the exact correction recorded in comment 7365667842; sequence (1) native plan and independent audit, (2) apply only the five manifest line replacements, (3) verify all 102 committed entries against the corrected manifests, (4) complete audiovisual, privacy and retained-asset qualification (rights and disclosure acceptance is an owner item; prepare evidence only), (5) reconcile with current main, exact-head qualification, substantiate, (6) advance to merge admission without any external publication. Do not regenerate media unnecessarily, open new issues or PRs, or weaken governance requirements. Other worktrees under `.failsafe/worktrees/` are not touched.
2. The design is fixed by directive 1 and the comment; the collaborative design dialogue (skill Step 1) is satisfied by the owner's written correction. No alternative design is proposed.

## Recon (2026-12-02 and 2026-12-03, read-only, at `0b46e41c` unless stated)

- **Branch content**: 104 added files, all under `docs/marketing/` (103 under `docs/marketing/failsafe-v6.0.13/` plus `docs/marketing/README.md`). The PR head touches no governance file. Main has no `docs/marketing/` tree.
- **Byte storage**: the kit `.gitattributes` is `* -text`, so working-tree bytes equal blob bytes despite `core.autocrlf=true`. Both manifests are LF-only, end in one LF, 102 and 108 lines.
- **Root cause**: the manifests were written in `3ec3b1f6`; `8818c869` and `0b46e41c` then edited the status lines of `PROVENANCE.md` and `alt-signedout/PROVENANCE.md` (2 lines each) without refreshing the manifests. At `3ec3b1f6` the two provenance files hash to exactly the manifest digests (`8edffb19...`, `e41e6e5a...`). No other file cites the stale digests or either manifest digest.
- **Independent recomputation** (scratchpad `pr680_verify.py`, sha256 `7cc06001c23ad584e9057448e9174569812abd59ebcba8ed979c6346b21a33e8`; exact blob bytes via `git cat-file blob`, plus working-tree equality): `SHA256SUMS.txt` 102 entries, 100 match, 2 mismatch (line 5 `PROVENANCE.md` actual `585575b7...`, line 12 `alt-signedout/PROVENANCE.md` actual `0c4e0ff2...`). `SHA256SUMS-full-deliverable.txt` 108 entries: 98 committed paths (96 match, the same 2 mismatch at lines 4 and 8) and 10 retained paths. Original manifest digests `317651bf...ba0` and `5bea6564...411` reproduced; the virtual five-line correction yields `ca62469c...b55c` and `5843fb3b...e70`, the comment's figures exactly (confirmed independently by the auditor). The ten retained digests in `RETAINED-OUTSIDE-GIT.md` equal the ten retained full-manifest rows.
- **Digests quoted in kit markdown** (scratchpad `pr680_md_digests.py`): 37 quotes in `PROVENANCE.md` and `alt-signedout/PROVENANCE.md`. 27 equal kit bytes or manifest rows (25 full, 2 abbreviated: the narrator voice `e3d0b639...afead17f6` in both files). 8 are external references, all verified: the VSIX `84d64b91...` (both files, line 10) equals the row in `.failsafe/governance/evidence/v6013-release/published/SHA256SUMS.txt` on main (a record match, not a byte check); `statewright-handoff.js` `70313f48...` (both files, line 11) equals the blob `FailSafe/extension/src/roadmap/ui/modules/statewright-handoff.js` at tag `v6.0.13`; the logos `74d5e8c6...` and `c0141a60...` (`PROVENANCE.md` line 46, `alt-signedout/PROVENANCE.md` line 29) equal the blobs of `FailSafe/extension/assets/release-branding/source-failsafe-studio.png` and `source-mythologiq-studio.webp` at `v6.0.13`. 2 are wrong: the music bed is quoted as `a3079284...14e3b` at `PROVENANCE.md` line 53 and `alt-signedout/PROVENANCE.md` line 36; the actual and manifest digest ends `d5282` (`14e3b` is the tail of the `VO_N6_m3-take1.wav` digest).
- **Retained assets on this machine**: `_work/v6013-demo/deliver/` (named in `RETAINED-OUTSIDE-GIT.md`) does not exist in the main checkout. A file-name search across `C:\dev`, the user profile (AppData excluded except the temporary folder), `C:\LocalAI` and `D:\` was complete; a search of the same roots by the exact sizes 33141130, 18516716 and 17803916 bytes hit its 590 s limit with no match (incomplete, not proof of absence). Found one: `MUSIC_bed_takeC.wav` in the v6.0.12 local kit copy `.local-docs/marketing/failsafe-v6.0.12/audio/music-candidates/` (33408044 bytes; SHA-256 by Git for Windows `sha256sum` equals the manifest row `a3079284...d5282`). The other nine (take1 `vscode.mkv`; both mix export sets: 2 `manifest.json`, 2 `master.wav`, 4 stems) were not found.
- **Media streams** (`ffprobe`, `-count_frames`): main MP4 H.264 1920x1080 30/1, 1929 frames, AAC 48 kHz stereo, 64.300 s; alt MP4 1920x1080, 1855 frames, 61.833 s; both carry container tag `title=FailSafe v6.0.13: Open Statewright run history from FailSafe`. `source/captures/take1/console.mkv` H.264 1920x1188, variable frame rate (nominal 30/1, time base 1/1000), 67 decoded frames, first pts 16.874 s, last pts 42.468 s, no audio, no container duration. `statewright-runs-signedin-redacted.mkv` H.264 1880x870, 600 decoded frames, 20.000 s, no audio. Main SRT 12 cues, alt SRT 10 cues.
- **Governance**: `governance-health --profile skill-entry` all OK; `workspace_fragility_check` `fragility=high action=branch_only` (pre-anchor residuals, 60 active branches; this plan is branch-only). Ledger: branch tip after the audit `#969` (provisional), main tip `#1055`. `git merge-tree --write-tree --name-only c2e5b445 origin/main` -> conflicts in `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`. PR #680 checks at `0b46e41c`: 13 of 13 SUCCESS, draft, MERGEABLE.

## Locked decisions

- **LD1 (exactly five line replacements)**: only the first 64 characters (the digest) of these lines change; path text, separators (`  ./` in the full manifest, ` *` in the committed manifest), line count, LF endings and the final LF are preserved, so byte sizes stay 11637 and 10462.

| File | Line | Path | Old digest | New digest |
|---|---|---|---|---|
| `SHA256SUMS-full-deliverable.txt` | 4 | `PROVENANCE.md` (written after `  ./`) | `8edffb19667327560adca535f8255869c8830f04bd90f4a35e0273ad0c805a9e` | `585575b7b8e87fbce62f56c25e050befac932b00b50020bccac72670f5cbd5b3` |
| `SHA256SUMS-full-deliverable.txt` | 8 | `alt-signedout/PROVENANCE.md` (written after `  ./`) | `e41e6e5a4a6b4bfd5b569e4830e33635111a4501c926411a44b1390769daa28f` | `0c4e0ff236b705ab44b52e4ee9547f7bed5fbae7e5c9b975c1bb43caebe959d5` |
| `SHA256SUMS.txt` | 5 | `PROVENANCE.md` | `8edffb19667327560adca535f8255869c8830f04bd90f4a35e0273ad0c805a9e` | `585575b7b8e87fbce62f56c25e050befac932b00b50020bccac72670f5cbd5b3` |
| `SHA256SUMS.txt` | 8 | `SHA256SUMS-full-deliverable.txt` | `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0` | `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` |
| `SHA256SUMS.txt` | 12 | `alt-signedout/PROVENANCE.md` | `e41e6e5a4a6b4bfd5b569e4830e33635111a4501c926411a44b1390769daa28f` | `0c4e0ff236b705ab44b52e4ee9547f7bed5fbae7e5c9b975c1bb43caebe959d5` |

  Resulting file digests: `SHA256SUMS-full-deliverable.txt` `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0` -> `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c`; `SHA256SUMS.txt` `5bea65646321df8d5f991d39f5044d39360dc78e6cafaf52584f6ac6dad89411` -> `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`. Evidence (each `grep -n` prints the line number of the stale digest): `git show 0b46e41c:docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt | grep -n '^8edffb19'` -> `5:`; `git show 0b46e41c:docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt | grep -n '^317651bf'` -> `8:`; `git show 0b46e41c:docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt | grep -n '^e41e6e5a'` -> `12:`; `git show 0b46e41c:docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt | grep -n '^8edffb19'` -> `4:`; `git show 0b46e41c:docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt | grep -n '^e41e6e5a'` -> `8:`.
  These values hold only while both PROVENANCE files keep their `0b46e41c` bytes. If the owner authorises any edit to either PROVENANCE file (Owner-only items 4 and 5), that file's digest changes, so the new digests in rows 1, 2, 3 and 5 above, the full-manifest digest in row 4 and both resulting file digests all change; the plan then returns to `/qor-plan` with recomputed values and a new audit before any write.
- **LD2 (application method, all-or-nothing)**: a scratchpad Python script run with `python -I` performs, in order, with no write until step 6:
  1. read both manifests as bytes; assert the full manifest SHA-256 is `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0` and the committed manifest SHA-256 is `5bea65646321df8d5f991d39f5044d39360dc78e6cafaf52584f6ac6dad89411`;
  2. assert neither contains CR and each ends with exactly one LF, with 108 and 102 lines;
  3. assert each LD1 target line's first 64 characters equal its Old digest and its 65th character onward is unchanged path text;
  4. build the corrected full manifest in memory; assert its SHA-256 is `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c`, its size 11637 and that exactly lines 4 and 8 differ;
  5. build the corrected committed manifest in memory using that digest for line 8; assert its SHA-256 is `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`, its size 10462 and that exactly lines 5, 8 and 12 differ;
  6. only now write both files (each to a temporary file in the same directory, then `os.replace`), then re-read and re-hash both from disk and assert the two expected digests.
  Any failed assertion in steps 1-5 exits non-zero with nothing written. A failure in step 6 is reported and resolved with `git checkout -- <both manifests>` before anything else. No other kit file changes; `PROVENANCE.md`, media, sources and `RETAINED-OUTSIDE-GIT.md` are untouched, and no media is regenerated.
- **LD3 (verification scope)**: after the edit, every one of the 102 committed-manifest entries is checked against the exact blob bytes at the new commit and the working tree (102/102 required, including line 8 against the committed corrected full manifest). The 108 full-deliverable entries split into 98 committed paths (98/98 required) and 10 retained paths, reported per path as `match`, `mismatch` or `absent` (LD6). The verifier also asserts that the committed-manifest path set equals the tracked kit file set minus `SHA256SUMS.txt` and that the ten retained rows in `RETAINED-OUTSIDE-GIT.md` equal the full-manifest rows for those paths. The markdown digest audit is re-run at the new commit and must give exactly the recon classification: 27 internal matches, 8 verified external references, 2 known-wrong music-bed abbreviations (Owner-only item 5). Any other unmatched or newly wrong quote fails the check.
- **LD4 (audiovisual qualification, evidence only)**: on both complete videos (main and `alt-signedout/`) and both committed captures. A failure is recorded and routed back to `/qor-plan`; nothing is re-encoded in this plan.
  - Streams: `ffprobe -count_frames` values equal the recon values: main MP4 1929 frames and 64.300 s, alt MP4 1855 frames and 61.833 s, both 1920x1080 30/1 with AAC 48 kHz stereo and duration equal to frames/30 within one frame; `console.mkv` 1920x1188, 67 decoded frames, first pts 16.874 s, last pts 42.468 s, no audio stream; redacted clip 1880x870, 600 decoded frames, 20.000 s, no audio stream.
  - Integrity: `ffmpeg -v error -xerror -i <file> -f null -` exits 0 with empty stderr for all four files.
  - Loudness and clipping: `ffmpeg -i <mp4> -af ebur128=peak=true -f null -` integrated loudness within -16.0 +/- 1.0 LUFS and true peak at most -1.0 dBTP (PROVENANCE records -16.1 LUFS, -1.1 dBTP main and -16.0 LUFS, -1.1 dBTP alt); `astats` reports no sample at 0 dBFS and DC offset at most 0.001.
  - Caption timing and text: each SRT parses, cues are numbered 1..N without gaps, times are monotonic and non-overlapping and end before the video's duration; the concatenated cue text of each narration line equals that line's `text` in `source/mix/cues.json` (main) or `alt-signedout/mix/cues.json` (alt) after whitespace normalisation; each line's first cue starts and last cue ends within 0.30 s of the line's `start` and `start + seconds`.
  - Audio-to-caption synchronisation: for each narration line, the selected take named by `take` in that `cues.json` (committed under `source/narration/selected-signedin/` or `selected-signedout/`) and the MP4 audio over `[start - 0.5, start + seconds + 0.5]` are decoded to mono 8 kHz with `ffmpeg`, reduced to 10 ms RMS envelopes in Python, mean-removed, and cross-correlated over lags of -0.30 to +0.30 s. Pass: the normalised correlation peak is at least 0.60 and its lag is within 0.05 s of the `start` in `cues.json`. This replaces the iteration-1 6 dB cue-versus-gap rule: the music bed alone cannot produce a correlation peak with the specific take's speech envelope at the right lag, so short music-filled gaps cannot cause a false pass. Positive control: the same take offset by 0.5 s must fail.
  - Transcription: the committed `qa-transcription.json` files are compared word by word with the captions after normalising the documented homophones of "Statewright"; `transcript.md` narration text equals the caption text in order.
  - Thumbnail: `thumbnail.png` and the alt thumbnail are 1920x1080; SSIM against the film frame at the timestamp PROVENANCE names (main 35.0 s, alt 35.5 s) is at least 0.95 (ffmpeg `ssim`); PNG chunks are listed and contain no `tEXt`, `zTXt`, `iTXt` or `eXIf` chunk carrying identifiers.
  - Human playback (owner): Owner-only item 3.
- **LD5 (privacy review, evidence only)**: a defect found here stops the lifecycle and returns to `/qor-plan`; no redaction, re-encode or text change is made under this plan.
  - Frame review: both complete videos at 2 fps as full-resolution PNG frames inspected individually (main 129, alt 124), plus every scene boundary from both edit-decision lists at 10 fps for +/-0.5 s; `console.mkv`: all 67 decoded frames at full resolution, extracted with `-fps_mode passthrough` so none is dropped or duplicated, which includes every `events.json` step and the new-tab frames after the film's cut at source 38.283 s; the redacted Statewright clip: frame 0, frame 599 and 1 fps at full resolution.
  - Statewright segment, targeted: for every frame of film 37.47-55.87 s (main), the covered header box (the account-name and avatar area, located from clip frame 0) has a pixel standard deviation at most 1.0 and differs from the header colour by at most 4 levels; the same check on all 600 frames of the redacted clip; the alt cut's Statewright segment (signed-out Log in page) is inspected at 2 fps for any prefilled account field.
  - Text and binary scan scope: all 104 files the branch adds (the 103 kit files including `SHA256SUMS.txt`, plus `docs/marketing/README.md`), every governance file this lane commits (plan, evidence, gates), and any retained copy present. Raw bytes are searched case-insensitively in ASCII/UTF-8 and UTF-16LE for the owner identifier set: full name and its parts, every known email, GitHub login variants, Windows user name, machine name, `C:\Users\` paths; the owner's initials are searched case-sensitively as a standalone token in text files and in every metadata chunk of binary files. The pattern list lives only in a scratchpad script and is never committed; evidence reports per-file counts and line numbers, never the patterns. A positive control (a synthetic token planted in a temporary file in ASCII and UTF-16LE) must be detected before results count. Two hit classes are expected and pre-declared: the avatar description in `PROVENANCE.md` section 3 (line 27), routed to Owner-only item 4; and the three `C:\Users\` paths at lines 54, 80 and 106 of `source/music/music-generation-log-redacted.json`, whose user-name segment is a 6-character redaction marker (measured 2026-12-03: not equal to the Windows user name), which the evidence records as already redacted. Any other hit stops the lifecycle.
  - Working paths: absolute `C:\dev\...` paths (organisation directory, no user name) occur in 14 kit files (measured with `git grep -c -i` at `0b46e41c`): both `cues.json`, both edit-decision lists, `source/narration/picks.json`, `source/narration/picks-signedout.json`, `source/music/music-generation-log-redacted.json`, `source/rig/launch-6013.ps1`, `source/rig/lib.cjs`, `source/rig/open-console.cmd`, `source/rig/prep-6013.ps1`, `source/tools/build_6013.py`, `source/tools/run_narration.sh` and `source/tools/run_narration_n5v2.sh`. Each occurrence is listed with file and line in the privacy evidence.
  - Metadata: `ffprobe -show_format -show_streams` tags for every MP4, MKV and WAV; a RIFF chunk listing (`LIST/INFO`, `bext`, `iXML`) for every WAV; PNG chunk listing for every PNG; the font is third-party (OFL) and is checked only for owner identifiers. The only permitted container text is the title tag and encoder strings.
- **LD6 (retained assets)**: each of the ten paths is verified by size and SHA-256 against `RETAINED-OUTSIDE-GIT.md` from any local copy, without moving or modifying it, by a scratchpad `python -I` checker that takes explicit (manifest path, local file) pairs, cross-checked with Git for Windows `sha256sum`; the evidence names both tools per path. Present today: `source/music/MUSIC_bed_takeC.wav` (match, from the v6.0.12 local kit copy). Absent today: the other nine. Absent files are not regenerated (directive 1). The owner chooses one disposition (Owner-only item 2); the evidence records option (b) verbatim as "listed, not verified" in `RETAINED-ASSETS.md` and `MERGE-ADMISSION.md`. The committed manifests and `RETAINED-OUTSIDE-GIT.md` are not changed for any disposition.
- **LD7 (ledger coordination and reconciliation)**: plan commits carry no ledger entry (precedent: `git show --stat 03f9343d` -> plan file plus gate script only). The audit, implement and seal entries are appended on this branch after its tip, with provisional numbers (`#969` onward) that collide with main's `#969`-`#1055`. At Phase 3 the branch merges current `origin/main`. Measured at `c2e5b445` (`git merge-tree --write-tree --name-only c2e5b445 origin/main`), four files conflict, resolved as follows:
  - `docs/META_LEDGER.md`: main's side taken whole, then this lane's entries re-appended after main's tip with unchanged decision text and content hashes, new numbers and recomputed previous and chain hashes;
  - `docs/SHADOW_GENOME.md`: main's side taken whole, then this lane's Failure Entries re-appended after main's last entry with new numbers and updated cited ledger numbers;
  - `.qor/session/current`: this branch's active-session value is kept (the session that owns this lane's gates; precedent: in `a1922f6b` the merged blob equals its first parent's), and `docs/PROCESS_SHADOW_GENOME.md` is resolved like the Shadow Genome if it conflicts by then;
  - `.agent/staging/AUDIT_REPORT.md`: this lane's latest audit text is kept; main's audit reports stay in main's own evidence folders, and this lane's canonical copies are `.failsafe/governance/evidence/issue-673/AUDIT-PR680-PLAN-iterN.md`.
  The re-chain is recorded in `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN.md` with the originals in `branch-local/*.appended` (precedent: `git log -1 --format=%s a1922f6b` -> `merge(main): take #739 (33e8262b) and re-chain #731 governance entries after it (LD8 round 2)`; format of `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`). Any further conflict found at merge time is resolved by the same rule for its file class and listed in the merge commit message. If main moves again before merge, a round-2 re-chain follows the same format. No entry belonging to another lane is edited.
- **LD8 (push and CI discipline)**: one push after Phase 3 reconciliation and local validation (not after each commit); the PR stays draft until the seal; exact-head CI on that pushed head must show every required check SUCCESS (today's 13: CodeQL and its three Analyze legs, Compile and lint on ubuntu/windows/macos, Dependency Review, Semgrep, Full Test Suite, two `standards`, verify-vsix-guardrails). A failed workflow is re-run at most once; a second failure is reproduced locally. No `ci:full` label, no `workflow_dispatch`.
- **LD9 (no publication, no release)**: nothing is posted to a website, marketplace, social account or README link; no version bump, CHANGELOG stamp, tag or release (version disposition above); the only GitHub writes are the single branch push and PR evidence comments at merge admission.

## Phase 1: manifest correction and full inventory verification

### Affected Files

- `docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt` - lines 4 and 8, digest only (LD1)
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt` - lines 5, 8 and 12, digest only (LD1)
- `.failsafe/governance/evidence/issue-673/MANIFEST-VERIFICATION.md` - NEW: before/after digests, per-manifest counts, markdown digest audit, retained-path statuses, verifier sha256

### Unit Tests

- `scratchpad/pr680_verify.py` (not committed) - before the edit, `--corrected` reproduces `ca62469c...` and `5843fb3b...` from `0b46e41c` bytes; after the edit, against the new commit, exit 0 with `SHA256SUMS.txt: committed_match=102 committed_mismatch=0` and `SHA256SUMS-full-deliverable.txt: committed_match=98 committed_mismatch=0`.
- Negative control: the verifier on a temporary copy of the kit with one byte flipped in one listed file returns exit 1 and names exactly that path.
- Edit script (LD2): run against a temporary copy whose full manifest has one extra byte, it exits non-zero at step 1 and both files in the copy are byte-identical afterwards; run against a temporary copy with one target digest altered, it exits non-zero at step 3 with both files unchanged.
- `scratchpad/pr680_md_digests.py` - at the new commit, reports exactly 27 internal matches, 8 external references (each re-verified as in Recon) and the 2 known-wrong abbreviations; on a temporary markdown file containing one altered full digest it reports that quote as UNKNOWN.

### Changes

Apply LD1 with the LD2 script; commit both manifests and the evidence file in one commit `fix(media #673): refresh two stale provenance digests in the kit manifests`.

## Phase 2: audiovisual, privacy and retained-asset qualification

### Affected Files

- `.failsafe/governance/evidence/issue-673/AV-QUALIFICATION.md` - NEW: LD4 command lines, measured values against thresholds, per-check PASS/FAIL
- `.failsafe/governance/evidence/issue-673/PRIVACY-REVIEW.md` - NEW: LD5 frame counts reviewed per file, uniformity statistics, scan counts per file (no patterns), working-path list, metadata listing
- `.failsafe/governance/evidence/issue-673/RETAINED-ASSETS.md` - NEW: LD6 per-path size, digest, status, tool and location class (no personal paths)
- `.failsafe/governance/evidence/issue-673/OWNER-ACCEPTANCE.md` - NEW: Owner-only items 1-5 prepared with the facts each rests on (music ACE-Step 1.5 MIT bed, Qwen3 Apache-2.0 synthetic voice with AI watermark, DM Sans OFL, Statewright page from the owner's account, recorded from the published Marketplace build; the avatar description and music-bed abbreviation locations with the LD1 consequence of any edit)

### Unit Tests

- Caption timing checker (scratchpad, `python -I`): per-cue PASS on the committed SRT and `cues.json`; a temporary SRT with one cue shifted by 0.5 s is reported out of tolerance.
- Envelope-correlation checker (scratchpad): per-line PASS on the committed MP4 and takes; the same take offset by 0.5 s fails (lag outside 0.05 s).
- Redaction-uniformity checker (scratchpad): max std at most 1.0 for the covered box on the committed clip; a temporary frame with a 10-pixel patch of different colour inside the box fails.
- Identifier scanner (scratchpad): detects the planted synthetic token in ASCII and UTF-16LE in a temporary file before scanning; reports the pre-declared `PROVENANCE.md` line-27 hit and no other.
- Frame extraction: the `console.mkv` extraction produces exactly 67 PNG files whose count equals `nb_read_frames`.
- Loudness and decode checks: exact `ffmpeg` commands of LD4 with exit codes and parsed values recorded.

### Changes

Run LD4, LD5 and LD6; write the four evidence files; commit `evidence(media #673): audiovisual, privacy and retained-asset qualification`. Evidence files contain no owner identifiers (including the initials) and no absolute user-profile paths.

## Phase 3: reconciliation, exact-head qualification, seal and merge admission

### Affected Files

- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` - merge of `origin/main`; this lane's entries re-chained after main's tip (LD7)
- `docs/PROCESS_SHADOW_GENOME.md` - only if it conflicts at merge time; resolved as the Shadow Genome (LD7)
- `.qor/session/current` - merge conflict; this branch's active-session value kept (LD7)
- `.agent/staging/AUDIT_REPORT.md` - merge conflict; this lane's latest audit text kept (LD7)
- `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN.md` and `branch-local/*.appended` - NEW (LD7)
- `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` - seal refresh ("Last Reviewed", evidence folder `issue-673` registered) per repository rule
- `.failsafe/governance/evidence/issue-673/MERGE-ADMISSION.md` - NEW: evidence package

### Unit Tests

- After the merge and re-chain: `qor-logic verify-ledger --post-anchor --boundary 382` prints `post-anchor clean (boundary=#382)` and `npm run governance:ledger-fork` reports no fork.
- After the merge: the Phase 1 verifier and markdown digest audit re-run at the merged head give 102/102, 98/98 and the same 27/8/2 classification (the merge must not alter kit bytes).
- `npm run test:node` (in `FailSafe/extension`) passes at the merged head before the push.
- `/qor-substantiate` under `change_class: governance` records the version step as version-not-applicable and creates no tag (`git tag --points-at HEAD` empty after the seal commit).

### Changes

Merge `origin/main` (commit `merge(main): take <sha> and re-chain #673 governance entries after it`), resolve per LD7, run local validation, push once, wait for exact-head CI (LD8), run `/qor-substantiate` and commit the seal, then assemble `MERGE-ADMISSION.md`: head sha, CI run links and conclusions, manifest and markdown-digest verification results, AV and privacy evidence digests, retained-asset statuses with the owner's chosen disposition, ledger numbers after re-chain, and the owner-only items still open. The PR stays draft; marking it ready and merging are owner actions.

## Owner-only items

1. **Distribution rights and disclosure acceptance**: confirm the rights basis (synthetic voice, generated music bed, OFL font, footage of the owner's own Statewright account page and of FailSafe) and accept the AI-generated-audio disclosure wording in `DESCRIPTION.md` and `PROVENANCE.md`. Prepared evidence only; the agent does not accept on the owner's behalf.
2. **Retained assets (nine absent on this machine)**: choose (a) supply the location of the original `_work/v6013-demo/deliver/` files for SHA-256 verification; (b) accept them as "listed, not verified", recorded verbatim in the evidence; or (c) authorise rebuilding the eight rebuildable mix exports, accepted only if each rebuild is byte-identical to its listed SHA-256 (`vscode.mkv` is not rebuildable). Under (c) any non-identical rebuild is discarded and the path stays "listed, not verified".
3. **Playback acceptance**: a watch-and-listen pass of both MP4s at normal speed with captions on; the evidence lists the files and digests to play.
4. **Avatar description in `PROVENANCE.md` section 3 (line 27)**: the committed text names the content of the covered avatar. Choose (a) accept as written, or (b) authorise a wording change. Under (b) the `PROVENANCE.md` digest changes, which changes the LD1 values (LD1 consequence paragraph): the plan returns to `/qor-plan` with recomputed digests and a new audit before any write.
5. **Wrong music-bed digest abbreviation at `PROVENANCE.md` line 53 and `alt-signedout/PROVENANCE.md` line 36** (quoted ending `14e3b`; actual ending `d5282`): choose (a) accept as is, recorded as a known provenance erratum in the evidence, or (b) authorise correcting both abbreviations. Under (b) both PROVENANCE digests change, with the same LD1 consequence. Items 4 and 5 may be answered together so that one re-plan covers both.
6. **Merge GO**: marking PR #680 ready for review and merging. Any website, marketplace, social or README publication remains separately unauthorised.

## Definition of Done

### Deliverable: corrected kit manifests

- **D1**: both manifests describe the committed bytes exactly; only the five LD1 lines differ from `0b46e41c`.
- **D2**: `git diff 0b46e41c -- docs/marketing` shows exactly five changed lines in two files; file digests `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` and `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`; sizes 11637 and 10462 bytes.
- **D3**: implement entry on this branch (re-chained per LD7); `MANIFEST-VERIFICATION.md` committed.
- **D4**: verifier 102/102 and 98/98 at the implement commit and at the merged head; markdown digest audit 27/8/2; the verifier, edit-script and digest-audit negative controls fail as specified.

### Deliverable: qualification evidence

- **D1**: AV, privacy and retained-asset facts are measured, not asserted.
- **D2**: four evidence files under `.failsafe/governance/evidence/issue-673/`, free of owner identifiers.
- **D3**: evidence registered in `docs/GOVERNANCE_INDEX.md` at seal.
- **D4**: every LD4 and LD5 check PASS with its positive control detected; all 67 `console.mkv` frames reviewed; LD6 statuses recorded for all ten paths.

### Deliverable: merge admission

- **D1**: the PR head is reconciled with current main, sealed as a non-release governance cycle, and CI-qualified at its exact head.
- **D2**: merged head contains main; kit bytes unchanged by the merge; no tag created.
- **D3**: seal entry; `verify-ledger --post-anchor --boundary 382` clean; `governance:ledger-fork` clean; `MERGE-ADMISSION.md` committed.
- **D4**: exact-head CI all required checks SUCCESS on the pushed head.

## Feature Inventory Touches

None. The plan touches no `src/` path and no user-touchable feature (docs and media only).

## CI Commands

- `python -I pr680_verify.py <worktree> HEAD` (scratchpad verifier; 102/102 and 98/98 committed matches)
- `python -I pr680_md_digests.py <worktree> HEAD` (scratchpad markdown digest audit; 27/8/2)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md`
- `qor-logic governance-health --profile skill-entry`
- `qor-logic verify-ledger --post-anchor --boundary 382`
- `npm run governance:ledger-fork` (in `FailSafe/extension`)
- `npm run test:node` (in `FailSafe/extension`)
- exact-head CI on PR #680
