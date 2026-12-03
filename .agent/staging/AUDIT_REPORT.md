# AUDIT REPORT

**Tribunal Date**: 2026-12-03T17:35:04Z
**Target**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md` (iteration 2, sha256 e72e3673840f46d4e7c923723e9047beca0505ae51a7ee777dad4be35f3f4c86, committed at `f85e435f`; the committed blob and the working copy have the same digest)
**Plan binding**: `.qor/gates/2026-12-03T1705-beec03/plan.json` is byte-identical to `plan-iter2.json`. It records `iteration: 2`, `plan_sha256` equal to the file digest and `supersedes_plan_sha256` equal to iteration 1 (`631e8066...`). `check_prior_artifact` found it and it is valid. The iteration 1 copy `.failsafe/governance/evidence/issue-699/plan-iter1.md` hashes to `631e8066...`, byte-identical to the audited iteration 1.
**Baseline**: protected `main@ad94b9dd`; installed frozen qor-logic 0.176.1.
**Session**: `2026-12-03T1705-beec03`.
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge. This is a fresh-context subagent that wrote neither the plan nor the implementation. It also issued the iteration 1 VETO (#1057), so this re-audit checks its own earlier grounds as well as the whole new plan. Solo audit; `audit_risk_score` returned `option_b_required: false`.
**Step 0**: `plan_iteration_status_lint` exit 0; unchanged-plan short-circuit `should_skip=False`; cycle-count `check` and `check_session_total` both None. The explicit plan path was used because the frozen resolver refuses `fix/` branches.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK; `verify-ledger --post-anchor --boundary 382` post-anchor clean; `governance:ledger-fork` exit 0.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 2 closes the five grounds from iteration 1 on their own terms:
- the three-part evidence rule;
- an allow-list derived from evidence, with issue and session pins;
- a refusal of index-flagged entries;
- corrected lane facts;
- one defined pre-seal head.

The per-case table now answers the owner's four 17:26 cases. Two new defects remain, both introduced by this iteration's own additions:
- **V6**: the re-chain and pushed-head rules are internally inconsistent whenever another lane lands first. The plan says a re-chain touches only admissible records. In that situation it does not: merging main brings other lanes' paths into the pushed-head diff, and #701 adds a conflicting `tools/governance/README.md`.
- **V7**: loading the binding module "by file location" goes through Python's bytecode cache. A planted `.pyc` replaces the guard, and the planned `.gitignore` line makes the planted file invisible to the guard.

Both are plan-text grounds with small fixes.

### Closure of the iteration 1 grounds

- **V1, closed.** Phase 3 parts (a), (b) and (c) are each satisfiable and were checked at `f85e435f`:
  - Branch-added files give 0 findings.
  - Of the 31 branch-changed files, the only finding-bearing ones are `docs/META_LEDGER.md` (26 at head, 26 at base) and `docs/SHADOW_GENOME.md` (4 and 4).
  - The repository-wide count is 698, equal to main's.
  - The seal must record the rule, the counts and the exit code, and an exit 1 is never called a pass.
  - Note N1 covers the "so its added lines contribute none" wording.
- **V2, closed.**
  - LD12 verified by the Judge. `git show --name-only` for `42410fd3`, `b0b6c530`, `fbeeda57`, `4f9e5109` and `749099ce`: each touches exactly one `evidence/issue-<N>/` directory (682, 682, 696, 708, 703) and one `.qor/gates/<session>/` directory. Outside those it touches only GOVERNANCE_INDEX, META_LEDGER, SYSTEM_STATE and, in four of five, PROCESS_SHADOW_GENOME.
  - The five other seal commits I checked in iteration 1 have the same shape.
  - `--evidence-issue` and `--session` are required and pattern-checked.
  - The near-miss list covers the plans directory, `.qor/session/current`, other issues (including `issue-10` against issue 1), other sessions, the bare evidence directory, `.qor/x.py` and nested `src/.qor/...`.
  - Plan pin: the sha256 of the committed blob, read in bytes mode, so autocrlf cannot cause a false refusal. Base pin: a commit id. The case-3 argument that HEAD pinning plus the merge-base semantics of the three-dot diff makes the base pin the deciding check is correct.
- **V3, closed.** I re-ran my iteration 1 fixture against the planned rule. `git status --porcelain=v1 -z --untracked-files=all --no-renames` is still empty. `git ls-files -v -z`, filtered for `S` or lower-case tags, returns `['notes.md', 'qor/scripts/t.py']`, so `check_state` refuses. This repository has 3698 `H` entries and no flagged entry, so the rule does not block it (LD14). Flags get no admissible exception, which is the stricter choice. M12 and M13 cover the rule.
- **V4, closed as to facts.**
  - #742's pushed head `58a11e2d` holds #1056-#1084.
  - The local `feat/463-pr2-embedded-consumption` has grown to #1096 since the plan was written. The plan discloses that this count is volatile.
  - `fix/701-nested-manifest-applicability` is now at `2879055c`, with its own #1056 and #1057.
  - The expected-order re-chain text is new and has a defect (V6).
- **V5, closed as to definitions.**
  - "Pre-seal head", "pinned base" and "pushed head" are defined once and used consistently in Q1, Delivery 2 and 6, D1, D3, D4 and the CI Commands.
  - Q1 now names explicit commit ids, never `HEAD`.
  - The pushed-head path rule is new and is part of V6.

### Independent verification of the new design

- **LD15**: `python -I -c "import sys;print(sys.flags.safe_path)"` prints `True` on 3.11.9, and `sys.path[0]` under `-I` is the standard-library zip, not the script directory. So a sibling module cannot be imported by name. On this point the plan is correct.
- **Planted-module hijack, `sys.path` route**: loading through `spec_from_file_location(Path(__file__).with_name(...))` does not consult `sys.path`. A module planted on `PYTHONPATH` or in the working directory cannot replace the binding. **Bytecode route**: hijackable, see V7.
- **Section 4 budget**: emitter 176 lines now and at most 215 planned. The additions are a loader (about 5 lines), six arguments (6) and about 8 lines in `_run`, so the budget is plausible. The binding module is seven small functions in at most 150 lines. Function-length and nesting limits are restated. The Phase 1 test module is 223 lines now, with at most 245 planned.
- **Tests**: 14 recovered plus 12 Phase 2 groups, 26 in total, matching D4.
  - Each Phase 2 group invokes the real emitter, as a subprocess or through `main` with a recorder, and asserts exit 2 with empty stdout, plus stderr or the recorded argv where stated.
  - No group is presence-only.
- **Fixture changes do not weaken existing assertions**:
  - `make_repo` commits `plan-fixture.md` in the base commit, so it never appears in a branch diff. The parity, end-to-end and identical-branch tests keep their exact expected outputs.
  - The `cli()` defaults supply correct pins, so every positive test still exercises the full pipeline. A wrong default would turn those tests red, which would expose it.
  - Refusal tests that target `resolve_base` (option-shaped and missing references) still reach it, because the head, state and plan checks pass on the clean fixture.
- **Mutants M1-M17**: each one names a test that kills it. M9 is killed by the wrong-pin case, which records only the HEAD `rev-parse`. M17 combines two changes and is killed by `issue-10` against issue 1.
- **Order**: verify the pins, check the repository, check prefixes, head, state, plan, then base, diff, emit. Each stage's precondition comes before it. Plan bytes are read only after the state check has refused a pending plan edit.
- **Lints**: `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint` exit 0. `gate_schema_freeze_lint` reports 0 unjustified. `plan_grep_lint` reports the same 11 false positives as iteration 1, now at plan line 54. Prompt-injection canaries exit 0. `audit_risk_score` returns false.
- **Boundary and identifiers**: `f85e435f` adds or changes no file with findings. `git diff 0f2aa11a f85e435f` contains no owner account or name string.

### Proportionality (owner directive: recover rather than rebuild)

The guard is still proportionate, though it is close to its ceiling.
- Phase 1 remains a byte-exact recovery in its own cherry-picked commit.
- Every Phase 2 element traces either to one of the owner's four 17:26 cases (head, plan and base pins; pending-state rule; narrow admissible set) or to an iteration 1 ground that showed one of those cases failing open (index flags).
- Extracting a separate stdlib module keeps the recovered emitter within the Razor limits rather than rebuilding it.
- Documenting the gap is not an acceptable alternative: the comment requires that "The native step must not silently emit incomplete tags".
- The fixes required below are local: one loader change and plan text. The Judge records that this is the limit. Any later growth in the guard that is not tied to a named 17:26 case would be scope expansion.

### Grounds

**V6 (specification-drift; Plan-text): the re-chain and pushed-head rules contradict each other when another lane lands first.**
- Phase 3 step 1 says that if any lane lands before #699, "#699 re-chains as in step 4". Step 5 says that after a re-chain "The pre-seal head and the SSDF line are unchanged, because a re-chain touches only admissible governance records", and that the Definitions pushed-head check is re-run. That premise is false.
  1. Step 4 merges main into the branch. The two-dot `git diff --name-only <pre-seal head>..<pushed head>` compares whole trees, so it lists every path the earlier lane changed on main. For #701 those include `tools/governance/version_applicability_nested.py`, `nested_manifest_git.py`, their tests and its plan. The Definitions check therefore fails by construction, and the plan's own rule sends the cycle back to implement.
  2. `fix/701-nested-manifest-applicability` (`2879055c`) adds a different `tools/governance/README.md` (blob `eb5738db`, versus this branch's `43f77d7d`). `git merge-tree --write-tree HEAD fix/701-nested-manifest-applicability` reports conflicts in `tools/governance/README.md`, `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current` and `docs/META_LEDGER.md`. Resolving the README changes a Phase 1/2 source file, and the other two are not admissible paths.
- The expected order (#699 first) does not remove the need for a correct rule: the plan itself provides for the case where another lane lands first.
- **Required next action**: Governor amends Phase 3 (steps 1, 4 and 5) and the pushed-head definition.
  - (a) Either state that when any lane has landed before #699's merge, #699 merges main, resolves the conflicts (naming the #701 README collision), and returns through implement and substantiate with a new pre-seal head, a new pinned base and a fresh Q1 recomputation.
  - (b) Or define the pushed-head check so changes merged in from main are excluded. For example: the file set `git diff --name-only <new main>...<pushed head>` minus `git diff --name-only <pinned base>...<pre-seal head>` must be admissible only. Then state separately that any non-admissible conflict resolution, such as the README, is a source change that requires a new seal.
  - Either way, delete the unconditional "unchanged" claim from step 5. Then re-run `/qor-audit`.

**V7 (owasp-violation, A08 software and data integrity; Plan-text): file-location loading executes a planted bytecode cache, and the planned `.gitignore` line hides the plant.**
- Phase 2 loads `ssdf_source_binding.py` with `importlib.util.spec_from_file_location`. That path uses `SourceFileLoader`, which runs `__pycache__/<name>.cpython-311.pyc` whenever the cache header's source mtime and size match the source. `python -I` does not disable reading the cache, and neither does `-B` (which only stops writing it).
- Judge reproduction, disposable directory, `python -I`:
  1. A module `binding.py` containing `VALUE = "genuine"` loads as `genuine`.
  2. A timestamp `.pyc` compiled from `VALUE = "PLANTED"`, with a header copied from the real file's mtime and size, is written to `__pycache__`.
  3. The same loader now prints `PLANTED`.
- Phase 2 also adds `tools/governance/__pycache__/` to `.gitignore`. A planted cache file there is therefore absent from `git status`, so `check_state` cannot see it, even though the binding module is the guard itself.
- The trusted list covers the in-tree source of the emitter, whose edits `git status` shows. It does not cover an ignored, unreviewed bytecode file that replaces that source.
- **Required next action**: Governor amends Phase 2.
  - The emitter reads the bytes of `ssdf_source_binding.py` and executes them through a source-only loader. The existing `_PinnedSource` `InspectLoader` pattern, or `compile(source, path, "exec")` into a fresh module, never reads a cache.
  - Add a test that plants a matching-header `.pyc` for the binding module in the emitter's `__pycache__` and asserts the emitter's behaviour is unchanged (for example, a pending untracked source file is still refused).
  - Add a mutant that restores `spec_from_file_location` loading and is killed by that test.
  - Amend LD15 to state the cache behaviour. Then re-run `/qor-audit`.

### Audit passes

| Pass | Result |
|---|---|
| Prompt injection | clean |
| Version applicability | governance, version-not-applicable |
| Security (L3) | no auth surface or stubs; L2 correct |
| OWASP | A03 clean (list-form argv, `--end-of-options`, `HEAD:<plan>` cannot be read as an option, pattern-validated arguments); A04 fail-closed; A05 no secrets; **A08 fails, see V7** |
| Ghost UI / live progress | not applicable |
| Section 4 Razor | budgets plausible (see above) |
| Self-application | discipline "never emit from an unbound source". Applied to the plan, the binding module itself is unbound at runtime (V7), and the pushed-head binding is wrong after a merge (V6) |
| Test functionality | all 26 behavioural; M1-M17 mapped |
| Dependency | standard library only |
| Macro architecture | binding module separated cleanly; no `qor` import; one source for the pins |
| Infrastructure alignment | LD1-LD15 reproduce (LD12 re-verified on all five named commits; LD14 count is now 3698) |
| Feature test coverage | exempt (no `src/`) |
| Filter-stage ordering | topological |
| Orphan detection | binding module reached from the emitter; new tests match the discover pattern |
| Documentation drift | none |

### Notes (non-blocking)

- **N1**: Part (b), "same count, so its added lines contribute none", is exact for append-only files like the ledger. For other files, equal counts could hide a removal paired with an addition. Part (a) and the repository-wide part (c) limit the exposure.
- **N2**: In the owner-case table, case 1's proof column cites M14 (skip `check_plan`), which does not prove case 1. M12 and M13 do.
- **N3**: In Python, `\d` in the planned session pattern matches non-ASCII digits. The pattern should be ASCII-only (`[0-9]` or `re.ASCII`). This is harmless for the line, because it only widens which odd directory name could be admissible.
- **N4**: Intent-lock files (`.qor/intent-lock/<session>.*`) are captured at implement and committed before the pre-seal head in repository precedent. They are not in the admissible set, so they must stay committed by implement, as `/qor-substantiate` Step 4.6 `verify` only reads them.
- **N5**: `seal_stage` also stages `.agent/staging/AUDIT_REPORT.md` when it is modified. No precedent seal commit touched it. If a seal commit ever does, the pushed-head rule rejects it, which is the conservative outcome.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Required next action

Governor: amend the plan for V6 and V7 (plan text; no source change is required to clear the audit), write a new plan gate, and re-run `/qor-audit` as iteration 3.
