# PR #680 substantiation report (plan-680 iteration 4, /qor-substantiate)

- Phase: SUBSTANTIATE, Judge, independent (authored neither the plan, the audits, the implementation nor the merge)
- Session: `2026-12-03T0325-3a18dd`; host Qor-logic 0.176.1, Claude Code, model family claude
- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 4, sha256 `9a1c743c33bf14243807de58c664282a2df8bd6317e2d6868200efd6a31d8b79` (recomputed, equal)
- Change class: governance (version-not-applicable); Risk Grade L2
- Sealed head (qualified): `0650cbe204c847b79f8e846c2707d466fab330d9` (merge of main `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` into `a9c9884e`); `origin/main` re-fetched at seal time is still `ad94b9dd`
- Ledger: audit PASS #1060 (branch-local #973), implement #1061 (branch-local #974), this seal #1062
- Verdict: **PASS** (Reality = Promise, with disclosures)

## 1. Kit manifests (LD1-LD3; Deliverable "corrected kit manifests" D1-D4)

All values below were measured by the Judge with its own scripts (scratchpad, not committed), not taken from the implementer's tools.

- `git diff --stat 0b46e41c HEAD -- docs/marketing`: 2 files, 5 insertions, 5 deletions. The five removed/added lines are exactly the LD1 table: full manifest lines 4 and 8 (`./PROVENANCE.md`, `./alt-signedout/PROVENANCE.md`), committed manifest lines 5, 8 and 12; only the 64-character digest changed on each.
- `SHA256SUMS-full-deliverable.txt`: sha256 `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c`, 11637 bytes (blob and working tree equal).
- `SHA256SUMS.txt`: sha256 `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`, 10462 bytes (blob and working tree equal).
- Judge verifier at HEAD (exact blob bytes plus working-tree equality): `SHA256SUMS.txt` 102 lines, 102 match, 0 mismatch; its path set equals the 103 tracked kit files minus itself. `SHA256SUMS-full-deliverable.txt` 108 lines: 98 committed paths match, 0 mismatch, 10 not tracked (retained). Both manifests LF-only, single final LF, separators intact. At `0b46e41c` the same verifier is red on exactly the two PROVENANCE rows (plus line 8 of the committed manifest).
- The ten `RETAINED-OUTSIDE-GIT.md` rows equal the ten retained full-manifest rows (10/10).
- `HEAD:FailSafe` tree `61bd35c56f8cd970e30d284c8ed1a446b24b7cdc` equals `ad94b9dd:FailSafe`. `ad94b9dd` is an ancestor of HEAD; HEAD's parents are `a9c9884e` and `ad94b9dd`.
- Merge resolution (LD7): `git merge-tree a9c9884e ad94b9dd` conflicts in exactly the five declared files. Versus main the head modifies only those five (`.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`); every other difference is an added lane or kit file. `META_LEDGER.md` lines 1-38506 are byte-equal to main; `SHADOW_GENOME.md` and `GOVERNANCE_INDEX.md` add lines only; `.qor/session/current` holds this session; the staged audit report equals `AUDIT-PR680-PLAN-iter4.md` (LF). `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` equal main (`git diff --quiet ad94b9dd HEAD` rc 0); no tag points at HEAD.

## 2. Digest-quote audit and errata (LD3, LD10)

- Judge classifier (full prefix-and-suffix comparison; universe = every kit blob digest plus all manifest rows; external = tag `v6.0.13` blobs of the handoff source and both logos plus the published release record on main): 37 quotes, **27 internal / 7 external / 3 wrong**.
- The three wrong quotes are exactly E1 `PROVENANCE.md` line 53 `a3079284...14e3b`, E2 `alt-signedout/PROVENANCE.md` line 36 `a3079284...14e3b`, E3 `alt-signedout/PROVENANCE.md` line 29 `74d5e8c6...f80e53cb0`. The two prefix-only quotes are at `PROVENANCE.md` line 46.
- `KNOWN-ERRATA.md` records E1-E4 and the research-brief F3 correction, every item "pending owner acceptance". `OWNER-ACCEPTANCE.md` item 4 presents them; nothing is accepted on the owner's behalf.

## 3. AV, privacy and retained-asset spot checks (LD4-LD6)

Re-measured by the Judge with installed `ffmpeg`/`ffprobe` 9.0.1 and its own scripts; no downloaded binary executed.

| Check | Judge result | Evidence value | Match |
|---|---|---|---|
| Main MP4 streams | 1920x1080, 1929 frames, AAC 48 kHz 2 ch, 64.300 s, sha256 prefix 44bbd970 | same | yes |
| Alt MP4 streams | 1920x1080, 1855 frames, AAC 48 kHz 2 ch, 61.833 s, prefix e3eb7778 | same | yes |
| `console.mkv` | 1920x1188, 67 frames, pts 16.874 / 42.468, no audio, no duration | same | yes |
| Redacted clip | 1880x870, 600 frames, 20.000 s, no audio | same | yes |
| Decode integrity (`-v error -xerror`) | rc 0, 0 bytes stderr, all four | same | yes |
| Loudness main | -16.1 LUFS, true peak -1.1, LRA 10.9, DC 0.000072 / 0.000245 | same | yes |
| Loudness alt | -16.0 LUFS, true peak -1.1, LRA 11.0, DC 0.000077 / 0.000252 | same | yes |
| Caption deltas main | 12 cues; start 0/57/88/81/55/65 ms; every end +300 ms | same | yes |
| Caption deltas alt | 10 cues; start 0/57/88/81/66/69 ms; every end +300 ms | same | yes |
| Retained music bed | 33408044 bytes, sha256 `a3079284...d5282` by Git for Windows `sha256sum` and by `certutil` | same | yes |
| Identifier scan | positive controls (ASCII, UTF-16LE) detected; over the 151 added files, the two rechain records and the lane-added lines of the five modified files: only the pre-declared kit hits (`PROVENANCE.md` line 27, E4; `music-generation-log-redacted.json` lines 54, 80, 106, placeholder user segment, not the user name); 0 in lane governance text | six pre-declared | yes (the Judge's stricter path rule does not count the two bare pattern-description lines in `plan-iter1.md`/`plan-iter2.md`) |

Not re-run by the Judge: take-envelope correlation, transcription alignment, thumbnail SSIM, frame-by-frame privacy viewing and covered-box uniformity. These rest on `AV-QUALIFICATION.md` and `PRIVACY-REVIEW.md`; the sampled measurements above all reproduce exactly.

## 4. Ledger and governance checks

- Intent lock: `intent_lock verify --session 2026-12-03T0325-3a18dd` VERIFIED.
- Rechain recomputed: for #1055-#1061 each Chain Hash = SHA256(content + "|" + previous) and each Previous Hash equals the prior Chain Hash. Content hashes reproduce from the LF-normalised reports: #1056 `e03b89f5...`, #1057 `3276bfa0...`, #1058 brief `560464d4...`, #1059 `d81aa9f7...`, #1060 `150a524e...`, #1061 `7cf8ba7a...`. Diffing the pre-merge lane entries (from `a9c9884e`) with #1056-#1061 shows only the header numbers, Previous/Chain values and the #1058 "(Entry #1057 Chain Hash)" label changed; `branch-local/META_LEDGER.md.appended` equals the pre-merge lane block (plus one leading blank line).
- `verify-ledger --post-anchor --boundary 382`: post-anchor clean, #383-#1061 verified. `governance:ledger-fork`: rc 0, 1079 entries. `governance-health --profile skill-entry`: 8/8 OK.
- Strict Step 4.7 `doc_integrity` (tier minimal): PASS. `plan_text_consistency_lint --check`: rc 0.
- Gate ladder: `substantiate_gates --skill <installed SKILL.md>` 10 gates, order verified; skill_admission ADMITTED; gate_skill_matrix 32 skills, 156 handoffs, 0 broken; session_id_lint rc 0; procedural_fidelity rc 0 (0 findings); dod_check rc 0; merge_velocity rc 0 (healthy, merge_ok); skill_size_budget WARN only (SKILL.md 37.0 KB); data_api_acl SKIP (no SQL migrations); install_drift OK; continuity not declared by the plan. secret_scanner (staged) and publication_boundary_lint run on the staged seal set (section 7).
- Feature inventory: `feature_index_verify --snapshot 2026-11-29T1625-7fd869` rc 0, total 811 / verified 771 / unverified 0 / n/a 40 (no feature touched).
- Exact-head CI at `0650cbe2`: 13 of 13 required checks SUCCESS (CodeQL and Analyze actions, javascript-typescript, python; Compile and lint ubuntu, windows, macos; Dependency Review; Semgrep; Full Test Suite; standards x2; verify-vsix-guardrails); PR draft, MERGEABLE.

## 5. test:node

At HEAD `0650cbe2`: 1283 tests, 1267 pass, 5 fail, 11 skipped. Failing: bundleDeps (C2 T5) x3 ("holds no braces...", "holds chokidar 4...", "never changes committed browser voice assets..."), pythonResolution T13 (g), and LD20 (which wraps the planted-Python suite and fails because T13 (g) fails).

Pre-existing on main, confirmed by execution: in a temporary detached checkout of `ad94b9dd` (compiled with `tsc`, node_modules linked, removed afterwards), the three files `bundleDeps.test.cjs`, `pythonResolution.adversarial.test.cjs` and `pythonResolution.tempHygiene.test.cjs` give 20 tests, 13 pass, the same 5 fail; the head gives the identical 20/13/5. Unrelated to this change: `FailSafe/` is byte-identical to main, the bundle tests need a local `dist/extension/main.js` that this worktree has never built, and T13 (g) depends on the host's Python adapter state. The Full Test Suite job passes on the exact head in CI.

## 6. Implementer deviations, judged

| # | Deviation | Ruling |
|---|---|---|
| 1 | `audit.json` and `audit-iter4.json` `ledger_chain_hash` ends in a stray carriage return (the value is the branch-local #973 chain, pre-rechain). | Accepted, not blocking. Gate artifacts are append-only and provenance-bound; the ledger entry #1060 is clean; `check_prior_artifact` validates the chain; the value is mapped by `LEDGER-RECHAIN.md`. Not edited. |
| 2 | Neither `DESCRIPTION.md` (main, alt) carries AI-generated-audio disclosure wording (Judge read both: product description only). | Owner item (item 1). Adding wording changes kit bytes and the LD1 values, so it needs a new plan and audit. |
| 3 | The corrected-erratum negative control of the digest audit fails by count (27/8/2) rather than with the planned "now matches" message. | Accepted. The control fails closed as required; the Judge's independent classifier confirms 27/7/3. |
| 4 | `LEDGER-RECHAIN.md` and `branch-local/*.appended`, listed NEW in plan Phase 3 and cited by the merge commit, were left untracked (ignored path) at `0650cbe2`. | Corrected at seal: force-added unchanged in the seal commit (0 identifier and 0 boundary findings). |
| 5 | Lane records written before the merge cite branch-local numbers (#969-#974); the lane's GOVERNANCE_INDEX line cites #971. | Accepted under LD7; `LEDGER-RECHAIN.md` maps each. |
| 6 | `alt-signedout/PROVENANCE.md` line 38 cites the main cut's `source/edit/qa-transcription.json`. | Owner item (presented with item 4 as an observation, not an LD10 erratum); any edit needs a re-plan. |
| 7 | Every caption ends exactly at the 300 ms tolerance, and the main transcription needs the documented `open@96` allowance (PROVENANCE line 55). | Accepted (tolerance is inclusive per LD4; the allowance is documented); listed for the owner's watch-and-listen pass (item 3). |

## 7. Disclosures

- **N1 publication_boundary_lint**: rc 1, scope structural. Main `ad94b9dd` 698 findings; head 793. The five modified files keep their main counts (META_LEDGER 26, SHADOW_GENOME 4, the rest 0). The 95 added findings are all in files added before this seal: 65 in kit files as committed at `0b46e41c` (organisation working paths under the development root and the local AI-tools root, the three redacted-placeholder paths, and six links to the organisation's repositories and the font upstream), and 30 in lane governance text (organisation root directory names such as the development root, the bare pattern description in two preserved plan copies, and five issue references of the form `<repo>#680` in gate JSON). None names the user. The kit paths are the working paths LD5 enumerates and the owner mandate forbids editing kit text; the governance records are ledger-hashed. Files added by this seal have 0 findings. Precedent: seals #994-#1004 recorded boundary deltas the same way. The orchestrator's expectation "added files 0, repo-wide equal to main" does not hold for this branch and is recorded here, not adjusted.
- **N2** Version bump, CHANGELOG stamp (Step 7.6) and seal tag: SKIP, governance class (plan "Version disposition"). Step 7.4 `ssdf_tagger` not run: argparse rejects `governance`; no SSDF line is emitted.
- **N3** `seal_entry_check` (Step 7.7) exits 1 with "no parseable latest entry" (the plan filename carries no phase number and this ledger's `**Phase**` line is non-numeric); it fails identically on main's ledger at `ad94b9dd`. Recorded SKIP with a `gate_skipped_prerequisite_absent` event; equivalent proof is the chain recomputation of #1062 and `verify-ledger` after the append. `seal_artifacts` (Step 7.7.5): `--write` needs a numeric phase the plan does not have and `--check` is release-class only; SKIP with an event. `data_api_acl_lint`: SKIP (no SQL migrations), event emitted. `dist_compile` (Step 8.5) not run: no skill file changed. Spec fold (Step 7.9): no deltas declared.
- **N4** The session is not rotated by the Judge (the lane's merge admission remains in this session).
- **N5** Owner items 1-5 remain open; see `MERGE-ADMISSION.md`.

## 8. Section 4 Razor

Not applicable: no source file added or changed (`FailSafe/` equals main).
