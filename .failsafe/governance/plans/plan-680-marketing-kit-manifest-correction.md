# Plan: PR #680 v6.0.13 Marketing Kit bounded remediation after owner HOLD (GH #673)

**change_class**: governance
**doc_tier**: minimal
**doc_tier_rationale**: docs and media package only; no product code, no new terms, no contracted behaviour
**iteration**: 5
**Risk Grade**: L2 (no runtime code; changes public text and integrity manifests of a published media package, and classifies publication-boundary findings that a reviewer must accept)
**Version disposition**: version-not-applicable, unchanged from iteration 4. Under the installed `/qor-substantiate` (Qor-logic 0.176.1) with `change_class: governance`:
- the skill itself skips Step 7.5 (bump) and Step 9.5.5 (tag);
- Step 7.4 (`ssdf_tagger` rejects `governance`; installed `qor/scripts/ssdf_tagger.py` line 78 `choices=["feature", "breaking", "hotfix"]`) is a disclosed seal skip;
- Step 7.6 (CHANGELOG stamp raises with no version) is a disclosed seal skip.
No version file, CHANGELOG, tag or release changes.
**Baseline**: sealed head `8494bb1cdf85916f708fb889dac4606401a0a318` (branch `feat/673-v6013-marketing-kit`, worktree `.failsafe/worktrees/pr680`, PR #680 draft, 13/13 required checks SUCCESS). Research commit `f8d8b720`. `origin/main` = `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, already merged into the head (`0650cbe2`). Ledger tip before this cycle: #1062, chain `4e0e6c367dcea38dbe21d8508b97ee156969a3f4abfc63ffb4dc9725bf644413`.
**Issues**: #673 (media), PR #680
**Source of the remediation**: owner HOLD directive, 2026-12-03 (chat), recorded verbatim under Owner decisions.
**Research phase**: `/qor-research` ran to its contract on 2026-12-03:
- brief `docs/research-brief-680-remediation-2026-12-03.md`, content hash `2cbfff895148d3b9078579c845bc6c4db95b1a647ee712e6192bd4568adf1ce8` (LF, CR stripped);
- META_LEDGER #1063 RESEARCH BRIEF, chained from #1062, chain hash `f9bea90059156b9470258f63459bc78716cf8bf5cf89495381da502ab60f9c00`;
- a Shadow Genome event and a GOVERNANCE_INDEX refresh;
- gate `.qor/gates/2026-12-03T0325-3a18dd/research-iter3.json` (now also `research.json`), with `brief_path` and research-phase ai_provenance.

## Iteration history

Iterations 1-3 are summarised in the preserved copy of iteration 4. Iteration 4 (`.failsafe/governance/evidence/issue-673/plan-iter4.md`, byte-identical, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`) passed audit #1060. It was implemented (#1061) and sealed (#1062, `SEAL-PR680.md`). Under that iteration's directive only the five manifest lines changed, and errata, disclosure and boundary findings went to the owner. On 2026-12-03 the owner put PR #680 on HOLD and authorised the bounded remediation that this iteration plans. The iteration-4 records are hash-bound and are not edited (LD8).

**Research correction**: the brief (#1063, recommendation 2), the research gate's `recommendation` field and the #1063 Shadow Genome event expect 734 (698 + 36). That figure misses one effect: writing this plan's gate replaces the `plan.json` singleton, which removes the row-25 finding, so the correct expectation is 733 (LD7). The brief is ledger-hashed and the gate is provenance-bound, so neither is edited; this plan carries the correction.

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
2. The design follows the directive and the research brief. The skill's design dialogue (Step 1) is satisfied by the written directive. Where the directive leaves a choice, this plan takes the narrower option and lists it as an owner item: O1 and O2 are not edited; no history rewrite; disclosure only in the descriptions.

## Recon (read-only, at `8494bb1c` unless stated)

- **Boundary counts**: the installed `qor/scripts/publication_boundary_lint.py` (0.176.1, sha256 `0666b6ec431b26b2f81aad83d21a7ab9deb97b2e25b3605534d4a4b756200dc1`), run unchanged, gives 793 at the head. Its own `scan_text` over each commit's tracked blobs gives 698 at `ad94b9dd`. Exactly 95 findings are in the 161 branch-added files (65 kit, 30 lane governance). The 7 modified files keep main's counts. Rule evidence:
  - `grep -nE '^_SELF_REPO =' <installed lint>` -> `20:_SELF_REPO = "MythologIQ-Labs-LLC/Qor-logic"`;
  - `grep -nE '^_ABS_PATH_RE' <installed lint>` -> `43:_ABS_PATH_RE = re.compile(r"(?<![\w./-])(?:[A-Za-z]:[/\\]|/Users/|/home/)[\w./\\-]+")`;
  - `grep -nE '^_TEXT_SUFFIXES' <installed lint>` -> `57:_TEXT_SUFFIXES = {".md", ".py", ".json", ".jsonl", ".yml", ".yaml", ".toml", ".txt", ".cfg", ".ini"}`;
  - `grep -nE '^_CARVE_OUT_PREFIXES' <installed lint>` -> `64:_CARVE_OUT_PREFIXES = ("qor/vendor/",)`;
  - `grep -nE 'References to Qor-logic itself are permitted|synthetic fixture identifier' <installed doctrine-publication-boundary.md>` (Qor-logic 0.176.1 package, sha256 `d3ffa8d4c7bf37b8386bf134eded65036bf68e1e1d9033893fb69e9dce96fe55`) -> `18:or a synthetic fixture identifier.` and `31:References to Qor-logic itself are permitted.`;
  - `git remote get-url origin` names the FailSafe repository of the same organisation.
- **History exposure** (brief F2): every string is public on `refs/pull/680/head` and the PR branch (`8494bb1c`); the kit strings, including the E4 initials, also on `refs/pull/678/head` and `refs/heads/media/673-v6.0.13-marketing-kit` (`3ec3b1f6`). None of the kit strings is on main. The repository is public.
- **Errata** (brief F4): E1 `PROVENANCE.md` line 53, E2 `alt-signedout/PROVENANCE.md` line 36, E3 `alt-signedout/PROVENANCE.md` line 29, E4 `PROVENANCE.md` line 27, E5 `alt-signedout/PROVENANCE.md` line 38. Evidence for E5: `git show 8494bb1c:.failsafe/governance/evidence/issue-673/SEAL-PR680.md | grep -n 'line 38'` -> line 74, deviation row 6, which reads "`alt-signedout/PROVENANCE.md` line 38 cites the main cut's `source/edit/qa-transcription.json`"; `git ls-files docs/marketing/failsafe-v6.0.13/alt-signedout/qa-transcription.json` lists the file.
- **Rights evidence** (brief F3): music engine, model revision and `"license": "MIT License"` at `source/music/music-generation-log-redacted.json` lines 26-29 and 149-152. Voice: model label only (`source/tools/failsafe_narration.py` lines 5, 7, 34, 85); its licence and watermark appear only in PROVENANCE prose.
- **Byte storage**: kit `.gitattributes` is `* -text`; every file to be changed is LF-only with one final LF (measured; no CR in any of the 24).
- **Builder** (scratchpad `build680i5.py`, sha256 `e8134a2f90bb4b1169760fdde867ca0a2a3a81c46f593c0a9322fde31ffa9cb0`, `python -I`, reads `git cat-file blob 8494bb1c:<path>` only, never writes into the repository) produced every value in LD1-LD4.
- **Governance**: `governance-health --profile skill-entry` 8/8 OK; `workspace_fragility_check` high / `branch_only` (this plan is branch-only); `install_drift_check` OK; `cycle_count_escalator` no escalation.

## Locked decisions

- **LD1 (kit byte scope: exactly 24 files)**: 22 text files change by LD2 and LD3, and both manifests change by LD4. Every other tracked kit file stays byte-identical to `8494bb1c`: 103 tracked kit files minus these 24 leaves 79, plus `docs/marketing/README.md`. That includes both films, both SRT files, both thumbnails, all WAV, MKV, PNG and TTF files, both `transcript.md`, `source/fonts/DMSans-OFL.txt`, `RETAINED-OUTSIDE-GIT.md`, both READMEs and `.gitattributes`. No media is regenerated, re-encoded or re-muxed. Paths are relative to `docs/marketing/failsafe-v6.0.13/`:

| # | File | Change | Old sha256 | New sha256 | Bytes |
|---|---|---|---|---|---|
| 1 | `DESCRIPTION.md` | LD2 D1 | `999ef4743afad14fa0355268124ba0ab90acbf98bf4ad0982dec5ea70d8e7821` | `aa77add33f0e47677fc8e60c47ce7076f878bd92b7ee60c84dc314e5e46f19d5` | 792 -> 930 |
| 2 | `alt-signedout/DESCRIPTION.md` | LD2 D2 | `517fa16541c73ae342ba98b0c49e197eb1eeba4f6f0d873268a5efe74297189f` | `668e8f2a0f6a2c2c5481e641eac1ece3ee680bf108a4aa05409aaedc2b3466cc` | 660 -> 798 |
| 3 | `PROVENANCE.md` | LD2 P1-P5 | `585575b7b8e87fbce62f56c25e050befac932b00b50020bccac72670f5cbd5b3` | `a30f19037484394b39adfe58831ae1abb72c8608624944190ddaa2f76aba26ae` | 11190 -> 11490 |
| 4 | `alt-signedout/PROVENANCE.md` | LD2 A1-A7 | `0c4e0ff236b705ab44b52e4ee9547f7bed5fbae7e5c9b975c1bb43caebe959d5` | `7a5f01f8398a7adeb909dd55ebda08e7d0e08c8d3f09a4a9f7e6932618e44438` | 10005 -> 10317 |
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
| 23 | `SHA256SUMS-full-deliverable.txt` | LD4 | `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` | `200bb49087719528d034f18dede804124df60087a9fa9b24a675069096eb796e` | 11637 -> 11637 |
| 24 | `SHA256SUMS.txt` | LD4 | `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70` | `98e9ed3b997d16de525d6a46776798dbecdd901f3cc0d9270de090f7064f1162` | 10462 -> 10462 |

  Rows 1-22 old digests equal the sealed manifest rows at `8494bb1c` (the seal measured 102/102 and 98/98). Rows 17-22 are the same exposure class in files whose extensions the boundary lint does not scan (installed lint line 57). They are included so that the published tree, not only the scanned subset, drops the workstation layout.
- **LD2 (exact text edits)**: line numbers refer to the file at `8494bb1c`. Each `old` occurs exactly once on its line, and only that substring is replaced. Where the old text contains a path shape, it is described here rather than reproduced (so this plan adds no finding); the new-file digests in LD1 pin the exact bytes.
  - **D1** `DESCRIPTION.md` line 3 and **D2** `alt-signedout/DESCRIPTION.md` line 3: `the card is a link. Release:` -> `the card is a link. Disclosure: the narration is an AI-generated synthetic voice, not a recording of a real person, and the background music is AI-generated. Release:`. This is the proposed disclosure wording, identical in both files, inside the existing single paragraph (the kit README calls it a one-paragraph description). Owner-only item 1.
  - **P1** `PROVENANCE.md` line 15: the substring `fixture repo (` + the backtick-quoted fixture workspace path + `, git user` -> `fixture repo (git user`.
  - **P2 (E4)** `PROVENANCE.md` line 27: `The account name and the ` + double-quoted two-letter initials + ` avatar are` -> `The account name and the avatar are`.
  - **P3 (E1)** `PROVENANCE.md` line 53: `a3079284` + U+2026 + `14e3b` -> `a3079284` + U+2026 + `d5282` (the file's own ellipsis character is kept).
  - **P4** `PROVENANCE.md` line 69: `the Console for ` + the backtick-quoted fixture workspace path + `,` -> ``the Console for the `tasklet-6013` demo workspace,``.
  - **P5** `PROVENANCE.md`: insert one new line after line 70 (section 7, after the "Delivered files" bullet), the path note **N** below.
  - **A1** `alt-signedout/PROVENANCE.md` line 14: as P1.
  - **A2** `alt-signedout/PROVENANCE.md` line 26: `` (`localhost:9376/?workspace= `` + the fixture workspace path + ``...`, then`` -> ``(`localhost:9376/?workspace=` and the demo workspace path, then``.
  - **A3 (E3)** `alt-signedout/PROVENANCE.md` line 29: `` `74d5e8c6...f80e53cb0` `` -> `` `74d5e8c6...e80f53cb0` ``.
  - **A4 (E2)** `alt-signedout/PROVENANCE.md` line 36: `` `a3079284...14e3b` `` -> `` `a3079284...d5282` ``.
  - **A5 (E5)** `alt-signedout/PROVENANCE.md` line 38: `` `source/edit/qa-transcription.json` `` -> `` `alt-signedout/qa-transcription.json` ``. That file is tracked, is the alternate cut's transcription, and contains the six "Stateright" / "state right" spellings that line 38 itself describes (brief F4).
  - **A6** `alt-signedout/PROVENANCE.md` line 46: `the FailSafe Console for ` + the backtick-quoted fixture workspace path + `, and` -> ``the FailSafe Console for the `tasklet-6013` demo workspace, and``.
  - **A7** `alt-signedout/PROVENANCE.md`: insert the path note **N** as a new line after line 48 (section 6).
  - **N** (exact line): ``- **Workstation paths:** in this published copy, absolute workstation paths in the `source/` and `alt-signedout/` files are written as placeholders (`<repo>`, `<sonic-rift-app>`, `<user-home>`, `<vscode-archive-1.145.2>`, `<playwright-core>`, `<font-source>`, `<fixture-source>`). Nothing else in those files changed.``
  Not edited (owner items): O1 (`alt-signedout/PROVENANCE.md` line 23 cites the main decision list); O2 (the "rebuildable" wording in `RETAINED-OUTSIDE-GIT.md` and `docs/marketing/README.md`); the prose-only "AI watermark on" claims (`PROVENANCE.md` line 52, `alt-signedout/PROVENANCE.md` line 35). After the edits the descriptions and both PROVENANCE files contain no owner identifier and no path shape.
- **LD3 (publication-safe derivatives: placeholder rules R1-R7)**: each rule is an exact, case-sensitive prefix. It is matched in three renderings, applied in this order: JSON-escaped backslash (two backslashes per separator), single backslash, forward slash. The rules apply in order R1 to R7, to the 18 files in LD1 rows 5-22 only. The prefixes are identified here by role, segment count, length and the sha256 of their forward-slash rendering, so this plan does not republish them. Each is reproducible from the base blobs, and the per-file digests in LD1 pin the result.

| Rule | Role | Drive + segments | Length (slash form) | sha256 of slash form | Replacement | Separator after prefix |
|---|---|---|---|---|---|---|
| R1 | VS Code 1.145.2 archive in a sibling qualification workspace | C + 5 | 81 | `ba4bc9e776d6ad1fe6fe466a0f329b528778fb7bdf495937d3a4c173f18a059a` | `<vscode-archive-1.145.2>` | not consumed |
| R2 | `playwright-core` module in a sibling workspace | C + 7 | 81 | `67298a91530c81ea18c9be5154e9cc94a6c5f069eea6180d31193423df2a2d29` | `<playwright-core>` | not consumed |
| R3 | brand-font folder of a sibling project | C + 6 | 89 | `fefe714216be09a2cf083455c6746e4868e2cc4cf12e87358f6d6ca0a2fcb7c0` | `<font-source>` | not consumed |
| R4 | demo-workspace source folder | C + 3 | 41 | `590749f337dc29f00c9a5008fe8ff751de378ead69a9696d928a46c1314b662c` | `<fixture-source>` | not consumed |
| R5 | repository checkout root | C + 3 | 26 | `de633a1bfd4de6c45559e621350d3db22c8f669adde5716f9310f917c333f349` | `<repo>` | required and kept |
| R6 | Sonic Rift 0.9.1 install (local AI-tools root) | C + 6 | 52 | `2745f1c9400eee3c628a31bdb20a933e18693804c008f16055a899ecab32b20b` | `<sonic-rift-app>` | not consumed |
| R7 | already-redacted profile prefix (`Users` + 6-character placeholder) | C + 2 | 15 | `614cde17bbb2c3a7ec91fc036a55c40230109ccd0ce100c0d9d9d5bc53b4d975` | `<user-home>` | required and kept |

  - Rule hit counts per file and the changed line numbers are those in LD1 (51 scanned-file lines plus 13 unscanned-file lines).
  - After derivation the only absolute paths left in the 18 files are the fictional-fixture default parameter in `source/rig/launch-6013.ps1` line 5 and `source/rig/prep-6013.ps1` line 4 (synthetic, doctrine line 18), and the vendor's default Chrome install path in `source/rig/open-console.cmd` line 6. All three are in unscanned files, identify no workstation, and are kept.
  - Every derived JSON file parses and `build_6013.py` compiles.
  - The derived build and rig scripts are publication copies: running them requires substituting the placeholders. The path note N says so.
  - **Preservation of the sealed originals**: the original bytes of all 24 files stay byte-identical, and reachable, at the sealed commits `8494bb1c` and `0b46e41c`, both on origin (`refs/pull/680/head` and the PR branch). Their digests are the sealed manifest rows at `8494bb1c`. No history is rewritten. They are kept out of the published tree because the head carries only the derivatives. If the owner later chooses a history rewrite, the originals must first be retained outside Git under their recorded digests (Owner-only item 6).
- **LD4 (manifest recomputation)**: only the digest (first 64 characters) of a row changes. Path text, separators (`  ./` in the full manifest, ` *` in the committed manifest), row order, line count, LF endings and the final LF are preserved, so the sizes stay 11637 and 10462.
  - `SHA256SUMS-full-deliverable.txt`: rows 1, 4, 5, 8, 9, 10, 16, 27, 33, 39, 41, 48, 49, 50, 51, 88, 89, 91, 93, 99, 103 and 104 (22 rows: LD1 rows 1-22), each set to the new digest of its path. The 10 retained rows are unchanged. Result: `200bb49087719528d034f18dede804124df60087a9fa9b24a675069096eb796e`.
  - `SHA256SUMS.txt`: rows 2, 5, 9, 12, 13, 14, 16, 26, 32, 34, 35, 42, 43, 44, 45, 82, 83, 85, 87, 93, 97 and 98 (the 22 paths), plus row 8 (`SHA256SUMS-full-deliverable.txt` -> `200bb490...796e`): 23 rows. Result: `98e9ed3b997d16de525d6a46776798dbecdd901f3cc0d9270de090f7064f1162`.
  - `RETAINED-OUTSIDE-GIT.md` and its 10 rows are unchanged.
- **LD5 (application method, all-or-nothing)**: a scratchpad script `apply680i5.py`, run with `python -I` from the worktree, embeds the LD2 edits, the LD3 rules and the LD1 digests as constants. Nothing is written until step 5:
  1. Read the 24 files as bytes. Assert each SHA-256 equals its LD1 old digest, and that none contains CR and each ends in exactly one LF.
  2. Assert each LD2 `old` substring occurs exactly once on its line. Assert each LD3 rule's per-file hit count and changed-line set equal LD1.
  3. Build the 22 new texts in memory. Assert each SHA-256 and size equal LD1, and that the changed-line sets are exactly as declared (LD2 lines plus one inserted line in each PROVENANCE file; LD3 lines).
  4. Build both manifests in memory from the step-3 digests. Assert the changed row sets, sizes and SHA-256 equal LD4.
  5. Only now write the 24 files, each through a temporary file in the same directory and `os.replace`. Then re-read and re-hash all 24 from disk and assert LD1.
  Any failure in steps 1-4 exits non-zero with nothing written. A failure in step 5 is resolved with `git checkout -- docs/marketing/failsafe-v6.0.13` before anything else. The production run passes no override flag, and the exact command line is recorded in the evidence. Test-only overrides (expected-digest substitutes) exist only for the negative tests in Phase 1.
- **LD6 (verification scope)**: at the Phase 1 commit, and again at the qualified head:
  - **Manifests**: all 102 committed-manifest entries match exact blob bytes and working-tree bytes (102/102). The 98 committed paths of the full manifest match (98/98). The committed path set equals the tracked kit set minus `SHA256SUMS.txt`. The 10 retained rows equal `RETAINED-OUTSIDE-GIT.md` (10/10). These are the three 100% conditions.
  - **Unchanged bytes**: `git diff --quiet 8494bb1c HEAD -- docs/marketing` restricted to the 80 untouched paths (LD1) exits 0. In particular both films keep `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` (4269897 bytes) and `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` (4243593 bytes).
  - **Re-derivation**: for each of the 18 LD3 files, applying R1-R7 to `git cat-file blob 8494bb1c:<path>` reproduces the head blob byte for byte. For the 4 LD2 files, applying LD2 does the same.
  - **Semantic equivalence**: for each derived JSON file, original and derivative parse to trees that are equal except at string leaves where applying R1-R7 to the original string gives the derivative string. In particular every `text`, `start`, `seconds` and `take` value in both `cues.json`, and every timing value in both decision lists, is unchanged.
  - **Markdown digest quotes** (scope as iteration 4: both PROVENANCE files and `RETAINED-OUTSIDE-GIT.md`): exactly 37 quotes, **29 internal / 8 external / 0 wrong**. E1 (`PROVENANCE.md` line 53) and E2 (`alt-signedout/PROVENANCE.md` line 36) now match the music-bed manifest row. E3 (`alt-signedout/PROVENANCE.md` line 29) now matches the tag `v6.0.13` logo blob in full. The two prefix-only quotes stay at `PROVENANCE.md` line 46. Any unmatched quote fails.
  - **Residual paths**: an any-extension absolute-path search over the 22 changed text files finds exactly the three LD3 residuals.
- **LD7 (boundary classification of all 95, and the expected count)**: classes, resolutions and evidence:
  - **K1** (51), organisation working and tool-install paths in scanned kit source files: derivative (LD3 R3, R5, R6).
  - **K2** (3), the already-redacted profile prefix: derivative (LD3 R7).
  - **K3** (5), fictional-fixture path in PROVENANCE prose: edited (LD2 P1, P4, A1, A2, A6).
  - **K4** (5) and **G1** (5), references to this repository: its v6.0.13 release URL, which is burnt into both films' end card, rendered by `build_6013.py` line 35 and quoted by both transcripts, and the `pr_target` value naming this repository's PR 680 in five provenance-bound plan gates. Demonstrated false positive (FP-SELF): installed lint line 20 fixes the self-repository to Qor-logic, so its URL check (line 120) and issue check (line 133) report this repository as foreign, while the doctrine permits references to the repository itself (line 31) and origin is this repository. The `pr_target` field was also misused (schema: a non-default target branch); the gates are not edited (LD8) and the iteration-5 plan gate omits the field.
  - **K5** (1), the OFL copyright line with the font upstream link: demonstrated false positive (FP-ATTR). It is legally required attribution (OFL condition 2, `source/fonts/DMSans-OFL.txt` lines 56-58), the category the doctrine grants as a standing exception (doctrine line 76), which the lint implements by path only (line 64). The licence text is not editable and is kept.
  - **G2** (21), a bare drive-root directory name (development root or local AI-tools root, with no further segment, or with a literal ellipsis) used as prose in hash-bound records. Demonstrated false positive (FP-ROOT): installed lint line 43 matches any drive letter followed by one path character, but the doctrine targets "local paths that reveal an outside workspace or repository" (doctrine line 24). Each matched token is the root name only (brief F1) and names no workspace, repository, person or product. Kept; the records are hash-bound (LD8).
  - **G3** (3), a bare profile root with no user segment, used as a pattern description: demonstrated false positive (FP-PROFILE-ROOT), same rule evidence as G2. The token ends at the profile root.
  - **G4** (1), the fictional fixture path quoting what the film shows: demonstrated false positive (FP-FIXTURE). The doctrine permits a synthetic fixture identifier (line 18).

  Per finding (detector: `path` absolute local path, `url` foreign repository URL, `issue` cross-repo issue shape; `ev/` = `.failsafe/governance/evidence/issue-673/`, `gates/` = `.qor/gates/2026-12-03T0325-3a18dd/`, kit paths relative to `docs/marketing/failsafe-v6.0.13/`):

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

  Totals: K1 51, K2 3, K3 5 (59 resolved by edit or derivative); K4 5, K5 1, G1 5, G2 21, G3 3, G4 1 (36 demonstrated false positives, kept).

  Row 25 note: writing the iteration-5 plan gate replaces the `plan.json` singleton with a copy of `plan-iter5.json`, which has no `pr_target`. Row 25's finding therefore leaves `plan.json`, while the same value stays in `plan-iter1.json` to `plan-iter4.json`. The expected count below accounts for this.

  **Expected count**: at every commit from the Phase 1 commit to the qualified head, `publication_boundary_lint` from the repository root, unchanged, reports exactly **733 findings [scope: structural]**: main's 698 plus the 35 rows above that remain (36 classified, less row 25). The resulting finding identities (file, line, detector text) equal main's findings plus exactly those 35. Every file this iteration adds has 0 findings. Rows 18-20 are at `ev/plan-iter4.md` lines 73, 73 and 115. If main moves before the qualified head, the expected count becomes main's new count plus 35, with the same identity rule. No scanner change, no `boundary-lint: ok=` marker, no terms-file change, no waiver.
- **LD8 (hash-bound records and how corrections interact with them)**:
  - The following are not edited: the ledger; the audit reports `AUDIT-PR680-PLAN-iter1.md` to `-iter4.md`; `plan-iter1.md` to `plan-iter4.md` (iteration 4 is added in the plan commit, byte-identical, sha256 `9a1c743c...8b79`); the #1058 research brief; `KNOWN-ERRATA.md`, `MANIFEST-VERIFICATION.md`, `PRIVACY-REVIEW.md`, `RETAINED-ASSETS.md`, `OWNER-ACCEPTANCE.md`, `IMPLEMENT-PR680.md`, `SEAL-PR680.md`, `MERGE-ADMISSION.md` and `LEDGER-RECHAIN.md`; and every gate file and `.provenance`.
  - Their statements were true of the sealed head `8494bb1c` and stay true of it. This iteration's new records supersede them for the remediated head and cite them by path and digest: E1-E5 resolved instead of accepted; the 95 findings classified instead of disclosed as a block; manifests at the new values.
  - The kit's sealed originals are preserved per LD3.
  - Gate artifacts are append-only. This plan gate is written as `plan-iter5.json` with `supersedes_plan_sha256` `9a1c743c...8b79` and without `pr_target`.
- **LD9 (distribution-rights basis: evidence only)**: `RIGHTS-BASIS.md` records only what the repository shows (brief F3), one row per element, with the citation and an owner field for every gap. Nothing is inferred from a model's name and no licence is asserted beyond the recorded text.
  - Music: ACE-Step 1.5 (2B turbo), repo id and model revision `19671f40...de22`, `"license": "MIT License"` as written by the generator (`source/music/music-generation-log-redacted.json` lines 26-29, 149-152), instrumental prompt, no third-party music (prose). Owner fields: licence text and generated-output terms.
  - Narration: Sonic Rift 0.9.1, model label "Qwen3 voice cloning", designed source voice (`source/tools/failsafe_narration.py` lines 5, 7, 34, 85). Apache-2.0 and the watermark appear in prose only. Owner fields: model identifier and revision, licence record, Sonic Rift terms, and the watermark claim (confirm with evidence, or authorise its removal in a later plan).
  - Font: OFL 1.1 text shipped.
  - Logos: own release branding.
  - Third-party screens (Statewright page and header logo, VS Code and Chrome chrome): no permission or terms record. Owner field.
  The proposed disclosure wording is LD2 D1/D2.
- **LD10 (retained assets: "listed, not verified", prepared)**: `OWNER-ACCEPTANCE-ITER5.md` lists the nine absent paths of `RETAINED-ASSETS.md` (rows 1 and 3-10), each with its listed size and sha256 and the status recorded verbatim as "listed, not verified". The music bed (row 2) is recorded as verified (size and SHA-256 by two tools, `RETAINED-ASSETS.md`). The disposition is marked prepared, pending owner acceptance. The text states: "This remediation does not claim complete source reproducibility". Reasons: nine deliverable files are unverified, the take1 VS Code capture cannot be rebuilt, and the published source files are placeholder derivatives. No retained file is regenerated, and `RETAINED-OUTSIDE-GIT.md` is unchanged (O2 to the owner).
- **LD11 (history exposure: assessment only)**: brief F2 is carried into `OWNER-ACCEPTANCE-ITER5.md` as an owner decision with options (a)-(d). This plan performs no history rewrite, force-push, branch deletion or ref change on any branch, and does not change the merge method. Those are owner actions.
- **LD12 (ledger coordination, reconciliation, push)**:
  - The plan commit carries no ledger entry (precedent: iteration 4). The audit, implement and seal entries follow #1063 on this branch.
  - If `origin/main` has moved past `ad94b9dd` by Phase 3, merge it and re-chain this lane's entries after main's tip with unchanged content hashes, as in iteration 4's LD7. Record the re-chain in `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN-R2.md` with originals in `branch-local/*.appended`. Resolve file classes as before: ledger, Shadow Genome and GOVERNANCE_INDEX take main's side and re-append; `.qor/session/current` keeps this session; `.agent/staging/AUDIT_REPORT.md` keeps this lane's latest audit.
  - Pushes are batched: push 1 is the qualified head after Phase 2 (and any merge) and local validation; push 2 is the records-only seal commit. The PR stays draft. A failed workflow is re-run at most once, then reproduced locally. No `ci:full` label and no `workflow_dispatch`.
- **LD13 (watch-and-listen binds to exact digests)**: both films and both SRT files are byte-identical to `8494bb1c` (LD6). So the iteration-4 AV evidence (`AV-QUALIFICATION.md`) and the owner's watch-and-listen acceptance apply to exactly: main film `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` (4269897 bytes, 64.300 s) with SRT `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5`; alt film `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` (4243593 bytes, 61.833 s) with SRT `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb`. Any later change to these bytes voids the acceptance.
- **LD14 (privacy re-scan)**: the iteration-4 identifier scanner method (scratchpad pattern list; ASCII/UTF-8 and UTF-16LE; positive control first; per-file counts only, never patterns) runs over the 22 changed kit files, every file this iteration adds, and the lines it adds to the ledger, Shadow Genome and GOVERNANCE_INDEX. Expected: 0 hits in all of them. The E4 initials and the three profile-path lines are gone from the kit. Over the whole lane scope the only remaining hits are the two pre-declared pattern descriptions in the preserved `plan-iter1.md` line 58 and `plan-iter2.md` line 82. Any other hit stops the lifecycle.
- **LD15 (no publication)**: nothing is posted to a website, marketplace, social account or README link; no version, CHANGELOG, tag or release. GitHub writes are limited to the LD12 pushes and PR evidence comments at merge admission. Ready-marking and merge are owner actions.

## Phase 1: kit text corrections, derivatives and manifests

### Unit Tests

- `scratchpad/apply680i5.py` negative tests. Each runs against a temporary copy of the kit, and afterwards confirms the copy is byte-identical to its starting bytes:
  - (a) one byte appended to `source/mix/cues.json` in the copy: exits non-zero at step 1, naming that path;
  - (b) a CR inserted into the copy's `DESCRIPTION.md`, with that file's test-only expected starting digest: passes the digest check, then exits at the step-1 CR check;
  - (c) one occurrence of an LD2 `old` substring removed from the copy's `alt-signedout/PROVENANCE.md`, with a test-only starting digest: exits at step 2. The same copy under production constants exits at step 1;
  - (d) a test-only expected new digest for `PROVENANCE.md` changed by one character: exits at step 3;
  - (e) a test-only expected full-manifest digest changed by one character: exits at step 4.
- `scratchpad/verify680i5.py` on the Phase 1 commit:
  - exits 0 with `SHA256SUMS.txt committed_match=102 mismatch=0`, `SHA256SUMS-full-deliverable.txt committed_match=98 mismatch=0` and `retained_rows_equal=10`;
  - re-derivation: equal for all 22 files;
  - semantic equivalence: equal for all 11 derived JSON files, with every `text`, `start`, `seconds` and `take` value unchanged;
  - unchanged-path check: 80/80 byte-identical to `8494bb1c`, including both film digests;
  - residual-path check: exactly the three LD3 residuals.
  Negative controls on temporary copies: one flipped byte in an untouched WAV fails the unchanged-path check naming that file; one placeholder reverted in a derived JSON fails re-derivation naming that file and line.
- `python -I pr680_md_digests.py <worktree> HEAD --expect 29/8/0` (scratchpad, the iteration-4 tool with the expectation argument): exits 0 at the Phase 1 commit with E1-E3 matching. Control: on a temporary copy with E1 reverted, it reports one wrong quote and exits 1.

### Affected Files

- `docs/marketing/failsafe-v6.0.13/DESCRIPTION.md` - LD2 D1 (disclosure)
- `docs/marketing/failsafe-v6.0.13/alt-signedout/DESCRIPTION.md` - LD2 D2 (disclosure)
- `docs/marketing/failsafe-v6.0.13/PROVENANCE.md` - LD2 P1-P5 (E1, E4, fixture path, path note)
- `docs/marketing/failsafe-v6.0.13/alt-signedout/PROVENANCE.md` - LD2 A1-A7 (E2, E3, E5, fixture path, path note)
- the 18 LD3 derivative files (LD1 rows 5-22) - placeholder rules only
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS-full-deliverable.txt` - 22 digests (LD4)
- `docs/marketing/failsafe-v6.0.13/SHA256SUMS.txt` - 23 digests (LD4)
- `.failsafe/governance/evidence/issue-673/KIT-REMEDIATION-ITER5.md` - NEW. Contents: the production command line of `apply680i5.py` (no override); per-file old and new digests and sizes; the derivative map (rule, file, lines, original digest from the sealed manifest at `8494bb1c`, derivative digest); E1-E5 resolution with the E5 file basis; O1 and O2 recorded and not edited; verifier, digest-audit (29/8/0) and negative-control results; tool sha256s.

### Changes

Run the digest audit and verifier at `8494bb1c` (expected 27/7/3 and 102/102). Run the negative tests. Apply LD1-LD4 with `apply680i5.py` using the production command line. Run the verifier and digest audit at the result. Commit the 24 kit files and `KIT-REMEDIATION-ITER5.md` in one commit: `fix(media #673): publication-safe kit derivatives, AI-audio disclosure and errata E1-E5 (plan-680 iter 5)`.

## Phase 2: boundary, privacy and rights qualification; owner package

### Unit Tests

- Boundary identity check (scratchpad `boundary_at.py`, using the installed lint's `scan_text` unchanged):
  - the multiset of (file, line, detector text) at the Phase 2 head equals the multiset at `origin/main` plus exactly the 35 LD7 rows that remain;
  - the unchanged installed lint run from the root prints `733 finding(s) [scope: structural]`;
  - a temporary copy of one derived JSON file with one R5 placeholder reverted adds exactly one finding at that file and line.
- Identifier scanner (LD14): detects the planted synthetic token in ASCII and UTF-16LE before scanning. Over the LD14 scope it reports 0 hits in the changed kit files and in this iteration's new files and added lines. Over the lane scope it reports exactly the two pre-declared preserved-copy lines.
- Media unchanged: SHA-256 of both MP4s, both SRTs, both thumbnails, `console.mkv` and the redacted clip equal the LD13 and iteration-4 values. `ffprobe -count_frames` gives 1929 and 1855 frames, so the AV evidence still applies.
- Caption timing (iteration-4 checker) re-run against the derived `cues.json` files: per-cue results identical to `AV-QUALIFICATION.md` (12 and 10 cues, end deltas +300 ms). This shows that the derivative changed no timing.

### Affected Files

- `.failsafe/governance/evidence/issue-673/QUALIFICATION-ITER5.md` - NEW: the boundary count and identity diff against main (LD7), the identifier re-scan with its control (LD14), the media-unchanged digests and frame counts (LD13), the caption re-check, and command lines
- `.failsafe/governance/evidence/issue-673/RIGHTS-BASIS.md` - NEW: LD9 table, one row per element: evidence and citation, licence text as recorded, owner field
- `.failsafe/governance/evidence/issue-673/OWNER-ACCEPTANCE-ITER5.md` - NEW: Owner-only items 1-8 with the facts each rests on: disclosure wording; rights fields; the LD10 retained disposition table, verbatim; the LD13 film list; the LD7 classification acceptance (in particular G2); the LD11 history options; O1 and O2; merge GO

### Changes

Run the Phase 2 checks and write the three evidence files. Evidence files contain no owner identifier and no path shape (both checked by the scanners above). Commit `evidence(media #673): boundary classification, privacy re-scan, rights basis and owner package (plan-680 iter 5)`.

## Phase 3: reconciliation, exact-head qualification, seal and merge admission

### Unit Tests

- If a merge was needed: `qor-logic verify-ledger --post-anchor --boundary 382` prints `post-anchor clean (boundary=#382)`, `npm run governance:ledger-fork` exits 0, and the Phase 1 verifier, the digest audit and the Phase 2 boundary identity check give the same results at the merged head.
- `npm run test:node` (in `FailSafe/extension`) at the qualified head: the only failures are the five that fail identically on main (`SEAL-PR680.md` section 5), each re-confirmed against the merged main parent.
- `/qor-substantiate` under `change_class: governance`: version-not-applicable; Steps 7.4 and 7.6 recorded as disclosed skips; after the seal commit `git tag --points-at HEAD` is empty, and both CHANGELOG files are byte-identical to the merged main parent (`git diff --quiet <main parent> HEAD -- CHANGELOG.md FailSafe/extension/CHANGELOG.md`).

### Affected Files

- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/GOVERNANCE_INDEX.md`, `.qor/session/current`, `.agent/staging/AUDIT_REPORT.md` - only on a merge with a moved main, resolved per LD12
- `.failsafe/governance/evidence/issue-673/LEDGER-RECHAIN-R2.md` and `branch-local/*.appended` - NEW, only on a re-chain
- `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` - seal refresh ("Last Reviewed"; the iteration-5 evidence registered)
- `.failsafe/governance/evidence/issue-673/MERGE-ADMISSION-ITER5.md` - NEW: qualified head sha, CI runs and conclusions, LD6/LD7/LD14 results, evidence digests, ledger numbers, the two films and digests for watch-and-listen (LD13), the open owner items

### Changes

Merge `origin/main` only if it has moved, resolving per LD12. Run local validation. Push once (LD12) and wait for exact-head CI: every required check must be SUCCESS. Then run `/qor-substantiate` (independent Judge), commit the seal, assemble `MERGE-ADMISSION-ITER5.md` and push the records-only seal commit. The PR stays draft; no merge.

## Owner-only items

1. **Disclosure wording**: accept or amend the LD2 D1/D2 sentence in both descriptions. Any amendment changes LD1 rows 1-2 and the manifests, so it needs a re-plan and audit before the write.
2. **Rights basis**: supply or confirm the LD9 owner fields: voice model identity, revision and licence record; Sonic Rift terms; the watermark claim; music licence text and generated-output terms; third-party screen display.
3. **Retained assets**: accept the LD10 "listed, not verified" disposition for the nine paths, or choose option (a) or (c) from iteration 4.
4. **Watch-and-listen**: play both films at normal speed with captions on (LD13 digests).
5. **Boundary classification**: accept the LD7 classification of the 36 kept findings, in particular G2 (21 bare drive-root names in hash-bound records). The alternative is publication-safe copies of the affected governance records with the originals removed from the tree. That leaves the ledger's report paths without a file at the head, cannot cover the provenance-bound gates (rows 21-27), and needs its own plan.
6. **History exposure**: choose among LD11 options (a)-(d), including the merge method. If a rewrite is chosen, retain the sealed originals outside Git first.
7. **Observations**: decide on O1 (alt PROVENANCE line 23 decision-list citation) and O2 ("rebuildable" wording). Either edit needs a re-plan.
8. **Merge GO**: marking PR #680 ready and merging. Publication anywhere remains separately unauthorised.

## Definition of Done

### Deliverable: corrected, publication-safe kit

- **D1**: both descriptions carry the AI-audio disclosure; E1-E5 are corrected; the published kit text carries no workstation path, no outside-project name and no owner identifier; no media byte changed.
- **D2**: exactly the 24 LD1 files differ from `8494bb1c` under `docs/marketing`, with the LD1 digests and sizes; both manifests are at `200bb490...796e` and `98e9ed3b...1162` with sizes 11637 and 10462.
- **D3**: `KIT-REMEDIATION-ITER5.md` committed with the production command line and the derivative map; implement ledger entry after #1063.
- **D4**: verifier 102/102, 98/98 and 10/10; re-derivation 22/22; semantic equivalence 11/11; unchanged 80/80; digest audit 29/8/0; every apply and verifier negative control fails as specified.

### Deliverable: boundary, privacy and rights evidence

- **D1**: every one of the 95 findings has a class, a resolution and rule evidence; the rights basis records only repository evidence and names every gap.
- **D2**: `QUALIFICATION-ITER5.md`, `RIGHTS-BASIS.md` and `OWNER-ACCEPTANCE-ITER5.md` under `.failsafe/governance/evidence/issue-673/`, with 0 boundary findings and 0 identifier hits.
- **D3**: the evidence is registered in `docs/GOVERNANCE_INDEX.md` at seal.
- **D4**: boundary count 733 with the identity diff equal to main plus the 35 kept rows; the identifier scan gives 0 new hits after its positive control; the media digests are equal; the caption re-check is identical.

### Deliverable: qualified head and merge admission

- **D1**: the head is reconciled with current main, sealed as a governance cycle, and CI-qualified at its exact head; the two films are supplied for owner acceptance at fixed digests.
- **D2**: no tag; both CHANGELOG files equal main; the `FailSafe/` tree equals main.
- **D3**: seal ledger entry; `verify-ledger --post-anchor --boundary 382` clean; `governance:ledger-fork` exits 0; `MERGE-ADMISSION-ITER5.md` committed.
- **D4**: every required check SUCCESS on the pushed exact head.

## Feature Inventory Touches

None. The plan touches no `src/` path and no user-touchable feature (docs and media only).

## CI Commands

- `python -I apply680i5.py <worktree>` (scratchpad; LD5 all-or-nothing application, production constants)
- `python -I verify680i5.py <worktree> HEAD` (scratchpad; 102/102, 98/98, 10/10, re-derivation, semantic equivalence, unchanged 80/80, residuals)
- `python -I pr680_md_digests.py <worktree> HEAD --expect 29/8/0` (scratchpad markdown digest audit)
- `python -I boundary_at.py <worktree> HEAD` (scratchpad; identity diff against `origin/main`)
- `qor-logic scripts publication_boundary_lint` (unchanged installed lint; expected `733 finding(s) [scope: structural]`)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md`
- `qor-logic governance-health --profile skill-entry`
- `qor-logic verify-ledger --post-anchor --boundary 382`
- `npm run governance:ledger-fork` (in `FailSafe/extension`)
- `npm run test:node` (in `FailSafe/extension`)
- `qor-logic scripts secret_scanner --staged`
- exact-head CI on PR #680
