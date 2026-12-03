# AUDIT REPORT

**Tribunal Date**: 2026-11-29T16:05:00Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 5, sha256 3929b32daffe48ffd7999d308bec4f7831b81fc53906ab31f72dd60154a6c2ff)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter5.json`, which is byte-identical to `plan.json`. The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `8e38bf30`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe docs/RELEASE_RECOVERY.md` is empty, so every file cited below is the protected-main file.
**Session**: `2026-11-26T0731-e7a823`
**Prior audits**: `AUDIT-PLAN-iter1.md` (V1-V10; ledger #1010, SG #352), `AUDIT-PLAN-iter2.md` (V11-V14; #1011, SG #353), `AUDIT-PLAN-iter3.md` (V15-V19; #1012, SG #354), `AUDIT-PLAN-iter4.md` (V20-V23; #1013, SG #355)
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted.
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-iter5`. No file was downloaded in this audit.

---

## VERDICT: VETO

---

### Executive Summary

Owner decision 9 changes what this program must deliver on the release path. It no longer has to sign, verify signed files or gate on qualification. It has to refuse every release set that contains the runtime. The narrowed LD22 block does that against `release.yml` as it is today: the build job refuses before the `vsix-targets` upload, so no publish job and no GitHub Release job ever receives a runtime set. `verifySet`, qualification and provenance keep their current calls. The LD23 `local` runner rule and the LD24 require graph hold against the code they cite. V12, V16, V17, V19, V20, V21 and V23 are closed. V22 is closed in the Feature Inventory but not in the Unit Tests list.

Four new grounds block implementation:

- **V24.** Two per-PR workflows that the plan never mentions run `package-target.cjs linux-x64`. After PR-1 they download and build a Linux runtime on hosted runners on every pull request and branch push, under 10-minute timeouts. They also validate it against a linux-x64 lock digest that the plan only says will be produced "on a Linux host".
- **V25.** Removing signing left the `signed` manifest branch undefined. LD10 binds a runtime to the lock only when it is unsigned, and sends the signed case to LD20, which now defines nothing. Read literally, a manifest that says `signed: true` skips the only lock check in the program.
- **V26.** The Feature Inventory has no row for FX1003 (the integration-contract check), although PR-1, PR-2 and PR-3 all change it. The LD18 probe and the `test:runtime` runner have no row and no test of their failure behavior.
- **V27.** T1.4 and T1.5 run in `test:node` on "the real 0.176.1 wheel" and its dist-info. No such file is in the repository, and the plan names no source. In CI that test must fetch from the network, skip, or fail.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter5.json`; `plan_sha256` = target sha |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | should_skip false (3929b32d... differs from the iteration-4 target a3dbff22...) |
| 0.5 cycle-count / session-total escalation | `check` None, `check_session_total` None |
| 0.6 lints | These returned rc 0 with no findings: `plan_test_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` and `gate_schema_freeze_lint`. `sg_closure_lint`, run from the installed package root, found 40 entries and none without an enforcer. `plan_enumeration_lint` gave 1 WARN, the quoted upstream "exactly 9" (a lint artifact, as before). `plan_grep_lint` checked 24 citations and gave 19 WARNs (see N1). `ci_coverage_lint` gave 1 WARN, the oss-sast semgrep pip install, which is unrelated. `workspace_fragility_check` reports high, as before (LD17). `plan_live_progress_lint` and `publication_boundary_lint` (592) report findings that already exist across the repository; none is in a file this plan creates. |
| 0.7 spec-delta | `spec_lint --delta --files <plan>`: delta-no-sections. The plan declares no spec delta, so this step does not apply. |
| `runtime_contract_walk` | WARN only: the cited `qor.*` modules live in the frozen wheel, not in this repository, as expected |
| `prose_test_lint --tests-dir tests --enforce` | does not apply: this repository has no `tests/` directory |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries. The plan has no hit. |
| Version applicability | `version_applicability.validate` needs `pyproject.toml`, which is absent, so I checked by hand. The latest tag is `v6.0.13` and `package.json` is 6.0.13; the v6.1.0 target is above both. The version applies. |

### Empirical verification performed by the Judge

- **Diff**: `diff plan-iter4.md <plan>` changes the iteration line, the boundaries (64 KiB wording, the release block), the non-goals, the iteration-4 history paragraph, decision 4's directive date, the new owner decision 9, LD20 (now no signing), LD22 (now a block), LD23 (the `local` runner), LD24 (the module set), the Phase 1 file and test lists, Phase 5 (T5.2-T5.4 removed, Q9 and Q11), D2 and D4, "Not claimed" and the Feature Inventory rows. LD1-LD19 and LD21 are unchanged except for LD10 and LD11, which only lost text. So V1-V11, V13 and V14 cannot have regressed through the text.
- **New citations**, checked by hand with `git show 938ed119:<path> | grep -n`:
  - `release.yml`: `verify-set` at 131, 174, 227 and 289.
  - `smoke-packaged-sqlite.cjs:46`: `inflateRawSync`.
  - `integration-contracts.test.cjs:670`: `const runner = ctx.runnerFor(`.
  - `releaseArtifacts.test.cjs:378-390`: the built-ins walk.
  - `native-targets.cjs`: zero `require(`.

  Each reproduces exactly.
- **LD22 against `release.yml`**: I checked every job that uploads, publishes or attaches.
  - `build`: runs `already-published` (:115), `package-all-targets` (:121), the PDF step (:128), `verify-set` (:131), the target-set assertion (:132) and the `vsix-targets` upload (:139). The only other upload is the governance context (:91-94), which is not a VSIX.
  - `publish-vscode` and `publish-openvsx`: checkout, download, `check-tag`, `verify-set` (:174/:227), `sha256sum`, then publish.
  - `github-release`: `needs: [publish-vscode, publish-openvsx]`, then `verify-set` (:289), the parity wait (:294) and `publish-release` (:311).
  - An unconditional block between :131 and :139 stops the run before any upload, so the three consumers never start. Their own block steps are defense in depth. The existing order tests in `releaseWorkflow.test.cjs` still hold: steps run `check-tag` then `verify-set` then publish (:36-44), `release-artifacts.cjs` steps are unconditional (:43), the downloader set is unchanged (:46-54), and the build runs pack < pdf < verify < upload (:105-110).
  - No other workflow publishes: `vsce publish`, `ovsx publish` and `publish-release` appear only in `release.yml`.
- **LD22 against the scripts**:
  - `release-artifacts-cli.cjs` (90 lines) is a command table. The new entry and its `./release-runtime-gates.cjs` require keep `releaseArtifacts.test.cjs:378-391` valid: the walk recurses on `"./"` specifiers, and `./embedded-runtime/zip-read.cjs` is one.
  - `verifySet` (`release-artifacts.cjs:124-136`) is unchanged, so qualification :76 (`verify-set`, `rehearse`) and `verify-release-provenance.cjs --local` keep their calls.
  - Through `validateVsix` (:61-64), `verifySet` spawns `validate-vsix.cjs`. LD10 makes that script require `runtime/MANIFEST.json`. A set without the runtime therefore fails `verify-set`, and a set with it fails the block. Every release refuses, which is decision 9 as the owner accepted it.
  - The manual recovery path (`docs/RELEASE_RECOVERY.md:50,65-66,74`) runs `verify-set` and `publish-release`, which do not call the block (N3).
- **LD23 against the runner code**:
  - `test-file-discovery.cjs:18,25-34`: no file under `src` matches `.runtime.[cm]?[jt]s` today. Non-`.cjs` runtime shapes would return null and fail the coverage guard, which is fail-closed.
  - `run-node-tests.cjs:16-18` keeps only `.test.cjs`.
  - `integration-contracts.test.cjs:670-679`: a `local` runner is reported `proving-test`, so a contract cannot pass even though `okDepth` for `live-service` is `!!runner`.
  - The rule holds.
- **Callers of `package-target.cjs`** (`grep -rn package-target .github tools scripts`):
  - `package-all-targets.cjs` (release and qualification)
  - `.github/workflows/vsix-proprietary-guardrails.yml:43` (every `pull_request`, push to main, `timeout-minutes: 10` at :22)
  - `.github/workflows/repo-standards-enforcement.yml:70-71`, which also runs `validate-vsix` (pull requests to main and `release/**`, and pushes to `plan/**`, `feat/**`, `fix/**`, `release/**`, `hotfix/**`; `timeout-minutes: 10` at :27)
  - `tools/reliability/prepush-validate.ps1:133` (`--host`)

  The plan names only the first.
- **Real-wheel inputs**: `git ls-files | grep -E '\.whl$|dist-info|RECORD$'` returns nothing.

### Grounds

**V24 (infrastructure-mismatch): `package-target.cjs` has untraced CI consumers. After PR-1, they build the runtime on hosted runners on every pull request and branch push, and depend on a lock entry that the plan does not show will exist.**
Evidence:
- Phase 1 changes `package-target.cjs` to "build the target's runtime into `runtime/` before `vsce`", with no condition. It changes `validate-vsix.cjs` to run `validateRuntimeEntries`, which requires `runtime/MANIFEST.json` and compares its sha256 with the lock (LD10).
- Two workflows call both scripts, and the plan mentions neither:
  - `vsix-proprietary-guardrails.yml:43`: `node scripts/package-target.cjs linux-x64 --out guardrails-linux-x64.vsix`, on every `pull_request`, under a 10-minute timeout.
  - `repo-standards-enforcement.yml:70-71`: `package-target.cjs linux-x64`, then `validate-vsix.cjs`, on pull requests to main and pushes to `feat/**`, `fix/**` and similar branches, under a 10-minute timeout.
- After PR-1, each push to this program's own branch runs these jobs. Each run downloads the linux-x64 archive (30.8 MB) and the wheels over HTTPS with no cache, extracts them, builds the runtime and packages it. The program then pays hosted Actions minutes and network egress on every push. The plan states the opposite: real VSIX builds run locally, and "POSIX targets: built and probed on their own runners by the qualification workflow (owner-dispatched)" (Phase 1 Unit Tests), with no hosted CI because of the budget rule (LD23). The 10-minute timeouts were never checked against a runtime build.
- `repo-standards-enforcement` validates the linux-x64 VSIX against the lock's linux-x64 manifest digest. Phase 1 says only that the digest is filled "on a Linux host" (Changes). It does not say that the digest exists, or reproduces on `ubuntu-latest`, before PR-1's own CI runs. If it does not, every pull request to main fails `embedded-runtime-manifest-drift` from the moment PR-1 lands.
- `vsix-proprietary-guardrails.yml` is the workflow LD9 depends on. After PR-1 it scans a runtime VSIX, which is the real end-to-end proof of LD9, but the plan neither claims nor plans that proof.
- `prepush-validate.ps1:133` (`--host`) also starts building the host runtime on each local pre-push validation. The plan does not mention this either.

Required correction: trace every caller of `package-target.cjs` and `validate-vsix.cjs`. State for each workflow whether it builds the runtime (and the cache, network and timeout consequences) or packages without it (and how `validate-vsix` then behaves). State when and where the linux-x64 lock digest is produced, so that PR-1's own CI can pass. Then either declare the workflow consequences, with owner GO for any protected change, or keep these jobs from building the runtime. This is a Plan-text ground.

**V25 (specification-drift): removing signing left the `signed` branch of the manifest undefined, and the literal LD10 rule fails open on it.**
Evidence:
- LD5: the manifest carries "`signed` (false from the build; true only after LD20)".
- LD10: "unsigned, its sha256 equals the lock" ... "The signed-tree mode is LD20." T1.9: "an unsigned manifest whose sha differs from the lock fails".
- LD20 in iteration 5 says "this program does not sign, verify signatures or define signing evidence". No signed-tree mode exists anywhere in the plan.
- LD10's lock comparison is the program's only binding between a packaged runtime and the reviewed lock. The extension at activation (Phase 2) verifies only against the manifest in the same VSIX. The plan says nothing about what `validate-runtime.cjs`, `validate-vsix.cjs` or `resolveEmbeddedRuntime` do with a manifest whose `signed` is `true` or missing. Read as written, such a runtime skips the lock comparison and still passes the self-consistent manifest checks. No test refuses it. Iteration 3 N2 had made the signed case refusal explicit, and iteration 5 dropped it along with the signing code.
- LD11 still points to LD20 for the 64 KiB signature bound ("A release signature therefore must stay under 64 KiB (LD20)"). LD20 no longer mentions it.

Required correction: state that in this program every manifest whose `signed` is not exactly `false` is refused, with a named reason, by `validate-runtime.cjs` (LD10) and by `resolveEmbeddedRuntime` (Phase 2). Add tests for `signed: true` and for a missing `signed`. Remove "The signed-tree mode is LD20" and the other LD20 back-references, or point them at the release-integration plan. This is a Plan-text ground.

**V26 (feature-test-undeclared): the Feature Inventory omits FX1003 and the new qualification probe, although the plan changes and adds them.**
Evidence:
- FX1003 (`docs/FEATURE_INDEX.md:748`, the integration customer-value contracts check, proven by `src/test/docs/integration-contracts.test.cjs`) is changed in three PRs:
  - PR-1 adds the `local` runner refusal to its proving-test rule (LD23).
  - PR-2 changes `NAMED_HITS` and rewrites the `qor-logic-consumer` contract.
  - PR-3 adds the `governance-provider` contract and a new `McpClientHost` consumer.

  No Feature Inventory row names FX1003.
- The LD18 probe (`probe-runtime.cjs`) is new. It is the only thing that runs the runtime on 7 of the 8 targets, and owner decision 7 relies on it. Its failure detection has no row and no test: a damaged ledger must exit non-zero, planted-package output must fail it, and a changed runtime tree must fail it. T1.14 checks only its require graph, and `releaseWorkflow.test.cjs` checks only that the step is present. If the probe returned success on every step, no declared test would fail.
- `run-runtime-tests.cjs` must "fail, never skip, when neither yields a verified runtime" (LD23). No test checks that.

Required correction: add a MODIFIED row for FX1003 whose descriptor names the `local`-runner refusal at node and live-service depth. Add a NEW row and a fixture test for the probe that runs it on fixture runtimes and asserts `embedded-runtime-probe-failed:<step>` for each failure class. Add a test that `run-runtime-tests.cjs` exits non-zero with no runtime. This is a Plan-text ground.

**V27 (specification-drift): two `test:node` cases depend on a real artifact that the repository does not contain and the plan does not provide.**
Evidence:
- T1.4: "the real 0.176.1 wheel's RECORD path list has exactly one match ... and the built tree from it has none". T1.5: "`license-reconcile` on the real 0.176.1 dist-info". Both are in `embeddedRuntimeBuild.test.cjs`, which runs in `npm run test:node`. That runs in `release.yml` `test:all` (:85) and in every local validation.
- No wheel, dist-info or RECORD is tracked (`git ls-files` finds none). The wheel exists only in the build's download cache, which CI does not have.
- LD23 moves every case that needs a built runtime into `test:runtime`, which "fails, never skips". It sets no rule for the real-wheel cases left in `test:node`. They must either fetch from PyPI inside a unit test, skip silently when the cache is absent (so the claimed proof is never run in CI), or fail.

Required correction: name the source of the real 0.176.1 inputs for T1.4 and T1.5. One option is committed fixtures extracted from the pinned wheel (RECORD, METADATA, LICENSE), checked against the wheel digest. Another is moving the two cases into `test:runtime`. State that a missing input fails the test. This is a Plan-text ground.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1 | CLOSED, no regression | LD9 and T1.4's pattern table unchanged (input source is V27) |
| V2 | CLOSED, no regression | LD7 unchanged |
| V3 | CLOSED, no regression | LD11 launcher rule unchanged |
| V4 | CLOSED, no regression | hosted adapter still a non-goal |
| V5 | CLOSED, no regression | Phase 2 caller list unchanged |
| V6 | CLOSED, no regression | FX keys unchanged |
| V7 | CLOSED, no regression | LD15/LD16 unchanged |
| V8 | CLOSED, no regression | LD8 unchanged |
| V9 | CLOSED, no regression | LD18 probe and 8-leg workflow change unchanged |
| V10 | CLOSED, no regression | LD21 unchanged; new files within limits |
| V11 | CLOSED, no regression | LD12 unchanged |
| V12 | CLOSED by owner decision 9 | The requirement is now that nothing with the runtime is released. The build-job block stops every runtime set before the `vsix-targets` upload, and the consumer jobs block again. Release resumes only through the release-integration plan, as the owner accepted. |
| V13 | CLOSED, no regression | PATH rule unchanged |
| V14 | CLOSED, no regression | rows unchanged |
| V15 | CLOSED, no regression | `verifySet` and qualification :76 unchanged |
| V16 | CLOSED | `release-github.cjs` untouched; `release-artifacts-cli.cjs` declared with a command-table change only |
| V17 | CLOSED | LD24 names the true set (including `native-targets.cjs`, which has no `require`), and `releaseArtifacts.test.cjs:378-391` covers the gate module through `./` requires. The modified `package-all-targets.cjs` is also in that graph (N2). |
| V18 | CLOSED, no regression | FX974/FX950/FX911 rows kept |
| V19 | CLOSED | runtime files, runner and runner rule declared; the contract consumer is handled (V23) |
| V20 | CLOSED as out of scope (owner decision 9) | no signed-file verification in this program; LD20 records that the release-integration plan must preserve exact unsigned bytes, including the stub checksum and zip tail |
| V21 | CLOSED | the gate module requires only built-ins and `./embedded-runtime/zip-read.cjs`; T1.14 walks `./` and `../` |
| V22 | PARTLY CLOSED | The Feature Inventory is re-keyed, with three runtime rows and a build row for T1.1-T1.5 and T1.11. T1.6 and T1.10 are still bullets under the `embeddedRuntimeBuild.test.cjs:` heading in the Phase 1 Unit Tests (plan lines 194-201), with only an inline annotation; iteration 4 required moving them out. |
| V23 | CLOSED | the `local` runner is reported `proving-test` at any depth, and a fixture test is declared at node and live-service depth |
| iter-4 N1-N9 | addressed or moot | N2, N3 and N8 are moot with signing gone. N4 gets a recovery paragraph (see N3 below). N5 puts the fixtures in the sparse path. N6 is accepted by the owner (decision 9). N7 is historical text. N9 is pre-existing. |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | No auth stubs or hardcoded secrets. The release block fails closed (unreadable or truncated VSIX refused, T1.12). VETO contribution: V25 (lock binding skipped for a non-`false` `signed` value). |
| OWASP Top 10 | A03: list-form argv. A04: V25 is a potential fail-open on the lock binding. A08: no unsafe deserialization. |
| Ghost UI | readiness panel and Console tile backed by payload and router. PASS |
| Section 4 Razor | new files at most 250 lines. `release-artifacts-cli.cjs` (90) gets one table entry; `release-artifacts.cjs` (249) gets no change. See N4 on the 1875-line contract test. PASS |
| Self-application (`originating_remediation` = #463/#668/#679) | #463 asks for real conformance evidence. V26 (probe failure detection untested) and V27 (real-wheel input unsourced) weaken it. |
| Test Functionality | Every described test invokes its unit. VETO contribution: V27 (input absent in CI) |
| Feature Test Coverage | VETO: V26 |
| Dependency | no new runtime dependency; `yauzl` is a build-only devDependency, kept off the paths that run without `npm ci`. PASS |
| Macro-Level Architecture | the block is one module in the existing command table. PASS |
| Infrastructure Alignment | VETO: V24 |
| Filter-Stage Ordering | build: `already-published`, package, PDF, `verify-set`, target-set assertion, block, upload. Consumers: `verify-set`, block, publish or attach. PASS |
| Orphan Detection | every new file is claimed by a runner, a workflow or the build. PASS |
| Execution-Continuity | not declared, so this pass does not apply |

### Required actions (Governor: amend plan text, then re-run /qor-audit as iteration 6)

1. V24: trace `vsix-proprietary-guardrails.yml:43`, `repo-standards-enforcement.yml:70-71` and `prepush-validate.ps1:133`. State whether each builds the runtime, with its cache, network and timeout consequences, and when the linux-x64 lock digest is produced.
2. V25: refuse every manifest whose `signed` is not exactly `false`, in `validate-runtime.cjs` and in `resolveEmbeddedRuntime`, and test it. Remove or retarget the LD20 back-references in LD5, LD10 and LD11.
3. V26: add an FX1003 row, a probe row with a fixture failure-detection test, and a test that `run-runtime-tests.cjs` fails without a runtime.
4. V27: name the source of the real 0.176.1 inputs for T1.4 and T1.5, or move those cases to `test:runtime`, and make a missing input a failure.
5. V22 residual: move T1.6 and T1.10 out of the `embeddedRuntimeBuild.test.cjs` bullet list.

### Non-blocking notes

- N1 `plan_grep_lint`: the 11 "does not reproduce" WARNs are false positives; each cited line holds the quoted text at `938ed119`. The 8 "no grep-evidence" citations were verified by hand, as were the iteration-5 citations listed above.
- N2 LD24 says the release jobs "reach only `release-runtime-gates.cjs` and `zip-read.cjs`". `release-artifacts.cjs:25` also requires `package-all-targets.cjs`, which PR-1 modifies to record runtime digests. That script is in the publish-job require graph, where `npm ci` does not run. Any new require there must stay built-in or `./`. The existing walk at `releaseArtifacts.test.cjs:378` would catch a violation, but LD24 does not name the file.
- N3 `release-artifacts-cli.cjs publish-release` (the attach command, also the documented manual recovery at `RELEASE_RECOVERY.md:74`) does not call `runtimeReleaseBlock`, and the recovery steps (:50, :65-66) do not run it. Exposure is low: recovery reuses a `vsix-targets` artifact, and the build job can no longer upload one with a runtime. But the code-level attach path is not itself blocked.
- N4 LD21 limits `integration-contracts.test.cjs` (1875 lines) to a net delta of +3. The PR-1 fixture case for the `local` runner at two depths will exceed that unless it goes into a new file. The LD21 escape hatch (declare further modules in the implement record) covers this; the implementer must use it.
- N5 The plan has three consecutive `## Phase 1` headings (lines 147-149), two of them empty. Phase-section parsers may read them as empty phases.
- N6 With LD10 requiring the runtime in every VSIX, the "set with no runtime passes" branch of the block can never pass `verify-set` in `release.yml`. This is consistent with decision 9 and is recorded only for clarity.
- N7 `workspace_fragility_check` remains high (pre-existing, LD17).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V24-V27 and the V22 residual, then re-run `/qor-audit` as iteration 6. `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
