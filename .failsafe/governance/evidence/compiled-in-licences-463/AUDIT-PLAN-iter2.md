# AUDIT REPORT: every library found inside the runtime ships its licence text (#463), iteration 2

**Tribunal Date**: 2026-12-23T19:24Z (UTC)
**Target**:
- plan-compiled-in-licences-463.md, sha256 2fddc7362d967d87294bf7123b5489adcc5ab8f294476666a0577237a30b9e20
- full.patch, sha256 0b25659745933e906dc164d90570ff6055ec9d6f144d6b3eb64cf570c0c9b22f
**Baseline**: 652b35454c249b5fea134f7c6fd81d8175de37e6 (main)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the target; no person reviewed it
**Human oversight**: none on this verdict; the owner decides on publication

## VERDICT: VETO

## Summary

B1 and B2 of iteration 1 are closed: the three new texts are exact upstream copies, they ship on the right
targets under the right component, and all eight pinned digests reproduce offline. The code is unchanged apart
from one comment and is sound.

One more text is missing on all eight targets, and a row of the notices points readers to a file that does not
hold it. CPython 3.11 compiles in tiny_sha3 by Markku-Juhani O. Saarinen, under the MIT licence. Its licence is
a file of its own in the CPython sources (Modules/_sha3/LICENSE) and is not in Doc/license.rst, which the patch
uses for all code inside CPython's own sources. The name "tiny_sha3" stands in every one of the eight binaries.
The fix is texts, lists, one or two rows and new digests; no code changes.

## Checks run by the Judge (scripts and fetched texts in /tmp/judge/licences-463b-2)

| Check | Result |
|---|---|
| Both target digests; patch applies to 652b3545 | as given; clean (one harmless "blank line at EOF" warning, from the GCC text) |
| Patched builder, network blocked, pins enforced, eight targets | the eight pinned digests; validateRuntimeEntries reports no problem; every file equals the author's final-<target> |
| Texts per target | win32-x64 12, win32-arm64 11, Linux 18 and 18, Alpine 20 and 20, macOS 15 and 15, as the plan says |
| Six test files that use embeddedRuntimeFixtures.cjs under src/test/scripts | 45 of 45 pass (4, 4, 9, 20, 5, 3), none skipped |
| Loader against iteration 1 | only the header comment differs; build-runtime.cjs identical. 46 and 237 lines, 20 texts, 137872 bytes: as the plan says |
| B1: texts | GPL-3.0.txt and the exception text equal COPYING3 and COPYING.RUNTIME at tag releases/gcc-12.4.0 of the GCC mirror |
| B1: targets and owner | both texts and libgcc_s only on alpine-x64 and alpine-arm64, all under rpds-py; property failsafe:also-contains present |
| B1: facts | both files say "GCC: (GNU) 12.4.0"; the rpds module of both needs its libgcc_s |
| B2: text | Unicode-3.0.txt equals LICENSES/Unicode-3.0.txt at both Rust commits; ships on all eight |
| B2: owner | listed under cpython, the first component that needs it; correct, since unicodedata is in CPython on every target |
| Own search 1: every native file in all eight runtimes, by file header | CPython, rpds, yaml, two launchers, vcruntime (terms in LICENSE.txt), and libgcc_s on Alpine. Nothing else |
| Own search 2: every wheel's file list | no other .libs or .dylibs folder and no other native file; the plan's sentence is true |
| Own search 3: licence headers in all C sources of CPython v3.11.18, compared with Doc/license.rst and with the binaries | finding B1 below |
| Own search 4: Rust's REUSE.toml, crate paths in the rpds modules | only the Unicode tables differ from MIT or Apache-2.0 on these targets; every crate path found is named |
| Own search 5: headers in site-packages | attrs only; stdlib .py files ship as source with their headers |

## Findings

### Binding

**B1 (medium): tiny_sha3 is compiled into CPython on all eight targets, its MIT licence text ships nowhere, and the notices name a file that does not hold it.**
- Inside: Modules/_sha3/sha3module.c includes sha3.c of tiny_sha3 and sets the module's `implementation` to
  "tiny_sha3". That string is in python311.dll of both Windows targets and in bin/python3.11 of the other six.
  The function sha3_keccakf is named in those six; the Keccak constants are in both DLLs. The build description
  of python-build-standalone, one of the plan's sources, lists `_sha3` (extension-modules.yml, line 480).
- Licence: Modules/_sha3/LICENSE at v3.11.18, "The MIT License (MIT), Copyright (c) 2015 Markku-Juhani O.
  Saarinen". The notice "shall be included in all copies or substantial portions".
- Missing: no file of any of the eight runtimes holds the word "Saarinen". Doc/license.rst has no SHA-3 section.
- False statements: the row "Code that CPython's own sources incorporate" gives cpython-incorporated-software.rst
  as its text; LD2 says that this file "holds the notices for code inside CPython's own sources"; D1 is not met.
  The limit at the end of the notices does not cover it, because it speaks of a library that leaves no name in a
  binary and is in none of the sources.
- The same row is also too wide for three small notices in C files that are compiled in, which license.rst lacks:
  Python/getopt.c (David Gottner, 1992-1994, "in all copies") and Modules/_localemodule.c (Martin von Loewis) on
  all targets, Modules/_winapi.c (Fredrik Lundh, Secret Labs AB, Peter Astrand, 2004) on Windows.
- Smallest fix: (a) add Modules/_sha3/LICENSE of CPython v3.11.18 as `tiny_sha3.txt` to `compiledIn.cpython` for
  all four families, pin it, and give it a row (CPython, all, MIT). (b) Add one more text that holds the header
  notices of those three files word for word, in the same lists, or say in the notices that license.rst does not
  hold every notice in CPython's C files and name these three. (c) Correct LD2 and the counts; new digests for
  all eight targets.

### Non-binding
- N1: the JSON Schema metaschemas in jsonschema-specifications come from the JSON Schema project (BSD-3-Clause or
  AFL-3.0; the draft 2020-12 file is identical). AFL-3.0 allows distribution under another licence, so the
  component's MIT label can stand. The project's text would be a courtesy.
- N2: libgcc_s also holds soft-float files from the GNU C Library (LGPL-2.1-or-later with a linking permission).
  LGPL-2.1 lets a copy be passed on under the GPL, so the row can stand; mention it to the owner with LD7.
- N3: the notices say where "the source of that version" is, which is true. The build folder name (src_gcc) is
  that of a cross-compiler kit that can apply its own patches, so the tag may not be the exact source of the
  shipped file. The owner should know this when deciding LD7.
- N4: FX1013 says that no runtime "has been probed again". Only win32-x64 was ever probed there; "none of them
  has been probed" would be exact.

## Statements checked

- Notices: intro, table (except the row in B1), Alpine paragraph, "Linux means" and macOS paragraph: true. The
  libgcc_s row and paragraph claim no more than the files show, and make no claim that the duty is met.
- SBOM: both notes are true. The Alpine property stands in the SBOM of every target, and says "Alpine targets
  only", so it does not mislead.
- Plan: "Changes since iteration 1", LD7 and "Left open" tell the owner in plain words that a GPL file ships on
  Alpine and that the source question is theirs. LD4 and LD5 now state the limits of the loader honestly.
- FX1013: true, apart from N4.

## Not run

- No downloaded program was executed. No Windows or macOS program, probe step, whole VSIX build or hosted check;
  no full test suite; no plan lint. Iteration 1's attacks on the loader were not repeated, because its code did
  not change.
- gcc.gnu.org is not reachable from here; the tag was confirmed on the GCC mirror on GitHub.
- Searched by header text: CPython's C sources. Not searched file by file: the sources of OpenSSL, SQLite,
  ncurses, libedit, xz, expat, libffi and the Rust crates, for code that they take from others.
- This is a reading of licence terms by an AI subagent, not legal advice.

## Disposition

VETO, iteration 2. Return to the author for B1. The loader, the tests, the 20 texts and the rest of the table can
stay as they are. A third iteration needs the added text or texts, lists, rows, digests and plan only.
