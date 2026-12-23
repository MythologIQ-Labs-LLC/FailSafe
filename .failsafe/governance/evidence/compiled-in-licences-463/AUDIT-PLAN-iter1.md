# AUDIT REPORT: every library compiled into the runtime ships its licence text (#463), iteration 1

**Tribunal Date**: 2026-12-23T19:16Z (UTC)
**Target**:
- plan-compiled-in-licences-463.md, sha256 dc6ede9f2a52358b2f70cc25f7941b005347d2771565136b8fe85d6b0d87e9ae
- full.patch, sha256 8cce848caf9fc20c022df0769b3521216a0f6d42eea1bfe963100175f38f1fb0
**Baseline**: 652b35454c249b5fea134f7c6fd81d8175de37e6 (main)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the target; no person reviewed it
**Human oversight**: none on this verdict; the owner decides on publication

## VERDICT: VETO

## Summary

The loader, the lock and the builds are right: all sixteen digests reproduce, the 17 texts are exact upstream
copies, and every row of the table holds against the binaries. The list is not complete, though, and the patch
removes the sentence that said so. Two third-party works ship with no licence text and no mention:
GCC's libgcc_s on both Alpine targets (GPL-3.0-or-later with the GCC Runtime Library Exception), and the
Unicode tables inside Rust's core library on all eight targets (Unicode-3.0). Both fixes are lists and texts;
bundled-licenses.cjs needs no change.

## Checks run by the Judge (scripts in /tmp/judge/licences-463b)

| Check | Result |
|---|---|
| Both target digests; patch applies to 652b3545 | as given; clean |
| 31 input files against digest and size in the lock | 31 of 31 |
| Unpatched builder, network blocked | the eight digests pinned on main |
| Patched builder, network blocked, pins enforced | the eight new pins; validateRuntimeEntries reports no problem on any |
| File differences, byte by byte | only added files in licenses/compiled-in/ (11, 10, 17, 17, 17, 17, 14, 14), SBOM.cdx.json and MANIFEST.json; nothing removed. The SBOM differs only by the texts and the note |
| The author's runtime-digests.cjs | read; sound. The numbers above come from the Judge's own script (cmp.cjs) |
| New tests on the baseline | the file fails to load (module missing). With the loader added but the old builder, tests 1 and 4 fail |
| New tests with the patch | 4 of 4 |
| Every other test that uses embeddedRuntimeFixtures.cjs, after tsc; releaseWorkflow; validateVsixTargetBinding | all pass, 1 skipped (pythonResolution.adversarial) |
| Texts against upstream at the named tags | all 16 fetched copies identical (python-build-standalone, CPython, libyaml, rpds, archery, memchr 2.7.6 and 2.8.3, compiler-builtins at both Rust commits); Apache-2.0.txt has the digest that the lock already pins |
| CPython on Linux and Alpine (symbols) | all eleven libraries present; no Tcl/Tk, X11, Berkeley DB, zstd or libatomic code; musl is not inside (dynamic) |
| CPython on macOS (load commands, binds) | system zlib, libedit, ncurses and panel; libuuid, expat, libffi, SQLite, OpenSSL, bzip2, liblzma, mpdecimal inside |
| CPython on Windows | _bz2, _lzma, _decimal (CPython's own libmpdec) and zlib in python311.dll; no expat, OpenSSL, libffi, SQLite or libuuid |
| rpds-py | every crate named is in at least one binary; foldhash (Zlib) is in Rust's lock file but not in the code: std turns the feature off |
| MIT or Apache-2.0 crates used under Apache-2.0 | allowed, the choice is the recipient's. The Apache text must ship and does; a NOTICE file must ship if upstream has one. None has one (13 projects and Rust, NOTICE and NOTICE.txt all 404) |
| Attacks on the loader | unknown family, missing, changed, empty, swapped, CRLF, unpinned and out-of-folder names all refused; a dropped component or emptied list is caught by the pinned manifest digest; nothing written |
| Windows checkout with core.autocrlf=true | the 17 texts keep LF and match |
| Packaging | vsce file list holds all runtime files of alpine-x64, the 17 texts and the notices; no guardrail pattern matches; longest path unchanged (117 or 128 characters); 97 KB more |
| Callers and consumers | package-target.cjs is the only script that calls buildRuntime and passes the whole lock; the extension reads the manifest, not the SBOM note |
| Limits and plan_test_lint | 45 and 237 lines, functions under 40; lint exit 0 |

## Findings

### Binding

**B1 (high): GCC's libgcc_s ships on alpine-x64 and alpine-arm64 with no licence text and is named nowhere.**
- The musllinux rpds-py wheels carry `rpds_py.libs/libgcc_s-f685abf1.so.1` (538513 bytes) and
  `libgcc_s-0bf60adc.so.1` (529921 bytes), built by GCC 12.4.0. Both are in the built runtimes, and
  rpds.cpython-311-*-linux-musl.so needs them.
- Its sources are GPL version 3 or later with the GCC Runtime Library Exception 3.1. The exception covers a
  program combined with the library. This is the library itself, as its own file, so the GPL text, the exception
  text and the source terms apply.
- The records mislead: the SBOM puts the file under rpds-py with licence MIT. The notices say that the texts of
  the libraries ship and that only "small support routines that a compiler adds" are not listed. A separate
  half-megabyte library is not that, and the plan's "Support routines of the C compilers are not listed" does
  not tell the owner that a GPL file ships.
- Main has the same file, but main's notices say that the list is incomplete and that the Alpine files were not
  read. This patch removes both sentences. The plan says all wheels with compiled code were searched; the
  author's extracted folder holds only the rpds module, not `rpds_py.libs`.
- Smallest fix: add the GPL-3.0 and GCC Runtime Library Exception texts (COPYING3 and COPYING.RUNTIME at GCC
  12.4.0) to `compiledIn["rpds-py"]["linux-musl"]` and pin them; add a row for libgcc_s (Alpine only, a separate
  file) that says where the matching source is; correct the plan; new digests for the two Alpine targets. Tell
  the owner in plain words that a GPL file ships on Alpine and that the source duty is theirs to decide. A
  property on rpds-py in the lock can correct the SBOM.

**B2 (medium): the Unicode tables in Rust's core library are under Unicode-3.0, and that text ships nowhere.**
- Rust's REUSE.toml, at both commits named in the binaries, gives library/core/src/unicode/unicode_data.rs
  "1991-2024 Unicode, Inc." and "Unicode-3.0", not MIT or Apache-2.0. The COPYRIGHT file that the author fetched
  points to it.
- The tables are in the rpds module of all eight targets: symbols core::unicode::unicode_data::* in the six
  Linux, Alpine and macOS files, and the same bytes (for example the 1461-byte cn_planes_0_3 table) in both
  Windows files.
- The licence asks that its notice appear with all copies or in the documentation. No kept text holds it, and
  the table gives the Rust standard library as Apache-2.0 only. D1 is therefore not met on any target.
- Smallest fix: add LICENSES/Unicode-3.0.txt from the Rust repository to `compiledIn["rpds-py"]` for all four
  families, one table row, and new digests for all eight targets.

### Non-binding
- N1: adler2 (0BSD, MIT or Apache-2.0) is compiled into the four Linux and Alpine rpds files through miniz_oxide
  and is not named. The Apache text covers it; name it in the row.
- N2: test 3 passes also when compiledInEntries is moved before requireLicenses, because no kept file name looks
  like a licence file name. It does not guard LD5; the property holds today by both means.
- N3: the loader does not notice a component missing from `compiledIn`, an empty list or an unused file in the
  folder. The manifest digest or test 4 does.
- N4: CPython's own Unicode tables (unicodedata) have no notice in CPython's documents either. The text for B2
  would serve them too; say so in the row.
- N5: the plan says that the tests fail today because the loader does not exist. True, but only tests 1 and 4
  prove the change in the builder.

## Not run

- No downloaded program was executed. No Windows or macOS program, probe step, whole VSIX build or hosted check.
- The full test suite. Other plan lints than plan_test_lint.
- gnu.org is not reachable from here; the exception and a libgcc source header were read from the GCC mirror on
  GitHub at tag gcc-12.4.0.
- This is a reading of licence terms by an AI subagent, not legal advice. Libraries that leave no name in a
  stripped Windows file can still be missed.

## Disposition

VETO, iteration 1. Return to the author for B1 and B2; loader, tests and the existing 17 texts can stay as they
are. A second iteration needs the changed lists, texts, digests, notices and plan.
