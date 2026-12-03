# AUDIT REPORT

**Tribunal Date**: 2026-12-03T17:48:04Z
**Target**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md` (iteration 3, sha256 ada820574a9c447aa9b17ac2cfee5aac5af6b5cbc340bceb4e28358bb6f8e019, committed at `6c47a049`; committed blob and working copy have the same digest)
**Plan binding**: `.qor/gates/2026-12-03T1705-beec03/plan.json` is byte-identical to `plan-iter3.json` (`iteration: 3`, `plan_sha256` = file digest, `supersedes_plan_sha256` = iteration 2 `e72e3673...`, model_family claude); `check_prior_artifact` found and valid. The iteration 2 copy `evidence/issue-699/plan-iter2.md` hashes to `e72e3673...`. Ledger #1059 PLAN reproduces: content = plan digest, `chain_hash(content, #1058 chain 0fac3ed9...)` = `2a34e9a6...55246`.
**Baseline**: protected `main@ad94b9dd`; `git ls-remote origin refs/heads/main` still returns `ad94b9dd`. Installed frozen qor-logic 0.176.1.
**Session**: `2026-12-03T1705-beec03`.
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context subagent that wrote neither the plan nor the implementation. It issued the iteration 1 and 2 VETOs (#1057, #1058). Solo; `audit_risk_score` returned `option_b_required: false`.
**Step 0**: `plan_iteration_status_lint` 0. Unchanged-plan short-circuit `should_skip=False`. Cycle-count `check` and `check_session_total` both None: the iteration 1 and 2 VETO categories differ.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK; `verify-ledger --post-anchor --boundary 382` post-anchor clean.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 3 closes V6 and V7 as asked. The added guard scope is limited to those two fixes plus the folded-in notes. One defect remains, and it sits inside the V7 fix itself. To justify ignoring `tools/governance/__pycache__/`, the plan claims that "no bytecode cache is ever executed for the emitter or the binding module". The claim holds for the emitter run as a script, but not for the test harness. The test modules import the emitter by name, and an import reads `__pycache__/ssdf_governance_emit.cpython-311.pyc`, which is exactly the file LD13 says the tests generate. A planted emitter `.pyc` in that now-ignored directory replaces the emitter for every in-process test. That includes the verification-order tests that are the only killers of M8 and M9. This is a one-ground VETO with a small fix.

### Closure of the iteration 2 grounds

**V6, closed.** The plan takes my option (a), which is fail-closed.
- If any lane lands on main before #699 merges, #699 merges main and resolves every conflict.
- The four conflicts are named: the `tools/governance/README.md` add/add, `docs/META_LEDGER.md`, `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`. I re-ran `git merge-tree --write-tree --name-only HEAD fix/701-nested-manifest-applicability` at `2879055c` and got the same four CONFLICT lines.
- The README resolution and any other non-ledger conflict count as source changes.
- #699 then returns through implement and substantiate with a new pre-seal head, a new pinned base and a fresh Q1 recomputation.
- The pushed head never contains a merge of main made after the pre-seal head.
- The unconditional "unchanged" claim is gone.
- Definitions, Phase 3 steps 1, 4 and 5, and Delivery 6 now agree.
- Lane facts verified: #701 at `2879055c` (#1056-#1057); local `feat/463-pr2-embedded-consumption` at `0694026c` (#1096); #742 pushed head `58a11e2d` (#1084).

**V7, closed for the production path.**
- `_load_binding` reads the source bytes and executes them through `_PinnedSource` under `spec_from_loader`. It never calls `spec_from_file_location`.
- The planted-bytecode test is non-vacuous on this host:
  - In my iteration 2 probe, `spec_from_file_location` under `python -I` executed a planted matching-header `.pyc` (`genuine`, then `PLANTED`). The test's in-process control asserts that the plant is effective.
  - The copied emitter runs as a subprocess, which is a script path, so it compiles from source.
  - Under M18 the copy would load the planted no-op `check_state`. It would then accept the untracked `qor/scripts/new_tool.py` and exit 0, so M18 is killed.

**Notes N2, N3 and N4, folded in correctly.**
- N2: case 1 now cites M3, M12, M13 and M18.
- N3: the patterns use explicit ASCII `[0-9]`, and a U+0662 test value is written as a `\u` escape.
- N4: the intent lock is committed at implement, citing precedents `9a5d3ddb` and `0f0b2be9`.

### Unregistered binding module: what still works (coordinator question)

Judge probe: I executed a stand-in module through the emitter's own `load_tagger` (`_PinnedSource`, not registered in `sys.modules`). The stand-in has `from __future__ import annotations`, a `Callable` type alias, a `Refusal(Exception)` and a function that raises it.

| Behaviour | Result |
|---|---|
| Calling functions | works |
| Raising the module's `Refusal` and catching it through the module attribute | works (`__module__` is the private name) |
| `typing.get_type_hints` | works (it resolves through `__globals__`, not `sys.modules`) |
| `pickle.dumps(Refusal(...))` | fails with `PicklingError` |
| `@dataclasses.dataclass` | fails with `AttributeError` |

- Nothing in the plan pickles a `Refusal`: no multiprocessing and no parallel unittest. So the pickle failure is a recorded constraint, not a defect.
- The plan already forbids dataclasses in the binding module.
- No relative imports are planned.
- One implementation obligation follows (see N1). `mock.patch.object(E, "_git")` in the recorder tests reaches the binding checks only if `_run` passes the emitter's `_git` by a global lookup at call time. A string-target patch on the binding module's private name would fail, because that name is not in `sys.modules`.

### Guard growth (coordinator question)

There is no growth beyond the two fixes.
- New elements: `_load_binding`, which replaces the file-location loader at the same size; one test (planted bytecode); one mutant (M18); one argument-validation value (N3); the merge-path text (V6); and the intent-lock statement (N4). No new check, argument or allow-list entry.
- The budgets are unchanged: emitter at most 215 lines, binding module at most 150, function and nesting limits restated.
- 27 tests (14 recovered plus 13 Phase 2 groups) match D4.
- Proportionality, as ruled in iteration 2: proportionate, at its limit.

### Ground

**V8 (infrastructure-mismatch; Plan-text): the plan's "never executed" bytecode claim is false for the test harness, and the planned ignore rule rests on it.**

The plan makes the claim in three places:
- The boundaries: "the emitter runs as a script and executes the binding module from its source bytes, so no bytecode cache is ever executed for either".
- LD15's consequence: "The bytecode cache, ignored or not, is never executed for the emitter or the binding module".
- The `.gitignore` rationale: "Hiding that directory from `git status` is safe only because no bytecode there is ever executed for the emitter or the binding module".

This is untrue for the in-process tests:
- `test_ssdf_governance_emit.py:23-24` puts the tool directory on `sys.path` and runs `import ssdf_governance_emit as E`.
- The Phase 2 module imports the Phase 1 helpers, and its verification-order cases call `main` in-process with a recorder.
- An import goes through `SourceFileLoader`, which executes `tools/governance/__pycache__/ssdf_governance_emit.cpython-311.pyc` whenever its header's source mtime and size match.

Judge reproduction (disposable copy of the current emitter, CPython 3.11.9):

| Run | Result |
|---|---|
| Import before the plant | `PINNED_VERSION = 0.176.1` |
| Import after writing a matching-header `.pyc` whose code ends with `PINNED_VERSION = 'PLANTED'` | `PLANTED` |
| Same, with `PYTHONDONTWRITEBYTECODE=1` | `PLANTED` |
| Same, with `python -B` | `PLANTED` |
| Same, with `PYTHONPYCACHEPREFIX` set to an empty directory | `0.176.1` |
| The same file run as a script | compiled from source |

Consequences:
- After Phase 2 the `__pycache__` directory is gitignored, so a planted or stale emitter `.pyc` is invisible to `git status` and to the guard.
- The in-process evidence would run against that bytecode, not the reviewed source. Affected:
  - verification order (the only killer of M8 and M9);
  - no-git-process-on-refusal;
  - class-rule refusal;
  - `class_sets`;
  - the pinned-class partition;
  - the `resolve_base` and `files_touched` direct calls.
- The test modules themselves are also imported, so the same applies to them.
- The production SSDF line is not affected, because it is a script path. What fails is the plan's stated basis for D4's test and mutation evidence, and for the safety of the ignore rule.

**Required next action**: Governor amends LD15, the boundaries and the `.gitignore` rationale so the claim covers only what holds: the emitter run as a script, and the binding module everywhere. Then do one of the following:
- (a) Require every test and mutation command (CI Commands, D4, the red run, the implement record and the seal judge's replay) to run with `PYTHONPYCACHEPREFIX` set to a fresh, empty temporary directory, so no `__pycache__` beside the sources is read. Record that in the committed summaries.
- (b) Or have the test modules load the emitter from source bytes, the way the emitter loads the binding module, and state how the test modules themselves are protected.

Then re-run `/qor-audit`.

### Audit passes

| Pass | Result |
|---|---|
| Prompt injection | clean (exit 0) |
| Version applicability | governance, version-not-applicable |
| Security (L3) | no auth surface or stubs; L2 correct |
| OWASP | A03 and A04 clean; A08: the production loader is fixed (V7 closed); the test-harness loader claim is false (V8, filed as infrastructure-mismatch because the defect is the claim and the evidence basis, not the runtime line) |
| Ghost UI | not applicable |
| Section 4 Razor | budgets unchanged and plausible |
| Self-application | "never execute unreviewed code for the guard". Applied to the plan, the claim must cover the code that produces its own evidence (V8) |
| Test functionality | 27 behavioural tests; M1-M18 each mapped; planted-bytecode test non-vacuous |
| Dependency | standard library only |
| Macro architecture | unchanged, sound |
| Infrastructure alignment | LD1-LD14 as before; LD15 second half false for imports (V8); lane facts and merge-tree conflicts reproduce |
| Feature test coverage | exempt |
| Filter-stage ordering | topological |
| Orphan detection | none |
| Documentation drift | none |
| Lints | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` exit 0; `gate_schema_freeze_lint` 0; `plan_grep_lint` the same 11 false positives |
| Boundary | 39 branch-changed files; added files 0; META_LEDGER 26/26 and SHADOW_GENOME 4/4 against base; no owner identifiers in `git diff 2c92bfba 6c47a049` |

### Notes (non-blocking)

- **N1**: Implementation obligation. `_run` must pass the emitter's `_git` to the binding checks by a global lookup at call time, so that `mock.patch.object(E, "_git")` reaches them. A `Refusal` cannot be pickled (unregistered module). That is acceptable because nothing pickles it.
- **N2**: In the planted-bytecode test, the in-process control loads the copied binding with `spec_from_file_location`. It must not register the copy in `sys.modules`, or a later in-process import in the same run could pick it up.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Required next action

Governor: amend the plan for V8 (plan text only), write a new plan gate, and re-run `/qor-audit` as iteration 4.
