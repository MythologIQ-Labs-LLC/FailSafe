# AUDIT REPORT - plan-502-package-target-binding, iteration 2

**Date**: 2026-12-22T00:43:19Z
**Phase**: GATE (native /qor-audit, frozen qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-502-package-target-binding.md` (sha256 `c9968365c6784f68d284dac35be791a7cb1cec3c5e60f7c4981b8e73bd3ff92d`, verified)
**Session**: `2026-12-22T0013-f1f9ba` (plan gate `plan-iter2.json`)
**Branch / head**: `fix/502-package-target-binding` @ `fb8df717`, base `9c70ad92`; main is now `0b33a832`
**Risk Grade**: L3
**Judge**: fresh-context independent AI Judge (Claude). The Judge did not write this plan and did not audit iteration 1. No human reviewed this audit.
**Mode**: Option B independent review (`audit_risk_score`: `option_b_required: true`, flag `high-citation-surface`). `should_run_adversarial_mode()` is False (no Codex bridge), so this is one fresh-context reviewer.

## Verdict: VETO

Two grounds survive:

- V1 `infrastructure-mismatch`: the Definition of Done requires the committed reproduction harness to pass 6 of 6 at the head. As committed, it cannot load the new module.
- V2 `specification-drift`: the LD8 no-runtime fallback contradicts D4.

Iteration 1's grounds are closed:

- V1 Razor is closed, and the after-measurements were reproduced independently.
- V2 `<Identity>` cardinality is closed.
- V3 is closed on its primary path. The fallback defect is V2 above.
- The cleanup minor is closed.
- The redaction record R1 is closed.

The design itself (LD1-LD7) is sound. Both remaining grounds are mechanical plan-text defects.

## Step 0 / preflight

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| Step 0 prior artifact | `plan.json` found, valid (identical to `plan-iter2.json`) |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` False (plan amended since #1154) |
| 0.5 cycle-count / session-total | none |
| 0.6 `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` | no findings |
| 0.6 `plan_grep_lint` | 9 citations truth-checked, rc 0 |
| 0.6 `ci_coverage_lint` | 1 WARN: `oss-sast.yml::semgrep` install step (pre-existing, not phase-relevant) |
| 0.6 `workspace_fragility_check` | high: 3 dirty gate artifacts, 333 legacy ledger hash-form failures (pre-existing), 75 local branches, 2224 diff lines |
| 0.6 `plan_live_progress_lint` | 51 pre-existing frontend findings; none in this plan's files |
| 0.6 `sg_closure_lint` | crashed: `FileNotFoundError qor\references\doctrine-shadow-genome-countermeasures.md` (frozen-runtime path defect; WARN-only, as in iteration 1) |
| 0.6 `gate_schema_freeze_lint` | 0 unjustified new schemas |
| 0.6 `publication_boundary_lint` | 724 findings repository-wide; 0 under `evidence/issue-502/` or the plan (R1 closed) |
| 0.7 spec-delta | no declared delta |
| Prompt-injection canaries | rc 0. Only WARN `<script` code spans in META_LEDGER (pre-existing) |
| `runtime_contract_walk` | 0 findings |
| Version applicability | `change_class: hotfix`, no version bump or tag claimed. `version_applicability.validate` cannot run in this repo because there is no `pyproject.toml`; not a release-class target |
| Ledger | #1155 tail chain `3dee9e34...b824` matches the brief, and its Previous Hash is #1154's chain. Plan sha256, iteration 1 copy (`c7869c3a`, byte-identical to the plan at `886f8c8a`), `repro-red-output.txt` (`b3289089`, 0 local-path lines) and owner authorization 7 (`41705dbd`) all verified |

## Re-run results

- **Reproduction harness at fb8df717.** `git diff 9c70ad92 HEAD` touches no `FailSafe/` file, and the scripts are identical to main 0b33a832. On Node 24.19.0, Windows 11: 6 tests, 1 pass (control), 5 fail.
  - R1: the `targets.json` row `win32-x64` has sha256 `06ae8c8a...`, which equals the win32-arm64 archive.
  - R2: linux-x64 has `582da67e...`, which equals alpine-x64.
  - R3: the dropped SQLite declaration exits 0.
  - R4: a Property `TargetPlatform` ahead of `<Identity>` exits 0.
  - R5: the stale namesake is admitted.

  The defect is reproduced again.
- **`razor-measure.cjs` at the base.**
  - `validate-vsix.cjs`: 304 lines; `main` lines 151-284, span 134, effective 109, nesting 1.
  - `package-all-targets.cjs`: 121 lines; `createDefaults` 7/7/0; `packageAllTargets` 28/27/2.

  These equal LD7's "Before" column.
- **Independent prototype.** In the scratchpad, outside the repository, the Judge wrote its own prototype of LD1-LD4 from the plan text alone.
  - `razor-measure.cjs`:
    - `validate-vsix.cjs`: 297 lines; `main` span 127, effective 103, nesting 1. Exactly LD7.
    - `package-all-targets.cjs`: 134.
    - `produceTarget`: 12/12/2.
    - `packageAllTargets`: 27/26/2.
    - `vsix-target-binding.cjs`: 59.
    - `parseValidateArgs`: 16/16/1, with no nested ternary.
    - `manifestTarget`: 12/12/1.
    - `checkPackagedTarget`: 13/13/1.
  - The units that came out one or two lines over their LD7 pin compress to it by joining a brace onto one line, so every LD7 number is achievable. All are within the Razor limits.
  - The harness, adapted to copy the prototype and to include `vsix-target-binding.cjs`, passes 6 of 6.
  - B6 (a partial file plus a throw leaves an empty directory) holds. B9 holds too: a directory occupies the name, the cleanup hits EISDIR, the original `validation failed for win32-x64` is rethrown, and `[WARN] could not remove` goes to stderr.
- **Real vsce output census** (prototype `checkPackagedTarget`, which reads archives only).
  - Archives:
    - the 6.0.11 eight-target set in the main checkout's `dist-vsix/`;
    - six #723 exports (linux-x64 and win32-x64, three heads);
    - the #564 6.0.10 win32-x64 candidate.
  - Each of the 15 is admitted without the flag and with `--expected-target` for its own target.
  - Each is refused with `VSIX target mismatch` for its same-OS sibling. The sibling is the same OS with the other architecture, for example alpine-x64 against alpine-arm64.
  - Installed `@vscode/vsce` 3.9.2 writes exactly one `<Identity` (`out/package.js` line 1123, `TargetPlatform` preceded by a space, values escaped for `"'<>&`). `out/publish.js` line 75 reads `Metadata[0].Identity[0]`.
  - Exactly-one-`<Identity>` refuses no real vsce output.

## Answers to iteration 1, checked

- **V1 Razor: CLOSED.**
  - LD4 moves the native step into `checkPackagedTarget`, and `validate-vsix.cjs` and `main` shrink (304 -> 297; effective 109 -> 103). Verified by the Judge's own prototype.
  - `checkNativeBinary` and `findNativeAddons` are used only at base lines 239 and 243, so swapping the line 4 import is safe.
  - No unit grows except `package-all-targets.cjs`, which stays within limits.
  - Under the owner's Option 2 rule as stated in the brief, touching an over-limit file without increasing it is admissible. The written record of Option 2 was again not found in this worktree; this ruling relies on the brief, as iteration 1's did.
- **Native SQLite validation for callers without `--expected-target`: UNCHANGED for every well-formed package.**
  - Without the flag, `parseValidateArgs` returns today's `sourceOnly` and `explicitVsix`.
  - The native step runs at the same point: after the packaged `package.json` checks, and before `validateRuntimeIfPresent` and the manifest version and display-name checks.
  - It uses the same `checkNativeBinary` arguments (`dependsOnSqlite` from the packaged file), returns the same message unchanged and logs the same `[PASS] Native SQLite binary matches target ...` line. Exit codes are the same.
  - The only no-flag differences are the intended new refusals of malformed packages: a dropped SQLite declaration (R3), a second `<Identity>`, or a `TargetPlatform` outside `<Identity>` (R4).
  - The target regex widens from `[a-z0-9-]+` to `[^"]+`. A non-NATIVE value is still refused by `checkNativeBinary` for a SQLite package; only the target string quoted in the message can differ.
  - `--source-only` returns before the native step; combining it with the new flag is refused.
  - Every caller passes no flag and uses real vsce output: `release-artifacts.cjs` line 62, `release.yml` line 103, `repo-standards-enforcement.yml` line 71, `voice-pack-candidate.yml` line 125, `tools/reliability/prepush-validate.ps1` lines 96 and 142, and `npm run validate:vsix`. All are compatible.
  - `release-artifacts.cjs` lines 53 and 116 and `validate-runtime.cjs` line 88 are unchanged and agree with `manifestTarget` once LD3 holds.
- **V2 cardinality: CLOSED.**
  - LD3 counts `<Identity\b` and `<Identity\b[^>]*>`, reads `\sTargetPlatform="..."` inside the single element, and requires the whole-manifest `TargetPlatform\s*=` count to be 1 or 0 accordingly.
  - Variant spellings fail closed: XML comments, `XTargetPlatform`, spaced or single-quoted attributes.
  - V8 adds the two two-`<Identity>` shapes, each with and without the flag.
- **V3 live run: CLOSED on the primary path.**
  - `package-target.cjs` builds win32-* runtimes on a Windows host by download and extraction without executing the interpreter. `build-runtime.cjs` line 4 says so, and the win32-arm64 PyYAML comes from an sdist.
  - `win32-x64 --with-runtime` has been run on this host in earlier cycles (gates of sessions `2026-11-26T0731-e7a823` and `2026-11-29T1625-7fd869`).
  - `--source-only` passes on this worktree (v6.0.13).
  - The step 3 differential (own slots validate under the real default validator, and the exchanged pair is refused) attributes the refusal to the binding. See V2 for the no-runtime branch.
- **Cleanup minor: CLOSED** (LD2 guarded cleanup, B9; see the prototype check above).
- **Records R1: CLOSED.**

## Rulings

- Q3 (earlier valid targets left without manifests) remains acceptable for iteration 1's reasons.
- Q4 (branch-local numbering, then re-chain after main) is not disputed. Main 0b33a832 (#749) touches only `FailSafe/extension/package.json` and `package-lock.json`; the cited script blobs are unchanged.
- Q5 (#592) shows no overlap.

## Findings (VETO grounds)

### V1 - infrastructure-mismatch (Definition of Done, Phase 2 tests, CI Commands vs the committed harness)

D4, Phase 2 "Unit Tests" and the CI Commands all claim that `node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` passes 6 of 6 at the head ("red on 9c70ad92 and green at the head").

The committed harness copies a fixed list of ten modules (`SCRIPTS`, lines 28-31). It asserts each copy against its HEAD blob and runs the copied `validate-vsix.cjs`. Under LD4 (a), `validate-vsix.cjs` line 4 requires `./vsix-target-binding.cjs`, which is not in that list.

The Judge ran the committed harness unchanged except for its source directory (pointed at the prototype). Every validator child failed with `Error: Cannot find module './vsix-target-binding.cjs'`. The control and the alpine swap failed, and four "RED" cases passed only because the validator crashed.

So D4 cannot be met without editing the harness. The plan declares no such edit in any Affected Files list. LD7's statement that the scratch prototype "passed the reproduction harness 6 of 6" can only hold with an undeclared harness change. An unplanned implement-time edit to the independent reproduction artifact is the implicit dependency this pass forbids.

**Required action**: Governor:
- Declare the harness change in an Affected Files list: add `vsix-target-binding.cjs` to `SCRIPTS`, with the same HEAD-blob assertion. Alternatively, define a separate head-side harness and leave the red-at-base harness unchanged.
- State that the edit keeps the harness red on 9c70ad92. At the base, the binding module does not exist, so the list must tolerate its absence there, or the red run must use the unmodified committed copy.
- Align D4, Phase 2 and the CI Commands with the declared change.
- Re-run `/qor-audit`.

### V2 - specification-drift (LD8 fallback vs D4)

LD8 step 1 allows a no-runtime fallback: "the steps below drop `--require-runtime`". D4 accepts the live packages "with the runtime, or without it and the reason recorded" and in the same sentence requires that "`live-swap.cjs` exits 0".

LD8 step 3 fixes `live-swap.cjs` to "the real `createDefaults()`". Its `validateOne` always passes `--require-runtime` (LD1), and step 3 has no flag to drop. Without a runtime, the own-slot run fails with `embedded-runtime-missing`, so the script can never exit 0. Its exchanged-pair assertion (`validation failed for win32-x64`) would also be met for the wrong reason.

In the branch the plan explicitly permits, the plan therefore either contradicts itself (substituting a non-default validator violates step 3) or makes D4 unattainable. The outcome is fail-closed (no false seal), but it is a plan-internal contradiction in a seal condition.

**Required action**: Governor: amend LD8 and D4 so that the no-runtime branch is coherent. Either:
- remove the fallback, so that LD8 requires the runtime and a build failure returns the cycle to `/qor-plan`; or
- specify exactly what step 3 runs and asserts without the runtime. That must still prove the binding by an asserted `VSIX target mismatch` cause and not by any validation failure, and must not weaken the "real `createDefaults()`" requirement on the primary path.

Re-run `/qor-audit`.

## Observations (not grounds)

- LD6 omits two no-flag callers, `tools/reliability/prepush-validate.ps1` (lines 96 and 142) and `npm run validate:vsix`. Both are compatible (verified above); listing them would make LD6 complete.
- The header comment of `native-targets.cjs` ("Used by package-target.cjs and validate-vsix.cjs") becomes stale once validate-vsix imports it through the binding module. The file is unchanged by design (LD5).

## Audit passes

| Pass | Result |
|---|---|
| Security (L3) | No auth placeholders, credentials, bypassed checks or mock returns. No workflow, signing or credential change. The new deletions target only `outDir/vsixName(version, target)`, the path vsce `--out` already overwrites. Pass |
| OWASP A03 | List-form `spawnSync` argv, no shell (existing `runNode`). The flag value is checked with `Object.hasOwn` against `NATIVE_TARGETS`. Pass |
| OWASP A04 | Fail-closed. Every malformed manifest shape refuses; cleanup failure never masks the original error. Pass |
| OWASP A05/A08 | No secrets; `JSON.parse` only. Pass |
| Ghost UI / live-progress | No UI. N/A |
| Section 4 Razor | Pass. No new or increased violation. `validate-vsix.cjs` and `main` shrink; new and touched units are within limits; no nested ternary required (Judge prototype) |
| Self-application | Pass. The binding reads the target exactly as vsce publish and `release-artifacts.cjs` read it, and refuses every divergent shape |
| Test Functionality | Pass. B1-B9 and V1-V8 invoke the real driver or the real CLI and assert exit code, specific stderr, file presence or absence, or manifest content. The 64-pair matrix asserts `VSIX target mismatch`. B1 and V5 guard against crash-vacuous refusals |
| Dependency | No new dependency. Pass |
| Macro architecture | Pure rule module, no I/O, requires only `native-targets.cjs`; no cycle. Pass |
| Feature Test Coverage | FX950 rows cite new behavioural tests; the FX911 n/a row is justified. Pass |
| Infrastructure Alignment | **VETO (V1)**. All LD citations (driver lines 54, 80, 86-87; validator lines 4, 153, 154, 238, 242, 281; `validate-runtime.cjs` line 88; `release-artifacts.cjs` lines 53, 62, 114, 116; workflow lines; vsce `package.js` line 1123 and `publish.js` line 75; test line 37) re-verified exact. The harness claim is false as written |
| Plan-internal consistency | **VETO (V2)** |
| Filter-stage ordering | SQLite declaration, then Identity, then the requested target, then the native binary. All of these come before `validateRuntimeIfPresent`, whose first-match read is safe only after LD3. Pass |
| Orphan detection | `vsix-target-binding.cjs` is required by `validate-vsix.cjs`; new `*.test.cjs` are discovered by `test:node`; the fixture helper follows the `embeddedRuntimeFixtures.cjs` precedent. Pass |
| Documentation drift | FX950 update declared; no new artifact class. No drift |

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend the plan for V1 (declare and specify the harness change, and align D4, Phase 2 and the CI Commands) and V2 (a coherent LD8 no-runtime branch or none). Then re-run `/qor-audit` as iteration 3 with a fresh-context Judge. No implementation may begin.

The gate's human_oversight value is `override` under owner authorization 7 (`.failsafe/governance/evidence/issue-502/OWNER-OVERRIDE-AUTHORIZATION-7.md`, sha256 `41705dbd...3819`). That authorization does not override technical findings or this VETO, and no human reviewed this audit.
