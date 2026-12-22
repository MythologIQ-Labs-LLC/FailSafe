# IMPLEMENTATION - plan-502-package-target-binding, iteration 3 (#502 unit A)

**Date**: 2026-12-22
**Phase**: IMPLEMENT (native /qor-implement, frozen qor-logic 0.176.1)
**Plan**: `.failsafe/governance/plans/plan-502-package-target-binding.md` (sha256 `43064f2624df582bee84ada35988d203eeaf47f980333f26c0336de53e154f0a`, unchanged)
**Audit**: PASS L3, ledger #1158 (chain `3f1bcd570ca01eae84c4373ca8386dc4969e10b1a632ec60e86a6800b9032432`), report `AUDIT-PLAN-iter3.md` (identical to `.agent/staging/AUDIT_REPORT.md`)
**Session**: `2026-12-22T0013-f1f9ba`
**Branch / base**: `fix/502-package-target-binding`, audited head `cfbf3180`, base `9c70ad92`
**Implementer**: AI Specialist (Claude). No human reviewed this implementation. human_oversight for the implement gate is `absent`.
**Host**: Windows 11, system Node 24.19.0, npm 11.17.0. Local paths in the committed outputs are redacted to `<repo>`, `<base>`, `<live>` and `<tmp>`.

## 1. Entry checks

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0013-f1f9ba/audit.json` | 0 findings |
| Report copy | `.agent/staging/AUDIT_REPORT.md` byte-identical to `AUDIT-PLAN-iter3.md` |
| Intent lock (Step 5.5), before any source change | `LOCKED: 2026-12-22T0013-f1f9ba`, `.qor/intent-lock/2026-12-22T0013-f1f9ba.json` (with plan and audit snapshots) |
| `workspace_fragility_check` (Step 0.6, WARN-only) | fragility high, action `branch_only` (3 dirty gate artifacts, 333 legacy ledger hash-form failures, 75 branches); pre-existing; work kept inside the plan |
| Scripts at `cfbf3180` vs `9c70ad92` | `git diff 9c70ad92 HEAD -- FailSafe/` empty |
| Main `0b33a832` (#749) | changes only `FailSafe/extension/package.json` and `package-lock.json`; this branch touches neither; main not merged (no overlap) |

## 2. Commits

| Commit | Content |
|---|---|
| `9fca4b28` | Phase 1 red: `vsixTargetBindingFixtures.cjs`, `packageTargetBinding.test.cjs` (B1-B9), `validateVsixTargetBinding.test.cjs` (V1-V8), T1.22 expectation, LD9 harness edit |
| `5e5f20fd` | Phase 2: `vsix-target-binding.cjs` (NEW), `validate-vsix.cjs` call sites, `package-all-targets.cjs` LD1 and `produceTarget` |
| records commit | this record, `live-swap.cjs`, outputs, `implement-gate.py`, FEATURE_INDEX FX950, ARCHITECTURE_PLAN build path item 6, ledger #1159, Governance Index |

## 3. Phase 1 red run (scripts at 9c70ad92)

Full output: `implement-red-output.txt`.

`node --test packageTargetBinding.test.cjs validateVsixTargetBinding.test.cjs`: **tests 17, pass 5, fail 12**.
- Guards green as planned: B1, B8, V5, V6, V7.
- Red as planned, each on behaviour:
  - B2/B3/B4: `the driver admitted a foreign package for <target>` (no error thrown).
  - B5: stale namesake admitted (no error).
  - B6: the partial file remained under `linux-x64`'s name.
  - B7: `run` received `[x.vsix, --require-runtime]` with no `--expected-target linux-arm64`.
  - B9: stderr held no `[WARN] could not remove`.
  - V1: `win32-x64 archive, --expected-target win32-arm64: expected exit 1, got 0`.
  - V2: `property-first without the flag: expected exit 1, got 0`.
  - V3: `without the flag: expected exit 1, got 0`.
  - V4: `missing value: expected exit 1, got 0`.
  - V8: `second without TargetPlatform, no flag: expected exit 1, got 0`.

Two test-text corrections were made before the red commit, both found by the red run itself:
- B8 first asserted that no file remains. The plan gives B8 only the refusal; it is a guard, and the base leaves the file. The assertion was narrowed to the refusal message and the absent manifests.
- V2's rewrite first replaced the Property's attribute instead of the `<Identity>`'s. It now targets the `<Identity>` attribute, as R4 does.

Edited harness (LD9), committed run on `9fca4b28`: **tests 6, pass 1, fail 5**. The control passed. Row `win32-x64` had sha256 `06ae8c8a...`, which equals the win32-arm64 archive. Row `linux-x64` had `582da67e...`, which equals the alpine-x64 archive. Dropped SQLite exited 0, the Property `TargetPlatform` exited 0, and the stale namesake was admitted.

Edited harness in a scratch worktree at `9c70ad92` (harness file copied in; module absent at HEAD and in the tree): **tests 6, pass 1, fail 5**, with the same digests.

**Audit observation O1, adopted.** The plan's own tests assert the `[FAIL] ` line prefix:
- V1-V4 and V6-V8 use `assertRefused`: exit 1 and a stderr line matching `^\[FAIL\] .*<needle>`.
- Harness R3 asserts `^\[FAIL\] .*better-sqlite3`.
- Harness R4 asserts `^\[FAIL\] .*TargetPlatform`.

A crash trace cannot satisfy these assertions. The harness's ten-module list, fixtures and test cases are otherwise unchanged.

## 4. Phase 2 and the LD7 re-measurement

Full output: `implement-head-output.txt`. Measured with `razor-measure.cjs` at `5e5f20fd`.

| Unit | Before (9c70ad92) | LD7 pin (after) | Measured at head | Limit |
|---|---|---|---|---|
| `validate-vsix.cjs` file | 304 | 297 | **297** | 250 (pre-existing, reduced) |
| `validate-vsix.cjs` `main` | 134 / 109 / 1 | 127 / 103 / 1 | **127 / 103 / 1** | 40 (pre-existing, reduced) |
| `package-all-targets.cjs` file | 121 | 133 | **133** | 250 |
| `createDefaults` | 7 / 7 / 0 | 7 / 7 / 0 | **7 / 7 / 0** | 40 |
| `packageAllTargets` | 28 / 27 / 2 | 27 / 26 / 2 | **27 / 26 / 2** | 40 |
| `produceTarget` (NEW) | - | 11 / 10 / 2 | **10 / 10 / 2** | 40 |
| `vsix-target-binding.cjs` file (NEW) | - | 70 | **65** | 250 |
| `parseValidateArgs` (NEW) | - | 17 / 17 / 1 | **17 / 17 / 1** | 40 |
| `manifestTarget` (NEW) | - | 11 / 11 / 1 | **11 / 11 / 1** | 40 |
| `checkPackagedTarget` (NEW) | - | 12 / 11 / 1 | **11 / 11 / 1** | 40 |

(span / effective / nesting.)

Every unit equals or beats its pin. The first draft measured 135 file lines, `manifestTarget` 13/13 and `checkPackagedTarget` 14/14. It was tightened before commit by collapsing two single-statement `if` blocks, inlining one message constant and shortening one comment. No behaviour changed. No nested ternary exists in any new or touched function.

**Implementation details within LD3** (no behaviour outside the plan):
- `parseValidateArgs` calls `onError` with the first problem in the plan's order. If `onError` returns (it does not for `validate-vsix.cjs`'s `fail`, which exits), the function throws the same message instead of returning an unbound result.
- `checkPackagedTarget` compares `expectedTarget !== null`. An accidental `undefined` therefore refuses rather than skipping the binding.

**Head results:**
- Phase 1 suites: **17/17**. Each refusal is on its specific cause:
  - `VSIX target mismatch: requested win32-x64, archive declares win32-arm64`, and the same for `linux-x64`/`alpine-x64` and `darwin-x64`/`darwin-arm64`.
  - B8: `Embedded runtime (#463): embedded-runtime-target-mismatch:win32-arm64, ...`.
  - B9: `[WARN] could not remove <tmp>\...\mythologiq-failsafe-6.0.13-win32-x64.vsix: Path is a directory: rm returned EISDIR ...`, with the original `validation failed for win32-x64` thrown.
- Edited harness at `5e5f20fd` (module committed and blob-verified): **6/6**.
  - Refusal causes: `VSIX target mismatch` (both exchanges); `packaged package.json drops the source's better-sqlite3 declaration`; `extension.vsixmanifest has a TargetPlatform outside its <Identity> element, or more than one`; the stale namesake was refused with no manifest.

**Stale comment (plan iteration 2 note O2).** The `native-targets.cjs` header still says "Used by package-target.cjs and validate-vsix.cjs". `validate-vsix.cjs` now reaches the module through `vsix-target-binding.cjs`. The file is unchanged per LD5. The comment is recorded here for whichever later change next touches `native-targets.cjs`.

## 5. LD8 live run on this Windows host (head 5e5f20fd)

Full output: `live-ld8-output.txt`. `<live>` is an absolute scratch directory outside the repository. The VSIX files are not committed.

| Step | Command | Exit | Result |
|---|---|---|---|
| 1a | `node FailSafe/extension/scripts/package-target.cjs win32-x64 --with-runtime --out <live>/failsafe-win32-x64.vsix` | 0 | runtime manifest `dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad` (= lock pin); 1525 files, 15.52 MB |
| 1b | `node FailSafe/extension/scripts/package-target.cjs win32-arm64 --with-runtime --out <live>/failsafe-win32-arm64.vsix` | 0 | runtime manifest `98ecea0e42a89cf5c0a4db55a79d9ad80287105329e48a2fed788d09caee458e` (= lock pin); 1517 files, 15.24 MB |
| 2 | `validate-vsix.cjs <live>/failsafe-win32-x64.vsix --require-runtime --expected-target win32-x64` | 0 | `[PASS] Native SQLite binary matches target win32-x64`, `[PASS] VSIX validated` |
| 2 | same file, `--expected-target win32-arm64` | 1 | `[FAIL] VSIX target mismatch: requested win32-arm64, archive declares win32-x64` |
| 2 | `validate-vsix.cjs <live>/failsafe-win32-arm64.vsix --require-runtime --expected-target win32-x64` | 1 | `[FAIL] VSIX target mismatch: requested win32-x64, archive declares win32-arm64` |
| 2 | same file, `--expected-target win32-arm64` | 0 | `[PASS] Native SQLite binary matches target win32-arm64`, `[PASS] VSIX validated` |
| 3 | `node .failsafe/governance/evidence/issue-502/live-swap.cjs <live>/failsafe-win32-x64.vsix <live>/failsafe-win32-arm64.vsix` | 0 | exchanged: `validation failed for win32-x64`, manifests none, files left none. Own slots: both `[PASS] VSIX validated` by the real default validator, then `produced targets [win32-arm64,win32-x64] differ from NATIVE_TARGETS [...]`, manifests none |

**Live package digests:**
- `failsafe-win32-x64.vsix`: sha256 `d6dae1d20b0582bce22e3125ad0779a9f719c25d88629147b476bee615bcc964`, 16274535 bytes.
- `failsafe-win32-arm64.vsix`: sha256 `855b4743ef5a53a49c5cdaa8141d9b390bb819d8749c3b347b477d0d54d85232`, 15976905 bytes.

Each package has exactly one `TargetPlatform` (in `<Identity>`) and exactly its own prebuild (`win32-x64.node` 1989632 bytes; `win32-arm64.node` 1903104 bytes). `package-target.cjs` removed `runtime/` afterwards, and `git status` stayed clean.

## 6. CI Commands and repository checks (head 5e5f20fd plus the records edits; Node 24.19.0)

| Command | Result |
|---|---|
| `npm --prefix FailSafe/extension ci` | exit 0 (npm 11 `allow-scripts` warning for 4 install scripts, host configuration; all 8 better-sqlite3 prebuilds present) |
| `node --test packageTargetBinding.test.cjs validateVsixTargetBinding.test.cjs` | tests 17, pass 17, fail 0 |
| `node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` | tests 6, pass 6, fail 0 |
| `npm --prefix FailSafe/extension run test:node`, run 1 | tests 1627, pass 1614, fail 1, skipped 12 (raw log sha256 `aec42d46...4e89`; raw logs kept locally, not committed) |
| `npm --prefix FailSafe/extension run test:node`, run 2 | tests 1627, pass 1615, **fail 0**, skipped 12 (raw log sha256 `5628af95...d3f1`). Baseline at 9c70ad92 (`baseline-test-node.txt`): 1610 tests, 3 bundleDeps failures before `npm run bundle`. +17 tests are the two new files |
| `npm --prefix FailSafe/extension test` | **not completed: host-blocked (OPEN for substantiation)**. Three attempts. Each time the `pretest` build (`tsc` compile, bundle, voice pack) succeeded with 0 TypeScript errors. Each time VS Code 1.122.1 then refused to launch with `Error: Code is currently being updated. Please wait for the update to complete before launching.` (`checkInnoSetupMutex: vscode-updating still held after 31355ms, giving up`). The mutex is held by an operator-host VS Code installer process (`CodeSetup-stable-5333c1dd...`, running since 18:54 local time), which this pass did not touch. This is the known host-only condition, not a test failure; npm test must be re-run on a host without the held mutex. Supplementary run, not a substitute: the Phase 2 named extension-host suites, which use no `vscode` API, run directly under mocha with the repository's 15000 ms timeout (`npx mocha --ui tdd --timeout 15000 out/test/scripts/packageAllTargets.test.js out/test/scripts/packageAllTargetsRuntime.test.js out/test/scripts/validateVsixSize.test.js`): 19 passing, 0 failing, including T1.22 (updated) and T1.24. An earlier invocation without `--timeout` used mocha's 2000 ms default, and the cold first write of the oversized-archive fixture in `validateVsixSize` timed out. That timeout is not the repository's configuration (`.vscode-test.mjs` and `src/test/suite/index.ts` set 15000 ms). The other Phase 2 suites, `validateVsixRuntime`, `validateVsixReleaseCandidate`, `releaseArtifacts`, `releaseRuntimeGates` and `releaseWorkflow`, are `.test.cjs` files and pass inside `test:node` run 2 |
| `npm --prefix FailSafe/extension run test:runner-coverage` | PASS, 805 test files, all claimed (142 node --test, 597 vscode-test, 5 vscode-test architecture-index, 61 playwright) |
| `npm --prefix FailSafe/extension run lint` | exit 0, 0 errors, 148 warnings. Baseline at 9c70ad92 (scratch worktree): 0 errors, 148 warnings |
| `node FailSafe/extension/scripts/validate-vsix.cjs --source-only` | exit 0, `[PASS] Source release metadata validated: v6.0.13 (2026-11-13)` |
| `razor-measure.cjs` on the three scripts | section 4 |
| LD8 commands | section 5 |
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `publication_boundary_lint` (new evidence staged) | 0 findings under `evidence/issue-502/` or in any touched file; repository-wide pre-existing findings elsewhere |

**test:node run 1 failure, verbatim:**

```
test at src\test\scripts\g4RepoIntegrity.test.cjs:17:26
x an object substituted under the same id is BLOCKED (audit #962 V9) (12589.2986ms)
  Error: ENOENT: no such file or directory, copyfile '<tmp>\g4-falsify-UhhEzP\case-1\.git\objects\b9\905afde331adfaa7a4d499e0fda5cf0240e350' -> '<tmp>\g4-falsify-UhhEzP\case-1\.git\objects\1a\d8e7ad7b5aff7cd7a6ae2a0e9fb9116abf0164'
      at Object.copyFileSync (node:fs:3177:11)
      at TestContext.<anonymous> (<repo>\FailSafe\extension\src\test\scripts\g4RepoIntegrity.test.cjs:73:6)
```

It is intermittent and does not come from this change:
- It is a G4 fixture test. It expected a loose git object in a temporary clone, and the object was absent.
- No G4 test, fixture or script differs between 9c70ad92 and the head.
- The file passed 2/2 standalone at the head and 2/2 at 9c70ad92 in the scratch worktree.
- The full `test:node` re-run at the head had 0 failures.

## 7. Documentation (Step 8.5) and Feature Inventory

- `docs/FEATURE_INDEX.md` FX950 (MODIFIED, as the plan's Feature Inventory Touches list):
  - Adds `scripts/vsix-target-binding.cjs` and the two new test files.
  - Behaviour note: requested-target binding, single `<Identity>` and single `TargetPlatform`, the SQLite declaration rule, and no stale, refused or partial output.
- FX911: n/a-justified, as planned.
- `docs/ARCHITECTURE_PLAN.md`, Build and Verification Path item 6: one sentence on the requested-target binding. This is the Step 8.5 `doc_tier: standard` architecture-doc requirement for the new module.
- `docs/SYSTEM_STATE.md` is left to substantiation (Step 6), as in prior cycles.

## 8. Scope and exclusions

- No change under `.github/workflows/`.
- No change to signing, credentials, publication configuration, dependencies, `package.json` scripts, versions, tags or CHANGELOG.
- `validate-runtime.cjs`, `native-targets.cjs` and `release-artifacts.cjs` are unchanged.
- Nothing was pushed, sealed or merged, and no PR was opened.

Next: independent `/qor-substantiate`.
