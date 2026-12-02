# AUDIT REPORT

**Tribunal Date**: 2026-11-29T17:53:02Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 8, sha256 3c74e45c4ef2d0f407d19d69ff554955634b68bcf688d9a9a6d94ac0958a52d3)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter8.json`. That file is byte-identical to `plan.json`, with `iteration` 8, `source_revision` 62d6fc3f and `supersedes_plan_sha256` 5eec1614.... The plan was committed at ee0b22ea and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `ee0b22ea`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter7.md` (VETO V41, notes N33-N35; ledger #1022; SG #364). Iteration 7 is preserved at `pr1-plan-iter7.md`, and I diffed it against iteration 8.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. `should_run_adversarial_mode()` is false and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `9fe4b632...`).
**Tooling**:
- qor-logic 0.176.1, installed and unmodified (host CPython 3.11).
- `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.
- Host Node v24.19.0.
- Scratch work is in scratchpad `judge463-pr1-iter8`:
  - the real pinned win32-x64 archive (sha256 ae1f5a86..., verified) is extracted in `rt-extract/`;
  - `tools/mklauncher.py` builds a `qor-python.exe` launcher to the LD11 shape from the pinned `t64.exe` (sha256 81a618f2..., verified);
  - `tools/steps.cjs` drives probe steps 11 and 12 from Node;
  - the logs are `steps-real.log`, `modes.log` and `lints.log`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 8 implements owner decision 11 by removing the custom `test:runtime` runner. Outside the iteration history, no reference to the removed subsystem remains. The four real-runtime checks become probe steps 11-13 and a build-time fixture comparison. V41 and N33-N35 are moot and closed, and nothing earlier regressed.

I built a launcher to the LD11 shape from the pinned stub and the pinned win32-x64 interpreter. On that real runtime, probe steps 11 and 12 behave exactly as LD14 states.

Two new grounds remain. Both are the same failure class as V41: a check now relies on committed or pinned data, and the locked interface gives the fixture tests no way to supply that data.

- **V42 (step 13 and T1.15 on win32).** T1.15 requires a well-behaved stand-in fixture to pass all 13 steps on every host. `npm run test:node` must report 0 failures on this Windows host (D4). On win32, no stand-in fixture can pass step 13:
  - Node reports mode `0666` for every file on win32 (measured), so a POSIX-target fixture can never show `0755`.
  - A Windows-target fixture's launchers must begin with the pinned `t64.exe` bytes. The plan commits no stub. The probe signature `probeRuntime({ runtimeDir, spawn })` has no input for a lock or stub. The plan also never says how the probe learns which bytes are the pinned stub.
- **V43 (the fixture comparison in `buildRuntime`).** The new comparison is fixed to the committed `src/test/fixtures/qor-logic-0.176.1/` and its `SOURCE.json`, which records the real wheel's sha256. `buildRuntime({target, lock, allowlist, cacheDir, outDir, offline})` has no input for another fixture set. T1.17 says a wheel "whose sha256 differs from `SOURCE.json`" is rejected. So the comparison either rejects every fixture wheel, which breaks every fixture build that must get past it (T1.3, T1.4's prohibited-path case, the manifest-drift case), or it relies on fixture wheels holding the real dist-info byte for byte. The plan states neither.

The Step 0.5 escalation is handled. `cycle_count_escalator.check` and `check_session_total` return None, because the `escalation_suppressed` marker is present. Process Shadow Genome event `6d4bb3c2...` (`orchestration_override`, 2026-11-29T17:42:47Z) records the owner's decline of `/qor-remediate` and the decision to drop the runner. I did not re-litigate it.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter8.json`; `plan_sha256` equals the target sha |
| Plan path | passed explicitly (argv-only); `current_phase_plan_path()` raises `Not on a phase branch` on `feat/463-embedded-governance` |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false |
| 0.5 cycle-count / session-total | both None (`.qor/session/2026-11-29T1625-7fd869/escalation_suppressed` = `2026-11-29T17:42:47Z`; override event `6d4bb3c25081c4a4...` verified in `docs/PROCESS_SHADOW_GENOME.md` line 34, committed at 62d6fc3f) |
| 0.6 lints | see below |
| 0.7 spec-delta (`spec_lint --files <plan> --delta`) | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand. The latest tag `v6.0.13` and `package.json` 6.0.13 agree, and this is a feature change toward v6.1.0. |

Step 0.6 lint results, identical to iteration 7:
- **No findings.** `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`.
- **No unjustified schema.** `gate_schema_freeze_lint` reports 0 unjustified.
- **No entry without an enforcer.** `sg_closure_lint`, with `--doctrine` set to the installed package, reports 40 entries and 0 without an enforcer.
- **Carried WARNs (N1).** `plan_grep_lint` reports the same 12 WARNs.
- **Unrelated WARN.** `ci_coverage_lint` reports 1 WARN (oss-sast semgrep).
- **Pre-existing, repository-wide.**
  - `workspace_fragility_check` is high.
  - `plan_live_progress_lint` reports 19 findings, all in existing UI templates.
  - `publication_boundary_lint` reports 600 findings, 0 of them in the plan.

### Empirical verification performed by the Judge

#### Diff against iteration 7

The diff has these hunks:
- the iteration line and the new iteration-7 history block;
- owner decision 11;
- LD12 (the `integration-contracts.test.cjs` exemption removed);
- LD14 (steps 11-13, the per-step lines and the JSON summary);
- LD17 (rewritten as a statement of where real-runtime evidence comes from);
- Affected Files: seven test or helper rows and two script rows removed, the `package.json` row removed, and the `.gitignore` row annotated;
- Changes: the fixture-drift step added to `build-runtime.cjs`;
- T1.17 moved to `embeddedRuntimeBuild.test.cjs`, T1.15 extended, T1.16 and the `embeddedRuntimeReal` block removed;
- the real-artifact checks, D4, the Feature Inventory (FX1003 and two rows removed) and the CI Commands.

LD1-LD11, LD13, LD15, LD16, LD18 and every other test are byte-unchanged.

#### Question 1: is the removal complete?

I grepped plan lines 94-230 (everything after the history and owner decisions) for:
- the removed names: `test:runtime`, `run-runtime-tests`, `.runtime.cjs`, `runtimeAssertions`, `recordRuntimeAssertion`, `runtime-expected`;
- the discovery and contract changes: `test-file-discovery`, `featureStateProblems`, `integration-contracts`, `FX1003`;
- the removed tests: `T1.6`, `T1.10`, `T1.16`, `T1.21`;
- the removed environment and fixtures: `FAILSAFE_TEST_RUNTIME`, `FAILSAFE_RUNTIME_OFFLINE`, `runtimeRunnerContract`, `embeddedRuntimeReal`, `NODE_TEST_CONTEXT`.

The only hits are the substring `-runtime.cjs` in `probe-runtime.cjs` and `validate-runtime.cjs`. The removed names appear only in the iteration history, as history. The removal is complete. Two pieces of residue are noted as N38.

#### Question 2a: probe steps 11 and 12 on the real pinned runtime (win32-x64, `steps-real.log`)

I built a `qor-python.exe` to the LD11 shape:
- the pinned `t64.exe` (108032 bytes);
- then the shebang `#!<launcher_dir>\..\python.exe -I -B`;
- then a stored zip with a fixed timestamp, holding a `__main__.py` that removes every `PYTHON*` variable, sets the four LD7 values and dispatches `-c`/`-m`/script.

Node `spawnSync` ran it with list-form argv, from a fresh temp cwd, with `PYTHONPATH`, `PYTHONSTARTUP` and `PYTHONHOME` set in the parent:

| Step | Result |
|---|---|
| 11 | exit 0; stdout `["a b", "x\"&echo INJECTED3&\"y", ";rm -rf x", "$(id)", "%PATH%"]`, equal to the input list; no `INJECTED3` line; cwd empty afterwards |
| 12 | exit 0; `[1, 1, [PYTHONDONTWRITEBYTECODE=1, PYTHONIOENCODING=utf-8, PYTHONNOUSERSITE=1, PYTHONSAFEPATH=1]]`, exactly the four values even with the polluted parent environment |
| `<launcher_dir>` | resolves: `sys.executable` is `<rt>\python.exe`, and `sys.path` is the launcher zip, `python311.zip`, `DLLs`, `Lib`, the root and `site-packages` (no cwd) |
| 13 | the launcher's first 108032 bytes are the pinned stub. The stub's PE image ends exactly at its file size (108032), with no certificate directory, so a probe could find the overlay by parsing the PE headers. |

Steps 11-12 are feasible on the real runtime and prove what T1.6 proved for argument passing and isolation. The POSIX shape (`"$@"` through `sh`) is standard and could not be measured on this host. N36 records the narrower scope: steps 11-12 exercise only `qor-python`.

#### Question 2b: steps 11-13 with a stand-in runtime on win32, as T1.15 needs (`modes.log`)

- **Steps 11-12 are feasible.** The injected `spawn` returns the directed stdout, so every listed failure case and the pass case can be built on any host.
- **Step 13, POSIX branch: infeasible on win32.** I `chmodSync`-ed a file to `0755` and another to `0644`, and `fs.statSync(...).mode & 0o777` reported `666` for both. Only the write bit survives (`0444` read back as `444`). Consequences:
  - `normalizeMode(0o666)` gives `0644`;
  - a POSIX-target well-behaved fixture fails step 13 on win32;
  - T1.15's "POSIX launcher with mode `0644`" failure case cannot be told apart from the pass case.

  LD5 restricts mode comparison to POSIX hosts ("never on Windows"), but step 13 states no host condition, and T1.15 declares no host-conditional case.
- **Step 13, Windows branch: infeasible as declared.** The well-behaved fixture's launchers must "begin with the pinned distlib stub bytes":
  - T1.15 calls its launchers "small Node scripts".
  - No stub file is committed: `git ls-files | grep -iE 't64|distlib|\.whl$'` is empty, and the declared `scripts/embedded-runtime/fixtures/` holds only ledger chains, a workspace and a plan.
  - `probeRuntime({ runtimeDir, spawn })` takes no lock or stub, so the test cannot point the probe at fixture stub bytes.
  - LD4's lock records the stub digest but no length, and LD14 does not say how the probe finds where the stub ends.

  On this host, pip 26.3 vendors a `t64.exe` with the pinned digest, but the plan declares no such source and CI images make no such guarantee.
- **Result.** On win32, no stand-in fixture passes all 13 steps, so T1.15's pass case, and with it D4's "`npm run test:node` 0 failures" on this host, cannot be met as written (V42).

#### Question 2c: the `buildRuntime` fixture-drift comparison and T1.17

- **What the plan says.**
  - Changes: "compare each committed file under `src/test/fixtures/qor-logic-0.176.1/` with its member in the pinned wheel and its `SOURCE.json` digests (`embedded-runtime-fixture-drift`)". This step runs after allowlist selection and before extraction, LD8, launchers, LD9 and the manifest.
  - `SOURCE.json` holds the "wheel name, sha256, member sha256s" of the real wheel (`dd6eec66...`).
  - T1.17: "a fixture wheel whose member differs from the committed fixture copy (or whose sha256 differs from `SOURCE.json`) makes `buildRuntime` reject ...; identical fixtures pass".
  - `embeddedRuntimeBuild.test.cjs` runs on "fixture archives and wheels in a temp dir, no network".
  - The signature `buildRuntime({target, lock, allowlist, cacheDir, outDir, offline})` has no fixture-directory input, and the real wheel is not committed (verified).
- **First reading: the wheel sha256 is checked against `SOURCE.json`.** No fixture wheel can have the real wheel's sha256, so every fixture build stops at `embedded-runtime-fixture-drift`. That includes:
  - T1.17's own "identical fixtures pass";
  - T1.3's reproducible builds and its `embedded-runtime-manifest-drift` case;
  - T1.4's `embedded-runtime-prohibited-path` case;
  - any SBOM or launcher assertion made on built output.

  Those tests then fail, or pass for the wrong reason.
- **Second reading: only members are compared.** Every fixture wheel in every build test must then carry the complete real `qor_logic-0.176.1.dist-info/` byte for byte. The plan does not say so. Under this reading, the parenthetical wheel-sha clause in T1.17 has no counterpart in `buildRuntime`.
- **Result.** Either way, the comparison's input is a fixed committed artifact with no declared seam, and T1.17's text contradicts the other fixture builds (V43).
- **Equivalence with the removed T1.17 on the real path.** On the real path, the new check does what the removed real-runtime T1.17 did. It runs inside `package-target.cjs win32-x64 --with-runtime` against the real wheel, locally at the head and in the qualification `package-all` job (full checkout on `ubuntu-24.04`, `native-vsix-qualification.yml:27-48`). The defect is only in the test-time contract.

#### Question 2d: LD17

LD17 now states only where real-runtime evidence comes from:
- the local probe on the real win32-x64 VSIX at the exact head, cited in the records;
- the 8 qualification legs;
- T1.15;
- the build-time fixture comparison.

It declares no unit and no new behavior, and it is consistent with LD14, D4 and the CI Commands. Its claim that "each probe step's failure detection is unit-tested with stand-in runtimes (T1.15)" is subject to V42 for step 13 on win32.

#### Coverage of the removed tests

| Removed | What it proved | Replacement | Equivalent? |
|---|---|---|---|
| T1.6 (arguments) | `a b`, `x"&echo INJECTED3&"y`, `;rm -rf x`, `$(id)` and `%PATH%` arrive verbatim, with no second command | step 11 | yes, measured on the real runtime (for `qor-python`; N36) |
| T1.6 (isolation) | `-I -B` and exactly the LD7 environment | step 12, plus steps 8-10 for the `qor-logic` children | yes, measured (N36) |
| T1.6 (shape) | Windows stub prefix and no `.cmd`/`.bat` | step 13 | real runtime: yes. Stand-in on win32: V42 |
| T1.10 | a planted `qor/` never loads, and no bytecode is written | steps 8, 9 and 10 (unchanged) | yes |
| T1.17 | committed fixtures equal the pinned wheel; the built tree has no LD9 match | `buildRuntime` fixture-drift on every real build; LD9 refusal in `buildRuntime` and LD10 in `validate-vsix.cjs --require-runtime` on the real VSIX | real path: yes. Test-time contract: V43 |
| T1.21 | the probe passes on the host runtime | the CI Commands and D4: the 13 step lines and the JSON summary from the real win32-x64 VSIX at the exact head, cited in the records | yes |

#### Citations re-verified

- `validate-vsix.cjs` has 298 lines, with `assertVsixUnderCeiling` at :256. `release-artifacts.cjs` has 249 lines and `release-artifacts-cli.cjs` 90, with `publishReleaseCommand` at :27 and the table entry at :83. `package-all-targets.cjs:34-35` holds the defaults. All are correct.
- FX911, FX950 and FX974 exist in `docs/FEATURE_INDEX.md`. FX1003 exists and is no longer touched, which is correct.
- `native-vsix-qualification.yml` has `package-all` on `ubuntu-24.04` with a full checkout and `npm ci` (:27-48), and `smoke` legs with `sparse-checkout: FailSafe/extension/scripts` (:132). This is consistent with LD16 and with the fixture comparison running in the packaging job.
- The pinned inputs are re-verified byte for byte: archive `ae1f5a86...`, `t64.exe` `81a618f2...` and the distlib wheel `cf09d55b...`.
- The PSG override event `6d4bb3c2...` is present and committed.

### Grounds

**V42 (specification-drift): step 13 and T1.15 cannot be met by a stand-in runtime on win32, and the probe has no declared source for the pinned stub bytes.**

Evidence:
- **Plan text.**
  - LD14 step 13: "on Windows targets each launcher begins with the pinned distlib stub bytes and no `.cmd` or `.bat` exists under `runtime/`, and on POSIX targets each launcher is an `sh` script with mode `0755`".
  - LD14 signature: `probeRuntime({ runtimeDir, spawn })`.
  - T1.15 heading: "fixture runtimes whose interpreter and launchers are small Node scripts".
  - T1.15 cases: "a Windows launcher whose first bytes differ from the pinned stub, and a POSIX launcher with mode `0644`; a well-behaved fixture passes every step and its summary lists 13 steps, all `ok`".
  - D4: T1.15 passes in `test:node`, with `npm run test:node` 0 failures (run locally on this Windows host).
  - LD5: modes are compared "only when `checkModes` is true (POSIX hosts only)".
- **Measured.** On win32, Node reports `0666` for files chmod-ed `0755` and `0644`, so `normalizeMode` yields `0644` for both. A POSIX-target fixture therefore fails step 13, and the `0644` case cannot be produced.
- **No stub bytes.** A Windows-target fixture needs launchers whose prefix is the pinned stub, which the plan does not commit. A "small Node script" cannot have that prefix, and neither the probe signature nor the declared fixtures supply the stub.
- **Undeclared comparison.** The plan never states how the probe identifies "the pinned distlib stub bytes": which lock field, which length, and what happens on the arm64 leg.

Required correction (plan text only):
1. State how step 13 identifies the pinned stub. For example, a lock field with the stub length, or the PE overlay offset compared against the lock's stub sha256. Also state where the probe reads the lock.
2. State where step 13 reads POSIX modes and on which hosts it checks them. That could be the filesystem on POSIX hosts only, as for step 10, or the VSIX entry modes or the manifest.
3. Declare how T1.15 builds a well-behaved fixture that passes all 13 steps on win32 and on POSIX hosts. Options include a declared seam such as an injected expected-stub input, which the CLI never sets, or a committed, declared and licensed stub fixture under LD18. Make any host-conditional case explicit. Do not weaken the real run.

**V43 (specification-drift): the new `buildRuntime` fixture comparison is fixed to the committed `src/test/fixtures/qor-logic-0.176.1/` and its `SOURCE.json`, with no seam, and T1.17's wheel-sha clause contradicts every other fixture build.**

Evidence:
- **Plan text.** It is quoted under Question 2c above:
  - the Changes step;
  - T1.17's "(or whose sha256 differs from `SOURCE.json`)" and "identical fixtures pass";
  - `embeddedRuntimeBuild.test.cjs` "fixture archives and wheels ..., no network";
  - the unchanged signature `buildRuntime({target, lock, allowlist, cacheDir, outDir, offline})`;
  - `SOURCE.json` holding the real wheel's sha256.
- **The two readings.** If the wheel sha256 is compared with `SOURCE.json`, no fixture wheel can pass, and T1.3, T1.4's prohibited-path case and T1.17's positive case fail. Those builds must get past the comparison, which comes before extraction, LD9 and the manifest. If only members are compared, every fixture wheel must embed the real dist-info byte for byte, which the plan does not state, and T1.17's wheel-sha clause has no implementation.

Required correction (plan text only):
1. State exactly what the fixture comparison checks:
   - the members only;
   - the lock's qor wheel digest against `SOURCE.json`;
   - or both.
2. Declare how fixture builds satisfy it. Either every fixture wheel embeds the committed dist-info, said explicitly, or there is a declared seam, such as a fixture-directory input that the CLI always sets to the committed path.
3. Make T1.17's positive and negative cases consistent with that rule and with T1.3 and T1.4.

Both grounds are Plan-text grounds, and neither re-opens owner decision 11. The removal is sound. These are defects in how its two replacements are specified.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18, V23, V25, V27-V35 | CLOSED, no regression | LD1-LD11, LD13, LD15, LD16 and LD18 are unchanged; LD12's validate-vsix exemption is unchanged |
| V36 | CLOSED (moot) | `featureStateProblems` is no longer moved or split; `integration-contracts.test.cjs` is untouched |
| V37-V40 | CLOSED (moot; owner decision 11) | the runner, lock override, `NODE_TEST_CONTEXT` handling, evidence file and expectation list no longer exist; no residual reference remains |
| V41 | CLOSED (moot; owner decision 11) | the expectation list and `runRuntimeTests` are removed; the override is recorded as PSG `6d4bb3c2...` |
| iter-7 N33, N34, N35 | CLOSED (moot) | the evidence helper is removed |
| iter-6 N30-N32, iter-5 N27-N29, iter-4 N24-N26, iter-3 N19-N23 | CLOSED, no regression | unchanged, or moot where they concerned the runner (N26, N29) |
| N1, N9, N10, N12, N14, N15, N17, N18 | carried | not addressed and not blocking |
| iter-5 N28 residue | carried | T1.24's trailing clause, text only |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout-drift, manifest-drift and fixture-drift fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv and no `.cmd`, measured on the real stub with Node `spawnSync`. A04: fail-closed. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS on the declared text. `probe-runtime.cjs` now carries 13 steps, VSIX extraction and a summary inside the 250-line cap (N39). |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS on the declared text. T1.15 and T1.17 invoke the unit and assert named reasons; their feasibility is V42 and V43. |
| Feature Test Coverage | PASS. The probe row names the three launcher steps; the build row names fixture-drift. |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS. The release build now reads `src/test/fixtures/` (N40, advisory). |
| Infrastructure Alignment | **VETO: V42** (no declared source for the pinned stub bytes or for POSIX modes on win32) |
| Plan-internal consistency | **VETO: V42, V43** (T1.15's pass case against step 13 on win32; T1.17's wheel-sha clause against T1.3 and T1.4 and the seamless comparison) |
| Filter-Stage Ordering | PASS. The fixture comparison runs after digest verification and before extraction. That ordering is why V43 bites the later-stage tests. |
| Orphan Detection | PASS. Every remaining NEW file is reached from `test:node`, `npm test`, `package-target.cjs`, `validate-vsix.cjs`, `release-artifacts-cli.cjs` or the qualification workflow. |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 9)

1. V42:
   - Declare how step 13 identifies the pinned stub and where it reads POSIX modes, and on which hosts.
   - Declare how T1.15's pass fixture satisfies step 13 on win32 and POSIX hosts, through a seam the real run cannot use or through a declared committed stub fixture.
2. V43:
   - Declare exactly what the fixture comparison checks and how fixture builds satisfy it, either fixture wheels embedding the committed dist-info or a declared fixture-directory input.
   - Reconcile T1.17's wheel-sha clause with T1.3 and T1.4.

### Non-blocking notes

- N1 (carried): the 12 `plan_grep_lint` WARNs repeat.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N36: steps 11-12 exercise only `qor-python`. The `qor-logic` launcher's environment is covered indirectly: a missing `PYTHONSAFEPATH` in a child trips step 9, and missing bytecode suppression trips step 10. Its own first-process flags are not printed. On Windows both launchers share one shebang. On POSIX they are two templates.
- N37: step 11's "sentinel file the injected commands would create" is vacuous, because none of the five arguments creates a file (`echo`, `rm`, `id`). The stdout-equality check is what proves no re-parse, and it does (measured). This wording is carried from the removed T1.6.
- N38: residue of the removal.
  - The `.gitignore` row is now the only place that names `.runtime-cache/` as the cache `package-target.cjs --with-runtime` uses. LD6 names no cache directory or offline behavior for that CLI.
  - `FAILSAFE_RUNTIME_OFFLINE` is gone. The iteration-1 history line "N6 -> `FAILSAFE_RUNTIME_OFFLINE` defined in LD17" and "the built-tree guardrail check moves to the runtime test T1.17" no longer describe the plan. They are history, but stale.
- N39: LD11 says `__main__.py` runs `-c` "with `runpy`", but `runpy` has no `-c` entry point. The measured prototype uses `exec` for `-c`. This is wording only.
- N40: making `buildRuntime` read `src/test/fixtures/` makes the release and qualification packaging depend on a test-fixture directory. That is consistent with full checkouts today, but it couples the two.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

`/qor-implement` is not authorized. The Governor amends the plan text for V42 and V43 and re-runs `/qor-audit` (iteration 9, session `2026-11-29T1625-7fd869`). The escalation remains suppressed by the owner's recorded override. The protected workflow edits still need owner GO at merge.
