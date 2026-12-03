# AUDIT REPORT

**Tribunal Date**: 2026-12-03T17:59:23Z
**Target**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md` (iteration 5, sha256 2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31, committed at `f94f3e7b`; committed blob and working copy have the same digest)
**Plan binding**:
- `.qor/gates/2026-12-03T1705-beec03/plan.json` is byte-identical to `plan-iter5.json`: `iteration: 5`, `plan_sha256` equals the file digest, `supersedes_plan_sha256` is iteration 4 (`c1335f07...`), model_family claude. `check_prior_artifact` found it and it is valid.
- Iteration 3 is preserved as `evidence/issue-699/plan-iter3.md` (`ada82057...`) and iteration 4 as `plan-iter4.md` (`c1335f07...`).
- Ledger #1061 PLAN iteration 4 (chain `c522902a...`) and #1062 PLAN iteration 5 (chain `b9ca01e7...608c`) reproduce from #1060 `25f6518b...` with each plan's digest.
- Iteration 4 was superseded before audit and receives no verdict.
**Baseline**: protected `main@ad94b9dd` (`git ls-remote` unchanged); installed frozen qor-logic 0.176.1.
**Session**: `2026-12-03T1705-beec03`.
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context subagent that wrote neither the plan nor the implementation. It also issued the VETOs at #1057, #1058 and #1060. Solo; `audit_risk_score` returned `option_b_required: false`.
**Step 0**:
- `plan_iteration_status_lint` 0.
- Unchanged-plan short-circuit `should_skip=False`.
- Cycle-count `check` and `check_session_total` both None.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK; `verify-ledger --post-anchor --boundary 382` post-anchor clean.

---

## VERDICT: PASS

---

### Executive Summary

Iteration 5 closes V8, the one remaining ground, in plan text only:
- The no-bytecode claim now covers only what holds: the emitter run as a script, and the binding module on every path.
- New LD16 redirects the bytecode cache for every local test, red-run, mutation and seal-replay command with `-X pycache_prefix=<fresh mktemp directory>`. It hands the same prefix to every emitter child a test starts.
- The production run keeps `python -I`.

I re-tested each point the coordinator raised against this host and found no remaining violation. The recovery is exact (iteration 1). The guard is answerable to the owner's four 17:26 cases (iterations 2-3). All earlier grounds V1-V8 are closed. Guard scope has not grown since iteration 3: iteration 5 adds only the test helper `_xprefix()` and command-line flags.

### V8 closure: verification

**1. Mechanism under `-I`.**
- `python -I -X pycache_prefix="$(mktemp -d)" -c ...` reports `sys.pycache_prefix` set and `sys.flags.safe_path` `True`.
- So the seal-time emitter run keeps the `safe_path` protection from LD15 and still redirects the cache.
- LD16's statement that `-I` ignores `PYTHONPYCACHEPREFIX` matches the frozen interpreter's documented behaviour (`-I` implies `-E`). I did not rely on that variable.

**2. The planted-bytecode test is non-vacuous under the prefix.** Judge probe on a disposable copy:
- The parent ran under `-X pycache_prefix=<fresh>` and wrote a matching-header `.pyc` at `importlib.util.cache_from_source(<copy>/binding.py)`. The prefix directory then contained the planted tree.
- A child started with `[sys.executable, "-X", f"pycache_prefix={sys.pycache_prefix}", ...]` loaded the copy through `spec_from_file_location` and printed `PLANTED`. That is the M18 behaviour, so M18 is killed.
- The same child without `-X` printed `genuine`.
- So `_xprefix()` is exactly what keeps the plant reachable. If a run is started without any prefix, `_xprefix()` returns `[]` and the plant falls beside the copy, where an unprefixed child also reads it. The test is non-vacuous in both modes.
- The parent and child use the identical `sys.pycache_prefix` string, so they compute the same cache path.

**3. No import path reads an unprefixed `__pycache__` beside the repository sources.**
- *unittest parent* (`python -X pycache_prefix=... -m unittest`): every import, including both test modules, the emitter imported as `E`, and the standard library, resolves its cache inside the fresh prefix. Nothing is there, so everything compiles from source. The in-process `main` calls (verification order, no-git-on-refusal, class rule, `class_sets`) therefore run the reviewed source.
- *Emitter children*: `cli()`, the shadow-package and verification-order argv lists, and the planted child all carry `_xprefix()`. The `runpy` child compiles the emitter from source anyway.
- *Mutation copies*: `copytree` with `shutil.ignore_patterns("__pycache__")`, plus a fresh prefix per mutant child. The grandchildren inherit that prefix through `_xprefix()`.
- *Remaining children read no repository bytecode*:
  - The frozen-CLI parity oracle `[sys.executable, "-m", "qor.scripts.ssdf_tagger", ...]` has no `_xprefix()`. It imports only the installed package and the standard library, whose caches live in site-packages and the standard library, not beside repository sources.
  - The shadow-control child imports a shadow package in a temporary directory.
  - Both fall under the trusted interpreter and installation (see N2).
- *Sourceless bytecode*: a sourceless `.pyc` placed directly in `tools/governance/` would be importable by a child that has the script directory on `sys.path`. But `.gitignore` does not ignore `*.pyc` (only `tools/governance/__pycache__/` after Phase 2; `git check-ignore` on `tools/governance/ast.pyc` matches nothing). Such a file is therefore visible as untracked and is refused by the production run's pending-state check. No hidden path opens.
- *Hosted CI*: `git ls-files '*.pyc' '*.pyo'` returns 0 files.

**4. Omitting `-I` in test children does not open a gap that matters.**
- Without `-I`, a test child has its script directory first on `sys.path` and inherits the environment.
- The shadow-package test plants a shadow `qor` package and needs `PYTHONPATH` for that.
- The emitter never imports `qor`, and the recovered test proves a shadow `qor` package cannot change its line.
- A planted `.py` or sourceless `.pyc` in `tools/governance/` is untracked and visible, and the seal-time `-I` run refuses it.
- Environment variables the operator sets fall under the trusted interpreter.
- The production line comes only from the `-I` run.

**5. Path form on Windows.**
- Under Git Bash, `"$(mktemp -d)"` yields `/tmp/tmp.XXXX`. MSYS converts the `pycache_prefix=/tmp/...` argument to the Windows form: the child sees a drive-letter path to `tmp.XXXX` in the user's system temporary directory, which the mktemp call just created empty.
- From PowerShell, `$(mktemp -d)` resolves Git's `mktemp`, but no conversion happens. Python receives `/tmp/tmp.XXXX`, a drive-relative path to a directory that does not exist. That is still a fresh, empty prefix, so it is still effective, but Python creates it outside the system temporary directory (see N1).

### Earlier grounds (all closed)

- **V1-V5** (iteration 1): closed in iteration 2 and unchanged since. Rule (b) for Step 4.6.14 still holds: across 51 branch-changed files, META_LEDGER is 26/26 and SHADOW_GENOME 4/4 against the base, and added files have 0 findings.
- **V6 and V7** (iteration 2): closed in iteration 3 and unchanged. `git merge-tree` against #701, now at `8b16b9a8` (it was `2879055c` when the plan was written; the plan discloses the lane as volatile), reports the same four conflicts. #742 is unchanged at `0694026c` locally and `58a11e2d` pushed.
- **V8** (iteration 3): closed above.
- **N1 and N2** (iteration 3): recorded in the plan as implementation obligations. `_run` must look up the module-global `_git` at call time, and the in-process control must not register its module in `sys.modules`.

### Audit passes

| Pass | Result |
|---|---|
| Prompt injection | clean (exit 0) |
| Version applicability | governance, version-not-applicable |
| Security (L3) | no auth surface, secrets, stubs or bypass; L2 correct |
| OWASP A03/A04/A05/A08 | list-form argv, `shell=False`, `--end-of-options`, pattern-validated arguments, fail-closed refusals; A08: binding module run from source bytes, emitter run as a script, evidence produced under a fresh cache prefix; no deserialization; no secrets |
| Ghost UI | not applicable |
| Section 4 Razor | emitter at most 215 lines (176 now), binding module at most 150, Phase 1 test module at most 245 (223 now, plus `_xprefix` of about 3 lines), new module at most 240; functions at most 40; nesting at most 3; no nested ternary |
| Self-application | "never emit from an unbound source, and never produce evidence from unreviewed code". Applied to the plan, no violation remains |
| Test functionality | 27 tests, all behavioural (subprocess or in-process `main`, asserting exit, stdout, stderr or recorded argv); M1-M18 each have a named killer |
| Dependency | standard library only |
| Macro architecture | consumer-side tool plus stdlib binding module under `tools/governance/`; no `qor` import; one source for the pins |
| Infrastructure alignment | LD1-LD16 reproduce on this host; lane facts disclosed as volatile |
| Feature test coverage | exempt (no `src/`) |
| Filter-stage ordering | pins verified, then repository, prefixes, head, state, plan, base, diff, emit: topological |
| Orphan detection | none |
| Documentation drift | none |
| Lints | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` 0; `gate_schema_freeze_lint` 0; `plan_grep_lint` the same 11 false positives as iterations 1-3 |
| Boundary and identifiers | branch-added files 0 findings; no owner account or name string in `git diff 014987ad f94f3e7b` |

### Notes (non-blocking; carried to implement and substantiate)

- **N1**: An empty `-X pycache_prefix=` value leaves `sys.pycache_prefix` as `None` and the cache unredirected, with no error. Probe: `python -X pycache_prefix="$(false)"` prints `None`. If `mktemp` ever fails, the command silently loses the LD16 protection.
  - LD16 requires the committed summary to record the prefix basename and that it was empty at start, so a missing prefix shows up in the record. The implementer and the seal judge must confirm that before relying on a run.
  - From PowerShell, the unconverted `/tmp/...` path still gives a fresh prefix, but Python creates it at the root of the current drive.
  - Run the LD16 commands from Git Bash as written.
- **N2**: The frozen-CLI parity oracle child and the shadow-control child do not receive `_xprefix()`. Both read only installation, standard-library or temporary-directory bytecode, which falls under the trusted interpreter. LD16's "beside the sources" claim is accurate for them.
- **N3**: Standing Step 7.4 adoption of the emitter stays the owner's explicit decision after native PASS (owner comment 17:13). This PASS authorizes `/qor-implement` for this plan only.
- **N4**: If the README collision with #701 or any other lane changes main before #699 merges, Phase 3 step 5 applies, and nothing from a seal carries over.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Required next action

`/qor-implement` for plan iteration 5 (sha256 `2a13853d...ee31`): Phase 2 tests red first under LD16, then the guard, then Phase 3 records, as specified.
