# PR #680 substantiation report, iteration 7 (bounded remediation after owner HOLD)

- Phase: SUBSTANTIATE, Judge, independent (authored none of the iteration 5-7 plans, audits #1064-#1066 or the implementation)
- Session: `2026-12-03T0325-3a18dd`; host Qor-logic 0.176.1, Claude Code, model family claude
- Plan: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 7, sha256 `f4c463e3b663f4295a7ef9c6500a1ed35e7cc7f3cc0d0f3bb36dbaf52cbc157f` (recomputed, equal; gate `plan.json` carries the same value)
- Change class: governance (version-not-applicable); Risk Grade L2
- Sealed tree: records head `d2023a0b8795f4b6e642e557831010d354af608a` (Phase 1 `cc80ca5b`, Phase 2 `90b633b9`, records `d2023a0b`); previous seal head `8494bb1c`; `origin/main` re-fetched at seal time is still `ad94b9dd`, already merged, so no reconciliation merge was needed
- Ledger: audit PASS #1066, implement #1067 (chain `94dac0f7...e1df`), this seal #1068
- Verdict: **PASS** (Reality = Promise, with disclosures). PR #680 stays draft and on HOLD.

## 1. Kit bytes (LD1-LD4, LD6), measured with the Judge's own code

The Judge recovered the seven LD3 prefixes from the original blobs by their pinned slash-form sha256 and length (7/7 unique), implemented R1-R7 in the three renderings, and implemented every LD2 edit from the plan text (described old strings matched by shape, not by copying the implementer's builder).

- Re-derivation from `8494bb1c` blobs: 18/18 rule files and 8/8 edited files (rows 1-4, 23-26) equal the head blobs byte for byte, at the Phase 1 commit and at `d2023a0b`.
- LD1 pins: 28/28 digests equal. The set of changed paths under `docs/marketing` between `8494bb1c` and the head is exactly the 28 LD1 paths.
- Manifests: `SHA256SUMS-full-deliverable.txt` `7b15e8a5693880861a67bf8a4d7e10f94bc21588ef0ea672c4c4c1494299286c` (11637 B), changed rows exactly 1, 4, 5, 8, 9, 10, 16, 27, 33, 39, 41, 48, 49, 50, 51, 88, 89, 91, 93, 99, 100, 103, 104 (23); `SHA256SUMS.txt` `ee2ff75feed78cf6eccc92edb9eea90ad05a3071ddc2aa05c82de8726a3a9755` (10462 B), changed rows exactly 2, 5, 6, 7, 8, 9, 12, 13, 14, 16, 26, 32, 34, 35, 42, 43, 44, 45, 82, 83, 85, 87, 93, 94, 97, 98 (26). Both equal LD4.
- Entries: 102/102 committed-manifest entries match blob and working-tree bytes; path set equals the 103 tracked kit files minus itself; 98/98 committed paths of the full manifest match; 10/10 retained rows equal `RETAINED-OUTSIDE-GIT.md`; the 10 retained digests are unchanged from `8494bb1c`.
- Untouched: 76/76 kit files byte-identical to `8494bb1c`, including the main film `44bbd9701ce7db21cc36cbfb85863b5a11ebbd49a334559a6081d00a99b41231` (4269897 B), the alternate film `e3eb7778e91071a55872d125fef91e53e7bfde21fdab848f1734f411d811e5a4` (4243593 B) and both SRT files (`7aa47eaa...a5a6`, `fdcb3cf4...bbbb`).
- JSON semantic equivalence: 11/11 derived JSON files differ from the originals only at string leaves equal to the rule mapping of the original; no `text`, `start`, `seconds` or `take` value changed. Caption timing re-run against the derived cue sheets: 12 and 10 cues, start deltas and +300 ms end deltas identical to `AV-QUALIFICATION.md`.
- Digest quotes (Judge classifier, full prefix and suffix comparison, no errata list): 37 quotes, 29 internal / 8 external / 0 wrong; the two prefix-only quotes remain at `PROVENANCE.md` line 46.
- Residual absolute paths across all kit text: exactly `source/rig/launch-6013.ps1` line 5, `source/rig/prep-6013.ps1` line 4 and `source/rig/open-console.cmd` line 6 (the Judge's broader pattern also flags two `vscode-webview:` regular expressions in `source/rig/lib.cjs` lines 81-82, which are not paths and are unchanged bytes).
- Searches over all tracked text under `docs/marketing/`: reproducibility wording only the four negations; the sibling-project, earlier-film, demo-folder and sibling-workspace names, the owner identifiers and the initials: 0.
- `FailSafe/` tree `61bd35c5` equals main; both CHANGELOG files equal main; no tag.

## 2. Note N truth check and sentence-level truth pass

- Note N: the 18 files it names equal LD1 rows 5-22; each holds at least one placeholder and all seven occur; re-derivation shows the placeholders are their only change; the three rig lines it names are the only residual paths; `KIT-REMEDIATION-ITER7.md` exists at the Phase 1 commit and lists all 28 files and every LD2 edit (D1-D2, P1-P7, A1-A11, L, W, N, F1-F2, T1-T11, K1, M1-M2). True.
- The Judge's own pass over every inserted or rewritten published sentence (D1/D2, P1-P7, A1-A11, L, W, N, F1/F2, T1-T11, K1, M1/M2) against the head bytes: all true. Checks that rest on measurement: the narration is a designed synthetic voice (both PROVENANCE files: "designed voice, not a real person", "voice-design voice, not a real person"); the music is an ACE-Step 1.5 generation (music log lines 26-29, 48); no tool file in the kit carries a licence record or a watermark record (only PROVENANCE prose), which is what the L and W qualifiers now say; `<user-home>` occurs 3 times in the derived music log (A11); F1 matches the docstring context ("owner-picked 2026-10-30 for an earlier film"); `RIGHTS-BASIS.md` exists at the cited path; T1/T2-T11/K1 match `RETAINED-ASSETS.md` (one verified, nine absent); M1/M2 are scoped to v6.0.13.
- `KIT-REMEDIATION-ITER7.md` describes, rather than quotes, the old strings that held a path shape, the initials, or the F2 sibling-project line (audit #1066 binding interpretation): satisfied.

## 3. Boundary identity rule (LD7), Judge implementation

- Installed lint, unchanged, from the repository root: `733 finding(s) [scope: structural]`; main `ad94b9dd` 698.
- Files present on main: per-file (file, message) multisets at the head equal main's (PASS).
- Added files: exactly 35 findings, equal as a (file, line, detector) multiset to the 35 kept rows of LD7 (rows 18-20 at `plan-iter4.md` 73, 73, 115); each message equals the message at the same file and line in `8494bb1c` (for `plan-iter4.md`, the iteration-4 plan path). No other added file, including every new iteration 5-7 record, has a finding.
- Control: the same rule at `39ea5a7c` (before Phase 1) fails (792; 94 added-file findings; 13 extra files).
- Re-run on the staged seal tree after the GOVERNANCE_INDEX and SYSTEM_STATE refresh: see section 7.

## 4. Identifier and outside-name scans across unpushed history

Judge scanner (scratchpad pattern list; ASCII/UTF-8 and UTF-16LE; positive controls for an identifier, a UTF-16LE identifier, an outside-film phrase and a user-profile path detected first) over every commit in `8494bb1c..d2023a0b` (10 commits): each added file whole, each modified file's added lines, and each commit message.

- Owner identifiers, initials, user-profile segments: 0.
- Outside names: 3 hits, all the phrase naming the earlier film by the narration tool's name, which is the F1 old text: plan iteration 6 working copy (commit `e9cf015f`, line 114), preserved `plan-iter6.md` line 179, and `KIT-REMEDIATION-ITER7.md` line 185. The audited plan iteration 7 quotes the same F1 old text, the phrase uses the kept tool identity (Sonic Rift), and the audit #1066 binding covers path shapes, the initials and the F2 sibling-project line only. Observation O1, not a breach. The F2 sibling-project line, the demo-folder script and the sibling workspaces: 0.

## 5. Records checks on the records commit `d2023a0b`

- Chains #1063-#1067 recomputed (SHA256(content + "|" + previous)) and linked; content hashes reproduce from the LF-normalised reports: brief `2cbfff89...`, `AUDIT-PLAN-iter5.md` `ebc54e09...`, `AUDIT-PLAN-iter6.md` `d980014e...`, `AUDIT-PLAN-iter7.md` `11a951ee...`, `IMPLEMENT-PR680-ITER7.md` `f3374dbd...`. Entries #1063-#1067 are ASCII-only.
- `verify-ledger --post-anchor --boundary 382`: post-anchor clean. `governance:ledger-fork`: rc 0, 1085 entries. `governance-health --profile skill-entry`: 8/8 OK. Strict Step 4.7 `doc_integrity` (tier minimal): PASS. `plan_text_consistency_lint --check`: rc 0. Intent lock: VERIFIED. `check_prior_artifact`: implement gate found and valid (plan hash `f4c463e3...`, audit #1066).
- Secret scanner over all 70 files changed in `8494bb1c..d2023a0b`: 0 findings.

## 6. test:node

At the records head `d2023a0b`: 1283 tests, 1269 pass, 3 fail, 11 skipped. The three failures are the `bundleDeps.test.cjs` cases (C2 T5: chokidar 4 layout, no braces/picomatch/anymatch/micromatch, committed browser voice assets). The Judge reproduced exactly these three failing on main `ad94b9dd` by execution in a temporary compiled checkout at seal #1062 (`SEAL-PR680.md` section 5), and `FailSafe/` is still byte-identical to main, so they are pre-existing and unrelated. pythonResolution T13 (g) and LD20, which failed on this host at #1062 and on main, pass in this run (host-dependent).

## 7. Seal-time checks

On the staged seal tree (this report, `MERGE-ADMISSION-ITER7.md`, the GOVERNANCE_INDEX and SYSTEM_STATE refresh and the Shadow Genome events, before the ledger append): the LD7 identity rule still holds (733; files on main equal by (file, message), including `docs/SYSTEM_STATE.md` and `docs/GOVERNANCE_INDEX.md`; added files exactly the 35 kept rows; the two new seal files 0). `governance-index --advance-last-reviewed --enforce`: rc 0. The ledger append, the substantiate gate and the post-append checks (identity rule, installed lint, verify-ledger, ledger-fork, governance-health, staged secret scan, gate-chain completeness) are recorded in ledger entry #1068 and the seal commit.

## 8. Implementer deviations, judged

| # | Deviation | Ruling |
|---|---|---|
| 1 | The plan recon said none of the 28 files contains CR; 10 derived JSON files and `build_6013.py` do (kit `.gitattributes` is `* -text`), and the 11 JSON files lack a final LF. The application script checked the measured profile instead. | Accepted. The Judge confirmed the original blobs carry the CR (for example 54 CR in `source/mix/cues.json`, 326 in `build_6013.py`), the derivation preserves them, and every output equals its pin. The recon sentence is wrong; it is hash-bound and not edited. |
| 2 | `docs/marketing/README.md` working copy is CRLF under `core.autocrlf`; the blob is LF. | Accepted. The blob digest equals the pin; the file is in no manifest. |
| 3 | The plan-named digest tool exits 1 on the corrected tree because it requires the three errata quotes E1-E3 remove; a copy with that table emptied gives 29/8/0. | Accepted. The tool encodes the iteration-4 expectation, and emptying its expected-wrong table is the only change needed for a tree with no errata. The Judge's independent classifier, which has no errata list, gives the same 29/8/0. |
| 4 | The session intent lock for iteration 7 was captured after the Phase 2 commit (`90b633b9`, 20:37Z) instead of before Phase 1 (`cc80ca5b`, 20:23Z), a skill-order breach. | Disclosed-acceptable; no remedy required. The lock binds plan `f4c463e3...` and audit `11a951ee...`, which are exactly the bytes audited at `39ea5a7c`, and neither file changed between `39ea5a7c` and the head (`git diff` empty). The lock's purpose, to catch plan or audit drift between audit and build, is met in substance, and the Judge's byte-for-byte re-derivation from the plan text proves the build followed the audited plan. Re-implementation would reproduce identical bytes. Recorded as process event (degradation) in the Shadow Genome log. |
| 5 | The repository's own demo work-folder name was dropped from the implementer's outside-name list; the voice-encoder library lines are allowed by file and line. | Accepted. The Judge's list is independent and finds 0 outside names in the published text (section 1). |
| 6 | The edit text and placeholder rules were taken from the plan author's builder (sha256 pinned in the plan). | Accepted. The Judge implemented the edits from the plan text and the rules from their pinned hashes without that builder, and reproduced all 26 texts. |

## 9. Disclosures

- **N1** Step 7.4 `ssdf_tagger` not run (rejects `governance`); version bump, CHANGELOG stamp (Step 7.6) and tag: SKIP, governance class.
- **N2** `seal_entry_check` (Step 7.7) and `seal_artifacts` (Step 7.7.5): SKIP with `gate_skipped_prerequisite_absent` events, for the reasons recorded at #1062 (no numeric phase; check fails identically on main's ledger). `data_api_acl_lint`: SKIP (no SQL migrations). `dist_compile`: not run (no skill file changed). Spec fold: no deltas.
- **N3** Push order (LD12): the plan names two pushes (qualified head after Phase 2, then the seal commit). On the coordinator's instruction there is one fast-forward push of the seal commit, which carries the qualified head; exact-head CI on that pushed head (Deliverable "qualified head" D4) is therefore pending at seal and must be read before any merge decision.
- **N4** Merge admission is recorded in the new `MERGE-ADMISSION-ITER7.md` (plan Phase 3 Affected Files). `MERGE-ADMISSION.md` is iteration-4 evidence and is preserved unchanged (LD8).
- **N5** PR #680 remains draft and on HOLD; owner items 1-7 are open. No publication, ready-mark, merge, comment or label by the Judge. The session is not rotated.

## 10. Section 4 Razor

Not applicable: no source file added or changed (`FailSafe/` equals main). The kit's scripts change only in path placeholders and a docstring.
