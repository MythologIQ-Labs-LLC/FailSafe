# AUDIT REPORT: plan-skills-b417-468, iteration 2

**Tribunal Date**: 2026-12-23 04:45 UTC
**Target**: `.failsafe/governance/plans/plan-skills-b417-468.md`, sha256 `ea7a07a86bb33dfa7d948386d865fecc4c1bd8dd9850698aa4d08558b7f548ec`
**Patch passed**: `/tmp/lanes/skills-b417-468/iter2/full.patch`, sha256 `6979c61da4cba51ae36fa4a7c5e48482c01a2594f583838a727080d871894057`. It equals `phase1.patch` (`2051ebb5dc80f2b57355709aa7b89a937b90c65170a5563366368972af6758dd`) followed by `phase2.patch` (`9b8bdb4264a31962c4b849ae74c6c0fa0da6963979ecec298aef9d323c18a454`, the same bytes as in iteration 1).
**Baseline**: `9736a2cc78548b2631885e54a22f2f2eb68f2b15`
**Risk Grade**: L3, confirmed. Both paths can destroy a user's files without a way back, and one is a recursive delete.
**Auditor**: a fresh-context AI subagent that wrote none of the plan or patch; no person reviewed it
**Human oversight**: none for this verdict; merge and release decisions stay with the owner's process

## VERDICT: PASS

## Summary

The blocking finding of iteration 1 is closed at its cause. On nearly full real volumes the unpatched code lost files and the patched code lost none. The exact path comparison did not refuse a normal install in any simulated Windows or macOS spelling, nor through a real link. `source-changed` refused only when the file really got shorter. The new tests are red on today's code and each caught the wrong fixes tried against it. What remains is one inexact sentence in the contract and two notes; none of them blocks.

## Checks run

- Two fresh clones at the baseline, one with the patch: it applies cleanly, both compile, 23 files changed, all named in the plan.
- Phase 1 suites: 259 tests, 184 pass, 0 fail, 75 skipped (mostly Windows vectors). Phase 2 suites: 87 passing, 7 pending. Documents and indexes, cited lines included: 128 pass. Install card, confirmation and readiness suites: 48 and 4 pass.
- Red on the baseline build: U1, U2, U3, U5 to U10 and T2.17 (b) fail, U4 passes, as claimed.
- ESLint on the changed files: 2 errors, both in `install-skills-card.js` (`document`, `window`) and both there on the baseline too. The patch adds none.
- Five plan lints: exit 0.
- Seven mutants, each caught: no write loop (U6, U8), a zero write accepted (U6), a write error reported as success (U6, U8), a short read accepted (U7), folded comparison (U10), no duplicate check (U2, U3, U6, U7, U8), no second `MAX_FILES` check (U9).

## Attacks

**Full disk, repeated and widened.** Real mounts of 16 MiB: ext4 with 1 KiB blocks, ext4 with 4 KiB blocks and inline data, tmpfs. 108 runs each: own files of 30,000 to 3,000,000 bytes, listed in a receipt or not, with the free space swept around the file size. Each run installs under pressure, then restores under pressure.

| Volume | Build | Files lost by the install | Files damaged by Restore |
|---|---|---|---|
| ext4 1 KiB | baseline | 82 | 6 |
| ext4 1 KiB | patched | 0 | 0 |
| ext4 4 KiB, inline | baseline | 69 | 9 |
| ext4 4 KiB, inline | patched | 0 | 0 |
| tmpfs | baseline | 54 | 31 |
| tmpfs | patched | 0 | 0 |

The baseline install losses include the unlisted files that had no backup at all (B417 itself). With the patch every refusal was `skill-backup-failed` with no installer start and an unchanged file, every install that went on had a backup that Restore accepted, and a Restore that ran out of space left the current file and no temporary file. The volumes were unmounted afterwards.

**Exact path comparison (LD13).** The compiled ingestor was run over a simulated case-insensitive, case-preserving file system with Windows path rules and with macOS rules; three installs in a row, then a restore. This is a simulation, not a Windows or macOS run.

- Windows: small drive letter with a receipt that has a capital one, the same with the receipt as spelled, drive letter changing between installs, forward slashes with a trailing separator, small drive letter plus junction.
- Both: another case of the whole workspace path, case changing between installs, a workspace opened through a link with the receipt resolved or as spelled, a link in another case.
- Real links on Linux: installs alternating between the link and the real path.

Every install succeeded, no file was planned twice, and every backup held the replaced bytes. The reason, from the code: both sides of the comparison are built by `checkContained` from the same workspace string plus a remainder that must equal the spelling on disk. An own folder `QOR-PLAN` or file `skill.md` is refused with `case-mismatch`, exactly as on the baseline, and nothing is written.

**`source-changed`.** An empty file, one byte, exactly 8 MiB, a disk that returns 7 KiB per read, a file appended to and a file replaced by rename during the read: no false refusal, the backup is exact as of the start of the read. Cut to half or to nothing during the read: refused, no installer start.

**Other.** Three installs at once keep the user's bytes in a backup. Restoring the first of five backups brings the own file back.

## Earlier findings

- F1 closed: `writeAll` stores every byte or throws, and the only content writer in `src/qorlogic` uses it. Checked by search. Restore benefits too, as claimed.
- F2 closed by U9, F3 by exact comparison and U10, F4 by the path in `too-large` (no code reads the old string), F5 by the wiki and changelog, F6 and F7 by the plan text.

## Findings

None that blocks.

### N1 (low): one sentence in the contract is not exact

`qor-logic-consumer.md` says "An install that replaces no skill file makes no backup, even when it replaces a receipt." When the receipt lists an existing skill that the install does not write, for example a retired one, a backup of that skill and the receipt is made. Reproduced. It is an extra backup, so nobody loses anything. LD3 of the plan has the same wording, and "Files that the install does not write are not backed up" holds only for unlisted ones. Smallest fix: "An install that finds neither a listed nor a replaced skill file makes no backup."

### N2 (note): failed attempts use up the space they lacked

The partial folder of a refused backup stays on disk, so each retry on a full disk starts with less room. The plan discloses the folder. Removing the files the failed run made itself would be a sensible follow-up.

### N3 (note): the wiki names two causes only

"That happens when the disk is full, when ... over 8 MiB or when all ... over 128 MiB" leaves out links, hard links and more than 2,048 files. All of these refuse safely with their own code. "For example" would make it exact.

## Conditions for the implementation

- Apply the patch with the sha256 above unchanged, apart from the `B-NEW` number and merged changelog, index and backlog lines.
- Ledger entries PLAN, GATE TRIBUNAL and IMPLEMENT before the merge, settled at integration.
- After merging with other lanes, run the cited-line test again (`integration-contracts.test.cjs`).
- #468 stays open for the gap between check and delete and for isolation.

## Not run

No full test suite, no installed VS Code, no real Windows or macOS, no real installer run (the suite's stand-in and a similar one were used), no network share, no case-insensitive mount on Linux (none available here). Phase 2 is byte-identical to the one attacked in iteration 1; its suites were run again, its attacks were not. Tests ran as root, so permission failures were not exercised.

## Disposition

PASS. The patch may be implemented as it is; N1 to N3 may be done at integration only as a separate, visible edit or be left for later.
