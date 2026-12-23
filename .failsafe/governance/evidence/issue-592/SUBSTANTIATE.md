# SUBSTANTIATION REPORT: plan-592-node22-toolchain (iteration 1)

**Timestamp**: 2026-12-22T02:50:00Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audit, code, tests or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T0110-5220fd`
**Target**: branch `fix/592-node22-toolchain` (isolated worktree; never pushed, no PR)
**Pre-seal head**: `bd0d28a8b1a324e9aeb64902c33c711355f01b11`
**Base**: `d06c666b10ce622ed25868aa3f9b84aa025233fc` (the plan baseline; still the local `origin/main` ref; main's ledger tail #1152)
**Plan**: `.failsafe/governance/plans/plan-592-node22-toolchain.md` iteration 1, sha256 `e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201` (recomputed; equals #1153, #1154, #1155)
**Authority chain**: #1153 PLAN; #1154 GATE TRIBUNAL PASS L2 (`AUDIT-PLAN-iter1.md`, equal to `.agent/staging/AUDIT_REPORT.md`); #1155 IMPLEMENT (`IMPLEMENTATION.md`)
**Risk Grade**: L2
**change_class**: hotfix (the plan exclusions forbid any version bump, tag, CHANGELOG stamp, release, signing or publication)
**Oversight**: `human_oversight: override`, under owner authorization 8 (`OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`, recomputed). Scope: the independent audit and substantiation/seal gates of #748, #750, #592 and the bounded minimatch update. It overrides no technical finding, independent review, VETO decision, required test or evidence requirement. This is an AI review. No human reviewed this gate.
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11; Windows 11 Pro 10.0.26300 x64; Git Bash
**Qualification toolchain (this pass)**: Node v22.24.0 and npm 10.9.9, from the verified zip, through a per-process PATH prefix only (system Node 24.19.0 and the user PATH unchanged). Negative case: Node v20.18.1, same provenance.

## VERDICT: PASS (SESSION SEAL, Entry #1156), with open admission conditions

Reality = Promise for the first deliverable (D1-D3, and D4 except `npm test`). `npm test` could not run on this host (one attempt, below), and it is not claimed. The second deliverable (platform acceptance by reuse, LD9) is designed as a follow-up and is not claimed. #592 stays open.

## Toolchain re-verification

| Check | Result |
|---|---|
| `node-v22.24.0-win-x64.zip` sha256 | `4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366` = its `SHASUMS256.txt` line |
| `node-v20.18.1-win-x64.zip` sha256 | `56e5aacdeee7168871721b75819ccacf2367de8761b78eaceacdecd41e04ca03` = its `SHASUMS256.txt` line |
| `SHASUMS256.txt` sha256 (22 / 20) | `cca1065f...ebae` / `74f47c6b...080f` = implement record |
| extracted `node.exe` vs zip member | identical for both (`f691be79...` for 22.24.0, `06c1dec1...` for 20.18.1); the extracted binaries are the signed release bytes |
| `SHASUMS256.txt.sig` | Good signature for both: EDDSA `5BE8A3F6C8A5C01D106C0AD820B1A390B168D356` (22.24.0), RSA `CC68F5A3106FF448322E48ED27F5E38D5B0A215F` (20.18.1); both fingerprints in `keys.list` (lines 28, 26) of nodejs/release-keys `aa9c60e0` (30 keys). Trust is `[unknown]` in gpg terms: it rests on the release-keys repository over HTTPS, not a web of trust (as the implementer disclosed). The keyring was the implementer's; the Judge re-verified the fingerprints against the clone. |
| wrapper | `node --version` = `v22.24.0`, `npm --version` = `10.9.9`, both resolved from the extracted directory |

## Reality vs Promise

| Promise | Reality (verified by the Judge) |
|---|---|
| LD1 both `.nvmrc` = `22` and LF, one blob | `od -c`: `2 2 \n` (3 bytes) in both; both blob `2bd5a0a98a36cc08ada88b804d3be047e6aa5b8a` |
| LD2 guard before any `require` in `package-target.cjs`; nothing else changes | `git diff d06c666b HEAD -- scripts/package-target.cjs` is exactly the 7-line plan hunk after `"use strict";`. `""` gives `Number("")` = 0 and `"22abc"` gives NaN: both refused |
| LD3 / LD4 parity test, guard test, preload helper | Present as specified. Each runs the real `package-target.cjs` as a child and asserts exit code, `[FAIL]` text, `usage:` absence or presence and `[preload] loaded` absence or presence |
| LD5 prose | Contributing Guide line 9, Troubleshooting lines 17 and 23 (line 24 removed), extension README line 456, `run-node-tests.cjs` comment (no code), ARCHITECTURE_PLAN toolchain line: all match the plan text |
| LD6 nothing else | `git diff --name-only d06c666b HEAD -- .github package.json FailSafe/extension/package.json FailSafe/extension/package-lock.json package-lock.json` is empty. So no `engines.vscode`, `release.yml`, workflow, manifest or lockfile change |
| LD10 Razor | Below |
| Intent lock | `intent_lock verify --session 2026-12-22T0110-5220fd` -> `VERIFIED` |
| FX950 row | Test path and behaviour note added, as planned |

**UNPLANNED**: none in source or docs. `docs/PROCESS_SHADOW_GENOME.md` gains the FX922 surface-tag WARN event, which `feature_index_verify --surface-lint` appended during this seal (the same pre-existing WARN recorded at #1160 on the #502 branch). It is committed with this seal.

## Section 4 Razor (re-measured at the head)

| Unit | Measured | Limit |
|---|---|---|
| `scripts/package-target.cjs` file | 105 lines (from 98) | 250 |
| `main` | lines 82-103, 22 lines, unchanged | 40 |
| guard | top level, nesting 1 | 3 |
| `nodeToolchainParity.test.cjs` | 83 lines; describe body 30 | 250 / 40 |
| `packageTargetNodeGuard.test.cjs` | 77 lines; describe body 39 | 250 / 40 |
| `nodeVersionPreload.cjs` | 34 lines | 250 |

No nested ternary. Line 46's `?.` chain is pre-existing optional chaining. No `console.log` (the guard uses `console.error`, the preload `process.stderr.write`), and no TODO or stub.

## Tests (all under Node 22.24.0 / npm 10.9.9 unless stated)

Raw logs stay in local scratch. Their sha256 prefixes are listed here.

| Run | Tree | Result | Log |
|---|---|---|---|
| focused N1-N3, G1-G4, red | `git archive 737f878a` into an empty scratch directory (no worktree added); `.nvmrc` x2 and `package-target.cjs` blobs equal d06c666b (`d4b7699d`, `1aaf557f`) | tests 7, pass 2 (G3, G4), fail 5 (N1 `'20.18.1'` vs `^\d+$`; N2 `cross-platform-compile.yml declares Node 22; .nvmrc declares 20.18.1`; N3, G1, G2 reached `usage:` and loaded the local modules). Each failure is an assertion on behaviour; 0 `Cannot find module` | `44be7ca37a5597b5` |
| focused, green | head bd0d28a8 | tests 7, pass 7 | `23da221e5c75b1fc` |
| clean `npm ci` | head | exit 0; 0 EBADENGINE; `better-sqlite3/prebuilds/win32-x64.node` present; tree clean afterwards | `854f19dfda4376fe` |
| real Node 20.18.1 negative | head, repository root, after the clean `npm ci` (prebuild present: the harder case) | `[FAIL] unsupported-packaging-node: 20.18.1; use Node 22 (see .nvmrc) and run npm ci.`, exit 1; the new output directory stayed empty; no `FailSafe/extension/runtime` created | - |
| Node 22 host package | head | `package-target.cjs --host` exit 0 (195 files, 7.49 MB, sha256 `ea551730...62ff`, a fresh build, so not byte-equal to the implementer's); `validate-vsix.cjs` exit 0 (`Native SQLite binary matches target win32-x64`, `VSIX validated`); `no-such-target` exits 1 with `usage:` | `d199a27b6df31887` |
| T10c standalone | head, after compile | tests 9, pass 9, T10c precondition and T10c ok | `264c5265d647cf10` |
| `npm run test:all` (one attempt) | head | lint 0 errors / 148 warnings; runner coverage PASS (805 files); citation parity pass; `pretest` build (tsc, bundle, voice pack) completed; `npm test` refused twice: `checkInnoSetupMutex: vscode-updating still held after 31362ms, giving up` / `Code is currently being updated`; chain exit 1. **Not passed** | `4088ff34fd559e25` |
| `npm run test:node` | head (bundle freshly built by the attempt above) | tests 1477, pass 1462, fail 3, skipped 12 | `2f698bd02b43c66d` |
| `npm run test:node` | baseline: the scratch clone at d06c666b (clean `npm ci`, compile, bundle and voice pack re-run by the Judge under the same Node, exit 0) | tests 1470, pass 1454, fail 4, skipped 12 | `3bb1c2363a57e699` / prep `b345afcc2bc0ab30` |
| `npm run test:ui` (Playwright) | head | 264 passed, 4 skipped, 0 failed, exit 0 | `f816e67db05b19e0` |
| `npm run test:ui` (Playwright) | baseline | 264 passed, 4 skipped, 0 failed, exit 0 | `6538b4409d35f67c` |

The head has exactly 7 more tests than the baseline (N1-N3, G1-G4).

**Presence-only gate**: no added test is presence-only. Every N3 and G test executes the real `package-target.cjs`. N1 and N2 read the real declarations. The red run shows that the 5 red-marked tests fail against the unmodified script and `.nvmrc`.

### LD8 T10c host facts (re-taken by the Judge)

`Get-Command choco -All`: 0 commands. `Test-Path C:\ProgramData\chocolatey`: `False`. `ChocolateyInstall` is unset at Process, User and Machine scope, and in the bash test shell. `winget --version`: `v1.30.320`. No masking was needed. The test computes `chocoPath` from the same variable (lines 317-319). The path is absent, so it takes the `assert.rejects` branch, and the following `assert.deepEqual(marks(), [])` passed. The test and `src/shared/exec` are unchanged from d06c666b.

### Failure classification (the implementer's attributions judged)

| Failure | Implementer's claim | Judge's evidence | Ruling |
|---|---|---|---|
| `containmentMatrix.read` / `.write` | crashes 0xC0000409 at head and baseline; "the known Node 22 host failure" | Crashes in both full runs (`exitCode: 3221226505`). Standalone under Node 22.24.0, the read file crashes immediately with status `0xc0000409` and no output, at the head **and** at the baseline. The same file at the head under system Node 24.19.0 passes (exit 0). The fixtures load without a crash (the fault is at test runtime). Both test files are unchanged from d06c666b, and no #592 change is on their load path. | **Confirmed, pre-existing, not caused by #592.** Correction: "known" is not supported. No record of this crash exists in the repository before #592's implement record. It is a host-specific crash under Node 22.24.0 on Windows, and since #592 makes Node 22 the declared local toolchain, Windows contributors will hit it. Disclosure N1; it should be tracked separately. |
| `bundleDeps` (3 subtests) | fails before `build:package` | The assertion is `no bundle at ...dist/extension/main.js: run npm run bundle first` (`bundleDeps.test.cjs` line 27), which the implementer's clean-tree run 1 shows. In the Judge's run, after `pretest` built the bundle, `bundled dependencies (C2 T5)` is ok. | **Confirmed**: a precondition failure, not a defect; `test:all` builds the bundle before `test:node`. |
| `g4TokenTime` "a token stays valid after its TSA signer expires" | load timing; signer valid 8 s | Source: `createLocalTsa(..., { signerValidMs: 8000 })`, then `initRepo` and `checkpoint` must finish before the signer expires, then `sleep(9000)`. It did **not** fail in the Judge's head run. Standalone at the head: 14/14. File unchanged. | **Confirmed as load-dependent timing.** |
| (new) `g4KeyTransition` "refused: a rotation signed after the old key's certificate expired (audit #959 V2)", head run only | not reported | Same design: `createTestSigner(..., { notAfterMs: Date.now() + 8000 })`. Under load, the first checkpoint's token time (02:25:21) fell 4 s after the key's notAfter (02:25:17), so verify refused with `KEY_WINDOW` before reaching the intended `KEY_TRANSITION_INVALID`. Subtest duration 56 s. Standalone at the head: 19/19. File unchanged. | **Load-dependent timing**, same class as g4TokenTime. Not caused by #592. |
| (new) `safeGitTimeout` T9 (d) precondition and live check, baseline run only | not reported | Failed in the baseline full run (5.5 s and 9.2 s). Standalone at the head: 7/7. File unchanged. | **Load-dependent timing** at the baseline. Not caused by #592. |
| Playwright random 45 s timeouts | varying set on each run | Did not recur: 264/264 non-skipped at the head and at the baseline in the Judge's runs. | **Consistent** with intermittent host-load timeouts. No UI source changed. No failure is present to attribute. |

Conclusion: every test:node failure at the head is either identical at the baseline under the same Node (containmentMatrix) or a load-dependent expiry race in an unchanged file that passes standalone (g4KeyTransition). The baseline has its own timing failure (safeGitTimeout T9 (d)). This satisfies D4's "or each failure is shown identical at d06c666b under the same Node" for containmentMatrix. For the timing class, the Judge rules that a race which passes standalone at the head, in an unchanged file whose load path #592 does not touch, is not a #592 regression. Different timing tests failed in each of the four full runs (implementer's 2 and Judge's 2 at the head).

### npm test (unmet local check)

One attempt, as instructed. VS Code 1.122.1 refused to start twice on the Inno Setup mutex `vscode-updating`. The mutex is held by `CodeSetup-stable-5333c1dd678257d8b3d71cbd683e0923ad2d3d0d` (PID 42456, started 18:54 local time), which is not part of this work, and the Judge did not touch it. Reachability: #592 changes one packaging script (`package-target.cjs`, top-level guard), comments and prose. The extension host suite (597 vscode-test files) does not load `package-target.cjs`. This bounds the risk, but it is not a substitute. `npm test` is recorded as unmet and not passed, and admission condition A1 requires it.

## Ruling on sealing with open conditions

Sealing is legitimate here:
1. The skill requires the test audit, the presence-only gate, the Razor and the gate ladder, all completed here. It does not require a full extension-host run before the seal. Plan D4 names `test:all`, so its `npm test` element is held open as A1 and is not claimed. This follows #1150 and the #502 unit A seal #1160.
2. LD9 is a designed follow-up phase, not an unmet promise of this deliverable. The plan says "Until 1 and 2 hold, #592 stays open with those two items named as pending; the seal does not claim them", and DoD D4.d defers it to "#502 platform acceptance ... then a #592 records-only closure entry". The seal therefore seals deliverable 1 only, and #592 stays open.
3. The owner override (authorization 8) covers this gate's oversight field only. It does not waive A1 or LD9.

## Ledger and records

- #1148-#1155 recomputed with frozen `chain_hash`: every Previous Hash links, and every Chain Hash recomputes. The tail before this seal is `723817835ff73377d3efbb6e6ca5cc8872eb3499056d8931d33fa7ebfd1bd73a`.
- Content hashes recomputed (LF-normalized): plan `e32c46ed...`; #1154 `b61ad823...` = `AUDIT-PLAN-iter1.md` = `.agent/staging/AUDIT_REPORT.md` (byte-identical, `## Verdict: PASS`); #1155 `e311f57a...` = `IMPLEMENTATION.md`.
- `verdict_reconcile` (staged report against `audit.json`): 0 findings. Prior-artifact check for substantiate: found, valid.
- Branch-local numbering: the #502 branches also use #1153 onwards. Whichever lands second re-chains after main's tail (plan Q2; #699 precedent).

## Validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `intent_lock verify`; `skill_admission qor-substantiate`; `gate_skill_matrix` | VERIFIED; ADMITTED; 32 skills, 0 broken |
| `qor-logic scripts substantiate_gates` | crashes reading `qor/skills/governance/qor-substantiate/SKILL.md` (Qor-logic source layout absent in this consumer; known since #984). The ladder rows were run individually |
| `secret_scanner --files <every file added or modified since d06c666b>` | rc 0 (consumer allowlist 1 token) |
| `procedural_fidelity --session 2026-12-22T0110-5220fd` | rc 0 |
| `dod_check --plan <plan>` | rc 0 |
| `merge_velocity_check --window-days 7` | rc 0 |
| `skill_size_budget_lint` | rc 0 (WARN: installed substantiate skill 37.0 KB, below the 40 KB abort) |
| `data_api_acl_lint` | `SKIP: no SQL migrations found` (the gate's own disclosed path; module present) |
| `install_drift_check --host claude --scope auto` | local claude install matches repo source |
| `session_id_lint` | rc 0 |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS |
| `check_documentation_currency(implement, plan)` | no warnings |
| `feature_index_verify --snapshot 2026-12-09T2210-f2fdcc` | total 823, verified 783, unverified 0, n/a 40; rc 0 |
| `feature_index_verify --surface-lint` | WARN only: FX922 missing surface tag (pre-existing); event appended to `docs/PROCESS_SHADOW_GENOME.md` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (the #382 break is the disclosed pre-anchor residual) |
| BACKLOG | no open Security or Development Blockers |
| Step 2.5 version | highest tag `v6.0.13`; `FailSafe/extension/package.json` 6.0.13; no root `pyproject.toml` or `package.json`, so `version_applicability.validate` is SKIP (as at #984 and #1160) |
| Step 7.4 `ssdf_tagger --change-class hotfix --base-ref d06c666b` | `**SSDF Practices**: PS.2.1, RV.2.1` |
| Step 7.5 / 7.6 / 9.5.5 | SKIP: no root version manifest, and the plan exclusions forbid any bump, CHANGELOG stamp or tag |
| Step 4.7.5 `governance-index --enforce`, Step 7.7 `seal_entry_check`, Step 7.8 `gate_chain_completeness`, Step 4.6.14 `publication_boundary_lint` | run after the append and staging, because they read the appended entry or the staged set; results are in the seal commit message |
| Step 7.7.5 `seal_artifacts`; Step 8.5 `dist_compile`; Step 7.9 spec fold | not applicable: no numeric phase (hotfix exempt from `--check`), no `qor/skills` in this consumer, no spec deltas |

## Audit note F10 (D4.d owner-instruction source)

The implementer recorded that D4.d cites the coordinator session's relay of the owner's #592 directive, whose verbatim text is not in the repository. The Judge adds the owner's latest authorization, owner authorization 9. It is held in local scratch, not committed, with sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437` (recomputed). Its item 3 reads "Continue #592, #502 and #748 under existing authorization." That continues the existing #592 scope, including the D4.d coordination with #502, and adds no new #592 requirement. Authorization 8 (committed, sha256 above) separately decides `22` for both `.nvmrc` files and requires the exact Node and npm versions to be recorded, and both appear above.

## Open admission conditions (not claimed by this seal)

- **A1 Extension-host suite**: `npm test` was not run (host updater mutex). A hosted "Full Test Suite (test:all)" run on the exact head, or a local `npm test` on a host without the held mutex, must pass before merge.
- **A2 LD9 platform acceptance**: eight-target packaging under Node 22 (LD9 condition 1) and installed-host SQLite persistence (condition 2) by #502 evidence are pending. #592 stays open until both hold and a records-only closure entry cites them.
- **A3 Re-chain at merge**: branch-local ledger numbers #1153-#1156 collide with the #502 branches. Whichever lands second re-chains after main's tail. The FX950 row and SYSTEM_STATE conflict mechanically with #502 unit A (F13): keep both.

## Non-blocking disclosures

- **N1**: `containmentMatrix.read` and `.write` crash with 0xC0000409 under Node 22.24.0 on this Windows host at the head and at d06c666b, and pass under Node 24.19.0. This is pre-existing and not caused by #592. "Known" in the implement record is not supported by any earlier repository record. This should be tracked as its own defect, because Node 22 is now the declared local toolchain.
- **N2**: load-dependent expiry races (`g4TokenTime`, `g4KeyTransition` "#959 V2") and `safeGitTimeout` T9 (d) timing. Each passes standalone, and each test file is unchanged.
- **N3**: `substantiate_gates` crashes in this consumer layout. The ladder rows were run individually.
- **N4**: F11 `voice-pack-candidate.yml` runs once per PR push while `package-target.cjs` is in the PR diff. F14 `bug_report.yml` line 63 is left intentionally. No workflow change.
- **N5**: the substantiate gate's `ai_provenance.human_oversight` is `override`, per owner authorization 8. It records no human review, and it overrides no technical finding, test, evidence requirement, release control or merge authorization.
- **N6**: the host VSIX digest differs from the implementer's because both are fresh builds. Both validate.

## Disposition

Sealed at Entry #1156 (branch-local). Not pushed, merged, released or tagged. No version bump. #592 stays open.
