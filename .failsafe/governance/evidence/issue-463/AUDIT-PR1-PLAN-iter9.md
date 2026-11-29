# AUDIT REPORT

**Tribunal Date**: 2026-11-29T18:01:24Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 9, sha256 1b275fe66db8c7ac432a6433cbce234e36907e178b85b8d6ea37f54bafa6efcf)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter9.json`. That file is byte-identical to `plan.json`, with `iteration` 9, `source_revision` 97ed1889 and `supersedes_plan_sha256` 3c74e45c.... The plan was committed at 3ab14692 and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `3ab14692`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter8.md` (VETO V42 and V43, notes N36-N40; ledger #1023; SG #365). Iteration 8 is preserved at `pr1-plan-iter8.md`, and I diffed it against iteration 9.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. `should_run_adversarial_mode()` is false and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `af6088a0...`).
**Tooling**:
- qor-logic 0.176.1, installed and unmodified (host CPython 3.11).
- `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.
- Host Node v24.19.0.
- Scratch work is in scratchpad `judge463-pr1-iter9`:
  - `rt/` is a copy of the real pinned win32-x64 interpreter (archive `ae1f5a86...`, extracted by the iteration-8 audit) with the host's `qor` 0.176.1 and its dependencies copied into `Lib/site-packages`.
  - `tools/mkqorlogic.py` builds a `qor-logic.exe` to the LD11 shape from the pinned `t64.exe` (sha256 `81a618f2...`, re-verified).
  - `tools/step11.cjs` drives the new step 11 from Node `spawnSync`, with shell controls.
  - `tools/zipmodes.cjs` reads zip external attributes and the launcher's stub-length prefix digest.
  - The logs are `step0.log`, `lints.log`, `step11-real.log` and `zipmodes.log`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 9 answers V42 and V43 with two seams:
- `probeRuntime({ source, target, stub, spawn })`, where step 13 checks the stub by prefix digest and reads POSIX modes from VSIX zip entries;
- `checkFixtureDrift`, which runs only when `buildRuntime` is given `fixtureCheck`.

I measured on this win32 host:
- The stub prefix rule works on the real launcher.
- Zip external attributes give `0755` and `0644` on win32.
- The new step-11 arguments pass through both real launchers verbatim.
- `qor-logic --version -- <args>` exits 0 under 0.176.1 argparse.
- Both injection arguments create `SENTINEL` when a shell does parse them, so the sentinel check is no longer vacuous.

V43, N36-N39 and most of V42 are closed, and nothing earlier regressed.

Two defects remain. Both are again a mismatch between a check and the data or hosts that its tests can supply.

- **V44 (V42 partly open).**
  - T1.15's new case, "a POSIX-target runtime directory probed on win32 (`embedded-runtime-probe-host-mismatch`)", cannot be produced on a non-win32 host. The probe signature has no host input. `test:node` runs on `ubuntu-24.04` through `test:all` (`pr-full-test.yml:29`, `release.yml`). The plan does not declare the case host-conditional, which the iteration-8 correction required.
  - Step 13 for a POSIX target reads modes only from "its VSIX zip entry ... never from the host filesystem". The probe also accepts a runtime directory, and the refusal covers only win32 hosts. So for a POSIX-target directory on a POSIX host, step 13 has no declared source for modes.
- **V45 (the fixture check rejects every real build).**
  - `fixtureDir` is the committed `src/test/fixtures/qor-logic-0.176.1/`, which holds the dist-info directory plus `SOURCE.json`.
  - `checkFixtureDrift` "compares each fixture file with its member in the pinned wheel".
  - T1.17 requires that "a fixture file missing from the wheel" rejects.
  - `SOURCE.json` is a fixture file with no wheel member. As specified, every `package-target.cjs --with-runtime` build therefore fails with `embedded-runtime-fixture-drift` naming `SOURCE.json`, including the local win32-x64 real-artifact check and the qualification `package-all` job (D4).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Merkle validation at session start | `verify-ledger --post-anchor --boundary 382` clean before any write (head #1023 `4dda81ee...`) |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter9.json`; `plan_sha256` equals the target sha |
| Plan path | passed explicitly (argv-only); the branch is not a phase branch |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false (hash 1b275fe6...) |
| 0.5 cycle-count / session-total | both None (`.qor/session/2026-11-29T1625-7fd869/escalation_suppressed` = `2026-11-29T17:42:47Z`; owner override PSG `6d4bb3c2...`, owner decision 11; not re-litigated) |
| 0.6 lints | identical to iteration 8 (below) |
| 0.7 spec-delta | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` on the plan: rc 0, no hit. The 4 WARNs across the four files are historical META_LEDGER code spans. |
| Version applicability | checked by hand. The latest tag `v6.0.13` and `package.json` 6.0.13 agree, and this is a feature change toward v6.1.0. |

Step 0.6 lint results:
- **No findings.** `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`.
- **No unjustified schema.** `gate_schema_freeze_lint` reports 0 unjustified.
- **No entry without an enforcer.** `sg_closure_lint` reports 40 entries and 0 without an enforcer.
- **Carried WARNs (N1).** `plan_grep_lint` reports the same 12 WARNs.
- **Unrelated WARN.** `ci_coverage_lint` reports 1 WARN (oss-sast semgrep).
- **Pre-existing, repository-wide.**
  - `workspace_fragility_check` is high.
  - `plan_live_progress_lint` reports 19 findings, all in existing UI templates.
  - `publication_boundary_lint` reports 600 findings, 0 of them in the plan.

### Empirical verification performed by the Judge

#### Diff against iteration 8

The diff has these hunks:
- the iteration line and the new iteration-8 history block;
- LD6 (the cache and offline sentence added);
- LD11 (`-c` with `exec`);
- LD14 (step 11 arguments and the `qor-logic --version --` run, step 13 rewritten, the new signature and the host-mismatch refusal);
- LD17 (the `fixtureCheck` wording);
- the `build-runtime.cjs` Affected Files row;
- Changes (the `fixtureCheck` step);
- T1.17 and T1.15 (11) and (13).

LD1-LD5, LD7-LD10, LD12, LD13, LD15, LD16, LD18, the owner decisions, D1-D4, the Feature Inventory and the CI Commands are byte-unchanged.

#### Question 1: the probe seam on the real runtime (`zipmodes.log`)

- **Stub prefix.** The real LD11-shaped `qor-logic.exe` is 108525 bytes. The sha256 of its first 108032 bytes (the pinned `t64.exe` length) is `81a618f21cb8...ae06b7`, the pinned stub digest. The rule "sha256 of the first `stub.length` bytes equals `stub.sha256`" therefore identifies the pinned stub. With a fake `{ length, sha256 }` it can be driven by a small fixture on any host.
- **POSIX modes from zip entries.** I wrote a fixture zip with `create_system` 3 and external attributes `0100755` and `0100644`. A Node central-directory reader on win32 reads back `755` and `644`. T1.15's "POSIX-target fixture VSIX whose launcher entry carries mode `0644`" is producible on win32, and so is a `0755` pass case.
- **The host-mismatch refusal.** The refusal fires only for a POSIX-target runtime directory on a win32 host. `probeRuntime({ source, target, stub, spawn })` has no host or platform input, so the refusal must read `process.platform`. On a Linux or macOS host the same call does not refuse (V44).

#### Question 2: feasibility of every T1.15 case

| Case | win32 | ubuntu-24.04 (`test:all` -> `test:node`) |
|---|---|---|
| (1)-(9), (11), (12) through the injected `spawn` | feasible | feasible |
| (10) a new file under `runtime/` | feasible (the stand-in writes one) | feasible |
| (11) the `SENTINEL` present | feasible (the stand-in creates it in the spawn `cwd`) | feasible |
| (13) a `.cmd` under `runtime/` | feasible | feasible |
| (13) Windows launcher with a wrong fake-stub prefix | feasible | feasible |
| (13) POSIX VSIX with a `0644` entry | feasible (measured) | feasible |
| (13) POSIX runtime directory probed on win32 -> `embedded-runtime-probe-host-mismatch` | feasible | **not producible**: no host seam, and the case is not declared host-conditional (V44) |
| well-behaved fixture, 13 steps all `ok` | feasible as a Windows-target fixture or a POSIX-target VSIX | feasible |

`test:node` runs on Linux. `package.json:828` has `"test:all": "... && npm run test:node && ..."`, run by `pr-full-test.yml` (`runs-on: ubuntu-24.04`, :29, :48) and by `release.yml:85`. D4's "T1.15 ... pass in `test:node`" therefore has to hold on Linux as well.

#### Question 3: `checkFixtureDrift`, `fixtureCheck` and T1.17

- **The seam.** `buildRuntime` runs the comparison only when given `fixtureCheck`, and only `package-target.cjs --with-runtime` passes it. The fixture build tests omit it, and T1.17 drives `checkFixtureDrift` directly. That answers V43's seam requirement. T1.17's spy case and its "rejects on drift before writing `outDir`" case are feasible with a fixture lock whose qor-wheel digest matches the fixture wheel, because the comparison runs after the input-digest step and before extraction.
- **The fixture set includes `SOURCE.json` (V45).**
  - Affected Files: "`src/test/fixtures/qor-logic-0.176.1/` - NEW: the complete `qor_logic-0.176.1.dist-info/` directory byte-identical to the pinned wheel members, plus `SOURCE.json`".
  - Changes: `fixtureCheck` is passed "with the committed `src/test/fixtures/qor-logic-0.176.1/` and its `SOURCE.json`", and `checkFixtureDrift` "compares each fixture file with its member in the pinned wheel".
  - T1.17: "a fixture file missing from the wheel ... reject[s] with `embedded-runtime-fixture-drift` naming the file".

  The pinned wheel has no `SOURCE.json` member. By the plan's own rule, `fixtureDir` therefore always contains a fixture file missing from the wheel, and every real build refuses. The plan says nowhere that `SOURCE.json`, or anything outside `qor_logic-0.176.1.dist-info/`, is excluded from the per-file comparison. The fact that `sourceJson` is passed separately does not exclude it from "each fixture file" under `fixtureDir`.
- **The wheel sha clause.** The wheel's sha256 is compared with `SOURCE.json`. On the real path it is already verified against the lock, so the two must agree, and they do (`dd6eec66...`). The clause is consistent.

#### Question 4: the step-11 injection arguments and `qor-logic --version --` (`step11-real.log`)

These runs used the real pinned interpreter, through LD11-shaped launchers built from the pinned `t64.exe`. Node `spawnSync` used list-form argv, a fresh temp cwd, and `PYTHONPATH` and `PYTHONSTARTUP` set in the parent:

| Run | Result |
|---|---|
| `qor-python -c "import json,sys;print(json.dumps(sys.argv[1:]))" <5 args>` | rc 0; printed `["a b", "x\"&echo pwned>SENTINEL&\"y", "$(touch SENTINEL)", ";rm -rf x", "%PATH%"]`, equal to the input |
| `qor-logic --version` | rc 0 |
| `qor-logic --version -- <the same 5 args>` | rc 0, the same output as `--version` |
| cwd afterwards | empty (no `SENTINEL`) |
| control: `cmd.exe /d /s /c` on the libuv-quoted form `echo "x\"&echo pwned>SENTINEL&\"y"` | **creates `SENTINEL`** |
| control: `sh -c "eval echo '$(touch SENTINEL)'"` | **creates `SENTINEL`** |

The harness prints `0+unknown` because my copy of `qor` has no dist-info. The installed `qor-logic --version -- <args>` prints `qor-logic 0.176.1` with rc 0. In 0.176.1, `_build_parser` registers `--version` with `action="version"`, so argparse exits as soon as it consumes the option. The positionals after `--` are never reached, and the subparsers do not object.

Step 11 is therefore sound. Each injection argument is a real canary for the shell it targets. The `cmd.exe` canary fires only in the quoted form that an MSVCRT-style quoter produces, which is exactly how a `.cmd`/`.bat` shim would receive it. N36 and N37 are closed.

#### Citations re-verified

- `package-all-targets.cjs:34-35` hold the defaults (main). `validate-vsix.cjs` has 298 lines, `release-artifacts.cjs` 249, `release-artifacts-cli.cjs` 90 and `package-target.cjs` 70.
- No stub, wheel or `qor-logic-0.176.1` fixture is committed (`git ls-files` is empty), consistent with all fixtures being NEW.
- The `native-vsix-qualification.yml` smoke legs check out only `FailSafe/extension/scripts` (sparse) and pass the downloaded VSIX path. The real qualification probe therefore always gets a VSIX source, never a directory.
- The pinned `t64.exe` is `81a618f2...` (re-hashed).

### Grounds

**V44 (specification-drift): the step-13 and T1.15 correction for V42 is incomplete. One new T1.15 case cannot run on the Linux `test:node` host, and a POSIX-target directory source has no declared mode source.**

Evidence (plan text):
- T1.15 (13): "a POSIX-target runtime directory probed on win32 (`embedded-runtime-probe-host-mismatch`)".
- LD14: "Probing a POSIX target from a runtime directory on a win32 host refuses with `embedded-runtime-probe-host-mismatch`", with the signature `probeRuntime({ source, target, stub, spawn })`, which has no host input.
- D4: T1.15 passes in `test:node`.
- LD14 step 13: "on POSIX targets each launcher starts with `#!/bin/sh` and its VSIX zip entry's external attributes give mode `0755` (read with `zip-read.cjs`, never from the host filesystem)".
- LD14 CLI: `probe-runtime.cjs <runtime dir | vsix>`.
- Iteration-8 V42 required correction 3: "Make any host-conditional case explicit".

Evidence (repository):
- `test:node` runs on `ubuntu-24.04` through `test:all` (`package.json:828`; `pr-full-test.yml:29`, :48; `release.yml:85`).

Consequences:
1. On a non-win32 host, the host-mismatch case either fails, or passes only if the test skips it, and the plan declares no such condition.
2. For a POSIX-target runtime directory on a POSIX host, the probe accepts the source, but step 13 has no zip entry to read and is barred from the filesystem. Step 13 is therefore undefined for one of the two declared source kinds.

Required correction (plan text only):
1. Either declare the host-mismatch case host-conditional, run on win32 only and named as such in T1.15, or add a declared host seam to `probeRuntime` that the CLI never sets.
2. State what step 13 reads for a POSIX-target directory source on a POSIX host, for example the normalized filesystem mode on POSIX hosts as step 10 does. Otherwise refuse directory sources for POSIX targets on every host, and say so.

**V45 (specification-drift): as specified, `checkFixtureDrift` rejects every real build, because the committed `fixtureDir` contains `SOURCE.json`, which has no wheel member.**

Evidence (plan text):
- Affected Files: `src/test/fixtures/qor-logic-0.176.1/` holds "the complete `qor_logic-0.176.1.dist-info/` directory ... plus `SOURCE.json`".
- Changes: `package-target.cjs --with-runtime` always passes `fixtureCheck` "with the committed `src/test/fixtures/qor-logic-0.176.1/` and its `SOURCE.json`", and `checkFixtureDrift` "compares each fixture file with its member in the pinned wheel".
- T1.17: "a fixture file missing from the wheel ... reject[s] with `embedded-runtime-fixture-drift` naming the file".
- D4: "the real win32-x64 VSIX builds, validates and passes all 13 probe steps locally at the exact head"; the qualification run builds every target.

Consequence: `SOURCE.json` is a file under `fixtureDir` with no member in the pinned wheel. Every real `--with-runtime` build therefore refuses with `embedded-runtime-fixture-drift` naming `SOURCE.json`. That contradicts D4, LD4's reproducibility run and the qualification `package-all` job. T1.17 on fixtures would not reveal it unless its fixture directory also carried a `SOURCE.json` file.

Required correction (plan text only):
1. State exactly which files under `fixtureDir` are compared, for example every file under `qor_logic-0.176.1.dist-info/` only, with `SOURCE.json` excluded by name.
2. Alternatively, move `SOURCE.json` outside the compared tree, and update the Affected Files row and LD18's `binary` rule to match.
3. Make T1.17's fixture directory include a `SOURCE.json` file, so the test proves the exclusion.

Both grounds are Plan-text grounds. Neither re-opens owner decision 11 or any other owner decision.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V42 | PARTLY CLOSED -> V44 | Stub identification (prefix sha over `stub.length`, default from the lock), the fake-stub seam and POSIX modes from zip entries are declared and feasible (measured). The host-conditional case and the POSIX directory source remain open. |
| V43 | CLOSED | `fixtureCheck` seam; the fixture builds omit it; T1.17 drives `checkFixtureDrift` directly; the wheel-sha clause is consistent on the real path. The new `SOURCE.json` defect is V45. |
| V41, V36-V40 | CLOSED (moot; owner decision 11) | unchanged; no reference to the runner returns |
| V1-V35 | CLOSED, no regression | the LD text they rest on is byte-unchanged, apart from the additive LD6 and LD11 sentences |
| iter-8 N36 | CLOSED | step 11 now runs `qor-logic --version -- <args>`; rc 0 and no sentinel, measured |
| iter-8 N37 | CLOSED | `x"&echo pwned>SENTINEL&"y` and `$(touch SENTINEL)` each create `SENTINEL` under `cmd.exe` (quoted form) and `sh` (measured controls) |
| iter-8 N38 | CLOSED (substance) | LD6 names `.runtime-cache/` and the offline rule. Residue: the iteration-6 history lines naming `FAILSAFE_RUNTIME_OFFLINE` and "the runtime test T1.17" are stale history (carried as N38r). |
| iter-8 N39 | CLOSED | LD11: `-c` with `exec`, scripts and `-m` with `runpy` (matches the measured launcher) |
| iter-8 N40 | CLOSED (accepted by the Governor) | the read-only fixture coupling is stated |
| iter-7 N33-N35 and earlier notes | CLOSED / moot, no regression | unchanged |
| N1, N9, N10, N12, N14, N15, N17, N18, iter-5 N28 residue | carried | not addressed and not blocking |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout-drift, manifest-drift, fixture-drift and host-mismatch fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`/`.bat`, injection canaries measured on the real stub for both launchers. A04: fail-closed. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS on the declared text (N43) |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS on the declared text. T1.15 and T1.17 invoke the unit and assert named reasons; their feasibility is V44 and V45. |
| Feature Test Coverage | PASS |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | **VETO: V44** (the T1.15 case is fixed to win32 while `test:node` runs on `ubuntu-24.04`) |
| Plan-internal consistency | **VETO: V44, V45** (step 13 undefined for a POSIX directory source; `SOURCE.json` under `fixtureDir` against T1.17's missing-member rule and D4) |
| Filter-Stage Ordering | PASS. The fixture check runs after input digests and before extraction, and the LD10 order is unchanged. |
| Orphan Detection | PASS. `checkFixtureDrift` is reached from `buildRuntime` through `package-target.cjs --with-runtime`. |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 10)

1. V44:
   - Declare the host-mismatch case host-conditional, or add a declared host seam.
   - Define step 13's mode source for a POSIX-target directory source on POSIX hosts, or refuse that source.
2. V45:
   - Name exactly which `fixtureDir` files are compared, excluding `SOURCE.json`, or move it out of the compared tree.
   - Make T1.17's fixture directory carry a `SOURCE.json` file, so the test proves the exclusion.

### Non-blocking notes

- N1 (carried): the 12 `plan_grep_lint` WARNs repeat.
- N9, N10, N12, N14, N15, N17, N18 (carried): see `AUDIT-PR1-PLAN-iter2.md`.
- N38r: the iteration-6 history bullets still name `FAILSAFE_RUNTIME_OFFLINE` "defined in LD17" and "the runtime test T1.17". They are history, but stale.
- N41: LD14 defaults `stub` to "the lock's entry for the target" as `{ length, sha256 }`, but LD4's enumeration of the lock still says only "distlib wheel and stub digests". The lock must carry the stub length for the probe to use it on the sparse-checkout legs, which have no download cache.
- N42: the CLI takes only `<runtime dir | vsix>`, while `probeRuntime` requires `target`. The plan does not say where the CLI gets the target: the VSIX's `TargetPlatform`, `MANIFEST.json` `target`, or both cross-checked. Step 13's branch and the default stub depend on it.
- N43: `probe-runtime.cjs` now carries 13 steps, VSIX extraction, the stub and mode reads, the host refusal and a summary inside the 250-line cap. The implement record's measured sizes must show it, or the file must be split.

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

`/qor-implement` is not authorized. The Governor amends the plan text for V44 and V45 and re-runs `/qor-audit` (iteration 10, session `2026-11-29T1625-7fd869`). The escalation remains suppressed by the owner's recorded override. The protected workflow edits still need owner GO at merge.
