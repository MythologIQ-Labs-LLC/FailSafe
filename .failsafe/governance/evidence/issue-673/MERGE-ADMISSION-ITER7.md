# PR #680 merge admission package, iteration 7 (plan-680 Phase 3)

**Status: HOLD remains. PR #680 is draft, not ready-marked and not merged.** The owner's HOLD stands until the owner decides items 1-7 below. No merge is authorised and nothing has been published. This file supersedes `MERGE-ADMISSION.md` (iteration 4, preserved unchanged) for the remediated head.

## Identity

- PR: #680 (draft), branch `feat/673-v6013-marketing-kit`, issue #673
- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7, sha256 `f4c463e3b663f4295a7ef9c6500a1ed35e7cc7f3cc0d0f3bb36dbaf52cbc157f`
- Change class: governance (no version, CHANGELOG, tag or release)
- Qualified tree: records head `d2023a0b8795f4b6e642e557831010d354af608a` (Phase 1 `cc80ca5b`, Phase 2 `90b633b9`); main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, unchanged at seal time and already merged
- Seal commit: the records-only commit that adds this file, a child of `d2023a0b`, pushed once as a fast-forward from the previous seal head `8494bb1c`

## Ledger

| Entry | Phase | Chain Hash |
|---|---|---|
| #1063 | RESEARCH BRIEF (remediation) | `f9bea90059156b9470258f63459bc78716cf8bf5cf89495381da502ab60f9c00` |
| #1064 | GATE VETO iteration 5 | `1e85d5597a4c404f6cc4376c889ee520e9e50b78a69db19a2d388cd2d141dd86` |
| #1065 | GATE VETO iteration 6 | `33442533979ea4ca3fc1fafe842ccfddfff1b4ca5ff9a93419b814917bb105e4` |
| #1066 | GATE PASS iteration 7 | `83be75b300e3cc28e518ed505082f1a8ba05717b365c7a857f050ca00eef2b57` |
| #1067 | IMPLEMENTATION iteration 7 | `94dac0f76529cde6674ea1e977ef59eb67d6ad7344c5da1da8d5dd76e389e1df` |
| #1068 | SESSION SEAL iteration 7 | `03e9072a3300ce6a998d28b0cffb63eea6291c260e83f39fc0abcd2e022c4e06` |

Seal content hash (`SEAL-PR680-ITER7.md`, LF): `b65a672e017371dc1c5889905b2589462c0d729c626338330f01a380081c52fb`. If main gains ledger entries before merge, a re-chain follows LD12.

## Exact-head evidence

- CI: the qualified tree reaches origin only inside the seal commit (single push). Exact-head CI on that pushed head is **pending at seal** and must show every required check SUCCESS before any merge decision (plan Deliverable "qualified head" D4). The previous pushed head `8494bb1c` was 13/13 SUCCESS.
- Local, by the independent Judge (`SEAL-PR680-ITER7.md`):
  - kit: exactly the 28 LD1 files changed, digests 28/28; manifests `7b15e8a5693880861a67bf8a4d7e10f94bc21588ef0ea672c4c4c1494299286c` (11637 B) and `ee2ff75feed78cf6eccc92edb9eea90ad05a3071ddc2aa05c82de8726a3a9755` (10462 B); entries 102/102, 98/98, retained rows 10/10; re-derivation 26/26; untouched 76/76; JSON semantic equivalence 11/11; digest quotes 29/8/0;
  - boundary: installed lint 733 (main 698 + 35); identity rule PASS (files on main by (file, message); added files exactly the 35 kept rows; every other added file 0);
  - privacy: owner identifiers and initials 0 across every unpushed commit and message;
  - records: chains #1063-#1068 verified; verify-ledger post-anchor clean; ledger-fork rc 0; governance-health 8/8; strict doc_integrity PASS; secret scan 0;
  - `FailSafe/` tree and both CHANGELOG files equal main; no tag;
  - test:node: see `SEAL-PR680-ITER7.md` section 6.

## Evidence digests (sha256 of LF-normalised bytes)

| File | sha256 |
|---|---|
| `AUDIT-PLAN-iter7.md` | `11a951ee91c1af758b21bbd3bb97ceba3c0b1279dcb8d1f84bb3d0623d34c289` |
| `KIT-REMEDIATION-ITER7.md` | `41d797b4e4bc001431d5e20c2647ba79a030e7cdc57dd19828575450f369f8c4` |
| `RIGHTS-BASIS.md` | `b09fb6a26793628399fea0a446ac1a2c4e4266d754c1f458f31576df58b56727` |
| `QUALIFICATION-ITER7.md` | `6d2f30b2ab4b8e5ba7cd883df97bfb6fbee71a90b18967bc85d40c992465b7b3` |
| `OWNER-ACCEPTANCE-ITER7.md` | `ba8a086eac155dccba721edbbd58ffab2381aba1b2c76429f032e76f66e21ec8` |
| `IMPLEMENT-PR680-ITER7.md` | `f3374dbde71f561e599929beac75074f667125818325851437622e3f294bf629` |
| `SEAL-PR680-ITER7.md` | `b65a672e017371dc1c5889905b2589462c0d729c626338330f01a380081c52fb` |

## Films for watch-and-listen (LD13)

Byte-identical to `8494bb1c`; acceptance applies to exactly these bytes, and any later change voids it.

| File (kit-relative) | sha256 | Size | Duration |
|---|---|---|---|
| `FailSafe-v6.0.13-Statewright-Demo.mp4` | `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` | 4269897 B | 64.300 s |
| `FailSafe-v6.0.13-Statewright-Demo.en.srt` | `7aa47eaa9e08ba00f22a007027374d863d8835e8cc088e759d7c2da49a6516a5` | 1123 B | 12 cues |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.mp4` | `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` | 4243593 B | 61.833 s |
| `alt-signedout/FailSafe-v6.0.13-Statewright-Demo.en.srt` | `fdcb3cf400b2f240ca904673ada1aaa765adfb98825d1cb20c0d2fe920ddbbbb` | 957 B | 10 cues |

## Open owner items (all open; details in `OWNER-ACCEPTANCE-ITER7.md`)

1. **Disclosure wording**: accept or amend the sentence now ending both descriptions: "Disclosure: the narration is an AI-generated synthetic voice, not a recording of a real person, and the background music is AI-generated." An amendment changes two kit files and both manifests and needs a re-plan.
2. **Rights fields** (`RIGHTS-BASIS.md`): voice model identity, revision and licence record; Sonic Rift terms; watermark evidence; music licence text and generated-output terms; permission for the third-party screens shown. Until supplied, the PROVENANCE licence and watermark statements stay qualified as not independently verified.
3. **Retained-asset disposition**: accept the nine absent paths as "listed, not verified" (music bed verified), or choose iteration 4's option (a) or (c). Complete source reproducibility is not claimed.
4. **Watch-and-listen**: both films at normal speed with captions on, at the digests above (main `44bbd970...1231`, alternate `e3eb7778...e5a4`).
5. **Acceptance of the 35 kept boundary findings** (LD7 classes K4, K5, G1-G4: this repository's own release URL and PR references, the OFL copyright line, bare drive-root and profile-root names and the fictional fixture path in hash-bound records). The alternative needs its own plan.
6. **History exposure and merge method**: choose among options (a) accept and fix the tree only, (b) delete the stale media branch, (c) rewrite the PR branch after retaining the sealed originals outside Git, (d) merge method (a merge commit carries the original commits into main; a squash brings only the corrected tree).
7. **Merge GO**: lifting the HOLD, marking PR #680 ready and merging. Website, marketplace, social or README publication remains separately unauthorised.
