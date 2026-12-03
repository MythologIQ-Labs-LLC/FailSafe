# PR #680 merge admission package (plan-680 iteration 4, Phase 3)

**Status: admitted for owner review; NOT ready-marked, NOT merged.** Marking the PR ready and merging it are owner actions (item 5). Nothing has been published.

## Identity

- PR: #680 (draft), branch `feat/673-v6013-marketing-kit`, issue #673
- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 4, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79`
- Change class: governance (no version, CHANGELOG, tag or release)
- Qualified head: `0650cbe204c847b79f8e846c2707d466fab330d9`, the merge of main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (equal to `origin/main` at seal time)
- Seal commit: the commit that adds this file, a records-only child of the qualified head (it changes governance records only: ledger, Shadow Genome event log, index, system state, gate, and evidence in this folder)

## Ledger (after the LD7 re-chain)

| Entry | Phase | Branch-local | Chain Hash |
|---|---|---|---|
| #1056 | GATE VETO iter 1 | #969 | `26fe5f1e465aabb078e3be349ebd5e5ea656420f88de46c06b451aa9ec259f68` |
| #1057 | GATE VETO iter 2 | #970 | `c88aaf518fddbd697c47da7729ac0a8fce9ba64c085a999396d4a3a2bfedeb1b` |
| #1058 | RESEARCH BRIEF | #971 | `991ce0af4ff69befa95435172b00aaeccc48ca21b1ce5018fcb5bc43bb5ed421` |
| #1059 | GATE PASS iter 3 | #972 | `fcedf77987946f00c32f2bd22e58b05d490af540374c1ab15943c2bdefd06197` |
| #1060 | GATE PASS iter 4 | #973 | `cd4306c7ce97e0e7d7826fe5d6c429042bdce013087c48701aa76a65d81e02b4` |
| #1061 | IMPLEMENTATION | #974 | `f109876a29010afa0483943aa26fe57216fc982bde2baca95ce3422243199197` |
| #1062 | SESSION SEAL | - | `4e0e6c367dcea38dbe21d8508b97ee156969a3f4abfc63ffb4dc9725bf644413` |

Seal content hash (`SEAL-PR680.md`, LF): `4a54b8baf509da8576965b222c36b2663a17c55c8d1ef626747ce4671444cbfd`. If main gains ledger entries before merge, a round-2 re-chain follows LD7.

## Exact-head evidence at `0650cbe2`

CI, 13 of 13 required checks SUCCESS; workflow runs (all conclusion success):

| Run id | Workflow | Event |
|---|---|---|
| 47163851478 | CodeQL (Analyze actions, javascript-typescript, python; CodeQL) | dynamic |
| 47163864419 | Cross-platform compile (Compile and lint: ubuntu, windows, macos) | pull_request |
| 47163864795 | Dependency Review | pull_request |
| 47163865109 | OSS SAST (Semgrep Community Edition) | pull_request |
| 47163864610 | PR Full Test (Full Test Suite, test:all) | pull_request |
| 47163864247 | Repo Standards Enforcement (standards) | pull_request |
| 47163911078 | Repo Standards Enforcement (standards) | push |
| 47163864155 | VSIX Proprietary Guardrails (verify-vsix-guardrails) | pull_request |

The seal commit's own CI runs after the single push; it changes no product file or kit byte.

Local, by the independent Judge (`SEAL-PR680.md`):
- Manifests: 102/102 and 98/98 entries verify; `SHA256SUMS-full-deliverable.txt` `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c` (11637 B), `SHA256SUMS.txt` `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70` (10462 B); kit diff from `0b46e41c` is exactly the five LD1 lines.
- Markdown digest quotes: 27 internal / 7 external / 3 known-wrong (E1-E3).
- `FailSafe/` tree equals main; both CHANGELOG files equal main; no tag.
- Intent lock VERIFIED; `verify-ledger --post-anchor --boundary 382` clean through #1062; `governance:ledger-fork` rc 0; `governance-health` 8/8; strict `doc_integrity` PASS.
- `test:node`: 1283 tests, 1267 pass, 5 fail, 11 skipped; the same 5 fail on main `ad94b9dd` (bundleDeps x3, pythonResolution T13 (g), LD20), unrelated to this change.
- `publication_boundary_lint`: 698 findings on main, 793 at the head; the 95 added are in kit and lane files added before the seal (disclosure N1 in `SEAL-PR680.md`); files added by the seal: 0.

## Evidence digests (sha256 of LF-normalised bytes)

| File | sha256 |
|---|---|
| `MANIFEST-VERIFICATION.md` | `ff0e90f2fb78bab216368de2097c7f35e0d7114a432a63e29959e9bfcb6348cf` |
| `KNOWN-ERRATA.md` | `97a6f4bbfdd6ad068fb3038fc27a9f20590d51ea1aed65e34b3b609a4e6818db` |
| `AV-QUALIFICATION.md` | `c147554fad1763470b526e5347bd0f392d406bc9a7a768fd581814640eca80ad` |
| `PRIVACY-REVIEW.md` | `7f352462cd4f322509936578ef6ab94d6d2eb5e7fb417d1eebe6a27564878165` |
| `RETAINED-ASSETS.md` | `30e8054d6488c38c8f554dd525101870583ce75059240b330ec36fc492745c44` |
| `OWNER-ACCEPTANCE.md` | `cf9caa8bdb4b0d6e5d8fb63599dd408f7dfb253a11921a0479ed1fc82f0e6cf9` |
| `IMPLEMENT-PR680.md` | `7cf8ba7a92e7816bbbcf6759570afc4dd85ccb691dfc518fd6935ede80215ddd` |
| `LEDGER-RECHAIN.md` | `b39aade7253a52786e9800c76e8aaa9be0e09247805a2704ce5784c6d00625ed` |
| `SEAL-PR680.md` | `4a54b8baf509da8576965b222c36b2663a17c55c8d1ef626747ce4671444cbfd` |

## Retained assets (LD6)

| # | Path (kit-relative) | Status |
|---|---|---|
| 1 | `source/captures/take1/vscode.mkv` | absent |
| 2 | `source/music/MUSIC_bed_takeC.wav` | match (size and sha256, two tools; re-verified by the Judge) |
| 3 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/manifest.json` | absent |
| 4 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/master.wav` | absent |
| 5 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/stems/track_001_bafdaee61e12.wav` | absent |
| 6 | `alt-signedout/mix/export-failsafe-6.0.13-statewright/stems/track_002_c24a96f5ef16.wav` | absent |
| 7 | `source/mix/export-failsafe-6.0.13-statewright/manifest.json` | absent |
| 8 | `source/mix/export-failsafe-6.0.13-statewright/master.wav` | absent |
| 9 | `source/mix/export-failsafe-6.0.13-statewright/stems/track_001_2b563cedcfb1.wav` | absent |
| 10 | `source/mix/export-failsafe-6.0.13-statewright/stems/track_002_c8d2b1a5a660.wav` | absent |

Owner disposition: **not chosen**. Under option (b) the nine absent paths are recorded verbatim as: "listed, not verified". Absence is not a pass.

## Open owner items

1. **Distribution rights and AI disclosure.** Confirm the rights basis (synthetic Qwen3-cloned voice with AI watermark, ACE-Step 1.5 music bed, DM Sans OFL font, footage of the owner's own Statewright account page and of FailSafe) and accept the disclosure wording. Measured fact: neither `DESCRIPTION.md` (main or alt) contains AI-generated-audio disclosure wording; adding it changes kit bytes and needs a new plan and audit.
2. **Retained-asset disposition**: (a) supply the original deliverable files for verification, (b) accept the nine absent paths as "listed, not verified", or (c) authorise byte-identical rebuilds of the eight rebuildable mix exports (`vscode.mkv` is not rebuildable).
3. **Watch-and-listen**: both MP4s at normal speed with captions on (files and digests in `OWNER-ACCEPTANCE.md` item 3; every caption ends exactly at the 300 ms tolerance; the main cut's quiet "Open" at the start of the last line).
4. **Errata E1-E4** (`KNOWN-ERRATA.md`): two wrong music-bed quotes, one wrong FailSafe-logo quote, the line-27 avatar description; plus the observation that `alt-signedout/PROVENANCE.md` line 38 cites the main cut's transcription file. Any correction changes the LD1 values and needs a re-plan and audit.
5. **Merge GO**: mark PR #680 ready for review and merge. Website, marketplace, social or README publication remains separately unauthorised.
