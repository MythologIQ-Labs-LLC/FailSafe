# AUDIT REPORT

**Tribunal Date**: 2026-12-03T17:22:06Z
**Target**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md` (iteration 1, sha256 631e80657306a566bc6572d613a312c5e5ab557cb95adac6d0da1eb3b142b68c, committed at `38456310`)
**Plan binding**: `.qor/gates/2026-12-03T1705-beec03/plan.json` byte-identical to `plan-iter1.json`, `plan_sha256` equal to the file digest; `check_prior_artifact` found and valid.
**Baseline audited against**: protected `main@ad94b9dd` (equal to `git ls-remote origin refs/heads/main` at audit time); installed frozen qor-logic 0.176.1 (`<site-packages>` = the interpreter's site-packages directory).
**Session**: `2026-12-03T1705-beec03` (`.qor/session/current` holds exactly that value).
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context subagent that wrote neither the research, the plan nor the recovered implementation. `audit_risk_score`: `option_b_required: false`. Codex is not available on this host, so this is a solo audit; the `codex-plugin` capability shortfall was emitted (event 66bedcf8..., written by the frozen runtime to the gitignored upstream shadow log, not committed).
**Step 0**: `plan_iteration_status_lint` exit 0; unchanged-plan short-circuit `should_skip=False` (no prior audit); `cycle_count_escalator.check` None, `check_session_total` None. `current_phase_plan_path()` raises on `fix/` branches (frozen resolver accepts phase branches only); the explicit plan path was used, as in every prior audit on such branches.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK; `verify-ledger --post-anchor --boundary 382` post-anchor clean; `npm run governance:ledger-fork` exit 0 (1074 entries).

---

## VERDICT: VETO

---

### Executive Summary

The recovery itself is exact and sound. The three files on `cdeb4077` are blob-identical to the sealed source `7227df3f`, every Locked Decision reproduces against main and the installed package, the 14 recovered tests pass, and the frozen package is untouched. Phase 2 (the source-binding guard) is justified scope, not a rebuild: the owner's 2026-11-17 17:26 comment directs the Judge to challenge four source-binding cases before accepting a #699 plan, and the bare recovered design fails cases 1 and 2 (reproduced below). But the guard and the Definition of Done carry five plan-text defects. D3 cannot be met as written. The admissible-state rule is wider than the evidence the plan cites for it, and it admits the plan file itself. D1 overclaims what `git status` can see. The ledger-lane facts are stale. The head that the seal recomputation runs at is defined two incompatible ways.

### Independent verification

**Candidate exactness (item 1).**
- `git rev-parse <rev>:<path>` at `7227df3f`, `cdeb4077` and `HEAD` for each file: README `43f77d7da01548be21bfd61b29eb4bda8b2830ed`, emitter `aad8d1267ce78fbfaf76d4a49f0b306611da1a99`, tests `9e20788f0b55fb3f5d2995bbaa7b44cb224a412e`, identical at all three revisions. `git diff 7227df3f cdeb4077 -- tools/governance` is empty. `7227df3f` adds exactly these three files (parent `a2f411ed`). `cdeb4077` message ends with the `(cherry picked from commit 7227df3ff610790384943d157e9361083299be8f)` trailer; parent `ad94b9dd`.
- `git diff --name-status ad94b9dd HEAD`: the three files plus governance records only (plan, research brief, gate artifacts, `.qor/session/current`, GOVERNANCE_INDEX, META_LEDGER, evidence scripts). No `.github/`, `.claude/`, `qor/` or `src/` path.
- Emitter against the frozen rejection: `qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .` exits 2 with `invalid choice: 'governance'`. The emitter refuses release, unknown and class-ruled classes, reads class sets with `ast` from the pinned validator bytes, and executes only the pinned tagger bytes. Reviewed in full (176 lines, longest function `_literal_frozenset` 15 lines, nesting 2, no nested ternary, list-form argv, `shell=False`).
- `python -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v` (bytecode writing disabled): **Ran 14 tests, OK**, none skipped.

**Locked Decisions (item 3).** Re-run by the Judge, all reproduce:
- LD1 enum `['hotfix', 'feature', 'breaking', 'governance']`. LD2 `version_applicability.py:16-17` as quoted. LD3 `ssdf_tagger.py:78` choices list plus the exit-2 negative control. LD4 `:48`. LD6 `:71`. LD8 `:11,13-16` stdlib only. LD11 pattern `:30`.
- LD5 sha256 of both installed files equals `055cfec8...7c166a` and `64782f68...e515ac`, equal to emitter lines 37-38.
- LD7 `append_epoch_entry.py:23-24` at `ad94b9dd` hold the quoted imports. LD10 glossary `:97 term: Vacuous pass`, `:111 home: docs/SYSTEM_STATE.md` (line 14 is another term's home). The #698 dependency is gone. LD9 `origin/main^{commit}` resolves to `ad94b9dd5ee2...`.
- LD12 `.gitignore:12 .qor/`, `:77 dist/`; `workdir.shadow_log()` resolves to `docs/PROCESS_SHADOW_GENOME.md` under the worktree root. LD13 `git check-ignore tools/governance/__pycache__/x.pyc` exit 1.
- LD11 reproduced independently: a disposable fixture with a committed `notes/a.md` change plus an untracked `qor/scripts/new_tool.py` prints `**SSDF Practices**: PS.2.1`, exit 0, both untracked and staged. Frozen `hotfix` prints `PS.2.1, RV.2.1`.

**Lint ladder (item 5).**
- `plan_grep_lint` 11 WARNs, all false positives. The two "does not reproduce" citations were checked byte by byte. `git show ad94b9dd:tools/governance/append_epoch_entry.py` line 23 is exactly `from qor.scripts.ledger_emit import LedgerEntry, render, _tail_chain_hash, _body_content_hash`, and glossary line 97 is exactly `term: Vacuous pass`. The other nine are `<site-packages>` placeholders, installed-package modules that are not repository paths, and a fixture name (`qor/references/doctrine-x.md`).
- `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` exit 0, and `gate_schema_freeze_lint` 0 unjustified.
- WARN-only results:
  - `ci_coverage_lint` flags 1 uncovered workflow command (`oss-sast.yml` semgrep install), which this plan does not touch.
  - `workspace_fragility_check` reports high: the counts are the repository-wide pre-anchor chain residuals and the branch count.
  - `plan_live_progress_lint` reports pre-existing extension UI findings outside scope.
  - `sg_closure_lint` cannot run here: the doctrine file is not vendored in this repository.
- `prompt_injection_canaries` exit 0 (four pre-existing `<script` code-span WARNs in META_LEDGER, none in the plan or brief). `prose_test_lint --enforce` exit 0. `runtime_contract_walk` WARN-only (fixture module names). Version applicability: `ok=True`, `version-not-applicable`, governance.

**Publication boundary (item 4).**
- `scan_text` (structural, no identity overlay) over every branch-changed file at `HEAD` gives 0 findings, except `docs/META_LEDGER.md`: 26 findings at `HEAD` and 26 at `ad94b9dd`, all pre-existing.
- Repository-wide `publication_boundary_lint --repo-root .` exits 1 with 698 findings, scope `structural`. Branch-added files contribute 0 and the one finding-bearing modified file is unchanged in count, so main also holds 698.
- `git diff ad94b9dd HEAD` and the branch commit messages contain no absolute user path and no owner account or name string (case-insensitive search for the local account, the owner's names, mail domains and `Users\`/`Users/` gave 0 hits).
- Commit `cdeb4077` keeps the original author metadata, as `cherry-pick -x` does. That is standard git metadata, not committed text.

**Research legitimacy (item 5).** No `gate_override` or other shadow event exists for this session in either shadow log, so the research gate was satisfied natively, which is the owner's 17:13 concern. The manifest's `model_family: "unknown"` is the frozen `ai_provenance` fallback when `QOR_MODEL_FAMILY` is unset (`ai_provenance.py:37,130-131`, with a warning). The gate schema accepts it, and it is not an authority field. It is a disclosure gap, not a legitimacy defect, and it does not require rewriting the research gate (the plan gate records `claude`; this audit gate sets it explicitly). The HMAC provenance sidecars exist for both gates. #1056 reproduces: the brief's content hash is `db9e4c96...a747c`, and `chain_hash(content, #1055 chain 404c6f50...)` = `45d5ebe8...ebddd`.

**Frozen package untouched.** Installed 0.176.1, both pins match, and no vendored skill or `qor/` path appears in the branch diff.

### Phase 2 scope judgement (item 2)

**Kept, as justified scope.** The owner's directive is to recover rather than rebuild. Phase 1 recovers the implementation byte-exactly, in its own cherry-picked commit with provenance. Phase 2 is an additive delta that the owner's 17:26 comment makes a precondition of accepting any #699 plan ("Please have the independent Judge explicitly challenge these cases BEFORE accepting the #699 plan"). The recovered design fails case 1 and case 2 (LD11, reproduced). A Judge applying that comment to the bare recovery would have to refuse it. The alternative of documenting the gap only leaves a silent incomplete line, and the comment rejects that ("The native step must not silently emit incomplete tags"). The guard stays inside the emitter's audited purpose. It changes no class semantics and keeps the file set as committed changes only, so parity with the frozen CLI holds.

**Attack results** (disposable fixtures; Git for Windows):
- *Path normalisation*: `git status --porcelain=v1 -z` reports root-relative paths even when run from a subdirectory (fixture: `?? sub/docs/META_LEDGER.md` from cwd `sub`), and `-z` disables quoting. A subdirectory `--repo-root` cannot alias `sub/docs/META_LEDGER.md` to the admissible `docs/META_LEDGER.md`. Sound.
- *Case on Windows*: matching is case-sensitive exact or prefix, so `.QOR/x` or `Docs/...` variants are refused (fail-closed). The upper-case head pin is refused by `[0-9a-f]{40}`. Sound.
- *Renames*: `--no-renames` gives one path per record. The staged-rename test plus M10 cover it. Sound.
- *Submodules*: none in this repository (`.gitmodules` absent). A dirty submodule would appear as its gitlink path and be refused. Sound.
- *Ignored files*: not listed, as disclosed. Note that `docs/`, `.failsafe/`, `.qor/` and `.agent/` are gitignored at the root of this repository, so an untracked new `docs/*.md` is invisible. None of the frozen tagger's patterns can match an ignored-only path except via force-add, and a force-added path becomes committed and is counted. Acceptable as disclosed.
- *Index flags*: **fail-open**, see V3.
- *Fixed list vs LD12*: the seven docs files cover every docs file touched by the eight most recent seal commits on main (`42410fd3`, `b2199ecd`, `5dd81551`, `6422eb44`, `4f9e5109`, `fbeeda57`, `8dce7f54`, `5ba1434c`, plus `b0b6c530` and `749099ce`): only GOVERNANCE_INDEX, META_LEDGER, PROCESS_SHADOW_GENOME and SYSTEM_STATE appear. The docs list is complete. The two prefixes are wider than that evidence, see V2.

### Grounds

**V1 (specification-drift; Plan-text): D3 and the Phase 3 Evidence rule cannot be met.** Phase 3 says "Every file this cycle adds or changes must give 0 findings", and D3 says "Step 4.6.14 counts as passed only when every branch-changed or branch-added file gives 0 `scan_text` findings". Every cycle changes `docs/META_LEDGER.md`, which holds 26 pre-existing structural findings at both `ad94b9dd` and `HEAD`. Under the plan's own definition, the D3 condition is false before any new text is written, so either the seal must fail on debt the cycle did not create or the seal judge must silently reinterpret the plan. Q4 ("zero findings in the branch's own files") states the intent; D3 does not. **Required next action**: Governor amends Phase 3, D3 and the CI Commands bullet. Branch-added files must give 0 findings. Each branch-modified file's count at the head must equal its count at the base, or equivalently the branch's added lines give 0 findings. The repository-wide count must equal main's at the same base. The seal entry must record the 4.6.14 rule applied, both counts and the exit code, and must never call the repository-wide exit 1 a pass. With that wording the definition is acceptable without a separate rule from the seal judge, because it is stricter than the #696 and #660 seal precedents (which disclosed the rc 1 with added local-path findings). Re-run `/qor-audit`.

**V2 (specification-drift; Plan-text): the admissible-state rule is wider than its evidence, and it admits the plan, against owner case 3 and case 4.**
- The plan says the admissible set is "exactly the governance records substantiation writes before Step 7.4 (LD12)". `ADMISSIBLE_PREFIXES = (".failsafe/governance/", ".qor/")` admits any pending change under those trees. That includes an uncommitted edit to `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md`, other issues' evidence, and arbitrary scripts under `.qor/`.
- LD12 and the seal-commit evidence above support only `.failsafe/governance/evidence/issue-<N>/` and `.qor/gates/<session>/`. LD12 cites only the two ignore rules, which show that untracked files there are invisible anyway.
- Owner case 3 asks to "pin the expected source, plan and base identities and fail closed on drift". The guard pins only HEAD and tolerates a drifted plan. The plan has no case-by-case disposition of the 17:26 comment. It does not show why base drift is harmless once HEAD is pinned (the three-dot diff uses the merge base, so a later `origin/main` either leaves it unchanged or, after a merge, empties it, which is refused). It does not say what binds plan identity: the seal content hash is the plan hash.
- Case 4 asks for a "narrow, documented admissible-state rule". **Required next action**: Governor amends Phase 2. Narrow the prefixes to the paths substantiation writes, or justify each extra path with evidence. Refuse a pending change to the plan file. Add near-miss subTests for a pending plan edit and a pending `.qor/` path outside `.qor/gates/` (and `.qor/session/current` if that stays admissible), with a matching mutant. Add a four-row disposition table for the 17:26 cases, covering source, plan and base identity for case 3. Correct the "exactly" claim. Re-run `/qor-audit`.

**V3 (coverage-gap; Plan-text): D1 overclaims, because index flags hide modified tracked source from `git status`.** D1 says staged, unstaged or untracked work outside the governance records "makes it refuse". Fixture reproduction: a committed `qor/scripts/t.py` marked `git update-index --skip-worktree` and then modified, plus a committed `notes.md` marked `--assume-unchanged` and then modified. `git status --porcelain=v1 -z --untracked-files=all --no-renames` prints nothing, so `check_state` passes and the emitter would print the committed-only line while uncommitted source sits in the worktree. That is owner case 1 ("must not silently emit incomplete tags"). The plan's trusted list names the interpreter and the git executable, not the index state. **Required next action**: Governor amends Phase 2 and D1. Either refuse when `git ls-files -v` reports a skip-worktree (`S`) or assume-unchanged (lower-case tag) entry outside the admissible set, with a test and a mutant, or record index flags as an explicit trusted assumption in the boundaries and narrow D1's wording to match. Re-run `/qor-audit`.

**V4 (infrastructure-mismatch; Plan-text): the Phase 3 ledger-lane facts are stale.** The plan says draft PR #742 holds "branch-local #1056-#1094", and that the #701 branch "may add records". Checked by the Judge:
- `gh pr view 742` head is `58a11e2d`, and its ledger runs `#1056` (GATE TRIBUNAL plan-v610-463-embedded-governance iteration 14) through `#1084`, not `#1094`.
- `fix/701-nested-manifest-applicability` (`9ff6c5c3`, merge base `ad94b9dd`) already holds a branch-local `#1056` RESEARCH BRIEF for #701, committed minutes after this cycle's research.

Three lanes therefore collide at #1056, and the two-lane wording "whichever lane merges second" does not describe the order. **Required next action**: Governor corrects the lane facts and states the re-chain for three lanes: each lane that merges after another re-chains after main's tail, and the re-chain repeats if a second lane lands first. Keep the existing re-chain mechanics. Re-run `/qor-audit`.

**V5 (specification-drift; Plan-text): the head for the seal recomputation is defined two incompatible ways.**
- Q1 has the substantiation judge recompute "over `git diff --name-only origin/main...HEAD` at the sealed head". Delivery step 6 says "the seal names the exact pushed head".
- The pushed head contains the seal commit. In this repository seal commits touch `docs/PROCESS_SHADOW_GENOME.md` in 8 of the 10 seal commits checked. The frozen pattern `PROCESS_SHADOW_GENOME` adds `RV.1.1, RV.1.2`, so a recomputation at the pushed head differs from the line the emitter printed at the pre-seal head. The plan's own lifecycle test asserts that `RV.1.1` is absent in that state.
- Repository convention ("sealed head 8db00760" in #1055, with seal commit `b0b6c530` on top) means the pre-seal head, but the plan uses both terms without defining them.

**Required next action**: Governor defines one term. The `--expect-head` value and the independent recomputation both use the pre-seal head that the seal entry names. The pushed head, which includes the seal commit, and its CI run ids are recorded separately, in the PR or a seal-currency record. Delivery 6 and Q1 must agree. Re-run `/qor-audit`.

### Audit passes

| Pass | Result |
|---|---|
| Prompt injection | clean (exit 0) |
| Version applicability | governance, version-not-applicable |
| Security (L3) | no auth surface, stubs, secrets or bypass; L2 is correct |
| OWASP A03/A04/A05/A08 | list-form argv, `shell=False`, `--end-of-options`, fail-closed refusals, no deserialization, no secrets |
| Ghost UI / live progress | not applicable (no UI) |
| Section 4 Razor | emitter 176 now, budget at most 230; functions at most 40; nesting at most 3; no nested ternary; tests 223 now, budget 235; new module at most 200. Plausible as specified |
| Self-application (`originating_remediation` set) | the plan's discipline is "do not emit a line from an incomplete or unbound source". Applied to the plan itself, it surfaces V2 (plan identity unbound) and V5 (head identity ambiguous) |
| Test functionality | every Phase 1 and Phase 2 test invokes the emitter (subprocess or `main`) and asserts exit, stdout or recorded argv; no presence-only test; M1-M11 each map to a named killing test |
| Dependency | standard library only; no new package |
| Macro architecture | consumer-side tool under `tools/governance/` next to `append_epoch_entry.py`; no reverse import of `qor`; single source for the pins |
| Infrastructure alignment | LD1-LD13 reproduce; V4 lane facts fail |
| Feature test coverage | Feature Inventory Touches is empty (governance tooling, no `src/`); exempt |
| Filter-stage ordering | `_run` order verification, then repository check, head pin, state, base, diff, emit, is a topological order. Each stage's precondition is established upstream |
| Orphan detection | the new test module matches the declared discover pattern `test_ssdf_governance_emit*.py`; the emitter is invoked at Step 7.4; the mutation script is a CI Command |
| Documentation drift | `render_drift_section` returns empty |

### Notes (non-blocking)

- **N1**: The ledger and re-chain mechanics, path-free evidence rule, one-push and draft-PR delivery, at-most-one CI re-run, `@codex review`, history-preserving merge, and `Closes #699` closure follow repository precedent and the user's CI-budget rules. Standing Step 7.4 adoption is correctly left as an owner decision after native PASS (17:13 comment).
- **N2**: The `model_family: "unknown"` research manifest is a fallback disclosure (see Research legitimacy). The next gates should set `QOR_MODEL_FAMILY`.
- **N3**: The emitter cannot protect against a modified copy of itself: the running worktree copy is the code, and only the tagger bytes are pinned. Q1's independent recomputation from the frozen `compute_tags` is the backstop. V5 must fix which head it runs at.
- **N4**: After Phase 2, every Phase 1 refusal test still asserts only `(2, "")`. A broken default pin in `cli()` would make them pass for the wrong reason, but the positive tests (exit 0, exact stdout) would fail, so the suite as a whole still detects it.
- **N5**: `docs/PROCESS_SHADOW_GENOME_UPSTREAM.md` is untracked and gitignored in this repository. Listing it as admissible is harmless.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Required next action

Governor: amend the plan for V1-V5 (all plan-text grounds; no source change is required to clear them), write a new plan gate, and re-run `/qor-audit` as iteration 2.
