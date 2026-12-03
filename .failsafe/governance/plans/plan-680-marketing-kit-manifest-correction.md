# Plan: PR #680 v6.0.13 Marketing Kit manifest correction and media qualification (GH #673)

**change_class**: hotfix
**doc_tier**: minimal
**doc_tier_rationale**: docs and media package only; no product code, no new terms, no contracted behaviour
**iteration**: 1
**Risk Grade**: L2 (no runtime code; corrects integrity manifests of a public media package and gates its merge on privacy and rights evidence)
**Baseline**: draft PR #680 head `0b46e41c10fc5ea6c6912d7e6908d8b799ea65ee` (branch `feat/673-v6013-marketing-kit`, worktree `.failsafe/worktrees/pr680`), merge-base with main `26c1161adc440c00ee29c6b053bb5953d27e8a38`; current main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`.
**Issues**: #673 (media), PR #680
**Source of the correction**: owner PR comment 7365667842 (2026-12-02, "Full committed byte-inventory closure").

## Open Questions

None blocking the audit. Two items depend on the owner and are recorded under Owner-only items (retained-asset availability, rights and disclosure acceptance); the plan's phases define what happens for each answer.

## Owner decisions

1. Owner directive (2026-12-02, chat): continue PR #680 through the native SHIELD lifecycle with the exact correction recorded in comment 7365667842; sequence (1) native plan and independent audit, (2) apply only the five manifest line replacements, (3) verify all 102 committed entries against the corrected manifests, (4) complete audiovisual, privacy and retained-asset qualification (rights and disclosure acceptance is an owner item; prepare evidence only), (5) reconcile with current main, exact-head qualification, substantiate, (6) advance to merge admission without any external publication. Do not regenerate media unnecessarily, open new issues or PRs, or weaken governance requirements. Other worktrees under `.failsafe/worktrees/` are not touched.
2. The design is fixed by directive 1 and the comment; the collaborative design dialogue (skill Step 1) is satisfied by the owner's written correction. No alternative design is proposed.

## Recon (2026-12-02, read-only, at `0b46e41c`)

- **Branch content**: 104 added files, all under `docs/marketing/` (`git diff --name-status 26c1161a...0b46e41c` -> 103 paths under `docs/marketing/failsafe-v6.0.13/` plus `docs/marketing/README.md`). No governance file is touched by the branch. `git merge-tree --write-tree 0b46e41c ad94b9dd` -> clean (no conflicts). Main has no `docs/marketing/` tree.
- **Byte storage**: `git show 0b46e41c:docs/marketing/failsafe-v6.0.13/.gitattributes` -> `* -text`, so working-tree bytes equal blob bytes despite `core.autocrlf=true`. Both manifests are LF-only, end in one LF, 102 and 108 lines (`wc -l`).
- **Root cause**: `git log --format='%h %s' -- PROVENANCE.md alt-signedout/PROVENANCE.md SHA256SUMS*.txt` -> the manifests were written in `3ec3b1f6`; `8818c869` and `0b46e41c` then edited the status lines of `PROVENANCE.md` and `alt-signedout/PROVENANCE.md` (2 lines each) without refreshing the manifests. At `3ec3b1f6` the two provenance files hash to exactly the manifest digests (`8edffb19...`, `e41e6e5a...`).
- **Digest references**: `git grep -n -e 317651bf -e 8edffb19 -e e41e6e5a 0b46e41c -- docs/marketing` -> only the five manifest lines below. No other file cites the stale digests or either manifest digest.
- **Independent recomputation** (scratchpad verifier, exact blob bytes via `git cat-file blob`, plus working-tree equality): `SHA256SUMS.txt` 102 entries, 100 match, 2 mismatch (line 5 `PROVENANCE.md` actual `585575b7...`, line 12 `alt-signedout/PROVENANCE.md` actual `0c4e0ff2...`). `SHA256SUMS-full-deliverable.txt` 108 entries: 98 committed paths (96 match, the same 2 mismatch at lines 4 and 8) and 10 retained-outside-Git paths. Original manifest digests `317651bf...ba0` and `5bea6564...411` reproduced. The virtual five-line correction yields `ca62469c...b55c` and `5843fb3b...e70`, the comment's figures exactly. The ten retained digests in `RETAINED-OUTSIDE-GIT.md` equal the ten matching full-manifest lines (set difference empty).
- **Retained assets on this machine**: `RETAINED-OUTSIDE-GIT.md` names `_work/v6013-demo/deliver/`; that directory does not exist in the main checkout. Searched by file name across `C:\dev`, the user profile (AppData excluded except the temporary folder), `C:\LocalAI` and `D:\` (complete); a search of the same roots by the exact byte sizes 33141130, 18516716 and 17803916 hit its 590 s time limit with no match (incomplete, so not proof of absence). Found one: `MUSIC_bed_takeC.wav` at `.local-docs/marketing/failsafe-v6.0.12/audio/music-candidates/MUSIC_bed_takeC.wav` (33408044 bytes, SHA-256 `a3079284...5282`, equal to the manifest; the kit already states it is the v6.0.12 bed). The other nine (take1 `vscode.mkv` and both mix export sets: 2 `manifest.json`, 2 `master.wav`, 4 stems) were not found.
- **Media streams** (`ffprobe`): main MP4 H.264 1920x1080 30/1, 1929 frames, AAC 48 kHz stereo, 64.300 s; alt MP4 1920x1080, 1855 frames, 61.833 s; both carry container tag `title=FailSafe v6.0.13: Open Statewright run history from FailSafe`. `source/captures/take1/console.mkv` H.264 1920x1188, no audio, container duration not recorded (N/A); `statewright-runs-signedin-redacted.mkv` H.264 1880x870, 20.000 s, no audio. Main SRT 12 cues, alt SRT 10 cues.
- **Governance**: `qor-logic governance-health --profile skill-entry` -> all OK. `workspace_fragility_check` -> `fragility=high action=branch_only` (pre-anchor ledger residuals, 60 active branches); this plan is branch-only and touches no shared surface. Branch ledger tip `### Entry #968` (v6.0.13 seal); main tip `### Entry #1055`. `qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)`; `npm run governance:ledger-fork` -> 986 entries inspected, no fork. PR #680 checks at `0b46e41c`: 13 of 13 SUCCESS, draft, MERGEABLE.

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
- **LD2 (application method)**: a scratchpad Python script run with `python -I` reads each manifest as bytes, asserts no CR, asserts each target line's current digest equals the Old digest above, replaces it, writes the bytes back, and asserts the resulting file SHA-256 equals the expected value; the full manifest is corrected first because its new digest is an input to the committed manifest. Any failed assertion stops with no write. No other file in the kit changes; `PROVENANCE.md`, media, sources and `RETAINED-OUTSIDE-GIT.md` are untouched, and no media is regenerated.
- **LD3 (verification scope)**: after the edit, every one of the 102 committed-manifest entries is checked against the exact blob bytes at the new commit and the working tree (102/102 required, including line 8 against the committed corrected full manifest). The 108 full-deliverable entries split into 98 committed paths (98/98 required) and 10 retained paths, which are checked only against local copies by size and SHA-256 and reported per path as `match`, `mismatch` or `absent`. The verifier also asserts that the set of committed-manifest paths equals the tracked kit file set minus `SHA256SUMS.txt` (no untracked or unlisted file), and that the ten retained rows in `RETAINED-OUTSIDE-GIT.md` equal the full-manifest rows for those paths. The `PROVENANCE.md` section 8 digest table is cross-checked against the manifests (informational; it lists files whose digests did not change).
- **LD4 (audiovisual qualification, evidence only)**: on both complete videos (main and `alt-signedout/`) and both committed captures. A failure is recorded and routed back to `/qor-plan`; nothing is re-encoded in this plan.
  - Streams: `ffprobe` values equal the recon values above (codec, size, frame rate, frame count, duration, audio 48 kHz stereo AAC); MP4 duration equals frames/30 within one frame.
  - Integrity: `ffmpeg -v error -xerror -i <file> -f null -` exits 0 with empty stderr; frames decoded are counted with `ffprobe -count_frames` (gives the frame count for `console.mkv`, whose container has no duration).
  - Loudness and clipping: `ffmpeg -i <mp4> -af ebur128=peak=true -f null -` integrated loudness within -16.0 +/- 1.0 LUFS and true peak at most -1.0 dBTP (PROVENANCE records -16.1 LUFS, -1.1 dBTP for the main cut); `astats` reports no sample at 0 dBFS and no DC offset beyond 0.001.
  - Captions: each SRT parses, cues are numbered 1..N without gaps, times are monotonic and non-overlapping and end before the video's duration; the concatenated cue text of each narration line equals that line's `text` in `source/mix/cues.json` (main) and `alt-signedout/mix/cues.json` (alt) after whitespace normalisation; each line's first cue starts and last cue ends within 0.30 s of that line's `start` and `start + seconds`. Audio presence: the RMS level of the MP4 audio inside every cue window exceeds the level of the nearest uncaptioned gap by at least 6 dB (ffmpeg `astats` per window). The committed `qa-transcription.json` files are compared word-by-word with the captions after normalising the documented homophones of "Statewright".
  - Transcript: `transcript.md` narration text equals the caption text in order.
  - Thumbnail: `thumbnail.png` (and alt) is 1920x1080; SSIM against the film frame at the timestamp PROVENANCE names (main 35.0 s) is at least 0.95 (ffmpeg `ssim` filter); PNG chunks are listed and contain no `tEXt`, `zTXt`, `iTXt` or `eXIf` chunk carrying identifiers.
  - Human playback (owner): a watch-and-listen pass of both MP4s at normal speed with captions on is an owner acceptance item; the evidence lists the exact files and digests to play.
- **LD5 (privacy review, evidence only)**: a defect found here stops the lifecycle and returns to `/qor-plan`; no redaction or re-encode is made under this plan.
  - Frame review density: both complete videos at 2 fps as full-resolution PNG frames inspected individually (main about 129, alt about 124), plus every scene boundary from the edit-decision lists at 10 fps for +/-0.5 s; `console.mkv` at 1 fps full resolution plus the frame at each `events.json` step; the redacted Statewright clip: frame 0, frame 599 and 1 fps at full resolution.
  - Statewright segment, targeted: for every frame of film 37.47-55.87 s (main), the covered header box (the clip's account-name and avatar area, located from frame 0) has a pixel standard deviation at most 1.0 and differs from the header colour by at most 4 levels; the same uniformity check on all 600 frames of the redacted clip; the alt cut's Statewright segment (signed-out Log in page) is inspected at 2 fps for any prefilled account field.
  - Text and binary scan: all 102 committed files and any retained file present, raw bytes searched case-insensitively in ASCII/UTF-8 and UTF-16LE for the owner identifier set (full name and its parts, every known email, GitHub login variants, Windows user name, machine name, `C:\Users\` paths). The pattern list lives only in a scratchpad script and is never committed; evidence reports counts and file paths, not the patterns. A positive control (a synthetic token planted in a temporary copy in ASCII and UTF-16LE) must be detected before results count.
  - Metadata: `ffprobe -show_format -show_streams` tags for every MP4, MKV and WAV; a RIFF chunk listing (`LIST/INFO`, `bext`, `iXML`) for every WAV; PNG chunk listing for every PNG; the font is third-party (OFL) and is checked only for owner identifiers. The only permitted container text is the title tag and encoder strings.
- **LD6 (retained assets)**: each of the ten paths is verified by size and SHA-256 against `RETAINED-OUTSIDE-GIT.md` from any local copy, without moving or modifying it. Present today: `source/music/MUSIC_bed_takeC.wav` (match, path in Recon). Absent today: the other nine. Absent files are not regenerated (directive 1, "do not regenerate media unnecessarily"); the evidence records each as `absent` and the owner chooses one disposition (Owner-only item 2). The committed manifests and `RETAINED-OUTSIDE-GIT.md` are not changed for any disposition.
- **LD7 (ledger coordination and reconciliation)**: plan commits carry no ledger entry (precedent: `git show --stat 03f9343d` -> plan file plus gate script only). The audit, implement and seal entries are appended on this branch after its tip `#968`, so they carry provisional numbers that collide with main's `#969`-`#1055`. At Phase 3 the branch merges current `origin/main` (no file conflicts expected: `git merge-tree` clean; `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` and `docs/PROCESS_SHADOW_GENOME.md` conflict only where this branch has appended), and the branch-local entries are re-appended after main's tip with unchanged decision text and content hashes, new numbers and recomputed previous and chain hashes, recorded in `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN.md` with the originals in `branch-local/*.appended` (precedent: `git log -1 --format=%s a1922f6b` -> `merge(main): take #739 (33e8262b) and re-chain #731 governance entries after it (LD8 round 2)`; format of `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`). If main moves again before merge, a round-2 re-chain follows the same format. No entry belonging to another lane is edited.
- **LD8 (push and CI discipline)**: one push after Phase 3 reconciliation and local validation (not after each commit); the PR stays draft until the seal; exact-head CI on that pushed head must show every required check SUCCESS (today's 13: CodeQL and its three Analyze legs, Compile and lint on ubuntu/windows/macos, Dependency Review, Semgrep, Full Test Suite, two `standards`, verify-vsix-guardrails). A failed workflow is re-run at most once; a second failure is reproduced locally. No `ci:full` label, no `workflow_dispatch`.
- **LD9 (no publication)**: nothing is posted to a website, marketplace, social account or README link; no release is cut; the only GitHub writes are the single branch push and PR evidence comments at merge admission.

## Phase 1: manifest correction and full inventory verification

### Affected Files

- `docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt` - lines 4 and 8, digest only (LD1)
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt` - lines 5, 8 and 12, digest only (LD1)
- `.failsafe/governance/evidence/issue-673/MANIFEST-VERIFICATION.md` - NEW: before/after digests, per-manifest counts, retained-path statuses, verifier sha256

### Unit Tests

- `scratchpad/pr680_verify.py` (not committed) - before the edit, `--corrected` reproduces `ca62469c...` and `5843fb3b...` from `0b46e41c` bytes; after the edit, against the new commit, returns exit 0 with `SHA256SUMS.txt: committed_match=102 committed_mismatch=0` and `SHA256SUMS-full-deliverable.txt: committed_match=98 committed_mismatch=0`, and reports each retained path's status.
- Negative control: the same verifier run on a temporary copy of the kit with one byte flipped in one listed file returns exit 1 and names exactly that path (proves the verifier detects mismatches).
- Edit script assertions (LD2): refuses to write if any old digest is absent, if a CR is present, or if the resulting digest differs from the expected one.

### Changes

Apply LD1 with the LD2 script; commit both manifests and the evidence file in one commit `fix(media #673): refresh two stale provenance digests in the kit manifests`.

## Phase 2: audiovisual, privacy and retained-asset qualification

### Affected Files

- `.failsafe/governance/evidence/issue-673/AV-QUALIFICATION.md` - NEW: LD4 command lines, measured values against thresholds, per-check PASS/FAIL
- `.failsafe/governance/evidence/issue-673/PRIVACY-REVIEW.md` - NEW: LD5 densities, frames reviewed, uniformity statistics, scan counts per file (no patterns), metadata listing
- `.failsafe/governance/evidence/issue-673/RETAINED-ASSETS.md` - NEW: LD6 per-path size, digest, status and location class (no personal paths)
- `.failsafe/governance/evidence/issue-673/OWNER-ACCEPTANCE.md` - NEW: rights, disclosure and playback items prepared for the owner with the facts each rests on (music ACE-Step 1.5 MIT bed, Qwen3 Apache-2.0 synthetic voice with AI watermark, DM Sans OFL, Statewright page from the owner's account, recorded from the published Marketplace build)

### Unit Tests

- Caption checker (scratchpad, `python -I`): on the committed SRT and `cues.json` returns per-cue PASS; on a temporary SRT with one cue shifted by 0.5 s it reports that cue as out of tolerance (positive control for LD4 timing).
- Redaction-uniformity checker (scratchpad): on the committed clip returns max std at most 1.0 for the covered box; on a temporary frame with a 10-pixel patch of different colour inside the box it reports a failure.
- Identifier scanner (scratchpad): detects the planted synthetic token in ASCII and UTF-16LE in a temporary file before scanning the kit (LD5 positive control).
- Loudness and decode checks: exact `ffmpeg` commands of LD4 with their exit codes and parsed values recorded.

### Changes

Run LD4, LD5 and LD6; write the four evidence files; commit `evidence(media #673): audiovisual, privacy and retained-asset qualification`. Evidence files contain no owner identifiers and no absolute user-profile paths.

## Phase 3: reconciliation, exact-head qualification, seal and merge admission

### Affected Files

- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/PROCESS_SHADOW_GENOME.md` - merge of `origin/main`; branch-local entries re-chained after main's tip (LD7)
- `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN.md` and `branch-local/*.appended` - NEW, only if branch-local entries exist at merge time (LD7)
- `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` - seal refresh ("Last Reviewed", new evidence folder registered) per repository rule
- `.failsafe/governance/evidence/issue-673/MERGE-ADMISSION.md` - NEW: evidence package

### Unit Tests

- After the merge and re-chain: `qor-logic verify-ledger --post-anchor --boundary 382` prints `post-anchor clean (boundary=#382)` and `npm run governance:ledger-fork` reports no fork.
- After the merge: the Phase 1 verifier re-run at the merged head returns 102/102 and 98/98 (the merge must not alter kit bytes).
- `npm run test:node` (in `FailSafe/extension`) passes at the merged head (repository local gate before any push, including governance-record pushes).

### Changes

Merge `origin/main` (commit `merge(main): take <sha> and re-chain #673 governance entries after it`), re-chain per LD7, run local validation, push once, wait for exact-head CI (LD8), run `/qor-substantiate` and commit the seal, then assemble `MERGE-ADMISSION.md`: head sha, CI run links and conclusions, manifest verification result, AV and privacy evidence digests, retained-asset statuses with the owner's chosen disposition, ledger numbers after re-chain, and the owner-only items still open. The PR stays draft; marking it ready and merging are owner actions.

## Owner-only items

1. **Distribution rights and disclosure acceptance**: confirm the rights basis (synthetic voice, generated music bed, OFL font, footage of the owner's own Statewright account page and of FailSafe) and accept the AI-generated-audio disclosure wording in `DESCRIPTION.md` and `PROVENANCE.md`. Prepared evidence only; the agent does not accept on the owner's behalf.
2. **Retained assets (nine absent on this machine)**: choose (a) supply the location of the original `_work/v6013-demo/deliver/` files for SHA-256 verification, (b) accept them as listed-but-unverified with the evidence stating so, or (c) authorise rebuilding the eight rebuildable mix exports (a rebuild is accepted only if it reproduces the listed digests; `vscode.mkv` is not rebuildable).
3. **Playback acceptance**: the watch-and-listen pass of both MP4s with captions (LD4).
4. **Merge GO**: marking PR #680 ready for review and merging. Any website, marketplace, social or README publication remains separately unauthorised.

## Definition of Done

### Deliverable: corrected kit manifests

- **D1**: both manifests describe the committed bytes exactly; only the five LD1 lines differ from `0b46e41c`.
- **D2**: `git diff 0b46e41c -- docs/marketing` shows exactly five changed lines in two files; file digests `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` and `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`; sizes 11637 and 10462 bytes.
- **D3**: implement entry on this branch (re-chained per LD7); `MANIFEST-VERIFICATION.md` committed.
- **D4**: verifier returns 102/102 committed and 98/98 full-manifest committed matches at the implement commit and at the merged head; the negative control fails as specified.

### Deliverable: qualification evidence

- **D1**: AV, privacy and retained-asset facts are measured, not asserted.
- **D2**: four evidence files under `.failsafe/governance/evidence/issue-673/`, free of owner identifiers.
- **D3**: evidence registered in `docs/GOVERNANCE_INDEX.md` at seal.
- **D4**: every LD4 and LD5 check PASS with its positive control detected; LD6 statuses recorded for all ten paths.

### Deliverable: merge admission

- **D1**: the PR head is reconciled with current main, sealed, and CI-qualified at its exact head.
- **D2**: merged head contains main; kit bytes unchanged by the merge.
- **D3**: seal entry; `verify-ledger --post-anchor --boundary 382` clean; `governance:ledger-fork` clean; `MERGE-ADMISSION.md` committed.
- **D4**: exact-head CI all required checks SUCCESS on the pushed head.

## Feature Inventory Touches

None. The plan touches no `src/` path and no user-touchable feature (docs and media only).

## CI Commands

- `python -I pr680_verify.py <worktree> HEAD` (scratchpad verifier; 102/102 and 98/98 committed matches)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md`
- `qor-logic governance-health --profile skill-entry`
- `qor-logic verify-ledger --post-anchor --boundary 382`
- `npm run governance:ledger-fork` (in `FailSafe/extension`)
- `npm run test:node` (in `FailSafe/extension`)
- exact-head CI on PR #680
