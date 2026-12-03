# Plan: PR #680 v6.0.13 Marketing Kit manifest correction and media qualification (GH #673)

**change_class**: governance
**doc_tier**: minimal
**doc_tier_rationale**: docs and media package only; no product code, no new terms, no contracted behaviour
**iteration**: 4
**Risk Grade**: L2 (no runtime code; corrects integrity manifests of a public media package and gates its merge on privacy and rights evidence)
**Version disposition**: version-not-applicable. `governance` is the non-release class. Measured behaviour of the installed `/qor-substantiate` (Qor-logic 0.176.1) under this class, and how each step is handled at seal:
- Step 7.5 (version bump): skipped by the skill itself for a non-release class.
- Step 9.5.5 (tag): skipped by the skill itself (paragraph "Non-release (GH #282)").
- Step 7.4 (SSDF tag line): the skill runs `ssdf_tagger --change-class "$CHANGE_CLASS"`, and the installed `qor/scripts/ssdf_tagger.py` line 78 declares `choices=["feature", "breaking", "hotfix"]`, so `governance` is rejected. Handled as a **disclosed seal skip**: the tagger is not run, no SSDF line is emitted, and the seal entry says so. Main's governance seals `#1000` (plan-708) and `#1004` (plan-739) instead ran the tagger as `hotfix` and disclosed it; this lane does not, because tagging under a release class would misstate the class.
- Step 7.6 (CHANGELOG stamp): the skill calls `changelog_backends.stamp(Path("CHANGELOG.md"), new_version, ...)` without a guard; with `new_version=None` it raises `TypeError` (reproduced by the iteration-2 auditor). Handled as a **disclosed seal skip**: not run; neither `CHANGELOG.md` nor `FailSafe/extension/CHANGELOG.md` changes. Main's `#1000` and `#1004` record the same ("SKIP or inapplicable: version bump, CHANGELOG stamp and tag (governance class)").
- The lane's `#968` is the v6.0.13 release-class seal and is not cited as precedent for these skips.
No version file, CHANGELOG or tag changes; consistent with LD9.
**Baseline**: draft PR #680 head `0b46e41c10fc5ea6c6912d7e6908d8b799ea65ee` (branch `feat/673-v6013-marketing-kit`, worktree `.failsafe/worktrees/pr680`), merge-base with main `26c1161adc440c00ee29c6b053bb5953d27e8a38`; current main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`. Lane commits so far: plan iteration 1 `220b6f78`; audit VETO `c2e5b445` (provisional ledger `#969`); plan iteration 2 `a86655d0`; audit VETO `dca385e5` (`#970`); research `1396310f` (`#971`); plan iteration 3 `a69008be`; audit PASS `d1e03ca6` (`#972`). Implementation of iteration 3 stopped before any edit (see Iteration history).
**Issues**: #673 (media), PR #680
**Source of the correction**: owner PR comment 7365667842 (2026-12-02, "Full committed byte-inventory closure").
**Research phase**: `/qor-research` ran to its contract on 2026-12-03:
- brief `docs/research-brief-680-marketing-kit-manifest-2026-12-03.md`, content hash `560464d49ae18a5b66f30c262cfd990c5d066f3a6bf5b882f29383de0c8a6e3d`, LF;
- META_LEDGER `#971` RESEARCH BRIEF, chained from `#970`, chain hash `ab653642411440fcaf8e529cd3d73cdaef13abb88a1aa9a23edfa0f98734f4aa`;
- a Shadow Genome event and a GOVERNANCE_INDEX refresh;
- gate `.qor/gates/2026-12-03T0325-3a18dd/research-iter2.json`, with `brief_path` and research-phase ai_provenance, which is also the current `research.json`.
**Superseded research gate**: `research-iter1.json` (sha256 `efc41c9e604670dac2eb29498630a87b691928b3ffc201d4f51212c4f070387b`), written by the plan author outside `/qor-research` in iteration 2, was rejected by audit `#970` (W1). It is kept, not deleted (no history rewrite), and is superseded by the research phase above. No gate override was emitted, because the research phase did run.

## Iteration history

Iteration 1 (`.failsafe/governance/evidence/issue-673/plan-iter1.md`, sha256 `830a119783e59b5b22edf225f43258cc995a6674c928040e81a231e3608ca828`) was vetoed by audit `#969` (report `.failsafe/governance/evidence/issue-673/AUDIT-PR680-PLAN-iter1.md`). The auditor confirmed every LD1 digest, line number and size. Disposition:

- **V1** (`console.mkv` is variable frame rate; 1 fps review skips most frames) -> LD4 records its stream facts (67 decoded frames, pts 16.874-42.468 s, 1/1000 time base); LD5 reviews all 67 frames at full resolution with `-fps_mode passthrough`.
- **V2** (scan scope 102, not 104; initials missing from the identifier set; no owner disposition for the known avatar description) -> LD5 scans all 104 added files plus this lane's committed governance text and any retained copy; the scratchpad-only identifier set includes the owner's initials; Owner-only item 4 covers the avatar description in `PROVENANCE.md` section 3 (line 27).
- **V3** (wrong music-bed digest abbreviation in both PROVENANCE files undetected) -> LD3 audits every full and abbreviated digest quoted in the kit markdown (37 quotes, measured); Owner-only item 5 covers `PROVENANCE.md` line 53 and `alt-signedout/PROVENANCE.md` line 36, with the manifest consequence stated.
- **V4** (edit script could write partially and did not check whole-file pre-digests) -> LD2 rewritten: both pre-digests asserted, both outputs built and checked in memory, then both written, then re-hashed.
- **V5** (`hotfix` triggers a version bump and tag at seal) -> `change_class: governance`, version disposition above.
- **V6** (missing research gate bypassed without an override event) -> research gate written for the session (header); plan gate re-emitted as iteration 2.
- **V7** (`.qor/session/current` conflict undeclared; LD7 no-conflict claim wrong) -> LD7 lists the four measured conflicts and the resolution of each; Phase 3 Affected Files lists them.
- **Notes**: N1 -> option (b) recorded verbatim as "listed, not verified", option (c) accepts byte-identical digests only, and LD6 names the tool that established the music-bed match; N2 -> the 6 dB cue-versus-gap rule is replaced by a take-envelope correlation (LD4); N3 -> the organisation working paths are listed in the privacy evidence (LD5).

Iteration 2 (`.failsafe/governance/evidence/issue-673/plan-iter2.md`, sha256 `631ad2627482f5dfec24061dedd32ad0b28b17180c7ce179d1943b80c8273c5a`) was vetoed by audit `#970` (report `.failsafe/governance/evidence/issue-673/AUDIT-PR680-PLAN-iter2.md`). The audit confirmed V1, V3, V4 and V7 resolved, and V2 and V5 resolved in substance. Disposition:

- **W1** (the research gate was written outside `/qor-research`) -> `/qor-research` ran to its contract (header "Research phase"); the self-written gate is kept and marked superseded; no override; plan gate re-emitted as iteration 3.
- **W2** (Step 7.4 rejects `governance`; Step 7.6 raises with no version) -> both are declared as disclosed seal skips, quoting the installed behaviour (header "Version disposition"); the Phase 3 seal test asserts both CHANGELOG files unchanged.
- **W3** (identifier-scan expectations contradicted themselves) -> this plan no longer contains the literal user-profile path pattern; it describes the pattern abstractly. The preserved copies `plan-iter1.md` line 58 and `plan-iter2.md` line 82 still contain it as pattern-description text and are pre-declared (LD5). The Phase 2 scanner test expects exactly the pre-declared set.
- **W4** (an LD2 negative test named an unreachable step) -> each negative test now targets a step it can reach. Step 3 is reached through a test-only expected starting digest, and that test also confirms production refuses the same input at step 1 (Phase 1 Unit Tests).
- **Notes**:
  - N1: the correlation check is not claimed to prove take identity; that rests on the committed digests and mix logs.
  - N2: lag is stated in film time relative to `start`.
  - N3: the Statewright code digest "equals tag source".
  - N5: lane-added lines of the ledger, the Shadow Genome and GOVERNANCE_INDEX are in scan scope.

Iteration 3 (`.failsafe/governance/evidence/issue-673/plan-iter3.md`, sha256 `68005db1858f046b2c3145ebe706c0a44e694e6565d9e203016b18aca69f47f6`) passed audit `#972`. Implementation stopped before any manifest edit. The LD3 markdown digest audit, run before the edit, found a third wrong quote that the plan did not enumerate: `alt-signedout/PROVENANCE.md` line 29 quotes the FailSafe logo as `74d5e8c6...f80e53cb0`, but the logo blob `v6.0.13:FailSafe/extension/assets/release-branding/source-failsafe-studio.png` is `74d5e8c639e964db764a5f8fa1f631664d793ae2da477e849545dc1e80f53cb0` (it ends `e80f53cb0`). The Governor's recon had compared that quote by prefix only and called it verified. The implementer also found that 10 of the 27 internal quotes are in `RETAINED-OUTSIDE-GIT.md`, not in the two PROVENANCE files the plan named. Disposition:

- **Accept path for text errata (directive 1: only the five manifest lines change)**: the three wrong PROVENANCE quotes and the line-27 avatar description are recorded as known errata in `.failsafe/governance/evidence/issue-673/KNOWN-ERRATA.md` and are not edited (LD10). LD1 is unchanged. If the owner later authorises corrections, that requires a new re-plan and audit, because any PROVENANCE edit changes the LD1 values.
- **LD3 and the Phase 1 tests** now expect exactly 27 internal / 7 external / 3 known-wrong, with each known-wrong quote enumerated by file, line and quoted text; any other unmatched quote fails. Quote scope is stated as `PROVENANCE.md`, `alt-signedout/PROVENANCE.md` and `RETAINED-OUTSIDE-GIT.md`. A quote with a suffix is compared on both prefix and suffix (full comparison); only the two prefix-only quotes at `PROVENANCE.md` line 46 are compared by prefix, and they are labelled as prefix-only.
- **Research brief correction**: the committed brief (`#971`, finding F3) states 37 quotes "in `PROVENANCE.md` and `alt-signedout/PROVENANCE.md`" with 27/8/2. The correct scope includes `RETAINED-OUTSIDE-GIT.md` (10 quotes), and the classification is 27/7/3. The brief is ledger-hashed and is not edited; this plan and `.failsafe/governance/evidence/issue-673/KNOWN-ERRATA.md` carry the correction.
- **Audit `#972` notes carried**: `MANIFEST-VERIFICATION.md` records the exact production command line of the LD2 script, showing that no test-only override flag was passed (note 2). The Phase 3 CHANGELOG test compares against the merge commit's main parent rather than a moving `origin/main` (note 1).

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
- **Digests quoted in kit markdown** (scratchpad `pr680_md_digests.py`, sha256 `2d518b6dac1d30c2e95b781212a77986fe54e4040c461e712d680e44960f5de2`, re-run 2026-12-03 at `d1e03ca6` with full comparison): 37 quotes, 14 in `PROVENANCE.md`, 13 in `alt-signedout/PROVENANCE.md` and 10 in `RETAINED-OUTSIDE-GIT.md`. 27 are internal, equal to kit bytes or manifest rows: the 10 in `RETAINED-OUTSIDE-GIT.md`, 15 full quotes in the PROVENANCE files, and the narrator voice `e3d0b639...afead17f6` abbreviated in both. 7 are external references, verified: the VSIX `84d64b91...` (both files, line 10) equals the row in `.failsafe/governance/evidence/v6013-release/published/SHA256SUMS.txt` on main (a record match, not a byte check); `statewright-handoff.js` `70313f48...` (both files, line 11) equals tag source: the blob `FailSafe/extension/src/roadmap/ui/modules/statewright-handoff.js` at tag `v6.0.13` (PROVENANCE describes the installed `dist/` copy, which was not byte-checked); the prefix-only logo quotes `74d5e8c6...` and `c0141a60...` at `PROVENANCE.md` line 46 match the prefixes of the blobs of `FailSafe/extension/assets/release-branding/source-failsafe-studio.png` and `source-mythologiq-studio.webp` at `v6.0.13`; `c0141a60...9694b2` at `alt-signedout/PROVENANCE.md` line 29 matches the MythologIQ logo blob in full. 3 are wrong (known errata, LD10): the music bed quoted as `a3079284...14e3b` at `PROVENANCE.md` line 53 and `alt-signedout/PROVENANCE.md` line 36 (actual and manifest digest ends `d5282`; `14e3b` is the tail of the `VO_N6_m3-take1.wav` digest); and the FailSafe logo quoted as `74d5e8c6...f80e53cb0` at `alt-signedout/PROVENANCE.md` line 29 (actual ends `e80f53cb0`).
- **Retained assets on this machine**: `_work/v6013-demo/deliver/` (named in `RETAINED-OUTSIDE-GIT.md`) does not exist in the main checkout. A file-name search across `C:\dev`, the user profile (AppData excluded except the temporary folder), `C:\LocalAI` and `D:\` was complete; a search of the same roots by the exact sizes 33141130, 18516716 and 17803916 bytes hit its 590 s limit with no match (incomplete, not proof of absence). Found one: `MUSIC_bed_takeC.wav` in the v6.0.12 local kit copy `.local-docs/marketing/failsafe-v6.0.12/audio/music-candidates/` (33408044 bytes; SHA-256 by Git for Windows `sha256sum` equals the manifest row `a3079284...d5282`). The other nine (take1 `vscode.mkv`; both mix export sets: 2 `manifest.json`, 2 `master.wav`, 4 stems) were not found.
- **Media streams** (`ffprobe`, `-count_frames`): main MP4 H.264 1920x1080 30/1, 1929 frames, AAC 48 kHz stereo, 64.300 s; alt MP4 1920x1080, 1855 frames, 61.833 s; both carry container tag `title=FailSafe v6.0.13: Open Statewright run history from FailSafe`. `source/captures/take1/console.mkv` H.264 1920x1188, variable frame rate (nominal 30/1, time base 1/1000), 67 decoded frames, first pts 16.874 s, last pts 42.468 s, no audio, no container duration. `statewright-runs-signedin-redacted.mkv` H.264 1880x870, 600 decoded frames, 20.000 s, no audio. Main SRT 12 cues, alt SRT 10 cues.
- **Governance**: `governance-health --profile skill-entry` all OK; `workspace_fragility_check` `fragility=high action=branch_only` (pre-anchor residuals, 60 active branches; this plan is branch-only). Ledger: branch tip `#972` (provisional: audits `#969`, `#970`, research `#971`, audit PASS `#972`), main tip `#1055`. `git merge-tree --write-tree --name-only d1e03ca6 origin/main` -> conflicts in `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`. PR #680 checks at `0b46e41c`: 13 of 13 SUCCESS, draft, MERGEABLE.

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
  These values hold only while both PROVENANCE files keep their `0b46e41c` bytes. If the owner later authorises any edit to either PROVENANCE file (Owner-only item 4, correction option), that file's digest changes, so the new digests in rows 1, 2, 3 and 5 above, the full-manifest digest in row 4 and both resulting file digests all change; the plan then returns to `/qor-plan` with recomputed values and a new audit before any write.
- **LD2 (application method, all-or-nothing)**: a scratchpad Python script run with `python -I` performs, in order, with no write until step 6:
  1. read both manifests as bytes; assert the full manifest SHA-256 is `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0` and the committed manifest SHA-256 is `5bea65646321df8d5f991d39f5044d39360dc78e6cafaf52584f6ac6dad89411`;
  2. assert neither contains CR and each ends with exactly one LF, with 108 and 102 lines;
  3. assert each LD1 target line's first 64 characters equal its Old digest and its 65th character onward is unchanged path text;
  4. build the corrected full manifest in memory; assert its SHA-256 is `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c`, its size 11637 and that exactly lines 4 and 8 differ;
  5. build the corrected committed manifest in memory using that digest for line 8; assert its SHA-256 is `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`, its size 10462 and that exactly lines 5, 8 and 12 differ;
  6. only now write both files (each to a temporary file in the same directory, then `os.replace`), then re-read and re-hash both from disk and assert the two expected digests.
  Any failed assertion in steps 1-5 exits non-zero with nothing written. A failure in step 6 is reported and resolved with `git checkout -- <both manifests>` before anything else. No other kit file changes; `PROVENANCE.md`, media, sources and `RETAINED-OUTSIDE-GIT.md` are untouched, and no media is regenerated.
- **LD3 (verification scope)**: after the edit, every one of the 102 committed-manifest entries is checked against the exact blob bytes at the new commit and the working tree (102/102 required, including line 8 against the committed corrected full manifest). The 108 full-deliverable entries split into 98 committed paths (98/98 required) and 10 retained paths, reported per path as `match`, `mismatch` or `absent` (LD6). The verifier also asserts that the committed-manifest path set equals the tracked kit file set minus `SHA256SUMS.txt` and that the ten retained rows in `RETAINED-OUTSIDE-GIT.md` equal the full-manifest rows for those paths. The markdown digest audit (scope: `PROVENANCE.md`, `alt-signedout/PROVENANCE.md` and `RETAINED-OUTSIDE-GIT.md`, in practice every `*.md` under `docs/marketing/`) is re-run at the new commit and must give exactly 27 internal / 7 external / 3 known-wrong. The known-wrong set is enumerated exactly: `PROVENANCE.md` line 53 `a3079284...14e3b`, `alt-signedout/PROVENANCE.md` line 36 `a3079284...14e3b`, and `alt-signedout/PROVENANCE.md` line 29 `74d5e8c6...f80e53cb0`. A full quote must equal a digest; a quote with a suffix must match both prefix and suffix of exactly one digest; a prefix-only quote (only the two at `PROVENANCE.md` line 46) is matched by prefix and reported as prefix-only. Any other unmatched quote, or an enumerated wrong quote that now matches, fails the check.
- **LD4 (audiovisual qualification, evidence only)**: on both complete videos (main and `alt-signedout/`) and both committed captures. A failure is recorded and routed back to `/qor-plan`; nothing is re-encoded in this plan.
  - Streams: `ffprobe -count_frames` values equal the recon values: main MP4 1929 frames and 64.300 s, alt MP4 1855 frames and 61.833 s, both 1920x1080 30/1 with AAC 48 kHz stereo and duration equal to frames/30 within one frame; `console.mkv` 1920x1188, 67 decoded frames, first pts 16.874 s, last pts 42.468 s, no audio stream; redacted clip 1880x870, 600 decoded frames, 20.000 s, no audio stream.
  - Integrity: `ffmpeg -v error -xerror -i <file> -f null -` exits 0 with empty stderr for all four files.
  - Loudness and clipping: `ffmpeg -i <mp4> -af ebur128=peak=true -f null -` integrated loudness within -16.0 +/- 1.0 LUFS and true peak at most -1.0 dBTP (PROVENANCE records -16.1 LUFS, -1.1 dBTP main and -16.0 LUFS, -1.1 dBTP alt); `astats` reports no sample at 0 dBFS and DC offset at most 0.001.
  - Caption timing and text: each SRT parses, cues are numbered 1..N without gaps, times are monotonic and non-overlapping and end before the video's duration; the concatenated cue text of each narration line equals that line's `text` in `source/mix/cues.json` (main) or `alt-signedout/mix/cues.json` (alt) after whitespace normalisation; each line's first cue starts and last cue ends within 0.30 s of the line's `start` and `start + seconds`.
  - Audio-to-caption synchronisation: for each narration line, the selected take named by `take` in that `cues.json` (committed under `source/narration/selected-signedin/` or `selected-signedout/`) and the MP4 audio over `[start - 0.5, start + seconds + 0.5]` are decoded to mono 8 kHz with `ffmpeg`, reduced to 10 ms RMS envelopes in Python, mean-removed, and cross-correlated over lags of -0.30 to +0.30 s. Lag is measured in film time: the take's best-aligned film start time minus the `start` in `cues.json` (the MP4 window begins at film time `start - 0.5`, so a window offset of 0.5 s is lag 0). Pass: the normalised correlation peak is at least 0.60 and the lag is within 0.05 s. This replaces the iteration-1 6 dB cue-versus-gap rule; the music bed alone is not expected to meet both the peak and the lag condition, so short music-filled gaps do not by themselves produce a pass. The check confirms speech with the take's envelope at the cued time; it does not prove take identity (alternative takes of the same line have similar envelopes), which rests on the committed take digests and mix logs. Positive control: the same take offset by 0.5 s must fail.
  - Transcription: the committed `qa-transcription.json` files are compared word by word with the captions after normalising the documented homophones of "Statewright"; `transcript.md` narration text equals the caption text in order.
  - Thumbnail: `thumbnail.png` and the alt thumbnail are 1920x1080; SSIM against the film frame at the timestamp PROVENANCE names (main 35.0 s, alt 35.5 s) is at least 0.95 (ffmpeg `ssim`); PNG chunks are listed and contain no `tEXt`, `zTXt`, `iTXt` or `eXIf` chunk carrying identifiers.
  - Human playback (owner): Owner-only item 3.
- **LD5 (privacy review, evidence only)**: a defect found here stops the lifecycle and returns to `/qor-plan`; no redaction, re-encode or text change is made under this plan.
  - Frame review: both complete videos at 2 fps as full-resolution PNG frames inspected individually (main 129, alt 124), plus every scene boundary from both edit-decision lists at 10 fps for +/-0.5 s; `console.mkv`: all 67 decoded frames at full resolution, extracted with `-fps_mode passthrough` so none is dropped or duplicated, which includes every `events.json` step and the new-tab frames after the film's cut at source 38.283 s; the redacted Statewright clip: frame 0, frame 599 and 1 fps at full resolution.
  - Statewright segment, targeted: for every frame of film 37.47-55.87 s (main), the covered header box (the account-name and avatar area, located from clip frame 0) has a pixel standard deviation at most 1.0 and differs from the header colour by at most 4 levels; the same check on all 600 frames of the redacted clip; the alt cut's Statewright segment (signed-out Log in page) is inspected at 2 fps for any prefilled account field.
  - Text and binary scan scope: all 104 files the branch adds (the 103 kit files including `SHA256SUMS.txt`, plus `docs/marketing/README.md`); every governance file this lane adds (plan, preserved plan copies, research brief, evidence, gates); the lines this lane adds to `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` and `docs/GOVERNANCE_INDEX.md` (added lines only, from `git diff 0b46e41c`, because the rest of those files is main's history); and any retained copy present. Raw bytes are searched case-insensitively in ASCII/UTF-8 and UTF-16LE for the owner identifier set: full name and its parts, every known email, GitHub login variants, Windows user name, machine name, and Windows user-profile directory paths (the drive-letter profile root followed by a user segment); the owner's initials are searched case-sensitively as a standalone token in text files and in every metadata chunk of binary files. The pattern list lives only in a scratchpad script and is never committed; evidence reports per-file counts and line numbers, never the patterns. A positive control (a synthetic token planted in a temporary file in ASCII and UTF-16LE) must be detected before results count. The expected hits are pre-declared exactly, and any other hit stops the lifecycle:
    - kit (4): the avatar description in `PROVENANCE.md` section 3 (line 27), recorded as erratum E4 (LD10, Owner-only item 4); and the three user-profile paths at lines 54, 80 and 106 of `source/music/music-generation-log-redacted.json`, whose user segment is a 6-character redaction placeholder (measured 2026-12-03: not equal to the Windows user name), recorded as already redacted;
    - lane governance text (2): `.failsafe/governance/evidence/issue-673/plan-iter1.md` line 58 and `.failsafe/governance/evidence/issue-673/plan-iter2.md` line 82, which quote the user-profile path pattern as part of the scan description. They are byte-exact preserved copies and are not reworded. This plan, the research brief and the evidence files describe the pattern abstractly and must have 0 hits.
  - Working paths: absolute paths under the organisation's `C:\dev` tree (no user name) occur in 14 kit files (measured with `git grep -c -i` at `0b46e41c`): both `cues.json`, both edit-decision lists, `source/narration/picks.json`, `source/narration/picks-signedout.json`, `source/music/music-generation-log-redacted.json`, `source/rig/launch-6013.ps1`, `source/rig/lib.cjs`, `source/rig/open-console.cmd`, `source/rig/prep-6013.ps1`, `source/tools/build_6013.py`, `source/tools/run_narration.sh` and `source/tools/run_narration_n5v2.sh`. Each occurrence is listed with file and line in the privacy evidence.
  - Metadata: `ffprobe -show_format -show_streams` tags for every MP4, MKV and WAV; a RIFF chunk listing (`LIST/INFO`, `bext`, `iXML`) for every WAV; PNG chunk listing for every PNG; the font is third-party (OFL) and is checked only for owner identifiers. The only permitted container text is the title tag and encoder strings.
- **LD6 (retained assets)**: each of the ten paths is verified by size and SHA-256 against `RETAINED-OUTSIDE-GIT.md` from any local copy, without moving or modifying it, by a scratchpad `python -I` checker that takes explicit (manifest path, local file) pairs, cross-checked with Git for Windows `sha256sum`; the evidence names both tools per path. Present today: `source/music/MUSIC_bed_takeC.wav` (match, from the v6.0.12 local kit copy). Absent today: the other nine. Absent files are not regenerated (directive 1). The owner chooses one disposition (Owner-only item 2); the evidence records option (b) verbatim as "listed, not verified" in `RETAINED-ASSETS.md` and `MERGE-ADMISSION.md`. The committed manifests and `RETAINED-OUTSIDE-GIT.md` are not changed for any disposition.
- **LD7 (ledger coordination and reconciliation)**: plan commits carry no ledger entry (precedent: `git show --stat 03f9343d` -> plan file plus gate script only). The audit, implement and seal entries are appended on this branch after its tip, with provisional numbers (`#969` onward) that collide with main's `#969`-`#1055`. At Phase 3 the branch merges current `origin/main`. Measured at `d1e03ca6` (`git merge-tree --write-tree --name-only d1e03ca6 origin/main`), five files conflict, resolved as follows:
  - `docs/META_LEDGER.md`: main's side taken whole, then this lane's entries re-appended after main's tip with unchanged decision text and content hashes, new numbers and recomputed previous and chain hashes;
  - `docs/SHADOW_GENOME.md`: main's side taken whole, then this lane's Failure Entries re-appended after main's last entry with new numbers and updated cited ledger numbers;
  - `.qor/session/current`: this branch's active-session value is kept (the session that owns this lane's gates; precedent: in `a1922f6b` the merged blob equals its first parent's), and `docs/PROCESS_SHADOW_GENOME.md` is resolved like the Shadow Genome if it conflicts by then;
  - `docs/GOVERNANCE_INDEX.md`: main's side taken whole, then this lane's "Last Reviewed" lines re-inserted above main's newest one, so main's lines are kept and the newest review stays on top;
  - `.agent/staging/AUDIT_REPORT.md`: this lane's latest audit text is kept; main's audit reports stay in main's own evidence folders, and this lane's canonical copies are `.failsafe/governance/evidence/issue-673/AUDIT-PR680-PLAN-iterN.md`.
  The re-chain is recorded in `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN.md` with the originals in `branch-local/*.appended` (precedent: `git log -1 --format=%s a1922f6b` -> `merge(main): take #739 (33e8262b) and re-chain #731 governance entries after it (LD8 round 2)`; format of `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`). Any further conflict found at merge time is resolved by the same rule for its file class and listed in the merge commit message. If main moves again before merge, a round-2 re-chain follows the same format. No entry belonging to another lane is edited.
- **LD8 (push and CI discipline)**: one push after Phase 3 reconciliation and local validation (not after each commit); the PR stays draft until the seal; exact-head CI on that pushed head must show every required check SUCCESS (today's 13: CodeQL and its three Analyze legs, Compile and lint on ubuntu/windows/macos, Dependency Review, Semgrep, Full Test Suite, two `standards`, verify-vsix-guardrails). A failed workflow is re-run at most once; a second failure is reproduced locally. No `ci:full` label, no `workflow_dispatch`.
- **LD10 (known errata, accept path)**: per directive 1, only the five LD1 manifest lines change. The following are recorded in `.failsafe/governance/evidence/issue-673/KNOWN-ERRATA.md` (NEW, Phase 1) and are not edited:
  - E1, `PROVENANCE.md` line 53: music-bed digest quoted `a3079284...14e3b`; the correct digest is `a3079284...d5282` (manifest row);
  - E2, `alt-signedout/PROVENANCE.md` line 36: the same music-bed quote;
  - E3, `alt-signedout/PROVENANCE.md` line 29: FailSafe logo quoted `74d5e8c6...f80e53cb0`; the correct digest is `74d5e8c639e964db764a5f8fa1f631664d793ae2da477e849545dc1e80f53cb0` (tag `v6.0.13` blob);
  - E4, `PROVENANCE.md` section 3 line 27: the avatar description names the content of the covered avatar (privacy-relevant wording; the file records it by location only and does not reproduce the text);
  - the research-brief F3 scope and count correction (Iteration history).
  The errata are presented for owner acceptance (Owner-only item 4). If the owner later authorises corrections instead, that requires a new re-plan and audit with recomputed LD1 values before any write (LD1 consequence paragraph). The errata file contains no owner identifiers.
- **LD9 (no publication, no release)**: nothing is posted to a website, marketplace, social account or README link; no version bump, CHANGELOG stamp, tag or release (version disposition above); the only GitHub writes are the single branch push and PR evidence comments at merge admission.

## Phase 1: manifest correction and full inventory verification

### Affected Files

- `docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt` - lines 4 and 8, digest only (LD1)
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt` - lines 5, 8 and 12, digest only (LD1)
- `.failsafe/governance/evidence/issue-673/MANIFEST-VERIFICATION.md` - NEW: before/after digests, per-manifest counts, markdown digest audit (27/7/3), retained-path statuses, tool sha256s, and the exact production command line of the LD2 script (no test-only override flag)
- `.failsafe/governance/evidence/issue-673/KNOWN-ERRATA.md` - NEW: errata E1-E4 and the research-brief F3 correction (LD10), not edited in the kit

### Unit Tests

- `scratchpad/pr680_verify.py` (not committed) - before the edit, `--corrected` reproduces `ca62469c...` and `5843fb3b...` from `0b46e41c` bytes; after the edit, against the new commit, exit 0 with `SHA256SUMS.txt: committed_match=102 committed_mismatch=0` and `SHA256SUMS-full-deliverable.txt: committed_match=98 committed_mismatch=0`.
- Negative control: the verifier on a temporary copy of the kit with one byte flipped in one listed file returns exit 1 and names exactly that path.
- Edit script (LD2), each against a temporary copy of both manifests, checking afterwards that both files in the copy are byte-identical to their starting bytes:
  - (a) one extra byte appended to the full manifest: exits non-zero at step 1 (whole-file digest);
  - (b) a CR inserted into the committed manifest, with the script given that copy's own digest as a test-only expected starting digest: passes step 1, exits non-zero at step 2;
  - (c) one target digest altered in the full manifest, given that copy's own digest as the test-only expected starting digest: passes steps 1 and 2, exits non-zero at step 3; the same copy run with the production starting digest exits at step 1, so production refuses this input at step 1 and step 3 is defence in depth;
  - (d) a test-only expected corrected digest that differs by one character: exits non-zero at step 4 (or at step 5 when the override targets the committed manifest).
  The test-only expected values are command-line overrides used only by these tests; the production run uses the LD2 constants.
- `python -I pr680_md_digests.py <worktree> HEAD --expect 27/7/3` (scratchpad) - before and after the edit, exits 0 with `triple 27/7/3`, `UNKNOWN` 0, and the three enumerated known-wrong quotes reported at their file and line. Negative controls on a temporary copy: one altered full digest is reported UNKNOWN and the run exits 1; a suffix altered by one character on a quote that matches today is reported UNKNOWN, which shows that suffixes are compared and not just prefixes; correcting one enumerated wrong quote in the copy makes the run fail with "enumerated as wrong but now matches".

### Changes

Run the markdown digest audit (must give 27/7/3), apply LD1 with the LD2 script using the production command line (no override flags), and commit both manifests and the two evidence files in one commit `fix(media #673): refresh two stale provenance digests in the kit manifests`.

## Phase 2: audiovisual, privacy and retained-asset qualification

### Affected Files

- `.failsafe/governance/evidence/issue-673/AV-QUALIFICATION.md` - NEW: LD4 command lines, measured values against thresholds, per-check PASS/FAIL
- `.failsafe/governance/evidence/issue-673/PRIVACY-REVIEW.md` - NEW: LD5 frame counts reviewed per file, uniformity statistics, scan counts per file (no patterns), working-path list, metadata listing
- `.failsafe/governance/evidence/issue-673/RETAINED-ASSETS.md` - NEW: LD6 per-path size, digest, status, tool and location class (no personal paths)
- `.failsafe/governance/evidence/issue-673/OWNER-ACCEPTANCE.md` - NEW: Owner-only items 1-5 prepared with the facts each rests on (music ACE-Step 1.5 MIT bed, Qwen3 Apache-2.0 synthetic voice with AI watermark, DM Sans OFL, Statewright page from the owner's account, recorded from the published Marketplace build; the errata E1-E4 by reference to KNOWN-ERRATA.md, with the LD1 consequence of any later correction)

### Unit Tests

- Caption timing checker (scratchpad, `python -I`): per-cue PASS on the committed SRT and `cues.json`; a temporary SRT with one cue shifted by 0.5 s is reported out of tolerance.
- Envelope-correlation checker (scratchpad): per-line PASS on the committed MP4 and takes; the same take offset by 0.5 s fails (lag outside 0.05 s).
- Redaction-uniformity checker (scratchpad): max std at most 1.0 for the covered box on the committed clip; a temporary frame with a 10-pixel patch of different colour inside the box fails.
- Identifier scanner (scratchpad): detects the planted synthetic token in ASCII and UTF-16LE in a temporary file before scanning; over the LD5 scope it reports exactly the six pre-declared hits (kit: `PROVENANCE.md` line 27 and `source/music/music-generation-log-redacted.json` lines 54, 80 and 106; lane: `plan-iter1.md` line 58 and `plan-iter2.md` line 82) and no other.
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
- `docs/GOVERNANCE_INDEX.md` - merge conflict (LD7: main's side, then this lane's "Last Reviewed" lines re-inserted on top); with `docs/SYSTEM_STATE.md`, seal refresh ("Last Reviewed", evidence folder `issue-673` registered) per repository rule
- `.failsafe/governance/evidence/issue-673/MERGE-ADMISSION.md` - NEW: evidence package

### Unit Tests

- After the merge and re-chain: `qor-logic verify-ledger --post-anchor --boundary 382` prints `post-anchor clean (boundary=#382)` and `npm run governance:ledger-fork` reports no fork.
- After the merge: the Phase 1 verifier and markdown digest audit re-run at the merged head give 102/102, 98/98 and the same 27/7/3 classification (the merge must not alter kit bytes).
- `npm run test:node` (in `FailSafe/extension`) passes at the merged head before the push.
- `/qor-substantiate` under `change_class: governance` records the version step as version-not-applicable and Steps 7.4 and 7.6 as disclosed skips in the seal entry; after the seal commit `git tag --points-at HEAD` is empty, and with `M` the Phase 3 merge commit, `git diff --quiet M^2 HEAD -- CHANGELOG.md FailSafe/extension/CHANGELOG.md` exits 0. Both CHANGELOG files are byte-identical to the main parent that was merged, so the test measures this branch, not later movement of `origin/main`.

### Changes

Merge `origin/main` (commit `merge(main): take <sha> and re-chain #673 governance entries after it`), resolve per LD7, run local validation, push once, wait for exact-head CI (LD8), run `/qor-substantiate` and commit the seal, then assemble `MERGE-ADMISSION.md`: head sha, CI run links and conclusions, manifest and markdown-digest verification results, AV and privacy evidence digests, retained-asset statuses with the owner's chosen disposition, ledger numbers after re-chain, and the owner-only items still open. The PR stays draft; marking it ready and merging are owner actions.

## Owner-only items

1. **Distribution rights and disclosure acceptance**: confirm the rights basis (synthetic voice, generated music bed, OFL font, footage of the owner's own Statewright account page and of FailSafe) and accept the AI-generated-audio disclosure wording in `DESCRIPTION.md` and `PROVENANCE.md`. Prepared evidence only; the agent does not accept on the owner's behalf.
2. **Retained assets (nine absent on this machine)**: choose (a) supply the location of the original `_work/v6013-demo/deliver/` files for SHA-256 verification; (b) accept them as "listed, not verified", recorded verbatim in the evidence; or (c) authorise rebuilding the eight rebuildable mix exports, accepted only if each rebuild is byte-identical to its listed SHA-256 (`vscode.mkv` is not rebuildable). Under (c) any non-identical rebuild is discarded and the path stays "listed, not verified".
3. **Playback acceptance**: a watch-and-listen pass of both MP4s at normal speed with captions on; the evidence lists the files and digests to play.
4. **Errata acceptance (LD10)**: accept errata E1-E4 as recorded in `KNOWN-ERRATA.md`: the two wrong music-bed quotes, the wrong FailSafe-logo quote and the line-27 avatar description. This plan executes the accept path; nothing in the kit is edited beyond the five manifest lines. Corrections remain open to the owner later. Authorising any of them requires a new re-plan and audit, because the affected PROVENANCE digests, and with them the LD1 values, change.
5. **Merge GO**: marking PR #680 ready for review and merging. Any website, marketplace, social or README publication remains separately unauthorised.

## Definition of Done

### Deliverable: corrected kit manifests

- **D1**: both manifests describe the committed bytes exactly; only the five LD1 lines differ from `0b46e41c`.
- **D2**: `git diff 0b46e41c -- docs/marketing` shows exactly five changed lines in two files; file digests `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` and `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`; sizes 11637 and 10462 bytes.
- **D3**: implement entry on this branch (re-chained per LD7); `MANIFEST-VERIFICATION.md` (with the production command line) and `KNOWN-ERRATA.md` committed.
- **D4**: verifier 102/102 and 98/98 at the implement commit and at the merged head; markdown digest audit 27/7/3 with the three enumerated known-wrong quotes; the verifier, edit-script and digest-audit negative controls fail as specified.

### Deliverable: qualification evidence

- **D1**: AV, privacy and retained-asset facts are measured, not asserted.
- **D2**: four evidence files under `.failsafe/governance/evidence/issue-673/`, free of owner identifiers.
- **D3**: evidence registered in `docs/GOVERNANCE_INDEX.md` at seal.
- **D4**: every LD4 and LD5 check PASS with its positive control detected; all 67 `console.mkv` frames reviewed; LD6 statuses recorded for all ten paths.

### Deliverable: merge admission

- **D1**: the PR head is reconciled with current main, sealed as a non-release governance cycle, and CI-qualified at its exact head.
- **D2**: merged head contains main; kit bytes unchanged by the merge; no tag created; both CHANGELOG files unchanged.
- **D3**: seal entry; `verify-ledger --post-anchor --boundary 382` clean; `governance:ledger-fork` clean; `MERGE-ADMISSION.md` committed.
- **D4**: exact-head CI all required checks SUCCESS on the pushed head.

## Feature Inventory Touches

None. The plan touches no `src/` path and no user-touchable feature (docs and media only).

## CI Commands

- `python -I pr680_verify.py <worktree> HEAD` (scratchpad verifier; 102/102 and 98/98 committed matches)
- `python -I pr680_md_digests.py <worktree> HEAD --expect 27/7/3` (scratchpad markdown digest audit)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md`
- `qor-logic governance-health --profile skill-entry`
- `qor-logic verify-ledger --post-anchor --boundary 382`
- `npm run governance:ledger-fork` (in `FailSafe/extension`)
- `npm run test:node` (in `FailSafe/extension`)
- exact-head CI on PR #680
