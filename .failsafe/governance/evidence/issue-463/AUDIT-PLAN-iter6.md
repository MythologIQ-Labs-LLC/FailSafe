# AUDIT REPORT

**Tribunal Date**: 2026-11-29T16:17:34Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 6, sha256 b438aed5ef0937c73914783377aaba5ae187a3ccb0d52a649624f4bd443c25c3)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter6.json`, which is byte-identical to `plan.json`. The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `34bb4e5a`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md` is empty, so every file cited below is the protected-main file.
**Session**: `2026-11-26T0731-e7a823`
**Prior audits**: `AUDIT-PLAN-iter1.md` (V1-V10; ledger #1010, SG #352), `AUDIT-PLAN-iter2.md` (V11-V14; #1011, SG #353), `AUDIT-PLAN-iter3.md` (V15-V19; #1012, SG #354), `AUDIT-PLAN-iter4.md` (V20-V23; #1013, SG #355), `AUDIT-PLAN-iter5.md` (V24-V27; #1014, SG #356)
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted.
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-iter6`. I downloaded three pinned python-build-standalone archives (linux-gnu x64, linux-musl x64, darwin arm64) into their own directory and matched each sha256 to the release API digest and to LD1. I read them only with stdlib `tarfile`/`gzip` under `py -3 -I`, from scripts kept in a separate directory. I also read the win32-x64 archive that the iteration-4 auditor downloaded, and the cached 0.176.1 wheel (sha256 `dd6eec66...0e31`, matches LD1).

---

## VERDICT: VETO

---

### Executive Summary

Iteration 6 answers each iteration-5 ground in its text. Opt-in `--with-runtime` keeps the per-PR jobs from downloading or building anything. `signed` is accepted only as `false`. The new probe, runner and FX1003 rows exist. The wheel-member fixtures are named. Some answers are only partial when checked against the code and the real artifacts:

- **V28 (residual of V24).** The per-PR callers now package a VSIX with no runtime. They then run `validate-vsix.cjs`, which LD10 makes require `runtime/MANIFEST.json` with no condition. `repo-standards-enforcement.yml:71` (every PR to main and every `feat/**` push) and `prepush-validate.ps1:142` would fail. The plan's own CI Commands and real-artifact checks also call `package-target.cjs win32-x64` without `--with-runtime`, yet expect a runtime VSIX to validate and probe.
- **V29.** The plan does not define POSIX file modes consistently. The FX1000 row says a group-writable runtime directory is refused. LD7 says the trusted-path rule applies unchanged, and that rule allows group-writable (`trustedExecutable.ts:273`). The real archives carry modes 0664 and 0775. The declared `createManifest(dir, meta)` reads a directory, which on this Windows host holds no POSIX modes. The plan never says whether `verifyTree` compares `mode`.
- **V30 (residual of V26).** T1.15 says "each LD18 step" is covered, but its list has no case for the damaged-ledger decision, which iteration 5 named. The new `publish-release` block has no test at all.
- **V31 (residual of V27).** The four committed wheel members cannot support T1.5 as written. RECORD has 813 rows and the fixture holds 4 of their files. `WHEEL` and `entry_points.txt` are omitted. T1.4's "built tree from it" has no tree to build.

**Escalation.** Step 0.5 fired. `cycle_count_escalator.check` and `check_session_total` both return `/qor-remediate` (signature `5ec662d5567d387f`, count 3). No operator decision was available to me, so I recorded no `orchestration_override`. I ran the audit because the caller ordered it. The operator must choose between `/qor-remediate` and a recorded override before iteration 7.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan-iter6.json` found and valid; byte-identical to `plan.json`; `plan_sha256` = target sha |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false (b438aed5... differs from the iteration-5 target 3929b32d...) |
| 0.5 cycle-count / session-total escalation | **FIRED**: both return `/qor-remediate`, `cycle_count=3`, signature `5ec662d5567d387f`. No override recorded (see the Executive Summary). |
| 0.6 lints | These returned rc 0 with no findings: `plan_test_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`. `gate_schema_freeze_lint` found 0 unjustified new schemas. `sg_closure_lint`, run from the installed package root, found 40 entries and none without an enforcer. `plan_enumeration_lint` gave 1 WARN, "claimed 9, derived 10", which is the quoted upstream "exactly 9" (a lint artifact, as in earlier iterations). `plan_grep_lint` checked 26 citations and gave 21 WARNs (N1). `ci_coverage_lint` gave 1 WARN, the oss-sast semgrep install, which is unrelated. `workspace_fragility_check` reports high (LD17, pre-existing). `plan_live_progress_lint` (19) and `publication_boundary_lint` (593) report findings that already exist across the repository; none is in a file this plan creates. |
| 0.7 spec-delta | `spec_lint --delta`: delta-no-sections. The plan declares no spec delta, so this step does not apply. |
| `runtime_contract_walk` | WARN only: the cited `qor.*` modules live in the frozen wheel, not in this repository |
| `prose_test_lint --tests-dir tests --enforce` | does not apply: this repository has no `tests/` directory |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries. The plan has no hit. |
| Version applicability | checked by hand (no `pyproject.toml`). The latest tag is `v6.0.13`, and the v6.1.0 target is above it. |

### Empirical verification performed by the Judge

- **Diff of iteration 5 against iteration 6.** Changed: the iteration line and history; LD4, LD5, LD6, LD10, LD11 and LD22-LD24; the Phase 1 Affected Files and tests (T1.6, T1.10, T1.17 under their own runtime heading; T1.9, T1.15 and T1.16 new or extended); D4; and three new Feature Inventory rows plus an extended row. LD1-LD3, LD7-LD9 and LD12-LD21 are unchanged, and Phases 2-5 are unchanged except for D4. V1-V23 therefore cannot have regressed through the text.
- **Citations at `938ed119`.** Each reproduces exactly: `package-all-targets.cjs:34`, `validate-vsix.cjs:256`, `frozenWheel.ts:12`, `release.yml` 131/174/227/289, `smoke-packaged-sqlite.cjs:46`, `native-vsix-qualification.yml:29`, `vsix-proprietary-guardrails.yml:56`, `native-targets.cjs:21` (and zero `require(` in that file), `McpClientHost.ts:47`, `tickers.js:40`, `hostLayouts.ts` 80/83/103.
- **Callers of `package-target.cjs` and `validate-vsix.cjs`** (`grep` over `.github`, `tools`, `FailSafe/extension/scripts`, `package.json`):

  | Caller | Packages with | Then validates |
  |---|---|---|
  | `vsix-proprietary-guardrails.yml:43` | `linux-x64`, no flag | no (the guardrail scan only) |
  | `repo-standards-enforcement.yml:70` | `linux-x64`, no flag | `:71`, `validate-vsix.cjs standards-linux-x64.vsix` |
  | `prepush-validate.ps1:133` | `--host`, no flag | `:142`, `validate-vsix.cjs prepush-host.vsix` |
  | `package.json:839-840` (`package`, `package:target`) | no flag | `validate:vsix` (:834), on request |
  | `package-all-targets.cjs:34` | adds `--with-runtime` (PR-1) | `:35`, `validate-vsix.cjs` per file |
  | `release.yml` (build) and `native-vsix-qualification.yml:48` | through `package-all-targets.cjs` | `verify-set`, which runs `validate-vsix` per file (`release-artifacts.cjs:61-64`) |

  `validate-vsix.cjs` has no runtime-optional mode. It reads the target from `extension.vsixmanifest` (:233) and runs every check unconditionally.
- **`publish-release` and `rehearse`.** `publishReleaseCommand` is `release-artifacts-cli.cjs:27-46`. `rehearse` (:71-76) calls `rehearseRelease` with the core `publishRelease`, not the CLI handler. Putting the block in the CLI handler therefore leaves qualification's `rehearse` step (:77) working on runtime sets. That edit is a function-body change, not only a command-table entry (N10).
- **The real archives**, as parsed:

  | Archive | Member kinds | Headers | Modes |
  |---|---|---|---|
  | linux-gnu x64 | 3900 regular, 1049 symlink | | 0664, 0775, 0777 (symlinks) |
  | linux-musl x64 | 3896 regular, 1049 symlink | | 0664, 0775, 0777 (symlinks) |
  | darwin arm64 | 2068 regular, 10 symlink | | 0664, 0775 |
  | win32 x64 | 4019 regular | | 0666, 0777 |

  - No archive has a hardlink, device, pax or GNU long-name member. Every header is `ustar\0 00`, and 16-18 members per archive use the ustar prefix field (names up to 117 characters).
  - On POSIX, the symlinks are `bin/python`, `bin/python3`, the `*-config`/`idle3`/`pydoc3`/`2to3` names, `lib/libpython3.11.so`, `lib/pkgconfig/*` and `share/terminfo/*` and `share/man/*`. None is a file the launchers need: `bin/python3.11` is a regular file in all three POSIX archives.
  - There are no case-insensitive name collisions outside `share/`.
  - So an in-process ustar reader can compute all 8 trees on this Windows host, provided it implements the prefix field and skips links (N7). Modes are the exception (V29).
- **Size.**
  - Linux: `bin/python3.11` is statically linked (no `libpython3.11` reference). It is 21.87 MB, 8.21 MB deflate-9. `lib/libpython3.11.so.1.0` is a second 21.86 MB copy that the allowlist must leave out. Darwin: 17.41 MB, 7.33 MB deflate-9.
  - The v6.0.13 release VSIXs are 7.69-8.00 MB. That leaves room under 24 MiB only if libpython is excluded (N9).
- **Wheel.**
  - The dist-info holds `licenses/LICENSE`, `METADATA`, `WHEEL`, `entry_points.txt`, `top_level.txt` and `RECORD`. RECORD has 813 rows for 813 members.
  - The only row matching a guardrail pattern is `qor/scripts/configure_pypi_environment.py,sha256=GUBl9HsU...,3243`.
  - METADATA has `Metadata-Version: 2.4`, `License: BSL-1.1`, `Classifier: License :: Other/Proprietary License` and `License-File: LICENSE`, as LD8 states.
- **`integration-contracts.test.cjs`.**
  - The `proving-test` check is `featureStateProblems(ct, ctx)` at :643-689, with `const runner = ctx.runnerFor(...)` at :670. `runnerFor` comes from `test-file-discovery.cjs` (:53), and `ctx` is injectable, so a fixture test can call the exported function with its own `read` and `runnerFor`.
  - The file has no `module.exports`, and its suites are top-level `describe` blocks (:1241 onward). See N3 on requiring it from another test file.
  - The `local` condition goes on :671 (`if (!runner || runner.startsWith('local'))`). `okDepth` for `live-service` stays `!!runner`, but the `proving-test` problem has already been pushed, so the split works.

### Grounds

**V28 (infrastructure-mismatch; residual of V24): with packaging opt-in, the unconditional LD10 runtime check fails every per-PR VSIX validation, and the plan's own real-artifact commands package without the runtime they then check.**
Evidence:
- LD10: `validateRuntimeEntries` is "called from `scripts/validate-vsix.cjs`", and its first rule is "`runtime/MANIFEST.json` present". Phase 1 Affected Files: "`validate-vsix.cjs` - one `validateRuntimeEntries` call (LD21)". No condition is stated anywhere for a VSIX built without `--with-runtime`.
- LD6: the per-PR callers "keep packaging without a runtime". Two of them validate right after packaging:
  - `repo-standards-enforcement.yml:70-71`: `package-target.cjs linux-x64 --out standards-linux-x64.vsix`, then `validate-vsix.cjs standards-linux-x64.vsix`. This runs on every PR to main or `release/**` and on every push to `feat/**`, `fix/**`, `plan/**`, `release/**` and `hotfix/**`.
  - `tools/reliability/prepush-validate.ps1:133` then `:142`, the local gate that the user-level rules require before any push.

  After PR-1, both packages lack `runtime/MANIFEST.json`, so both fail. That includes PR-1's own CI and every later PR.
- Iteration 5's V24 correction asked for exactly this: "or packages without it (and how `validate-vsix` then behaves)". The disposition for V24 in the iteration history does not answer it.
- The plan contradicts itself:
  - CI Commands: "`node scripts/package-target.cjs win32-x64 --out <tmp>/failsafe-win32-x64.vsix` then `node scripts/validate-vsix.cjs ...` - real VSIX with runtime, LD10 checks", followed by `probe-runtime.cjs` on that VSIX.
  - Phase 1 "Real-artifact checks" repeats the command.
  - `plan-iter6.json` `ci_commands` carries the same string.

  Under LD6 that command produces a VSIX with no runtime. D4 ("real win32-x64 VSIX validates; `probe-runtime.cjs` passes on win32-x64") cannot be reached by the commands declared to reach it.
- If the implementer instead makes the LD10 call conditional on runtime presence, the validator that `verify-set` uses would accept a runtime-free VSIX. No test, row or locked decision defines that branch.

Required correction:
- State what `validate-vsix.cjs` does with a VSIX that has no `extension/runtime/` entry. Either it is refused, with each per-PR caller changed and owner GO for the protected workflow. Or it runs the existing checks only, with a named condition (for example a flag or the vsixmanifest), a test for both branches, and a statement of which callers depend on which branch.
- Add `--with-runtime` to every plan command that expects a runtime VSIX.

This is a Plan-text ground.

**V29 (specification-drift): POSIX file-mode semantics are contradictory across the build, the manifest, installed-tree verification and the FX1000 rule.**
Evidence:
- FX1000 row: "the POSIX attacker-writable folder rule now guards the embedded runtime root: a group- or other-writable runtime directory is refused (rewritten T13)". The row has said this since iteration 3.
- LD7: "The trusted-path rule (`shared/exec/trustedExecutable.ts`) applies unchanged." That rule, `ownershipRefusal`, documents at `trustedExecutable.ts:273` "Group-writable is allowed.", and the code tests only `0o002` (:277). The row and LD7 cannot both hold. Implementing the row's rule refuses the runtime wherever the installer's umask leaves directories group-writable (for example 0775 under umask 002). Implementing LD7 makes the rewritten T13 assert a behavior the code does not have.
- LD5/LD6: `mode` "is taken from the archive member (tar header) ... never from the build host's filesystem", and "the manifest is computed from member data and tar header modes, so the runtime tree and its digest for every target can be produced on any host".
  - Measured: every regular POSIX member in the pinned linux-gnu, linux-musl and darwin archives is 0664 or 0775, so the manifest records group-writable modes.
  - The declared interface is `createManifest(dir, meta)` (`runtime-manifest.cjs`), which reads a directory. On this Windows host, the host LD4 says computes all 8 digests, an extracted directory carries no POSIX modes. The plan does not say that `meta` carries the per-member modes.
- `verifyTree(dir, manifest)` is used by the build (T1.10), by the probe (LD18 step 5: "the runtime tree verifies against `MANIFEST.json`", after extracting from the VSIX on each runner) and, ported, by `resolveEmbeddedRuntime` (Phase 2). The plan never says whether it compares `mode`.
  - If it does, any extraction that applies the process umask (0664 becomes 0644 under umask 022) fails every POSIX probe and every POSIX activation as corrupt.
  - If it does not, nothing after packaging checks modes. LD10 checks them only inside the zip.
  - T2.2 lists byte, extra-file, deleted-file and symlink cases, and no mode case.

Required correction:
- Make the FX1000 row agree with LD7, or declare the trusted-path change and its effect on group-writable install directories.
- State how `createManifest` obtains tar-header modes on a host whose filesystem has none.
- State whether `verifyTree` (build, probe and activation) compares `mode`, against what, and under which umask. Add a test for that rule.

This is a Plan-text ground.

**V30 (coverage-gap; residual of V26): two fail-closed controls declared in iteration 6 have no test that would fail if they returned success.**
Evidence:
- T1.15 claims "each LD18 step fails the probe with `embedded-runtime-probe-failed:<step>` when its stand-in misbehaves". It lists six cases: import error, wrong `--version`, empty `list`, receipt mismatch, planted-package marker, and a new file after the run.
  - LD18 step 3 also runs `qor-logic verify-ledger` on an intact and a damaged fixture ledger ("exit 0 and non-zero"), `governance-health`, and the child re-spawn lint. Step 2 walks every `qor` submodule.
  - No case has a stand-in that accepts the damaged ledger. That is the probe's only negative-decision check on 7 of 8 targets, and iteration 5's V26 named it ("a damaged ledger must exit non-zero").
  - A probe that skipped or inverted the ledger step would pass T1.15 and the "NEW (runtime probe)" row.
- LD22 now has `release-artifacts-cli.cjs publish-release` (the attach command and the documented manual recovery path) call `runtimeReleaseBlock` before `verifySet`.
  - T1.12 tests `runtimeReleaseBlock` directly, and `releaseWorkflow.test.cjs` checks workflow steps. No test invokes the `publish-release` command on a runtime set and asserts that it refuses before any client call. FX974's descriptor ("no release set containing the embedded runtime is ... attached") is proved only for the workflow path.

Required correction:
- Add T1.15 cases for a stand-in `verify-ledger` that exits 0 on the damaged ledger, a failing `governance-health`, a failing submodule walk and a failing child re-spawn, each asserting its named step.
- Add a test that `publish-release` on a fixture runtime set exits non-zero with `embedded-runtime-release-integration-pending` and makes zero client calls.

This is a Plan-text ground.

**V31 (test-failure; residual of V27): the committed wheel-member fixtures cannot support the T1.4 and T1.5 assertions as written.**
Evidence:
- The fixtures are `RECORD`, `METADATA`, `licenses/LICENSE` and `top_level.txt` (Phase 1 Affected Files; iteration-5 disposition). The pinned wheel's dist-info also holds `WHEEL` and `entry_points.txt` (measured).
- T1.5: "every `RECORD` row's hash matches its file, no row names the LD8a file, and every file in the dist-info has a row".
  - RECORD has 813 rows (measured). The fixture holds the files for 4 of them, so "every row's hash matches its file" cannot pass on the fixture. The `WHEEL` and `entry_points.txt` rows, and every `qor/` row, have no file.
  - "every file in the dist-info has a row" is satisfied trivially by a 4-file fixture, so it proves nothing about the real dist-info.
  - The implementer must either fail the test or silently narrow it. Neither is declared.
- T1.4: "the committed fixture `RECORD` path list ... has exactly one match (`configure_pypi_environment.py`), and the built tree from it has none". No tree can be built from a RECORD file, and the fixture has no archive or wheel to build from.
- T1.17 (test:runtime) only re-checks that the four fixtures equal the cached wheel members. It does not run T1.4 or T1.5 on the real wheel.

Required correction: either commit the dist-info members T1.5 needs and restate its RECORD rule for a fixture that does not hold the package files (for example: rows for changed, added and omitted files match the reconciled bytes, and every other row is byte-identical to upstream), or move the full-tree assertions into `test:runtime` against the cached wheel. Restate T1.4's second clause as an assertion that can be run. This is a Plan-text ground.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1 | CLOSED, no regression | LD9 and the T1.4 pattern table unchanged |
| V2 | CLOSED, no regression | LD7 unchanged |
| V3 | CLOSED, no regression | LD11 launcher rule unchanged |
| V4 | CLOSED, no regression | hosted adapter still a non-goal |
| V5 | CLOSED, no regression | Phase 2 caller list unchanged |
| V6 | CLOSED, no regression | FX keys unchanged |
| V7 | CLOSED, no regression | LD15/LD16 unchanged |
| V8 | CLOSED, no regression | LD8 unchanged; the METADATA lines it rewrites exist in the real wheel |
| V9 | CLOSED, no regression | LD18 and the 8-leg change unchanged |
| V10 | CLOSED, no regression | LD21 unchanged |
| V11 | CLOSED, no regression | LD12 unchanged |
| V12 | CLOSED (owner decision 9), no regression | LD22 build-job block before the upload is unchanged |
| V13 | CLOSED, no regression | PATH rule unchanged |
| V14 | CLOSED, no regression | rows unchanged (FX1000's text is now V29) |
| V15 | CLOSED, no regression | `verifySet` and qualification :76 unchanged; `rehearse` is unaffected by the CLI-level block |
| V16 | CLOSED | `release-github.cjs` untouched |
| V17 | CLOSED | LD24 now names `build-runtime.cjs` and `package-all-targets.cjs`; the release jobs' `./` graph still covers the gate module |
| V18 | CLOSED, no regression | FX974/FX950/FX911 rows kept |
| V19 | CLOSED | runner and rule declared |
| V20 | CLOSED as out of scope (owner decision 9) | LD20 unchanged |
| V21 | CLOSED | unchanged |
| V22 | CLOSED | T1.6, T1.10 and T1.17 are under their own `embeddedRuntimeReal.runtime.cjs` heading; D4 splits `test:node` from `test:runtime` |
| V23 | CLOSED | `local` runner rule; the split into `runtimeRunnerContract.test.cjs` can call the injectable `featureStateProblems(ct, ctx)` once it is exported (N3) |
| V24 | PARTLY CLOSED | Opt-in packaging stops per-PR downloads and builds, and LD4 names the producer of all 8 digests. In-process ustar extraction on Windows is feasible for the real archives, with no hardlink or pax members and only unneeded symlinks. The validate-vsix branch is still open (V28). |
| V25 | CLOSED | LD5/LD10 accept only `signed: false`, and the lock comparison is unconditional. `resolveEmbeddedRuntime` makes no lock comparison, so `signed` cannot skip anything there. The LD20 back-references are gone. A test for a missing `signed` is not declared (N4). |
| V26 | PARTLY CLOSED | FX1003, probe and runner rows exist, and T1.16 tests fail-not-skip. T1.15 omits the damaged-ledger case (V30). |
| V27 | PARTLY CLOSED | The fixture source and `SOURCE.json` are named and there is no network in `test:node`. The fixture set cannot support T1.4/T1.5 as written (V31). |
| iter-5 N1-N7 | addressed | N2: `package-all-targets.cjs` is in LD24. N3: the block is in `publish-release` (its test is V30). N4: the separate fixture file. N5: duplicate headings removed. N6: accepted. N7: pre-existing. |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | No auth stubs or secrets. The signed rule fails closed. V29 leaves the trust rule for the runtime directory contradictory. |
| OWASP Top 10 | A03: list-form argv. A04: no fail-open in the text. The V28 conditional, if chosen, would need its own definition. A08: none. |
| Ghost UI | PASS (unchanged; readiness panel backed by the payload) |
| Section 4 Razor | PASS. New files are at most 250 lines. `integration-contracts.test.cjs` gets one condition and one export (+2). `release-artifacts-cli.cjs` (90) gets a table entry and one call. |
| Self-application (`originating_remediation` #463/#668/#679) | #463 asks for real conformance evidence. V30 (no damaged-ledger probe case) and V31 (fixture assertions that cannot run) weaken it. |
| Test Functionality | VETO: V31 |
| Feature Test Coverage | VETO: V30 |
| Dependency | PASS. No dependency is added; `yauzl` is dropped. |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | VETO: V28 |
| Plan-internal consistency | VETO: V29 |
| Filter-Stage Ordering | PASS. Build: package, PDF, `verify-set`, target-set assertion, block, upload. Consumers: `verify-set`, block, publish or attach. `publish-release`: block, `verifySet`, tag, parity, attach. |
| Orphan Detection | PASS. Every new file is claimed by a runner, a workflow, the build or the CLI. |
| Execution-Continuity | does not apply (not declared) |

### Required actions (Governor: amend plan text; operator: resolve the Step 0.5 escalation first)

1. V28: define how `validate-vsix.cjs` treats a runtime-free VSIX, trace each caller to that branch, and test both branches. Add `--with-runtime` to every command that expects a runtime VSIX (CI Commands, Phase 1 real-artifact checks, plan gate `ci_commands`).
2. V29: reconcile the FX1000 row with LD7 and `trustedExecutable.ts:273`. Say where `createManifest` gets tar modes on Windows. Say whether and how `verifyTree` compares `mode`, and test it.
3. V30: add the T1.15 ledger, governance-health, submodule-walk and re-spawn cases, and a `publish-release` refusal test.
4. V31: make T1.4 and T1.5 runnable on what is committed, or move the full-tree assertions to `test:runtime`.

### Non-blocking notes

- N1 `plan_grep_lint`: the 11 "does not reproduce" WARNs are false positives; each cited line holds the quoted text at `938ed119` (checked by hand, listed above). The 10 "no grep-evidence" WARNs name files that are upstream or were verified in earlier audits; `vsix-proprietary-guardrails.yml:43` and `repo-standards-enforcement.yml:70-71` were verified in this audit.
- N2 Step 0.5 escalation fired (cycle-count and session-total, `/qor-remediate`). The operator must accept it or record an override with a reason. The Judge did not record one.
- N3 Exporting `featureStateProblems` from `integration-contracts.test.cjs` and requiring it from `runtimeRunnerContract.test.cjs` registers and runs the whole FX1003 suite (top-level `describe` blocks from :1241, including the golden repository run) a second time inside the new file's process, unless those blocks are guarded or the function moves to a module. It is correct, but it doubles the suite's cost.
- N4 T1.9 covers `signed: true`. LD10's wording also refuses a missing or non-boolean `signed`, but no test is declared for that.
- N5 `.vscodeignore` excludes `*.md` (:31), and only README, CHANGELOG and two docs are negated. `THIRD_PARTY_NOTICES.md` is "added to the VSIX required entries", but the `.vscodeignore` row does not list its negation. The required-entry check would catch this, failing closed.
- N6 T1.16 uses `FAILSAFE_RUNTIME_OFFLINE=1`, which LD23 does not define. T1.16's "valid fixture runtime" also needs LD23 to say what "verified" means for the runner (self-consistent `verifyTree`, or the lock digest).
- N7 The named reason `embedded-runtime-link-member` has no test. The parser must implement the ustar prefix field (16-18 members per archive). Whether a link member in the archive or only an allowlisted link refuses should be stated, because every POSIX archive contains symlinks.
- N8 The Windows launcher's appended zip must be byte-deterministic across Node versions (the Windows host compared with the Linux qualification runners), or the cross-host digest check fails. That failure is fail-closed, but the plan does not say how the zip is written (stored compared with deflate, fixed timestamps).
- N9 `lib/libpython3.11.so.1.0` (Linux) and `lib/libpython3.11.dylib` (darwin) duplicate the statically linked interpreter (about 8 MB deflated each). If the allowlist admitted them, a POSIX target would likely exceed the 24 MiB budget. That failure is fail-closed.
- N10 LD22 calls the CLI change "command table only", but the `publish-release` block is a call inside `publishReleaseCommand` (`release-artifacts-cli.cjs:27-46`). Affected Files lists only the table entry.
- N11 `workspace_fragility_check` remains high (pre-existing, LD17).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Operator: resolve the Step 0.5 escalation (`/qor-remediate`, or a recorded override). Then the Governor amends the plan text for V28-V31 and re-runs `/qor-audit` as iteration 7. `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
