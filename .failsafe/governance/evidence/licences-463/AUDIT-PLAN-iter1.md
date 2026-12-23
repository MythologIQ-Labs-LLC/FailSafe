# AUDIT REPORT: Windows runtimes carry the licence texts of PyYAML and distlib (#463), iteration 1

**Tribunal Date**: 2026-12-23T18:02Z (UTC)
**Target**:
- plan-licences-463.md, sha256 d21800b8bec0ac5c58a7ff93c7dbe8e71cd673eceec97426b3f33f6099cdb3c4
- full.patch, sha256 05936aee907b170a2c357d605d72bfe85a606389d081adae66071b17239780b6
**Baseline**: ff6f79b6d721fbb92089a6bc3f45bf8b1e4937bd (main)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the target; no person reviewed it
**Human oversight**: none on this verdict; the owner decides on publication

## VERDICT: VETO

## Summary

The code, the pins and the tests are right. Every digest was reproduced and the refusal rule held against
all ten parts of each real target checked. The veto is about the words only. The change corrects a false
licence statement, and the replacement is still incomplete in two places that the binaries show:
ncurses is built into the Linux x64 interpreter and is not named, and the shipped SBOM keeps the claim
that the plan proves false, with no word about it in the plan or the notices. Both are fixed by text;
no digest, code or test has to change.

## Checks run by the Judge (own copies under /tmp/judge/licences-463)

| Check | Result |
|---|---|
| 16 inputs against the lock (name, size, sha256) | 16 of 16 match, no other file |
| Unpatched builder, offline, network call disabled | win32-x64 dda0dcc4..., win32-arm64 98ecea0e..., linux-x64 773bc882..., all equal to today's pins |
| Patched builder, same | win32-x64 4b5d4b84..., win32-arm64 4d43cc2d..., linux-x64 773bc882..., all equal to the new pins; validateRuntimeEntries: no problem |
| Tree comparison | x64: licenses/distlib-LICENSE.txt added, SBOM changed. arm64: the same and yaml/LICENSE added. linux-x64: identical. MANIFEST.json differs as it must |
| Text digests | yaml/LICENSE 8d3928f9...; distlib text 808e10c8...; both unchanged from their source |
| New tests on the unpatched builder (with the new fixtures) | 4 of 4 fail |
| New tests, embeddedRuntimeBuild, validateVsix*.cjs, probeRuntime, releaseRuntimeGates on the patch | 53 of 53 pass |
| src/test/qorlogic/embeddedRuntime* after tsc | 10 of 10 pass |
| validateVsixSize and packageAllTargetsRuntime (mocha) | 12 of 12 pass |
| Today's embeddedRuntimeBuild test with the new fixtures on the unpatched builder | 9 of 9 pass |
| Rule on real inputs: licence files of one part removed in memory, all parts, three targets | each refused with the part's name; only the POSIX launchers accepted, as designed |
| Rule on fixtures, 19 cases | absent, empty, NOTICE only, a folder named LICENSE: refused. LICENSE.txt, LICENCE, LICENSE.MIT, COPYING: accepted. Wrong acceptances: see N1 |
| Six mutations of the patched builder | five caught, one not (N2) |
| Consumers of the new paths | validate-vsix rules, SBOM check, guardrail patterns and the packaged verifier accept them; vsce's own file listing with the packaging ignore rules takes all 1324 files of win32-arm64 |
| Repository limits, runner coverage, citation parity, plan lints | 234, 71 and 99 lines; functions and nesting within limits; no lint finding |
| Release block | present in four jobs of release.yml, not touched |

Truth of the changed sentences:
- True: both archives' LICENSE.txt ship unchanged at the paths named. On Windows the file also has the
  Microsoft and bzip2 terms (and Tcl/Tk terms, which concern files that do not ship). On Linux x64 it has none.
- True for Windows: zlib (in python311.dll), liblzma and libmpdec are built in and have no text. bzip2 1.0.8
  has one. No expat, OpenSSL, SQLite or libffi ships there.
- True for Linux x64: each of the ten libraries named is in bin/python3.11 (symbols read with nm).
- Not true: that the missing ones are named in that section. See B1.
- True: the PyYAML and distlib sentences, and FX1013's digest, probe and difference statements.

## Findings

### B1 (binding, medium): ncurses is built into the Linux x64 interpreter and is not named
`bin/python3.11` holds `ncurses 6.5.20240427`, `initscr`, `setupterm`, `new_panel` and 215 `_nc_` symbols, and
the built-in modules `_curses` and `_curses_panel`. No ncurses licence text ships and none is in the archive.
The new notice says in its first paragraph that the libraries without a text are "named in that section", and
LD3 says "The notices name them". For ncurses both are false, and this list is what the follow-up on #463
will be worked from. Nothing in the build would notice the omission.
Smallest fix: in THIRD_PARTY_NOTICES.md add "ncurses" to the Linux x64 list, and change "named in that
section" to "those found so far are named in that section".

### B2 (binding, low): the shipped SBOM still makes the claim of F4, and nobody says so
`runtime-lock.json` `components.cpython.properties` puts `failsafe:license-file = "LICENSE.txt (CPython and
bundled-library notices)"` into `SBOM.cdx.json` of every target. That is the statement F4 proves false; on
Linux x64 the file has no such notice at all. The patch edits this lock file, and the notices send the reader
to that SBOM, so the package would contradict itself. LD3 says F4 "is corrected in words", without this place.
Smallest fix: no lock change now (it would move all eight digests, and five cannot be rebuilt from the inputs
at hand). Say it in the plan (LD3 and Left open) and add one sentence to the CPython section of the notices,
for example: "The SBOM's note that this file includes the bundled-library notices is not yet corrected."

### Non-binding
- N1: the rule accepts a file of only whitespace, a code file such as `LICENSES.py`, a licence of a vendored
  sub-package, or any member named by `distlib.licenseMember` (METADATA was accepted). All inputs are pinned
  by digest and none of the three real targets relies on this.
- N2: no test covers "the POSIX launchers are left out of the rule only on POSIX": removing the
  `family !== "windows"` condition breaks no test (the separate check on the distlib member still refuses).
- N3: a lower-case `license.txt`, an `UNLICENSE` or a NOTICE-only part would be refused. Fails closed.
- N4: FX1013's "refuses a part without a licence text" does not repeat LD2's limit (libraries inside CPython
  are not seen), and only the win32-x64 package is said to be unprobed; the new win32-arm64 one is too.
- N5: rpds-py's own licence ships, but its wheel's SBOM lists built-in Rust crates (pyo3, triomphe, archery,
  rpds and others) whose texts do not ship. CPython's own sources also hold third-party code that its
  documentation, not its LICENSE file, credits. Worth a line on #463 before a release.

## Not run

- No downloaded program was executed. No Windows program, probe step, full VSIX build or hosted check.
- The other five targets: their archives and wheels are not here. Their CPython licence file is a required
  archive member, and the pure wheels are the ones checked; only their rpds-py and PyYAML wheels are unread
  by the rule. A wheel without a licence file would stop that build with the reason named.
- The full test suite, by instruction. No network was used.

## Disposition

VETO, iteration 1. Fix B1 and B2 in the notices and the plan and submit again. No code, test or digest has
to change, so the build and test results above can be carried forward if the other hunks stay byte-identical.
Ledger and gate entries are written at integration and are not a finding.
