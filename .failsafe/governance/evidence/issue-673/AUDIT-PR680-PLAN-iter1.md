# AUDIT REPORT

**Tribunal Date**: 2026-12-03T03:34:20Z (UTC)
**Target**: `.failsafe/governance/plans/plan-680-marketing-kit-manifest-correction.md` iteration 1 (sha256 `830a119783e59b5b22edf225f43258cc995a6674c928040e81a231e3608ca828`, LF, 164 lines)
**Audited commit**: `220b6f7816125bc333d89b19eb5a4f09d0c132b2` (branch `feat/673-v6013-marketing-kit`, draft PR #680; parent = PR head `0b46e41c10fc5ea6c6912d7e6908d8b799ea65ee`)
**Session**: `2026-12-03T0325-3a18dd` (plan gate `plan-iter1.json`, found and valid)
**Risk Grade**: L2
**Auditor**: The Qor-logic Judge, fresh-context independent subagent (Option B; not the plan author)
**Mode**: solo (codex-plugin absent; `capability_shortfall` emitted)

---

## VERDICT: VETO

---

### Executive Summary

The arithmetic core of the plan is correct: an independent recomputation from exact blob bytes at `0b46e41c` confirms every LD1 digest, line number, byte size and both resulting manifest digests, and confirms that exactly five lines change. The retained-asset treatment is honest. The plan is nevertheless vetoed on seven grounds. Three are coverage gaps in the privacy and provenance qualification: the console capture is variable-frame-rate and a 1 fps review skips most of its frames; the identifier scan omits two branch files and an identifier class that already appears in committed text; and the provenance cross-check misses a wrong music-bed digest quoted in both PROVENANCE files. Three are specification drift: LD2 does not refuse before writing on every pre-state mismatch; `change_class: hotfix` triggers a version bump and tag at seal that contradicts LD9 and is undeclared; and the missing research gate was bypassed without the override event the plan skill requires. One is an infrastructure mismatch: the plan commit itself introduced a reconciliation conflict that LD7 says does not exist.

### Recomputation (auditor's own script, `python -I`, new scratch directory, exact `git cat-file blob` bytes at `0b46e41c`)

| Item | Result |
|---|---|
| Tracked kit files | 103 (102 listed in `SHA256SUMS.txt` plus itself); listed set equals tracked set minus `SHA256SUMS.txt`; no duplicates |
| `SHA256SUMS.txt` | 10462 bytes, 102 lines, LF only, one final LF; sha256 `5bea65646321df8d5f991d39f5044d39360dc78e6cafaf52584f6ac6dad89411`; 100 match, 2 mismatch (line 5 `PROVENANCE.md` actual `585575b7...cbd5b3`, line 12 `alt-signedout/PROVENANCE.md` actual `0c4e0ff2...e959d5`) |
| `SHA256SUMS-full-deliverable.txt` | 11637 bytes, 108 lines; sha256 `317651bfd28cca4f01f4e4c2b215034dacdee3648ac3a0a144ccae6f3e885ba0`; 98 committed rows: 96 match, 2 mismatch (lines 4 and 8, same two files); 10 retained rows |
| Virtual five-line correction | full manifest changes lines [4, 8] only, sha256 `ca62469cd2805a3c0351daed578a5263ad0f963d2fdd8b50936d20c28ddeb55c`, 11637 bytes; committed manifest changes lines [5, 8, 12] only, sha256 `5843fb3ba22c4ef34e9d8f753aa9a2406fa5da6733dc1ace45614793a0e7ae70`, 10462 bytes |
| Post-correction virtual verification | committed manifest 102/102 (line 8 against the corrected full manifest); full manifest committed rows 98/98 |
| `RETAINED-OUTSIDE-GIT.md` | its ten digests equal the ten retained full-manifest rows (no extra, none missing) |
| Retained copy on this machine | `MUSIC_bed_takeC.wav` local copy: 33408044 bytes, sha256 `a3079284...d5282`, equal to the manifest; the other nine not verified by the auditor |
| Owner comment 7365667842 | figures and line instructions equal the above exactly |

LD1 table, sizes, line numbers and the "only the 64-character digest field changes" claim are confirmed. No other line changes.

### Audit Results

#### Prompt Injection Pass
PASS. Canary scan of ARCHITECTURE_PLAN, META_LEDGER, CONCEPT and the plan: exit 0; four pre-existing `<script` code-span WARNs inside META_LEDGER history, none in the plan.

#### Version-Applicability Pass
**FAIL** (ground V5). `version_applicability.validate` cannot run in this repository (it reads `pyproject.toml`; the repository root has neither `pyproject.toml` nor `package.json`). Evaluated manually below.

#### Security Pass / OWASP Pass
PASS. No code, credentials, auth or deserialization surface. LD2 script is local, list-form, no shell, no network.

#### Ghost UI Pass
PASS (not applicable; no UI).

#### Section 4 Razor Pass
PASS. No product code. The LD2 edit script and verifiers are scratchpad tools well under 40-line functions as described.

| Check | Limit | Blueprint Proposes | Status |
|---|---|---|---|
| Max function lines | 40 | scratchpad scripts only | OK |
| Max file lines | 250 | none committed | OK |
| Max nesting depth | 3 | n/a | OK |
| Nested ternaries | 0 | 0 | OK |

#### Self-Application Sub-Pass
Applied the originating discipline ("every cited digest must equal the bytes it names") to the kit and plan. The plan's own digests are correct, but the discipline applied to the committed provenance text exposes ground V3, which the plan's recon and LD3 do not detect.

#### Test Functionality Pass
PASS for the described checks: the manifest verifier has a negative control (one flipped byte), the caption checker a shifted-cue control, the uniformity checker a planted-patch control, the identifier scanner a planted-token control. Each invokes the unit and asserts on output.

#### Dependency Audit
PASS. Installed ffmpeg/ffprobe 9.0.1 essentials (filters `ebur128`, `astats`, `ssim`, `scdet`, `signalstats` present), Python 3.11, Node. Nothing downloaded.

#### Macro-Level Architecture / Orphan Pass
PASS. Evidence files live under `.failsafe/governance/evidence/issue-673/` and are registered at seal (Phase 3). No orphan code.

#### Feature Test Coverage Pass
Exempt (docs and media only; `feature_inventory_touches: []`).

#### Infrastructure Alignment Pass
Verified: `03f9343d` precedent (plan plus gate script, no ledger); `a1922f6b` subject as quoted; `origin/main:.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md` exists; branch ledger tip `#968`, main tip `#1055`; `git merge-tree --write-tree 0b46e41c ad94b9dd` clean; `.gitattributes` `* -text`; `cues.json` fields `text`, `start`, `seconds` exist; `qa-transcription.json` (main and alt), `events.json`, both `edit-decision-list.json` files exist; PROVENANCE records -16.1 LUFS / -1.1 dBTP (main), -16.0 / -1.1 (alt), thumbnails at 35.0 s and 35.5 s; Statewright segment 37.47-55.87 s consistent with PROVENANCE section 7 (EDL `provider_segment` 37.494-56.394 with the 0.5 s cross-fade from 55.894). **FAIL** on ground V7.

#### Filter-Stage Ordering Pass
Not applicable (no pipeline code). LD2 ordering is addressed in V4.

### Violations Found

| ID | Category | Location | Description |
|---|---|---|---|
| V1 | coverage-gap | LD5, LD4 Streams | `source/captures/take1/console.mkv` is variable frame rate: 67 frames, pts 16.874 to 42.468 s, in bursts (about 20 frames in 22.04-23.30 s, 19 in 24.94-25.53 s, 20 in 37.79-38.72 s) with long holds. A "1 fps full resolution" review samples about 26 of the 67 distinct frames and skips most frames inside each burst, including the new-tab frames after the film's `source_out` 38.283 s that exist only in this committed file. LD4's "ffprobe values equal the recon values" has no recorded frame count, timing or VFR expectation for this file. |
| V2 | coverage-gap | LD5 Text and binary scan | Scope is "all 102 committed files", but the branch adds 104 files: `SHA256SUMS.txt` and `docs/marketing/README.md` are outside the scan. The identifier set (name parts, emails, logins, user and machine names, user-profile paths) omits the owner's initials, which `PROVENANCE.md` section 3 (line 27) already quotes as the content of the covered avatar; the scan as specified would report clean while that text ships, and the plan has no owner disposition for it. |
| V3 | coverage-gap | Recon, LD3 provenance cross-check | Both `PROVENANCE.md` (line 53) and `alt-signedout/PROVENANCE.md` (line 36) cite the music bed as SHA-256 `a3079284...14e3b`; the actual and manifest digest ends `d5282`, and `14e3b` is the tail of the `VO_N6_m3-take1.wav` digest. LD3 cross-checks only the section 8 table ("informational"), so this provenance error is neither detected nor routed to the owner. |
| V4 | specification-drift | LD2 | Pre-state assertions are "no CR" and "target line's old digest"; the whole-file pre-digests (`317651bf...`, `5bea6564...`) are not asserted, and the result-digest assertion is described after "writes the bytes back", contradicting "Any failed assertion stops with no write". The full manifest is written before the committed manifest is computed, so a failure on the second file leaves a partial edit. |
| V5 | specification-drift | header `change_class: hotfix`, LD9 | `hotfix` is a release class (`version_applicability.RELEASE_CLASSES`): `/qor-substantiate` Step 7.5 bumps the version and Step 9.5.5 creates an annotated tag. With `FailSafe/extension/package.json` at 6.0.13 that is v6.0.14; at the repository root there is no version manifest (`NoBackendError`). The plan declares no target version, lists no version file in Affected Files, and LD9 says no release is cut. The seal path is undefined and contradicts LD9. |
| V6 | specification-drift | plan gate `prior_research_artifact: {found: false}` | `/qor-plan` Step 0 requires `gate_chain.emit_gate_override(current_phase="plan", prior_phase_name="research", ...)` when the research artifact is absent, which records a severity-1 `gate_override` in the Process Shadow Genome. No override event exists for session `2026-12-03T0325-3a18dd`, and the plan text does not disclose the bypass. An unrecorded advisory-gate bypass weakens governance, which directive 1 forbids. |
| V7 | infrastructure-mismatch | LD7, Phase 3 Affected Files | The plan commit `220b6f78` modifies `.qor/session/current`; `git merge-tree --write-tree 220b6f78 origin/main` reports `CONFLICT (content): Merge conflict in .qor/session/current`. LD7 states "no file conflicts expected" beyond the ledger files, and Phase 3 does not declare the path or its resolution. |

### Per-ground directives

#### Plan-text (V1-V5, V7)

**Required next action:** Governor: amend plan text, re-run `/qor-audit`.

- V1: review every decoded frame of `console.mkv` (all 67, `-fps_mode passthrough`) at full resolution, plus the `events.json` step frames; record the expected stream facts (67 frames, VFR, pts range) for LD4.
- V2: scan every file the branch adds (104: the 103 kit files including `SHA256SUMS.txt`, plus `docs/marketing/README.md`) and any retained copy present; add the owner's initials to the scratchpad-only identifier set; add an owner-only item for the known initials text in `PROVENANCE.md` section 3, with options that respect directive 1 (accept as written, or owner-authorised wording change with the manifest consequences stated). No edit beyond the five lines without owner direction.
- V3: extend LD3 to check every full and abbreviated digest cited in the kit's markdown against the manifest (or record it as an external reference); add an owner-only item for the two wrong music-bed abbreviations, with the same directive-1 constraint.
- V4: assert both whole-file pre-digests and compute both corrected files and their digests in memory before any write; write only after every assertion passes; re-hash after writing.
- V5: declare the version disposition: either reclassify to the non-release class (`governance`, version-not-applicable) with rationale, or declare the release target and the version, CHANGELOG and tag files, reconciled with LD9.
- V7: declare `.qor/session/current` in Phase 3 Affected Files with its resolution rule and correct the LD7 conflict statement.

#### Process-level (V6)

**Required next action:** Governor: record the research-gate bypass with `gate_chain.emit_gate_override(current_phase="plan", prior_phase_name="research", reason=..., session_id="2026-12-03T0325-3a18dd")`, giving the owner's written correction (comment 7365667842) as justification, or produce a research artifact; disclose it in the plan, re-run `/qor-plan` gate emission, then `/qor-audit`.

### Notes (non-binding observations)

1. **Retained assets (LD3/LD6)**: the plan is honest. Nine of ten are recorded as `absent`, absence is never counted as a pass, and the committed manifests are not changed. The three owner choices are sound and do not weaken governance as long as choice (b) is recorded verbatim as "listed, not verified" in `RETAINED-ASSETS.md` and `MERGE-ADMISSION.md`, and choice (c) accepts only byte-identical digests. The author's verifier (`pr680_verify.py`, sha256 `7cc06001...a33e8`) reports `retained_unverified=10` because it looks only under the kit path; LD6's `match` for the music bed rests on a separate local copy, so the evidence must state which tool established it.
2. **LD4 feasibility**: all methods run on the installed ffmpeg 9.0.1. The 6 dB cue-versus-gap audio-presence rule may false-fail where the music bed (ducked only under voice) fills short gaps such as N1's 0.481 s `gap_after`; a failure routes to `/qor-plan`, so the risk is a wasted cycle, not a false pass.
3. **LD5 other surfaces**: WAV RIFF chunks, MKV/MP4 tags, PNG chunks, SRT and PROVENANCE text are in scope, which is adequate. `cues.json` and both EDLs carry absolute `C:\dev\...` working paths (organisation directory, not user-profile); they are not identifiers under the plan's set but should be listed in the privacy evidence. Git commit author metadata is out of scope.
4. **LD7**: the precedent is correct. Reconciliation is a merge, not a rebase, and rewrites no protected ref. Re-appending branch entries after main's tip with unchanged content hashes and recomputed previous and chain hashes matches `issue-660/LEDGER-RECHAIN-R2.md`. This audit entry is provisional `#969` under LD7.
5. **LD8/LD9**: one push after reconciliation, draft until seal, at most one re-run, no `ci:full`, no `workflow_dispatch`. Publication and the four owner-only items are correctly fenced, subject to V5.
6. **Lints**: `plan_iteration_status_lint` 0; `plan_test_lint` 0; `plan_enumeration_lint` 0; `plan_grep_lint` 0 (0 citations truth-checked); `plan_text_consistency_lint` 0; `delivery_branch_lint` 0; `ci_coverage_lint` WARN (semgrep install step not covered); `workspace_fragility_check` high (pre-anchor residuals, 60 branches); `plan_signature_widening_caller_lint` 0; `plan_data_round_trip_lint` 0; `plan_live_progress_lint` 18 repo-wide pre-existing findings, none in scope; `plan_feature_tdd_lint` 0; `sg_closure_lint` crashed (looks for a package doctrine path relative to the repository; tooling defect); `gate_schema_freeze_lint` 0; `publication_boundary_lint` 566 repo-wide structural findings, none in scope; `runtime_contract_walk` 0; `audit_risk_score` `option_b_required: true`, which this independent audit satisfies.
7. **Documentation Drift (advisory)**: `doc_integrity.render_drift_section` reports one orphan glossary home (`Vacuous pass` -> a missing `RESEARCH_BRIEF_qor169-alignment-2026-09-03.md`); pre-existing, unrelated to this plan.
8. **change_class and doc_tier**: `doc_tier: minimal` is justified (no terms, no contracted behaviour). The class question is V5.
9. **Governance state**: `governance-health --profile skill-entry` all OK; `verify-ledger --post-anchor --boundary 382` post-anchor clean before this entry; `governance:ledger-fork` 986 entries, no fork.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Verdict Hash

Content Hash = SHA256 of this file, LF-normalized, as recorded in the META_LEDGER entry.
