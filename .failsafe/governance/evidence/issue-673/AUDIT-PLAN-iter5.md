# AUDIT REPORT

**Tribunal Date**: 2026-12-03 (UTC)
**Target**: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 5 (sha256 `2f9eacd577b82237a540344d697dca8ab6a2827a8987cbee8ef916bf90e40891`, LF)
**Audited commit**: `fe69aea3` (branch `feat/673-v6013-marketing-kit`, draft PR #680; research commit `f8d8b720`, sealed pushed head `8494bb1c`)
**Session**: `2026-12-03T0325-3a18dd` (plan gate `plan-iter5.json`, `plan.json` byte-identical to it; research gate `research.json` byte-identical to `research-iter3.json`)
**Risk Grade**: L2
**Auditor**: The Qor-logic Judge, fresh-context independent subagent (not the plan author)
**Mode**: solo (Qor-logic 0.176.1)
**Ledger**: Entry #1064, chained from #1063 (`f9bea900...9c00`)

---

## VERDICT: VETO

---

### Executive Summary

The mechanical core of iteration 5 is correct and reproducible. I rebuilt all 22 changed kit texts and both manifests from the `8494bb1c` blobs with my own code and got every LD1 digest and size, both manifest digests and the exact changed-row sets. All 95 boundary findings match the LD7 table row for row, and the expected count of 733 is right. The veto is about what the remediated head would still say in public. The plan knowingly leaves three kinds of published claim in place: (V1) reproducibility claims that owner directive 3 forbids, (V2) a sibling-project name that its own Definition of Done says is gone, and (V4) licence and watermark claims that its own rights basis marks as unsupported. It also specifies (V3) a boundary identity test that cannot pass against the plan's own baseline. Each of these is cheap to fix. None of them should be deferred while the plan already edits the same files.

### What I verified independently (all reproduced, not taken from the plan)

1. **Boundary counts** (installed `publication_boundary_lint.py` sha256 `0666b6ec...00dc1` unchanged; its own `scan_text` over each commit's tracked blobs; no terms file present, so scope is structural):
   - `ad94b9dd` 698, `8494bb1c` 793, `f8d8b720` 793 (the brief adds 0), `fe69aea3` 792. The installed CLI from the worktree root prints `792 finding(s) [scope: structural]`.
   - `8494bb1c` minus main is 97 added and 2 removed. The 2 removed and 2 of the added are main's own `docs/SYSTEM_STATE.md` findings shifted by +6 lines (a modified file). The net 95 match the LD7 table exactly by (file, line), 95/95, with class totals K1 51, K2 3, K3 5, K4 5, K5 1, G1 5, G2 21, G3 3, G4 1. The detectors also match: the 5 K4 rows and the K5 row are URL findings, the 5 G1 rows are issue-shape findings, and the rest are path findings.
   - From `8494bb1c` to `fe69aea3`, the 3 iteration-4 plan findings move to `ev/plan-iter4.md` lines 73, 73 and 115, and row 25 (`plan.json` `pr_target`) leaves. The iteration-5 plan and the research brief add 0. Phase 1 removes 59, so the expected count is 792 - 59 = **733**. The plan's correction of the brief's 734 is right. The brief and its gate are hash-bound and the plan states the correction openly, so the discrepancy is acceptable.
2. **Kit derivatives**: I recovered the R1-R7 prefixes from the base blobs, and all seven match the plan's role, segment count, length and slash-form sha256. Applying them in the stated order and renderings reproduces all 18 LD3 files (digest, size and changed-line set equal LD1). All 11 JSON files are semantically equal except at rule-mapped string leaves. The residual absolute paths are exactly the three declared ones.
3. **LD2 text edits**: an independent implementation reproduces `aa77add3...`, `668e8f2a...`, `a30f1903...` and `7a5f01f8...` with sizes 930, 798, 11490 and 10317. After the edits, the descriptions and both PROVENANCE files contain no path shape and no initials.
4. **Manifests**: recomputed `SHA256SUMS-full-deliverable.txt` = `200bb49087719528d034f18dede804124df60087a9fa9b24a675069096eb796e` (22 rows changed, 11637 bytes) and `SHA256SUMS.txt` = `98e9ed3b997d16de525d6a46776798dbecdd901f3cc0d9270de090f7064f1162` (23 rows changed, 10462 bytes). The row numbers equal LD4. Every LD1 old digest equals the sealed committed-manifest row. Both films stay at `44bbd970...1231` and `e3eb7778...11e5a4`.
5. **Errata**:
   - E1/E2: the retained row is `a3079284...d5282`.
   - E3: the logo blob at tag `v6.0.13` ends `e80f53cb0`.
   - E4: the edit removes the two-letter token.
   - E5: `alt-signedout/qa-transcription.json` is tracked, and its `heard` text has exactly 6 "Stateright"/"state right" spellings. The main file has 4 "StateWrite" and is the wrong citation. All five corrections are accurate.
6. **History exposure** (`git ls-remote origin`, read-only): feat branch = `refs/pull/680/head` = `8494bb1c`; `media/673-v6.0.13-marketing-kit` = `refs/pull/678/head` = `3ec3b1f6`, where the E4 initials are present; main = `ad94b9dd`. Main carries none of the distinctive kit path segments. Its one exception, the qualification-workspace path in `.agent/staging/installed-653/vscode-1.145.2.json`, is already there, as F2 states. No rewrite is planned (LD11). The assessment is accurate.
7. **Records**:
   - The research brief content hash `2cbfff89...1ce8` and the #1063 chain `f9bea900...9c00` recompute.
   - The research gate has `brief_path`, `ledger_entry` 1063 and research-phase provenance.
   - The plan gate's `plan_sha256` equals the file. It has no `pr_target` and carries `supersedes_plan_sha256` `9a1c743c...8b79`, which equals both `ev/plan-iter4.md` and the `8494bb1c` plan.
   - `plan_text_consistency_lint` exits 0. `verify-ledger --post-anchor --boundary 382`: post-anchor clean. `governance:ledger-fork` exits 0. `governance-health --profile skill-entry`: 8/8 OK.
8. **Disclosure wording (D1/D2)**: it is explicit for both elements ("the narration is an AI-generated synthetic voice, not a recording of a real person, and the background music is AI-generated"), identical in both descriptions and inside the single paragraph. It is acceptable as proposed wording pending owner item 1.

### Boundary classification judgment (owner: "no blanket exception")

Each kept class is individually evidenced, and the table classifies per finding, not as a block:

- **K4/G1, FP-SELF (10)**:
  - Justified. Installed lint line 20 fixes the self-repository to Qor-logic, so in this repository its own release URL and its `PR 680` issue shape are reported as foreign.
  - The K4 URL is burnt into both films' end card and quoted by the transcripts, so it cannot change without touching media, which directive 2 forbids.
  - The G1 rows are in provenance-bound gates.
- **K5, FP-ATTR (1)**: the classification is justified, because the OFL copyright line must travel with the font. The rationale overstates the doctrine, though: doctrine line 76 grants the exception *by path* (`qor/vendor/`), not as a category. The correct statement is that the line is analogous to the doctrine's legally-required-text rationale (lines 73-74) and is kept as licence text. This is part of required action 5.
- **G2 (21) / G3 (3), FP-ROOT / FP-PROFILE-ROOT**:
  - Justified. Every matched token ends at the root (development root, local AI-tools root, profile root with no user segment, or a literal ellipsis). I checked the context of each source line and none adds a workspace, repository or person.
  - The records are hash-bound: ledger content hashes, sha256-cited plan copies, a digest-listed privacy review and HMAC-bound gates.
  - Owner item 5 states the derivative alternative and its costs honestly.
  - Deriving them is not "necessary" in the directive's sense when the token identifies nothing. Keeping them and routing acceptance to the owner is a per-finding decision, not a blanket exception.
- **G4 (1)**: synthetic fixture identifier, doctrine line 18. Justified.

No scanner change, terms change, suppression marker or waiver is planned. This part passes.

### Findings (VETO grounds)

**V1 - Directive 3 not met at the remediated head: published reproducibility claims are left in place (specification-drift).**
Owner directive 3: "Do not claim complete source reproducibility." The plan's own LD10 says complete reproducibility cannot be claimed, and its LD3 turns the published build and rig scripts into placeholder copies that cannot run without substitution. Yet LD1 keeps these byte-identical:
- `docs/marketing/README.md` line 3: each release folder has "the editable sources needed to rebuild it". This is a complete-reproducibility claim, and LD3 makes it less true than before. Line 19 says the same about mix exports.
- `docs/marketing/failsafe-v6.0.13/RETAINED-OUTSIDE-GIT.md` line 3 ("mix exports that can be rebuilt from the committed Sonic Rift project...") and rows 10-12 and 14-16 ("rebuildable"). These are six of the nine assets that the new disposition calls "listed, not verified". At the remediated head the public list and the governance disposition would contradict each other.
- `docs/marketing/failsafe-v6.0.13/README.md` line 26 ("rebuildable exports"). The plan's O2 inventory does not even list this.

Calling O2 an "owner item" whose edit "needs a re-plan" defers a correction the directive already orders. The retained-asset list is the subject of directive 3 itself.

**V2 - Definition of Done D1 would be false: an outside-project name stays in the published kit (specification-drift).**
Deliverable 1, D1, requires that "the published kit text carries no workstation path, no outside-project name and no owner identifier". R3 removes a sibling organisation project's folder name from `source/tools/build_6013.py` because it exposes that project. But `source/tools/failsafe_narration.py` line 12, outside LD1, keeps that same sibling project's name in its docstring (it credits that project's film narration script). It is not in LD1, not among the residuals, not an owner item, and not covered by LD14's scan scope. The seal could not truthfully certify D1.

**V3 - The boundary identity test cannot pass against the plan's own baseline (test-failure).**
LD7 and Phase 2 require that "the multiset of (file, line, detector text) at the Phase 2 head equals the multiset at `origin/main` plus exactly the 35 LD7 rows". The branch modifies `docs/SYSTEM_STATE.md` (+6 lines above main's two findings), so those findings are at lines 3234 and 3680 at the head, against 3228 and 3674 on main. Phase 3 refreshes `SYSTEM_STATE.md` again. The plan's recon says only that the modified files "keep main's counts". As written, the test fails at the Phase 1 commit. That would force an unplanned deviation or a silent redefinition of the check.

**V4 - Rights claims that the plan's own evidence marks unsupported stay published unqualified, and the inventory is incomplete (specification-drift).**
LD9 and brief F3 establish that "Apache-2.0" for the voice model and "AI watermark on" appear in prose only, with no licence record, model identifier or watermark measurement. LD2's "Not edited" list names only the watermark claims. It omits the "Qwen3 voice cloning (Apache-2.0)" licence assertion at `PROVENANCE.md` line 52 and `alt-signedout/PROVENANCE.md` line 35. Directive 1 orders the distribution-rights basis documented. The plan already edits both PROVENANCE files, yet the remediated head would publish a licence assertion and a technical-control assertion that its own `RIGHTS-BASIS.md` records as unevidenced.

### Non-veto observations (carry into iteration 6)

- O1 (`alt-signedout/PROVENANCE.md` line 23 cites the main decision list) is outside the owner's E1-E5 list. Routing it to the owner is acceptable, but the file is already in scope, so folding it in is the cheaper path.
- `alt-signedout/PROVENANCE.md` line 48 says the user path "was redacted to `<user>`". After R7 the log shows `<user-home>`. Note N mitigates this, but the sentence becomes stale.
- The CI-commands text should record that the boundary identity check covers the modified files by (file, detector text).

### Required Actions (to reach PASS)

1. **V1**: put in scope (and therefore in LD1/LD4 where the file is in the kit manifests) reworded text that makes no rebuild or reproducibility claim:
   - `docs/marketing/README.md` lines 3 and 19;
   - `RETAINED-OUTSIDE-GIT.md` line 3 and the six "rebuildable" notes;
   - kit `README.md` line 26.
   For example, "mix exports, listed by digest, not verified as reproducible", consistent with LD10. Keep the 10 retained digests and the disposition subject to owner acceptance.
2. **V2**: either neutralise the sibling-project credit in `source/tools/failsafe_narration.py` line 12 (adding the file to LD1, LD4 and the re-derivation and LD14 scope), or narrow D1 explicitly and list the line as an owner item with its exposure noted. Re-run an any-extension search for other outside-project names across the whole kit and state the result.
3. **V3**: redefine the identity check. Files added by the branch compare by (file, line, text); files modified from main compare by the (file, detector text) multiset. Alternatively, state and pin the line mapping for `docs/SYSTEM_STATE.md` at each checked commit, including after the Phase 3 refresh.
4. **V4**: in both PROVENANCE files, qualify the "(Apache-2.0)" and "AI watermark on" statements as unverified tool or prose claims pending owner evidence, or remove them pending owner item 2. Add the licence assertion to the inventory explicitly.
5. Correct the K5 rationale wording (doctrine line 76 is a path grant; cite lines 73-74 as the rationale by analogy).
6. Recompute LD1 and LD4 digests for any added files, re-pin them, and re-submit for audit.

### Disposition

VETO, iteration 5 returned to the Governor for iteration 6. The reproduced values in "What I verified" remain valid for unchanged files and may be reused. No kit or plan file was edited by this audit.
