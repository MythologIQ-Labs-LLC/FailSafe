# AUDIT REPORT: Windows runtimes carry the licence texts of PyYAML and distlib (#463), iteration 3

**Tribunal Date**: 2026-12-23T18:09Z (UTC)
**Target**:
- plan-licences-463.md, sha256 edb624a914b279c365de0e82dc6bd12e10bfbe1857cf31d74188759c117a019e
- full.patch, sha256 bc769d038bccdd46e33c3facb6766428f81053213ecb9babfc0d17130a013a13
**Baseline**: ff6f79b6d721fbb92089a6bc3f45bf8b1e4937bd (main)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the target; no person reviewed it
**Human oversight**: none on this verdict; the owner decides on publication

## VERDICT: PASS

## Summary

Only wording changed since iteration 1. The four code, lock, fixture and test sections are byte-identical, so
the earlier build and test results carry over. B1, B2 and B3 are closed at their cause: one section of the
notices holds the missing texts, says that it is not complete, and no longer sends the reader to another list
as if that were whole. Each changed sentence was checked against the real files; none was found false in a way
that would mislead a user or a maintainer. Six wording notes are non-binding.

## Checks run by the Judge (scripts under /tmp/judge/licences-463-3)

| Check | Result |
|---|---|
| Both target digests | as given |
| Patch sections of iterations 1, 2 and 3 | build-runtime.cjs, runtime-lock.json, embeddedRuntimeFixtures.cjs and embeddedRuntimeLicenses.test.cjs byte-identical in all three; only THIRD_PARTY_NOTICES.md and docs/FEATURE_INDEX.md differ |
| Patch applies to ff6f79b6 | yes, no whitespace error; six files |
| MANIFEST.json of final-win32-x64 and final-win32-arm64 | 4b5d4b84... and 4d43cc2d..., equal to the new pins in the patched lock |
| "Each one's own license text ships with it" | true in the three built runtimes: a licence file for every component, distlib on both Windows targets, yaml/LICENSE on win32-arm64 |
| "lists every runtime file" (SBOM) | true but for SBOM.cdx.json and MANIFEST.json themselves (sentence older than this change) |
| CPython LICENSE.txt | Windows, both: bzip2, Microsoft and Tcl/Tk terms. Linux x64: none, and none of the libraries listed is mentioned |
| CPython on Windows | zlib in python311.dll, liblzma in _lzma.pyd, mpdecimal in _decimal.pyd, bzip2 in _bz2.pyd; both targets |
| CPython on Linux x64 | code symbols of all eleven libraries named are in bin/python3.11 |
| rpds-py | the three binaries hold paths of library/std, core and alloc and of hashbrown and rustc-demangle (Linux also gimli, addr2line, miniz_oxide); none of these is in the wheel's SBOM, while pyo3, rpds, triomphe, smallvec and once_cell are. "Lists only some of them" is true |
| PyYAML | libyaml is in _yaml on win32-x64 and Linux x64; win32-arm64 has no _yaml. True |
| failsafe:license-file | same value in all three built SBOMs; it comes from the part of the lock that all targets share, so it is in all eight |
| "To be added before a release" | the release block is in four jobs of release.yml at the baseline, and the patch does not touch it |
| Counts in the plan | 234, 71 and 99 lines; eight targets, five of them unread; four tests |
| Missing texts not in the pinned archives (LD3) | true: no licence file of a listed library in the 16 inputs |

## Findings

### Earlier iterations
- B1 closed: ncurses is named, and the list says of itself that it is not complete.
- B2 closed: the notices, LD3 and Left open say that the SBOM note is wrong and not corrected.
- B3 closed: the notices name the Rust standard library and say that the wheel's SBOM lists only some.
- N6 to N9 of iteration 2 are taken by the new section and the rewritten "Left open".

### Binding
None.

### Non-binding
- N11: "That is wrong, except for bzip2 on Windows" leaves out that the Windows file also has the Microsoft
  terms. The CPython section of the same notices says so, so nobody is misled.
- N12: FX1013 says of libraries compiled into a component that their "texts are still missing". The bzip2 text
  on Windows is there. The notices have it right with "mostly", and FX1013 points to them.
- N13: "The files for the other five targets have not been read" means the CPython archives and the compiled
  wheels, as the plan says. The pure wheels are shared by all targets and were read.
- N14: the plan calls a list that read as complete the cause of all three findings. For B2 it was a wrong claim
  in the SBOM.
- N15: the plan's non_goals name only the libraries built into CPython; those in rpds-py and PyYAML are left
  open too, as "Left open" says.
- N16: third-party sources that CPython itself carries (N5 of iteration 1) are not in the new list. It says it is
  incomplete, but this group is known already and is worth a line on #463.
- N1 to N3 of iteration 1 and N10 of iteration 2 stay as they were.

## Limits and Left open of the plan

Honest: three targets built, five unread, both new Windows runtimes unprobed, the release block kept, #463 open.

## Not run

- No downloaded program was executed. No Windows program, probe step, VSIX build or hosted check.
- By instruction, not repeated: builds, tests and mutations of iterations 1 and 2. They carry over because the
  code sections are identical.
- The five other targets: their archives and compiled wheels are not here. That their digests stay correct
  follows from the unchanged pins and the code, not from a build.
- The search for libraries uses symbols and strings; small copied sources can stay unseen in the stripped
  Windows files.

## Disposition

PASS, iteration 3, for exactly the two digests above. The patch is applied unchanged. Ledger and gate entries are
written at integration. Hosted checks must be green before a merge (D4), and publication is the owner's decision.
