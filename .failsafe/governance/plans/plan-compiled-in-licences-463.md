# Plan: every library found inside the runtime ships its licence text (#463)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L2
**Baseline**: `652b3545` (main, after #768)
**Branch**: `fix/463-bundled-licences`

No product code, script, test or document is committed on the branch until this plan has a PASS.

**boundaries**:
- limitations: all eight runtimes built and compared on Linux with Node 22; not run: any Windows or macOS program, the 13 probe steps, a VSIX build, an installed host; no lawyer has read the texts or the list
- non_goals: signing; the release block of the runtime; 6.1.0; a scanner that finds new libraries in a binary
- exclusions: no workflow, `package.json`, dependency, pinned archive or wheel, or launcher is changed

## Open Questions

None.

## Changes since iteration 2

The independent audits refused iterations 1 and 2. The loader, the lock and the builds were accepted each time; the list was not complete.

Iteration 2:

- **B1** CPython's own C files hold notices that `Doc/license.rst` leaves out: tiny_sha3 (MIT), and shorter ones in `getopt.c`, `_localemodule.c` and `_winapi.c`. The C and header files that CPython's build files name for the interpreter and its modules (593 files at tag v3.11.18, with the files that a few of them include) were therefore searched for notices. Thirteen notices are in no text that shipped so far; where several files share one, a single file stands for them. `cpython-source-notices.txt` holds the thirteen word for word, apart from spaces at line ends, and ships on all targets.
- N2 and N3 are in LD7, N4 is corrected in FX1013. N1 (the JSON Schema files) stays: their licence allows the MIT label.

Iteration 1:

- **B1** The rpds-py wheels for Alpine carry GCC's `libgcc_s` as a file of its own (about 530 KB, GCC 12.4.0, GPL version 3 or later with the GCC Runtime Library Exception). The author had searched only the main module of each wheel. Both texts ship now, the notices have a row with the source, and the SBOM names the file. All other wheels were searched for such files; there are none.
- **B2** The Unicode data tables in Rust's core library are under Unicode-3.0. That text ships now, on all targets; the row also covers CPython's tables (N4).
- N1: adler2 is named. The notices say again that a library can be missing from the list.
- N2, N3 and N5: stated under LD4, LD5 and Unit Tests.

## What is wrong today

- **F1** #768 names libraries that are compiled into CPython, rpds-py and PyYAML and whose licence texts do not ship. The archives and wheels do not hold these texts.
- **F2** The note `failsafe:license-file` in every SBOM says that CPython's `LICENSE.txt` holds the notices of the bundled libraries. It holds bzip2, the Microsoft files and Tcl/Tk on Windows, and none on Linux and macOS.

## What is compiled in

Sources, compared with each other: `targets.yml`, `extension-modules.yml` and `downloads.json` of python-build-standalone at tag `20261124`, the SBOM in each rpds-py wheel, `library/Cargo.lock` of the two Rust versions named in the binaries (1.98.1 and 1.99.0), symbols and strings in all eight interpreters and all wheels with compiled code, and the file lists of all wheels.

- The build description also names Berkeley DB, Tcl/Tk and X11. They are in separate files (`_dbm`, `_tkinter`) that the runtime does not take.
- macOS takes zlib, libedit and ncurses from the system.
- win32-arm64 has the pure Python `yaml` package, so no libyaml.
- libgcc_s is in the two Alpine wheels of rpds-py only. Its module needs that file.

## Locked Decisions

- **LD1** The texts are kept in the repository, in `scripts/embedded-runtime/compiled-in-licenses/`, and pinned by digest in the lock, as `LICENSE-Apache-2.0.txt` already is. The alternative, pinned downloads at build time, would add another host to every build for 158 KB of text.
- **LD2** They are unchanged copies. From the root of astral-sh/python-build-standalone at tag `20261124`: bzip2, expat, libedit, libffi, liblzma, libuuid, mpdecimal, ncurses, sqlite, zlib. `Doc/license.rst` of CPython v3.11.18, which holds most notices for code inside CPython's own sources; `cpython-source-notices.txt` holds the others and is the only text put together here. `License` of libyaml 0.2.5. `LICENSE.md` of rpds v1.2.1 and archery v1.2.3. `LICENSE-MIT` of memchr. `library/compiler-builtins/LICENSE.txt` of Rust, and `LICENSES/Unicode-3.0.txt` of Rust, the same files in both versions. `COPYING3` and `COPYING.RUNTIME` of GCC at tag `releases/gcc-12.4.0`, from its GitHub mirror. `Apache-2.0.txt` is a copy of the file FailSafe has.
- **LD3** Rust libraries offered under MIT or Apache-2.0 are used under Apache-2.0, which is FailSafe's own licence and needs one text for all of them.
- **LD4** `compiledIn` in the lock names the texts per component and target family. The build refuses a missing text, a changed text, and a component without a list for the family. The manifest digest and the fourth test catch a component that is dropped from `compiledIn`, an empty list and an unused file. It does not look into the binaries: a new version of CPython or a wheel needs the list to be made again.
- **LD5** The rule of #768 (each component has its own licence file) runs before these texts are added, so that a library's text cannot stand in for the component's own. Today no kept file has a name that the rule accepts, so the order is a second safeguard and no test depends on it.
- **LD7** `libgcc_s` stays, because rpds-py cannot load without it on Alpine. Whether naming the public source is enough for its licence, or FailSafe has to offer the source itself, is the owner's decision before a release. Two facts for it: the file was probably built with a cross-compiler kit that can apply its own patches, so the public tag may not be its exact source, and it also holds a few LGPL-2.1 files of the GNU C Library, which that licence allows to be passed on under the GPL.
- **LD6** The SBOM note is corrected. With F1 this changes all eight digests.

## Proof on the real inputs

All 31 pinned files were downloaded and match their sizes and digests. The builder on main gives all eight digests pinned today. The changed builder differs only by the added texts and `SBOM.cdx.json` (`out4-*.txt`: 13 texts on win32-x64, 12 on win32-arm64, 19 on each Linux target, 21 on each Alpine target, 16 on each macOS target). With the new digests pinned, all eight build offline and `validateRuntimeEntries` reports no problem.

## Phase 1: texts, loader and notices

### Affected Files

- `FailSafe/extension/scripts/embedded-runtime/compiled-in-licenses/` - NEW, 21 texts (added with `git add -f`, because `*.txt` is ignored)
- `FailSafe/extension/scripts/embedded-runtime/bundled-licenses.cjs` - NEW, 46 lines
- `FailSafe/extension/scripts/embedded-runtime/build-runtime.cjs` - three lines, 237 in all
- `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` - pins, lists, SBOM note, eight digests
- `.gitattributes` - LF for the texts, because their bytes are pinned
- `FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs` - the made-up lock has a list
- `FailSafe/extension/src/test/scripts/embeddedRuntimeCompiledIn.test.cjs` - NEW, four tests
- `FailSafe/extension/THIRD_PARTY_NOTICES.md` - a table in place of the list of missing texts
- `docs/FEATURE_INDEX.md` - FX1013

### Changes

- The runtimes hold 12 to 21 more text files. Users see no other difference. No changelog line: the runtime has not been in a release.

### Unit Tests

All four fail on today's code, because the loader does not exist, and pass with the change. The first and the fourth prove the change in the builder and the lock.

- `embeddedRuntimeCompiledIn.test.cjs`: a text ships unchanged and belongs to its component in the SBOM
- `embeddedRuntimeCompiledIn.test.cjs`: a missing text, a changed text and a family without a list stop the build
- `embeddedRuntimeCompiledIn.test.cjs`: a component without its own licence is refused although it has a library's text
- `embeddedRuntimeCompiledIn.test.cjs`: the lock gives each of the eight targets its texts, and every kept text is pinned and used

## Feature Inventory Touches

- FX1013 (modified) - test `src/test/scripts/embeddedRuntimeCompiledIn.test.cjs`

## Definition of Done

- **D1** Every library found has its text in each target that holds it, and is named in the notices.
- **D2** No sentence in the notices or the SBOM claims a text that does not ship.
- **D3** All eight builds give the pinned digests.
- **D4** The runtime tests pass, and the hosted checks are green before a merge.

## Left open

- For the owner: a GPL file ships on Alpine (LD7).
- #463 stays open: signing, the release block, a run on Windows and macOS, the probe of the new runtimes, an installed VS Code.
- A library that leaves no name in a stripped binary and is in none of these sources would be missed. Support routines of the C compilers are not listed. The sources of OpenSSL, SQLite, ncurses, the Rust libraries and the others were not searched for code that they borrowed.

## CI Commands

- node --test src/test/scripts/embeddedRuntimeCompiledIn.test.cjs
- node --test src/test/scripts/embeddedRuntimeBuild.test.cjs
