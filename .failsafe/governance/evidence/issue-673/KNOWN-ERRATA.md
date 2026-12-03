# v6.0.13 Marketing Kit: known errata (plan-680 iteration 4, LD10)

**Status of every item: pending owner acceptance (Owner-only item 4).** The implementer records these items and does not accept them. Following directive 1, the only kit change is the five LD1 manifest lines, so none of the text below is edited in the kit. If the owner later authorises a correction, the affected PROVENANCE digest changes, and with it the LD1 values. That needs a new re-plan and audit before any write.

| ID | Location | Quoted | Correct | Basis |
|---|---|---|---|---|
| E1 | `docs/marketing/failsafe-v6.0.13/PROVENANCE.md` line 53 | music bed `a3079284...14e3b` | `a3079284d3bae7254281026fae678f71239f67aaf03d8ed54be66fd2940d5282` (ends `d5282`) | Full-manifest row and `RETAINED-OUTSIDE-GIT.md` row for `source/music/MUSIC_bed_takeC.wav`. `14e3b` is the tail of the `VO_N6_m3-take1.wav` digest |
| E2 | `docs/marketing/failsafe-v6.0.13/alt-signedout/PROVENANCE.md` line 36 | music bed `a3079284...14e3b` | as E1 | as E1 |
| E3 | `docs/marketing/failsafe-v6.0.13/alt-signedout/PROVENANCE.md` line 29 | FailSafe logo `74d5e8c6...f80e53cb0` | `74d5e8c639e964db764a5f8fa1f631664d793ae2da477e849545dc1e80f53cb0` (ends `e80f53cb0`) | Blob `v6.0.13:FailSafe/extension/assets/release-branding/source-failsafe-studio.png`. The prefix-only quote of the same logo at `PROVENANCE.md` line 46 is correct |
| E4 | `docs/marketing/failsafe-v6.0.13/PROVENANCE.md` section 3, line 27 | the avatar description names the content of the covered avatar | wording is the owner's choice | Privacy-relevant wording; the only kit text hit of the LD5 identifier scan. Recorded here by location only; the text is not reproduced |

## Research-brief correction (F3)

The committed research brief `docs/research-brief-680-marketing-kit-manifest-2026-12-03.md` (ledger `#971`, finding F3) has two errors:
- **Scope:** it places all 37 digest quotes "in `PROVENANCE.md` and `alt-signedout/PROVENANCE.md`". The correct scope is 14 quotes in `PROVENANCE.md`, 13 in `alt-signedout/PROVENANCE.md` and 10 in `RETAINED-OUTSIDE-GIT.md`.
- **Classification:** it gives 27 internal / 8 external / 2 wrong. The correct classification is 27 / 7 / 3, because E3 was counted as a verified external reference after a prefix-only comparison.

The brief is ledger-hashed and is not edited. This file and plan iteration 4 carry the correction.

## Measurement

`pr680_md_digests.py --expect 27/7/3` (sha256 `2d518b6d...5de2`) and two independent scripts give the same classification at `9d85c6b9` and on the corrected tree (see `MANIFEST-VERIFICATION.md` section 1):
- a full quote must equal a digest;
- a quote with a suffix must match both prefix and suffix;
- only the two quotes at `PROVENANCE.md` line 46 are prefix-only.
