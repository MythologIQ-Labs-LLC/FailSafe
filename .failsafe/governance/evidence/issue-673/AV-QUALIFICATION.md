# PR #680 kit: audiovisual qualification (plan-680 iteration 4, Phase 2, LD4)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 4, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`
- Measured at: HEAD `f3cc2efe` (Phase 1 commit). The kit media bytes are identical to the PR baseline `0b46e41c`; only two manifests changed in Phase 1.
- Evidence only: nothing was re-encoded, regenerated or edited.
- Tools: installed `ffmpeg` / `ffprobe` (build `Lavf63.1.101`), and scratchpad scripts run with `python -I`. The scripts are not committed:

| Tool | sha256 | Role |
|---|---|---|
| `impl680/tools/captions680.py` | `fe83815facfb19d769ee7a0fc531d55a4c82b010829e8ae1fd732cb7469ccb9f` | SRT structure, cue text against `cues.json`, start and end tolerance 0.30 s (integer milliseconds, inclusive) |
| `impl680/tools/envcorr680.py` | `816bb4722ec8dec56efa423dafda0e22887271326939af492e8d5c6f18806871` | take-envelope cross-correlation (mono 8 kHz, 10 ms RMS, mean removed, lags -0.30 to +0.30 s) |
| `impl680/tools/transcript680.py` | `cb7b579b5041936e700848603177e0037b16185e952e7905328cc12f179db525` | word alignment of the QA transcription against the captions, and `transcript.md` equality |
| `impl680/tools/meta680.py` | `f6a423cb567712d674d1a9814e3d45e002e00bc699f03e52b171f2ab48cd38dc` | PNG chunks, RIFF chunks, container tags |

Files under test (paths relative to `docs/marketing/failsafe-v6.0.13/`):

| File | sha256 |
|---|---|
| `FailSafe-v6.0.13-Statewright-Demo.mp4` (main) | `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.mp4` (alt) | `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` |
| `FailSafe-v6.0.13-Statewright-Demo.en.srt` (main) | `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5` |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.en.srt` (alt) | `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb` |
| `source/captures/take1/console.mkv` | committed manifest row |
| `source/captures/edge-signedin/statewright-runs-signedin-redacted.mkv` | committed manifest row |

## 1. Streams: PASS

Commands:
- `ffprobe -v error -count_frames -show_entries stream=codec_type,width,height,r_frame_rate,nb_read_frames,sample_rate,channels:format=duration -of compact <file>`
- `ffprobe -v error -select_streams v -show_entries frame=pts_time -of csv=p=0 <file>` (first and last value)

| File | Video | Decoded frames | Duration | First / last pts | Audio | Expected | Result |
|---|---|---|---|---|---|---|---|
| main MP4 | 1920x1080, 30/1 | 1929 | 64.300 s (1929/30 = 64.300) | 0.000 / 64.267 | AAC 48000 Hz, 2 ch | 1929, 64.300 s | PASS |
| alt MP4 | 1920x1080, 30/1 | 1855 | 61.833 s (1855/30 = 61.8333) | 0.000 / 61.800 | AAC 48000 Hz, 2 ch | 1855, 61.833 s | PASS |
| `console.mkv` | 1920x1188 | 67 | N/A (no container duration) | 16.874 / 42.468 | none | 1920x1188, 67, 16.874 / 42.468, no audio | PASS |
| redacted clip | 1880x870, 30/1 | 600 | 20.000 s | 0.000 / 19.967 | none | 1880x870, 600, 20.000 s, no audio | PASS |

## 2. Integrity: PASS

`ffmpeg -nostdin -v error -xerror -i <file> -f null -`: exit 0 and 0 bytes of stderr for all four files.

## 3. Loudness and clipping: PASS

Commands: `ffmpeg -i <mp4> -af ebur128=peak=true -f null -` and `ffmpeg -i <mp4> -af astats -f null -`.

| File | Integrated (target -16.0 +/- 1.0 LUFS) | True peak (max -1.0 dBTP) | LRA | astats peak level | Sample max / min | DC offset ch1 / ch2 (max 0.001) | Result |
|---|---|---|---|---|---|---|---|
| main | -16.1 LUFS | -1.1 dBTP | 10.9 LU | -1.094 dB | 0.881662 / -0.879241 | 0.000072 / 0.000245 | PASS |
| alt | -16.0 LUFS | -1.1 dBTP | 11.0 LU | -1.097 dB | 0.881332 / -0.879465 | 0.000077 / 0.000252 | PASS |

Neither file has a sample at 0 dBFS. The values equal those recorded in PROVENANCE (-16.1 / -1.1 for main, -16.0 / -1.1 for alt).

## 4. Caption timing and text: PASS

Command: `python -I captions680.py <srt> <cues.json> <duration>`. Main uses `source/mix/cues.json` and alt uses `alt-signedout/mix/cues.json`. Both SRTs parse with cues numbered 1..N and no gaps, times monotonic and non-overlapping, and every cue ending before the video duration (`structure_problems=[]`).

| Line | Main cues | Main start / end delta (ms) | Alt cues | Alt start / end delta (ms) | Text equal |
|---|---|---|---|---|---|
| N1 | 1 | 0 / 300 | 1 | 0 / 300 | yes / yes |
| N2 | 2 | 57 / 300 | 2 | 57 / 300 | yes / yes |
| N3 | 3-4 | 88 / 300 | 3-4 | 88 / 300 | yes / yes |
| N4 | 5 | 81 / 300 | 5 | 81 / 300 | yes / yes |
| N5 | 6-10 | 55 / 300 | 6-8 | 66 / 300 | yes / yes |
| N6 | 11-12 | 65 / 300 | 9-10 | 69 / 300 | yes / yes |

Main has 12 cues and alt has 10. All lines pass. **Margin note:** every line's last cue ends exactly 300 ms after `start + seconds`. That is the tolerance limit, which is inclusive (`<= 0.30 s`). The uniform value is consistent with a constant 0.3 s caption hold after each line (inferred from the measurement, not from the build script). The check passes as specified, with no margin on the end side.

Negative controls on temporary SRT copies, each exit 1:
- main cue 3 shifted +0.5 s -> N3 start delta 588 ms, `FAIL`;
- alt cue 10 shifted +0.5 s -> N6 end delta 800 ms, `FAIL`.

## 5. Audio-to-caption synchronisation (take-envelope correlation): PASS

Command: `python -I envcorr680.py <mp4> <cues.json> <selected takes dir> [--offset S]`. Takes come from `source/narration/selected-signedin/` (main) and `selected-signedout/` (alt). Lag is measured in film time. Pass requires peak >= 0.60 and |lag| <= 0.05 s.

| Line | Main take | Main start | Peak | Lag (s) | Alt take | Alt start | Peak | Lag (s) |
|---|---|---|---|---|---|---|---|---|
| N1 | `VO_N1_m3-take3.wav` | 0.500 | 1.000 | 0.00 | `VO_N1_m3-take3.wav` | 0.500 | 1.000 | 0.00 |
| N2 | `VO_N2_m3-take1.wav` | 7.400 | 0.996 | 0.00 | `VO_N2_m3-take1.wav` | 7.400 | 0.997 | 0.00 |
| N3 | `VO_N3_m3-take3.wav` | 21.253 | 0.979 | 0.00 | `VO_N3_m3-take3.wav` | 22.205 | 0.989 | 0.00 |
| N4 | `VO_N4_m3-take3.wav` | 32.859 | 0.993 | 0.00 | `VO_N4_m3-take3.wav` | 33.811 | 0.994 | 0.00 |
| N5 | `VO_N5_m3v2-take1.wav` | 37.944 | 0.981 | 0.00 | `VO_N5_m3-take1.wav` | 39.780 | 0.994 | 0.00 |
| N6 | `VO_N6_m3-take2.wav` | 56.394 | 0.985 | 0.00 | `VO_N6_m3-take1.wav` | 53.319 | 0.997 | 0.00 |

Main 6/6 and alt 6/6 pass. Positive control (`--offset 0.5`, every claimed start moved +0.50 s): main 0/6 pass, peaks 0.105-0.298; alt 0/6 pass, peaks 0.105-0.273. Both runs exit 1. As the plan states, this confirms speech with the take's envelope at the cued time. It does not prove take identity.

## 6. Transcription: PASS (one documented difference)

Command: `python -I transcript680.py <srt> <qa-transcription.json> <transcript.md> [--allow WORD@POS]`. This normalises case, punctuation and the documented "Statewright" homophones (Stateright, StateWrite, "state right").

- **Main** (`source/edit/qa-transcription.json`): 109 caption words against 108 heard. One difference remains after homophones: the deletion of `open` at word 96, the first word of N6. PROVENANCE.md line 55 documents it ("'Open' at the start of the last line was dropped in the full-mix pass"), and the isolated re-transcription quoted there reads "OpenStateRite". Without `--allow`, the run exits 1 (`UNEXPLAINED`). With `--allow open@96`, it exits 0 (`DOCUMENTED`).
- **Alt** (`alt-signedout/qa-transcription.json`): 95/95 words, 0 differences, exit 0.
- `transcript.md` "Narration script (as captioned)" equals the caption text in order: True for both.
- Observation (not a failure, not edited): `alt-signedout/PROVENANCE.md` line 38 cites `source/edit/qa-transcription.json`, which is the main cut's file. The alt cut's transcription is `alt-signedout/qa-transcription.json`.

## 7. Thumbnails: PASS

- `thumbnail.png` and `alt-signedout/thumbnail.png` are both 1920x1080.
- `ffmpeg` `ssim` filter against the film frame at the timestamp PROVENANCE names: main 35.0 s gives `All:1.000000`, and alt 35.5 s gives `All:1.000000`. The threshold is 0.95.
- PNG chunks for both are `IHDR`, `pHYs`, `IDAT`..., `IEND`. There is no `tEXt`, `zTXt`, `iTXt` or `eXIf` chunk.

## 8. Metadata (shared with LD5): PASS

`python -I meta680.py docs/marketing/failsafe-v6.0.13` reports `FLAGS 0`:
- **PNG (6 files):** no text-bearing chunk.
- **WAV (34 files):** each has only `fmt ` and `data` chunks, with no `LIST`/`bext`/`iXML`, and no ffprobe tags.
- **MP4 (2 files):** title `FailSafe v6.0.13: Open Statewright run history from FailSafe`, encoder `Lavf63.1.101`, stream encoder `Lavc63.1.101 libx264`, handler `SoundHandler`, language `und`, plus brand fields.
- **MKV (2 files):** `ENCODER` and stream `ENCODER`, plus stream `DURATION` on the redacted clip.

The only container text is the title and encoder strings.

## 9. Human playback

Owner-only item 3 (see `OWNER-ACCEPTANCE.md`). Not performed by the implementer.

## Summary

Streams, integrity, loudness, captions, synchronisation, transcription, thumbnails and metadata all PASS. Every positive or negative control was detected (captions 2/2, correlation 12/12 failing at +0.5 s, transcription without allowance failing).
