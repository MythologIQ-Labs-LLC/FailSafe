# AUDIT REPORT: Windows runtimes carry the licence texts of PyYAML and distlib (#463), iteration 2

**Tribunal Date**: 2026-12-23T18:09Z (UTC)
**Target**:
- plan-licences-463.md, sha256 8e22da0bf79952678ade3b30d36e6fffc414f712884841f058ccc9cb287ef790
- full.patch, sha256 54cf949ae7be5985628f4647e3452610dc149736c07a661b1e97314c7d0a5e67
**Baseline**: ff6f79b6d721fbb92089a6bc3f45bf8b1e4937bd (main)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the target; no person reviewed it
**Human oversight**: none on this verdict; the owner decides on publication

## VERDICT: VETO

## Summary

B1 and B2 of iteration 1 are closed. The code, lock, fixtures and tests are byte-identical to iteration 1,
so its build and test results carry over, and the build and tests repeated here agree. The veto is for one
sentence that is new in this iteration. It says that the Rust libraries compiled into rpds-py are the ones
its wheel's own SBOM lists. The binaries of all three targets hold Rust code that this SBOM does not list.
The fix is a few words; no code, digest or test changes.

## Checks run by the Judge (own copy under /tmp/judge/licences-463-2)

| Check | Result |
|---|---|
| Both target digests | as given |
| Patch sections of iteration 1 against iteration 2 | build-runtime.cjs, runtime-lock.json, embeddedRuntimeFixtures.cjs and embeddedRuntimeLicenses.test.cjs byte-identical; only THIRD_PARTY_NOTICES.md and docs/FEATURE_INDEX.md differ |
| Patch applies to ff6f79b6 | yes, no whitespace error |
| embeddedRuntimeLicenses.test.cjs | 4 of 4 pass |
| win32-arm64 build, offline, network call disabled | 4d43cc2d..., equal to the pin; 1324 files; validateRuntimeEntries: no problem; tree identical to final-win32-arm64 |
| Licence texts against their source | CPython LICENSE.txt (three archives), distlib text and yaml/LICENSE (8d3928f9...) all unchanged |
| Terms in the CPython file | Windows, both: Microsoft, bzip2 1.0.8, Tcl/Tk. Linux x64: none |
| SBOM property failsafe:license-file | "LICENSE.txt (CPython and bundled-library notices)" in all three built SBOMs, so the new bullet is true |

Built-in libraries, searched again by symbols (Linux x64 python3.11 is not stripped of them) and strings:
- Linux x64 interpreter: zlib, bzip2, liblzma, libffi, expat, mpdecimal, OpenSSL, SQLite, libedit, ncurses
  (with panel) and libuuid. All eleven are named. No Berkeley DB, gdbm, Tcl/Tk, X11, zstd, libintl or
  separate allocator found.
- Windows interpreter, x64 and arm64: zlib (in python311.dll), liblzma, mpdecimal and bzip2. All named or
  covered by a text. No expat, libffi, OpenSSL, SQLite or ncurses code found.
- PyYAML: libyaml is in _yaml on win32-x64 and Linux x64 (104 yaml_ functions there); none on win32-arm64. True.
- rpds-py: see B3.

## Findings

### Iteration 1
- B1 closed: ncurses is named, and the opening says "those found so far", as does LD3.
- B2 closed: the notices, F4, LD3 and Left open state the wrong SBOM note. No other shipped file repeats it.

### B3 (binding, low): the rpds-py SBOM does not list all the Rust libraries compiled into rpds-py
The new sentence is: "Not included yet: the license texts of the Rust libraries compiled into rpds-py, which
its wheel's own SBOM lists". That SBOM lists 17 crates (pyo3, rpds, archery, triomphe, smallvec, once_cell,
libc and others). It does not list the Rust standard library or the crates built into it:
- win32-x64 and win32-arm64 rpds*.pyd: paths of library\std, library\core and library\alloc, and
  rust/deps\hashbrown-0.17.1 and rust/deps\rustc-demangle-0.1.27.
- Linux x64 rpds*.so: rust/deps/gimli-0.34.0, hashbrown-0.17.1, miniz_oxide-0.9.1, rustc-demangle-0.1.28,
  also addr2line-0.27.1; 206 code symbols of these five.
- A search for these names in the SBOM of each of the three wheels gives no hit.

Why it matters: this is the same fault as B1. The sentence sends the reader to a list and says it is the
list. Whoever adds the missing texts from it for #463 will leave these out and believe the work complete.
"Those found so far" in the opening limits what the notices name; it does not make this statement about the
SBOM true. It also breaks the plan's own D3.

Smallest fix, in THIRD_PARTY_NOTICES.md, replacing the two "Not included yet" lines under Python packages:

    Not included yet: the license texts of the Rust code compiled into rpds-py (the crates that its
    wheel's own SBOM lists, and the Rust standard library with the crates built into it, which that
    SBOM does not list) and of libyaml, which is compiled into PyYAML on win32-x64 and Linux x64. The
    wheels for the other Linux targets and for macOS have not been checked.

In the plan, add the Rust standard library to the N5 line under "Changes since iteration 1" and to
"Left open".

### Non-binding
- N6: libyaml is said to be in PyYAML "on win32-x64 and Linux x64". The lock pins compiled PyYAML wheels for
  the five other targets too, and nothing there says they are unread. The last sentence of the B3 fix covers it.
- N7: "still to be added before a release" stands only in the CPython section, not beside rpds-py and libyaml.
- N8: "this file" in the SBOM bullet can be read as the notices or the SBOM; "the CPython license file" is clear.
- N9: the plan's Left open misses a comma after "(F4)", and "have not been read" there names the archives only,
  not the wheels.
- N10: FX1013's "refuses a component without a licence file" does not name the POSIX launcher exception (LD2 does).
- N1 to N3 of iteration 1 stay as they were; the plan's reason for leaving them is sound.

## Limits and Left open of the plan

Honest, apart from B3 and N9: three targets built, five unread, both new Windows runtimes unprobed, the release
block kept and #463 open. "Together they move all eight digests" is right, since every target ships rpds-py,
CPython and the SBOM note.

## Not run

- No downloaded program was executed. No Windows program, probe step, VSIX build or hosted check.
- The five other targets: their archives and wheels are not here.
- By instruction, not repeated: the win32-x64 and linux-x64 builds, the wider tests and the mutations of
  iteration 1. They carry over because the code sections are identical.
- The search for built-in libraries uses symbols and strings; on the stripped Windows files small copied
  sources can stay unseen. Third-party code inside CPython's own sources was not inventoried (N5, iteration 1).

## Disposition

VETO, iteration 2. Correct the one sentence and the two plan lines and submit again. If the four code sections
stay byte-identical, no build or test has to be repeated. Ledger and gate entries are written at integration
and are not a finding.
