# PR #680 kit: owner-only items, prepared for decision (plan-680 iteration 4)

**Every item below is open.** The implementer prepared the facts and does not accept, choose or approve anything on the owner's behalf. The paths are relative to `docs/marketing/failsafe-v6.0.13/` unless they start with `.failsafe/` or `docs/`.

## Item 1: distribution rights and disclosure acceptance

| Element | Facts recorded in the kit | Where |
|---|---|---|
| Narration voice | Synthetic voice `narrator-male-3.wav` (a designed voice, not a real person; sha256 prefix `e3d0b639`). Generated locally with Sonic Rift 0.9.1 using Qwen3 voice cloning (Apache-2.0), with the AI watermark on. | `PROVENANCE.md` line 52; `alt-signedout/PROVENANCE.md` |
| Music | `source/music/MUSIC_bed_takeC.wav`, the owner-chosen original ACE-Step 1.5 bed (MIT licence) from the v6.0.12 film, with no third-party music. The bytes match the retained v6.0.12 copy (`RETAINED-ASSETS.md`, path 2). | `PROVENANCE.md` line 53 (note erratum E1 on its digest quote) |
| Font | DM Sans (SIL OFL 1.1). The licence text ships as `source/fonts/DMSans-OFL.txt` next to `source/fonts/DMSans[opsz,wght].ttf`. | `PROVENANCE.md` line 46 |
| Statewright footage | The main cut shows Statewright's Run History page from the owner's own signed-in account, with the account-name and avatar area covered (uniformity verified in `PRIVACY-REVIEW.md` section 2). The alt cut shows the public signed-out Log in page. | `PROVENANCE.md`; `alt-signedout/PROVENANCE.md` |
| FailSafe footage | Recorded with the published v6.0.13 Marketplace build (`mythologiq.mythologiq-failsafe` 6.0.13, win32-x64). Its VSIX digest equals the release record. | `PROVENANCE.md` lines 9-10; `MANIFEST-VERIFICATION.md` |
| Logos | Canonical release-branding logos from the published 6.0.13 VSIX, scaled down only. | `PROVENANCE.md` line 46 |

Disclosure wording to accept:
- `PROVENANCE.md` (both cuts) describes the synthetic voice, the AI watermark and the generated music bed.
- **Measured fact for the owner's decision:** neither `DESCRIPTION.md` (3 lines, main and alt) contains AI-generated-audio disclosure wording. Their text describes the product feature only. Whether a disclosure sentence should be added there is the owner's call. Adding one would change kit bytes, so it would need a new plan (see the LD1 consequence under item 4).

## Item 2: retained assets

One of the ten retained paths matches (the music bed). Nine are absent on this machine. The owner chooses (a), (b) "listed, not verified" or (c), as set out in `RETAINED-ASSETS.md`.

## Item 3: playback acceptance

Watch and listen to both cuts at normal speed with captions on:

| File | sha256 | Duration |
|---|---|---|
| `FailSafe-v6.0.13-Statewright-Demo.mp4` | `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` | 64.300 s |
| `FailSafe-v6.0.13-Statewright-Demo.en.srt` | `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5` | 12 cues |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.mp4` | `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` | 61.833 s |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.en.srt` | `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb` | 10 cues |

Points to listen for, from the measurements in `AV-QUALIFICATION.md`:
- In the main cut, "Open" at the start of the last line is quiet enough that the full-mix transcription dropped it. PROVENANCE line 55 documents this.
- Every caption stays on screen 0.3 s after its line ends, which is exactly at the tolerance limit.

## Item 4: errata acceptance (LD10)

Accept errata E1-E4 as recorded in `.failsafe/governance/evidence/issue-673/KNOWN-ERRATA.md`:
- **E1, E2:** the music-bed digest quoted with the wrong suffix, in both PROVENANCE files.
- **E3:** the FailSafe logo digest quoted with the wrong suffix in `alt-signedout/PROVENANCE.md`.
- **E4:** the avatar description at `PROVENANCE.md` line 27. It is privacy-relevant wording, recorded by location only.

There is also one observation from `AV-QUALIFICATION.md` section 6, not an erratum under LD10: `alt-signedout/PROVENANCE.md` line 38 cites the main cut's `source/edit/qa-transcription.json`.

**LD1 consequence:** this plan takes the accept path, so nothing in the kit is edited beyond the five manifest lines. If the owner later authorises any correction, the affected PROVENANCE file digests change, and with them the LD1 manifest values. That requires a new re-plan and audit with recomputed values before any write.

## Item 5: merge GO

Marking PR #680 ready for review and merging it are owner actions.

Any website, marketplace, social or README publication remains separately unauthorised (LD9).
