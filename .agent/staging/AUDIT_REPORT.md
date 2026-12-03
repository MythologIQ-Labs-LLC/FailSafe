# AUDIT REPORT

**Tribunal Date**: 2026-12-03 (UTC)
**Target**: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 6 (sha256 `7446fc8911ef6b5e9c946c1931f650fab5c9afb2889fdfad0a66a7c8d14fa0c6`, LF)
**Audited commit**: `e9cf015f` (branch `feat/673-v6013-marketing-kit`, draft PR #680; parent `a1a95479`, audit #1064)
**Session**: `2026-12-03T0325-3a18dd`. Plan gate `plan-iter6.json`, with `plan.json` byte-identical to it. Iteration 5 is preserved byte-identical as `plan-iter5.md` (`2f9eacd5...0891`).
**Risk Grade**: L2
**Auditor**: The Qor-logic Judge, fresh-context independent subagent (not the plan author; author of audit #1064)
**Mode**: solo (Qor-logic 0.176.1)
**Ledger**: Entry #1065, chained from #1064 (`1e85d559...dd86`)

---

## VERDICT: VETO

---

### Executive Summary

Iteration 6 closes V1-V4 of audit #1064, and every value it pins reproduces from the base blobs with my own code:
- all 26 changed texts;
- both manifests;
- the identity rule, which is non-vacuous both ways;
- the count of 733;
- claim and name searches that are clean.

One published provenance sentence is still false at the planned head. The path note **N**, which the plan inserts into both PROVENANCE files and which this iteration extends, says "Nothing else in those files changed". The plan itself changes other text in those directories, including the very `alt-signedout/PROVENANCE.md` that carries the note and the docstring of `source/tools/failsafe_narration.py`. This is the error class that put the PR on HOLD: a provenance statement contradicted by the bytes. The fix is a single sentence.

Note on my own record: the same sentence was in iteration 5, and audit #1064 should have flagged it. I flag it now. The iteration-6 extension of N and the new edits F1/F2 under `source/` make it unambiguous.

### What I verified independently

1. **Text edits (LD2)**: my own implementation of D1/D2, P1-P7, A1-A11, L, W, N, F1/F2, T1-T11, K1 and M1/M2 reproduces all 8 LD2 files from `8494bb1c`. The rows below give the new digest prefix and size of each:

   | Row | File | New digest prefix | Size |
   |---|---|---|---|
   | 1 | `DESCRIPTION.md` | `aa77add3` | 930 |
   | 2 | `alt-signedout/DESCRIPTION.md` | `668e8f2a` | 798 |
   | 3 | `PROVENANCE.md` | `c5deda95` | 11779 |
   | 4 | `alt-signedout/PROVENANCE.md` | `799c5584` | 10652 |
   | 23 | `source/tools/failsafe_narration.py` | `cd447fbd` | 4236 |
   | 24 | `RETAINED-OUTSIDE-GIT.md` | `10a19414` | 2468 |
   | 25 | kit `README.md` | `8fa97131` | 2342 |
   | 26 | `docs/marketing/README.md` | `bc89bc46` | 1767 |

   - Every `old` substring occurs exactly once on its line.
   - The 18 LD3 rule files are unchanged from iteration 5 and reproduce as in #1064.
   - The old digests of rows 23-25 equal the sealed committed-manifest rows. The old digest of `docs/marketing/README.md` is `b7b05d2a...7e9e`, as stated.
2. **Manifests (LD4)**:
   - Full manifest: 23 rows changed, `3e5acd3b279c282e2a7c39fd825e7bf8f23371a4ee20b909fc75b6e8ccdad632`, 11637 bytes.
   - Committed manifest: 26 rows changed, `b5df114b02ea6b699b3074d99bd6628cc38774e20e141e7cc4cb9c2743cf6ece`, 10462 bytes.
   - The changed-row numbers equal LD4 exactly. The films are not in scope and stay at `44bbd970...1231` and `e3eb7778...11e5a4`.
3. **Identity rule (V3), my own implementation of the LD7 rule** (files on main compared as a (file, message) multiset; added files listed by file, line and message):
   - At `e9cf015f`: 792 findings. The on-main rule passes (no difference either way), and the added files carry 94 findings.
   - At a simulated Phase 1 head (`e9cf015f` with my 26 derived texts overlaid): **733** findings. The on-main rule passes, and the added files carry exactly 35 findings, which equal the 35 kept rows by file and line, with rows 18-20 at `ev/plan-iter4.md` 73, 73 and 115.
   - Non-vacuity controls on the simulated head, all behaving as the rule requires:
     - appending a new absolute path to `docs/SYSTEM_STATE.md` gives 734 and FAILS, naming that message;
     - appending a second copy of a message that already exists in that file gives 734 and FAILS, because the multiset counts multiplicity;
     - inserting a blank line above the findings (a pure line shift) still PASSES.
4. **Claim search** (any extension, every text file under `docs/marketing/` in the reconstructed planned tree, `rebuil|reproduc|regenerat`, case-insensitive): exactly 4 lines, all negations.
   - `RETAINED-OUTSIDE-GIT.md` lines 3 and 7.
   - `docs/marketing/README.md` lines 3 and 19.
   - No reproducibility claim remains (V1 closed).
5. **Outside-name search** over the same tree:
   - The sibling project, the earlier-film credit, the demo-folder script name, the sibling workspaces, the tool-install folders and the initials all have 0 occurrences (V2 closed).
   - The only hits are the third-party voice-encoder library and its model cache in `score_takes.py` and `sonic_rift_harness.py`. They are kept with a stated reason, which I accept: a published dependency name, not an outside workspace.
   - Absolute paths: exactly the three declared residuals.
6. **New claims in the rewordings, checked against evidence**:
   - "Only the music bed has been verified against a retained copy" and "verified by size and SHA-256 against a retained copy": `RETAINED-ASSETS.md` row 2 is a two-tool match with a negative control. Supported.
   - "cannot be rebuilt" for the take1 VS Code capture: brief F5. Supported.
   - "listed, not verified": the 9 absent rows of `RETAINED-ASSETS.md`. Supported.
   - The L and W qualifiers ("as stated in this record; no licence record from the tool, not independently verified" and "reported as on (not independently verified)"): brief F3. Supported (V4 closed).
   - A8 (O1): the alternate decision list's Chrome clip runs 17.056-53.156 s, which matches that file's line 25. Supported.
   - A11 accurately states the `<user-home>` placeholder.
   - K5 rationale: it now states the line-76 path grant correctly and keeps the line by analogy to lines 73-74. Corrected.
7. **Records**:
   - `plan_sha256` equals the file, the gate has no `pr_target`, and `supersedes_plan_sha256` equals `plan-iter5.md`. The research brief is unchanged and the ledger tip is #1064.
   - `plan_text_consistency_lint` exits 0. `verify-ledger --post-anchor --boundary 382`: post-anchor clean.
   - The plan adds 0 boundary findings (792 at `e9cf015f`).

### Findings (VETO ground)

**V5 - The published path note N makes a false provenance claim (specification-drift).**
LD2 N, inserted at `PROVENANCE.md` after line 70 and at `alt-signedout/PROVENANCE.md` after line 48, reads: "absolute workstation paths in the `source/` and `alt-signedout/` files are written as placeholders (...). Nothing else in those files changed." In its plain reading, "those files" are the `source/` and `alt-signedout/` files. At the planned head that is false:
- `source/tools/failsafe_narration.py` lines 6 and 12 change for non-path reasons (F1/F2, removing a film credit);
- `alt-signedout/PROVENANCE.md` itself, which carries the note, changes at lines 14, 23, 26, 29, 35, 36, 38, 46 and 48;
- `alt-signedout/DESCRIPTION.md` gains the disclosure.

A reader would conclude that the published source files are the originals apart from paths. For `failsafe_narration.py` the docstring credits were rewritten, and the note hides that edit. DoD Deliverable 1, D1 depends on the kit's provenance text being accurate. The owner's HOLD arose from exactly this class of statement (errata E1-E5).

### Non-veto inconsistency (fix in the same amendment)

- Plan line 410 (Phase 1 unit test) expects "only the five negations". LD6 (line 240) enumerates four, and I measured four. LD6 governs, but the test text must say four.
- Line 125 says rows "5-16 and 1-4 were reproduced by audit #1064". Audit #1064 reproduced rows 5-22. This is cosmetic.

### Required Actions (to reach PASS)

1. Reword N, in both PROVENANCE files, so that it is true of the planned bytes. For example: "In the derived data, build and rig files under `source/` and `alt-signedout/`, only absolute workstation paths changed, to these placeholders: (...). Other text edits in this revision (the disclosure, errata, rights qualifiers, path-free wording, and a docstring credit in `source/tools/failsafe_narration.py`) are listed in the remediation record." Any accurate wording is acceptable. It must not say that nothing else changed in files that did change.
2. Re-pin LD1 rows 3-4 and both manifest digests (rows 27-28) and the dependent LD4 values.
3. Change "five" to "four" at plan line 410. Optionally correct the row range at line 125.
4. Re-submit. Everything else reproduced in this report may be carried forward unchanged.

### Disposition

VETO, iteration 6 returned to the Governor for a one-sentence amendment (iteration 7). V1-V4 of audit #1064 are closed. No kit or plan file was edited by this audit.
