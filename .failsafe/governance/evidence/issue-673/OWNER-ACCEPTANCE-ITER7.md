# PR #680 kit remediation: owner-only items, prepared for decision (plan-680 iteration 7)

**Every item is open.** The implementer prepared the facts and does not accept, choose or approve anything on the owner's behalf. PR #680 stays draft and on HOLD. No merge is authorised.

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7 (sha256 `f4c463e3...157f`), audit PASS #1066.
- Kit paths are relative to `docs/marketing/failsafe-v6.0.13/`.
- This file supersedes `OWNER-ACCEPTANCE.md` (iteration 4) for the remediated head. That file is preserved unchanged.

## Item 1: disclosure wording

Both public descriptions now end with this sentence (LD2 D1 and D2):

> Disclosure: the narration is an AI-generated synthetic voice, not a recording of a real person, and the background music is AI-generated.

- **Basis:** the designed-voice provenance (`PROVENANCE.md` line 52, `alt-signedout/PROVENANCE.md` line 35) and the ACE-Step generation log (`source/music/music-generation-log-redacted.json` lines 26-29). See `RIGHTS-BASIS.md`.
- **Decision:** accept the wording, or amend it. An amendment changes the two description files and both manifests, so it needs a re-plan.

## Item 2: rights basis

`RIGHTS-BASIS.md` lists what the repository shows and an owner field for every gap:
- voice model identity, revision and licence record;
- Sonic Rift terms;
- watermark evidence;
- music licence text and generated-output terms;
- permission for the third-party screens shown.

Until the owner supplies evidence, both PROVENANCE files qualify the voice licence as "as stated in this record; no licence record from the tool, not independently verified", and the watermark as "setting reported as on (not independently verified)".

## Item 3: retained assets (LD10)

**Status: prepared, pending owner acceptance.** The music bed `source/music/MUSIC_bed_takeC.wav` (33408044 bytes, `a3079284d3bae7254281026fae678f71239f67aaf03d8ed54be66fd2940d5282`) is verified by size and SHA-256 against a retained copy (`RETAINED-ASSETS.md`, path 2).

The nine absent paths are recorded verbatim as **"listed, not verified"**:

| Path | Size | SHA-256 | Status |
|---|---|---|---|
| `source/captures/take1/vscode.mkv` | 33141130 | `d4b1869a4476d535b6aa76d59432602ff704c471ce3bc040ff1950d0595b65b8` | listed, not verified |
| `alt-signedout/mix/export-failsafe-6.0.13-statewright/manifest.json` | 1383 | `45f218257a529bb3f77e66b24f2366afabfe248a48e91470655b513e3b22c993` | listed, not verified |
| `alt-signedout/mix/export-failsafe-6.0.13-statewright/master.wav` | 17803916 | `b7444ae0f1bd613f1072018dd0abab385100a6be84252e29203b27d75abd4f7e` | listed, not verified |
| `alt-signedout/mix/export-failsafe-6.0.13-statewright/stems/track_001_bafdaee61e12.wav` | 17803916 | `95df389818df17b1b589e5ae8b71d69363d0e9acb2801a7ac5f61704c9babc31` | listed, not verified |
| `alt-signedout/mix/export-failsafe-6.0.13-statewright/stems/track_002_c24a96f5ef16.wav` | 17803916 | `c159d9c8f1efb836ef8ddc999c7d5555cfa0101647af2cfb0d571c78a41b8616` | listed, not verified |
| `source/mix/export-failsafe-6.0.13-statewright/manifest.json` | 1383 | `c1245f668949a2be9062071483683e1ed3d584789314607b8b1a6fca84a8232a` | listed, not verified |
| `source/mix/export-failsafe-6.0.13-statewright/master.wav` | 18516716 | `6f558b8c8e257f76d3118f58a22a4124be1a8477a27a571053a403543c4d68cc` | listed, not verified |
| `source/mix/export-failsafe-6.0.13-statewright/stems/track_001_2b563cedcfb1.wav` | 18516716 | `f57e36f4a0654d6d7e2d044bea446ab4d6594df10b881532c64422f5614b15e9` | listed, not verified |
| `source/mix/export-failsafe-6.0.13-statewright/stems/track_002_c8d2b1a5a660.wav` | 18516716 | `dcd01fa2c3dc33c8d3dd117edfacbd55c38f5ab912b569738d651d8e8eac7c26` | listed, not verified |

This remediation does not claim complete source reproducibility. The published kit now says the same (`RETAINED-OUTSIDE-GIT.md`, kit `README.md` line 26, `docs/marketing/README.md` lines 3 and 19). No retained file was regenerated, and the 10 retained digests are unchanged.

**Decision:** accept the "listed, not verified" disposition, or choose iteration 4's option (a) (supply the original files for verification) or option (c) (rebuild the eight mix exports, accepted only if byte-identical).

## Item 4: watch-and-listen (LD13)

The films are byte-identical to the sealed head `8494bb1c`, so acceptance applies to exactly:

| File | SHA-256 | Size | Duration / frames |
|---|---|---|---|
| `FailSafe-v6.0.13-Statewright-Demo.mp4` (main) | `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` | 4269897 | 64.300 s / 1929 |
| `FailSafe-v6.0.13-Statewright-Demo.en.srt` (main) | `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5` | | 12 cues |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.mp4` (alt) | `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` | 4243593 | 61.833 s / 1855 |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.en.srt` (alt) | `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb` | | 10 cues |

Play both films at normal speed with captions on. Any later change to these bytes voids the acceptance.

## Item 5: boundary classification (LD7)

The plan's LD7 table classifies all 95 iteration-4 boundary findings:
- 59 are resolved by edit or derivative (K1 51, K2 3, K3 5).
- 36 are kept: 35 at the head, plus row 25, whose singleton gate was replaced. The kept classes are K4 5, K5 1, G1 5, G2 21, G3 3 and G4 1.

Measured at the Phase 1 head (`QUALIFICATION-ITER7.md`):
- the installed lint reports 733 findings, which is main's 698 plus the 35 kept rows;
- the files-on-main rule passes;
- the added files carry exactly the 35 kept rows.

**Decision:** accept the classification of the kept findings, in particular G2 (bare drive-root names in hash-bound records). The alternative is publication-safe copies of the affected governance records, with the originals removed from the tree. That needs its own plan, leaves ledger report paths without a file at the head, and cannot cover the provenance-bound gates.

## Item 6: history exposure (LD11, research brief F2)

- The original kit strings are public on `refs/pull/680/head` and on the PR branch.
- The kit strings, including the E4 initials, are also on `refs/pull/678/head` and on the stale `media/673-v6.0.13-marketing-kit` branch.
- None is on main.
- No user name, email, token or credential is among them.

Options (no rewrite is planned):
- **(a)** Accept the exposure and fix the tree only. The originals stay public in history.
- **(b)** Delete the stale `media/673-v6.0.13-marketing-kit` branch. This does not remove `refs/pull/678/head`.
- **(c)** Force-push a rewritten PR #680 branch. GitHub keeps `refs/pull/*` heads and cached views, purging them needs GitHub Support, and existing clones keep the objects. The sealed originals must first be retained outside Git under their recorded digests.
- **(d)** Choose the merge method. A merge commit carries the original commits into main's history. A squash merge brings only the corrected tree to main.

## Item 7: merge GO

Marking PR #680 ready and merging it are owner actions. Publication anywhere (website, marketplace, social, README links) remains separately unauthorised.
