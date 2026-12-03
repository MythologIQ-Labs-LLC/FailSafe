# AUDIT REPORT

**Tribunal Date**: 2026-11-29T16:36:53Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 1, sha256 1099943f1d179f797ff2e43e034c4833340675fbcd5979db439e214f0b48d836)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter1.json`, which is byte-identical to `plan.json` (`source_revision` 5f2dbeee). The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `0fbc9c86`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore` is empty, so every file cited below is the protected-main file.
**Session**: `2026-11-29T1625-7fd869` (new session for the split PR-1 plan)
**Parent**: program plan `plan-v610-463-embedded-governance.md` iteration 6 (sha256 b438aed5...), audits `AUDIT-PLAN-iter1.md` to `AUDIT-PLAN-iter6.md` (V1-V31; ledger #1010-#1015; SG #352-#357). Owner decision 10 and the override event `a746c731...` are in `docs/PROCESS_SHADOW_GENOME.md:33`.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo; a `codex-plugin` capability shortfall was emitted (event `2ba133cd...`).
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-pr1-iter1`. I read the three python-build-standalone archives the iteration-6 auditor downloaded (linux-gnu x64, linux-musl x64, darwin arm64), the cached 0.176.1 wheel and the distlib 0.4.4 wheel. I read them only with stdlib `tarfile`/`zipfile` under `py -3 -I`, from scripts kept in a separate tools directory. Every sha256 matches LD1.

---

## VERDICT: VETO

---

### Executive Summary

The split carries the program plan's Phase-1 decisions faithfully. The LD1 digests are byte-identical to the program plan, and V28-V31 and the listed notes are answered in substance. Checked against the real files:

- `validate-vsix.cjs` now has a defined runtime-free branch.
- The three per-PR callers stay on it.
- LD5's normalization matches the real archive modes.
- The complete 6-file dist-info fixture can support T1.5.
- The T1.15 and T1.18 cases are implementable against `release-artifacts-cli.cjs`.

Three defects remain:

- **V32.** The FX950 row's packaging behavior has no declared test. Its `test_path` is not touched by the plan, and that test stubs out the code the plan changes.
- **V33.** Byte-pinned committed inputs carry no `.gitattributes` rule on a host where `core.autocrlf=true` is set system-wide. T1.17 then fails on this host, and the claimed cross-host reproduction of the lock does not hold.
- **V34.** The standalone plan still cites program-plan locked-decision numbers that it does not define, and a depth that the closed enum does not contain.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter1.json`; `plan_sha256` = target sha |
| Plan path resolution | `governance_helpers.current_phase_plan_path()` raises `Not on a phase branch: 'feat/463-embedded-governance'`, so the plan path was passed explicitly (argv-only, SG-Phase47-A preserved) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false (no prior audit in this session) |
| 0.5 cycle-count / session-total | both None (new session). The program-plan escalation was resolved by the owner override `a746c731...` (owner decision 10), which this audit does not re-litigate. |
| 0.6 lints | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint` all returned rc 0 with no findings. `gate_schema_freeze_lint` found 0 unjustified new schemas. `sg_closure_lint` found 40 entries, all with an enforcer. `plan_grep_lint` gave 12 WARNs; I checked every one by hand (N1). `ci_coverage_lint` gave 1 WARN, the oss-sast semgrep install, which is unrelated. `workspace_fragility_check` reports high (pre-existing). `plan_live_progress_lint` (19) and `publication_boundary_lint` (594) report findings that already exist across the repository; none is in a file this plan creates. |
| 0.7 spec-delta | `spec_lint --delta`: delta-no-sections (no spec delta declared; does not apply) |
| `runtime_contract_walk` | WARN only: the cited `qor.*` modules live in the frozen wheel, not in this repository |
| `prose_test_lint --tests-dir tests --enforce` | does not apply: this repository has no `tests/` directory |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries. The plan has no hit. |
| Version applicability | checked by hand. The latest tag is `v6.0.13` and `package.json` is 6.0.13; this is a feature change toward v6.1.0, above the tag. |

### Empirical verification performed by the Judge

- **Carried decisions.**
  - The LD1 archive digests, sizes, wheel digest and distlib digests are identical to the program plan. The only 64-hex values the program plan has and this plan lacks are its own iteration-1..5 plan hashes.
  - The distlib wheel `cf09d55b...` and its members `t64.exe` `81a618f2...` and `t64-arm.exe` `ebc4c06b...` match.
  - The wheel `dd6eec66...0e31` matches `frozenWheel.ts:12`.
  - Program-plan Phase-2..5 content (embeddedArgv/R2, PATH contribution, trusted-path and dev-mode rules, FX1000, providers, conformance) is dropped. It is named as PR-2..PR-4 in the non-goals and owner decision 10.
- **Citations at `938ed119`**, each reproduced exactly:
  - `frozenWheel.ts:12`; `validate-vsix.cjs:152` and `:256`; `package-all-targets.cjs:34` and `:35`; `vsix-proprietary-guardrails.yml:56-62` (six patterns, `grep -i`); `release.yml` 131/174/227/289.
  - `smoke-packaged-sqlite.cjs:46`; `native-targets.cjs:21`, with zero `require(` and `describeBinaryHeader` exported (:84); `native-vsix-qualification.yml:29`.
  - `docs/ARCHITECTURE_PLAN.md:107` (Razor line); `qor/cli.py:286` in the installed 0.176.1 (`subprocess.run([sys.executable, "-m", target, *args.args])`).
- **Per-PR callers (V28).**
  - `vsix-proprietary-guardrails.yml:43` packages `linux-x64` with no flag and does not validate.
  - `repo-standards-enforcement.yml:70-71` packages `linux-x64` with no flag, then runs `validate-vsix.cjs standards-linux-x64.vsix`.
  - `prepush-validate.ps1:133` and `:142` do the same with `--host`.
  - Under LD10 all three take the "no `extension/runtime/` entry, no `--require-runtime`" branch, and `.vscodeignore` excludes `runtime/**` by default, so a stale local `runtime/` cannot leak in.
  - `release-artifacts.cjs:62` (`verifySet`) spawns `validate-vsix.cjs <file>` with no flag. A runtime set therefore still gets the runtime checks, through the presence trigger.
  - `--require-runtime` begins with `-`, so `explicitVsix` (:152) is unaffected.
  - The CI Commands and the gate's `ci_commands` now carry `--with-runtime` / `--require-runtime`.
- **LD5 modes against the real archives (V29).** Regular-file modes:

  | Archive | 0664 | 0775 |
  |---|---|---|
  | darwin-arm64 | 2016 | 52 |
  | linux-gnu | 3847 | 53 |
  | linux-musl | 3843 | 53 |

  - `python/bin/python3.11` is a regular 0775 member in all three. No other regular-file mode occurs, so normalization gives 0644 and 0755 exactly, as T1.3 states.
  - Every wheel member has `create_system` 3 and mode 0644 (RECORD 0664).
  - Members sit under a `python/` prefix that the build must strip; the plan does not state this, but it is an implementation detail.
  - vsce 3.9.2 `writeVsix` passes `mode: f.mode`, which is undefined for on-disk files, so yazl takes the stat mode. LD5/LD6's `fs.chmodSync`-then-vsce premise holds.
- **Dist-info (V31).**
  - `qor_logic-0.176.1.dist-info/` holds exactly 6 members: `licenses/LICENSE` 656, `METADATA` 30441, `WHEEL` 91, `entry_points.txt` 67, `top_level.txt` 4 and `RECORD` 86364.
  - RECORD has 813 rows for 813 members.
  - The only guardrail match among RECORD paths is `configure_pypi_environment.py`, both bare and with either `extension/runtime/<site-packages>/` prefix, as T1.4 states.
  - METADATA has `Metadata-Version: 2.4`, `License: BSL-1.1`, `Classifier: License :: Other/Proprietary License` and `License-File: LICENSE`, as LD8 states.
  - All 6 members are LF-only (0 CR).
- **`featureStateProblems` (N3).** It is defined at `integration-contracts.test.cjs:643-689` and called once at `:818`. It depends on module scope: `STATES`, `DEPTHS`, `TEST_ROOT`, `citationsOn` (with `CITATION_RE` and `SHAPE_RE`), `backticked` and `stripCitations`. `citationsOn` is also used elsewhere in that file (N2).
  - `run-node-tests.cjs:17` filters `.test.cjs`, so `*.runtime.cjs` stays out of `test:node`.
  - `check-test-runner-coverage.cjs` fails only on a null runner, so the `local (...)` mapping satisfies it.
  - `featureStateProblems.cjs` does not match `TEST_FILE_RE`.
- **`.vscodeignore`.** `*.md` (:31) would drop `THIRD_PARTY_NOTICES.md`, and the planned `!THIRD_PARTY_NOTICES.md` re-include answers N5. The stale comment is at :37-39.
- **T1.15 and T1.18.**
  - T1.15 lists ten cases, one per LD14 step (1)-(10).
  - `publishReleaseCommand` (`release-artifacts-cli.cjs:27-46`) receives `core` and builds `ghClient(repo)` only at :43, after `verifySet` (:33) and `checkRemoteTag` (:35). A block placed before :33 that throws `stop(...)` can be tested through `commands(core)["publish-release"]`, with spy `verifySet`/`publishRelease`, asserting zero calls.
  - `rehearse` (:71-76) uses the core `publishRelease`, so qualification `:77` is unaffected.
- **Release graph.**
  - `release-artifacts.cjs` already requires `./package-all-targets.cjs` (:25) and `./release-artifacts-cli.cjs` (:27). The built-ins walk (`releaseArtifacts.test.cjs:378-391`) follows `./` requires.
  - The publish jobs check out the full repository and run `release-artifacts.cjs` without `npm ci`.
  - `checkTargetsJson` (`release-artifacts.cjs:95-105`) reads only `file` and `sha256`, so the new `targets.json` fields cannot break `verifySet`.
- **Line endings on this host.**
  - `git config core.autocrlf` is `true`, from `C:/Program Files/Git/etc/gitconfig`.
  - `git ls-files --eol` shows `i/lf w/crlf` for `FailSafe/extension/LICENSE`, root `LICENSE`, `package.json` and `native-targets.cjs`.
  - `.gitattributes` pins byte-compared content with `-text`/`binary` (`tools/g4/**` and the voice vendor files, "a CRLF checkout of the minified JS would change them"). It pins `text eol=lf` for `src/test/fixtures/qor-consumer/**`.
  - `git check-attr -a` reports no attribute for `src/test/fixtures/qor-logic-0.176.1/*`, `scripts/embedded-runtime/stdlib-allowlist.json` or `scripts/embedded-runtime/fixtures/*`.

### Grounds

**V32 (feature-test-undeclared): the FX950 row promises a packaging assertion that no declared test makes, and its named test file is not in the plan.**
Evidence:
- The Feature Inventory row says FX950 is MODIFIED, `test_path` `src/test/scripts/packageAllTargets.test.ts`, descriptor "platform packaging adds the target runtime (`--with-runtime`, `--require-runtime`) and records its manifest digest and sizes in `targets.json`". The gate's `feature_inventory_touches` repeats it.
- `packageAllTargets.test.ts` is not in Phase 1 Affected Files. No T-case names it, and D4 does not list it.
- The existing suite (`packageAllTargets.test.ts:75-148`) always injects `packageOne: writingPackager(...)` and `validateOne: () => true`. The plan's change lives in `defaultPackageOne` and `defaultValidateOne` (`package-all-targets.cjs:34-35`), which that suite never runs.
  - If `package-all-targets.cjs` dropped `--with-runtime` or `--require-runtime`, or recorded no runtime fields, every existing and declared test would still pass. The row fails the acceptance question.
- The stub writes the bytes `vsix-bytes-for-<target>`, which are not a zip. Recording "per-target manifest sha256, runtime bytes" means reading each VSIX's `extension/runtime/MANIFEST.json`. Unless the plan declares how that read is injected or skipped, the existing FX950 cases break, and that edit is undeclared.
- The `--require-runtime` pass is the only thing that turns a missing runtime in the qualification and release packaging path into `embedded-runtime-missing` (LD10). It is a fail-closed control with no test.

Required correction: add `packageAllTargets.test.ts`, or a new `.test.cjs`, to Affected Files, with declared cases. They must show that the default packager passes `--with-runtime` and the default validator passes `--require-runtime` (for example through an injected `runNode`), that `targets.json` records the per-target manifest sha256, runtime bytes and VSIX bytes, and that the existing stub cases keep passing (state how the runtime read is injected). List it in D4. This is a Plan-text ground.

**V33 (infrastructure-mismatch): byte-pinned committed inputs have no line-ending rule, so on this host T1.17 fails and the cross-host reproduction of the lock does not hold.**
Evidence:
- This host converts text on checkout: `core.autocrlf=true` system-wide. `FailSafe/extension/LICENSE` and the root `LICENSE`, both Apache-2.0, are CRLF in this worktree and LF in the index.
- T1.17 asserts "each committed `src/test/fixtures/qor-logic-0.176.1/` file is byte-identical to its member in the cached pinned wheel", and `SOURCE.json` records member sha256s. Every wheel member is LF-only (measured: METADATA 514 LF / 0 CR, RECORD 813 / 0). With no `.gitattributes` rule for that directory, any checkout on this host writes CRLF. T1.17 then fails here, the only place D4 says `test:runtime` runs.
- LD4 pins "the allowlist sha256", computed on this host, and says "every later build on any host must reproduce it". `stdlib-allowlist.json` is text with no attribute. A Windows checkout (CRLF) and a Linux runner checkout (LF) hash differently, so a fresh checkout on one of the two refuses its own lock.
- LD8 makes the runtime's `licenses/LICENSE` "FailSafe's Apache-2.0 text" without naming its byte source. The natural source, `FailSafe/extension/LICENSE`, is CRLF here and LF on the ubuntu runners. The runtime file, its RECORD row and the runtime manifest then differ by host. That breaks LD4/LD5's claim that the manifest "is host-independent" and D1's "reproduced on Linux runners".
- The probe fixtures (`scripts/embedded-runtime/fixtures/`: ledger chains, workspace and plan) are checked out on the `windows-latest` and `windows-11-arm` legs (sparse checkout :130-132). The plan does not fix their line endings, so the probe's intact/altered decision depends on the runner's git configuration.
- The repository already solves this class of problem by declaration (`.gitattributes`: `tools/g4/** binary`, voice vendor `-text`, `qor-consumer/** text eol=lf`). `.gitattributes` is not in this plan's Affected Files.

Required correction:
- Add `.gitattributes` to Affected Files with `-text` (or `binary`) for `src/test/fixtures/qor-logic-0.176.1/**` and `scripts/embedded-runtime/**` data files (lock, allowlist, fixtures).
- State the exact byte source of the Apache-2.0 text placed in the runtime, either a pinned `-text` file or an in-module constant.
- State that every hashed repository input is read as committed bytes. Add a test that a CRLF copy of a pinned input is refused (or that the lock is unchanged when built from a CRLF checkout).

This is a Plan-text ground.

**V34 (specification-drift): the standalone plan cites decisions and values it does not contain.**
Evidence:
- The plan defines LD1-LD17 and LD8a. It cites **LD18** five times: boundaries `limitations` ("verified on every target's own runner (LD3, LD18)"); the LD3 body ("Per-family correctness is verified by the LD18 probe"); Open Questions, twice ("musl builds load `rpds` `.so` on Alpine (LD18 on the alpine legs)", "the distlib arm64 stub runs on win32-arm64 (LD18 on that leg)"); and the V30 disposition ("one failing case per LD18 step"). The probe is LD14 here.
- It cites **LD22** twice. The V30 disposition says "LD22 states the one-line `publishReleaseCommand` edit", and the N10 disposition says "LD22 wording"; that edit is in LD15.
- It cites **LD23** once ("`FAILSAFE_RUNTIME_OFFLINE` defined in LD23"); the definition is in LD17.
- This is the split's own dangling-reference risk (owner decision 10: each PR plan must stand alone). Two of the references are in normative text (LD3, Open Questions) that tells the implementer where per-family verification and the fail-closed empirical checks live.
- `runtimeRunnerContract.test.cjs` (FX1003) asserts `proving-test` "at depth `node` and at depth `live-service`". `node` is not a depth: `DEPTHS` at `integration-contracts.test.cjs:80` is `unit, route, jsdom, playwright-stubbed, installed-vscode, live-service`. The `node` case is reported as `test-depth` whether or not the `local` condition exists. Only `live-service` (`okDepth = !!runner`) discriminates, so "at any depth" is proved at one valid depth.

Required correction: renumber every cross-reference to this plan's own LDs, or state explicitly that the iteration-history numbers are program-plan numbers. Replace depth `node` with valid `DEPTHS` values, for example `unit` and `live-service`. This is a Plan-text ground.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1 | CLOSED, no regression | LD9 and the T1.4 pattern table unchanged; RECORD match count re-measured |
| V2 | CLOSED, no regression | LD7 isolation environment unchanged (TypeScript helpers deferred to PR-2) |
| V3 | CLOSED, no regression | LD11: no `.cmd`/`.bat`, distlib stub, argv evidence unchanged |
| V4-V7, V11, V13, V14 | CLOSED (out of PR-1 scope) | provider, caller, FX-key, install and PATH rules move to PR-2/PR-3 under owner decision 10; no PR-1 text depends on them |
| V8 | CLOSED, no regression | LD8 METADATA lines re-verified in the real wheel |
| V9 | CLOSED, no regression | 8 legs plus `alpine-arm64`, probe on every leg (owner decision 7) |
| V10 | CLOSED, no regression | LD12 Razor rule carried for the PR-1 files |
| V12 | CLOSED (owner decision 9), no regression | LD15 build-job block before upload |
| V15 | CLOSED, no regression | `verifySet` and qualification :76 unchanged; `rehearse` uses the core `publishRelease` |
| V16 | CLOSED | `release-github.cjs` untouched |
| V17 | CLOSED | LD16 names `build-runtime.cjs` and `package-all-targets.cjs`; T1.14 walks them (N8) |
| V18 | REOPENED as V32 for FX950 | FX974/FX911/FX1003 rows are sound; FX950's descriptor has no declared test |
| V19 | CLOSED | LD17 runner |
| V20 | CLOSED as out of scope (owner decisions 8, 9) | signing in the release-integration plan |
| V21 | CLOSED | unchanged |
| V22 | CLOSED | `test:node` and `test:runtime` split in D4 |
| V23 | CLOSED | `local` runner rule; depth wording is V34 |
| V24 | CLOSED | opt-in packaging and the V28 branch together |
| V25 | CLOSED | `signed: false` only; a missing or non-boolean `signed` is still untested (N4) |
| V26 | CLOSED | through V30 |
| V27 | CLOSED in substance | through V31; the byte-identity of the fixture is now V33 |
| V28 | CLOSED | LD10 presence-or-flag trigger; T1.20 tests both branches; the three per-PR callers traced; CI commands corrected |
| V29 | CLOSED | `createManifest(entries, meta)` from in-memory headers; normalization matches the real modes (0664 to 0644, 0775 to 0755); `checkModes` only on POSIX; FX1000 moved to PR-2, and `trustedExecutable.ts` untouched |
| V30 | CLOSED | T1.15 has ten per-step cases; T1.18 tests `publish-release`, which is feasible via `commands(core)` |
| V31 | CLOSED in substance | the complete 6-file dist-info fixture, T1.5 restated for rows, the built-tree check moved to T1.17 (V33 bears on T1.17's byte identity) |
| iter-6 N3 | addressed | NEW `featureStateProblems.cjs` (its dependency closure: N2) |
| iter-6 N5 | addressed | `!THIRD_PARTY_NOTICES.md` |
| iter-6 N6 | partly addressed | `FAILSAFE_RUNTIME_OFFLINE` defined (LD17); "verified runtime" for the runner still undefined (N5 below) |
| iter-6 N7 | addressed | T1.19, ustar prefix in LD6, allowlisted-only refusal |
| iter-6 N8 | addressed | LD11 deterministic zip; T1.3 |
| iter-6 N10 | addressed | LD15 and Affected Files name the `publishReleaseCommand` line |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | No auth stubs or secrets. The signed rule and the release block fail closed. No security surface is weakened; V33 makes reproducibility checks host-dependent, but they fail closed. |
| OWASP Top 10 | A03: list-form argv, no `.cmd`; A04: every named reason fails closed; A08: none (JSON only). PASS |
| Ghost UI | does not apply (no UI in PR-1) |
| Section 4 Razor | PASS with N11. New files are at most 250 lines; `release-artifacts-cli.cjs` 90 grows to about 100; `validate-vsix.cjs` +3 is feasible only through a one-call wrapper. |
| Self-application (`originating_remediation`: #463 split, owner decision 10) | VETO: V34. The split's own discipline, a standalone plan per PR, is not met where the plan cites program-plan LD numbers. |
| Test Functionality | VETO: V33 (T1.17 cannot pass on a CRLF checkout) |
| Feature Test Coverage | VETO: V32 |
| Dependency | PASS. No dependency is added; distlib is pinned data, not a runtime dependency. |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | VETO: V33 |
| Plan-internal consistency | VETO: V34 |
| Filter-Stage Ordering | PASS. Build: read lock, fetch, digest, select, extract, license, launchers, guardrail, SBOM, manifest, drift compare, write. `publish-release`: block, `verifySet`, tag, parity, attach. Release jobs: `verify-set`, block, publish. |
| Orphan Detection | PASS. Every new file is claimed by a runner, the build, the CLI or a workflow. |
| Execution-Continuity | does not apply (not declared) |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 2)

1. V32: declare the FX950 test file and its cases (default flags, `targets.json` runtime fields, the existing stub cases kept), and list it in D4.
2. V33: add `.gitattributes` `-text` rules for every byte-pinned committed input. Pin the Apache-2.0 byte source. State and test that hashed inputs are committed bytes.
3. V34: renumber LD18/LD22/LD23 references to this plan's own LDs, and replace depth `node` with valid `DEPTHS` values.

### Non-blocking notes

- N1 `plan_grep_lint`: the 7 "does not reproduce" WARNs are false positives. Each cited line holds the quoted text at `938ed119` (verified above). The 5 "no grep-evidence" WARNs (`vsix-proprietary-guardrails.yml:43`, `repo-standards-enforcement.yml:70`, `qor/cli.py:286`, `ARCHITECTURE_PLAN.md:107`, `native-vsix-qualification.yml:76`) were each verified by hand.
- N2 Moving `featureStateProblems` also needs `STATES`, `DEPTHS`, `TEST_ROOT`, `citationsOn` (+ `CITATION_RE`, `SHAPE_RE`), `backticked` and `stripCitations`. Either move them, with `integration-contracts.test.cjs` importing the shared helpers back (it still uses `citationsOn`), or inject them through `ctx`.
- N3 darwin: `bin/python3.11` is static (no `libpython` reference), and `lib/libpython3.11.dylib` is a 17.4 MB duplicate (measured). LD3's exclusion list names only `lib/libpython3.11.so*`, and Linux also ships `lib/libpython3.so`. The include-only allowlist and the 24 MiB budget fail closed.
- N4 A missing or non-boolean `signed` is refused by LD10's wording, but only `signed: true` is tested (T1.9).
- N5 LD17 "fails ... when no verified runtime results" does not define "verified": `verifyTree` against the runtime's own manifest, or against the lock digest. T1.16's "valid fixture runtime" cannot match the lock.
- N6 `probeRuntime.test.cjs` uses Node-script stand-ins. On a win32 host the probe launches `launchers/qor-logic.exe`, which a script cannot be, so the probe needs a declared spawn seam. It must not be an environment-variable override honored by the production probe.
- N7 The program plan's `package-target.cjs` description ("re-include `!runtime/**` in the temporary ignore file") is shortened to "`--with-runtime` (LD6)". Clearing the previous target's `runtime/` between `package-all-targets` iterations is also unstated. Both fail closed through LD10's "nothing extra / nothing missing".
- N8 LD16 says the release jobs reach only `release-runtime-gates.cjs` and `zip-read.cjs` through `./` requires. Through `verify-set` -> `validate-vsix.cjs` (spawned) they also reach `validate-runtime.cjs` and its graph. T1.14 covers that graph, so this is wording only.
- N9 T1.5: RECORD's own row (`qor_logic-0.176.1.dist-info/RECORD,,`) has no hash, by wheel convention; the "every dist-info row has the hash" rule must exempt it.
- N10 LD8 ("`validate-vsix.cjs` requires it") reads as unconditional, while LD10 lists the NOTICE among the conditional runtime checks. Either is safe, because `.vscodeignore` re-includes it.
- N11 `validate-vsix.cjs` +3: the declared `validateRuntimeEntries(zipEntries, target, lock)` call also needs the zip reader and the lock in `main()`. The +3 budget holds only through a one-call wrapper in `validate-runtime.cjs`.
- N12 `workspace_fragility_check` remains high (pre-existing).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

The Governor amends the plan text for V32-V34 and re-runs `/qor-audit` (iteration 2, session `2026-11-29T1625-7fd869`). `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
