# Plan: PR #680 v6.0.13 Marketing Kit bounded remediation after owner HOLD (GH #673)

**change_class**: governance
**doc_tier**: minimal
**doc_tier_rationale**: docs and media package only; no product code, no new terms, no contracted behaviour
**iteration**: 7
**Risk Grade**: L2 (no runtime code; changes public text and integrity manifests of a published media package, and classifies publication-boundary findings that a reviewer must accept)
**Version disposition**: version-not-applicable, unchanged from iteration 4. Under the installed `/qor-substantiate` (Qor-logic 0.176.1) with `change_class: governance`:
- the skill itself skips Step 7.5 (bump) and Step 9.5.5 (tag);
- Step 7.4 is a disclosed seal skip: `ssdf_tagger` rejects `governance` (installed `qor/scripts/ssdf_tagger.py` line 78 `choices=["feature", "breaking", "hotfix"]`);
- Step 7.6 is a disclosed seal skip: the CHANGELOG stamp raises when there is no version.
No version file, CHANGELOG, tag or release changes.
**Baseline**:
- Sealed head `8494bb1cdf85916f708fb889dac4606401a0a318`: branch `feat/673-v6013-marketing-kit`, worktree `.failsafe/worktrees/pr680`, PR #680 draft, 13/13 required checks SUCCESS.
- Commits since the seal: research `f8d8b720`, iteration 5 `fe69aea3`, audit VETO `a1a95479`, iteration 6 `e9cf015f`, audit VETO `29c3aadf`.
- `origin/main` = `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, already merged into the head (`0650cbe2`).
- Ledger tip: #1065 (iteration-6 VETO), chain `33442533979ea4ca3fc1fafe842ccfddfff1b4ca5ff9a93419b814917bb105e4`.
**Issues**: #673 (media), PR #680
**Source of the remediation**: owner HOLD directive, 2026-12-03 (chat), recorded verbatim under Owner decisions; audit #1064 required actions 1-6; audit #1065 required actions 1-3.
**Research phase**: `/qor-research` ran to its contract on 2026-12-03:
- brief `docs/research-brief-680-remediation-2026-12-03.md`, content hash `2cbfff895148d3b9078579c845bc6c4db95b1a647ee712e6192bd4568adf1ce8` (LF, CR stripped);
- META_LEDGER #1063 RESEARCH BRIEF, chain hash `f9bea90059156b9470258f63459bc78716cf8bf5cf89495381da502ab60f9c00`;
- gate `.qor/gates/2026-12-03T0325-3a18dd/research-iter3.json`, also `research.json`.
Iterations 6 and 7 add no new research question: every new fact below was measured from the same base blobs.

## Iteration history

- **Iterations 1-4**: iterations 1-3 are summarised in the preserved copy of iteration 4. Iteration 4 (`.failsafe/governance/evidence/issue-673/plan-iter4.md`, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`) passed #1060 and was implemented (#1061) and sealed (#1062). The owner then put PR #680 on HOLD.
- **Iteration 5** (`.failsafe/governance/evidence/issue-673/plan-iter5.md`, byte-identical, sha256 `2f9eacd577b82237a540344d697dca8ab6a2827a8987cbee8ef916bf90e40891`) was vetoed by audit #1064. Report: `.failsafe/governance/evidence/issue-673/AUDIT-PLAN-iter5.md`. The auditor reproduced every iteration-5 digest, the 95-row classification and the count of 733. Disposition:
  - **V1** (reproducibility claims left in the published kit) -> LD2 groups T (`RETAINED-OUTSIDE-GIT.md` line 3 and all ten notes), K (kit `README.md` line 26) and M (`docs/marketing/README.md` lines 3 and 19). The new wording matches the "listed, not verified" state and the placeholder derivatives. An any-extension search of the kit for rebuild, reproducibility and regeneration wording (LD6) finds no remaining claim.
  - **V2** (an outside-project name left in `source/tools/failsafe_narration.py`) -> LD2 group F neutralises line 12 and the earlier-film reference on line 6. The file joins LD1, LD4, the re-derivation and LD14. LD6 adds an outside-name search over the whole kit and states the result.
  - **V3** (the identity test could not pass, because line numbers shift in modified files) -> LD7 now states the exact rule: files that exist on `origin/main` compare by (file, message) multiset; files the branch adds compare by (file, line, detector, message). The expected sets are pinned. Measured at `a1a95479`: modified-files rule PASS, including `docs/SYSTEM_STATE.md` (4 = 4).
  - **V4** (unsupported licence and watermark claims left unqualified) -> LD2 P6, P7, A9 and A10 qualify "(Apache-2.0)" and "AI watermark on" in both PROVENANCE files. `RIGHTS-BASIS.md` moves to Phase 1 because the qualified text cites it.
  - **K5 rationale** -> corrected in LD7. Doctrine line 76 grants the exception by path; this line is kept by analogy to the legally-required-text rationale (doctrine lines 73-74).
  - **Notes** -> O1 is folded in (LD2 A8). The stale `<user>` sentence at `alt-signedout/PROVENANCE.md` line 48 is reworded (LD2 A11). The CI command text names the identity rule.
- **Iteration 6** (`.failsafe/governance/evidence/issue-673/plan-iter6.md`, byte-identical, sha256 `7446fc8911ef6b5e9c946c1931f650fab5c9afb2889fdfad0a66a7c8d14fa0c6`) was vetoed by audit #1065. Report: `.failsafe/governance/evidence/issue-673/AUDIT-PLAN-iter6.md`. The auditor reproduced every pinned value, the identity rule (non-vacuous both ways) and the count of 733, and closed V1-V4. Disposition:
  - **V5** (note N said "Nothing else in those files changed", which is false at the planned head) -> LD2 N is rewritten. It now names the 18 placeholder-only files (LD1 rows 5-22), says the placeholders are their only change, names the three rig lines that keep an absolute path, and points every other text change to `KIT-REMEDIATION-ITER7.md`. The Phase 1 contents of that file now list every LD2 edit.
  - **Literal-truth pass** -> LD16 checks every sentence the plan inserts into or rewrites in published text against the planned bytes, and records the result. Three more corrections came out of it: T1 said that size and SHA-256 "also appear" in the full manifest, which carries digests only (now: "the SHA-256 also appears"); M1 and M2 in `docs/marketing/README.md` spoke for every release folder and all scripts (now scoped to v6.0.13 and to scripts that contain placeholders); and N and M1 now say such scripts "work" only after substitution.
  - **Non-veto items** -> the Phase 1 unit test now expects four negations, and the LD1 note on reproduced rows is corrected.
  - Re-pinned: LD1 rows 3, 4, 24, 26, 27 and 28, and LD4.
- **Research correction (carried from iteration 5)**: the brief, the research gate and the #1063 Shadow Genome event expect 734. The correct figure is 733, because writing a plan gate replaces the `plan.json` singleton and removes one finding. The brief and gate are hash-bound and are not edited.

## Open Questions

None blocking the audit. Owner inputs are listed under Owner-only items; each phase states what it does without them.

## Owner decisions

1. Owner HOLD directive (2026-12-03, chat), verbatim scope:
   1. Add explicit AI-generated narration and music disclosure to both public descriptions (`docs/marketing/failsafe-v6.0.13/DESCRIPTION.md` and `alt-signedout/DESCRIPTION.md`). Document the distribution-rights basis.
   2. Correct E1-E5. Do not regenerate either film.
   3. Prepare the retained-assets disposition as "listed, not verified" for the nine unavailable assets, subject to owner acceptance. Do not claim complete source reproducibility.
   4. Classify and resolve all 95 additional publication-boundary findings. Do not grant a blanket exception or weaken the scanner. Preserve original sealed evidence and use independently qualified, publication-safe derivatives where necessary. Assess exposure in already-pushed history.
   5. Recalculate affected manifests, re-plan, independently audit, substantiate and qualify the resulting exact head.
   6. Supply the two final films for owner watch-and-listen acceptance.
   No merge authorization is implied.
2. The design follows the directive, the research brief and the coordinator's iteration-6 and iteration-7 instructions, which fold V1-V5, O1, the line-48 wording and the literal-truth pass into scope. No history rewrite is planned, and the disclosure goes only into the descriptions.

## Recon (read-only, at `8494bb1c` unless stated)

- **Boundary counts**: the installed `qor/scripts/publication_boundary_lint.py` (0.176.1, sha256 `0666b6ec431b26b2f81aad83d21a7ab9deb97b2e25b3605534d4a4b756200dc1`) gives 793 at `8494bb1c` and 792 at `fe69aea3` and `a1a95479`; its own `scan_text` gives 698 at `ad94b9dd`. Rule evidence:
  - `grep -nE '^_SELF_REPO =' <installed lint>` -> `20:_SELF_REPO = "MythologIQ-Labs-LLC/Qor-logic"`;
  - `grep -nE '^_ABS_PATH_RE' <installed lint>` -> `43:_ABS_PATH_RE = re.compile(r"(?<![\w./-])(?:[A-Za-z]:[/\\]|/Users/|/home/)[\w./\\-]+")`;
  - `grep -nE '^_TEXT_SUFFIXES' <installed lint>` -> `57:_TEXT_SUFFIXES = {".md", ".py", ".json", ".jsonl", ".yml", ".yaml", ".toml", ".txt", ".cfg", ".ini"}`;
  - `grep -nE '^_CARVE_OUT_PREFIXES' <installed lint>` -> `64:_CARVE_OUT_PREFIXES = ("qor/vendor/",)`;
  - in the installed doctrine (`doctrine-publication-boundary.md`, Qor-logic 0.176.1 package, sha256 `d3ffa8d4c7bf37b8386bf134eded65036bf68e1e1d9033893fb69e9dce96fe55`): line 18 `or a synthetic fixture identifier.`, line 24 `- local paths that reveal an outside workspace or repository;`, line 31 `References to Qor-logic itself are permitted.`, lines 73-74 (standing exceptions exist "because the text is legally required and is not this project's to rewrite"), line 76 (the vendor-tree exception, granted by path);
  - `git remote get-url origin` names the FailSafe repository of the same organisation.
- **Identity rule, measured** (scratchpad `identity6.py`, sha256 recorded in the evidence) at `e9cf015f` against `ad94b9dd`:
  - modified files: the (file, message) multisets are equal for all 7 (`docs/META_LEDGER.md` 26, `docs/SHADOW_GENOME.md` 4, `docs/SYSTEM_STATE.md` 4, the other four 0);
  - added files: 94 findings (the 95 rows less row 25).
- **History exposure** (brief F2): every string is public on `refs/pull/680/head` and the PR branch. The kit strings, including the E4 initials, are also on `refs/pull/678/head` and `refs/heads/media/673-v6.0.13-marketing-kit`. None of the kit strings is on main. The repository is public.
- **Errata** (brief F4): E1 `PROVENANCE.md` line 53, E2 `alt-signedout/PROVENANCE.md` line 36, E3 `alt-signedout/PROVENANCE.md` line 29, E4 `PROVENANCE.md` line 27, E5 `alt-signedout/PROVENANCE.md` line 38. For E5, `git show 8494bb1c:.failsafe/governance/evidence/issue-673/SEAL-PR680.md | grep -n 'line 38'` -> line 74, deviation row 6, which says that line cites the main cut's `source/edit/qa-transcription.json`. `git ls-files docs/marketing/failsafe-v6.0.13/alt-signedout/qa-transcription.json` lists the alternate cut's own file.
- **O1**: `alt-signedout/PROVENANCE.md` line 23 cites `source/edit/edit-decision-list.json`. The alternate cut's own list is `alt-signedout/edit-decision-list.json`; its Chrome clip is source 17.056-53.156 s, which matches that file's line 25.
- **Claim search** (any extension, every tracked text file under `docs/marketing/`, case-insensitive `rebuil|reproduc|regenerat`) finds 10 lines, all edited by LD2:
  - `docs/marketing/README.md` lines 3 and 19;
  - kit `README.md` line 26;
  - `RETAINED-OUTSIDE-GIT.md` lines 3, 10, 11, 12, 14, 15 and 16.
- **Outside-name search** (any extension, every tracked text file in the kit, for sibling-project, sibling-workspace and tool-install names):
  - `source/tools/failsafe_narration.py` line 12 names another film project and the tool's demo-folder script; line 6 names an earlier film made for the narration tool. Both are edited (LD2 F1, F2).
  - The remaining sibling-workspace and install-folder names are all inside the R1-R7 prefixes (LD3).
  - `source/tools/score_takes.py` lines 2, 22 and 29 and `source/tools/sonic_rift_harness.py` line 89 name the third-party voice-encoder library that the scoring script imports, and its model cache. These are kept: the script cannot run under another name, and the name identifies a published dependency, not an outside workspace.
  - Third-party tool and model identities needed for provenance and the rights basis are kept by design: Sonic Rift, Qwen3, ACE-Step, DM Sans, Statewright, VS Code, Chrome.
- **Rights evidence** (brief F3):
  - Music: engine, model revision and `"license": "MIT License"` at `source/music/music-generation-log-redacted.json` lines 26-29 and 149-152.
  - Voice: only the model label (`source/tools/failsafe_narration.py` lines 5, 7, 34, 85). "(Apache-2.0)" and "AI watermark on" appear only in PROVENANCE prose (`PROVENANCE.md` line 52, `alt-signedout/PROVENANCE.md` line 35).
- **Byte storage**: kit `.gitattributes` is `* -text`. Every file to be changed is LF-only with one final LF (measured; no CR in any of the 28).
- **Builder**: scratchpad `build680i7.py`, sha256 `15a89379de426ee774d1f5931cd65201fb7acced2087aa629007751cb176a710`, run with `python -I`. It reads `git cat-file blob 8494bb1c:<path>` only and never writes into the repository. It produced every value in LD1-LD4. Values for files unchanged from iteration 6 equal the values audit #1065 reproduced. An absolute-path scan of every tracked text file of the kit in the planned tree (installed lint `_ABS_PATH_RE`, scratchpad `abspaths7.py`) finds exactly the three LD3 residual lines.
- **Governance**: `governance-health --profile skill-entry` 8/8 OK; `workspace_fragility_check` high / `branch_only` (this plan is branch-only); `cycle_count_escalator` no escalation.

## Locked decisions

- **LD1 (byte scope: exactly 28 files)**: 26 text files change by LD2 and LD3, and both kit manifests change by LD4. Rows 1-25 and 27-28 are kit files; row 26 is `docs/marketing/README.md`, which is outside the kit folder and is in no manifest.
  - Every other tracked kit file stays byte-identical to `8494bb1c`: 103 tracked kit files minus the 27 kit rows leaves 76.
  - Those 76 include both films, both SRT files, both thumbnails, all WAV, MKV, PNG and TTF files, both `transcript.md`, `source/fonts/DMSans-OFL.txt` and `.gitattributes`.
  - No media is regenerated, re-encoded or re-muxed.
  - Paths in the table are relative to `docs/marketing/failsafe-v6.0.13/` unless they start with `../`.

| # | File | Change | Old sha256 | New sha256 | Bytes |
|---|---|---|---|---|---|
| 1 | `DESCRIPTION.md` | LD2 D1 | `999ef4743afad14fa0355268124ba0ab90acbf98bf4ad0982dec5ea70d8e7821` | `aa77add33f0e47677fc8e60c47ce7076f878bd92b7ee60c84dc314e5e46f19d5` | 792 -> 930 |
| 2 | `alt-signedout/DESCRIPTION.md` | LD2 D2 | `517fa16541c73ae342ba98b0c49e197eb1eeba4f6f0d873268a5efe74297189f` | `668e8f2a0f6a2c2c5481e641eac1ece3ee680bf108a4aa05409aaedc2b3466cc` | 660 -> 798 |
| 3 | `PROVENANCE.md` | LD2 P1-P7 (lines 15, 27, 52, 53, 69; one line inserted after 70) | `585575b7b8e87fbce62f56c25e050befac932b00b50020bccac72670f5cbd5b3` | `af0ce0bba0caadfcaa65b88417759d7b54e31d219f15243c80a1018c43fa4993` | 11190 -> 12619 |
| 4 | `alt-signedout/PROVENANCE.md` | LD2 A1-A11 (lines 14, 23, 26, 29, 35, 36, 38, 46, 48; one line inserted after 48) | `0c4e0ff236b705ab44b52e4ee9547f7bed5fbae7e5c9b975c1bb43caebe959d5` | `4cf147b0724c987450dcf4533fd09f31f319bbf4446f874bfc676e903c7a546f` | 10005 -> 11492 |
| 5 | `alt-signedout/edit-decision-list.json` | LD3 R5 x6 (lines 42, 51, 60, 69, 78, 87) | `c8637919563a0dd129bdc181694e23c33e970c47fa30358b4306cd4ea59d48c7` | `1d9eaab0a462066fb6bcf042ac2aba592129c96415dabe4bbf52f9d20c9e91fb` | 3487 -> 3349 |
| 6 | `alt-signedout/mix/cues.json` | LD3 R5 x6 (lines 4, 13, 22, 31, 40, 49) | `436a0fc66ed942766dd5ccd4dfa7494be60039942ecef6a2436d565721f60c5d` | `a4c0c95d59d94ea494f9ff29f8ccd19d2120a209b25f8a50207c53af0b6d625c` | 1960 -> 1822 |
| 7 | `alt-signedout/mix/mix-log-failsafe-6.0.13-statewright.json` | LD3 R6 x1 (line 3) | `eb799f01bc8f9aa0885add9631cfc720f87b72cbafa18a54a14825ebccb1fdee` | `a348a147a0debde6921b65260e4b89fa475186149981dd57d676ea4f029be962` | 1978 -> 1936 |
| 8 | `source/edit/edit-decision-list.json` | LD3 R5 x7 (lines 29, 53, 62, 71, 80, 89, 98) | `c7bf76796b5588bb421a039103366e67c6634601d0ba1d4e9cb39f2c30fc7601` | `3fc1458198e16ecf3027b37a231986028950c8d0ac75172a8128fddab13c8c7c` | 3951 -> 3793 |
| 9 | `source/mix/cues.json` | LD3 R5 x6 (lines 4, 13, 22, 31, 40, 49) | `80b994250330f1de636516353aa68ea372b5a9ffc99485da8ef4b4cb857af91b` | `f6adce1a4e0cdf4e1286d6467bc46922c7da69893549308b0e7751a43e9e1a0d` | 2058 -> 1920 |
| 10 | `source/mix/mix-log-failsafe-6.0.13-statewright.json` | LD3 R6 x1 (line 3) | `79262ba3e794fe1c34e98fbe02db3a7b635ab7c7afcf3ee3cb91eaf179020530` | `dcf050a7c4dcf38fb4506bd3b69841bc7934ad4e59fb97fdb52ebb92fcab4700` | 1981 -> 1939 |
| 11 | `source/music/music-generation-log-redacted.json` | LD3 R5 x4, R6 x2, R7 x3 (lines 20, 21, 22, 52, 54, 78, 80, 104, 106) | `bbea23e82174188edbc1c67011af97e3ad1e7de5a9e34a939069d8e17549daad` | `d809ac5367b1c940c97d23530e116187b377af9a5da1f741c41618222dd7f6a5` | 4961 -> 4767 |
| 12 | `source/narration/picks-signedout.json` | LD3 R5 x6 (lines 2-7) | `a90518d6734926800f817b630c872cadd6e4ccd564684873fe912d57a618fb8a` | `ac79b5f551971451c9dc5f9cd717e334e1362a5c96dee74544dada10d85ba060` | 519 -> 399 |
| 13 | `source/narration/picks.json` | LD3 R5 x6 (lines 2-7) | `7990ca8d9d594e1dc007c715a0bfcb2c79a333a69f8082488ac4ffb789453b57` | `81428dc7496950c70739e20412bb2d8166247736e441d905630d0c719ae04fba` | 519 -> 399 |
| 14 | `source/narration/scores-6013-n5v2.json` | LD3 R6 x1 (line 2) | `32b4a47555dcfbf66fc7d9a41d5e451e5b98479ca78bee8b4501e996e6b39c1f` | `6d23e704204c983d4906756a3e54aab71ea19f8d8c8a387d99e23e02c36cb697` | 2668 -> 2632 |
| 15 | `source/narration/scores-6013.json` | LD3 R6 x1 (line 2) | `f9a10db43cd956b10d998e52d47197ec90036668f14fdd98263965f3e39ff599` | `cb0c850beba088c78b680edb3d9b0708b883116f2ac9317b8b6ced841aea795f` | 12847 -> 12811 |
| 16 | `source/tools/build_6013.py` | LD3 R5 x2, R6 x1, R3 x1 (lines 24, 27, 32, 235) | `22ff00b79c7e92b97a7ce80bd7c3cbf2a59e4e0bcc8ada71fb99669926c507c7` | `7a8f66834075272293570d78f54405db3e781670346b5534b10a472bb630a3f8` | 20567 -> 20415 |
| 17 | `source/rig/launch-6013.ps1` | LD3 R5 x1, R1 x1 (lines 7, 8) | `45d719980116a79ce4296d4fbb4315205aa018992f2241a618215362734edff5` | `c5b3015a00ebe39161650187b400e1fc9e15c74d5504491b1f84a988086b7664` | 3546 -> 3469 |
| 18 | `source/rig/open-console.cmd` | LD3 R5 x2 (lines 5, 6) | `9852c032180fd6b87b09c5455120efed330f2c130143a4a10ba199dd4ae246d6` | `83fdfb281363eb3411d120c3624e382dd4d1d4486a65a03a6e11462bf0bdf576` | 1095 -> 1055 |
| 19 | `source/rig/prep-6013.ps1` | LD3 R5 x1, R1 x1, R4 x1 (lines 6, 7, 8) | `ae17fd27a76905868d5905dc9c38c50d5868c55cdf9067f34f7c5877a9116469` | `b34aa395a1e2848cd76acf80fe03dc38098b2c7ac0efffa9e9308a025b30c310` | 2317 -> 2215 |
| 20 | `source/rig/lib.cjs` | LD3 R5 x1, R2 x1 (lines 4, 5) | `5b94d2f67dc73b899055a8e7d07a75b1d621c9004cde25cf662bbcae6c3fd6d3` | `e4092862ff5856c6c9ccfba04f06f22aefb183d004106fa8652db90e9fb5e053` | 7059 -> 6975 |
| 21 | `source/tools/run_narration.sh` | LD3 R5 x2, R6 x1 (lines 3, 4, 6) | `2605cfda66b3f88d207cff296627c96459e570bf9f385da9cc8e1a02851ac132` | `727c07f4cc69f0db0a8a60c106a135fc1b8f4a8ef984a08c4839ffb9c571eab2` | 836 -> 760 |
| 22 | `source/tools/run_narration_n5v2.sh` | LD3 R5 x2, R6 x1 (lines 3, 4, 6) | `2a5887f86241a95e326b0586b9d6226e09811358c42adbea80abcd2217d3e73c` | `e95e72eeab776621820e85f0f9eb9f880b0e3bc5582145a6fb0bb2e07f09d43d` | 837 -> 761 |
| 23 | `source/tools/failsafe_narration.py` | LD2 F1-F2 (lines 6, 12) | `4d008d13c59b25ed67d9bf496d158119d0417c4bea3ed2860b2a3599d6258eba` | `cd447fbd1cce81c3bb38e582cc1fa0b8b939c82675697fd8595cd108aacaa80b` | 4298 -> 4236 |
| 24 | `RETAINED-OUTSIDE-GIT.md` | LD2 T1-T11 (lines 3, 7-16) | `1dca448a3c7c272b33acfeb787c9c157e367fc9803fd354351df95ac0b666736` | `616e7621f8d811951c46c85e4eea6119e1c03a63a5565acabb15987ee3a1d5c5` | 2161 -> 2475 |
| 25 | `README.md` (kit) | LD2 K1 (line 26) | `553664678febed69270086bf8f8861bf936298c24d7efbf33c62f7db954b2bdd` | `8fa971319776e6dd2c383a75b4e9ed3c1bd83f99e04a11df77a6997b35d1e9e8` | 2279 -> 2342 |
| 26 | `../README.md` (`docs/marketing/README.md`, in no manifest) | LD2 M1-M2 (lines 3, 19) | `b7b05d2ab5a50c662b9a02dbf249bcdb940f2cfd254ce473ff4df2f34ec87e9e` | `4115abec15a8fa58d312e75cb70b8a23914c5d02e67afa103c31c3204fa306e9` | 1556 -> 1824 |
| 27 | `SHA256SUMS-full-deliverable.txt` | LD4 | `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` | `7b15e8a5693880861a67bf8a4d7e10f94bc21588ef0ea672c4c4c1494299286c` | 11637 -> 11637 |
| 28 | `SHA256SUMS.txt` | LD4 | `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70` | `ee2ff75feed78cf6eccc92edb9eea90ad05a3071ddc2aa05c82de8726a3a9755` | 10462 -> 10462 |

  - The old digests of rows 1-25 equal the sealed committed-manifest rows at `8494bb1c`.
  - Audit #1064 reproduced rows 5-22, and audit #1065 reproduced every iteration-6 value (rows 1-28). Iteration 7 changes four text digests: rows 3 and 4 (note N rewritten, V5; LD16 items 14, 16 and 17), row 24 (T1 corrected, LD16 item 21) and row 26 (M1 and M2 scoped, LD16 items 23 and 24). Rows 27 and 28 follow from them.
  - Rows 17-22 are the same exposure class in files whose extensions the boundary lint does not scan (installed lint line 57).
- **LD2 (exact text edits)**: line numbers refer to the file at `8494bb1c`. Each `old` occurs exactly once on its line, and only that substring is replaced; edits on the same line apply in the listed order. Where old text contains a path shape it is described rather than reproduced, so this plan adds no finding. The LD1 digests pin the exact bytes.
  - **D1** `DESCRIPTION.md` line 3 and **D2** `alt-signedout/DESCRIPTION.md` line 3 (owner item 1):
    - old: `the card is a link. Release:`
    - new: `the card is a link. Disclosure: the narration is an AI-generated synthetic voice, not a recording of a real person, and the background music is AI-generated. Release:`
  - **P1** `PROVENANCE.md` line 15:
    - old: `fixture repo (` + the backtick-quoted fixture workspace path + `, git user`
    - new: `fixture repo (git user`
  - **P2 (E4)** `PROVENANCE.md` line 27:
    - old: `The account name and the ` + double-quoted two-letter initials + ` avatar are`
    - new: `The account name and the avatar are`
  - **P3 (E1)** `PROVENANCE.md` line 53:
    - old: `a3079284` + U+2026 + `14e3b`
    - new: `a3079284` + U+2026 + `d5282`
  - **P4** `PROVENANCE.md` line 69:
    - old: `the Console for ` + the backtick-quoted fixture workspace path + `,`
    - new: ``the Console for the `tasklet-6013` demo workspace,``
  - **P5** `PROVENANCE.md`: insert line **N** after line 70.
  - **P6 (V4)** `PROVENANCE.md` line 52, licence, edit **L** below.
  - **P7 (V4)** `PROVENANCE.md` line 52, watermark, edit **W** below.
  - **A1** `alt-signedout/PROVENANCE.md` line 14: as P1.
  - **A2** `alt-signedout/PROVENANCE.md` line 26:
    - old: `` (`localhost:9376/?workspace= `` + the fixture workspace path + ``...`, then``
    - new: ``(`localhost:9376/?workspace=` and the demo workspace path, then``
  - **A3 (E3)** line 29:
    - old: `` `74d5e8c6...f80e53cb0` ``
    - new: `` `74d5e8c6...e80f53cb0` ``
  - **A4 (E2)** line 36:
    - old: `` `a3079284...14e3b` ``
    - new: `` `a3079284...d5282` ``
  - **A5 (E5)** line 38:
    - old: `` `source/edit/qa-transcription.json` ``
    - new: `` `alt-signedout/qa-transcription.json` ``
  - **A6** line 46:
    - old: `the FailSafe Console for ` + the backtick-quoted fixture workspace path + `, and`
    - new: ``the FailSafe Console for the `tasklet-6013` demo workspace, and``
  - **A7**: insert line **N** after line 48.
  - **A8 (O1)** line 23:
    - old: `` `source/edit/edit-decision-list.json` ``
    - new: `` `alt-signedout/edit-decision-list.json` ``
  - **A9 (V4)** line 35, edit **L**.
  - **A10 (V4)** line 35, edit **W**.
  - **A11** line 48:
    - old: ``which was redacted to `<user>`.``
    - new: ``which was redacted; in this published copy that prefix reads `<user-home>`.``
  - **L**:
    - old: `Qwen3 voice cloning (Apache-2.0)`
    - new: ``Qwen3 voice cloning (Apache-2.0 as stated in this record; no licence record from the tool, not independently verified; see `.failsafe/governance/evidence/issue-673/RIGHTS-BASIS.md`)``
  - **W**:
    - old: `AI watermark on`
    - new: `AI watermark setting reported as on (not independently verified)`
  - **N** (exact inserted line, rewritten for V5): ``- **Workstation paths:** in this published copy, the workstation paths in 18 files are written as placeholders (`<repo>`, `<sonic-rift-app>`, `<user-home>`, `<vscode-archive-1.145.2>`, `<playwright-core>`, `<font-source>`, `<fixture-source>`). The 18 are the edit-decision lists, cue sheets and mix logs of both cuts, the music-generation log, the two narration picks files, the two narration score files, `source/tools/build_6013.py`, `source/rig/launch-6013.ps1`, `source/rig/prep-6013.ps1`, `source/rig/open-console.cmd`, `source/rig/lib.cjs` and the two `source/tools/run_narration*.sh` scripts; the placeholders are the only change to them. Three rig lines keep an absolute path that is not a workstation path: the fictional fixture-workspace default in `launch-6013.ps1` and `prep-6013.ps1`, and the vendor's default Chrome install path in `open-console.cmd`. Every other text change in this copy, among them the AI-audio disclosure in both descriptions, errata E1-E5, the licence and watermark qualifiers, the retained-asset wording and the narration-driver docstring, is listed in `.failsafe/governance/evidence/issue-673/KIT-REMEDIATION-ITER7.md`. Scripts that contain these placeholders work only after they are replaced with local paths.``
  - **F1 (V2)** `source/tools/failsafe_narration.py` line 6:
    - old: `the Sonic Rift film):`
    - new: `an earlier film):`
  - **F2 (V2)** `source/tools/failsafe_narration.py` line 12 (the whole docstring line):
    - old: the line naming the tool's demo-folder script and another film project's narration script
    - new: `Adapted from earlier narration drivers for the same app.`
  - **T1 (V1)** `RETAINED-OUTSIDE-GIT.md` line 3:
    - old: `or are mix exports that can be rebuilt from the committed Sonic Rift project, narration takes and music bed. Their SHA-256 also appears in `SHA256SUMS-full-deliverable.txt`. The owner workstation keeps them under `_work/v6013-demo/deliver/`.`
    - new: `or are mix exports of the committed Sonic Rift project. Each is listed by size and SHA-256; the SHA-256 also appears in `SHA256SUMS-full-deliverable.txt`. Only the music bed has been verified against a retained copy. The other nine are listed, not verified, and are not claimed to be reproducible from the committed sources.`
  - **T2-T11 (V1)**, the Note column of every row (lines 7-16; digests and sizes unchanged):
    - line 7: `| lossless VS Code window capture (take1) |` -> `| lossless VS Code window capture (take1); cannot be rebuilt; listed, not verified |`;
    - line 8: `| music bed take C, the same file as in the v6.0.12 kit |` -> `| music bed take C, the same file as in the v6.0.12 kit; verified by size and SHA-256 against a retained copy |`;
    - lines 9 and 13 (empty note, two spaces): `|  |` -> `| mix export manifest, listed, not verified |`;
    - lines 10 and 14: `| mix export, rebuildable |` -> `| mix export, listed, not verified |`;
    - lines 11, 12, 15 and 16: `| mix stem, rebuildable |` -> `| mix stem, listed, not verified |`.
  - **K1 (V1)** kit `README.md` line 26:
    - old: `| Files of 20 MB or more and rebuildable exports that are kept outside Git |`
    - new: `| Files of 20 MB or more and mix exports kept outside Git, listed by size and SHA-256 (the music bed verified, nine listed, not verified) |`
  - **M1 (V1)** `docs/marketing/README.md` line 3:
    - old: `and the editable sources needed to rebuild it.`
    - new: `and the editable sources and tools used to make it, as far as they can be published. For v6.0.13 a complete rebuild is not claimed: files kept outside Git are listed by digest, and scripts that contain path placeholders need local paths before they work.`
  - **M2 (V1)** `docs/marketing/README.md` line 19:
    - old: `Mix exports that can be rebuilt are left out.`
    - new: `Mix exports are left out too; for v6.0.13 they are listed by digest and are not verified as reproducible.`
  After the edits, none of the 26 changed text files contains an owner identifier, a reproducibility claim or an outside-project name, and the only path shapes left are the three LD3 residuals.
  The "listed, not verified" wording in the kit states a measured fact: nine files are absent and unverified. The owner's acceptance of that disposition remains open (LD10).
- **LD3 (publication-safe derivatives: placeholder rules R1-R7)**, unchanged from iteration 5 and reproduced by audit #1064:
  - Each rule is an exact, case-sensitive prefix, matched in three renderings applied in this order: JSON-escaped backslash, single backslash, forward slash.
  - Rules apply in order R1 to R7, only to LD1 rows 5-22.
  - The prefixes are identified by role, segment count, length and the sha256 of their slash form.

| Rule | Role | Drive + segments | Length (slash form) | sha256 of slash form | Replacement | Separator after prefix |
|---|---|---|---|---|---|---|
| R1 | VS Code 1.145.2 archive in a sibling qualification workspace | C + 5 | 81 | `ba4bc9e776d6ad1fe6fe466a0f329b528778fb7bdf495937d3a4c173f18a059a` | `<vscode-archive-1.145.2>` | not consumed |
| R2 | `playwright-core` module in a sibling workspace | C + 7 | 81 | `67298a91530c81ea18c9be5154e9cc94a6c5f069eea6180d31193423df2a2d29` | `<playwright-core>` | not consumed |
| R3 | brand-font folder of a sibling project | C + 6 | 89 | `fefe714216be09a2cf083455c6746e4868e2cc4cf12e87358f6d6ca0a2fcb7c0` | `<font-source>` | not consumed |
| R4 | demo-workspace source folder | C + 3 | 41 | `590749f337dc29f00c9a5008fe8ff751de378ead69a9696d928a46c1314b662c` | `<fixture-source>` | not consumed |
| R5 | repository checkout root | C + 3 | 26 | `de633a1bfd4de6c45559e621350d3db22c8f669adde5716f9310f917c333f349` | `<repo>` | required and kept |
| R6 | Sonic Rift 0.9.1 install (local AI-tools root) | C + 6 | 52 | `2745f1c9400eee3c628a31bdb20a933e18693804c008f16055a899ecab32b20b` | `<sonic-rift-app>` | not consumed |
| R7 | already-redacted profile prefix (`Users` + 6-character placeholder) | C + 2 | 15 | `614cde17bbb2c3a7ec91fc036a55c40230109ccd0ce100c0d9d9d5bc53b4d975` | `<user-home>` | required and kept |

  - **Residuals**: after derivation, the only absolute paths in those 18 files are the fictional-fixture default in `source/rig/launch-6013.ps1` line 5 and `source/rig/prep-6013.ps1` line 4 (synthetic, doctrine line 18), and the vendor's default Chrome install path in `source/rig/open-console.cmd` line 6. All three are in unscanned files and are kept.
  - Every derived JSON file parses, and `build_6013.py` and `failsafe_narration.py` compile.
  - **Preservation of the sealed originals**: the original bytes of all 28 files stay byte-identical, and reachable, at the sealed commits `8494bb1c` and `0b46e41c`, both on origin. For rows 1-25 their digests are the sealed manifest rows. No history is rewritten. If the owner later chooses a rewrite, the originals must first be retained outside Git under their recorded digests (owner item 6).
- **LD4 (manifest recomputation)**: only the 64-character digest of a row changes. Separators, row order, line count, LF endings and the final LF are preserved, so the sizes stay 11637 and 10462.
  - `SHA256SUMS-full-deliverable.txt`: 23 rows, one for each LD1 row 1-23 path it lists: rows 1, 4, 5, 8, 9, 10, 16, 27, 33, 39, 41, 48, 49, 50, 51, 88, 89, 91, 93, 99, 100, 103 and 104. The full manifest does not list `README.md`, `RETAINED-OUTSIDE-GIT.md`, `.gitattributes` or the two manifests. Result: `7b15e8a5693880861a67bf8a4d7e10f94bc21588ef0ea672c4c4c1494299286c`.
  - `SHA256SUMS.txt`: 26 rows. These are rows 2, 5, 6, 7, 9, 12, 13, 14, 16, 26, 32, 34, 35, 42, 43, 44, 45, 82, 83, 85, 87, 93, 94, 97 and 98 (the 25 kit paths of LD1 rows 1-25), plus row 8 (the full manifest -> `7b15e8a5...286c`). Result: `ee2ff75feed78cf6eccc92edb9eea90ad05a3071ddc2aa05c82de8726a3a9755`.
  - The 10 retained rows and their digests are unchanged, in the full manifest and in `RETAINED-OUTSIDE-GIT.md`.
- **LD5 (application method, all-or-nothing)**: a scratchpad script `apply680i7.py`, run with `python -I` from the worktree, embeds LD1-LD4 as constants. Nothing is written until step 5:
  1. Read the 28 files and assert each old SHA-256, no CR, and exactly one final LF.
  2. Assert each LD2 `old` occurs exactly once on its line, and each LD3 rule's per-file hit count and changed-line set equal LD1.
  3. Build the 26 texts in memory and assert each new SHA-256, size and changed-line set.
  4. Build both manifests and assert their changed rows, sizes and SHA-256.
  5. Write all 28, each through a temporary file in the same directory and `os.replace`; re-read and re-hash them all.
  A failure in steps 1-4 writes nothing. A failure in step 5 is resolved with `git checkout -- docs/marketing` before anything else. The production run passes no override flag, and its command line is recorded in the evidence.
- **LD6 (verification scope)**: at the Phase 1 commit, and again at the qualified head:
  - **Manifests**: 102/102 committed-manifest entries match exact blob and working-tree bytes; 98/98 committed paths of the full manifest match; the committed path set equals the tracked kit set minus `SHA256SUMS.txt`; the 10 retained rows equal `RETAINED-OUTSIDE-GIT.md` (10/10).
  - **Unchanged bytes**: the 76 untouched kit paths are byte-identical to `8494bb1c`. In particular, both films keep `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` (4269897 bytes) and `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` (4243593 bytes).
  - **Re-derivation**: applying LD3 to the 18 rule files and LD2 to the 8 edited files (rows 1-4 and 23-26), starting from `8494bb1c` blobs, reproduces the head blobs byte for byte (26/26).
  - **Semantic equivalence**: the 11 derived JSON files are equal to the originals except at rule-mapped string leaves. Every `text`, `start`, `seconds` and `take` value and every decision-list timing is unchanged.
  - **Markdown digest quotes** (both PROVENANCE files and `RETAINED-OUTSIDE-GIT.md`): exactly 37 quotes, **29 internal / 8 external / 0 wrong**. E1 and E2 match the music-bed row; E3 matches the tag `v6.0.13` logo blob; the two prefix-only quotes stay at `PROVENANCE.md` line 46.
  - **Claim and name searches**, any extension, all tracked text under `docs/marketing/`:
    - `rebuil|reproduc|regenerat` (case-insensitive): only the four new negations, which claim nothing: "cannot be rebuilt" (`RETAINED-OUTSIDE-GIT.md` line 7), "not claimed to be reproducible" (line 3), "A complete rebuild is not claimed" and "not verified as reproducible" (`docs/marketing/README.md` lines 3 and 19).
    - The sibling-project, earlier-film and demo-folder names of LD2 F1/F2: 0 occurrences.
    - The kept tool and library identities: as listed in Recon.
  - **Residual paths**: across every tracked text file of the kit, exactly the three LD3 residual lines.
  - **Note N truth check**: the 18 files N names equal LD1 rows 5-22, each holds at least one of the seven placeholders and all seven occur; `KIT-REMEDIATION-ITER7.md` exists at the same commit and lists all 28 files and every LD2 edit.
- **LD7 (boundary classification of all 95, identity rule, expected count)**: classes, resolutions and evidence. The detectors are the installed lint's, unchanged.
  - **K1** (51), organisation working and tool-install paths in scanned kit source files: derivative (LD3 R3, R5, R6).
  - **K2** (3), the already-redacted profile prefix: derivative (R7).
  - **K3** (5), the fictional-fixture path in PROVENANCE prose: edited (LD2 P1, P4, A1, A2, A6).
  - **K4** (5) and **G1** (5), references to this repository: its v6.0.13 release URL (burnt into both films' end card, rendered by `build_6013.py` line 35, quoted by both transcripts), and the `pr_target` value naming this repository's PR 680 in five provenance-bound plan gates. Demonstrated false positive (FP-SELF): installed lint line 20 fixes the self-repository to Qor-logic, so its URL check (line 120) and issue check (line 133) report this repository as foreign. The doctrine permits references to the repository itself (line 31), and origin is this repository. The gates are not edited (LD8), and this plan's gate omits `pr_target`.
  - **K5** (1), the OFL copyright line, which carries the font upstream link: kept as licence text. OFL condition 2 (`source/fonts/DMSans-OFL.txt` lines 56-58) requires the copyright notice to travel with the font. The doctrine's standing exception at line 76 is granted by path (the vendor tree) and does not cover this file. The line is kept by analogy to the doctrine's stated rationale for its standing exceptions: legally required text that is not the project's to rewrite (lines 73-74). It is classified FP-ATTR on that basis, not under the line-76 grant.
  - **G2** (21), a bare drive-root directory name (development root or local AI-tools root, with nothing after it or with a literal ellipsis) in hash-bound records. Demonstrated false positive (FP-ROOT): line 43 matches any drive letter followed by one path character, but the doctrine targets "local paths that reveal an outside workspace or repository" (line 24), and each token names only the root. Kept.
  - **G3** (3), a bare profile root with no user segment: FP-PROFILE-ROOT, same evidence. Kept.
  - **G4** (1), the fictional fixture path quoting the film: FP-FIXTURE (doctrine line 18). Kept.

  Per finding (detector: `path`, `url`, `issue`; `ev/` = `.failsafe/governance/evidence/issue-673/`, `gates/` = `.qor/gates/2026-12-03T0325-3a18dd/`, kit paths relative to `docs/marketing/failsafe-v6.0.13/`):

| # | Location | Detector | What matched | Class | Resolution |
|---|---|---|---|---|---|
| 1 | `ev/AUDIT-PR680-PLAN-iter1.md`:114 | path | bare drive-root name (development root with literal ellipsis) | G2 | FP-ROOT: kept (hash-bound) |
| 2 | `ev/AUDIT-PR680-PLAN-iter2.md`:76 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 3 | `ev/AUDIT-PR680-PLAN-iter2.md`:76 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 4 | `ev/PRIVACY-REVIEW.md`:33 | path | fictional fixture workspace path | G4 | FP-FIXTURE: kept (hash-bound) |
| 5 | `ev/PRIVACY-REVIEW.md`:82 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 6 | `ev/plan-iter1.md`:28 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 7 | `ev/plan-iter1.md`:28 | path | bare drive-root name (AI-tools root) | G2 | FP-ROOT: kept (hash-bound) |
| 8 | `ev/plan-iter1.md`:58 | path | bare profile root, no user segment | G3 | FP-PROFILE-ROOT: kept (hash-bound) |
| 9 | `ev/plan-iter2.md`:25 | path | bare drive-root name (development root with literal ellipsis) | G2 | FP-ROOT: kept (hash-bound) |
| 10 | `ev/plan-iter2.md`:43 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 11 | `ev/plan-iter2.md`:43 | path | bare drive-root name (AI-tools root) | G2 | FP-ROOT: kept (hash-bound) |
| 12 | `ev/plan-iter2.md`:82 | path | bare profile root, no user segment | G3 | FP-PROFILE-ROOT: kept (hash-bound) |
| 13 | `ev/plan-iter2.md`:82 | path | bare profile root, no user segment | G3 | FP-PROFILE-ROOT: kept (hash-bound) |
| 14 | `ev/plan-iter2.md`:83 | path | bare drive-root name (development root with literal ellipsis) | G2 | FP-ROOT: kept (hash-bound) |
| 15 | `ev/plan-iter3.md`:66 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 16 | `ev/plan-iter3.md`:66 | path | bare drive-root name (AI-tools root) | G2 | FP-ROOT: kept (hash-bound) |
| 17 | `ev/plan-iter3.md`:108 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 18 | iteration-4 plan:73 (now `ev/plan-iter4.md`:73) | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 19 | iteration-4 plan:73 (now `ev/plan-iter4.md`:73) | path | bare drive-root name (AI-tools root) | G2 | FP-ROOT: kept (hash-bound) |
| 20 | iteration-4 plan:115 (now `ev/plan-iter4.md`:115) | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 21 | `gates/plan-iter1.json`:15 | issue | `pr_target` naming this repository's PR 680 | G1 | FP-SELF: kept (hash-bound) |
| 22 | `gates/plan-iter2.json`:15 | issue | `pr_target` naming this repository's PR 680 | G1 | FP-SELF: kept (hash-bound) |
| 23 | `gates/plan-iter3.json`:15 | issue | `pr_target` naming this repository's PR 680 | G1 | FP-SELF: kept (hash-bound) |
| 24 | `gates/plan-iter4.json`:15 | issue | `pr_target` naming this repository's PR 680 | G1 | FP-SELF: kept (hash-bound) |
| 25 | `gates/plan.json`:15 | issue | `pr_target` naming this repository's PR 680 | G1 | FP-SELF: kept (hash-bound; the singleton is replaced by the iteration-5 copy, see below) |
| 26 | `gates/research-iter1.json`:26 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 27 | `gates/research-iter1.json`:26 | path | bare drive-root name (AI-tools root) | G2 | FP-ROOT: kept (hash-bound) |
| 28 | kit `DESCRIPTION.md`:3 | url | this repository's v6.0.13 release URL | K4 | FP-SELF: kept |
| 29 | kit `PROVENANCE.md`:15 | path | fictional fixture workspace path | K3 | edited (LD2 P1) |
| 30 | kit `PROVENANCE.md`:69 | path | fictional fixture workspace path | K3 | edited (LD2 P4) |
| 31 | kit `alt-signedout/DESCRIPTION.md`:3 | url | this repository's v6.0.13 release URL | K4 | FP-SELF: kept |
| 32 | kit `alt-signedout/PROVENANCE.md`:14 | path | fictional fixture workspace path | K3 | edited (LD2 A1) |
| 33 | kit `alt-signedout/PROVENANCE.md`:26 | path | fictional fixture workspace path | K3 | edited (LD2 A2) |
| 34 | kit `alt-signedout/PROVENANCE.md`:46 | path | fictional fixture workspace path | K3 | edited (LD2 A6) |
| 35 | kit `alt-signedout/edit-decision-list.json`:42 | path | repository checkout prefix | K1 | derivative R5 |
| 36 | kit `alt-signedout/edit-decision-list.json`:51 | path | repository checkout prefix | K1 | derivative R5 |
| 37 | kit `alt-signedout/edit-decision-list.json`:60 | path | repository checkout prefix | K1 | derivative R5 |
| 38 | kit `alt-signedout/edit-decision-list.json`:69 | path | repository checkout prefix | K1 | derivative R5 |
| 39 | kit `alt-signedout/edit-decision-list.json`:78 | path | repository checkout prefix | K1 | derivative R5 |
| 40 | kit `alt-signedout/edit-decision-list.json`:87 | path | repository checkout prefix | K1 | derivative R5 |
| 41 | kit `alt-signedout/mix/cues.json`:4 | path | repository checkout prefix | K1 | derivative R5 |
| 42 | kit `alt-signedout/mix/cues.json`:13 | path | repository checkout prefix | K1 | derivative R5 |
| 43 | kit `alt-signedout/mix/cues.json`:22 | path | repository checkout prefix | K1 | derivative R5 |
| 44 | kit `alt-signedout/mix/cues.json`:31 | path | repository checkout prefix | K1 | derivative R5 |
| 45 | kit `alt-signedout/mix/cues.json`:40 | path | repository checkout prefix | K1 | derivative R5 |
| 46 | kit `alt-signedout/mix/cues.json`:49 | path | repository checkout prefix | K1 | derivative R5 |
| 47 | kit `alt-signedout/mix/mix-log-failsafe-6.0.13-statewright.json`:3 | path | AI-tools install path | K1 | derivative R6 |
| 48 | kit `alt-signedout/transcript.md`:13 | url | this repository's v6.0.13 release URL | K4 | FP-SELF: kept |
| 49 | kit `source/edit/edit-decision-list.json`:29 | path | repository checkout prefix | K1 | derivative R5 |
| 50 | kit `source/edit/edit-decision-list.json`:53 | path | repository checkout prefix | K1 | derivative R5 |
| 51 | kit `source/edit/edit-decision-list.json`:62 | path | repository checkout prefix | K1 | derivative R5 |
| 52 | kit `source/edit/edit-decision-list.json`:71 | path | repository checkout prefix | K1 | derivative R5 |
| 53 | kit `source/edit/edit-decision-list.json`:80 | path | repository checkout prefix | K1 | derivative R5 |
| 54 | kit `source/edit/edit-decision-list.json`:89 | path | repository checkout prefix | K1 | derivative R5 |
| 55 | kit `source/edit/edit-decision-list.json`:98 | path | repository checkout prefix | K1 | derivative R5 |
| 56 | kit `source/fonts/DMSans-OFL.txt`:1 | url | font upstream link in the OFL copyright line | K5 | FP-ATTR: kept (licence text) |
| 57 | kit `source/mix/cues.json`:4 | path | repository checkout prefix | K1 | derivative R5 |
| 58 | kit `source/mix/cues.json`:13 | path | repository checkout prefix | K1 | derivative R5 |
| 59 | kit `source/mix/cues.json`:22 | path | repository checkout prefix | K1 | derivative R5 |
| 60 | kit `source/mix/cues.json`:31 | path | repository checkout prefix | K1 | derivative R5 |
| 61 | kit `source/mix/cues.json`:40 | path | repository checkout prefix | K1 | derivative R5 |
| 62 | kit `source/mix/cues.json`:49 | path | repository checkout prefix | K1 | derivative R5 |
| 63 | kit `source/mix/mix-log-failsafe-6.0.13-statewright.json`:3 | path | AI-tools install path | K1 | derivative R6 |
| 64 | kit `source/music/music-generation-log-redacted.json`:20 | path | AI-tools install path | K1 | derivative R6 |
| 65 | kit `source/music/music-generation-log-redacted.json`:21 | path | AI-tools install path | K1 | derivative R6 |
| 66 | kit `source/music/music-generation-log-redacted.json`:22 | path | repository checkout prefix | K1 | derivative R5 |
| 67 | kit `source/music/music-generation-log-redacted.json`:52 | path | repository checkout prefix | K1 | derivative R5 |
| 68 | kit `source/music/music-generation-log-redacted.json`:54 | path | redacted profile prefix (placeholder user segment) | K2 | derivative R7 |
| 69 | kit `source/music/music-generation-log-redacted.json`:78 | path | repository checkout prefix | K1 | derivative R5 |
| 70 | kit `source/music/music-generation-log-redacted.json`:80 | path | redacted profile prefix (placeholder user segment) | K2 | derivative R7 |
| 71 | kit `source/music/music-generation-log-redacted.json`:104 | path | repository checkout prefix | K1 | derivative R5 |
| 72 | kit `source/music/music-generation-log-redacted.json`:106 | path | redacted profile prefix (placeholder user segment) | K2 | derivative R7 |
| 73 | kit `source/narration/picks-signedout.json`:2 | path | repository checkout prefix | K1 | derivative R5 |
| 74 | kit `source/narration/picks-signedout.json`:3 | path | repository checkout prefix | K1 | derivative R5 |
| 75 | kit `source/narration/picks-signedout.json`:4 | path | repository checkout prefix | K1 | derivative R5 |
| 76 | kit `source/narration/picks-signedout.json`:5 | path | repository checkout prefix | K1 | derivative R5 |
| 77 | kit `source/narration/picks-signedout.json`:6 | path | repository checkout prefix | K1 | derivative R5 |
| 78 | kit `source/narration/picks-signedout.json`:7 | path | repository checkout prefix | K1 | derivative R5 |
| 79 | kit `source/narration/picks.json`:2 | path | repository checkout prefix | K1 | derivative R5 |
| 80 | kit `source/narration/picks.json`:3 | path | repository checkout prefix | K1 | derivative R5 |
| 81 | kit `source/narration/picks.json`:4 | path | repository checkout prefix | K1 | derivative R5 |
| 82 | kit `source/narration/picks.json`:5 | path | repository checkout prefix | K1 | derivative R5 |
| 83 | kit `source/narration/picks.json`:6 | path | repository checkout prefix | K1 | derivative R5 |
| 84 | kit `source/narration/picks.json`:7 | path | repository checkout prefix | K1 | derivative R5 |
| 85 | kit `source/narration/scores-6013-n5v2.json`:2 | path | AI-tools install path | K1 | derivative R6 |
| 86 | kit `source/narration/scores-6013.json`:2 | path | AI-tools install path | K1 | derivative R6 |
| 87 | kit `source/tools/build_6013.py`:24 | path | repository checkout prefix | K1 | derivative R5 |
| 88 | kit `source/tools/build_6013.py`:27 | path | AI-tools install path | K1 | derivative R6 |
| 89 | kit `source/tools/build_6013.py`:32 | path | sibling project's brand-font folder | K1 | derivative R3 |
| 90 | kit `source/tools/build_6013.py`:35 | url | this repository's v6.0.13 release URL | K4 | FP-SELF: kept |
| 91 | kit `source/tools/build_6013.py`:235 | path | repository checkout prefix | K1 | derivative R5 |
| 92 | kit `transcript.md`:13 | url | this repository's v6.0.13 release URL | K4 | FP-SELF: kept |
| 93 | `docs/research-brief-680-marketing-kit-manifest-2026-12-03.md`:47 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |
| 94 | `docs/research-brief-680-marketing-kit-manifest-2026-12-03.md`:47 | path | bare drive-root name (AI-tools root) | G2 | FP-ROOT: kept (hash-bound) |
| 95 | `docs/research-brief-680-marketing-kit-manifest-2026-12-03.md`:57 | path | bare drive-root name (development root) | G2 | FP-ROOT: kept (hash-bound) |

  Totals: K1 51, K2 3, K3 5 (59 resolved by edit or derivative); K4 5, K5 1, G1 5, G2 21, G3 3, G4 1 (36 kept). Row 25 left `plan.json` when a later plan gate replaced that singleton; the same value stays in `plan-iter1.json` to `plan-iter4.json`.

  **Identity rule (V3)**: let S(c) be the findings of the installed `scan_text`, unchanged, over the tracked blobs of commit c. Each finding is parsed into (file, line, message), where the message is the text after `file:line: `, which starts with the detector name. Partition the files by their status at `origin/main` (the merged main parent, today `ad94b9dd`):
  - **Files present on `origin/main`**, whether unchanged or modified by the branch (the modified ones include `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md` and `docs/GOVERNANCE_INDEX.md`): per file, the multiset of (file, message) at the head equals that at `origin/main`. Line numbers are ignored, so line shifts from the branch's own additions, or from the Phase 3 SYSTEM_STATE refresh, cannot fail the check. A new finding in such a file fails it.
  - **Files absent on `origin/main`** (added by the branch): the multiset of (file, line, detector, message) at the head equals exactly the 35 kept rows above, at the stated files and lines, with rows 18-20 at `ev/plan-iter4.md` lines 73, 73 and 115. Each message must equal the message the same detector produced at that file and line in `8494bb1c` (for `ev/plan-iter4.md`, at the iteration-4 plan path in `8494bb1c`). Every other added file has 0 findings.
  - Measured at `a1a95479` and again at `e9cf015f`: the modified-files rule PASSES (7 of 7 files equal) and the added files carry 94 findings. Phase 1 removes 59, leaving 35.

  **Expected count**: from the Phase 1 commit to the qualified head, the installed lint run from the repository root, unchanged, reports exactly **733 finding(s) [scope: structural]**, which is main's 698 plus the 35 kept rows. If main moves, the expected count becomes main's new count plus 35, under the same identity rule. No scanner change, no `boundary-lint: ok=` marker, no terms-file change, no waiver.
- **LD8 (hash-bound records)**: the following are not edited:
  - the ledger;
  - all audit reports, including `AUDIT-PLAN-iter5.md` and `AUDIT-PLAN-iter6.md`;
  - `plan-iter1.md` to `plan-iter6.md`. Iteration 6 is added in this plan commit, byte-identical, sha256 `7446fc89...a0c6`;
  - both research briefs;
  - the iteration-4 evidence files;
  - every gate and `.provenance` file.
  Their statements remain true of the commits they describe. This iteration's records supersede them for the remediated head and cite them by path and digest. This plan's gate is `plan-iter7.json` with `supersedes_plan_sha256` `7446fc89...a0c6` and no `pr_target`.
- **LD9 (distribution-rights basis: evidence only)**: `RIGHTS-BASIS.md` (Phase 1, because the qualified PROVENANCE text cites it) records only what the repository shows, one row per element, with its citation and an owner field for every gap.
  - Music: ACE-Step 1.5 (2B turbo), model revision `19671f40...de22`, `"license": "MIT License"` as written by the generator. Owner fields: licence text and generated-output terms.
  - Narration: Sonic Rift 0.9.1, model label "Qwen3 voice cloning", designed source voice. Apache-2.0 and the watermark setting appear in prose only and are now qualified as such in both PROVENANCE files (LD2 L, W). Owner fields: model identifier and revision, licence record, Sonic Rift terms, watermark evidence.
  - Font: OFL 1.1 text shipped.
  - Logos: own release branding.
  - Third-party screens: no permission record (owner field).
- **LD10 (retained assets)**: `OWNER-ACCEPTANCE-ITER7.md` lists the nine absent paths of `RETAINED-ASSETS.md` with size, sha256 and the status, recorded verbatim as "listed, not verified". The music bed is recorded as verified.
  - The disposition is marked prepared, pending owner acceptance.
  - The record states "This remediation does not claim complete source reproducibility", and the published kit now says the same (LD2 T, K, M).
  - No retained file is regenerated, and the 10 retained digests are unchanged.
- **LD11 (history exposure: assessment only)**: brief F2 options (a)-(d) go to the owner in `OWNER-ACCEPTANCE-ITER7.md`. This plan performs no rewrite, force-push, branch deletion, ref change or merge-method change.
- **LD12 (ledger coordination, reconciliation, push)**:
  - The plan commit carries no ledger entry, as with iterations 4 and 5. The audit, implement and seal entries follow #1065.
  - If `origin/main` has moved by Phase 3, merge it and re-chain this lane's entries after main's tip with unchanged content hashes, as in iteration 4's LD7, recording the re-chain in `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN-R2.md` with originals in `branch-local/*.appended`.
  - Push 1 is the qualified head after Phase 2 and local validation; push 2 is the records-only seal commit.
  - The PR stays draft. A failed workflow is re-run at most once. No `ci:full` label and no `workflow_dispatch`.
- **LD13 (watch-and-listen binds to exact digests)**: both films and both SRT files are byte-identical to `8494bb1c`, so acceptance applies to exactly:
  - main film `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` (4269897 bytes, 64.300 s) with SRT `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5`;
  - alt film `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` (4243593 bytes, 61.833 s) with SRT `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb`.
  Any later change to these bytes voids the acceptance.
- **LD14 (privacy re-scan)**: the iteration-4 identifier method (scratchpad pattern list, ASCII/UTF-8 and UTF-16LE, positive control first, counts only) is run over:
  - the 26 changed text files;
  - every file this iteration adds;
  - the lines it adds to the ledger, Shadow Genome and GOVERNANCE_INDEX.
  Expected: 0 hits. Over the whole lane scope, the only remaining hits are the two pre-declared lines in the preserved `plan-iter1.md` line 58 and `plan-iter2.md` line 82. Any other hit stops the lifecycle.
- **LD15 (no publication)**: no website, marketplace, social or README publication; no version, CHANGELOG, tag or release. GitHub writes are limited to the LD12 pushes and PR evidence comments. Ready-marking and merge are owner actions.
- **LD16 (literal-truth pass over every inserted or rewritten published sentence)**: each sentence that LD2 inserts into, or rewrites in, published text was checked against the planned bytes (the builder output) and the cited evidence. Deletion-only edits (P1, P2, A1) add no claim; the surviving text is the sealed text. Result: 24 checks, 24 true after the iteration-7 corrections marked "corrected".

| # | Edit | Sentence or clause (abridged) | Basis in the planned bytes or evidence | Result |
|---|---|---|---|---|
| 1 | D1, D2 | the narration is an AI-generated synthetic voice, not a recording of a real person | `PROVENANCE.md` line 52 "designed voice, not a real person"; `alt-signedout/PROVENANCE.md` line 35 "a Qwen3 voice-design voice, not a real person"; takes are app-saved (`failsafe_narration.py` line 3) | true |
| 2 | D1, D2 | the background music is AI-generated | `source/music/music-generation-log-redacted.json` lines 26-29 (ACE-Step 1.5 generation) | true |
| 3 | P3, A4 | music-bed digest ends `d5282` (E1, E2) | `RETAINED-OUTSIDE-GIT.md` line 8 digest | true |
| 4 | A3 | logo digest `74d5e8c6...e80f53cb0` (E3) | tag `v6.0.13` logo blob (audit #1064, #1065) | true |
| 5 | A5 | QA transcription is `alt-signedout/qa-transcription.json` (E5) | tracked file; `SEAL-PR680.md` line 74 | true |
| 6 | A8 | alternate edit list is `alt-signedout/edit-decision-list.json` (O1) | that file's line 25, Chrome clip 17.056-53.156 s | true |
| 7 | P4, A6 | the Console for the `tasklet-6013` demo workspace | workspace row, `PROVENANCE.md` line 15 and alt line 14 | true |
| 8 | A2 | the address bar shows `localhost:9376/?workspace=` and the demo workspace path, then `statewright.ai/runs` | the sealed sentence quoted that address with the fixture path | true |
| 9 | L | Apache-2.0 as stated in this record; no licence record from the tool, not independently verified | brief F3: the tool artefacts carry the model label only; the record is the PROVENANCE line itself | true |
| 10 | L | see `.failsafe/governance/evidence/issue-673/RIGHTS-BASIS.md` | created in the same Phase 1 commit (LD9) | true at the Phase 1 commit |
| 11 | W | AI watermark setting reported as on (not independently verified) | brief F3: prose only | true |
| 12 | A11 | in this published copy that prefix reads `<user-home>` | `<user-home>` occurs 3 times in the derived music-generation log, at the redacted prefix (R7) | true |
| 13 | N | the workstation paths in 18 files are written as the seven placeholders | builder: each of the 18 LD3 files holds at least one placeholder, all seven occur, and no other absolute path remains in them except item 15 | true |
| 14 | N | the 18 are (named list); the placeholders are the only change to them | the named list equals LD1 rows 5-22 exactly; those rows change by LD3 only (re-derivation, semantic equivalence) | true (corrected, V5) |
| 15 | N | three rig lines keep an absolute path that is not a workstation path | full-kit absolute-path scan of the planned tree: exactly `launch-6013.ps1` line 5, `prep-6013.ps1` line 4 (fictional fixture, doctrine line 18) and `open-console.cmd` line 6 (vendor default install path) | true |
| 16 | N | every other text change is listed in `KIT-REMEDIATION-ITER7.md` | Phase 1 contents of that file: all 28 files and every LD2 edit, committed with the kit change | true at the Phase 1 commit (corrected, V5) |
| 17 | N | scripts that contain these placeholders work only after they are replaced | the placeholders are not resolvable paths; every script among the 18 reads them as paths | true (corrected: "run" -> "work") |
| 18 | F1 | the voice was owner-picked for an earlier film | the sealed line named a film made before v6.0.12 | true |
| 19 | F2 | adapted from earlier narration drivers for the same app | the sealed line named two earlier drivers of the same app | true |
| 20 | T1 | the files are 20 MB or more, or are mix exports of the committed Sonic Rift project | sizes in `RETAINED-OUTSIDE-GIT.md` lines 7-16; the 8 export rows are in the export folders of the mix logs | true |
| 21 | T1 | each is listed by size and SHA-256; the SHA-256 also appears in the full manifest | 10/10 retained digests are in `SHA256SUMS-full-deliverable.txt`, which carries digests and paths only | true (corrected: iteration 6 said size and SHA-256 "also appear") |
| 22 | T1, T2-T11, K1 | only the music bed is verified (size and SHA-256, retained copy); the take1 capture cannot be rebuilt; the other nine are listed, not verified, not claimed reproducible | `RETAINED-ASSETS.md` row 2 (match with negative control) and the 9 absent rows; brief F5 for the live capture | true |
| 23 | M1 | for v6.0.13 a complete rebuild is not claimed: files kept outside Git are listed by digest, and scripts that contain path placeholders need local paths before they work | `RETAINED-OUTSIDE-GIT.md`; LD3 | true (corrected: iteration 6 spoke for every release folder and for all scripts) |
| 24 | M2 | mix exports are left out; for v6.0.13 they are listed by digest and are not verified as reproducible | `RETAINED-OUTSIDE-GIT.md` rows 9-16 | true (corrected: scoped to v6.0.13) |

## Phase 1: kit text corrections, derivatives, manifests and rights basis

### Unit Tests

- `scratchpad/apply680i7.py` negative tests. Each runs on a temporary copy, which must be byte-identical to its start afterwards:
  - (a) one byte appended to `source/mix/cues.json`: exits at step 1, naming that path;
  - (b) a CR inserted into `DESCRIPTION.md`, with a test-only starting digest: exits at the step-1 CR check;
  - (c) one LD2 `old` substring removed from `RETAINED-OUTSIDE-GIT.md`, with a test-only starting digest: exits at step 2. The same copy under production constants exits at step 1;
  - (d) a test-only expected digest for `source/tools/failsafe_narration.py` changed by one character: exits at step 3;
  - (e) a test-only expected full-manifest digest changed by one character: exits at step 4.
- `scratchpad/verify680i7.py` on the Phase 1 commit:
  - manifests: exits 0 with `committed_match=102`, `full committed_match=98` and `retained_rows_equal=10`;
  - re-derivation 26/26; semantic equivalence 11/11; unchanged 76/76 including both film digests; residual paths exactly three; note N truth check passes.
  - claim and name searches as LD6: only the four negations; 0 sibling or earlier-film names.
  - Negative controls on temporary copies: a flipped byte in an untouched WAV fails "unchanged", naming the file; a reverted placeholder fails re-derivation, naming the file and line; re-inserting "rebuildable" into one retained-asset note fails the claim search, naming the file and line; adding `source/tools/failsafe_narration.py` to the N list in a temporary copy fails the note N truth check.
- `python -I pr680_md_digests.py <worktree> HEAD --expect 29/8/0`: exits 0. Control: with E1 reverted in a temporary copy, it reports one wrong quote and exits 1.

### Affected Files

- the 26 text files of LD1 (rows 1-26) - LD2 and LD3
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt` - 23 digests (LD4)
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt` - 26 digests (LD4)
- `.failsafe/governance/evidence/issue-673/RIGHTS-BASIS.md` - NEW (LD9)
- `.failsafe/governance/evidence/issue-673/KIT-REMEDIATION-ITER7.md` - NEW. Contents:
  - the production command line (no override);
  - per-file old and new digests and sizes;
  - the derivative map (rule, file, lines, original digest from the sealed manifest, derivative digest);
  - every LD2 edit (D, P, A, L, W, N, F, T, K, M), with old and new text and its basis, so that the reference in note N is true;
  - verifier, digest-audit and claim-search results with negative controls;
  - tool sha256s.

### Changes

1. Run the digest audit and verifier at `8494bb1c` (27/7/3 and 102/102), then the negative tests.
2. Apply LD1-LD4 with `apply680i7.py` (production command line) and verify the result.
3. Write `RIGHTS-BASIS.md` and `KIT-REMEDIATION-ITER7.md`.
4. Commit the 28 files and both evidence files: `fix(media #673): publication-safe kit derivatives, AI-audio disclosure, rights qualifiers and errata E1-E5 (plan-680 iter 6)`.

## Phase 2: boundary, privacy and media qualification; owner package

### Unit Tests

- Boundary identity check (scratchpad `identity6.py`, using the installed `scan_text` unchanged; LD7 rule):
  - files present on `origin/main` compare equal by (file, message);
  - added files carry exactly the 35 kept rows;
  - the installed lint from the root prints `733 finding(s) [scope: structural]`.
  - Controls: one reverted R5 placeholder in a temporary copy adds one added-file finding at that file and line; a temporary copy of `docs/SYSTEM_STATE.md` with one blank line inserted above its findings still passes the modified-files rule; a temporary copy with one new absolute path appended to `docs/SYSTEM_STATE.md` fails it.
- Identifier scanner (LD14): the positive control is detected in ASCII and UTF-16LE first. Then 0 hits in the LD14 scope, and exactly the two pre-declared preserved-copy lines in the lane scope.
- Media unchanged: SHA-256 of both MP4s, both SRTs, both thumbnails, `console.mkv` and the redacted clip equal the LD13 and iteration-4 values; `ffprobe -count_frames` gives 1929 and 1855 frames.
- Caption timing (the iteration-4 checker) re-run against the derived `cues.json` files: results identical to `AV-QUALIFICATION.md` (12 and 10 cues, end deltas +300 ms).

### Affected Files

- `.failsafe/governance/evidence/issue-673/QUALIFICATION-ITER7.md` - NEW: identity-rule result and count (LD7), identifier re-scan (LD14), media digests and frame counts (LD13), caption re-check, command lines
- `.failsafe/governance/evidence/issue-673/OWNER-ACCEPTANCE-ITER7.md` - NEW: owner items 1-7 with the facts each rests on (disclosure wording, rights fields, LD10 disposition verbatim, LD13 film list, LD7 classification, LD11 history options, merge GO)

### Changes

Run the Phase 2 checks and write both evidence files. Each must have 0 boundary findings and 0 identifier hits. Commit `evidence(media #673): boundary identity, privacy re-scan, media and owner package (plan-680 iter 6)`.

## Phase 3: reconciliation, exact-head qualification, seal and merge admission

### Unit Tests

- If a merge was needed: `qor-logic verify-ledger --post-anchor --boundary 382` prints `post-anchor clean (boundary=#382)`, `npm run governance:ledger-fork` exits 0, and the Phase 1 verifier, digest audit and Phase 2 identity check give the same results at the merged head.
- `npm run test:node` (in `FailSafe/extension`): the only failures are the five that fail identically on main (`SEAL-PR680.md` section 5), re-confirmed against the merged main parent.
- `/qor-substantiate` under `change_class: governance`: version-not-applicable; Steps 7.4 and 7.6 are disclosed skips; `git tag --points-at HEAD` is empty; both CHANGELOG files equal the merged main parent. After the seal's `docs/SYSTEM_STATE.md` refresh, the LD7 identity rule still holds.

### Affected Files

- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/GOVERNANCE_INDEX.md`, `.qor/session/current`, `.agent/staging/AUDIT_REPORT.md` - only on a merge with a moved main (LD12)
- `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN-R2.md` and `branch-local/*.appended` - NEW, only on a re-chain
- `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` - seal refresh (iteration-7 evidence registered)
- `.failsafe/governance/evidence/issue-673/MERGE-ADMISSION-ITER7.md` - NEW: qualified head, CI runs, LD6/LD7/LD14 results, evidence digests, ledger numbers, the two films and digests (LD13), open owner items

### Changes

1. Merge `origin/main` only if it has moved (LD12). Run local validation.
2. Push once and wait for exact-head CI: every required check must be SUCCESS.
3. Run `/qor-substantiate` (independent Judge), commit the seal, assemble `MERGE-ADMISSION-ITER7.md` and push the records-only seal commit.
The PR stays draft; no merge.

## Owner-only items

1. **Disclosure wording**: accept or amend LD2 D1/D2. An amendment changes LD1 rows 1-2 and the manifests, so it needs a re-plan.
2. **Rights basis**: supply or confirm the LD9 owner fields:
   - voice model identity, revision and licence record;
   - Sonic Rift terms;
   - watermark evidence;
   - music licence text and generated-output terms;
   - third-party screen display.
   With evidence in hand, a later plan can replace the LD2 L/W qualifiers.
3. **Retained assets**: accept the LD10 "listed, not verified" disposition for the nine paths, or choose option (a) or (c) from iteration 4.
4. **Watch-and-listen**: both films at normal speed with captions on (LD13 digests).
5. **Boundary classification**: accept the LD7 classification of the 36 kept findings, in particular G2. The alternative is publication-safe copies of the affected governance records with the originals removed from the tree. That leaves ledger report paths without a file at the head, cannot cover the provenance-bound gates, and needs its own plan.
6. **History exposure**: choose among LD11 options (a)-(d), including the merge method. Before any rewrite, retain the sealed originals outside Git.
7. **Merge GO**: marking PR #680 ready and merging. Publication anywhere remains separately unauthorised.

## Definition of Done

### Deliverable: corrected, publication-safe kit

- **D1**: both descriptions carry the AI-audio disclosure; E1-E5 and O1 are corrected; the unsupported licence and watermark statements are qualified; the published kit text carries no workstation path (apart from the three LD3 residuals), no outside-project name, no owner identifier and no reproducibility claim; no media byte changed.
- **D2**: exactly the 28 LD1 files differ from `8494bb1c` under `docs/marketing`, with the LD1 digests and sizes. The manifests are `7b15e8a5...286c` and `ee2ff75f...9755`, at 11637 and 10462 bytes.
- **D3**: `KIT-REMEDIATION-ITER7.md` and `RIGHTS-BASIS.md` committed; implement ledger entry after the iteration-7 audit entry.
- **D4**: 102/102, 98/98, 10/10; re-derivation 26/26; semantic equivalence 11/11; unchanged 76/76; digest audit 29/8/0; claim and name searches as LD6; every negative control fails as specified.

### Deliverable: boundary, privacy and media evidence

- **D1**: each of the 95 findings has a class, a resolution and rule evidence; the identity rule is the LD7 rule.
- **D2**: `QUALIFICATION-ITER7.md` and `OWNER-ACCEPTANCE-ITER7.md`, with 0 boundary findings and 0 identifier hits.
- **D3**: the evidence is registered in `docs/GOVERNANCE_INDEX.md` at seal.
- **D4**: count 733; modified-files rule equal; added files exactly the 35 rows; identifier scan 0 new hits after its control; media digests equal; caption re-check identical.

### Deliverable: qualified head and merge admission

- **D1**: the head is reconciled with current main, sealed as a governance cycle, CI-qualified at its exact head, and the two films are supplied at fixed digests.
- **D2**: no tag; both CHANGELOG files and the `FailSafe/` tree equal main.
- **D3**: seal entry; `verify-ledger --post-anchor --boundary 382` clean; `governance:ledger-fork` exits 0; `MERGE-ADMISSION-ITER7.md` committed.
- **D4**: every required check SUCCESS on the pushed exact head.

## Feature Inventory Touches

None. The plan touches no `src/` path and no user-touchable feature (docs and media only).

## CI Commands

- `python -I apply680i7.py <worktree>` (scratchpad; LD5 all-or-nothing application, production constants)
- `python -I verify680i7.py <worktree> HEAD` (scratchpad; 102/102, 98/98, 10/10, re-derivation 26/26, semantic equivalence, unchanged 76/76, residuals, claim and name searches)
- `python -I pr680_md_digests.py <worktree> HEAD --expect 29/8/0` (scratchpad markdown digest audit)
- `python -I identity6.py <worktree> origin/main HEAD` (scratchpad; LD7 identity rule: files on main by (file, message), added files by (file, line, detector, message))
- `qor-logic scripts publication_boundary_lint` (unchanged installed lint; expected `733 finding(s) [scope: structural]`)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md`
- `qor-logic governance-health --profile skill-entry`
- `qor-logic verify-ledger --post-anchor --boundary 382`
- `npm run governance:ledger-fork` (in `FailSafe/extension`)
- `npm run test:node` (in `FailSafe/extension`)
- `qor-logic scripts secret_scanner --staged`
- exact-head CI on PR #680
