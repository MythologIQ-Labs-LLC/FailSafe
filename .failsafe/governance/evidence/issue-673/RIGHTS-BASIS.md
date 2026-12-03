# PR #680 v6.0.13 Marketing Kit: distribution-rights basis (plan-680 iteration 7, LD9)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7, sha256 `f4c463e3b663f4295a7ef9c6500a1ed35e7cc7f3cc0d0f3bb36dbaf52cbc157f`. Audit PASS, ledger #1066.
- Scope: evidence only. Each row records what the repository shows, with a citation, and an owner field for every gap. Nothing here grants, asserts or accepts a licence on the owner's behalf. The research brief `docs/research-brief-680-remediation-2026-12-03.md` (finding F3) is the measurement this file rests on.
- Kit paths below are relative to `docs/marketing/failsafe-v6.0.13/`. Line numbers refer to the files at the Phase 1 commit that adds this record.

| Element | What the repository shows | Citation | Not shown (owner field) |
|---|---|---|---|
| Music bed | Generated with ACE-Step 1.5 (2B turbo), repository id `ACE-Step/Ace-Step1.5`, model revision `19671f406d603126926c1b7e2adc169acbcade22`. The generator wrote `"license": "MIT License"` in its own log. The bed is the same file as in the v6.0.12 kit and matches a retained copy by size and SHA-256 (`RETAINED-ASSETS.md`, path 2). | `source/music/music-generation-log-redacted.json` lines 26-29 and 149-152 | The licence text itself, and the terms that apply to generated output. |
| Narration voice | Generated locally with Sonic Rift 0.9.1, using the model entry labelled "Qwen3 voice cloning". The source is a designed synthetic voice ("Guide" voice design), not a recording of a real person. | `source/tools/failsafe_narration.py` lines 5, 7, 34 and 85; `PROVENANCE.md` line 52; `alt-signedout/PROVENANCE.md` line 35 | Model identifier and revision; a licence record for the model; Sonic Rift terms of use. |
| Voice licence statement | "Apache-2.0" appears only in PROVENANCE prose. No tool artefact in the kit carries a licence record for the voice model. Both PROVENANCE files now qualify the statement as "as stated in this record; no licence record from the tool, not independently verified". | `PROVENANCE.md` line 52; `alt-signedout/PROVENANCE.md` line 35 (LD2 edit L) | A licence record from the tool or model publisher. |
| AI watermark | "AI watermark on" appears only in PROVENANCE prose. No tool artefact in the kit records the setting. Both PROVENANCE files now read "AI watermark setting reported as on (not independently verified)". | `PROVENANCE.md` line 52; `alt-signedout/PROVENANCE.md` line 35 (LD2 edit W) | Evidence of the watermark setting (tool configuration or output check). |
| Font | DM Sans, SIL Open Font License 1.1. The licence text ships with the font, as OFL condition 2 requires. | `source/fonts/DMSans-OFL.txt`; `source/fonts/DMSans[opsz,wght].ttf`; `PROVENANCE.md` line 46 | None recorded. |
| Logos | This project's own release branding, taken from the published 6.0.13 VSIX and only scaled down. | `PROVENANCE.md` line 46 | None recorded. |
| Third-party screens | The films show Statewright web pages (the owner's signed-in Run History page with the account area covered, and the public signed-out Log in page), plus VS Code and Chrome. | `PROVENANCE.md`; `alt-signedout/PROVENANCE.md`; `.failsafe/governance/evidence/issue-673/PRIVACY-REVIEW.md` | No permission record for displaying the third-party pages. |

## Disclosure

Both public descriptions (`DESCRIPTION.md` and `alt-signedout/DESCRIPTION.md`, LD2 D1 and D2) now state that the narration is an AI-generated synthetic voice, not a recording of a real person, and that the background music is AI-generated. The basis is in the narration and music rows above. Accepting or amending that wording is Owner-only item 1.

## Open owner fields

Owner-only item 2 lists every field marked "Not shown". With evidence in hand, a later plan can replace the LD2 L and W qualifiers. Until then the published text states only what the repository supports.
