# Plan: bind the requested platform target through the production packaging driver and VSIX validator (#502, unit A)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L3 (release supply-chain integrity: this gate decides which native SQLite binary and embedded runtime are checksummed and published under which platform name)
**Baseline**: protected `main@9c70ad9281997b853aa7f2d074ee887a7f0f8b53`
**Branch**: `fix/502-package-target-binding` (isolated worktree `failsafe-502-pkg`; not pushed)
**originating_remediation**: FailSafe #502 (the production packaging driver passes the requested target to `validateOne`, `createDefaults` discards it, and the validator derives the target from the archive itself, so a self-consistent archive built for another target is admitted and checksummed under the requested target's name)
**Unit**: A (packaging target binding). The persistence defect tracked under #502 is a separate unit with its own cycle (worktree `failsafe-502-sg`); nothing here touches it.

**boundaries**:
- limitations: the regression tests run the real driver and the real validator as byte-identical copies of the extension's `scripts/` tree in a temporary extension root, because the committed `runtime-lock.json` pins real runtimes that this host cannot build for every target; fixture archives carry the real source `package.json`, `README.md`, `CHANGELOG.md` and icons and the real better-sqlite3 13.0.3 prebuilds from `node_modules` (so `npm ci` is a precondition and a missing prebuild fails the suite, never skips it), but the embedded runtime in them is a consistent fixture written by the real `createManifest` and `createSbom`, not a built CPython; native binaries are read, never loaded; the vsixmanifest check is a textual rule over the archive's `extension.vsixmanifest` (exactly one `<Identity>` element; no `TargetPlatform` outside it), not a full XML parser; earlier targets' valid VSIX files from a run that later fails stay in the output directory without any manifest (Q3); live packaging is limited to the two Windows targets this host can build (LD8); eight-target packaging and installed-host SQLite persistence are not run by this unit
- non_goals: closing #502 (its platform-acceptance matrix stays open); the #502 persistence unit; Node toolchain policy and `.nvmrc` (#592); `release-artifacts.cjs` (it already compares each file's `<Identity>` `TargetPlatform` with its slot); `validate-runtime.cjs` and `native-targets.cjs` (unchanged; LD5); full source-to-package manifest parity beyond the SQLite declaration; refactoring `validate-vsix.cjs` below 250 lines (LD4 shrinks it and its `main`; neither reaches compliance, and neither is worsened); applying the November 2026 unified patch unchanged; any version bump, tag, CHANGELOG stamp, release or publication
- exclusions: any change under `.github/workflows/`, signing, credentials, publication configuration, new dependencies, `package.json` scripts

## Iteration history

Iteration 1 (sha256 `c7869c3a0c5e2f1654631d4f976fda9b3212e2425cd49ea0835ef171908d591e`, preserved at `.failsafe/governance/evidence/issue-502/plan-iter1.md`) received an independent VETO L3, ledger Entry #1154 (this branch), report `.failsafe/governance/evidence/issue-502/AUDIT-PLAN-iter1.md`. The auditor reproduced the defect and found LD1, LD2, LD5 and LD6 sound. This iteration answers each ground and adds nothing else:

- **V1** (razor-overage): the +3 call-site precedent is withdrawn. LD4 now moves the native-binary step out of `validate-vsix.cjs` into `checkPackagedTarget` in `vsix-target-binding.cjs`, together with the binding, and replaces the `native-targets.cjs` import with the binding import. `validate-vsix.cjs` shrinks from 304 to 297 physical lines and its `main` from 109 to 103 effective lines; no unit grows, so no unit is worsened. LD7 pins the before and after measurements for the file and every function touched. Iteration 1's Q1 is closed.
- **V2** (specification-drift): LD3 now states the `<Identity>` cardinality: exactly one `<Identity` element, otherwise refused with a message naming `<Identity>`. The target is that element's `TargetPlatform`, read as vsce publish (`out/publish.js`, line 75) and `release-artifacts.cjs` line 53 read it (the first `<Identity>`, which is then the only one). Any `TargetPlatform` outside it is refused. New V8 covers a second `<Identity>` with and without a `TargetPlatform`, each with and without `--expected-target`.
- **V3** (coverage-gap): LD8 requires, before seal, a live run on this Windows host of `package-target.cjs` for win32-x64 and win32-arm64 (with `--with-runtime` if the runtime builds here, otherwise without it and with the reason recorded), each passing `--expected-target` for its own target and failing for the other, and the real driver refusing the swapped pair. It is in Phase 3, D4 and the CI Commands. Iteration 1's Q2 is closed.
- **Minor (cleanup)**: LD2 now states that a failing delete during cleanup never replaces the original error: the error is preserved and rethrown, and the cleanup failure is reported on stderr. New B9 covers it.
- **Records R1**: `repro-red-output.txt` held 34 lines with absolute temporary-directory paths under the operator's user profile and 5 absolute worktree paths; they are replaced by `<tmp>\` and `<repo>\` in a forward commit (no history rewrite), and `publication_boundary_lint` reports no finding under `evidence/issue-502/`. Its sha256 below is updated.

Iteration 2 (sha256 `c9968365c6784f68d284dac35be791a7cb1cec3c5e60f7c4981b8e73bd3ff92d`, preserved at `.failsafe/governance/evidence/issue-502/plan-iter2.md`) received an independent VETO L3, ledger Entry #1156 (this branch), report `.failsafe/governance/evidence/issue-502/AUDIT-PLAN-iter2.md`. The auditor closed every iteration 1 ground and found the design sound. This iteration answers its two plan-text grounds and adds nothing else:

- **V1** (infrastructure-mismatch): the committed harness copies a fixed list of ten modules, so at the head every validator child would fail with `Cannot find module './vsix-target-binding.cjs'`. LD9 now declares the harness edit (Phase 1 Affected Files): `vsix-target-binding.cjs` is copied, with the same HEAD-blob assertion, exactly when it exists at HEAD, so the edited harness stays red at 9c70ad92 and on the Phase 1 commit (the module is absent there and the base validator does not require it) and loads the module at the head. A module present in the working tree but absent at HEAD fails the harness loudly. D4, Phase 2 and the CI Commands now name the edited harness. LD7's "6 of 6" is corrected: the scratch prototype passed a scratch variant of the harness that also copied the module without the blob assertion.
- **V2** (specification-drift): the LD8 no-runtime fallback is removed. Both Windows runtimes build on this host: `runtime-build-probe-output.txt` records `buildRuntime` producing win32-x64 manifest `dda0dcc4...` and win32-arm64 manifest `98ecea0e...`, each equal to its `runtime-lock.json` pin, with the target interpreter never executed. LD8 now requires `--with-runtime`; a runtime build failure at implement returns the cycle to `/qor-plan`. D4 and the CI Commands no longer allow the no-runtime branch.
- **Notes** (observations, in scope): LD6 now lists `tools/reliability/prepush-validate.ps1` (lines 96 and 142) and `npm run validate:vsix` among the unchanged no-flag callers. The `native-targets.cjs` header comment ("Used by package-target.cjs and validate-vsix.cjs") becomes stale because `validate-vsix.cjs` now reaches it through `vsix-target-binding.cjs`; the file stays unchanged (LD5), and the stale comment is recorded in the implement record for whichever later change next touches that file.

## Open Questions

- **Q3 Earlier valid targets after a failure** (disclosed, non-blocking): when target N is refused, the VSIX files of targets 1..N-1 (each individually validated) remain without `SHA256SUMS.txt` or `targets.json`. `release-artifacts.cjs verify-set` refuses a directory without `SHA256SUMS.txt`, and the release job stops at the failed step. Removing them too is a one-line change if the auditor prefers it.
- **Q4 Ledger numbering** (disclosed, non-blocking): entries on this branch are branch-local from #1153 (main's tail is #1152). If another lane lands first, this branch merges main and re-chains its own entries after main's tail (the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`).
- **Q5 Coordination with #592** (disclosed, non-blocking): no file overlap (#592 changes only the two `.nvmrc` files). CI runs Node 22; this host ran Node 24.19.0. The change uses nothing newer than Node 16.9 (`Object.hasOwn`, `fs.cpSync`).

## Reproduction (this cycle, independent)

Harness `.failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` copies the ten production modules the driver and validator load (each copy's `git hash-object` equals its blob at HEAD 9c70ad92), the real source `package.json`, `README.md`, `CHANGELOG.md` and icons, and builds eight fixture VSIXs carrying the real better-sqlite3 13.0.3 prebuilds and a consistent fixture runtime pinned in the copied lock. Only `packageOne` is injected; validation is the real `createDefaults().validateOne`, a child `node validate-vsix.cjs <file> --require-runtime`. Command, from the repository root after `npm --prefix FailSafe/extension ci`:

`node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs`

Result on Node 24.19.0, Windows 11 (`repro-red-output.txt`, local paths redacted to `<tmp>` and `<repo>`, sha256 `b32890892f4613054d3856d34331ae70ff0ceca4e1dcf2e19f0106bdb1de502d`): tests 6, pass 1 (the eight-target control), fail 5:

- **R1** win32-arm64 archive delivered for win32-x64 (and the reverse): the validator prints `[PASS] Native SQLite binary matches target win32-arm64` for the win32-x64 slot; the driver writes `targets.json` row `target=win32-x64 file=mythologiq-failsafe-6.0.13-win32-x64.vsix sha256=06ae8c8a...` whose bytes are the win32-arm64 archive, and `SHA256SUMS.txt` line `06ae8c8a...  mythologiq-failsafe-6.0.13-win32-x64.vsix`. The row's `prebuild`, `format` and `arch` come from `NATIVE_TARGETS["win32-x64"]`, so the manifest states x64 for arm64 bytes.
- **R2** alpine-x64 archive delivered for linux-x64: same outcome (row sha256 `582da67e...` equals the alpine-x64 archive). Both binaries are ELF x64, so no header check could separate them; only the target name can.
- **R3** a linux-x64 package whose packaged `package.json` drops the source's `better-sqlite3` and carries no native binary validates (exit 0): `checkNativeBinary` takes `dependsOnSqlite` from the packaged file only.
- **R4** a vsixmanifest with `<Property TargetPlatform="linux-x64"/>` before `<Identity ... TargetPlatform="win32-x64"/>`, carrying linux-x64 bytes and runtime, validates as linux-x64 (exit 0): both validators take the first `TargetPlatform` anywhere in the XML, while VS Code and `release-artifacts.cjs` read `<Identity>`.
- **R5** a stale `mythologiq-failsafe-6.0.13-win32-x64.vsix` from an earlier run, with a packager that reports success and writes nothing, is validated and checksummed as fresh output.

Downstream: `release-artifacts.cjs verify-set` does catch R1 (`verifyset-probe-output.txt`: `mythologiq-failsafe-6.0.10-win32-x64.vsix declares target win32-arm64, expected win32-x64`), so in `release.yml` the exchange stops at a later step; the packaging step itself, which `release.yml` describes as validating each binary against its target, does not.

## Source preimage verification (comments 7183024301, 7183675282, 7421085927, 7421602603)

The December comments were written against `17453f72`, the November ones against `cabef616`. Blob ids at the baseline 9c70ad92 (`git rev-parse 9c70ad92:FailSafe/extension/scripts/<path>`):

| Path under `FailSafe/extension/scripts/` | Cited blob | Cited at | 9c70ad92 | Match |
|---|---|---|---|---|
| `package-all-targets.cjs` | `746aeb7642c4d021ef9c10a9a10c31a7aa32a2a2` | 17453f72 | `746aeb76` | yes |
| `validate-vsix.cjs` | `8fcda74762f5900966949db1f9522727a69f6e2d` | 17453f72 | `8fcda747` | yes |
| `native-targets.cjs` | `cc833affa350a7dacc96477e145ed9dcc13477dc` | both | `cc833aff` | yes |
| `voice-publisher-release-gate.cjs` | `db00b0abf236194b152c06959c1b8741c47e79b1` | 17453f72 | `db00b0ab` | yes |
| `embedded-runtime/validate-runtime.cjs` | `ced6fddb96ff30f553efa46883adc548346c6a87` | 17453f72 | `ced6fddb` | yes |
| `embedded-runtime/zip-read.cjs` | `48bf354ea536724b86e8fd620099bb748b29e581` | 17453f72 | `48bf354e` | yes |
| `embedded-runtime/runtime-manifest.cjs` | `efc155e97fa02cf5073f66b348dacd42f650023d` | 17453f72 | `efc155e9` | yes |
| `embedded-runtime/guardrail-paths.cjs` | `5618f3b6e5a7b5fc79ecc170593d9ff5c67237da` | 17453f72 | `5618f3b6` | yes |
| `embedded-runtime/sbom.cjs` | `3e40447dda24cc64def01f654a7706ea73ed0035` | 17453f72 | `3e40447d` | yes |
| `embedded-runtime/runtime-lock.json` | `0f7c8531dd36d435e7b9b74e259092acdcbb30de` | 17453f72 | `0f7c8531` | yes |
| `package-all-targets.cjs` (November patch preimage) | `81f64bd258e6d24c28441067e5604a75ab8b6317` | cabef616 | `746aeb76` | **no** |
| `validate-vsix.cjs` (November patch preimage) | `4dcf6885a7700c75aee373594ded11eac1693bb6` | cabef616 | `8fcda747` | **no** |

The November unified patch (7183675282) does not apply: its driver hunk edits `defaultValidateOne`, which no longer exists (the driver now uses `createDefaults` and `--require-runtime`), and it drops `--require-runtime`. It is not used. The December helper (7421085927) is input, not carried: this plan keeps its argument rules and the SQLite declaration rule, and adds the single-`TargetPlatform` rule (R4) and stale-output removal (R5).

## Locked Decisions

- **LD1 Driver passes the requested target.** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/package-all-targets.cjs | grep -n 'validateOne: (file)' -> 54:    validateOne: (file) => run("validate-vsix.cjs", [file, "--require-runtime"]),`

  `packageAllTargets` already calls `validateOne(file, target)` (line 87), and `createDefaults` drops the second argument. Line 54 becomes `validateOne: (file, target) => run("validate-vsix.cjs", [file, "--require-runtime", "--expected-target", target]),`. `packageOne`, `readRuntimeManifest`, `runNode`, the manifest row shape, `SHA256SUMS.txt` and `targets.json` formats are unchanged.
- **LD2 No stale or refused file survives as output.** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/package-all-targets.cjs | grep -n 'for (const stale' -> 80:  for (const stale of ["SHA256SUMS.txt", "targets.json"]) fs.rmSync(path.join(outDir, stale), { force: true });`

  Line 80 removes only the two manifests; lines 86-87 accept any file that exists under the target's name after `packageOne` returns true, and leave a refused file in place. Lines 86-87 move into NEW `produceTarget(target: string, file: string, packageOne, validateOne): void` in `package-all-targets.cjs`: `fs.rmSync(file, { force: true })` first; then package, the existence check and validation with the same two error messages (`packaging failed for <target>`, `validation failed for <target>`); on any error (a refusal or an exception from `packageOne` or `validateOne`) a `catch` removes `file` and rethrows the same error, so a refused, partial or throwing target leaves no file under its name. The removal in the `catch` is itself guarded: if it throws (for example EBUSY, or EISDIR when a directory occupies the name), the cleanup error is written to stderr as `[WARN] could not remove <file>: <message>` and the original error is rethrown unchanged; it is never replaced, wrapped or mutated. Line 80 is unchanged, so a failed run still writes no manifest.
- **LD3 Binding and native rule live in NEW `scripts/vsix-target-binding.cjs`.** No file I/O, no `process.exit`; it requires only `native-targets.cjs`:
  - `parseValidateArgs(args: string[], onError: (message: string) => void): { sourceOnly: boolean, explicitVsix: string | undefined, expectedTarget: string | null }`. Without `--expected-target` (and no argument starting `--expected-target=`) the result is exactly today's: `sourceOnly = args.includes("--source-only")`, `explicitVsix = args.find((arg) => !arg.startsWith("-"))`, `expectedTarget = null`. Otherwise it calls `onError` (message contains `--expected-target`) when: any argument starts with `--expected-target=`; the flag appears more than once; its value is missing or not an own key of `NATIVE_TARGETS` (`Object.hasOwn`, so `constructor` and `__proto__` refuse); `--source-only` is present; or the positional arguments other than the flag's value are not exactly one. Otherwise `explicitVsix` is that one positional. `validate-vsix.cjs` passes its `fail`.
  - `manifestTarget(xml: string): { target: string | null, error: string | null }`. **`<Identity>` cardinality**: the manifest must contain exactly one `<Identity` element (`/<Identity\b/g` matches once and `/<Identity\b[^>]*>/g` matches once); otherwise the error is `extension.vsixmanifest must have exactly one <Identity> element; found <n>`. The target is that element's `TargetPlatform`, read with `/\sTargetPlatform="([^"]+)"/` inside it, which is how vsce publish (`Metadata[0].Identity[0]`) and `release-artifacts.cjs` line 53 (the first `<Identity\b[^>]*>`) read it; with one `<Identity>`, the first is the only one. **No `TargetPlatform` outside it**: the count of `/TargetPlatform\s*=/g` over the whole manifest must equal 1 when the `<Identity>` carries one and 0 when it does not; otherwise the error is `extension.vsixmanifest has a TargetPlatform outside its <Identity> element, or more than one`. An `<Identity>` without `TargetPlatform` gives `{ target: null }` (universal; the native rule decides as today). Basis: the installed `@vscode/vsce` 3.9.2 writes `TargetPlatform` only as an attribute of `<Identity>` (`out/package.js`, line 1123), and its publisher reads the target from `Metadata[0].Identity[0]` (`out/publish.js`, line 75); R4 shows the first-match reading disagrees with that.
  - `checkPackagedTarget({ expectedTarget, manifestXml, sourcePkg, packagedPkg, list, readEntry }): { target: string | null, error: string | null }`. In order: the packaged `package.json` must declare `better-sqlite3` (in `dependencies` or `optionalDependencies`) whenever the source does (message contains `better-sqlite3`); `manifestTarget` must not error; when `expectedTarget` is not null, the manifest target must equal it (message `VSIX target mismatch: requested <expected>, archive declares <actual or universal>`); then `checkNativeBinary({ target, dependsOnSqlite, addons: findNativeAddons(list), readEntry })` exactly as `validate-vsix.cjs` calls it today, with `dependsOnSqlite` computed from the packaged `package.json` as today. Its message is returned unchanged. The SQLite, `<Identity>` and `TargetPlatform` rules apply with or without `--expected-target`.
- **LD4 `validate-vsix.cjs` shrinks; neither the file nor `main` grows (V1).** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'const sourceOnly' -> 153:  const sourceOnly = args.includes("--source-only");`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'const explicitVsix' -> 154:  const explicitVsix = args.find((arg) => !arg.startsWith("-"));`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'const targetMatch' -> 238:  const targetMatch = archive.read("extension.vsixmanifest").match(/TargetPlatform="([a-z0-9-]+)"/);`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'dependsOnSqlite:' -> 242:    dependsOnSqlite: Boolean(packagedPkg.dependencies?.["better-sqlite3"] || packagedPkg.optionalDependencies?.["better-sqlite3"]),`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'require("./native-targets.cjs")' -> 4:const { checkNativeBinary, findNativeAddons } = require("./native-targets.cjs");`

  `checkNativeBinary` and `findNativeAddons` are used only in lines 238-247 (the native step). The edits: (a) line 4 becomes `const { parseValidateArgs, checkPackagedTarget } = require("./vsix-target-binding.cjs");` (0 lines); (b) lines 153-154 become the one line `const { sourceOnly, explicitVsix, expectedTarget } = parseValidateArgs(args, fail);` (-1); (c) lines 238-247 (the `targetMatch` line, the eight-line `checkNativeBinary` call with its comment, and `if (nativeError) fail(nativeError);`, then the `[PASS] Native SQLite binary matches target` log line) become four lines: `const native = checkPackagedTarget({ expectedTarget, manifestXml: archive.read("extension.vsixmanifest"),` / `sourcePkg, packagedPkg, list, readEntry: (entry) => archive.readBuffer(entry) });` / `if (native.error) fail(native.error);` / ``console.log(`[PASS] Native SQLite binary matches target ${native.target ?? "(none required)"}`);`` (-6). The comment line 237 stays. Net: file -7 physical lines, `main` -7 span lines and -6 effective lines (LD7). Every other check keeps its place and message: source metadata, publisher pin, required entries, version and `main`, commands, display name, README and CHANGELOG, size ceiling, hygiene, and `validateRuntimeIfPresent(vsixPath, args)` (line 281), which still receives `args` with `--require-runtime`. The native step runs at the same point, before `validateRuntimeIfPresent`, with the same message and log line.
- **LD5 Runtime and native checks unchanged, now bound by LD3.** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/embedded-runtime/validate-runtime.cjs | grep -n 'TargetPlatform=' -> 88:  const m = xml && /TargetPlatform="([^"]+)"/.exec(xml.toString("utf8"));`

  Line 88 takes the first `TargetPlatform` in the manifest. After LD3 a validated archive has exactly one `<Identity>` and no `TargetPlatform` outside it, so line 88 reads the same value as `manifestTarget`, equal to the requested target: the runtime manifest is checked against the lock pin of the requested target, and `checkNativeBinary` (now called from `checkPackagedTarget`) against the requested target's prebuild name, format and architecture. `validate-runtime.cjs` and `native-targets.cjs` do not change.
- **LD6 Standalone callers keep working.** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/release-artifacts.cjs | grep -n 'deps.readManifest(file)' -> 114:    const m = deps.readManifest(file);`

  `release-artifacts.cjs` (`validateVsix`, line 62, `validate-vsix.cjs <file>`) reads each file's `<Identity>` (line 114) and refuses a `TargetPlatform` other than the slot's target (line 116); `repo-standards-enforcement.yml` line 71 and `voice-pack-candidate.yml` line 125 validate a `package-target.cjs linux-x64` package; `tools/reliability/prepush-validate.ps1` runs `--source-only` (line 96) and validates a locally packaged `prepush-host.vsix` (line 142); `npm run validate:vsix` runs the validator with no `--expected-target`; `release.yml` line 103 runs `--source-only`. None passes `--expected-target`; each package is built from the source `package.json`, so the SQLite declaration rule holds for them. No workflow changes.

- **LD7 Razor, measured before and after (V1).** Measured with `.failsafe/governance/evidence/issue-502/razor-measure.cjs` (physical lines per file; per top-level function: span, effective lines (non-blank, not comment-only) and control nesting). "Before" is 9c70ad92. "After" is a scratch prototype of exactly LD1-LD4 outside the repository (not committed; it passed a scratch variant of the reproduction harness that also copied `vsix-target-binding.cjs` without the HEAD-blob assertion, 6 of 6, plus the V8 and B9 cases; the committed harness as of iteration 2 could not load the module, see LD9); the implement record re-measures the real files and must match or improve each number.

  | Unit | Before (9c70ad92) | After (LD1-LD4) | Limit |
  |---|---|---|---|
  | `validate-vsix.cjs` file | 304 physical lines | 297 | 250 (pre-existing overage, reduced, not worsened) |
  | `validate-vsix.cjs` `main` | span 134, effective 109, nesting 1 | span 127, effective 103, nesting 1 | 40 (pre-existing overage, reduced, not worsened) |
  | `package-all-targets.cjs` file | 121 | 133 | 250 |
  | `package-all-targets.cjs` `createDefaults` | span 7, effective 7, nesting 0 | span 7, effective 7, nesting 0 | 40 |
  | `package-all-targets.cjs` `packageAllTargets` | span 28, effective 27, nesting 2 | span 27, effective 26, nesting 2 | 40 |
  | `package-all-targets.cjs` `produceTarget` (NEW) | - | span 11, effective 10, nesting 2 | 40 |
  | `vsix-target-binding.cjs` file (NEW) | - | 70 | 250 |
  | `parseValidateArgs` (NEW) | - | span 17, effective 17, nesting 1 | 40 |
  | `manifestTarget` (NEW) | - | span 11, effective 11, nesting 1 | 40 |
  | `checkPackagedTarget` (NEW) | - | span 12, effective 11, nesting 1 | 40 |

  No nested ternary in any touched or new function. No touched unit grows except `package-all-targets.cjs`, which stays within every limit.
- **LD8 Live packaging on this Windows host before seal (V3).** From the repository root, with `<live>` an absolute directory outside the repository:
  1. `node FailSafe/extension/scripts/package-target.cjs win32-x64 --with-runtime --out <live>/failsafe-win32-x64.vsix` and `node FailSafe/extension/scripts/package-target.cjs win32-arm64 --with-runtime --out <live>/failsafe-win32-arm64.vsix`. `--with-runtime` is required; there is no no-runtime branch. Both runtimes build here (`runtime-build-probe-output.txt`: each manifest equals its lock pin). If either build fails at implement, implementation stops and the cycle returns to `/qor-plan` with the failure recorded.
  2. `node FailSafe/extension/scripts/validate-vsix.cjs <live>/failsafe-win32-x64.vsix --require-runtime --expected-target win32-x64` exits 0, and the same file with `--expected-target win32-arm64` exits 1 with `VSIX target mismatch`; likewise `<live>/failsafe-win32-arm64.vsix` exits 0 for win32-arm64 and 1 for win32-x64.
  3. `node .failsafe/governance/evidence/issue-502/live-swap.cjs <live>/failsafe-win32-x64.vsix <live>/failsafe-win32-arm64.vsix` runs the real `packageAllTargets` with the real `createDefaults()` and `targets: ["win32-x64", "win32-arm64"]`, with a `packageOne` that copies the two live files: exchanged, it must throw `validation failed for win32-x64` and leave neither manifest nor the win32-x64 file; in their own slots, both must validate and the run must then stop at the existing eight-target set check (`differ from NATIVE_TARGETS`), which proves both live files passed the real default validator. The script exits 0 only when both outcomes hold.
  The implement record holds each command, its exit code and its output, with user-profile paths redacted.

- **LD9 Harness loads the binding module at the head and stays red at the base (V1).** `.failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` keeps its ten-module `SCRIPTS` list and gains `OPTIONAL_SCRIPTS = ["vsix-target-binding.cjs"]`. For each optional module, `git cat-file -e HEAD:FailSafe/extension/scripts/<rel>` decides: present at HEAD, it is copied and its copy's `git hash-object` must equal the HEAD blob (the same assertion as the ten); absent at HEAD and absent from the working tree, it is skipped; absent at HEAD but present in the working tree, `makeRoot` throws (`<rel> exists but is not committed`), so no run can crash every validator child and score refusals vacuously. At 9c70ad92 and on the Phase 1 commit the module is absent, the base `validate-vsix.cjs` does not require it, and the harness gives the recorded 1 pass, 5 fail. At the head it is present and the harness passes 6 of 6. The eight-target control test fails whenever validation crashes, so a crash cannot pass the harness.

## Phase 1: Red regression tests

### Affected Files

- `FailSafe/extension/src/test/scripts/vsixTargetBindingFixtures.cjs` - NEW helper (not a test file): copies the extension's `scripts/` tree (excluding `embedded-runtime/fixtures/`) and the real source `package.json`, `README.md`, `CHANGELOG.md` and icons into a temporary root; builds eight fixture VSIXs with the real prebuilds from `node_modules/better-sqlite3/prebuilds/` (throws if any is missing) and a fixture runtime per target pinned in the copied `runtime-lock.json`; options for a foreign archive, a dropped SQLite declaration, a manifest rewrite and a foreign runtime; `validateCli(root, file, args)` runs the copied `validate-vsix.cjs` as a child process
- `FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs` - NEW driver tests
- `FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` - NEW validator CLI tests
- `.failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` - `OPTIONAL_SCRIPTS` (LD9); the ten-module list, fixtures and test cases are unchanged
- `FailSafe/extension/src/test/scripts/packageAllTargetsRuntime.test.ts` - T1.22 expects `validate-vsix.cjs <file> --require-runtime --expected-target <target>` (line 37)

### Changes

One commit with the files above, run against the 9c70ad92 scripts before any source change; the red run, including the edited harness (1 pass, 5 fail, as at 9c70ad92), is recorded in the implement record.

### Unit Tests

`packageTargetBinding.test.cjs` (the copied real driver with its real `createDefaults()`; only `packageOne` injected, except B7):

- B1 eight matching archives pass; `targets.json` and `SHA256SUMS.txt` list each file under its own target with the sha256 of its bytes. Guard (green on 9c70ad92).
- B2 the win32-arm64 archive delivered for win32-x64: throws `validation failed for win32-x64`; neither manifest exists; no `mythologiq-failsafe-<v>-win32-x64.vsix` remains. Red.
- B3 the alpine-x64 archive delivered for linux-x64: same assertions. Red.
- B4 the darwin-arm64 archive delivered for darwin-x64: same assertions. Red.
- B5 a stale namesake from an earlier run and a packager that writes nothing for win32-x64: throws `packaging failed for win32-x64`, no manifest, no file under that name. Red.
- B6 a packager that writes a partial file and throws: the exception propagates and no file remains under the target's name. Red.
- B7 `createDefaults(run).validateOne(file, "linux-arm64")` calls `run` with `validate-vsix.cjs` and `[file, "--require-runtime", "--expected-target", "linux-arm64"]` and returns `run`'s result. Red.
- B8 a win32-x64 archive carrying the win32-arm64 runtime: throws `validation failed for win32-x64` (the runtime check still binds). Guard.
- B9 a packager that leaves a non-empty directory at the target's file name and a `validateOne` that refuses: the thrown error is the original `validation failed for win32-x64` although the cleanup delete fails (EISDIR), and stderr carries `[WARN] could not remove`. Red on behaviour (on 9c70ad92 no cleanup runs, so stderr has no `[WARN] could not remove`).

`validateVsixTargetBinding.test.cjs` (the copied real `validate-vsix.cjs` as a child process):

- V1 matrix: each of the eight archives with `--require-runtime --expected-target <t>` for each of the eight targets: exit 0 exactly on the 8 matching pairs; each of the 56 others exits 1 with stderr containing `VSIX target mismatch`. Red (56 pairs).
- V2 R4's manifest (a `Property` `TargetPlatform` before `<Identity>`), and a manifest with two `TargetPlatform` attributes, are refused with and without `--expected-target`; stderr contains `TargetPlatform`. Red.
- V3 R3's package (no packaged `better-sqlite3`, no binary) is refused with and without `--expected-target`; stderr contains `better-sqlite3`. Red.
- V4 argument refusals, each exit 1 with stderr containing `--expected-target`: `--expected-target` with no value; `--expected-target win32-x86`; `--expected-target constructor`; `--expected-target __proto__`; the flag twice; `--expected-target=linux-x64`; with `--source-only`; with no VSIX path; with two VSIX paths. Red (on 9c70ad92 these fail for other reasons or pass).
- V5 compatibility: `<file>`, `<file> --require-runtime` and `--source-only` exit 0 as today. Guard.
- V6 a runtime-less linux-x64 archive with `--require-runtime --expected-target linux-x64` exits 1 with `embedded-runtime-missing`. Guard.
- V7 a linux-x64 archive whose `prebuilds/linux-x64.node` holds the linux-arm64 prebuild bytes, with `--expected-target linux-x64`, exits 1 with the existing native message (`is ELF/arm64; target linux-x64 needs ELF/x64`). Guard.
- V8 a second `<Identity>`: (a) the linux-x64 `<Identity TargetPlatform="linux-x64">` followed by a second `<Identity Id="b"/>` without `TargetPlatform`; (b) a first `<Identity>` without `TargetPlatform` followed by `<Identity Id="b" TargetPlatform="linux-x64"/>`. Each is run with `--require-runtime` and with `--require-runtime --expected-target linux-x64`; all four exit 1 with stderr containing `<Identity>`. Red (on 9c70ad92 all four exit 0).

Red on 9c70ad92, each on behaviour: B2-B7, B9, V1-V4 and V8. Guards B1, B8, V5-V7 pass before and after.

## Phase 2: Bind the target

### Affected Files

- `FailSafe/extension/scripts/vsix-target-binding.cjs` - NEW (LD3)
- `FailSafe/extension/scripts/validate-vsix.cjs` - call-site edits (LD4)
- `FailSafe/extension/scripts/package-all-targets.cjs` - LD1 and `produceTarget` (LD2)

### Changes

As LD1-LD4. No other behaviour changes. Sizes as LD7: `vsix-target-binding.cjs` and `package-all-targets.cjs` at most 250 lines, every new or changed function in them at most 40 effective lines, nesting at most 3, no nested ternary; `validate-vsix.cjs` and its `main` shrink (304 -> 297 lines; `main` effective 109 -> 103) and grow in no unit.

### Unit Tests

- All Phase 1 tests pass, and the reproduction harness as edited by LD9 turns fully green (6 of 6), with `vsix-target-binding.cjs` copied and blob-verified.
- `razor-measure.cjs` on the three files gives numbers equal to or better than LD7.
- Unchanged existing suites stay green: `packageAllTargets.test.ts`, `packageAllTargetsRuntime.test.ts` (T1.24; T1.22 as updated), `validateVsixRuntime.test.cjs`, `validateVsixReleaseCandidate.test.cjs`, `validateVsixSize.test.ts`, `releaseArtifacts.test.cjs`, `releaseRuntimeGates.test.cjs`, `releaseWorkflow.test.cjs`.

## Phase 3: Records

### Affected Files

- `docs/FEATURE_INDEX.md` - FX950 row: add `scripts/vsix-target-binding.cjs` and the two new test files; behaviour note (requested-target binding, SQLite declaration rule, single `TargetPlatform`, no stale output)
- `.failsafe/governance/evidence/issue-502/live-swap.cjs` - NEW, the LD8 step 3 driver exchange on the two live files
- `.failsafe/governance/evidence/issue-502/` - implement record (red run, LD7 re-measurement, LD8 live commands with exit codes and output) and substantiate records
- `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed), `docs/SYSTEM_STATE.md` as the native lifecycle requires

### Changes

Records, plus the LD8 live run before seal. The plan file sits under the Tier 4 plans glob and the evidence under the `evidence/issue-<N>/*` row of the Governance Index; no new artifact class.

### Unit Tests

- None new in the test suites; Phase 3 runs LD8 and reruns the CI Commands below at the pre-seal head.

## Definition of Done

### Deliverable: requested-target binding

- **D1**: The production packaging driver admits a VSIX under target T only if its manifest has exactly one `<Identity>`, no `TargetPlatform` outside it, and that `<Identity>`'s `TargetPlatform` is T, its embedded runtime matches the lock pin for T, its native SQLite binary is T's prebuild with T's format and architecture, and its packaged `package.json` keeps the source's SQLite declaration; otherwise it fails naming T, writes no manifest and leaves no file under T's name, and a failing cleanup never replaces that error. Standalone and `--source-only` validation behave as before for well-formed packages.
- **D2**: `parseValidateArgs`, `manifestTarget` and `checkPackagedTarget` in `FailSafe/extension/scripts/vsix-target-binding.cjs`; `produceTarget` and the LD1 `validateOne` in `package-all-targets.cjs`; `validate-vsix.cjs` reduced per LD4; Razor numbers equal to or better than LD7, re-measured with `razor-measure.cjs`.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch, chained from the previous tail; Governance Index Last Reviewed refreshed; FX950 row updated; no workflow, version, tag, signing or publication change.
- **D4**: `node --test FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` passes every case at the head, and B2-B7, B9, V1-V4 and V8 fail on the Phase 1 commit (scripts at 9c70ad92), each on behaviour; the reproduction harness as edited by LD9 gives 1 pass, 5 fail on the Phase 1 commit and 6 of 6 at the head, with `vsix-target-binding.cjs` blob-verified; `test:node` and `npm test` show no new failure against the baseline; before seal, the LD8 live run on this Windows host is recorded: both live packages, built with `--with-runtime`, pass `--expected-target` for their own target and fail with `VSIX target mismatch` for the other, and `live-swap.cjs` exits 0.

## Feature Inventory Touches

- `FX950` - MODIFIED - `FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs` - the driver refuses a foreign-target archive, writes no manifest and leaves no file under the requested name
- `FX950` - MODIFIED - `FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` - `validate-vsix.cjs --expected-target T` exits 0 only for archives whose single Identity TargetPlatform is T
- `FX911` - n/a-justified - `FailSafe/extension/src/test/scripts/validateVsixRuntime.test.cjs` - `validate-vsix.cjs` is touched at call sites only; the hygiene and runtime checks are unchanged

## CI Commands

- `npm --prefix FailSafe/extension ci` - installs the real better-sqlite3 prebuilds the fixtures read
- `node --test FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` - focused regression on the real driver and validator
- `node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` - independent reproduction harness as edited by LD9: 1 pass, 5 fail on 9c70ad92 and the Phase 1 commit; 6 of 6 at the head
- `npm --prefix FailSafe/extension run test:node` - Node suites, including the two new files and the existing release-artifact and runtime suites
- `npm --prefix FailSafe/extension test` - extension-host suites, including `packageAllTargets.test.ts` and `packageAllTargetsRuntime.test.ts`
- `npm --prefix FailSafe/extension run test:runner-coverage` - every new test file has a runner
- `npm --prefix FailSafe/extension run lint` - lint
- `node FailSafe/extension/scripts/validate-vsix.cjs --source-only` - source-only validation unchanged
- `node .failsafe/governance/evidence/issue-502/razor-measure.cjs FailSafe/extension/scripts/validate-vsix.cjs FailSafe/extension/scripts/package-all-targets.cjs FailSafe/extension/scripts/vsix-target-binding.cjs` - LD7 Razor numbers
- `node FailSafe/extension/scripts/package-target.cjs win32-x64 --with-runtime --out <live>/failsafe-win32-x64.vsix` - LD8 live package, x64 (runtime required)
- `node FailSafe/extension/scripts/package-target.cjs win32-arm64 --with-runtime --out <live>/failsafe-win32-arm64.vsix` - LD8 live package, arm64
- `node FailSafe/extension/scripts/validate-vsix.cjs <live>/failsafe-win32-x64.vsix --require-runtime --expected-target win32-x64` - LD8 exit 0; with `--expected-target win32-arm64`, exit 1 `VSIX target mismatch` (and the arm64 file the other way round)
- `node .failsafe/governance/evidence/issue-502/live-swap.cjs <live>/failsafe-win32-x64.vsix <live>/failsafe-win32-arm64.vsix` - LD8 real driver refuses the exchanged pair
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
