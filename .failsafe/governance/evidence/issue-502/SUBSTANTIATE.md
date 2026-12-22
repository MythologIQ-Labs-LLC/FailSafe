# SUBSTANTIATION REPORT: plan-502-package-target-binding (iteration 3, #502 unit A)

**Timestamp**: 2026-12-22T01:54:45Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audits, code, tests or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T0013-f1f9ba`
**Target**: branch `fix/502-package-target-binding` (isolated worktree; never pushed, no PR)
**Pre-seal head**: `9232858988f7099913a65852c84c51f2b3be0149`
**Base**: `9c70ad9281997b853aa7f2d074ee887a7f0f8b53` (the plan baseline). `origin/main` is now `d06c666b` (#749, #751, #752: Dependabot bumps of glob, cross-spawn and serialize-javascript that touch only `FailSafe/extension/package.json` and `package-lock.json`, which this branch does not touch). Main's ledger tail is still #1152, so plan Q4 needs no re-chain. Main is not merged (out of scope for this seal).
**Plan**: `.failsafe/governance/plans/plan-502-package-target-binding.md` iteration 3, sha256 `43064f2624df582bee84ada35988d203eeaf47f980333f26c0336de53e154f0a` (recomputed; matches #1157, #1158 and #1159)
**Authority chain**: #1153/#1155/#1157 PLAN; #1154 and #1156 GATE TRIBUNAL VETO (stand); #1158 GATE TRIBUNAL PASS L3 (`AUDIT-PLAN-iter3.md`, equal to `.agent/staging/AUDIT_REPORT.md`); #1159 IMPLEMENT (`IMPLEMENTATION.md`)
**Risk Grade**: L3
**change_class**: hotfix (the plan non_goals forbid any version bump, tag, CHANGELOG stamp, release or publication)
**Oversight**: `human_oversight: override`, under owner authorization 7 (`OWNER-OVERRIDE-AUTHORIZATION-7.md`, sha256 `41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819`, recomputed; the copy in the scratch directory is byte-identical). Scope: the audit and substantiation gates of #502 unit A and unit B. It overrides no technical finding, independent review, VETO, failed test, release control or merge authorization. This is an AI review. No human reviewed this gate.
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; Node 24.19.0 and npm 11.17.0 (CI uses Node 22); Windows 11 Pro; Git Bash

## VERDICT: PASS (SESSION SEAL, Entry #1160), with one unmet local check

Reality = Promise for LD1-LD9 and D1-D3. For D4, every element was reproduced except `npm test`. It could not run on this host (see "npm test" below), and it is not claimed. A hosted "Full Test Suite (test:all)" run on the exact head is a mandatory admission condition (A1).

## Reality vs Promise

| Promise | Reality (verified by the Judge) |
|---|---|
| LD1 `createDefaults().validateOne(file, target)` passes `--expected-target <target>` | `package-all-targets.cjs` line 54 matches the plan text exactly; B7 asserts the exact argv |
| LD2 `produceTarget`: namesake removed first; a refused, partial or throwing target leaves no file; a failing cleanup emits `[WARN] could not remove` and rethrows the original error | Matches; line 80 is unchanged. B2-B6 and B9 pass at the head and fail at the base |
| LD3 new `vsix-target-binding.cjs`: `parseValidateArgs`, `manifestTarget`, `checkPackagedTarget`; no file I/O, no `process.exit`; requires only `native-targets.cjs` | Matches (65 lines). The no-flag path returns the historical parse. Refusal order follows the plan. `Object.hasOwn` is used. Exactly one `<Identity>` is required, the `TargetPlatform` count must be 1 or 0, the SQLite declaration rule applies, and `checkNativeBinary` is called as before |
| LD4 `validate-vsix.cjs` call sites; 304 -> 297 lines, `main` 109 -> 103 effective | The diff is exactly the planned import, the one-line parse and the four-line native step. The runtime check still follows the native step |
| LD5 `validate-runtime.cjs`, `native-targets.cjs`, `release-artifacts.cjs` unchanged | `git diff 9c70ad92 HEAD -- FailSafe/` names only the 3 scripts and 4 test files |
| LD6 no workflow change | No path under `.github/` changed |
| LD7 Razor pins | Re-measured with `razor-measure.cjs`: every unit equals or beats its pin (table below) |
| LD8 live run before seal | Re-checked (section below) |
| LD9 harness `OPTIONAL_SCRIPTS` with HEAD-blob assertion | Present. The harness gives 1/5 at the red commit and 6/6 at the head |
| Intent lock | `intent_lock verify --session 2026-12-22T0013-f1f9ba` -> `VERIFIED` |

**UNPLANNED (warning, non-blocking)**: `docs/ARCHITECTURE_PLAN.md`, Build and Verification Path item 6, gains one sentence on the requested-target binding. The plan's Phase 3 affected files do not list it. The implementer added it under the `doc_tier: standard` architecture-doc requirement. The Judge checked the sentence against the code, and it is accurate. No other unplanned file.

## Section 4 Razor (re-measured at the head)

| Unit | LD7 pin | Measured | Limit |
|---|---|---|---|
| `validate-vsix.cjs` file | 297 | 297 | 250 (pre-existing overage, reduced from 304) |
| `validate-vsix.cjs` `main` | 127 / 103 / 1 | 127 / 103 / 1 | 40 (pre-existing, reduced from 134 / 109) |
| `package-all-targets.cjs` file | 133 | 133 | 250 |
| `createDefaults` | 7 / 7 / 0 | 7 / 7 / 0 | 40 |
| `packageAllTargets` | 27 / 26 / 2 | 27 / 26 / 2 | 40 |
| `produceTarget` | 11 / 10 / 2 | 10 / 10 / 2 | 40 |
| `vsix-target-binding.cjs` file | 70 | 65 | 250 |
| `parseValidateArgs` | 17 / 17 / 1 | 17 / 17 / 1 | 40 |
| `manifestTarget` | 11 / 11 / 1 | 11 / 11 / 1 | 40 |
| `checkPackagedTarget` | 12 / 11 / 1 | 11 / 11 / 1 | 40 |

(span / effective / nesting.) No nested ternary in any new or touched function. No `console.log` and no TODO or stub in the new module. The `validate-vsix.cjs` overage is pre-existing and reduced, as the audit accepted (no new or increased violation).

## Tests

Raw logs stay in local scratch. Their sha256 prefixes are listed here.

| Run | Tree | Result | Log sha256 prefix |
|---|---|---|---|
| focused `packageTargetBinding.test.cjs` + `validateVsixTargetBinding.test.cjs` | head 92328589 | tests 17, pass 17, fail 0 | `02a55854d2cb8954` |
| reproduction harness `repro-502-target-binding.cjs` | head | tests 6, pass 6 (module copied and blob-verified) | `09f106ec88bc7ed0` |
| focused, red | Judge scratch worktree at 9fca4b28 (scripts byte-equal to 9c70ad92, module absent), node_modules linked read-only and unlinked afterwards; worktree removed | tests 17, pass 5 (B1, B8, V5, V6, V7), fail 12 (B2-B7, B9, V1-V4, V8). Each failure is an assertion on behaviour (foreign package admitted; file remained; argv lacks the flag; no `[WARN]`; exit 0 where 1 was required); 0 `Cannot find module` | `fe48fd0b554b4a4a` |
| harness, red | same scratch worktree | tests 6, pass 1 (control), fail 5; row `win32-x64` sha256 `06ae8c8a...` equals the win32-arm64 archive, row `linux-x64` `582da67e...` equals the alpine-x64 archive | `5e0c9e0fcc5e32f5` |
| `npm run test:node` | head | tests 1627, pass 1614, fail 1, skipped 12 (see below) | `767418ce4011cd4d` |
| direct mocha, `--ui tdd --timeout 15000`, `out/test/scripts/packageAllTargets.test.js packageAllTargetsRuntime.test.js validateVsixSize.test.js` (out/ freshly compiled by this pass's `pretest`) | head | 19 passing, 0 failing, including T1.22 (updated) and T1.24 | - |
| `npm test` | head | NOT RUN: host-blocked (see below) | `c6ac4811a4518fe1` |

**Presence-only gate**: no added test is presence-only. Every B test runs the copied real driver with its real `createDefaults()`, except B7, which injects `run`, and B9, which injects `validateOne`. Every V test runs the copied real `validate-vsix.cjs` as a child process. Each asserts the error message, exit code, `[FAIL] ` line, manifest absence or file absence. The red run shows the 12 red-marked tests fail on the unmodified scripts.

**test:node failure (host timing, not this change)**: the one failure was `T7: resolvePrNumber(ws) never runs the planted gh` (`trustedExecutable.adversarial.test.cjs`). The test requires the real `gh` to resolve, but the real `C:\Program Files\GitHub CLI\gh.exe` was rejected as `probe failed earlier`, with the test taking about 5.2-5.7 s against the 5000 ms `PROBE_TIMEOUT_MS`. Evidence that it is unrelated:
- The branch changes no file under `src/` outside `src/test/scripts/`. Neither the test nor the modules it loads (`github-checks-command`, `shared/exec/trustedExecutable`) reach any changed script.
- T7 passed in the recorded 9c70ad92 baseline and in the implementer's run 2.
- It failed once more standalone, then passed 3/3 on a filtered re-run (8.4 s).
- A direct `gh --version` probe from a temporary cwd took 665-1385 ms, and the real resolver admitted gh in 1543 ms.

This is host-environmental timing under load (a VS Code installer is running). It is not introduced by #502. The implementer's G4 failure (`g4RepoIntegrity`, ENOENT on a loose git object in a temporary clone) did not occur in this run. It passed 2/2 standalone. No G4 file or module differs from the base, and the G4 code path loads no changed module. The Judge agrees that it is unrelated.

**npm test (unmet local check)**: one attempt. The `pretest` build (tsc compile with 0 TypeScript errors, bundle, voice pack) completed. VS Code 1.122.1 then refused to start twice: `checkInnoSetupMutex: vscode-updating still held after 31369ms, giving up` / `Error: Code is currently being updated. Please wait for the update to complete before launching.` The mutex is held by a VS Code installer (`CodeSetup-stable-5333c1dd...`, PID 42456, started 18:54 local time) that is not part of this work. The Judge did not touch it. Reachability analysis: the only vscode-test suites that load a changed module are `packageAllTargets.test.ts`, `packageAllTargetsRuntime.test.ts` and `validateVsixSize.test.ts`. `release-gate.test.ts` mentions validate-vsix only in comments, and `release-gate.cjs` loads none of the changed modules. None of those suites uses the `vscode` API, and all three pass under direct mocha. Every other extension-host suite runs code identical to the base. This bounds the risk, but it is not a substitute: `npm test` is recorded as unmet and not passed, and admission condition A1 requires it.

Ruling on sealing: the qor-substantiate skill requires the test audit, the presence-only gate and the gate ladder, all completed here. It does not require a full extension-host run before the seal. The plan's D4 names `npm test`. That element is held open as A1 and is not claimed, following the open-admission-condition practice of seal #1150.

## LD8 live run (re-checked by the Judge)

The VSIXs built by the implementer at 5e5f20fd are in `<live>` (scratch, not committed). The Judge did not rebuild them. It re-hashed them and re-ran each validation at the head:

| Check | Result |
|---|---|
| `failsafe-win32-x64.vsix` sha256 | `d6dae1d20b0582bce22e3125ad0779a9f719c25d88629147b476bee615bcc964` (16274535 bytes) = record |
| `failsafe-win32-arm64.vsix` sha256 | `855b4743ef5a53a49c5cdaa8141d9b390bb819d8749c3b347b477d0d54d85232` (15976905 bytes) = record |
| runtime `MANIFEST.json` sha256 vs `runtime-lock.json` | win32-x64 `dda0dcc4...` = pin; win32-arm64 `98ecea0e...` = pin |
| manifest structure | each has exactly one `<Identity>`, one `TargetPlatform` (its own) and exactly its own prebuild |
| x64 file, `--require-runtime --expected-target win32-x64` | exit 0, `[PASS] Native SQLite binary matches target win32-x64`, `[PASS] VSIX validated` |
| x64 file, `--expected-target win32-arm64` | exit 1, `[FAIL] VSIX target mismatch: requested win32-arm64, archive declares win32-x64` |
| arm64 file, `--expected-target win32-x64` | exit 1, `[FAIL] VSIX target mismatch: requested win32-x64, archive declares win32-arm64` |
| arm64 file, `--expected-target win32-arm64` | exit 0, `[PASS] Native SQLite binary matches target win32-arm64`, `[PASS] VSIX validated` |
| `live-swap.cjs <x64> <arm64>` | exit 0. Exchanged: `validation failed for win32-x64`, manifests none, files left none. Own slots: both `[PASS] VSIX validated`, then `differ from NATIVE_TARGETS`, manifests none (log `dac9587de86e62b7`) |

## Declared deviations (Judge rulings)

1. **Audit O1 `[FAIL]` assertions (harness R3/R4; V1-V4, V6-V8 via `assertRefused`)**: ACCEPTED. They are advisory O1 of the PASS audit. They strictly strengthen the assertions, so a crash trace cannot satisfy a refusal, and they leave the red classification unchanged (reproduced 1/5 and 12/17).
2. **B8 and V2 corrections before the red commit**: ACCEPTED.
   - B8 is a plan guard, and the plan gives it only the refusal. The no-file-left property is covered by B2-B6.
   - V2's fixture now rewrites the `<Identity>` attribute, which is exactly R4. The Judge traced the two `replace` calls and confirmed that the `Property` stays `linux-x64` while `<Identity>` becomes `win32-x64`.
   - Neither change was made after a commit, and neither weakens a red test.
3. **Fail-closed details**: ACCEPTED.
   - `parseValidateArgs` throws if `onError` returns. It is unreachable with `validate-vsix.cjs`'s exiting `fail`.
   - `checkPackagedTarget` tests `expectedTarget !== null`, so an accidental `undefined` refuses.
   - Both stay within LD3's contract and only add refusals.
4. **ARCHITECTURE_PLAN sentence**: ACCEPTED as UNPLANNED (warning). It is accurate and recorded here and in the ledger.
5. **Stale `native-targets.cjs` comment** (line 9, "Used by package-target.cjs and validate-vsix.cjs"): ACCEPTED. LD5 keeps the file unchanged, and the plan directs that the comment be recorded for the next change that touches the file. Open item N2.

## Ledger and records

- #1150-#1159 recomputed with frozen `chain_hash`: every Previous Hash links, and every Chain Hash recomputes. The tail before this seal is `c984daf00c7800b35b2d8ccffd3027724c16219cb4c351e071f9225631da4517`.
- Content hashes recomputed: #1158 `b4b698de...` = `AUDIT-PLAN-iter3.md` (LF); #1159 `7d8db39d...` = `IMPLEMENTATION.md` (LF).
- `.agent/staging/AUDIT_REPORT.md` is byte-identical to `AUDIT-PLAN-iter3.md` (`## Verdict: PASS`). `verdict_reconcile` against `audit.json`: 0 findings.

## Validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `intent_lock verify`; `skill_admission qor-substantiate`; `gate_skill_matrix` | VERIFIED; ADMITTED; 32 skills, 0 broken |
| `qor-logic scripts substantiate_gates` | crashes reading `qor/skills/governance/qor-substantiate/SKILL.md` (Qor-logic source layout absent in this consumer; disclosed at #984 as N3). The ladder rows were run individually |
| `secret_scanner --files <all added or modified files since 9c70ad92>` | rc 0 (consumer allowlist 1 token) |
| `procedural_fidelity --session 2026-12-22T0013-f1f9ba` | rc 0 |
| `dod_check --plan <plan>` | rc 0 |
| `merge_velocity_check --window-days 7` | rc 0 |
| `skill_size_budget_lint` | rc 0 (WARN: installed substantiate skill 37.0 KB, below the 40 KB abort) |
| `data_api_acl_lint` | `SKIP: no SQL migrations found` (the gate's own disclosed path; module present) |
| `install_drift_check --host claude --scope auto` | local claude install matches repo source |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS (tier standard, terms none) |
| `check_documentation_currency(implement, plan)` | no warnings |
| `feature_index_verify --snapshot 2026-12-09T2210-f2fdcc` | total 823, verified 783, unverified 0, n/a 40; rc 0 |
| `feature_index_verify --surface-lint` | WARN only: FX922 missing surface tag (pre-existing). Its degradation event is appended to `docs/PROCESS_SHADOW_GENOME.md` and committed with this seal |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `npm run governance:ledger-fork` | rc 0 (1177 entries inspected) |
| `npm run test:citation-parity` | rc 0 (61 tracked plans) |
| `npm run lint` | 0 errors, 148 warnings (= base, per the implement record) |
| `npm run test:runner-coverage` | PASS, 805 files all claimed |
| `node scripts/validate-vsix.cjs --source-only` | exit 0, `[PASS] Source release metadata validated: v6.0.13 (2026-11-13)` |
| BACKLOG | no open Security or Development Blockers |
| Step 2.5 version | highest tag `v6.0.13`; `package.json` 6.0.13; frozen `version_applicability.validate` needs `pyproject.toml` (absent): SKIP, as at #984 |
| Step 7.4 `ssdf_tagger --change-class hotfix --base-ref 9c70ad92` | `**SSDF Practices**: PS.2.1, RV.2.1` |
| Step 7.5 / 7.6 / 9.5.5 | SKIP: no root version manifest, and the plan non_goals forbid any bump, CHANGELOG stamp or tag (as at #984) |
| Step 7.7 `seal_entry_check`, Step 7.8 `gate_chain_completeness` | run after the append, because they read the appended entry; results recorded in the seal commit message |
| Step 7.7.5 `seal_artifacts`; Step 8.5 `dist_compile`; Step 7.9 spec fold | not applicable: no numeric phase (hotfix exempt from `--check`), no `qor/skills` in this consumer, no spec deltas |

## Publication boundary (Step 4.6.14)

Scope structural (no identity overlay present).
- Added files (60): 0 findings with frozen `scan_text`.
- Modified files keep their base counts: `META_LEDGER.md` 28/28, `SHADOW_GENOME.md` 5/5, `ARCHITECTURE_PLAN.md` 11/11, `FEATURE_INDEX.md` 1/1, all others 0/0.
- Repository-wide: 724 findings (pre-existing, rc 1).
- Branch commit messages: 0.
- Local-path and identifier scan of every added line and every commit message since 9c70ad92: 0 hits.

## Open admission conditions (not claimed by this seal)

- **A1 Extension-host suite**: `npm test` was not run (host updater mutex). A hosted "Full Test Suite (test:all)" run, or a local `npm test` on a host without the held mutex, must pass on the exact head before merge.
- **A2 Merge result**: main has moved to d06c666b (dependency bumps only). CI on the merge result covers the new glob, cross-spawn and serialize-javascript versions, which this local run did not use.
- **A3 Platform matrix**: live packaging was limited to win32-x64 and win32-arm64 on this host (LD8). The eight-target packaging run and installed-host SQLite persistence are not claimed. #502 stays open, and unit B is separate.
- **A4 Node 22**: local runs used Node 24.19.0. CI runs Node 22.

## Non-blocking disclosures

- **N1**: the UNPLANNED ARCHITECTURE_PLAN sentence (above).
- **N2**: the stale `native-targets.cjs` header comment, left for the next change to that file.
- **N3**: test:node T7 host-timing failure (above). The implementer's G4 intermittent failure did not recur.
- **N4**: `substantiate_gates` crashes in this consumer layout. The ladder rows were run individually.
- **N5**: the substantiate gate's `ai_provenance.human_oversight` is `override`, per owner authorization 7. It records no human review, and it overrides no technical finding, test, release control or merge authorization.
- **N6**: Q3 (earlier valid targets remain after a later refusal, without any manifest) is unchanged, as planned.

## Disposition

Sealed at Entry #1160 (branch-local). Not pushed, merged, released or tagged. No version bump.
