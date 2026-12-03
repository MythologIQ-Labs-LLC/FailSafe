# AUDIT REPORT

**Tribunal Date**: 2026-11-29T09:05:00Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 4, sha256 a3dbff22ca52c9aa33c6eab776dc9d0624fef7c1fe4f0f7ee043a5c1fd71f482)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter4.json` and in `plan.json`, which is byte-identical to it (both d2b1066a...). The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `48733a53`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe` is empty, so every file cited below is the protected-main file.
**Session**: `2026-11-26T0731-e7a823`
**Prior audits**: `AUDIT-PLAN-iter1.md` (V1-V10; ledger #1010, SG #352), `AUDIT-PLAN-iter2.md` (V11-V14; ledger #1011, SG #353), `AUDIT-PLAN-iter3.md` (V15-V19; ledger #1012, SG #354)
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted.
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-iter4`. Downloaded files were read only by scripts kept in a separate directory and run with `py -3 -I`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 4 closes V15 and V18. It partly closes V16, V17 and V19. V1-V11, V13 and V14 have not regressed. V12 is still not closed.

The separate `signed-runtime-check` command removes the qualification breakage. Moving the strip and zip modules into PR-1 removes the cross-PR dependency. The plain-CommonJS receipt check is sound: I reproduced it against a real 0.176.1 install, and all 78 receipt files are byte-identical to `qor/dist/variants/claude/`.

Four new grounds block implementation:

- **V20.** The Authenticode strip rule cannot reproduce the unsigned launchers. The pinned distlib stub has a nonzero PE checksum, and every launcher ends in zero bytes. A correctly signed Windows set therefore never matches the lock, and the release path stays closed even after signing exists. This is the V12 residual.
- **V21.** The LD24 "require only each other" rule and T1.14 contradict LD10 (reuse `native-targets.cjs`) and LD22 (use the `release-github.cjs` client, which exports no such client). The plan also claims an existing built-ins test stays unchanged, but that test fails on the cross-directory require this design needs.
- **V22.** The Feature Inventory still credits T1.6 and T1.10 to `embeddedRuntimeBuild.test.cjs`. No row names a `*.runtime.cjs` file. Iteration 3 V19 required both corrections.
- **V23.** `runnerFor` has a third consumer, the integration-contract proving-test check. It reads any non-null runner as "a CI runner". Mapping `*.runtime.cjs` to a runner that no CI runs lets a contract cite an unexecuted test as its proof. That is the #404 condition.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter4.json`; `plan_sha256` = target sha |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | should_skip false (a3dbff22... differs from the iteration-3 target ef341cd5...) |
| 0.5 cycle-count / session-total escalation | `check` None, `check_session_total` None |
| 0.6 lints | rc 0 with no findings: `plan_test_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint`. `sg_closure_lint` (run from the installed package root): 40 entries, 0 without an enforcer. `plan_enumeration_lint`: 1 WARN, the quoted upstream "exactly 9" (a lint artifact, as before). `plan_grep_lint`: 24 citations checked, 19 WARNs, see N1. `ci_coverage_lint`: 1 WARN (oss-sast semgrep pip install, unrelated). `workspace_fragility_check`: high (pre-existing, LD17). `plan_live_progress_lint` (19) and `publication_boundary_lint` (591): pre-existing repository-wide findings; none is in a file this plan creates. |
| 0.7 spec-delta | `spec_lint --delta`: delta-no-sections. The plan declares no spec delta, so this is inapplicable. |
| `runtime_contract_walk` | WARN only: the cited `qor.*` modules live in the frozen wheel, not this repository (expected) |
| `prose_test_lint --tests-dir tests --enforce` | no `tests/` directory in this repository; inapplicable |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside historical META_LEDGER code spans. The plan has no hit. |
| Version applicability | `version_applicability.validate` needs `pyproject.toml`, which is absent, so the check was manual: the latest tag is `v6.0.13` and `package.json` is 6.0.13, and the target v6.1.0 is above them. Applicable. |

### Empirical verification performed by the Judge

- **Diff**: `diff plan-iter3.md <plan>` changes only the iteration history, LD18 (the receipt check), LD20, LD22, LD23, the new LD24, the Phase 1 file and test lists (T1.6, T1.10, T1.12-T1.14 and the `releaseWorkflow.test.cjs` assertions), the Phase 2 and Phase 4 runtime files, the Phase 5 files, T5.4, D2, D4, and three new feature rows. LD1-LD17, LD19 and LD21 are unchanged, so V1-V11, V13 and V14 cannot have regressed through the text.
- **New citations** (by hand, `git show 938ed119:<path> | grep -n`):
  - `release.yml`: `verify-set` at 131, 174, 227 and 289.
  - `native-vsix-qualification.yml:76`: `verify-set dist-vsix`.
  - `smoke-packaged-sqlite.cjs:46`: `zlib.inflateRawSync`.
  - `docs/ARCHITECTURE_PLAN.md:107`: the Razor text.

  Each reproduces exactly.
- **LD22 against `release.yml`**:
  - `publish-vscode` and `publish-openvsx` run checkout, download `vsix-targets`, `check-tag`, `verify-set` (:174, :227), the `sha256sum` step, then publish. Neither job has `setup-node`, and `releaseWorkflow.test.cjs:32` asserts that.
  - `github-release` runs `verify-set` (:289), waits for parity (:294), then runs `publish-release` (:311).
  - A `signed-runtime-check` step after each `verify-set` satisfies the existing order test (`releaseWorkflow.test.cjs:36-44`) and the downloader-set test (`:46-54`), and changes no `needs`.
  - The build job already has `actions: read` (:64-66), so `qualification-check` needs only a step-level `GH_TOKEN`, as `already-published` has at :113-114. "No permission change" holds.
- **LD22 against the scripts**:
  - `verifySet` (`release-artifacts.cjs:124-136`) is unchanged.
  - Its callers are `verify-set` and `publish-release` in `release-artifacts-cli.cjs:12-19,28-46`, `verify-release-provenance.cjs` (:21), and qualification :76, as the plan says.
  - `verifySet` spawns `validate-vsix.cjs` for each package (:61-64). That script reads the archive through `unzip -Z1`/`unzip -p` or `tar` (`validate-vsix.cjs:133-147`), which gives no Unix modes. `zip-read.cjs` is therefore needed for LD10, and the plan provides it.
  - `history-check` uses `liveLookups` (`release-github.cjs:162-182`). Its GitHub client is the closure `api` at :163, which is not exported (module.exports at :193).
- **Built-ins enforcement already present**: `releaseArtifacts.test.cjs:378-391` walks the require graph of `release-artifacts.cjs`. It recurses only into specifiers that start with `"./"`. Every other specifier must be a Node built-in, or the test fails.
- **Runner ownership**:
  - `test-file-discovery.cjs:18,25-34` defines `TEST_FILE_RE` and `runnerFor`.
  - `run-node-tests.cjs:16-18` filters `.test.cjs`, and `check-test-runner-coverage.cjs:27` fails on a null runner.
  - The third consumer is `integration-contracts.test.cjs:53,670-679`. It reports "collected by no CI runner" only when `runnerFor` returns null. Depth `live-service` is accepted for any non-null runner.
- **Receipt check (LD24)**: a real `qor-logic install --host claude --scope repo --target <scratch>` (qor-logic 0.176.1) wrote `.qorlogic-installed.json` = `{"files": [{path, sha256}, ...]}`. All 78 listed files are byte-identical to the same relative paths under `qor/dist/variants/claude/`. The LD24 check is implementable as stated.
- **PE checksums (V20)**: I downloaded the pinned win32-x64 archive with `gh release download`; its sha256 equals LD1, `ae1f5a86...7825`. The scratch script `pecheck.py` reads the PE optional header.
  - Every python-build-standalone PE (`python.exe`, `python311.dll`, `python3.dll`, all 53 `.pyd`/`.dll`) has CheckSum 0 and no certificate. The Microsoft `vcruntime140*.dll` are already signed.
  - In the distlib 0.4.4 wheel (sha256 per LD1), `distlib/t64.exe` has **CheckSum 0x2a492** at file offset 0x150. `t64-arm.exe` has 0.
  - The iteration-3 launcher built from `t64.exe` plus shebang plus zip (`judge463-iter3/rt/launchers/t0.exe`) is 108243 bytes (length mod 8 = 3). It keeps CheckSum 0x2a492 and ends with `...0000620000000000`, that is, five 0x00 bytes from the zip end record.
- **Qor-logic CLI**: `install --host/--scope/--target`, `list --available` and `verify-ledger --ledger` exist in 0.176.1, as LD18 uses them.

### Grounds

**V20 (infrastructure-mismatch): the LD20 strip rule cannot turn a signed launcher back into its unsigned bytes, so `signed-runtime-check` refuses every correctly signed win32 set. There is still no compliant way to release (V12 residual).**
Evidence:
- LD20 (PR-1) rebuilds the unsigned manifest from "Authenticode-stripped bytes ... certificate table removed, security directory entry and checksum zeroed, trailing alignment padding removed". It then requires the result's sha256 to equal the lock's per-target manifest digest. The lock "holds manifest digests, not per-file digests".
- Checksum: the unsigned launcher keeps the pinned stub's first bytes, and T1.6 requires "the launcher is a PE whose first bytes equal the pinned stub". For win32-x64 that stub has CheckSum **0x2a492** at 0x150 (measured above). Zeroing the checksum of a signed launcher gives 0, which differs from 0x2a492 whatever the signer did to that field. The stripped `qor-logic.exe` and `qor-python.exe` therefore differ from the locked bytes, and every win32-x64 manifest rebuild mismatches.
- Padding: Authenticode puts the certificate table on an 8-byte boundary, so the signer pads a launcher whose length is not a multiple of 8 (the measured launcher is 3 mod 8) with zero bytes. Every launcher ends with its zip end record, and an empty comment ends in at least two 0x00 bytes (five in the measured file). From the signed bytes alone, "trailing alignment padding" cannot be told apart from the original's trailing zeros. The original length is not recorded anywhere the verifier reads, because the lock holds only a whole-manifest digest. This affects win32-arm64 as well.
- T1.12, T5.2 and T5.3 use "synthetic certificate tables" on fixture PEs, so they pass while real launchers fail. T5.2's fixture "strips back to the original bytes" only because a fixture can have checksum 0 and an 8-aligned length.
- Result: once the owner provisions signing, the first real signed set fails `signed-runtime-check` in all three consumer jobs. The release stays closed, which is the V12 condition the plan claims to close ("This program delivers the verification side in PR-1").

Required correction: specify a strip-equivalence rule that real signed launchers and DLLs satisfy. That means binding each changed PE's unsigned identity (original size, checksum and digest) in data the verifier trusts, or defining the unsigned launcher so that it has no checksum and no length ambiguity. Add a test that uses the real pinned `t64.exe` and `t64-arm.exe` launcher layout (real checksum, real zip tail, non-aligned length), not only synthetic fixtures. This is a Plan-text ground.

**V21 (specification-drift): the LD24 dependency rule and T1.14 contradict the module graph that LD10 and LD22 prescribe, and an existing test the plan says is unchanged would fail.**
Evidence:
- LD24: the listed scripts "use Node built-ins only and require only each other". T1.14: "the `require` graph of each LD24 script contains only Node built-in modules and other LD24 scripts".
- LD10: `validate-runtime.cjs` (an LD24 script) checks PE/ELF/Mach-O headers by "reusing `native-targets.cjs` header parsing". `native-targets.cjs` is not an LD24 script, so T1.14 fails as written. The alternative is to duplicate the header parser, which puts the same domain logic in two modules.
- LD22: `qualification-check` in `release-runtime-gates.cjs` (an LD24 script) reads the runs "through the existing `release-github.cjs` GitHub API client used by `history-check`". There is no such exported client. `history-check`'s client is the private closure `api` in `liveLookups` (`release-github.cjs:163`; exports at :193). Requiring `release-github.cjs` breaks T1.14, and exporting a client changes `release-github.cjs`. Iteration 3 V16 required that file to be declared if it changed, and it is still in no Affected Files list.
- `releaseArtifacts.test.cjs:378-391` (FX974; the plan says it "keeps its cases") recurses only into `"./"` specifiers and treats everything else as a module that must be a built-in. `release-artifacts.cjs` -> `release-artifacts-cli.cjs` -> `release-runtime-gates.cjs` -> `./embedded-runtime/validate-runtime.cjs` brings the embedded-runtime modules into that walk. A `require("../native-targets.cjs")` there, which LD10's reuse needs, fails the existing test.

Required correction: state the actual closed module set for the jobs without `npm ci` (for example, include `native-targets.cjs` and the GitHub client module, or state that the client is injected by `release-artifacts-cli.cjs`). Declare any `release-github.cjs` change. Make T1.14 and `releaseArtifacts.test.cjs:378` consistent with that set, and declare the second if it changes. This is a Plan-text ground.

**V22 (feature-test-undeclared): the Feature Inventory still points the launcher and isolation proofs at a file that no longer contains them, and no row names a runtime test file. Iteration-3 V19 is not fully closed.**
Evidence:
- LD23 and the Phase 1 list now place T1.6 and T1.10 in `src/test/scripts/embeddedRuntimeReal.runtime.cjs`.
- The row "NEW (embedded runtime build)" still cites `src/test/scripts/embeddedRuntimeBuild.test.cjs` for "launcher injection and isolation ... (T1.1-T1.6, T1.10-T1.11)". Iteration 3 V19 required: "remove those cases from the `.test.cjs` lists and Feature Inventory descriptors". The Unit Tests list also keeps T1.6 and T1.10 under the `embeddedRuntimeBuild.test.cjs:` heading, with only an inline annotation.
- No Feature Inventory row cites any of the three `*.runtime.cjs` files. The Phase 4 real `ALLOW`/`BLOCK` proof (`embeddedProviderReal.runtime.cjs`) and T2.7 have no row.
- The acceptance question fails for the launcher-injection feature: if the launcher were broken, the cited `embeddedRuntimeBuild.test.cjs` would still pass, because it does not run the launcher.

Required correction: re-key the rows so that each feature's `test_path` is the file that contains its proving cases. That means the `*.runtime.cjs` files for T1.6, T1.10, T2.7, T3.3 (host) and the Phase 4 real decisions. Move T1.6 and T1.10 out of the `embeddedRuntimeBuild.test.cjs` list. This is a Plan-text ground.

**V23 (infrastructure-mismatch): the `runnerFor` change has an untraced consumer, and through it a test that no CI runs becomes accepted proof.**
Evidence:
- LD23 makes `runnerFor` return `test:runtime` for `*.runtime.cjs`, and states "no hosted CI runs them".
- `runnerFor` has three consumers. The plan considers two (`run-node-tests.cjs`, `check-test-runner-coverage.cjs`). The third, `integration-contracts.test.cjs:53,670-679`, uses it to decide whether a `verified-shipped` contract's proving test "is collected by no CI runner". It accepts depth `live-service` for any non-null runner (`: depth === 'live-service' ? !!runner`).
- After LD23, a contract row in the PR-2 rewrite of `qor-logic-consumer.md`, or in the PR-3 `governance-provider.md`, could cite `embeddedProviderReal.runtime.cjs` (live-service) as its proof. It would pass the check that exists to stop "a test nothing runs reads as coverage" (#404, `check-test-runner-coverage.cjs:34-36`), although no CI executes the file. LD23 does not say whether runtime files may prove contracts, or how this check treats them.

Required correction: trace every `runnerFor` consumer. State whether `test:runtime` counts as a CI runner for the integration-contract proving-test and depth rules, and change or declare `integration-contracts.test.cjs` so that a runtime file can prove a contract only under the binding LD23 defines. This is a Plan-text ground.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1 | CLOSED, no regression | LD9 unchanged; T1.4 unchanged |
| V2 | CLOSED, no regression | LD7 unchanged |
| V3 | CLOSED, no regression | LD11 unchanged; T1.6 moved to a runtime file with the same cases |
| V4 | CLOSED, no regression | hosted adapter still a non-goal |
| V5 | CLOSED, no regression | Phase 2 caller list unchanged |
| V6 | CLOSED, no regression | FX keys unchanged |
| V7 | CLOSED, no regression | LD15/LD16 unchanged |
| V8 | CLOSED, no regression | LD8 unchanged |
| V9 | CLOSED, no regression | probe now runnable on sparse legs (LD24); receipt rule verified empirically |
| V10 | CLOSED, no regression | LD21 unchanged; new files within limits |
| V11 | CLOSED, no regression | LD12 unchanged |
| V12 | NOT CLOSED (residual V20) | both gates fail closed and the unsigned path is now coherent, but a real signed set cannot pass the PR-1 verifier, so no compliant release exists |
| V13 | CLOSED, no regression | LD11 PATH rule unchanged |
| V14 | CLOSED, no regression | rows unchanged |
| V15 | CLOSED | `verifySet` is unchanged; `signed-runtime-check` runs only in the three consumer jobs; qualification :76 and `verify-release-provenance.cjs --local` keep the default; T1.12 asserts `verifySet` results are unchanged |
| V16 | PARTLY CLOSED (residual V21) | strip, zip reader and `--signed` mode moved to PR-1; `release-artifacts-cli.cjs` declared; the "existing" GitHub client is not exported and `release-github.cjs` is undeclared |
| V17 | CLOSED in substance (residual V21) | built-ins constraint, mode-preserving reader and a plain-CommonJS receipt check are stated; the receipt rule holds on a real install (78/78); the closed-set wording of LD24 and T1.14 is V21 |
| V18 | CLOSED | FX974, FX950 and FX911 declared with behavioral descriptors; the signing job leaves the program with an explicit requirement to route all three consumers; `releaseWorkflow.test.cjs` assertions declared. Recovery-document note in N4. |
| V19 | PARTLY CLOSED (residual V22, V23) | runtime files, runner script and the `TEST_FILE_RE`/`runnerFor` change are declared, with local exact-head execution; the Feature Inventory still credits the old file, and the third `runnerFor` consumer is untraced |
| iter-3 N1 | addressed | see N1 |
| iter-3 N2 | CLOSED | a non-win32 runtime with `signed: true` is refused by `signed-runtime-check`; LD10's lock comparison is conditional on unsigned |
| iter-3 N3 | CLOSED in text | `SIGNING.json` carries per-file signed sha256; location open (N2 below) |
| iter-3 N4 | deferred with the signing job | acceptable; no job is added by this program |
| iter-3 N5 | addressed | T5.2 uses fixture bytes, not a running stub; the plan's note mapping mislabels it "N6" (N7 below) |
| iter-3 N6 | deferred with the signing job | durable home defined by that change |
| iter-3 N7 | pre-existing | fragility high |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | No auth stubs or hardcoded secrets. Gates fail closed. The signing tool uses list-form argv with `shell: false` (T5.4). No L3 ground; signtool-on-Windows mode in N3. |
| OWASP Top 10 | A03: list-form argv everywhere, including the sign command. A04: gates fail closed (V20 fails closed too, but in a way that can never pass). A08: no unsafe deserialization. PASS |
| Ghost UI | readiness panel and Console tile backed by payload and router. PASS |
| Section 4 Razor | `release-artifacts-cli.cjs` 90 lines plus two table entries; `test-file-discovery.cjs` 54; `releaseWorkflow.test.cjs` 131; new files at most 250. PASS |
| Self-application (`originating_remediation` = #463/#668/#679) | #463 gate 7 (real conformance evidence) and decision 8 cannot both be met while V20 stands |
| Test Functionality | every described test invokes its unit; T1.12/T5.2/T5.3 fixtures are synthetic in a way that hides V20 |
| Feature Test Coverage | VETO: V22 |
| Dependency | no new runtime dependency; `yauzl` build-only devDependency kept off the no-`npm ci` path. PASS |
| Macro-Level Architecture | V21's alternative (duplicating header parsing or the GitHub client) would duplicate domain logic |
| Infrastructure Alignment | VETO: V20, V23 |
| Filter-Stage Ordering | build: `already-published`, `qualification-check`, package, `verify-set`; consumers: `verify-set`, then `signed-runtime-check`, then publish or attach. PASS |
| Orphan Detection | runtime files claimed by `test:runtime`; the runner is declared. PASS (consumer issue is V23) |
| Execution-Continuity | not declared, inapplicable |

### Required actions (Governor: amend plan text, then re-run /qor-audit as iteration 5)

1. V20: define a strip-equivalence binding that real signed launchers and DLLs satisfy (nonzero stub checksum, zip-tail zeros, non-aligned lengths), and test it with the real pinned stub layout.
2. V21: state the true closed module set for jobs without `npm ci`, declare any `release-github.cjs` change, and make T1.14 and `releaseArtifacts.test.cjs:378` agree with it.
3. V22: re-key the Feature Inventory rows to the `*.runtime.cjs` files that hold the proving cases, and move T1.6 and T1.10 out of the `embeddedRuntimeBuild.test.cjs` list.
4. V23: trace `integration-contracts.test.cjs`'s use of `runnerFor`, and state and test how runtime files may prove contracts.

### Non-blocking notes

- N1 `plan_grep_lint`: the 11 "does not reproduce" WARNs are false positives; each cited line holds the quoted text at `938ed119`. The 8 "no grep-evidence" citations, including the new `native-vsix-qualification.yml:76`, were verified by hand.
- N2 The location of `SIGNING.json` is not stated. Inside `extension/runtime/` it conflicts with LD10 ("nothing extra") and LD19 (every manifest path belongs to one SBOM component). In the set directory it is not in `SHA256SUMS.txt`, so `verifySet` neither lists nor hash-binds it.
- N3 LD20 says that on Windows `validate-runtime --signed` "also runs `signtool verify /pa`", while T1.12, T5.3 and T5.4 require passing "without `signtool`". The selector, and the behavior on a Windows host where `signtool` is absent (skip or refuse), are unstated.
- N4 `docs/RELEASE_RECOVERY.md` (an FX974 implementation file) tells the operator to run `verify-set` and then publish by hand (:50, :65-66, :74). It does not mention `signed-runtime-check` or `qualification-check`. The exposure is low, because recovery reuses a set that already reached a publish step, but the recovery document no longer describes every gate.
- N5 The probe's fixture ledgers and plan fixture must exist under the sparse `FailSafe/extension/scripts` checkout, or be generated by the probe. The plan does not say which.
- N6 After PR-1 merges, `main` cannot release any version, including a v6.0.x hotfix, until a signing job lands. This follows from owner decision 8 as written and is recorded only for owner awareness.
- N7 The plan's iteration-3 note mapping does not match the iteration-3 numbering (for example, "N6 -> 64 KiB bound" answers iteration-3 N5). The content is addressed as listed above.
- N8 T5.2 and T5.3, the direct unit tests of `authenticode-strip.cjs`, remain in PR-4, while the module ships in PR-1. PR-1 exercises it only through T1.12.
- N9 `workspace_fragility_check` remains high (pre-existing, LD17).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V20-V23, then re-run `/qor-audit` as iteration 5. `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
