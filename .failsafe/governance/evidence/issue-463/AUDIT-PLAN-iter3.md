# AUDIT REPORT

**Tribunal Date**: 2026-11-29T08:16:25Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 3, sha256 ef341cd5bcbf96d7e89b96c9785eca0577cf8063743d146a8997ac5966e2c196)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter3.json` and in `plan.json`, which is byte-identical to it. The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `fe97f2a9`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe` is empty, so every file cited below is the protected-main file.
**Session**: `2026-11-26T0731-e7a823`
**Prior audits**: `AUDIT-PLAN-iter1.md` (VETO V1-V10; ledger #1010, Shadow Genome #352) and `AUDIT-PLAN-iter2.md` (VETO V11-V14, notes N1-N7; ledger #1011, Shadow Genome #353)
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted.
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-iter3`. Downloaded or planted Python was run with `-I`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 3 closes V11, V13 and V14 as written. V1-V10 have not regressed. V12 is only partly closed. Both LD22 gates fail closed. However, traced against the real workflows, the release path still has no way to succeed, and the gates need code that the plan schedules three PRs later.

Five new grounds block implementation:

- After PR-1, the qualification workflow's own `verify-set` refuses every unsigned Windows VSIX it builds. All 8 probe legs are then skipped, so the 8-leg run that owner decision 7 and the `qualification-check` gate require can never exist (V15).
- The PR-1 signed-runtime gate and T1.12 need the Authenticode strip check. That check is declared NEW only in PR-4 (V16).
- The probe and the gates must run where the plan's prerequisites are absent: no `npm ci`, no compiled TypeScript, a sparse checkout (V17).
- FX974, FX950 and FX911 are verified features whose implementation the plan changes, and none is declared. The LD20 job graph also breaks FX974's workflow test (V18).
- LD23 says the real-runtime cases live in `*.runtime.cjs` files. The phase test lists keep them in `.test.cjs` files that `test:node` runs. No `*.runtime.cjs` file or runner is declared, and the #404 runner-coverage guard cannot see that file shape (V19).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found, valid; byte-identical to `plan-iter3.json` |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | should_skip false (hash ef341cd5... differs from the iteration-2 target) |
| 0.5 cycle-count / session-total escalation | none |
| 0.6 lints | rc 0 with no findings: `plan_test_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint` (0 unjustified). `sg_closure_lint` (run from the installed package root): 40 entries, 0 without an enforcer. `plan_enumeration_lint`: 1 WARN, the quoted "exactly 9" (a lint artifact). `plan_grep_lint`: 17 WARNs, see N1. `ci_coverage_lint`: 1 WARN (oss-sast semgrep pip install, unrelated). `workspace_fragility_check`: high (pre-existing, LD17). `plan_live_progress_lint` (19) and `publication_boundary_lint` (591): pre-existing repository-wide findings; none is in a file this plan creates. |
| 0.7 spec-delta | `spec_lint --files <plan> --delta`: delta-no-sections. The plan declares no spec delta, so this is inapplicable. |
| `runtime_contract_walk` | WARN only: the cited `qor.*` modules live in the frozen wheel, not this repository (expected) |
| `prose_test_lint --tests-dir tests --enforce` | no `tests/` directory in this repository; inapplicable |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside META_LEDGER code spans (historical). The plan has no hit. |
| Version applicability | `version_applicability.validate` needs `pyproject.toml`, which is absent, so the check was manual: the latest tag is `v6.0.13` and `package.json` is 6.0.13, and the target v6.1.0 is above them. Applicable. |

### Empirical verification performed by the Judge

- **Citations**: I re-ran every `git show 938ed119:<path> | grep -n` citation: LD1 `frozenWheel.ts:12`, LD2 `validate-vsix.cjs:256`, LD6 `native-vsix-qualification.yml:29`, LD7 `QorScriptInvoker.ts:64` and `no-bare-exec.test.cjs:57`, LD9 `vsix-proprietary-guardrails.yml:56-62` (the six patterns), LD10 `native-targets.cjs:21`, LD11 `McpClientHost.ts:47`, LD14 (`hostLayouts.ts:80,83,103`, `tickers.js:40`, `no-bare-exec.test.cjs:132`), and the new LD22 `release.yml:131`, `:174`, `:227` and `:289`. Each reproduces exactly. `hostLayouts.ts:5` and `docs/ARCHITECTURE_PLAN.md:107` hold the quoted text.
- **Release path, traced job by job** (`release.yml`): `build` runs on ubuntu-24.04 with `contents: read, actions: read`. It runs `already-published` (:115), then `package-all-targets.cjs` (:121), the PDF step, and `verify-set "dist-vsix"` (:131), then uploads `vsix-targets`. `publish-vscode` and `publish-openvsx` run on ubuntu-24.04 with no `setup-node` and no `npm ci`. They download `vsix-targets`, then run `check-tag` and `verify-set` (:174, :227). `github-release` needs both publish jobs, downloads `vsix-targets` (:281-284), runs `verify-set` (:289), waits for marketplace byte parity against that artifact's `SHA256SUMS.txt` (:294), and attaches the files.
- **`verifySet`** (`release-artifacts.cjs:124-137`) calls `checkPackages`, which spawns `validate-vsix.cjs <file>` for every package (:61-64). The module header says "Node built-ins only (publish jobs run no npm ci)" (:9). The command table and the `verify-set` argv parsing are in `release-artifacts-cli.cjs:12-19,79-88`, not in `release-artifacts.cjs`.
- **Qualification path** (`native-vsix-qualification.yml`): `package-all` runs `package-all-targets.cjs` and then, in "Rehearse the release artifact steps", `release-artifacts.cjs verify-set dist-vsix --version` (:76) with the default mode. The 7 `smoke` legs (`Load packaged binary (${{ matrix.target }})`, :115) have `needs: package-all`. They check out only `FailSafe/extension/scripts` (`sparse-checkout`, :130-132) and run no `npm ci` and no compile. The alpine leg runs in a bare `node:22-alpine` container through `docker run` (:147-154). The packaged-VSIX extractor these legs use is described as "a dependency-free zip reader (works in a bare node:22-alpine container)" (`smoke-packaged-sqlite.cjs:8-9`). It does not handle Unix modes.
- **Receipt verifier**: `verifyHostInstallReceipt` is TypeScript in `src/qorlogic/qorHostReceiptVerify.ts:96`. It imports `./boundedReceiptRead` and `./hostLayouts` and is available only after `npm run compile`.
- **Test runner ownership** (`scripts/test-file-discovery.cjs`): `TEST_FILE_RE = /\.(test|spec)\.[cm]?[jt]s$/`, `runner-coverage` fails closed only on files that match it, and `run-node-tests.cjs` runs every `*.test.cjs`. `test:all` (package.json:828), which `release.yml` runs, does not include any `test:runtime`.
- **FX974 workflow test** (`releaseWorkflow.test.cjs:46-54`) asserts that the jobs downloading `vsix-targets` are exactly `["github-release", "publish-openvsx", "publish-vscode"]`, and (:56-58) that `github-release.needs` is exactly the two publish jobs.
- **Launcher trailing-data window**: I tried to extend the iteration-2 measurement (4096 bytes ran, 70000 did not) to 8 KiB-66 KiB. This host's Application Control policy refused to start the freshly built unsigned stubs (`OSError: [WinError 4551] An Application Control policy has blocked this file`), while the launchers built earlier still start. The 64 KiB bound therefore rests on the plan's measurement and on zipimport's documented end-record search (65535 + 22 bytes). See N5.
- **Feature rows**: FX944, FX993, FX1000, FX165, FX710, FX863, FX004, FX234, FX374 and FX1006 exist at the cited FEATURE_INDEX lines. Every new test path in the Feature Inventory exists (`installAuthorization.routes.test.ts`, `tickers-xss.test.ts`, `consumer/consumer-diagnostics.test.ts`, `pythonSafePath.test.cjs`, `qorConformanceProbe.test.cjs`, and the others). FX974 (:719), FX950 (:702) and FX911 (:655) name `release-artifacts.cjs`, `release.yml`, `native-vsix-qualification.yml`, `package-target.cjs`, `validate-vsix.cjs` and `.vscodeignore` as their implementation.
- **LD21 sizes**: re-measured `HubSnapshotService.ts` 303, `consumer-adapter.ts` 286, `qor-conformance-probe.cjs` 342, `QorLogicSkillIngestor.ts` 248, `installSkillsHandler.ts` 240, `main.ts` 508, `bootstrapServers.ts` 561, `integration-contracts.test.cjs` 1875, `release-artifacts.cjs` 249 and `release.yml` 311. All match.

### Grounds

**V15 (infrastructure-mismatch): after PR-1, the qualification workflow can never succeed, so the decision-7 gate can never pass and no release is possible.**
Evidence:
- LD22 makes the default `verify-set` refuse any win32 VSIX whose `runtime/MANIFEST.json` is not `signed: true`. Only the release build-job call (`release.yml:131`) gains `--pre-sign`. The plan says "every other `verify-set` call (the Marketplace, Open VSX and GitHub Release jobs at lines 174, 227 and 289) keeps the default".
- `native-vsix-qualification.yml:76` also calls `verify-set dist-vsix` with the default mode, inside `package-all`. The plan's edit to that workflow (Phase 1 Affected Files) adds only the `alpine-arm64` leg and a probe step, and it never mentions `:76`.
- Qualification builds are never signed (LD20 signs only in `release.yml`). After PR-1, `package-all` therefore fails at :76 for every version. Every `Load packaged binary (<target>)` leg (`needs: package-all`, :116) is skipped, including the new probe step.
- `qualification-check` passes only on a successful `workflow_dispatch` run with all 8 target jobs successful. That run cannot exist. The Q9 row cannot become `verified`. Phase 1 D4 ("the owner-dispatched qualification run shows the probe on all 8 legs") cannot be met at the PR-1 head. Even after the owner provisions signing, every release stays refused.

This repeats the V12 condition, "no compliant way to release", through a call site the plan did not enumerate.
Required correction: enumerate every `verify-set` caller, including `native-vsix-qualification.yml:76` and any test or recovery path such as `docs/RELEASE_RECOVERY.md`. Give the qualification rehearsal a mode that skips only the signed-runtime check, or an equivalent, so the 8-leg probe run can succeed on unsigned builds. Add a test asserting that the qualification workflow's set check cannot refuse on signing alone. This is a protected-workflow edit with owner GO.

**V16 (specification-drift): the PR-1 signed-runtime gate depends on strip code the plan declares only in PR-4, and the Phase 1 file list omits the module that owns the CLI.**
Evidence:
- LD22 (PR-1): a win32 VSIX passes only if "the strip-equivalence check (LD20) passes". T1.12 (PR-1, `releaseRuntimeGates.test.cjs`) requires "signed fixtures that strip back to the lock ... pass" and "a signed fixture with a changed `.py` file ... fails".
- The strip implementation is `scripts/embedded-runtime/authenticode-strip.cjs`, which is NEW in Phase 5 (PR-4). The `--signed` mode of `validate-runtime.cjs` is also listed only under Phase 5, and LD20's tooling is labelled "(PR-4)". Phase 1's Affected Files contain neither. PR-1 can therefore satisfy T1.12 only by shipping undeclared PR-4 code, or by duplicating the strip logic in `release-runtime-gates.cjs`, which would put the same domain logic in two modules.
- The `qualification-check` command and the `--pre-sign` option must be registered in the command table and the `verify-set` argv parsing, and both live in `scripts/release-artifacts-cli.cjs` (:12-19, :79-88; `release-artifacts.cjs:27,238-241` dispatches to it). That file is not in any Affected Files list. The plan says `history-check`'s "existing GitHub API pattern" will be reused, but that pattern is `liveLookups` in `release-github.cjs`, which is also undeclared.

Required correction: move the strip and signed-manifest rebuild modules, and their tests (T5.2-T5.3 equivalents), into PR-1, or make the PR-1 gate self-contained without duplicating logic. Declare `release-artifacts-cli.cjs`, and `release-github.cjs` if it changes, with their Razor dispositions.

**V17 (infrastructure-mismatch): the probe and the release gates are specified with prerequisites that their execution environments do not have.**
Evidence:
- LD18 step 3 requires that `qor-logic install ...` "produces a receipt that `verifyHostInstallReceipt` accepts". That function is TypeScript (`src/qorlogic/qorHostReceiptVerify.ts:96`, importing `boundedReceiptRead` and `hostLayouts`) and exists only after `npm run compile`. The qualification legs that LD18 and owner decision 7 assign the probe to check out only `FailSafe/extension/scripts` (`native-vsix-qualification.yml:130-132`), run no `npm ci` and no compile, and on alpine run in a bare `node:22-alpine` container. `probe-runtime.cjs` cannot call it there as specified.
- `probe-runtime.cjs <vsix>` must extract a POSIX runtime and then execute `bin/python3.11` and `launchers/qor-logic`, so the extraction must restore Unix modes from the zip external attributes. The only dependency-free extractor available in those legs (`smoke-packaged-sqlite.cjs`) ignores modes. The only zip library the plan adds is `yauzl`, a devDependency (LD6), which is absent there.
- The signed-runtime gate and the `validate-runtime.cjs` checks run inside `verify-set` in `publish-vscode`, `publish-openvsx` and `github-release`. Those jobs run no `npm ci`, and `release-artifacts.cjs:9` records the contract "Node built-ins only". The plan states no such constraint for `release-runtime-gates.cjs`, `validate-runtime.cjs` (zip mode, PE, ELF and Mach-O parsing) or the strip module. A `require('yauzl')` anywhere on that path fails every publish job.

Required correction: state that `probe-runtime.cjs`, `validate-runtime.cjs`, `release-runtime-gates.cjs` and the strip module use Node built-ins only. Name the receipt check that the probe runs without compiled TypeScript (for example a `.cjs` port with a parity test against `verifyHostInstallReceipt`). Name the mode-preserving extractor. Add a test that loads these modules without `node_modules`.

**V18 (feature-test-undeclared): verified features whose implementation the plan changes are undeclared, and the LD20 job graph breaks FX974's asserted invariants.**
Evidence:
- **FX974** (`docs/FEATURE_INDEX.md:719`, verified; implementation `release-artifacts.cjs`, `release.yml`, `native-vsix-qualification.yml`, `docs/RELEASE_RECOVERY.md`; tests `releaseArtifacts.test.cjs` and `releaseWorkflow.test.cjs`):
  - PR-1 changes what `verifySet` accepts and adds a build step.
  - PR-4's LD20 adds `sign-windows` downloading `vsix-targets` and switches the publish jobs to `vsix-targets-signed`. `releaseWorkflow.test.cjs:46-54` asserts that the downloaders of `vsix-targets` are exactly the three publish and release jobs, so that test fails.
  - LD20 does not say what `github-release` downloads. If it keeps `vsix-targets` (:281-284), its `verify-set` (:289) refuses the unsigned Windows files and its parity wait (:294) compares the marketplaces against the unsigned `SHA256SUMS.txt`. The release then stops after both marketplaces have published, which is the partial-release state FX974 exists to prevent.
  - FX974's "nothing is rebuilt or re-hashed per destination" contract (`release.yml:259-261`) changes when `SHA256SUMS.txt` is rewritten.
- **FX950** (:702; `package-target.cjs`, `validate-vsix.cjs`; `packageAllTargets.test.ts`): `package-target.cjs` now builds the runtime and refuses POSIX targets on win32 hosts (LD6), and `targets.json` gains fields (`package-all-targets.cjs`).
- **FX911** (:655; `validate-vsix.cjs` hygiene and `.vscodeignore`): `.vscodeignore` gains the `runtime/**` exclusion and re-include, and its comment at :37-42 is rewritten.

Required correction: add MODIFIED rows for FX974, FX950 and FX911 with behavioral descriptors and test paths. Specify the full LD20 artifact graph: which artifact `github-release` downloads, how `SHA256SUMS.txt` and the parity wait bind to the signed set, and how `docs/RELEASE_RECOVERY.md` changes. List `releaseWorkflow.test.cjs` and `releaseArtifacts.test.cjs` in the affected files with the changed assertions.

**V19 (specification-drift): the LD23 real-runtime test design contradicts the phase test lists and falls outside the #404 runner-coverage guard. Iteration-2 N2 is not closed.**
Evidence:
- LD23: T1.6, T1.10, T2.7, T3.3 and the Phase 4 real-runtime decisions "live in `*.runtime.cjs` files run by a new `npm run test:runtime`". The phase lists say otherwise:
  - T1.6 and T1.10 are listed under `embeddedRuntimeBuild.test.cjs`. The Feature Inventory row "NEW (embedded runtime build)" cites that file for T1.6 and T1.10.
  - T2.7 is listed under `embeddedRuntime.test.cjs` and T3.3 under `runtimePathContribution.test.cjs`.

  `run-node-tests.cjs` runs every `*.test.cjs`. Read literally, `test:node`, which `release.yml` runs through `test:all`, must either have a built runtime or skip these cases. That is the N2 condition LD23 was meant to remove.
- No `*.runtime.cjs` file and no `test:runtime` runner script appears in any Affected Files list. The `package.json` script alone cannot build "the host target from the lock".
- `test-file-discovery.cjs` `TEST_FILE_RE = /\.(test|spec)\.[cm]?[jt]s$/` does not match `*.runtime.cjs`. The #404 guard (`check-test-runner-coverage.cjs`), which "fails CLOSED" so that no test file goes unexecuted, therefore cannot see these files, and no workflow runs `test:runtime`. This is the "a test nothing runs reads as coverage" state that #404 was opened to prevent.

Required correction: name every `*.runtime.cjs` file and its cases, and remove those cases from the `.test.cjs` lists and Feature Inventory descriptors. Declare the runner. Extend `test-file-discovery.cjs` so the runtime shape is claimed by a named runner, and so the guard fails on a runtime file that no runner owns. State where `test:runtime` executes (for example the qualification legs or a named local gate) and how its result is bound to the head.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1 | CLOSED, no regression | LD9 six patterns unchanged; T1.4 now evaluates the `extension/runtime/` path form (`envelope.py` matches) |
| V2 | CLOSED, no regression | LD7 `isolatedPythonEnv`, `embeddedArgv` sole writer, inherited by children; unchanged |
| V3 | CLOSED, no regression | Windows PE stubs, no `.cmd`; shebang now `<launcher_dir>\..\python.exe` from `runtime/launchers/` |
| V4 | CLOSED, no regression | hosted adapter still a non-goal; native stdio route only |
| V5 | CLOSED, no regression | caller list and dispositions unchanged |
| V6 | CLOSED, no regression | FX003/FX033/FX360-363/FX369/FX370 keys unchanged |
| V7 | CLOSED, no regression | LD15/LD16 unchanged; T2.9 adds the status fields |
| V8 | CLOSED, improved | LD8 now adds no license classifier (PEP 639) |
| V9 | CLOSED in design | per-family verification unchanged; whether the probe can run on the legs at all is V15 and V17 |
| V10 | CLOSED, extended | LD21 now names every oversize touched file |
| V11 | CLOSED | `policy-evaluate` removed from LD12, `types.ts` and `embeddedQorProvider.ts`; LD18 no longer runs `policy --help`; a capability is added only with a negative-decision test |
| V12 | NOT CLOSED (residual in V15, V16, V17) | both gates now fail closed, which addresses the refusal half; but the qualification run they require cannot succeed (V15), the PR-1 gate needs PR-4 code (V16), and the gate and probe prerequisites are missing in their jobs (V17). The plan still has no compliant way to release. |
| V13 | CLOSED | `runtime/launchers/` on every target; only that directory reaches PATH; `$root` is the parent of the launcher directory; T3.3 asserts no `python*`, `pip*` or `idle*` file |
| V14 | CLOSED | all ten rows added with behavioral descriptors and existing or new test paths; FX944 and FX993 have stated new homes. New undeclared rows are V18. |
| iter-2 N1 | addressed | the grep-lint false positives are re-verified, see N1 |
| iter-2 N2 | NOT CLOSED | V19 |
| iter-2 N3 | CLOSED | T1.4 uses the VSIX path form |
| iter-2 N4 | CLOSED in text | LD20 rebuilds the unsigned manifest from stripped bytes; placement is V16 |
| iter-2 N5 | CLOSED | no classifier with `License-Expression` |
| iter-2 N6 | CLOSED | LD21 enumerates the files |
| iter-2 N7 | CLOSED | real-chain ledger fixtures; the no-parseable-entry ledger is excluded as an intact fixture |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual; the tool's prerequisite is absent) |
| Security (L3) | No auth stubs or hardcoded secrets. The LD22 gates fail closed. See N2-N4 for signed-mode and evidence-binding gaps. No L3 ground. |
| OWASP Top 10 | A03: launchers and spawns use list-form argv. `--sign-command <template>` must not be shell-executed (N4). A04: fail-closed gates. A08: no unsafe deserialization. PASS |
| Ghost UI | The readiness panel and the Console tile are backed by the payload and the router. PASS |
| Section 4 Razor | LD21 call-site rule; every new file at most 250 lines. `release-artifacts-cli.cjs` is undeclared (V16). PASS for the declared files. |
| Self-application (`originating_remediation` set) | #463 gate 7 (real conformance evidence) and decision 7 cannot be evidenced while V15 stands. #668 "no BLOCK-to-ALLOW" is honored after V11. |
| Test Functionality | Every described test invokes its unit and asserts on output. Test placement and runner ownership are V19. |
| Feature Test Coverage | VETO: V18 |
| Dependency | `yauzl` exact devDependency (build only; see V17). Python and distlib pins unchanged. `azure/login` must be SHA-pinned like every other action (N4). PASS |
| Macro-Level Architecture | Provider boundary, router and lock are sound. V16 risks duplicated strip logic. |
| Infrastructure Alignment | VETO: V15, V17 |
| Filter-Stage Ordering | `buildRuntime` order unchanged and valid. In `release.yml` the order is: qualification check before packaging, the signed check after signing and before publish. PASS in design. |
| Orphan Detection | `*.runtime.cjs` files and their runner are undeclared and unclaimed by the #404 runner map (V19). |
| Execution-Continuity | not declared, inapplicable |

### Required actions (Governor: amend plan text, then re-run /qor-audit as iteration 4)

1. V15: cover `native-vsix-qualification.yml:76` and every other `verify-set` caller so that the unsigned qualification run can succeed while the publish jobs still refuse unsigned Windows runtimes. Add the test. Protected workflow, owner GO.
2. V16: put the strip and signed-manifest rebuild in PR-1, or make the PR-1 gate self-contained without duplication. Declare `release-artifacts-cli.cjs` and any `release-github.cjs` change.
3. V17: add a built-ins-only constraint and test for the probe, validator, gates and strip module. Name the receipt check and the mode-preserving extractor that are usable in a sparse, uncompiled checkout and in `node:22-alpine`.
4. V18: declare FX974, FX950 and FX911. Specify the complete LD20 artifact graph, including `github-release`, `SHA256SUMS.txt` parity and the recovery document, together with the `releaseWorkflow.test.cjs` changes.
5. V19: make LD23 consistent. Name the `*.runtime.cjs` files and the runner, extend the #404 runner map, and state where `test:runtime` runs and how it is bound to the head.

### Non-blocking notes

- N1 `plan_grep_lint`: the 10 "does not reproduce" WARNs are false positives; each cited line holds the quoted text at `938ed119`. The 7 "no grep-evidence" citations were verified by hand, as in iteration 2.
- N2 LD10 does not say what the default (non-`--signed`) mode does with `signed: true`. If it simply skips the lock comparison, a non-win32 VSIX marked `signed: true` with a self-consistent manifest bypasses the lock binding in `verify-set`, because LD22's signed check covers win32 only. State that `signed: true` on a non-win32 target is refused.
- N3 `SIGNING.json` carries file, subject and thumbprint, but no per-file sha256. The Linux publish jobs trust it. Bind each entry to the signed file's digest so the evidence cannot describe other bytes.
- N4 The LD20 job needs `permissions: id-token: write` for GitHub OIDC (the workflow default is `contents: read`). `azure/login` should be SHA-pinned like every other action in the file. `--sign-command <template>` should be executed as list-form argv, not through a shell (A03).
- N5 This host's Application Control policy blocked freshly built unsigned launcher stubs (WinError 4551). That supports owner decision 8. It also means that, before signing, unsigned Windows runtimes may be refused on machines with Smart App Control, and `test:runtime` and Q1 should record the policy state. The 64 KiB trailing-data bound was not re-measured here.
- N6 Owner decision 8 says that the post-sign manifests "are recorded as release evidence". `SIGNING.json` is not one of the release assets (`expectedAssets`), and the workflow artifact expires after 90 days. Name a durable home for it.
- N7 `workspace_fragility_check` remains high, which is pre-existing (LD17).

## Documentation Drift

- Topology: tier 'system' requires a registered architecture authority; there are multiple registered authorities (ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md).
- Glossary: declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V15-V19 (V15 and V18 change protected workflows and need owner GO at merge), then re-run `/qor-audit` as iteration 4. `/qor-implement` is not authorized.
