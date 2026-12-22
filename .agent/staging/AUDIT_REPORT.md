# AUDIT REPORT: plan-592-node22-toolchain, iteration 1

**Date**: 2026-12-22
**Phase**: GATE (`/qor-audit`)
**Target**: `.failsafe/governance/plans/plan-592-node22-toolchain.md` (iteration 1, sha256 `e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201`)
**Branch / commit**: `fix/592-node22-toolchain` at `ac5fa626` (parent: protected main `d06c666b`)
**Session**: `2026-12-22T0110-5220fd` (plan gate `.qor/gates/2026-12-22T0110-5220fd/plan.json`)
**Reviewer**: a fresh-context independent AI Judge (Claude). It did not write the plan, and no human reviewed this audit.
**Mode**: Option B independent review. `audit_risk_score` reports `option_b_required: true` (flag `high-citation-surface`), and this review satisfies that requirement.
**Risk Grade**: L2

## Verdict: PASS

No binding VETO ground was found. The numbered findings below either confirm a claim or record an observation for the implement record. None of them blocks the gate.

## Method

Facts were reproduced, not accepted from the plan. Scratch work was done under `<scratch>/judge592/` on system Node 24.19.0 / npm 11.17.0 (Windows 11). No Node binary was downloaded. No worktree source file was modified. The audit made no gate artifact, ledger entry, Governance Index edit, commit or push. The `#502` worktree `failsafe-502-pkg` was read only.

## Findings

### F1. Plan, gate and ledger integrity: confirmed
- The plan's sha256 equals `e32c46ed...3201`.
- `plan.json` is byte-identical to `plan-iter1.json`. Its `plan_sha256` and `source_revision` (`d06c666b`) match. `check_prior_artifact` returns found = True and valid = True with no errors.
- `check_unchanged_plan_short_circuit`: `should_skip=False`, with no prior audit. `cycle_count_escalator.check` and `check_session_total` both return None.
- `qor-logic verify-ledger --post-anchor` on the worktree ledger reports "post-anchor clean (boundary=#382)" and "OK Entry #1153: chain hash verified". Entry #1153's previous hash `ed09dffc...` chains from #1152. Its chain hash is `652591d6f92df8aed42cec026ad64b9a6eb6e33e9a5ab420ff7ad818d1234ffd`.
- `governance-health --profile skill-entry`: all 8 artifacts are OK.
- `ac5fa626` changes only governance records: the plan, the issue-592 evidence, the session gate files, `.qor/session/current`, one GOVERNANCE_INDEX line and META_LEDGER #1153. No source, workflow or test file changes.

### F2. Pre-audit lint ladder and the Step 3 tool passes: no blocking result
- `plan_iteration_status_lint` returns rc 0, so the plan is audit-ready.
- `plan_grep_lint`: 14 citations truth-checked, 0 warnings. `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint` report nothing.
- `ci_coverage_lint` gives one WARN: the `oss-sast.yml` semgrep install. It existed before this plan and the plan does not touch it.
- `workspace_fragility_check`, `plan_live_progress_lint` and `publication_boundary_lint` report repository-wide findings that existed before this plan. None of them involves a plan-592 file.
- `prompt_injection_canaries` returns rc 0. It gives only WARNs, for `<script` code spans inside historical META_LEDGER entries, and none for the plan.
- Version-Applicability: `validate` needs `pyproject.toml`, so it records SKIP, as in earlier FailSafe audits. Manual check: `hotfix`, with version bump excluded; the manifest is 6.0.13 and the highest tag is v6.0.13. No finding.
- `check-plan-citation-parity.cjs` on the plan reports `declared=0`, because it does not recognise bullet-form `- **LDn ...**` Locked Decisions. This is informational: `plan_grep_lint` checked the citations themselves (above), and I re-checked the F4/F5/F8 coordinates by hand (F3).

### F3. Infrastructure alignment: the citations reproduce
- **F1 `.nvmrc`**: both files are blob `d4b7699d`, bytes `20.18.1\n`.
- **F2 workflows**: 10 `node-version` steps, all `22` (one single-quoted), plus `node:22-alpine` twice, across 7 workflows. Nothing outside `.github/workflows/` sets Node (`.github/` holds no composite actions). `node-version-file` appears nowhere.
- **F3 engine check**: reproduced with the plan's `engine-check.cjs` (a scratch copy) against npm 11.17.0's `npm-install-checks`. On the main lockfile (blob `1a4727fc`), Node 20.18.1 gives 6 failures (5 `@csstools/*` packages needing `>=20.19.0`, plus `better-sqlite3` needing `>=22`). Node 22.0.0, 22.12.0, 22.24.0 and 24.19.0 each give 0.
- **F4**: `package-target.cjs` is blob `1aaf557f`, sha256 `db727d02...d525`, 98 lines. Its prebuild check is at line 79. The script is reached from `package.json` 844/845, from `package-all-targets.cjs` line 53 (`runNode` uses `process.execPath`, line 34), from `prepush-validate.ps1` line 133, and from `repo-standards-enforcement.yml` 70, `voice-pack-candidate.yml` 124 and `vsix-proprietary-guardrails.yml` 43. `release.yml` 123 and `native-vsix-qualification.yml` 60 reach it through `package-all-targets.cjs`. No workflow or script runs `vsce package` directly; the only other `vsce` call is `publish` at `release.yml` 207.
- **F5**: T10c lines 317-326 and `trustedExecutable.ts` 505/547 match. `cross-platform-compile.yml` line 42 is the only Node test step on Windows CI.
- **F8**: every quoted prose line matches. **F9**: `engines.vscode` is `^1.101.0`, and there is no `engines.node`.

### F4. LD1 (major `22` rather than an exact pin): accepted
Choosing `22` meets the owner's bar ("both .nvmrc files hold the same Node 22 value"). It uses the same selector every `setup-node` step already uses, so local and CI resolve by one rule. That removes the drift mechanism that left `20.18.1` stale. Exact reproducibility moves to the per-run record (Node, npm and the installer digest), which LD7/D4 require. Q1 leaves the exact-patch option to the owner, and that would change only the `.nvmrc` bytes and N1's pattern. The limitation is disclosed in the plan's boundaries: Node 22.0-22.12 pass the guard while `tools/release-verification` needs 22.13 (`rv.cjs` line 176). No ground.

### F5. LD2 (guard placement and coverage): accepted, reproduced
- **Placement**: before any `require`, before argument parsing, and before `native-targets.cjs` / `build-runtime.cjs` load. No temporary ignore file, `runtime/` directory or VSIX can be written before the guard runs.
- **Coverage**: every VSIX packaging path enumerated in F3 goes through `package-target.cjs`. `package-all-targets.cjs` behaves as the plan says under an old Node: its child refusal makes `packageOne` return false, line 86 throws `packaging failed for <target>`, `main` exits 1, and no manifest is written (lines 80, 96-99). The guard message reaches the operator through `stdio: "inherit"`. The pre-push gate stops, because `Invoke-Step` exits on `$LASTEXITCODE -ne 0` (lines 51-53). The workflows all use Node 22, so the guard does nothing there.
- **Production bypass**: there is no environment hook in production code. `FAILSAFE_TEST_NODE_VERSION` is read only by the test preload.
- **Empirical test**: I applied the LD2 hunk verbatim to a scratch copy of `scripts/` (`package-target.cjs`, `native-targets.cjs`, `embedded-runtime/`), wrote a preload to the LD4 specification, and ran `package-target.cjs no-such-target` as a child process.

| Override | main (no guard) | with LD2 guard |
|---|---|---|
| 18.20.8 / 20.18.1 / 21.7.3 / 19.99.99 | exit 1, `usage:`, `[preload] loaded ./native-targets.cjs` | exit 1, `[FAIL] unsupported-packaging-node: <v>; use Node 22 (see .nvmrc) and run npm ci.`, no `usage:`, no `[preload] loaded` |
| `""` (empty) / `x` / `22abc` | exit 1, `usage:` | exit 1, `unsupported-packaging-node` |
| 22.0.0 / 22.24.0 / 24.19.0 / 26.0.0 / no override | exit 1, `usage:`, preload loaded `./native-targets.cjs` | identical to main (guard transparent) |

The result: G1 and G2 are red on main and green with the guard. G3 and G4 are green on both. N3's `<major-1>.99.99` case is red at d06c666b (major 20, so 19.99.99 reaches `usage:`) and green after the change (21.99.99 is refused).
- **Razor**: the hunk is 7 top-level lines with nesting 1 and no ternary. The file goes from 98 to 105 lines, with no blank line between the guard and `const fs`, as LD2's "between line 19 and line 21" implies. `main` and every function are unchanged. No ground.

### F6. Parity and guard tests invoke the real code and fail on main: confirmed
- **N1/N2**: simulated against the worktree files. At d06c666b, N1 fails (`"20.18.1"` does not match `^\d+$`) and N2 fails (10 values of `22` against major 20). With `.nvmrc` = `22\n`, both pass (10 `node-version` values, 2 images). These tests check declaration parity, a configuration invariant. If a workflow or `.nvmrc` drifts, N2 fails, so the SG-035 acceptance question is met.
- **N3 and G1-G4**: they run the real `scripts/package-target.cjs` as a child process. Their assertions concern exit code and stderr. Results are in F5.
- **Repository root**: five levels above `src/test/scripts/`, as stated.
- **Discovery**: `nodeVersionPreload.cjs` does not match `TEST_FILE_RE`, so `test:node` and `check-test-runner-coverage` treat it as a helper, as with the existing helpers `g4Scenario.cjs` and `governanceCurrencyFixture.cjs`.
- **Feature inventory**: the FX950 row's descriptor names behaviour ("exits 1 with unsupported-packaging-node before loading any local module"), not presence. No ground.

### F7. The preload technique (`Object.defineProperty(process.versions, "node")`): sound, with one residual
- On Node 24.19.0 the property descriptor is `{writable:false, enumerable:true, configurable:true}`, and `process.versions` is not frozen, so the redefinition works. Wrapping `Module._load` reports `./native-targets.cjs`. The main entry is loaded by absolute path and is not reported, so G1's "no `[preload] loaded`" check is meaningful.
- An empty `FAILSAFE_TEST_NODE_VERSION` survives `spawnSync` on Windows (the guard printed `unsupported-packaging-node: ;`).
- **Residual**: the same behaviour on Node 22.24.0 was not checked here, because this audit was not allowed to download Node. This does not block the gate. D4 requires G1/G2 to be red on the Phase 1 commit and green at the head under Node 22.24.0. A non-configurable descriptor or an unwrapped loader would make that requirement fail visibly, not pass silently. Separately, the real Node 20.18.1 negative run (Phase 3) checks the guard without any override.

### F8. LD7 (isolated Node zips with checksum verification): accepted, one observation
Each zip goes into its own empty directory and is checked against `SHASUMS256.txt`. The digests were also recorded independently at plan time in HOST-FACTS.md (`4263b6f7...`, `56e5aacd...`), so the download is cross-checked against an earlier read. Paths are passed as arguments, and nothing on the system or in the user `PATH` changes. This meets the environment's rule for untrusted downloads. The Node 20 binary is used only for the negative run.
- **Observation (for the implement record)**: `gpg` 2.4.9 is present on this host, so the signature step will run. The record should name where the release keyring came from (for example the `nodejs/release-keys` repository at a stated commit) and list the fingerprint that verified each signature. "Verified against the Node release keys" alone would not show what was trusted.

### F9. LD8 (T10c, Windows, Chocolatey absent): accepted
The test (lines 304-330) chooses its branch with `fs.existsSync(path.win32.join(process.env.ChocolateyInstall || 'C:\\ProgramData\\chocolatey', 'bin', 'choco.exe'))`. The resolver reads the same variable through `env = (k) => process.env[k]` (`trustedExecutable.ts` 505/547). So the fallback that masks Chocolatey for the test process only would put the test and the resolver in the same state. It is disclosed and limited to that process. The test loads the compiled `out/` tree (line 34), and LD8 runs it after `npm run compile`, as it should. The host facts recorded at plan time are re-checked at run time, and the full `test:node` run repeats it. This explicitly meets the owner's bar for "Chocolatey-absent T10c qualified explicitly".

### F10. LD9 (reusing #502 evidence) and D4.d: a legitimate deferral, not a waiver
The owner's bar asks for eight-target and SQLite evidence "coordinated with #502, reusing valid evidence". LD9 makes reuse conditional:
- (1) A full `package-all` + 8 `smoke` run whose `setup-node` resolved to Node 22.x. Its head either contains the #592 Phase 2 commit, or matches the #592 head's lockfile, manifest, driver, validator, native-targets and `embedded-runtime/**` blobs, with `package-target.cjs` differing only by the LD2 hunk. Under Node 22 the guard does nothing, so that lineage proof is enough.
- (2) An installed-host SQLite run on a VSIX from a run that meets (1).
- (3) The Node 24.19.0 evidence from #502 unit A/B is explicitly excluded.

The seal does not claim these two items, and #592 stays open until they are met. The workflow dispatch is left to the owner, which follows the Actions budget rule. This is a scoped deferral with entry criteria, not a waiver.
- **Observation**: D4.d cites an "owner instruction" without a source. The implement record should cite where that instruction was given (the coordinator's relay of the owner's acceptance bar). NR-002 requires provenance for owner statements.

### F11. `voice-pack-candidate.yml` side-effect trigger: acceptable, but LD6's wording is inaccurate
The trigger already existed (path filter `FailSafe/extension/scripts/package-target.cjs`, line 16). The plan does not change it. It runs on `ubuntu-24.04` at the 1x rate. The most recent PR run (48592076281, 2026-12-10) took 2 minutes 13 seconds and succeeded, and the last 7 completed PR runs all succeeded. Because the guard does nothing under Node 22, the run also gives one more CI check that it is transparent. Two other PR workflows (`repo-standards-enforcement.yml` 70 and `vsix-proprietary-guardrails.yml` 43) also run `package-target.cjs linux-x64` under Node 22.
- **Inaccuracy (observation)**: LD6 says "the PR will run it once". The workflow has no draft skip and no `timeout-minutes`, and a `pull_request` path filter is evaluated against the whole PR diff. So it runs on every push to the PR, draft or ready, while `package-target.cjs` is in the diff. The `fix/732` branch shows 7 runs on one PR. The cost is small (about 2-3 Linux minutes per push) and is bounded by the batch-push rule. The implement record should say "once per PR push", not "once". No workflow change is required or allowed.

### F12. Risk grade: L2 accepted
The change does not touch an auth, security, credential, signing or publication path. The guard can only refuse and does nothing under Node 22 or later, so it cannot change release bytes. Its worst failure is a false refusal, which is fail-closed and visible on the release path. There is no integrity risk. This differs from #502 unit A (L3), which changes which archive is bound to which release target. Nothing here calls for L3.

### F13. Q3 coordination with #502 unit A (`fix/502-package-target-binding`, read only): the scripts do not conflict; one record conflict was not disclosed
- Unit A's diff from its merge base `9c70ad92` to its HEAD `5e5f20fd` (working tree clean under `FailSafe/`) changes `package-all-targets.cjs`, `validate-vsix.cjs`, the new `vsix-target-binding.cjs`, `packageAllTargetsRuntime.test.ts` and three new test-side files. It does not change `package-target.cjs`. `9c70ad92..d06c666b` touches only `package.json` and the lockfile under `FailSafe/extension`.
- **Behaviour**: unit A's `produceTarget` still treats `packageOne === false` as `packaging failed for <target>` and removes the file, which is the same old-Node outcome. Its tests inject `packageOne` and only run `validate-vsix.cjs` as a child, so `package-target.cjs` is copied but never executed. Its harness `repro-502-target-binding.cjs` blob-checks ten modules, and `package-target.cjs` is not one of them. Its LD8 live runs use Node 24.19.0, which the guard accepts. Q3's claim holds for the code.
- **Not disclosed (observation)**: both plans edit the same `docs/FEATURE_INDEX.md` FX950 table row (line 702). Plan-592 Phase 3 edits it, as does plan-502 unit A line 195. Both also update `docs/SYSTEM_STATE.md`. Whichever branch lands second will get a guaranteed one-line textual conflict in the FX950 row. It is mechanical (merge both additions), and Q2 already covers the same pattern for the ledger and Governance Index. The implement record or coordinator note should name it. It is not a gate ground.

### F14. Stale-prose inventory (LD5): accepted; one item noted
The LD5 replacements are accurate, and historical records are correctly left unchanged. `.github/ISSUE_TEMPLATE/bug_report.yml` line 63 (`Node.js version: [e.g., 20.18.1]`) is not in F8. It is an example of a reporter's environment, not a toolchain declaration, so leaving it is defensible. If it is left, the record should say so.

### F15. Other mandatory passes: clean
- **Security / OWASP**: the guard is fail-closed, with no secrets and no `shell` in the new code. The tests spawn through `process.execPath` with list-form arguments. LD7 verifies supply-chain integrity (sha256 plus optional GPG). No deserialization. No security path touched.
- **Ghost UI / Live-Progress**: not applicable (no UI).
- **Dependency audit**: no new dependency, and `package.json` and the lockfile are excluded.
- **Orphan detection**: the two tests are found by `run-node-tests.cjs` (`*.test.cjs`), and the preload is required by both tests, so nothing is orphaned.
- **Macro-architecture**: the literal `22` in the guard and the `.nvmrc` major form one source of truth enforced by N3. N3 reads the major from `.nvmrc` and requires the guard to accept it and refuse the major below, so moving `.nvmrc` without moving the guard fails N3.
- **Filter-stage ordering**: not applicable.
- **Self-application**: the plan introduces the discipline "local, CI and packaging declare one Node, and evidence states the Node it ran under". Applied to its own content: its qualification Node (exact 22.24.0, recorded with its digest) agrees with its own `.nvmrc` policy. LD9 rejects evidence produced under Node 24. The F3 static check runs under 24.19.0 but takes the evaluated version as an argument, as disclosed. No self-violation.
- **Execution continuity**: not declared, so not applicable.

## Documentation Drift
None. `doc_tier: standard`, `terms: none`. No new governance artifact class. The plan sits under the Tier 4 plans glob, and the evidence under `evidence/issue-<N>/*`.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
This is the first audit of session `2026-12-22T0110-5220fd`, with no prior VETO. The cycle-count and session-total escalators both return None. `veto_pattern.check` was not run, because it may append a Process Shadow Genome event, and this audit writes no records (caller instruction).

## Gate requirements (not performed by this audit)
1. **The owner decides `human_oversight`** for the audit gate. The frozen runtime refuses `absent` for the audit phase, and an override must not be inferred. Then the owner or Governor runs `.failsafe/governance/evidence/issue-592/audit-iter1-gate.py <pass|override> <authorization-record|->` from the repository root, with `QOR_MODEL_FAMILY=claude`. The script refuses to run if the plan's sha256 is no longer `e32c46ed...3201`.
2. A GATE TRIBUNAL ledger entry (branch-local, chained from #1153 chain `652591d6...`), giving the verdict PASS, L2 and this report's sha256.
3. A GOVERNANCE_INDEX "Last Reviewed" refresh, then a commit. No push.
4. At implement: record the observations in F8 (keyring provenance), F10 (owner-instruction citation), F11 ("once per PR push"), F13 (FX950/SYSTEM_STATE merge conflict) and F14 (`bug_report.yml` disposition).

## Disposition
PASS. The next phase is `/qor-implement` (Phase 1 red tests), once the owner has decided the gate's oversight value and the gate, ledger and index records are written.
