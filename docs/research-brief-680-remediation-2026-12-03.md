# Research Brief

**Date**: 2026-12-03T19:02:27Z
**Analyst**: The Qor-logic Analyst
**Target**: FailSafe v6.0.13 Marketing Kit on draft PR #680 (`docs/marketing/failsafe-v6.0.13/`, branch `feat/673-v6013-marketing-kit`, sealed head `8494bb1cdf85916f708fb889dac4606401a0a318`, ledger tip #1062), issue #673, after the owner put the PR on HOLD on 2026-12-03
**Scope**: (1) the 95 publication-boundary findings the head adds over main; (2) which of those strings are already in pushed history, and the options; (3) the distribution-rights evidence for the narration voice and the music; (4) errata E1-E5 against the bytes; (5) the retained-asset facts behind a "listed, not verified" disposition; (6) what an in-memory build of the corrected kit produces, without regenerating either film
**Session**: `2026-12-03T0325-3a18dd`

---

## Executive Summary

The head has 793 structural findings against 698 on main (`ad94b9dd`). All 95 extra findings are in files the branch adds; the seven files it modifies keep their main counts. 59 of the 65 kit findings are workstation paths or a fictional-fixture path that can be replaced with publication-safe text without touching any media byte. The other six kit findings and all 30 governance findings are either references to this repository itself, legally required font attribution, or drive-root names with no identifying segment, and the governance ones sit in hash-bound records. Every string is already public in pushed history on two PR refs and two branches, but none of the kit strings is on main. The kit records a licence and model revision for the music, but no model identifier or licence record for the voice beyond prose. E1-E5 are confirmed; the correct file for E5 exists. An in-memory build of the corrections changes 22 kit text files and both manifests and leaves every media file byte-identical.

## Findings

### F1. Publication-boundary findings (structural scope)

- Tool: the installed `qor/scripts/publication_boundary_lint.py` (Qor-logic 0.176.1, sha256 `0666b6ec431b26b2f81aad83d21a7ab9deb97b2e25b3605534d4a4b756200dc1`), run unchanged from the worktree root: `publication_boundary_lint: 793 finding(s) [scope: structural]`. The same detectors (`scan_text`, unchanged) over the tracked tree of each commit, reading exact blob bytes, give 793 at `8494bb1c`, 698 at `ad94b9dd`, 561 at `0b46e41c` and 496 at the merge-base `26c1161a`.
- Of the 793, exactly 95 are in the 161 files the branch adds (`git diff --name-status ad94b9dd 8494bb1c`: 161 A, 7 M). The other 698 are in files unchanged from main or in the 7 modified files, which keep main's counts.
- Split: 65 in kit files (all present since `0b46e41c`), 30 in lane governance text.
- Detector rules that decide the classes (installed lint):
  - line 20: `_SELF_REPO = "MythologIQ-Labs-LLC/Qor-logic"`. The URL check at line 120 and the issue-shape check at line 133 exclude only that repository, so a link to this repository (`git remote get-url origin` is the FailSafe repository) and an issue shape naming it are reported as foreign. The doctrine says references to the repository itself are permitted (`qor/references/doctrine-publication-boundary.md` line 31).
  - line 43: `_ABS_PATH_RE` matches a drive letter, a separator and at least one path character, so a bare drive-root directory name matches as well as a full path.
  - line 57: `_TEXT_SUFFIXES` lists `.md .py .json .jsonl .yml .yaml .toml .txt .cfg .ini`; `.ps1`, `.cmd`, `.cjs` and `.sh` are not scanned.
  - line 64: `_CARVE_OUT_PREFIXES = ("qor/vendor/",)`. The doctrine's standing exception for legally required third-party attribution (doctrine line 76) is implemented by path only.
- Main's baseline already contains 163 findings of the self-reference class (139 URLs, 24 issue shapes) and more than 30 drive-root or working-path findings in governance evidence. That is the baseline, not a precedent for adding more.
- Kit classes (65):
  - 51 organisation working paths and local tool-install paths in 12 JSON and Python source files: the capture work directory under the repository checkout, the local AI-tools install of the narration and mix application, a sibling project's brand-font folder (`source/tools/build_6013.py` line 32), and the v6.0.12 kit copy under the repository checkout.
  - 3 already-redacted user-profile paths in `source/music/music-generation-log-redacted.json` lines 54, 80 and 106. The user segment is the 6-character placeholder; the detector still matches the drive-root shape.
  - 5 mentions of the fictional fixture workspace path in `PROVENANCE.md` lines 15 and 69 and `alt-signedout/PROVENANCE.md` lines 14, 26 and 46.
  - 5 links to this repository's v6.0.13 release: both `DESCRIPTION.md` line 3, both `transcript.md` line 13 (the end-card text, which is burnt into both films) and `source/tools/build_6013.py` line 35 (the string that renders that card).
  - 1 font-upstream link in the OFL copyright line, `source/fonts/DMSans-OFL.txt` line 1. OFL condition 2 (lines 56-58 of that file) requires the copyright notice to travel with the font.
- Governance classes (30), all in hash-bound records:
  - 5 issue shapes naming this repository's PR 680, in the `pr_target` field (line 15) of the plan gates `plan-iter1.json` to `plan-iter4.json` and `plan.json`. These gates are provenance-bound (HMAC `.provenance` files). The schema defines `pr_target` as a non-default target branch, so the field was also misused. Iteration 5 omits it.
  - 21 bare drive-root directory names (the development root and the local AI-tools root, with no further segment, or with a literal ellipsis). They are in `AUDIT-PR680-PLAN-iter1.md` line 114, `AUDIT-PR680-PLAN-iter2.md` line 76 (2), `PRIVACY-REVIEW.md` line 82, `plan-iter1.md` line 28 (2), `plan-iter2.md` lines 25, 43 (2) and 83, `plan-iter3.md` lines 66 (2) and 108, the iteration-4 plan lines 73 (2) and 115, the research brief of #1058 lines 47 (2) and 57, and gate `research-iter1.json` line 26 (2).
  - 3 bare user-profile roots (the profile root with no user segment), used as pattern descriptions in `plan-iter1.md` line 58 and `plan-iter2.md` line 82 (2).
  - 1 fictional fixture path, quoting what the film shows, in `PRIVACY-REVIEW.md` line 33.
- Hash binding: the audit reports and the brief are ledger content hashes (#1056, #1057, #1058). The plan copies and the iteration-4 plan are cited by sha256 in ledger targets (#1056, #1057, #1059, #1060, #1062). `PRIVACY-REVIEW.md` is listed by digest in the sealed `MERGE-ADMISSION.md`. The gates are provenance-bound. None can be edited without breaking a recorded hash.

### F2. Exposure in pushed history (assessment only)

- Remote state (`git ls-remote origin`, read-only): `refs/heads/feat/673-v6013-marketing-kit` = `refs/pull/680/head` = `8494bb1c`; `refs/pull/680/merge` = `0c2994f9`; `refs/heads/media/673-v6.0.13-marketing-kit` = `refs/pull/678/head` = `3ec3b1f6` (PR #678, closed 2026-11-13, its branch still present); `refs/heads/main` = `ad94b9dd`. The repository is public (`gh repo view`: visibility PUBLIC).
- Every kit string in F1 has been public since `3ec3b1f6` (2026-11-12) on the PR #678 ref and branch, and since `0b46e41c` on the PR #680 ref and branch. That includes the avatar description of E4, which contains the owner's initials (present at `3ec3b1f6:docs/marketing/failsafe-v6.0.13/PROVENANCE.md`). The lane governance strings are public on the PR #680 ref and branch only.
- On main: no kit file and no lane governance file. `git grep` at `ad94b9dd` finds none of the distinctive kit path segments (capture work directory, AI-tools install folder, sibling brand-font project, fixture workspace), with one exception: a sibling qualification-workspace path that is already on main in `.agent/staging/installed-653/vscode-1.145.2.json` lines 3 and 42. Main already has 22 files containing development-root paths.
- What the strings expose: the workstation directory layout (development root, repository checkout location, capture work directory, tool install folder and version), the name of a sibling project folder, and, through E4, the owner's initials. No user name, email, token or credential is in any of them; the identifier scan of iteration 4 (`PRIVACY-REVIEW.md` section 4) found no other identifier class.
- Options. Any rewrite is an owner decision; nothing here plans one.
  - (a) Accept the exposure and fix the tree only. The originals stay public in history.
  - (b) Delete the stale `media/673-v6.0.13-marketing-kit` branch. This does not remove `refs/pull/678/head`.
  - (c) Force-push a rewritten PR #680 branch. GitHub keeps `refs/pull/*` heads and cached views, so purging them needs GitHub Support, and existing clones and forks keep the objects. A rewrite would also destroy the sealed-evidence originals that this remediation relies on unless they are first retained outside Git.
  - (d) Choose the merge method. A merge commit, the method main uses (`git log --merges origin/main`, for example `ad94b9dd Merge #682`), carries the original commits into main's history. A squash merge brings only the corrected tree to main; the originals then stay only on the PR refs.

### F3. Distribution-rights evidence

- **Music** (`source/music/MUSIC_bed_takeC.wav`, retained outside Git, sha256 `a3079284...d5282`). The generation log `source/music/music-generation-log-redacted.json` records:
  - engine "ACE-Step 1.5 (2B turbo)", repo id "ACE-Step/Ace-Step1.5" and model revision `19671f406d603126926c1b7e2adc169acbcade22` at lines 26-28;
  - `"license": "MIT License"` at lines 29 and 152, and source revision `ca1e85fe9430179831e6bc6be790c332190a3866` at line 151;
  - a prompt requesting an instrumental with no vocals (line 32).
  The provenance prose names it an owner-chosen original bed with no third-party music (`PROVENANCE.md` line 53; `alt-signedout/PROVENANCE.md` line 36, with seed 20261110).
  Not in the repository: the model's licence text; any statement of terms covering generated output; the owner's selection record beyond prose.
- **Narration**. The tool is the locally installed Sonic Rift 0.9.1, which selects the model labelled "Qwen3 voice cloning" (`source/tools/failsafe_narration.py` lines 7, 34 and 85). The source voice is a designed synthetic voice, "Qwen3 voice design" (same file, line 5; `narrator-male-3.wav`, sha256 `e3d0b639...afead17f6`). The Apache-2.0 licence and "AI watermark on" are stated only in provenance prose (`PROVENANCE.md` line 52; `alt-signedout/PROVENANCE.md` line 35).
  Not in the repository: any model repository identifier or revision for the voice model; a licence record written by the tool; the licence or terms of Sonic Rift itself; any measurement showing that the watermark is present in the delivered audio.
- **Font**: DM Sans, SIL OFL 1.1, licence text shipped at `source/fonts/DMSans-OFL.txt` lines 1-4, next to the font file.
- **Logos**: FailSafe and MythologIQ release-branding assets from the published 6.0.13 VSIX (`PROVENANCE.md` line 46).
- **Third-party screens**: Statewright's Run History page (with its own header logo) from the owner's signed-in account, Statewright's public login page in the alternate cut, and VS Code and Chrome window chrome. The repository holds no permission or terms record for showing them.

### F4. Errata E1-E5 against the bytes (head `8494bb1c`)

- E1 `PROVENANCE.md` line 53 and E2 `alt-signedout/PROVENANCE.md` line 36 quote the music bed as `a3079284...14e3b`. The retained-file row and both manifests give `a3079284d3bae7254281026fae678f71239f67aaf03d8ed54be66fd2940d5282`, so the correct abbreviated suffix is `d5282`.
- E3 `alt-signedout/PROVENANCE.md` line 29 quotes the FailSafe logo as `74d5e8c6...f80e53cb0`. The logo blob at tag `v6.0.13` is `74d5e8c639e964db764a5f8fa1f631664d793ae2da477e849545dc1e80f53cb0`, so the correct suffix is `e80f53cb0`.
- E4 `PROVENANCE.md` line 27: the covered-avatar description names the avatar's content (the owner's initials). Removing the two-letter token and its quotes leaves an accurate sentence.
- E5, as defined by the seal (`SEAL-PR680.md` section 6, deviation 6): `alt-signedout/PROVENANCE.md` line 38 cites `source/edit/qa-transcription.json`, the main cut's file. The alternate cut's own file exists and is tracked: `alt-signedout/qa-transcription.json`, listed in both manifests. Its `heard` text is the signed-out narration and contains the "Stateright" / "state right" spellings six times, which matches line 38's own claim. The main cut's file contains "StateWrite" four times and the signed-in N5 line. So `alt-signedout/qa-transcription.json` is the correct citation.
- Observation O1, same class as E5 but outside the owner's E1-E5 list: `alt-signedout/PROVENANCE.md` line 23 cites `source/edit/edit-decision-list.json`. The alternate cut's own decision list is `alt-signedout/edit-decision-list.json`; its Chrome clip runs from source 17.056 to 53.156 s, matching line 25, whereas the main list runs from 18.008 to 38.283 s.
- Observation O2: the kit describes the eight mix exports as "rebuildable" (`RETAINED-OUTSIDE-GIT.md` lines 3 and 10-16; `docs/marketing/README.md` lines 3 and 19). No rebuild has been shown to be byte-identical, and the take1 `vscode.mkv` capture cannot be rebuilt.

### F5. Retained assets

`RETAINED-ASSETS.md` (sealed) records 1 of 10 matching (the music bed, two tools) and 9 absent; nothing has changed since. A "listed, not verified" disposition is supported for those nine paths, with the music bed recorded separately as verified. Complete source reproducibility cannot be claimed: nine deliverable files are unverified, the take1 VS Code capture is not rebuildable, and the published derivatives (F6) replace workstation paths with placeholders.

### F6. In-memory build of the corrected kit (no repository write)

A scratchpad builder (`build680i5.py`, sha256 recorded in the plan) reads exact blob bytes at `8494bb1c` and applies the exact text edits and placeholder rules declared in plan-680 iteration 5. It:
- changes 22 kit files: both DESCRIPTION, both PROVENANCE, 12 scanned source files and 6 same-class source files with unscanned extensions;
- updates 22 rows of the full manifest and 23 rows of the committed manifest, with both manifest sizes unchanged (11637 and 10462 bytes);
- leaves every MP4, MKV, WAV, PNG and TTF untouched;
- keeps every changed JSON file parseable and the build script compilable;
- leaves 0 boundary findings in the derived files apart from the 3 self-repository links that remain in them by design. The only remaining absolute paths are the fictional fixture default in two PowerShell rig scripts and the vendor's default Chrome install path, both in unscanned files.

## Blueprint Alignment

| Blueprint Claim | Actual Finding | Status |
|----------------|---------------|--------|
| Iteration 4 seal N1: 95 added findings, "none names the user" | 95 confirmed; E4 (initials) is a kit text item outside the boundary detectors, now in F4 | MATCH, with E4 noted |
| Iteration 4: kit text may not be edited (directive 1 of that cycle) | Superseded by the owner's HOLD directive items 1-4 | DRIFT (by owner decision) |
| `docs/marketing/README.md` line 3: editable sources "needed to rebuild it" | Nine deliverable files unverified; `vscode.mkv` not rebuildable (F5, O2) | DRIFT (owner wording) |
| Iteration 4 OWNER-ACCEPTANCE item 1: voice "Qwen3 voice cloning (Apache-2.0)" | Licence and watermark appear in prose only; no model id or licence record (F3) | DRIFT (evidence gap) |
| `docs/ARCHITECTURE_PLAN.md` | Makes no marketing-kit claim | MATCH (no claim) |

## Recommendations

1. (P1) Edit the 59 kit findings that can be edited into publication-safe text: placeholder derivatives for the source files, rewording for the fixture-path prose. Apply the same placeholders to the 6 same-class files with unscanned extensions. Preserve the originals byte-identical in the sealed commits.
2. (P1) Classify the 36 remaining findings individually as self-reference, legally required attribution, non-identifying drive-root name, bare profile root, or synthetic fixture, each with the detector-rule evidence above. Expected head count: 698 + 36 = 734. No scanner change and no suppression marker.
3. (P1) Correct E1-E5 exactly as in F4. Record O1 and O2 for the owner without editing them.
4. (P1) Add the AI-audio disclosure inside the one-paragraph descriptions. Document the rights basis with only the F3 evidence, and route each missing field to the owner.
5. (P2) Prepare the "listed, not verified" disposition for the nine paths, pending owner acceptance.
6. (P2) Report the history options (F2) to the owner, including the merge-method consequence. Plan no rewrite.

## Updated Knowledge

Shadow Genome event recorded (this brief): in a consumer repository the installed boundary lint treats that repository's own links and issue shapes as foreign, because its self-repository is fixed to Qor-logic. Its absolute-path detector matches bare drive-root names. Neither fact can be resolved by editing hash-bound records, so classification has to be per finding.

---

_Research complete. Findings are advisory - implementation decisions remain with the Governor._
