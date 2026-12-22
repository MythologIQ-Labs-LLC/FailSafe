# Plan: bind the requested platform target through the production packaging driver and VSIX validator (#502, unit A)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L3 (release supply-chain integrity: this gate decides which native SQLite binary and embedded runtime are checksummed and published under which platform name)
**Baseline**: protected `main@9c70ad9281997b853aa7f2d074ee887a7f0f8b53`
**Branch**: `fix/502-package-target-binding` (isolated worktree `failsafe-502-pkg`; not pushed)
**originating_remediation**: FailSafe #502 (the production packaging driver passes the requested target to `validateOne`, `createDefaults` discards it, and the validator derives the target from the archive itself, so a self-consistent archive built for another target is admitted and checksummed under the requested target's name)
**Unit**: A (packaging target binding). The persistence defect tracked under #502 is a separate unit with its own cycle (worktree `failsafe-502-sg`); nothing here touches it.

**boundaries**:
- limitations: the regression tests run the real driver and the real validator as byte-identical copies of the extension's `scripts/` tree in a temporary extension root, because the committed `runtime-lock.json` pins real runtimes that this host cannot build for every target; fixture archives carry the real source `package.json`, `README.md`, `CHANGELOG.md` and icons and the real better-sqlite3 13.0.3 prebuilds from `node_modules` (so `npm ci` is a precondition and a missing prebuild fails the suite, never skips it), but the embedded runtime in them is a consistent fixture written by the real `createManifest` and `createSbom`, not a built CPython; native binaries are read, never loaded; the vsixmanifest check is a textual rule over the archive's `extension.vsixmanifest` (exactly one `TargetPlatform` attribute, inside the one `<Identity>` element), not a full XML parser; earlier targets' valid VSIX files from a run that later fails stay in the output directory without any manifest (Q3); live eight-target packaging and installed-host SQLite persistence are not run by this unit (Q2)
- non_goals: closing #502 (its platform-acceptance matrix stays open); the #502 persistence unit; Node toolchain policy and `.nvmrc` (#592); `release-artifacts.cjs` (it already compares each file's `<Identity>` `TargetPlatform` with its slot); `validate-runtime.cjs` and `native-targets.cjs` (unchanged; LD5); full source-to-package manifest parity beyond the SQLite declaration; refactoring `validate-vsix.cjs` below 250 lines (Q1); applying the November 2026 unified patch unchanged; any version bump, tag, CHANGELOG stamp, release or publication
- exclusions: any change under `.github/workflows/`, signing, credentials, publication configuration, new dependencies, `package.json` scripts

## Open Questions

- **Q1 Razor on an oversize touched file** (disclosed, non-blocking): `validate-vsix.cjs` is 304 physical lines at the baseline, over the 250-line budget of `docs/ARCHITECTURE_PLAN.md` line 107, and its `main` is far over 40 effective lines. This plan follows the audited #463 PR-1 precedent (LD12 of `plan-v610-463-pr1-embedded-runtime.md`: oversize touched files get call-site edits only, net delta at most +3) and puts all new logic in a new module (LD3). If the auditor requires the file brought under 250 lines, the follow-up is a mechanical extraction of the archive reader and `resolveVsixPath` into a new module, in this unit or a separate one, as the auditor directs.
- **Q2 Live packaging evidence** (disclosed, non-blocking): the implement record states whether a live two-target Windows run (`package-target.cjs win32-x64 --with-runtime` and `win32-arm64 --with-runtime` on this Windows host, then the exchange through the real driver) was performed, with its output, or why not. Eight-target packaging and installed-host persistence remain #502 platform acceptance, not this unit.
- **Q3 Earlier valid targets after a failure** (disclosed, non-blocking): when target N is refused, the VSIX files of targets 1..N-1 (each individually validated) remain without `SHA256SUMS.txt` or `targets.json`. `release-artifacts.cjs verify-set` refuses a directory without `SHA256SUMS.txt`, and the release job stops at the failed step. Removing them too is a one-line change if the auditor prefers it.
- **Q4 Ledger numbering** (disclosed, non-blocking): entries on this branch are branch-local from #1153 (main's tail is #1152). If another lane lands first, this branch merges main and re-chains its own entries after main's tail (the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`).
- **Q5 Coordination with #592** (disclosed, non-blocking): no file overlap (#592 changes only the two `.nvmrc` files). CI runs Node 22; this host ran Node 24.19.0. The change uses nothing newer than Node 16.9 (`Object.hasOwn`, `fs.cpSync`).

## Reproduction (this cycle, independent)

Harness `.failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` copies the ten production modules the driver and validator load (each copy's `git hash-object` equals its blob at HEAD 9c70ad92), the real source `package.json`, `README.md`, `CHANGELOG.md` and icons, and builds eight fixture VSIXs carrying the real better-sqlite3 13.0.3 prebuilds and a consistent fixture runtime pinned in the copied lock. Only `packageOne` is injected; validation is the real `createDefaults().validateOne`, a child `node validate-vsix.cjs <file> --require-runtime`. Command, from the repository root after `npm --prefix FailSafe/extension ci`:

`node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs`

Result on Node 24.19.0, Windows 11 (`repro-red-output.txt`, sha256 `d04033d9de6414131a62c5ee8b8aa2b7ffd1d5555570669af0f924753b156fee`): tests 6, pass 1 (the eight-target control), fail 5:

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

  Line 80 removes only the two manifests; lines 86-87 accept any file that exists under the target's name after `packageOne` returns true, and leave a refused file in place. Lines 86-87 move into NEW `produceTarget(target: string, file: string, packageOne, validateOne): void` in `package-all-targets.cjs`: `fs.rmSync(file, { force: true })` first; then package, the existence check and validation with the same two error messages (`packaging failed for <target>`, `validation failed for <target>`); a `try`/`finally` removes `file` unless both succeeded, so a refused, partial or throwing target leaves no file under its name. Line 80 is unchanged, so a failed run still writes no manifest.
- **LD3 Validator binding logic lives in NEW `scripts/vsix-target-binding.cjs`.** Pure functions, no I/O, no `process.exit`:
  - `parseValidateArgs(args: string[]): { sourceOnly: boolean, explicitVsix: string | undefined, expectedTarget: string | null, error: string | null }`. Without `--expected-target` the result is exactly today's: `sourceOnly = args.includes("--source-only")`, `explicitVsix = args.find((arg) => !arg.startsWith("-"))`, `expectedTarget = null`. With it, `error` is set (message contains `--expected-target`) when: any argument starts with `--expected-target=`; the flag appears more than once; its value is missing or not an own key of `NATIVE_TARGETS` (`Object.hasOwn`, so `constructor` and `__proto__` refuse); `--source-only` is present; or the positional arguments other than the flag's value are not exactly one. Otherwise `explicitVsix` is that one positional.
  - `manifestTarget(xml: string): { target: string | null, error: string | null }`. Counts `/TargetPlatform\s*=/g` over the whole manifest: 0 gives `{ target: null }` (universal; the native check decides as today); more than 1, or 1 that is not a double-quoted attribute of the single `<Identity\b[^>]*>` element, gives an error containing `TargetPlatform`. Basis: the installed `@vscode/vsce` 3.9.2 writes `TargetPlatform` only as an attribute of `<Identity>` (`out/package.js`, line 1123), and its publisher reads the target from `Metadata[0].Identity[0]` (`out/publish.js`, line 75); R4 shows the first-match reading disagrees with that.
  - `targetBindingError({ expectedTarget, manifestXml, sourcePkg, packagedPkg }): string | null`. In order: the packaged `package.json` must declare `better-sqlite3` (in `dependencies` or `optionalDependencies`) whenever the source does (message contains `better-sqlite3`); `manifestTarget` must not error; when `expectedTarget` is not null, the manifest target must equal it (message `VSIX target mismatch: requested <expected>, archive declares <actual or universal>`). The SQLite and single-`TargetPlatform` rules apply with or without `--expected-target`.
- **LD4 `validate-vsix.cjs` gets call-site edits only, net +3 lines (Q1).** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'const sourceOnly' -> 153:  const sourceOnly = args.includes("--source-only");`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'const explicitVsix' -> 154:  const explicitVsix = args.find((arg) => !arg.startsWith("-"));`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'const targetMatch' -> 238:  const targetMatch = archive.read("extension.vsixmanifest").match(/TargetPlatform="([a-z0-9-]+)"/);`
  - `git show 9c70ad92:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'dependsOnSqlite:' -> 242:    dependsOnSqlite: Boolean(packagedPkg.dependencies?.["better-sqlite3"] || packagedPkg.optionalDependencies?.["better-sqlite3"]),`

  (a) one `require("./vsix-target-binding.cjs")` line; (b) lines 153-154 become `const { sourceOnly, explicitVsix, expectedTarget, error: argError } = parseValidateArgs(args);` and `if (argError) fail(argError);`; (c) immediately after line 238, `const bindError = targetBindingError({ expectedTarget, manifestXml: archive.read("extension.vsixmanifest"), sourcePkg, packagedPkg });` and `if (bindError) fail(bindError);`. Every existing check keeps its place and message: source metadata, publisher pin, required entries, version and `main`, commands, `checkNativeBinary` (line 242 unchanged), display name, README and CHANGELOG, size ceiling, hygiene, and `validateRuntimeIfPresent(vsixPath, args)` (line 281), which still receives `args` with `--require-runtime`.
- **LD5 Runtime and native checks unchanged, now bound by LD3.** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/embedded-runtime/validate-runtime.cjs | grep -n 'TargetPlatform=' -> 88:  const m = xml && /TargetPlatform="([^"]+)"/.exec(xml.toString("utf8"));`

  Line 88 and `validate-vsix.cjs` line 238 each take the first `TargetPlatform` in the manifest. After LD3 a validated archive has exactly one, inside `<Identity>`, equal to the requested target, so both derive the requested target: the runtime manifest is checked against the lock pin of the requested target, and `checkNativeBinary` against the requested target's prebuild name, format and architecture. Neither module, nor `native-targets.cjs`, changes.
- **LD6 Standalone callers keep working.** Evidence:
  - `git show 9c70ad92:FailSafe/extension/scripts/release-artifacts.cjs | grep -n 'deps.readManifest(file)' -> 114:    const m = deps.readManifest(file);`

  `release-artifacts.cjs` (`validateVsix`, line 62, `validate-vsix.cjs <file>`) reads each file's `<Identity>` (line 114) and refuses a `TargetPlatform` other than the slot's target (line 116); `repo-standards-enforcement.yml` line 71 and `voice-pack-candidate.yml` line 125 validate a `package-target.cjs linux-x64` package; `release.yml` line 103 runs `--source-only`. None passes `--expected-target`; each package is built from the source `package.json`, so the SQLite declaration rule holds for them. No workflow changes.

## Phase 1: Red regression tests

### Affected Files

- `FailSafe/extension/src/test/scripts/vsixTargetBindingFixtures.cjs` - NEW helper (not a test file): copies the extension's `scripts/` tree (excluding `embedded-runtime/fixtures/`) and the real source `package.json`, `README.md`, `CHANGELOG.md` and icons into a temporary root; builds eight fixture VSIXs with the real prebuilds from `node_modules/better-sqlite3/prebuilds/` (throws if any is missing) and a fixture runtime per target pinned in the copied `runtime-lock.json`; options for a foreign archive, a dropped SQLite declaration, a manifest rewrite and a foreign runtime; `validateCli(root, file, args)` runs the copied `validate-vsix.cjs` as a child process
- `FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs` - NEW driver tests
- `FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` - NEW validator CLI tests
- `FailSafe/extension/src/test/scripts/packageAllTargetsRuntime.test.ts` - T1.22 expects `validate-vsix.cjs <file> --require-runtime --expected-target <target>` (line 37)

### Changes

One commit with the files above, run against the 9c70ad92 scripts before any source change; the red run is recorded in the implement record.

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

`validateVsixTargetBinding.test.cjs` (the copied real `validate-vsix.cjs` as a child process):

- V1 matrix: each of the eight archives with `--require-runtime --expected-target <t>` for each of the eight targets: exit 0 exactly on the 8 matching pairs; each of the 56 others exits 1 with stderr containing `VSIX target mismatch`. Red (56 pairs).
- V2 R4's manifest (a `Property` `TargetPlatform` before `<Identity>`), and a manifest with two `TargetPlatform` attributes, are refused with and without `--expected-target`; stderr contains `TargetPlatform`. Red.
- V3 R3's package (no packaged `better-sqlite3`, no binary) is refused with and without `--expected-target`; stderr contains `better-sqlite3`. Red.
- V4 argument refusals, each exit 1 with stderr containing `--expected-target`: `--expected-target` with no value; `--expected-target win32-x86`; `--expected-target constructor`; `--expected-target __proto__`; the flag twice; `--expected-target=linux-x64`; with `--source-only`; with no VSIX path; with two VSIX paths. Red (on 9c70ad92 these fail for other reasons or pass).
- V5 compatibility: `<file>`, `<file> --require-runtime` and `--source-only` exit 0 as today. Guard.
- V6 a runtime-less linux-x64 archive with `--require-runtime --expected-target linux-x64` exits 1 with `embedded-runtime-missing`. Guard.
- V7 a linux-x64 archive whose `prebuilds/linux-x64.node` holds the linux-arm64 prebuild bytes, with `--expected-target linux-x64`, exits 1 with the existing native message (`is ELF/arm64; target linux-x64 needs ELF/x64`). Guard.

Red on 9c70ad92, each on behaviour: B2-B7 and V1-V4. Guards B1, B8, V5-V7 pass before and after.

## Phase 2: Bind the target

### Affected Files

- `FailSafe/extension/scripts/vsix-target-binding.cjs` - NEW (LD3)
- `FailSafe/extension/scripts/validate-vsix.cjs` - call-site edits (LD4)
- `FailSafe/extension/scripts/package-all-targets.cjs` - LD1 and `produceTarget` (LD2)

### Changes

As LD1-LD4. No other behaviour changes. `vsix-target-binding.cjs` and `package-all-targets.cjs` stay at most 250 lines, every new or changed function at most 40 effective lines, nesting at most 3, no nested ternary; `validate-vsix.cjs` grows by exactly 3 lines (304 -> 307).

### Unit Tests

- All Phase 1 tests pass, and the reproduction harness turns fully green (6 of 6).
- Unchanged existing suites stay green: `packageAllTargets.test.ts`, `packageAllTargetsRuntime.test.ts` (T1.24; T1.22 as updated), `validateVsixRuntime.test.cjs`, `validateVsixReleaseCandidate.test.cjs`, `validateVsixSize.test.ts`, `releaseArtifacts.test.cjs`, `releaseRuntimeGates.test.cjs`, `releaseWorkflow.test.cjs`.

## Phase 3: Records

### Affected Files

- `docs/FEATURE_INDEX.md` - FX950 row: add `scripts/vsix-target-binding.cjs` and the two new test files; behaviour note (requested-target binding, SQLite declaration rule, single `TargetPlatform`, no stale output)
- `.failsafe/governance/evidence/issue-502/` - implement and substantiate records
- `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed), `docs/SYSTEM_STATE.md` as the native lifecycle requires

### Changes

Records only. The plan file sits under the Tier 4 plans glob and the evidence under the `evidence/issue-<N>/*` row of the Governance Index; no new artifact class.

### Unit Tests

- None new; Phase 3 reruns the CI Commands below at the pre-seal head.

## Definition of Done

### Deliverable: requested-target binding

- **D1**: The production packaging driver admits a VSIX under target T only if its single `<Identity>` `TargetPlatform` is T, its embedded runtime matches the lock pin for T, its native SQLite binary is T's prebuild with T's format and architecture, and its packaged `package.json` keeps the source's SQLite declaration; otherwise it fails naming T, writes no manifest and leaves no file under T's name. Standalone and `--source-only` validation behave as before for well-formed packages.
- **D2**: `parseValidateArgs`, `manifestTarget` and `targetBindingError` in `FailSafe/extension/scripts/vsix-target-binding.cjs`; `produceTarget` and the LD1 `validateOne` in `package-all-targets.cjs`; `validate-vsix.cjs` +3 lines; Razor as stated in Phase 2.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch, chained from the previous tail; Governance Index Last Reviewed refreshed; FX950 row updated; no workflow, version, tag, signing or publication change.
- **D4**: `node --test FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` passes every case at the head, and B2-B7 and V1-V4 fail on the Phase 1 commit (scripts at 9c70ad92), each on behaviour; the reproduction harness passes 6 of 6 at the head; `test:node` and `npm test` show no new failure against the baseline.

## Feature Inventory Touches

- `FX950` - MODIFIED - `FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs` - the driver refuses a foreign-target archive, writes no manifest and leaves no file under the requested name
- `FX950` - MODIFIED - `FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` - `validate-vsix.cjs --expected-target T` exits 0 only for archives whose single Identity TargetPlatform is T
- `FX911` - n/a-justified - `FailSafe/extension/src/test/scripts/validateVsixRuntime.test.cjs` - `validate-vsix.cjs` is touched at call sites only; the hygiene and runtime checks are unchanged

## CI Commands

- `npm --prefix FailSafe/extension ci` - installs the real better-sqlite3 prebuilds the fixtures read
- `node --test FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs` - focused regression on the real driver and validator
- `node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs` - independent reproduction harness, red on 9c70ad92 and green at the head
- `npm --prefix FailSafe/extension run test:node` - Node suites, including the two new files and the existing release-artifact and runtime suites
- `npm --prefix FailSafe/extension test` - extension-host suites, including `packageAllTargets.test.ts` and `packageAllTargetsRuntime.test.ts`
- `npm --prefix FailSafe/extension run test:runner-coverage` - every new test file has a runner
- `npm --prefix FailSafe/extension run lint` - lint
- `node FailSafe/extension/scripts/validate-vsix.cjs --source-only` - source-only validation unchanged
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
