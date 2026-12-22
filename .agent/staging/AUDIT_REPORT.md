# AUDIT REPORT - plan-502-package-target-binding, iteration 1

**Date**: 2026-12-22T00:26:07Z
**Phase**: GATE (native /qor-audit, frozen qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-502-package-target-binding.md` (sha256 `c7869c3a0c5e2f1654631d4f976fda9b3212e2425cd49ea0835ef171908d591e`, verified)
**Session**: `2026-12-22T0013-f1f9ba` (plan gate `plan-iter1.json`)
**Branch / head**: `fix/502-package-target-binding` @ `886f8c8a`, base `origin/main` `9c70ad92`
**Risk Grade**: L3
**Judge**: fresh-context independent AI Judge (Claude). The Judge did not write this plan. No human reviewed this audit.
**Mode**: Option B independent review (`audit_risk_score`: `option_b_required: true`, flag `high-citation-surface`); `should_run_adversarial_mode()` False (no Codex bridge), so this is one fresh-context reviewer.

## Verdict: VETO

Three grounds survive: V1 `razor-overage`, V2 `specification-drift`, V3 `coverage-gap`. The defect is real and the overall design is sound. The binding gaps are in the Razor treatment of `validate-vsix.cjs`, in the definition of the manifest rule, and in the lack of real-output evidence.

## Step 0 / preflight

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| Plan gate | `.qor/gates/2026-12-22T0013-f1f9ba/plan-iter1.json` present (plan.json identical) |
| `current_phase_plan_path()` | raises `Not on a phase branch` for `fix/...`; the plan path was passed explicitly to every lint |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | first audit of this plan; not applicable |
| 0.5 cycle-count | no prior audit in this session |
| 0.6 `plan_test_lint` | rc 0 |
| 0.6 `plan_enumeration_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `plan_text_consistency_lint` | no findings |
| 0.6 `plan_grep_lint` | 8 citations truth-checked, rc 0 |
| 0.6 `ci_coverage_lint` | 1 WARN: `oss-sast.yml::semgrep` install step not in CI Commands (pre-existing, not phase-relevant) |
| 0.6 `workspace_fragility_check` | high: 3 dirty gate artifacts, 333 legacy ledger hash-form failures (pre-existing), 73 local branches |
| 0.6 `plan_live_progress_lint` | 51 pre-existing frontend findings; none in this plan's files |
| 0.6 `sg_closure_lint` | crashed: `FileNotFoundError qor\references\doctrine-shadow-genome-countermeasures.md` (frozen-runtime path defect; WARN-only, recorded) |
| 0.6 `gate_schema_freeze_lint` | 0 unjustified new schemas |
| 0.6 `publication_boundary_lint` | 763 findings. 13 are new on this branch: `.failsafe/governance/evidence/issue-502/repro-red-output.txt` commits absolute local temp paths under the operator's user profile (see Records R1) |
| Prompt-injection canaries | rc 0. Only WARN `<script` code spans in META_LEDGER (pre-existing) |
| `runtime_contract_walk` | 0 findings |
| Version applicability | `change_class: hotfix`, no version bump or tag claimed; not a release-class target |
| Ledger | #1153 recomputed: `chain_hash(c7869c3a..., ed09dffc...)` = `cda7080b7d38f2b5e6802cb6f3488e43ba5b9d5630d1b1e2e279fcbfd03c6c67`, matching the recorded value. #1152 (`ed09dffc...`) is main's tail |

## Reproduction (independent re-run)

`node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` on Node 24.19.0, Windows 11, at HEAD 886f8c8a (scripts are byte-identical to 9c70ad92: `git diff 9c70ad92 HEAD` touches no `FailSafe/` file). Result: 6 tests, 1 pass, 5 fail, matching the plan.

- The harness copies the ten modules and asserts each copy's `git hash-object` equals the HEAD blob. Validation is the real `createDefaults().validateOne` (child `validate-vsix.cjs <file> --require-runtime`); only `packageOne` is injected. The red result is genuine and runs on the real driver and validator.
- R1: the `targets.json` row `target=win32-x64` has sha256 `06ae8c8a...`, which equals the win32-arm64 archive. The matching `SHA256SUMS.txt` line names `...-win32-x64.vsix`.
- R2: the linux-x64 row has sha256 `582da67e...`, which equals the alpine-x64 archive.
- R3: a package that drops better-sqlite3 exits 0.
- R4: a Property `TargetPlatform` placed ahead of `<Identity>` exits 0 with `[PASS] Native SQLite binary matches target linux-x64`.
- R5: a stale namesake is admitted.

The defect is reproduced.

## Source-preimage and citation verification (against 9c70ad92)

- All ten December preimage blobs match at both 17453f72 and 9c70ad92, recomputed with `git rev-parse`.
- The November preimages at cabef616 (`81f64bd2` driver, `4dcf6885` validator) differ from 9c70ad92.
- cabef616's driver has `defaultValidateOne = (file) => runNode("validate-vsix.cjs", [file])` (line 35) and no `--require-runtime`, which confirms the November patch is obsolete. The plan does not apply it.
- Every LD citation was checked against 9c70ad92 and is exact:
  - driver: line 54 `validateOne: (file) =>`, line 80 stale loop, lines 86-87;
  - validator: lines 153, 154, 238, 242, 281;
  - `validate-runtime.cjs`: line 88;
  - `release-artifacts.cjs`: line 62 spawn, line 114 `readManifest`, line 116 target refusal; the `<Identity>` reader is at line 53;
  - workflows: `repo-standards-enforcement.yml` line 71, `voice-pack-candidate.yml` line 125, `release.yml` line 103;
  - `packageAllTargetsRuntime.test.ts` line 37;
  - `docs/ARCHITECTURE_PLAN.md` line 107;
  - installed `@vscode/vsce` 3.9.2: `out/package.js` line 1123 and `out/publish.js` line 75.
- Qualification evidence comment 7421602603 is cited in the heading. Comments 7421085927, 7183024301 and 7183675282 are cited in the preimage section.

## Design review

- **LD1**: sound. `packageAllTargets` already calls `validateOne(file, target)` (line 87). The new argv puts the flag value after the file, and `validateRuntimeIfPresent` only tests `args.includes("--require-runtime")`, so the extra arguments are harmless.
- **LD2** (`produceTarget`): no wrong-file or race defect.
  - The removed path is exactly the path `package-target.cjs --out` (vsce) overwrites today, so the delete adds no new destructive reach. The path is `outDir` plus a name derived from version and target; the version comes from the tag or `package.json`.
  - `try`/`finally` removes refused, partial or throwing output.
  - No concurrent writer to the same `outDir` is a supported scenario.
  - Observation, not a ground: an exception thrown by `rmSync` inside `finally` (for example Windows EBUSY) would replace the original error message.
- **LD3** (manifest rule): checked against real vsce output. Every real vsce-built archive on this host has exactly one `TargetPlatform`, inside exactly one `<Identity>`, equal to its target, and keeps `better-sqlite3` in `optionalDependencies`. The archives checked:
  - the 6.0.11 eight-target set in `failsafe/FailSafe/extension/dist-vsix/`;
  - six #723 exports (linux-x64 and win32-x64, three heads).

  The v6.0.13 release assets were not obtained (no download was made). vsce 3.9.2 writes `TargetPlatform` only in `<Identity>`, and its `escape()` covers `"'<>&`. The SQLite declaration rule is sound: the source declares `better-sqlite3` in `optionalDependencies` only (`package.json` line 891), and real packaged manifests keep it. See V2 for the defect in the rule's definition.
- **LD5/LD6**: confirmed.
  - The runtime check (`validate-runtime.cjs` line 88) and `checkNativeBinary` still take the first `TargetPlatform`. That is safe only because LD3 runs first (immediately after line 238, before line 239).
  - Standalone callers pass no flag. Their packages come from the source `package.json`, so the new no-flag rules hold for them.
  - `release-artifacts.cjs` is untouched.
- **Release manifest and checksum contracts**: byte-compatible. The row shape, field order, `SHA256SUMS.txt` format (`<sha>  <file>\n`), `targets.json` serialisation, and the manifest gating at line 80 and lines 95-100 are unchanged.
- **Eight targets**: `NATIVE_TARGETS` is unchanged. The 64-pair matrix covers them, including the same-format pairs that only the name separates: linux-x64/alpine-x64, linux-arm64/alpine-arm64, and the x64/arm64 pair within each OS.
- **`--source-only`**: without `--expected-target` the parser result is identical to today's. Combining `--source-only` with the flag is refused, which is new and is tested in V4. `release.yml` line 103 is unaffected.
- **`--require-runtime` and embedded-runtime validation**: unchanged (lines 86 and 281 are kept). B8, V6 and V7 are guards.

## Rulings

### Razor (Q1): the "+3 call-site edits" precedent is NOT admissible here -> V1

- `docs/ARCHITECTURE_PLAN.md` line 107 is binding text: "Binding Razor checks enforce 250 physical lines per touched file, 40 effective lines per function". `validate-vsix.cjs` is a touched file at 304 lines, and its `main()` (lines 151-284) is about 130 lines.
- #463 PR-1 LD12 is a locked decision scoped to one audited plan. It was never written into `ARCHITECTURE_PLAN.md` or `AGENTS.md` (line 19 of `AGENTS.md` repeats the plain limits). A plan-local exemption is not a standing rule.
- The owner's later Option 2 interpretation for #723, as stated in the audit brief ("no violation introduced or increased, and a worsened unit is remediated to compliance"), supersedes the earlier precedent. The written record of that interpretation was not found in this worktree or in `failsafe-723`, so this ruling relies on the brief's wording.
- Under that interpretation, growing an over-limit file from 304 to 307 lines, and an over-limit function by 2 lines (LD4 (c)), *increases* the existing violations. Both units become worsened units, and each must be remediated to compliance in this unit.
- Q1 is therefore blocking, not "disclosed, non-blocking".

### Q2: live packaging evidence is REQUIRED before seal -> V3

- Every planned test feeds the new rules hand-built fixture manifests. The plan's only commitment is that the implement record "states whether ... or why not".
- At L3, a new refusal rule placed on the release packaging step must be shown to admit real `package-target.cjs` (vsce) output and to refuse a real cross-target exchange before seal.
- My offline check of 14 real archives reduces the risk but does not exercise the implemented code. Those archives also cannot pass full `validate-vsix.cjs`, because their source metadata versions differ.
- Eight-target packaging and installed-host persistence stay #502 platform acceptance, as the plan says.

### Q3: earlier valid targets left without manifests is ACCEPTABLE

- Each leftover file was validated against its own requested target under the new binding.
- No manifest is written.
- `release-artifacts.cjs verify-set` refuses a directory without `SHA256SUMS.txt`.
- In `release.yml` the `vsix-targets` upload (line 146) has no `if: always()`, so a failed packaging step uploads nothing.

### Q5: a missing prebuild failing the suite is ACCEPTABLE (fail-closed is correct)

- better-sqlite3 13.0.3 ships all eight prebuilds in its npm tarball and has no install script.
- `test:node` runs in CI only on ubuntu-24.04 with Node 22, inside `test:all` in `pr-full-test.yml` and `release.yml`.
- The `cross-platform-compile.yml` Windows and macOS legs run only `g4RecordAtomicity.test.cjs`.
- On Node below 22, npm skips the optional dependency and the suite fails loudly rather than passing vacuously.
- The plan's own Q5 (#592 `.nvmrc` coordination) has no file overlap and is not disputed.

### Q4: branch-local numbering per the #699 precedent is not disputed.

Main has moved: #749 merged as `0b33a832` (glob 14.0.2 -> 14.0.6). It touches only `FailSafe/extension/package.json` and `package-lock.json`, not the plan's affected files or the ten cited script blobs, which are unchanged at 0b33a832. Fixtures copy the source `package.json`, but its better-sqlite3 declaration is unchanged. The branch needs a main merge before any PR; no finding changes.

## Findings (VETO grounds)

### V1 - razor-overage (Section 4 Razor Pass)

LD4 grows `validate-vsix.cjs` from 304 to 307 lines and grows its about-130-line `main()` by 2 effective lines, so a touched file over 250 lines and a function over 40 lines both get larger. Neither `ARCHITECTURE_PLAN.md` line 107 nor the owner's Option 2 interpretation admits that. Phase 2 and D2 ("`validate-vsix.cjs` +3 lines") and Q1 ("non-blocking") fix this as the plan's intended outcome.

**Required action**: amend LD4, Phase 2, D2 and Q1 so that no Razor violation in `validate-vsix.cjs` is introduced or increased. Any unit the change worsens must be remediated to compliance (file at most 250 physical lines, each touched function at most 40 effective lines, nesting at most 3), with the measured before and after sizes pinned in the plan. Route the file-internal shape through `/qor-refactor` as part of this unit's plan. Re-run `/qor-audit`.

### V2 - specification-drift (self-application sub-pass on LD3)

The plan's discipline (originating_remediation and R4) is to bind the validated target to the reading its consumers use: vsce publish reads `Metadata[0].Identity[0]`, and `release-artifacts.cjs` line 53 reads the first `<Identity\b[^>]*>`. LD3's `manifestTarget` says "1 that is not a double-quoted attribute of the single `<Identity\b[^>]*>` element", but it never states the rule for the number of `<Identity>` elements.

Consider a manifest with two `<Identity>` elements: the first has no `TargetPlatform` (universal to its consumers), and the second carries `TargetPlatform="win32-x64"`. It has exactly one `TargetPlatform` inside "an" `<Identity>`. An implementation that follows the LD3 text and passes every planned V1-V7 case can return `win32-x64` while every consumer reads universal. That repeats the first-match disagreement R4 exists to close.

No planned test covers a second `<Identity>`. V2's tests cover only a Property ahead of `<Identity>` and a doubled attribute.

**Required action**: amend LD3 to state the `<Identity>` cardinality rule (exactly one `<Identity` element, otherwise an error naming `Identity` or `TargetPlatform`). Add a red V-case for a two-`<Identity>` manifest, run with and without `--expected-target`. Re-run `/qor-audit`.

### V3 - coverage-gap (Q2; Definition of Done)

D4 and the CI Commands prove the binding only on fixture archives. The plan permits sealing without ever passing a real `package-target.cjs` (vsce) output through the new `--expected-target` path.

**Required action**: amend Q2 and the Definition of Done to require, before seal, a recorded run on this Windows host:
- `node scripts/package-target.cjs win32-x64 --out <a>` and `win32-arm64 --out <b>`, each with `--with-runtime` if the runtime builds here (otherwise without it, with the reason recorded);
- `validate-vsix.cjs <a> --expected-target win32-x64` exits 0, and `<a> --expected-target win32-arm64` exits 1 with `VSIX target mismatch`, with the matching runtime flag;
- the real driver (`packageAllTargets` with real `createDefaults()` and `targets: [win32-x64, win32-arm64]`), refusing the exchanged pair.

Record the exact commands, exit codes and output in the implement record. Re-run `/qor-audit`.

## Records (required with the amendment; not independent grounds)

- R1: `repro-red-output.txt` (committed at 886f8c8a) contains 13 absolute local temp paths under the operator's user profile (`publication_boundary_lint`). Normalise them, for example to `<tmp>`, before any push, and update the sha256 the plan quotes.

## Audit passes

| Pass | Result |
|---|---|
| Security (L3) | No auth placeholders, credentials, bypassed checks or mock returns. No `.github/workflows`, signing or credential change. Pass |
| OWASP A03 | `spawnSync` list-form argv, no shell (existing `runNode`); the flag value is checked with `Object.hasOwn` against `NATIVE_TARGETS`. Pass |
| OWASP A04 | Fail-closed: refusals exit 1; zero `TargetPlatform` is universal, then refused by the native rule or by `--expected-target`. Pass |
| OWASP A05/A08 | No secrets; `JSON.parse` only, no unsafe deserialisation. Pass |
| Ghost UI / live-progress | No UI. N/A |
| Section 4 Razor | **VETO (V1)**. New `vsix-target-binding.cjs` and `package-all-targets.cjs` (121 lines) are declared within limits |
| Self-application | **VETO (V2)** |
| Test Functionality | B1-B8 and V1-V7 invoke the real driver or the real CLI and assert exit code, stderr, file presence or absence, and manifest contents. None is presence-only. The 64-pair matrix is meaningful (56 red pairs, including same-format pairs). B7 asserts the argv contract through an injected `run`, alongside B2-B4 end to end. Red-first is per behaviour (V4 is red on its stderr assertion). Pass, subject to V2's missing case |
| Dependency | No new dependency; `Object.hasOwn` and `fs.cpSync` need Node 16.9 or later, and CI uses 22. Pass |
| Macro architecture | Pure rule module separate from I/O; no cycles; `vsix-target-binding.cjs` reads `native-targets.cjs` only. Pass |
| Feature Test Coverage | FX950 rows cite NEW behavioural tests; the FX911 n/a row is justified (hygiene and runtime checks unchanged). Pass |
| Infrastructure Alignment | All citations exact (see above); vsce SDK citations verified in installed 3.9.2. Pass |
| Filter-stage ordering | Binding (LD3) runs before `checkNativeBinary` and `validateRuntimeIfPresent`, which assume the single requested target. Pass |
| Orphan detection | `vsix-target-binding.cjs` is required by `validate-vsix.cjs`. New `*.test.cjs` files are claimed by `test-file-discovery.cjs` (`node --test (test:node)`). `vsixTargetBindingFixtures.cjs` is a helper outside `TEST_FILE_RE`, with precedent `embeddedRuntimeFixtures.cjs`. Pass |
| Documentation drift | FEATURE_INDEX FX950 row update declared; no new governance artifact class. No drift |

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend the plan for V1, V2 and V3 (and records R1), then re-run `/qor-audit` as iteration 2 with a fresh-context Judge. No implementation may begin.
