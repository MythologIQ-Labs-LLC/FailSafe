# Plan: the Windows runtimes carry the licence texts of PyYAML and distlib (#463)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L2
**Baseline**: `ff6f79b6` (main)
**Branch**: `fix/463-windows-licences`

No product code, script, test or document is changed on the branch until this plan has a PASS.

**boundaries**:
- limitations: built and compared on Linux with Node 22, for win32-x64, win32-arm64 and linux-x64 only; not run: any Windows program, the 13 probe steps, a VSIX build, the other five targets, an installed host
- non_goals: the licence texts of the libraries built into CPython; signing; the release block of the runtime; 6.1.0
- exclusions: no workflow, `package.json`, dependency, pinned input file or launcher is changed; the digests of the six other targets stay

## Open Questions

None.

## Changes since iteration 2

The independent audits refused iterations 1 and 2, each for wording alone and each rightly. The code, the digests and the tests passed twice and are unchanged, byte for byte.

- **B1 (iteration 1)** ncurses was missing from the list for Linux x64.
- **B2 (iteration 1)** The SBOM of every target repeats the wrong claim of F4 in a note. The notices say so. Correcting it moves all eight digests, so it goes with the missing texts.
- **B3 (iteration 2)** The SBOM in the rpds-py wheel does not list the Rust standard library and what comes with it.
- The cause of all three was a list that read as complete. The notices now have one section, "License texts not included yet", which says that it holds what has been found so far and is not complete. libyaml in PyYAML is in it.
- FX1013 says what the rule does not see and that both new Windows runtimes are unprobed. N1 to N3 stay as they are: every input is pinned by digest, and the rule fails closed.

## What is wrong today

- **F1** `THIRD_PARTY_NOTICES.md` says that each component's licence text ships with it. On win32-arm64 the text of PyYAML is missing: its files come from the source archive, and `build-runtime.cjs` takes only `lib/yaml/*.py`.
- **F2** On both Windows targets the text of distlib is missing. The launchers begin with its stub.
- **F3** Nothing in the build notices a part without a licence text.
- **F4** The notices say that the CPython licence file includes the notices of the libraries built in, and name seven of them. It does not. On Windows the file has the terms for bzip2, the Microsoft files and Tcl/Tk; on Linux x64 it has none. The property `failsafe:license-file` of CPython in the lock, which goes into every SBOM, claims the same. Found while preparing this change, by reading the file in the three pinned archives.

## Proof on the real inputs

All 16 inputs were downloaded from the addresses in `runtime-lock.json`, and each matches its pinned size and sha256. Script and output: `runtime-digests.cjs`, `out-*.txt` in the evidence folder.

- Today's builder gives today's pinned digest for all three targets, so files and machine are right.
- The changed builder differs only as intended. win32-x64: `licenses/distlib-LICENSE.txt` added, `SBOM.cdx.json` changed. win32-arm64: the same, and `Lib/site-packages/yaml/LICENSE` added. linux-x64: no difference.
- The PyYAML text has the sha256 `8d3928f9dc4490fd635707cb88eb26bd764102a7282954307d3e5167a577e8a4`.
- With the new digests pinned, all three build offline and `validateRuntimeEntries` reports no problem.

## Locked Decisions

- **LD1** The texts come from the inputs that are pinned already: `pyyaml-6.0.3/LICENSE` in the source archive, and `distlib-0.4.4.dist-info/licenses/LICENSE.txt` in the wheel, named in the lock as `distlib.licenseMember`. No new input.
- **LD2** The build refuses with `embedded-runtime-license-missing:<part>` when a component has no licence file with content. FailSafe's own POSIX launchers are left out of the rule; on Windows the launcher part needs the distlib text. The rule looks at components as the SBOM names them, so it does not see F4.
- **LD3** F4 is corrected in words, not closed. The missing texts are not in the pinned archives and need other inputs and new digests for all eight targets. One section of the notices names what has been found so far, says that the list is not complete and that the SBOM note is wrong, and says that the texts have to be added before a release with this runtime. The list was made from symbols and strings in the binaries. The release block of the runtime is still in place, and #463 stays open.
- **LD4** Two digests change, win32-x64 and win32-arm64. FX1013 names the new win32-x64 digest and says that the new package has not been probed.

## Phase 1: licence texts, rule and notices

### Affected Files

- `FailSafe/extension/scripts/embedded-runtime/build-runtime.cjs` - the PyYAML licence, `distlibLicenseEntry`, `requireLicenses`; 215 to 234 lines
- `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` - `distlib.licenseMember` and two digests
- `FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs` - the made-up distlib wheel has a licence
- `FailSafe/extension/src/test/scripts/embeddedRuntimeLicenses.test.cjs` - NEW, four tests, 71 lines
- `FailSafe/extension/THIRD_PARTY_NOTICES.md` - where both texts are, and F4
- `docs/FEATURE_INDEX.md` - FX1013

### Changes

- The Windows runtimes hold one or two more text files. Users see no other difference. No changelog line: the runtime has not been in a release.

### Unit Tests

All four fail on today's builder and pass with the change.

- `embeddedRuntimeLicenses.test.cjs`: the PyYAML licence from the source archive ships unchanged, and nothing else from the archive is added
- `embeddedRuntimeLicenses.test.cjs`: a source archive whose licence is absent, empty, a link or in another folder is refused, and nothing is written
- `embeddedRuntimeLicenses.test.cjs`: a wheel without a licence file is refused; LICENSE and COPYING are accepted
- `embeddedRuntimeLicenses.test.cjs`: the distlib text ships with the Windows launchers, and a wheel without it is refused

## Feature Inventory Touches

- FX1013 (modified) - test `src/test/scripts/embeddedRuntimeLicenses.test.cjs`

## Definition of Done

- **D1** Both texts are in the Windows runtimes, unchanged from their source.
- **D2** The six other digests are unchanged.
- **D3** The notices claim nothing that the pinned archives do not show.
- **D4** The runtime tests pass, and the hosted checks are green before a merge.

## Left open

- On #463: the licence texts of the libraries compiled into CPython (F4), rpds-py and PyYAML, and the wrong SBOM note. Together they move all eight digests. The CPython archives and the wheels for Linux ARM64, Alpine and macOS have not been read. The new rule has not met the real wheels of those five targets; if one had no licence file, its build would stop with the reason above.
- A real Windows build, the probe of the new package, and an installed VS Code.

## CI Commands

- node --test src/test/scripts/embeddedRuntimeLicenses.test.cjs
- node --test src/test/scripts/embeddedRuntimeBuild.test.cjs
