# PR #680 v6.0.13 Marketing Kit: remediation record (plan-680 iteration 7, Phase 1)

- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7, sha256 `f4c463e3b663f4295a7ef9c6500a1ed35e7cc7f3cc0d0f3bb36dbaf52cbc157f`.
- Audit: PASS, ledger #1066, report `.failsafe/governance/evidence/issue-673/AUDIT-PLAN-iter7.md`. The audit's binding interpretation is followed: old text that holds a path shape, the owner's initials or the sibling-project docstring line is described here, not reproduced, so this file adds no publication-boundary finding.
- Session: `2026-12-03T0325-3a18dd`.
- Starting point: HEAD `39ea5a7c`. Its `docs/marketing` tree equals the sealed head `8494bb1c`.
- Kit paths are relative to `docs/marketing/failsafe-v6.0.13/` unless they start with `docs/`.
- The sealed originals of all 28 files stay byte-identical and reachable at `8494bb1c` and `0b46e41c`. No history is rewritten.

## 1. Production command line

```
python -I <scratchpad>/impl680i7/tools/apply680i7.py .
```

The command was run from the worktree root with no override flag, and printed `OK 28 files written and re-hashed` (exit 0). Before that, a dry run on a temporary copy of `docs/marketing` gave the same result.

The script implements LD5:
1. Read the 28 files and assert each starting SHA-256 and line-ending profile.
2. Assert that each LD2 `old` occurs exactly once on its line, and that each LD3 rule's per-file hit count and changed-line set equal LD1. The rules' identities (segment count, slash-form length and sha256) are checked against the LD3 table.
3. Build the 26 texts in memory and assert each new SHA-256, size and changed-line set.
4. Build both manifests and assert the changed rows, sizes and SHA-256.
5. Write the 28 files through a temporary file and `os.replace`, then re-hash them.

The edit text and placeholder rules come from the plan author's builder `build680i7.py` (sha256 `15a89379...a710`, the value pinned in the plan).

**Deviation (line endings):**
- The plan's recon says none of the 28 files contains CR. Measured at `8494bb1c`, ten of the eleven derived JSON files and `source/tools/build_6013.py` are stored with CRLF line endings, and all eleven derived JSON files have no final LF.
- Because the LD1 starting digests pin those bytes exactly, step 1 checks each file against its measured profile (CR count and final-LF state) instead of "no CR". For the other 16 files the profile is the plan's "no CR, exactly one final LF".
- The derivation is a pure substring replacement and keeps line endings. Every LD1 digest is still reproduced.
- `docs/marketing/README.md` has no `-text` attribute, so with `core.autocrlf` its working copy is CRLF while the blob is LF. It is read LF-normalised and written LF.

## 2. Per-file digests and sizes (all 28 equal the LD1 pins)

| # | File | Old sha256 | New sha256 | Bytes |
|---|---|---|---|---|
| 1 | `DESCRIPTION.md` | `999ef4743afad14fa0355268124ba0ab90acbf98bf4ad0982dec5ea70d8e7821` | `aa77add33f0e47677fc8e60c47ce7076f878bd92b7ee60c84dc314e5e46f19d5` | 792 -> 930 |
| 2 | `alt-signedout/DESCRIPTION.md` | `517fa16541c73ae342ba98b0c49e197eb1eeba4f6f0d873268a5efe74297189f` | `668e8f2a0f6a2c2c5481e641eac1ece3ee680bf108a4aa05409aaedc2b3466cc` | 660 -> 798 |
| 3 | `PROVENANCE.md` | `585575b7b8e87fbce62f56c25e050befac932b00b50020bccac72670f5cbd5b3` | `af0ce0bba0caadfcaa65b88417759d7b54e31d219f15243c80a1018c43fa4993` | 11190 -> 12619 |
| 4 | `alt-signedout/PROVENANCE.md` | `0c4e0ff236b705ab44b52e4ee9547f7bed5fbae7e5c9b975c1bb43caebe959d5` | `4cf147b0724c987450dcf4533fd09f31f319bbf4446f874bfc676e903c7a546f` | 10005 -> 11492 |
| 5 | `alt-signedout/edit-decision-list.json` | `c8637919563a0dd129bdc181694e23c33e970c47fa30358b4306cd4ea59d48c7` | `1d9eaab0a462066fb6bcf042ac2aba592129c96415dabe4bbf52f9d20c9e91fb` | 3487 -> 3349 |
| 6 | `alt-signedout/mix/cues.json` | `436a0fc66ed942766dd5ccd4dfa7494be60039942ecef6a2436d565721f60c5d` | `a4c0c95d59d94ea494f9ff29f8ccd19d2120a209b25f8a50207c53af0b6d625c` | 1960 -> 1822 |
| 7 | `alt-signedout/mix/mix-log-failsafe-6.0.13-statewright.json` | `eb799f01bc8f9aa0885add9631cfc720f87b72cbafa18a54a14825ebccb1fdee` | `a348a147a0debde6921b65260e4b89fa475186149981dd57d676ea4f029be962` | 1978 -> 1936 |
| 8 | `source/edit/edit-decision-list.json` | `c7bf76796b5588bb421a039103366e67c6634601d0ba1d4e9cb39f2c30fc7601` | `3fc1458198e16ecf3027b37a231986028950c8d0ac75172a8128fddab13c8c7c` | 3951 -> 3793 |
| 9 | `source/mix/cues.json` | `80b994250330f1de636516353aa68ea372b5a9ffc99485da8ef4b4cb857af91b` | `f6adce1a4e0cdf4e1286d6467bc46922c7da69893549308b0e7751a43e9e1a0d` | 2058 -> 1920 |
| 10 | `source/mix/mix-log-failsafe-6.0.13-statewright.json` | `79262ba3e794fe1c34e98fbe02db3a7b635ab7c7afcf3ee3cb91eaf179020530` | `dcf050a7c4dcf38fb4506bd3b69841bc7934ad4e59fb97fdb52ebb92fcab4700` | 1981 -> 1939 |
| 11 | `source/music/music-generation-log-redacted.json` | `bbea23e82174188edbc1c67011af97e3ad1e7de5a9e34a939069d8e17549daad` | `d809ac5367b1c940c97d23530e116187b377af9a5da1f741c41618222dd7f6a5` | 4961 -> 4767 |
| 12 | `source/narration/picks-signedout.json` | `a90518d6734926800f817b630c872cadd6e4ccd564684873fe912d57a618fb8a` | `ac79b5f551971451c9dc5f9cd717e334e1362a5c96dee74544dada10d85ba060` | 519 -> 399 |
| 13 | `source/narration/picks.json` | `7990ca8d9d594e1dc007c715a0bfcb2c79a333a69f8082488ac4ffb789453b57` | `81428dc7496950c70739e20412bb2d8166247736e441d905630d0c719ae04fba` | 519 -> 399 |
| 14 | `source/narration/scores-6013-n5v2.json` | `32b4a47555dcfbf66fc7d9a41d5e451e5b98479ca78bee8b4501e996e6b39c1f` | `6d23e704204c983d4906756a3e54aab71ea19f8d8c8a387d99e23e02c36cb697` | 2668 -> 2632 |
| 15 | `source/narration/scores-6013.json` | `f9a10db43cd956b10d998e52d47197ec90036668f14fdd98263965f3e39ff599` | `cb0c850beba088c78b680edb3d9b0708b883116f2ac9317b8b6ced841aea795f` | 12847 -> 12811 |
| 16 | `source/tools/build_6013.py` | `22ff00b79c7e92b97a7ce80bd7c3cbf2a59e4e0bcc8ada71fb99669926c507c7` | `7a8f66834075272293570d78f54405db3e781670346b5534b10a472bb630a3f8` | 20567 -> 20415 |
| 17 | `source/rig/launch-6013.ps1` | `45d719980116a79ce4296d4fbb4315205aa018992f2241a618215362734edff5` | `c5b3015a00ebe39161650187b400e1fc9e15c74d5504491b1f84a988086b7664` | 3546 -> 3469 |
| 18 | `source/rig/open-console.cmd` | `9852c032180fd6b87b09c5455120efed330f2c130143a4a10ba199dd4ae246d6` | `83fdfb281363eb3411d120c3624e382dd4d1d4486a65a03a6e11462bf0bdf576` | 1095 -> 1055 |
| 19 | `source/rig/prep-6013.ps1` | `ae17fd27a76905868d5905dc9c38c50d5868c55cdf9067f34f7c5877a9116469` | `b34aa395a1e2848cd76acf80fe03dc38098b2c7ac0efffa9e9308a025b30c310` | 2317 -> 2215 |
| 20 | `source/rig/lib.cjs` | `5b94d2f67dc73b899055a8e7d07a75b1d621c9004cde25cf662bbcae6c3fd6d3` | `e4092862ff5856c6c9ccfba04f06f22aefb183d004106fa8652db90e9fb5e053` | 7059 -> 6975 |
| 21 | `source/tools/run_narration.sh` | `2605cfda66b3f88d207cff296627c96459e570bf9f385da9cc8e1a02851ac132` | `727c07f4cc69f0db0a8a60c106a135fc1b8f4a8ef984a08c4839ffb9c571eab2` | 836 -> 760 |
| 22 | `source/tools/run_narration_n5v2.sh` | `2a5887f86241a95e326b0586b9d6226e09811358c42adbea80abcd2217d3e73c` | `e95e72eeab776621820e85f0f9eb9f880b0e3bc5582145a6fb0bb2e07f09d43d` | 837 -> 761 |
| 23 | `source/tools/failsafe_narration.py` | `4d008d13c59b25ed67d9bf496d158119d0417c4bea3ed2860b2a3599d6258eba` | `cd447fbd1cce81c3bb38e582cc1fa0b8b939c82675697fd8595cd108aacaa80b` | 4298 -> 4236 |
| 24 | `RETAINED-OUTSIDE-GIT.md` | `1dca448a3c7c272b33acfeb787c9c157e367fc9803fd354351df95ac0b666736` | `616e7621f8d811951c46c85e4eea6119e1c03a63a5565acabb15987ee3a1d5c5` | 2161 -> 2475 |
| 25 | `README.md` | `553664678febed69270086bf8f8861bf936298c24d7efbf33c62f7db954b2bdd` | `8fa971319776e6dd2c383a75b4e9ed3c1bd83f99e04a11df77a6997b35d1e9e8` | 2279 -> 2342 |
| 26 | `docs/marketing/README.md` | `b7b05d2ab5a50c662b9a02dbf249bcdb940f2cfd254ce473ff4df2f34ec87e9e` | `4115abec15a8fa58d312e75cb70b8a23914c5d02e67afa103c31c3204fa306e9` | 1556 -> 1824 |
| 27 | `SHA256SUMS-full-deliverable.txt` | `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` | `7b15e8a5693880861a67bf8a4d7e10f94bc21588ef0ea672c4c4c1494299286c` | 11637 -> 11637 |
| 28 | `SHA256SUMS.txt` | `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70` | `ee2ff75feed78cf6eccc92edb9eea90ad05a3071ddc2aa05c82de8726a3a9755` | 10462 -> 10462 |

Both films are unchanged:
- main `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231`;
- alt `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4`.

The other 74 untouched kit files are byte-identical to `8494bb1c` as well (76/76 in total).

## 3. Derivative map (LD3, rows 5-22)

The rules are the LD3 placeholders, identified by role:

| Rule | Role | Replacement |
|---|---|---|
| R1 | VS Code archive in a sibling qualification workspace | `<vscode-archive-1.145.2>` |
| R2 | `playwright-core` module in a sibling workspace | `<playwright-core>` |
| R3 | a sibling project's brand-font folder | `<font-source>` |
| R4 | demo-workspace source folder | `<fixture-source>` |
| R5 | repository checkout root | `<repo>` |
| R6 | Sonic Rift 0.9.1 install | `<sonic-rift-app>` |
| R7 | already-redacted profile prefix | `<user-home>` |

The prefixes themselves are not reproduced. Each matches the LD3 identity row: drive plus segment count, slash-form length, and the sha256 of the slash form.

| # | File | Rules applied | Changed lines | Original sha256 (sealed manifest row) | Derivative sha256 |
|---|---|---|---|---|---|
| 5 | `alt-signedout/edit-decision-list.json` | R5 x6 | 42, 51, 60, 69, 78, 87 | `c8637919563a0dd129bdc181694e23c33e970c47fa30358b4306cd4ea59d48c7` | `1d9eaab0a462066fb6bcf042ac2aba592129c96415dabe4bbf52f9d20c9e91fb` |
| 6 | `alt-signedout/mix/cues.json` | R5 x6 | 4, 13, 22, 31, 40, 49 | `436a0fc66ed942766dd5ccd4dfa7494be60039942ecef6a2436d565721f60c5d` | `a4c0c95d59d94ea494f9ff29f8ccd19d2120a209b25f8a50207c53af0b6d625c` |
| 7 | `alt-signedout/mix/mix-log-failsafe-6.0.13-statewright.json` | R6 x1 | 3 | `eb799f01bc8f9aa0885add9631cfc720f87b72cbafa18a54a14825ebccb1fdee` | `a348a147a0debde6921b65260e4b89fa475186149981dd57d676ea4f029be962` |
| 8 | `source/edit/edit-decision-list.json` | R5 x7 | 29, 53, 62, 71, 80, 89, 98 | `c7bf76796b5588bb421a039103366e67c6634601d0ba1d4e9cb39f2c30fc7601` | `3fc1458198e16ecf3027b37a231986028950c8d0ac75172a8128fddab13c8c7c` |
| 9 | `source/mix/cues.json` | R5 x6 | 4, 13, 22, 31, 40, 49 | `80b994250330f1de636516353aa68ea372b5a9ffc99485da8ef4b4cb857af91b` | `f6adce1a4e0cdf4e1286d6467bc46922c7da69893549308b0e7751a43e9e1a0d` |
| 10 | `source/mix/mix-log-failsafe-6.0.13-statewright.json` | R6 x1 | 3 | `79262ba3e794fe1c34e98fbe02db3a7b635ab7c7afcf3ee3cb91eaf179020530` | `dcf050a7c4dcf38fb4506bd3b69841bc7934ad4e59fb97fdb52ebb92fcab4700` |
| 11 | `source/music/music-generation-log-redacted.json` | R5 x4, R6 x2, R7 x3 | 20, 21, 22, 52, 54, 78, 80, 104, 106 | `bbea23e82174188edbc1c67011af97e3ad1e7de5a9e34a939069d8e17549daad` | `d809ac5367b1c940c97d23530e116187b377af9a5da1f741c41618222dd7f6a5` |
| 12 | `source/narration/picks-signedout.json` | R5 x6 | 2, 3, 4, 5, 6, 7 | `a90518d6734926800f817b630c872cadd6e4ccd564684873fe912d57a618fb8a` | `ac79b5f551971451c9dc5f9cd717e334e1362a5c96dee74544dada10d85ba060` |
| 13 | `source/narration/picks.json` | R5 x6 | 2, 3, 4, 5, 6, 7 | `7990ca8d9d594e1dc007c715a0bfcb2c79a333a69f8082488ac4ffb789453b57` | `81428dc7496950c70739e20412bb2d8166247736e441d905630d0c719ae04fba` |
| 14 | `source/narration/scores-6013-n5v2.json` | R6 x1 | 2 | `32b4a47555dcfbf66fc7d9a41d5e451e5b98479ca78bee8b4501e996e6b39c1f` | `6d23e704204c983d4906756a3e54aab71ea19f8d8c8a387d99e23e02c36cb697` |
| 15 | `source/narration/scores-6013.json` | R6 x1 | 2 | `f9a10db43cd956b10d998e52d47197ec90036668f14fdd98263965f3e39ff599` | `cb0c850beba088c78b680edb3d9b0708b883116f2ac9317b8b6ced841aea795f` |
| 16 | `source/tools/build_6013.py` | R3 x1, R5 x2, R6 x1 | 24, 27, 32, 235 | `22ff00b79c7e92b97a7ce80bd7c3cbf2a59e4e0bcc8ada71fb99669926c507c7` | `7a8f66834075272293570d78f54405db3e781670346b5534b10a472bb630a3f8` |
| 17 | `source/rig/launch-6013.ps1` | R1 x1, R5 x1 | 7, 8 | `45d719980116a79ce4296d4fbb4315205aa018992f2241a618215362734edff5` | `c5b3015a00ebe39161650187b400e1fc9e15c74d5504491b1f84a988086b7664` |
| 18 | `source/rig/open-console.cmd` | R5 x2 | 5, 6 | `9852c032180fd6b87b09c5455120efed330f2c130143a4a10ba199dd4ae246d6` | `83fdfb281363eb3411d120c3624e382dd4d1d4486a65a03a6e11462bf0bdf576` |
| 19 | `source/rig/prep-6013.ps1` | R1 x1, R4 x1, R5 x1 | 6, 7, 8 | `ae17fd27a76905868d5905dc9c38c50d5868c55cdf9067f34f7c5877a9116469` | `b34aa395a1e2848cd76acf80fe03dc38098b2c7ac0efffa9e9308a025b30c310` |
| 20 | `source/rig/lib.cjs` | R2 x1, R5 x1 | 4, 5 | `5b94d2f67dc73b899055a8e7d07a75b1d621c9004cde25cf662bbcae6c3fd6d3` | `e4092862ff5856c6c9ccfba04f06f22aefb183d004106fa8652db90e9fb5e053` |
| 21 | `source/tools/run_narration.sh` | R5 x2, R6 x1 | 3, 4, 6 | `2605cfda66b3f88d207cff296627c96459e570bf9f385da9cc8e1a02851ac132` | `727c07f4cc69f0db0a8a60c106a135fc1b8f4a8ef984a08c4839ffb9c571eab2` |
| 22 | `source/tools/run_narration_n5v2.sh` | R5 x2, R6 x1 | 3, 4, 6 | `2a5887f86241a95e326b0586b9d6226e09811358c42adbea80abcd2217d3e73c` | `e95e72eeab776621820e85f0f9eb9f880b0e3bc5582145a6fb0bb2e07f09d43d` |

After derivation, three absolute paths remain in those files. None is a workstation path, and all are kept:
- the fictional fixture-workspace default at `source/rig/launch-6013.ps1` line 5;
- the same default at `source/rig/prep-6013.ps1` line 4;
- the vendor's default Chrome install path at `source/rig/open-console.cmd` line 6.

All 11 derived JSON files parse, and `source/tools/build_6013.py` and `source/tools/failsafe_narration.py` compile.

## 4. Every LD2 edit (old text as LD2 renders it, new text, basis)

Line numbers refer to the file at `8494bb1c`.

- **D1** `DESCRIPTION.md` line 3 and **D2** `alt-signedout/DESCRIPTION.md` line 3:
  - old: `the card is a link. Release:`
  - new: `the card is a link. Disclosure: the narration is an AI-generated synthetic voice, not a recording of a real person, and the background music is AI-generated. Release:`
  - Basis: owner HOLD item 1. The designed-voice provenance is at `PROVENANCE.md` line 52 and `alt-signedout/PROVENANCE.md` line 35; the ACE-Step generation is in the music-generation log, lines 26-29.
- **P1** `PROVENANCE.md` line 15:
  - old: `fixture repo (`, then the backtick-quoted fictional fixture workspace path, then `, git user`
  - new: `fixture repo (git user`
  - Basis: boundary finding K3. Deletion only.
- **P2** (E4) `PROVENANCE.md` line 27:
  - old: `The account name and the `, then the double-quoted two-letter initials, then ` avatar are`
  - new: `The account name and the avatar are`
  - Basis: erratum E4 (privacy). Deletion only.
- **P3** (E1) `PROVENANCE.md` line 53:
  - old: `a3079284` + U+2026 + `14e3b`
  - new: `a3079284` + U+2026 + `d5282`
  - Basis: the music-bed row in `RETAINED-OUTSIDE-GIT.md` and the full manifest.
- **P4** `PROVENANCE.md` line 69:
  - old: `the Console for `, then the backtick-quoted fictional fixture workspace path, then `,`
  - new: ``the Console for the `tasklet-6013` demo workspace,``
  - Basis: boundary finding K3. The workspace row is at line 15.
- **P5** `PROVENANCE.md`: line **N** inserted after line 70.
- **P6** `PROVENANCE.md` line 52: edit **L**.
- **P7** `PROVENANCE.md` line 52: edit **W**.
- **A1** `alt-signedout/PROVENANCE.md` line 14: as P1. Deletion only.
- **A2** line 26:
  - old: `` (`localhost:9376/?workspace= ``, then the fictional fixture workspace path, then ``...`, then``
  - new: ``(`localhost:9376/?workspace=` and the demo workspace path, then``
  - Basis: boundary finding K3. The sealed sentence described the same address bar.
- **A3** (E3) line 29:
  - old: `` `74d5e8c6...f80e53cb0` ``
  - new: `` `74d5e8c6...e80f53cb0` ``
  - Basis: the logo blob at tag `v6.0.13`.
- **A4** (E2) line 36:
  - old: `` `a3079284...14e3b` ``
  - new: `` `a3079284...d5282` ``
  - Basis: as E1.
- **A5** (E5) line 38:
  - old: `` `source/edit/qa-transcription.json` ``
  - new: `` `alt-signedout/qa-transcription.json` ``
  - Basis: the alternate cut's own tracked transcription.
- **A6** line 46:
  - old: `the FailSafe Console for `, then the backtick-quoted fictional fixture workspace path, then `, and`
  - new: ``the FailSafe Console for the `tasklet-6013` demo workspace, and``
  - Basis: boundary finding K3.
- **A7** `alt-signedout/PROVENANCE.md`: line **N** inserted after line 48.
- **A8** (O1) line 23:
  - old: `` `source/edit/edit-decision-list.json` ``
  - new: `` `alt-signedout/edit-decision-list.json` ``
  - Basis: that file's line 25 holds the alternate cut's Chrome clip, 17.056-53.156 s.
- **A9** line 35: edit **L**.
- **A10** line 35: edit **W**.
- **A11** line 48:
  - old: ``which was redacted to `<user>`.``
  - new: ``which was redacted; in this published copy that prefix reads `<user-home>`.``
  - Basis: `<user-home>` occurs 3 times in the derived music-generation log (R7).
- **L** (P6, A9):
  - old: `Qwen3 voice cloning (Apache-2.0)`
  - new: ``Qwen3 voice cloning (Apache-2.0 as stated in this record; no licence record from the tool, not independently verified; see `.failsafe/governance/evidence/issue-673/RIGHTS-BASIS.md`)``
  - Basis: research brief F3. `RIGHTS-BASIS.md` is added in the same commit.
- **W** (P7, A10):
  - old: `AI watermark on`
  - new: `AI watermark setting reported as on (not independently verified)`
  - Basis: research brief F3 (the setting appears in prose only).
- **N** (P5, A7): the inserted "Workstation paths" note. It names the 18 placeholder-only files (LD1 rows 5-22) and the seven placeholders, says the placeholders are the only change to those files, names the three rig lines that keep a non-workstation absolute path, points every other text change to this file, and says that scripts holding placeholders work only after local paths are substituted. The exact text is LD2 N, and its bytes are pinned by the LD1 digests of rows 3 and 4.
- **F1** `source/tools/failsafe_narration.py` line 6:
  - old: `the Sonic Rift film):`
  - new: `an earlier film):`
  - Basis: the sealed line named a film made before v6.0.12.
- **F2** `source/tools/failsafe_narration.py` line 12:
  - old: the whole docstring line, which named the narration tool's demo-folder script and another film project's narration script (not reproduced here)
  - new: `Adapted from earlier narration drivers for the same app.`
  - Basis: the sealed line named two earlier drivers of the same app.
- **T1** `RETAINED-OUTSIDE-GIT.md` line 3:
  - old: `or are mix exports that can be rebuilt from the committed Sonic Rift project, narration takes and music bed. Their SHA-256 also appears in `SHA256SUMS-full-deliverable.txt`. The owner workstation keeps them under `_work/v6013-demo/deliver/`.`
  - new: `or are mix exports of the committed Sonic Rift project. Each is listed by size and SHA-256; the SHA-256 also appears in `SHA256SUMS-full-deliverable.txt`. Only the music bed has been verified against a retained copy. The other nine are listed, not verified, and are not claimed to be reproducible from the committed sources.`
  - Basis: `RETAINED-ASSETS.md` (one two-tool match, nine absent). The full manifest carries digests only.
- **T2-T11** `RETAINED-OUTSIDE-GIT.md` lines 7-16, Note column only (digests and sizes unchanged):

  | Edit | Line | Old note | New note |
  |---|---|---|---|
  | **T2** | 7 | `lossless VS Code window capture (take1)` | `lossless VS Code window capture (take1); cannot be rebuilt; listed, not verified` |
  | **T3** | 8 | `music bed take C, the same file as in the v6.0.12 kit` | `music bed take C, the same file as in the v6.0.12 kit; verified by size and SHA-256 against a retained copy` |
  | **T4** | 9 | (empty) | `mix export manifest, listed, not verified` |
  | **T5** | 10 | `mix export, rebuildable` | `mix export, listed, not verified` |
  | **T6** | 11 | `mix stem, rebuildable` | `mix stem, listed, not verified` |
  | **T7** | 12 | `mix stem, rebuildable` | `mix stem, listed, not verified` |
  | **T8** | 13 | (empty) | `mix export manifest, listed, not verified` |
  | **T9** | 14 | `mix export, rebuildable` | `mix export, listed, not verified` |
  | **T10** | 15 | `mix stem, rebuildable` | `mix stem, listed, not verified` |
  | **T11** | 16 | `mix stem, rebuildable` | `mix stem, listed, not verified` |

  Basis: `RETAINED-ASSETS.md`, and brief F5 for the live take1 capture.
- **K1** kit `README.md` line 26:
  - old: `| Files of 20 MB or more and rebuildable exports that are kept outside Git |`
  - new: `| Files of 20 MB or more and mix exports kept outside Git, listed by size and SHA-256 (the music bed verified, nine listed, not verified) |`
- **M1** `docs/marketing/README.md` line 3:
  - old: `and the editable sources needed to rebuild it.`
  - new: `and the editable sources and tools used to make it, as far as they can be published. For v6.0.13 a complete rebuild is not claimed: files kept outside Git are listed by digest, and scripts that contain path placeholders need local paths before they work.`
- **M2** `docs/marketing/README.md` line 19:
  - old: `Mix exports that can be rebuilt are left out.`
  - new: `Mix exports are left out too; for v6.0.13 they are listed by digest and are not verified as reproducible.`

The edits on a single line were applied in the listed order. No other byte of the 26 text files changed.

## 5. Verification and negative controls

**Baseline at the sealed head `8494bb1c` (Phase 1 step 1):**
- `pr680_md_digests.py . 8494bb1c --expect 27/7/3`: exit 0, `triple 27/7/3`.
- `pr680_verify.py . 8494bb1c`: `committed_match=102`, full `committed_match=98`, exit 0.

**LD5 negative tests:**
- **Red baseline:** run against the unguarded `naive_apply680i7.py`, all 6 cases FAIL (exit 0, files rewritten).
- **Green:** run against `apply680i7.py`, all 6 PASS, and each temporary copy is byte-identical to its start afterwards:

| Case | Mutation | Exit | Message |
|---|---|---|---|
| (a) | one byte appended to `source/mix/cues.json` | 11 | `step 1: source/mix/cues.json: starting sha256 ... != expected` |
| (b) | a CR inserted into `DESCRIPTION.md`, test-only starting digest | 11 | `step 1: DESCRIPTION.md: contains CR (count 1 != 0)` |
| (c) | one LD2 `old` substring removed from `RETAINED-OUTSIDE-GIT.md`, test-only starting digest | 12 | `step 2: RETAINED-OUTSIDE-GIT.md: line 10 does not contain the LD2 old text exactly once` |
| (c), production constants | the same copy, no override | 11 | `step 1: RETAINED-OUTSIDE-GIT.md: starting sha256 ... != expected` |
| (d) | test-only expected digest for `source/tools/failsafe_narration.py`, one character changed | 13 | `step 3: source/tools/failsafe_narration.py: new sha256 ... != LD1` |
| (e) | test-only expected full-manifest digest, one character changed | 14 | `step 4: SHA256SUMS-full-deliverable.txt: rows [...] sha256 ... != LD4` |

**Verifier, red at `39ea5a7c`** (the kit equal to `8494bb1c`): exit 1, `RESULT FAIL ['re-derivation', 'residuals', 'claims', 'names', 'note-N']`.
- re-derivation 0/26;
- 76 residual absolute-path lines;
- 10 claim lines with 0 negations;
- 38 outside-name hits beyond the 4 kept library lines;
- note N absent.

Manifests (102/102, 98/98, 10/10), unchanged 76/76 and semantic 11/11 already held there.

**Verifier, green on the applied tree with this file present (exit 0):**
- `manifests: committed_match=102/102 full committed_match=98/98 path_set_equal=True retained_rows_equal=10/10`
- `unchanged: 76/76 films_equal=True`
- `re-derivation: 26/26`
- `semantic equivalence: 11/11` (every `text`, `start`, `seconds` and `take` leaf unchanged)
- `residual paths: 3`: the three rig lines of section 3.
- `claim search: 4 matches on 4 lines; negations 4/4`:
  - `RETAINED-OUTSIDE-GIT.md` line 3 "not claimed to be reproducible";
  - line 7 "cannot be rebuilt";
  - `docs/marketing/README.md` line 3 "a complete rebuild is not claimed" and line 19 "not verified as reproducible".
- `outside-name search`: 0 hits other than the four Recon-declared lines naming the third-party voice-encoder library (`source/tools/score_takes.py` lines 2, 22 and 29, `source/tools/sonic_rift_harness.py` line 89). The sibling-project, earlier-film and demo-folder names of F1/F2 occur 0 times.
- `note N truth check: PASS`:
  - the 18 files N names equal LD1 rows 5-22;
  - each holds a placeholder, and all seven occur;
  - no placeholder occurs in the other edited files apart from the two PROVENANCE files, which carry note N and A11;
  - this file lists all 28 paths and every LD2 edit.
- `RESULT PASS`.

The same verifier is re-run in git mode (blob bytes plus working-tree equality) at the Phase 1 commit, and that result is recorded in `IMPLEMENT-PR680-ITER7.md`.

**Verifier negative controls on temporary copies (all detected; the baseline copy passes):**

| Control | Exit | Failing check, naming |
|---|---|---|
| one byte flipped in the untouched `source/narration/narrator-male-3.wav` | 1 | `unchanged: 75/76`, naming that file (the manifest check also fails) |
| one `<repo>` placeholder reverted in `source/narration/picks.json` | 1 | `re-derivation: 25/26 ['source/narration/picks.json:[2]']` |
| "rebuildable" re-inserted into the line-11 note of `RETAINED-OUTSIDE-GIT.md` | 1 | `claim search: ... [('docs/marketing/failsafe-v6.0.13/RETAINED-OUTSIDE-GIT.md', 11)]` |
| `source/tools/failsafe_narration.py` added to the N list in `PROVENANCE.md` | 1 | `note N truth check: ["PROVENANCE.md: N names ['source/tools/failsafe_narration.py']"]` |

**Markdown digest audit:**
- `pr680_md_digests_i7.py . <tree> --expect 29/8/0`: exit 0, `COUNTS {'INTERNAL': 29, 'EXTERNAL': 8, 'KNOWN-WRONG': 0, 'UNKNOWN': 0} triple 29/8/0`. Run on a commit object built from the applied index; it is attached to no ref.
- E1 and E2 now match the music-bed row, and E3 matches the tag `v6.0.13` logo blob. The two prefix-only quotes stay at `PROVENANCE.md` line 46.
- Cross-check: the auditor's `digestrefs3.py` gives `{'external': 8, 'internal': 29} 37` (14 / 13 / 10 quotes per file).
- Control: E1 reverted in a temporary commit object gives `PROVENANCE.md:53 ABBR a3079284...14e3b UNKNOWN 0 candidates`, triple 28/8/0, `RESULT FAIL`, exit 1.
- **Deviation:** the plan names `pr680_md_digests.py --expect 29/8/0`. That iteration-4 script hard-codes the three errata as enumerated known-wrong quotes and requires all three to be present. On the corrected tree it prints the right counts (`triple 29/8/0`, 0 UNKNOWN) but exits 1 (`RESULT FAIL`), because 0 != 3 enumerated. The copy `pr680_md_digests_i7.py` differs only by emptying that table, and it is the tool behind the 29/8/0 pass above.

## 6. Tools (scratchpad, not committed, run with `python -I`)

| Tool | sha256 | Role |
|---|---|---|
| `impl680i7/tools/apply680i7.py` | `25cc69598d696582a5842ac5a6a8268e29734477120f8b6aa4d076196ce054e1` | LD5 application script |
| `impl680i7/tools/test_apply680i7.py` | `98b66b453c85dfa2a7bbe65ca83448d1984a4196f5889de83d11f5b09f3e2728` | LD5 negative tests (a)-(e) plus the production-constants variant of (c) |
| `impl680i7/tools/naive_apply680i7.py` | `2c39effedacf9feea6d4352250356c30e0caccf41bc56ffb611f7c871edb5d78` | red baseline: unguarded replace, none of the LD5 checks |
| `impl680i7/tools/verify680i7.py` | `faa8182de7e1ddd04f76570ba4c8af8274b297275c962996d6af57c0a1647565` | LD6 verifier |
| `impl680i7/tools/verify_controls680i7.py` | `65f065d383b1dcd6b614a2cc225a869609cb4690c6f69a6a608d7c542758d92f` | verifier negative controls on temporary copies |
| `impl680i7/tools/pr680_md_digests_i7.py` | `a2d488a7a4bea4a091c750759d10f828a369463bdc97219f9ac6d53f14c3909a` | digest audit: `pr680_md_digests.py` with its three-entry known-wrong table emptied (see deviation) |
| `pr680_md_digests.py` | `2d518b6dac1d30c2e95b781212a77986fe54e4040c461e712d680e44960f5de2` | plan-named digest audit (iteration 4) |
| `judge680/tools/digestrefs3.py` | `c117a4e79c7eff3f53fd77916a3c465b6ebf826f995948888e321dba5348eefa` | auditor's independent digest cross-check |
| `p5/build680i7.py` | `15a89379de426ee774d1f5931cd65201fb7acced2087aa629007751cb176a710` | plan author's builder (source of the edit text and rules) |

The outside-name search reads its name list from a scratchpad-only file, so the names are not reproduced here.
