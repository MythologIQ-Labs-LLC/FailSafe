# AUDIT REPORT: every library found inside the runtime ships its licence text (#463), iteration 3

**Tribunal Date**: 2026-12-23T19:31Z (UTC)
**Target**:
- plan-compiled-in-licences-463.md, sha256 b97a373dc93d9d40291c4ce90be15329d192c8d3c4f599a1c7e7a80d51bdb721
- full.patch, sha256 be963327a2df312b8ea4589adc0771e045ac8fea9fcf55364bf948bbdb5b1712
**Baseline**: 652b35454c249b5fea134f7c6fd81d8175de37e6 (main)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the target; no person reviewed it
**Human oversight**: none on this verdict; the owner decides on publication

## VERDICT: PASS

## Summary

B1 of iteration 2 is closed. The new text `cpython-source-notices.txt` holds tiny_sha3's MIT licence and twelve
more notices from CPython's own sources, ships on all eight targets, and equals its sources apart from spaces at
line ends. A wider search of my own found no other notice with terms that require reproduction in a shipped
runtime. No code changed. All eight pinned digests reproduce offline. The points left are small and are not
binding.

## Checks run by the Judge (scripts in /tmp/judge/licences-463b-3)

| Check | Result |
|---|---|
| Both target digests; patch applies to 652b3545 | as given; clean (one harmless "blank line at EOF" warning, from the GCC text) |
| Difference from iteration 2, file by file | one new file (`cpython-source-notices.txt`); three changed files: `THIRD_PARTY_NOTICES.md` (one table cell, one sentence), `runtime-lock.json` (one pin, one name in each of four lists, eight digests), `docs/FEATURE_INDEX.md` (one row). Both .cjs builder files, both test files, `.gitattributes` and the other 20 texts are byte-identical |
| Patched builder, network functions blocked, pins and fixture check on, eight targets | the eight pinned digests; validateRuntimeEntries reports no problem; every file equals the author's final-<target> |
| Texts per target | win32-x64 13, win32-arm64 12, Linux 19 and 19, Alpine 21 and 21, macOS 16 and 16, as the plan says; each equals the repository file |
| Table in the notices against the lists in the lock, by script | equal for every text, component and target |
| Six test files that use embeddedRuntimeFixtures.cjs under src/test/scripts | 45 of 45 pass (4, 3, 20, 9, 5, 4), none skipped |
| Plan's figures | 21 texts, 157594 bytes, 46 and 237 lines: right |
| Notices word for word | all 13 blocks compared with my own copies from tag v3.11.18: equal apart from spaces at line ends; each is the whole comment or file |
| `tiny_sha3` in the binaries | in all eight; all eight now ship the Saarinen notice, listed under cpython in the SBOM |

### The search behind B1

I made my own file set from CPython's build files, the author's list, the source names in the build description of
python-build-standalone, and every `#include` followed to its end. That gave 742 files at tag v3.11.18, about 140
more than the author's set (115 of them generated argument-parsing headers). I searched it for "copyright", "(c)"
with a year, "licence", "permission", "all rights", "public domain", and words for borrowed code, and compared
each line with every shipped text.

- All files the author fetched equal mine.
- The extra files hold no new notice, with one exception that is not compiled in: `Modules/_ctypes/darwin/
  dlfcn_simple.c` (Peter O'Gorman, MIT). python-build-standalone names it for macOS, but CPython's build files do
  not, so the author's search missed it. Its code stands inside `#ifdef CTYPES_DARWIN_DLFCN`, which is set only for
  a minimum of macOS 10.2 or older. The targets need 10.15 and 11.0. No symbol of it is in either macOS binary. No
  text is needed.
- `PC/winsound.c` (Toby Dickenson) and `Modules/_tkinter.c` have notices, but these modules are not shipped.
  `Modules/addrinfo.h` (WIDE Project) has the terms that license.rst already gives.
- The rest are files under the PSF's contributor agreement, or public domain.

## Findings

### Binding

None.

### Non-binding

- N1: `Modules/ossaudiodev.c` is compiled into linux-x64 and linux-arm64. Its header says "(c) 2000 Peter Bosch",
  "(c) 2002 Gregory P. Ward" and "(c) 2002 Python Software Foundation", each "All Rights Reserved", and no
  shipped text has the first two names. The collector looks for the word "copyright", so it passed over this
  file. The header gives no terms and asks for no reproduction; CPython distributes the file under its own
  licence, which ships. The plan's "Thirteen notices" is right for notices with terms or a dedication, not for
  every ownership line. Add the header the next time the digests change.
- N2: `Modules/_sqlite/microprotocols.c` (Federico Di Gregorio, on Linux and macOS) shares the terms of
  `module.c` but not the holder, so "a single file stands for them" loses one name. The terms bind source copies
  only. The same goes for `pyexpatns.h` (ActiveState, MIT), which holds only #define lines. Same remedy as N1.
- N3: "593 files" counts 592 C and header files and the text file `Modules/_sha3/LICENSE`.
- N4: the search itself is not kept as a script. `notices.py` only collects from thirteen named files, so a later
  version of CPython needs the search to be made by hand again. LD4 says that the list must be made again.

## Statements checked

- Notices: the changed row and the new last sentence are true. The sentence limits itself to CPython and says
  that the other libraries' sources were not searched. The libgcc_s row and paragraph are unchanged; they name
  the public source of that version and do not claim that the licence duty is met.
- SBOM notes: unchanged and true.
- FX1013: true. The win32-x64 build gives a4bfcfdd..., and "none of the new ones has been probed" corrects N4 of
  iteration 2.
- Plan: "Changes since iteration 2", LD2, the proof section and "Left open" are true, apart from the small
  points in N1 to N3. LD7 tells the owner in plain words that a GPL file ships on Alpine, that the public tag may
  not be its exact source, that it holds LGPL-2.1 files, and that the source question is theirs before a release.

## Not run

- No downloaded program was executed. No Windows or macOS program, probe step, whole VSIX build or hosted check;
  no full test suite; no plan lint.
- Not repeated, because the files did not change: attacks on the loader (iteration 1), and the comparison of the
  other 20 texts with their upstream sources and the search of the wheels (iteration 2),
  and the make-up of libgcc_s (iteration 2, N2 and N3), on which LD7's two facts rest.
- Not searched for code that they take from others: the sources of OpenSSL, SQLite, ncurses, libedit, xz, expat,
  libffi and the Rust crates. The notices and the plan say so.
- Patches that python-build-standalone applies to CPython were not read; they are not among the local inputs.
- This is a reading of licence terms by an AI subagent, not legal advice.

## Disposition

PASS, iteration 3. The patch may be applied unchanged. For the owner before a release: the source question for
libgcc_s (LD7).
