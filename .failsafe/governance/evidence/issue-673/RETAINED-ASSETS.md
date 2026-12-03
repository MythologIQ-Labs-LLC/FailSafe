# PR #680 kit: retained-asset verification (plan-680 iteration 4, Phase 2, LD6)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 4, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`
- Reference list: `docs/marketing/failsafe-v6.0.13/RETAINED-OUTSIDE-GIT.md` (10 rows, equal to the 10 retained rows of `SHA256SUMS-full-deliverable.txt`; asserted by `verify680.py`, see `MANIFEST-VERIFICATION.md`)
- Tools, each named per path below:
  - **T1:** scratchpad checker `impl680/tools/retained680.py`, sha256 `47dcb1f9adc7ec9db2703cf9e48dd1bf4176d426308f8e3843e51120646b6941`, run with `python -I`. It takes explicit `--pair <manifest path> <local file>` arguments and opens files read-only.
  - **T2:** Git for Windows `sha256sum` (`/usr/bin/sha256sum`), with file size from `stat -c %s`.
- No file was moved, modified, copied into the kit or regenerated. The committed manifests and `RETAINED-OUTSIDE-GIT.md` are unchanged.

## Results

| # | Manifest path | Listed size | Listed sha256 | Status | Local copy (location class) | Tools |
|---|---|---|---|---|---|---|
| 1 | `source/captures/take1/vscode.mkv` | 33141130 | `d4b1869a4476d535b6aa76d59432602ff704c471ce3bc040ff1950d0595b65b8` | absent | none found | T1 |
| 2 | `source/music/MUSIC_bed_takeC.wav` | 33408044 | `a3079284d3bae7254281026fae678f71239f67aaf03d8ed54be66fd2940d5282` | **match** | v6.0.12 marketing kit local copy in the repository's gitignored local-docs area (outside Git) | T1: size 33408044, sha256 equal; T2: `a3079284d3bae7254281026fae678f71239f67aaf03d8ed54be66fd2940d5282`, size 33408044 |
| 3 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/manifest.json` | 1383 | `45f218257a529bb3f77e66b24f2366afabfe248a48e91470655b513e3b22c993` | absent | none found | T1 |
| 4 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/master.wav` | 17803916 | `b7444ae0f1bd613f1072018dd0abab385100a6be84252e29203b27d75abd4f7e` | absent | none found | T1 |
| 5 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/stems/track_001_bafdaee61e12.wav` | 17803916 | `95df389818df17b1b589e5ae8b71d69363d0e9acb2801a7ac5f61704c9babc31` | absent | none found | T1 |
| 6 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/stems/track_002_c24a96f5ef16.wav` | 17803916 | `c159d9c8f1efb836ef8ddc999c7d5555cfa0101647af2cfb0d571c78a41b8616` | absent | none found | T1 |
| 7 | `source/mix/export-failsafe-6.0.13-statewright/manifest.json` | 1383 | `c1245f668949a2be9062071483683e1ed3d584789314607b8b1a6fca84a8232a` | absent | none found | T1 |
| 8 | `source/mix/export-failsafe-6.0.13-statewright/master.wav` | 18516716 | `6f558b8c8e257f76d3118f58a22a4124be1a8477a27a571053a403543c4d68cc` | absent | none found | T1 |
| 9 | `source/mix/export-failsafe-6.0.13-statewright/stems/track_001_2b563cedcfb1.wav` | 18516716 | `f57e36f4a0654d6d7e2d044bea446ab4d6594df10b881532c64422f5614b15e9` | absent | none found | T1 |
| 10 | `source/mix/export-failsafe-6.0.13-statewright/stems/track_002_c8d2b1a5a660.wav` | 18516716 | `dcd01fa2c3dc33c8d3dd117edfacbd55c38f5ab912b569738d651d8e8eac7c26` | absent | none found | T1 |

The T1 summary line is `rows=10 {'match': 1, 'mismatch': 0, 'absent': 9}`.

**Negative control:** T1 was run with path 2 paired to a different committed kit file (a narration take). It reported `mismatch` for path 2 and `rows=10 {'match': 0, 'mismatch': 1, 'absent': 9}`, so the checker compares bytes and does not accept any present file.

Absence is not a pass. The nine absent paths are unverified on this machine.

## Disposition (Owner-only item 2): open

The owner chooses one option:
- **(a)** Supply the location of the original deliverable files for SHA-256 verification.
- **(b)** Accept the nine absent paths as "listed, not verified".
- **(c)** Authorise rebuilding the eight rebuildable mix exports, accepted only if byte-identical to the listed SHA-256. `vscode.mkv` is not rebuildable.

If the owner chooses (b), this file and `MERGE-ADMISSION.md` record those nine paths verbatim as: "listed, not verified".

No disposition has been chosen. The implementer does not choose on the owner's behalf.
