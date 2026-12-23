# AUDIT REPORT: plan-skills-b417-468, iteration 1

**Tribunal Date**: 2026-12-23 04:14 UTC
**Target**: `.failsafe/governance/plans/plan-skills-b417-468.md`, sha256 `0a6d9898112fb0383ccf05515fe31666403ce17b3f5fe9daba3a8fb3b2d1d91b`
**Author's material**: full.patch `0aca1082390b2c9b65ca3cb5f1fa8147e95ed763a87488d743958413ef5f1827`; phase1.patch `614e69b12bb6f9907295fb2e1d519120a119eb962177355d65c986946022c821`; phase2.patch `9b8bdb4264a31962c4b849ae74c6c0fa0da6963979ecec298aef9d323c18a454`
**Baseline**: `9736a2cc78548b2631885e54a22f2f2eb68f2b15`
**Risk Grade**: L3, confirmed independently. Both paths can destroy a user's files without a way back, one is a recursive delete, and the change alters which writes are sent to the enforcement engine.
**Auditor**: a fresh-context AI subagent that wrote none of the plan; no person reviewed it
**Human oversight**: none for this verdict; merge and release decisions stay with the owner's process

## VERDICT: VETO

## Summary

Both faults are real in today's code and the design is right. Phase 2 (#468) held against everything tried. Phase 1 (B417) has one gap that breaks its own promise: when the disk fills up during the backup, a cut-off copy can count as a good backup, the install goes on, and the user's file is lost. This was reproduced on a real, nearly full ext4 volume with the prototype applied. The fault sits in an existing helper that the plan relies on and does not mention. The fix is one line and one test.

## Checks run

- Baseline and prototype compiled in separate copies: clean. Each phase patch also applies alone.
- Red: with the new tests on the baseline build, U1, U2, U3, U5, T2.17 (b) and M2 to M6 and M9 fail; U4, M1, M7, M8 pass. As claimed.
- Green: phase 1 suites with no failure; phase 2 suites 87 passing, 7 pending; docs and index suites 128 pass, 0 fail.
- Five plan lints: exit 0, no finding.
- Mutants: replaced files ignored when a receipt lists something (U2 catches it), no duplicate check (U2, U3 and others), no containment check (M2, M3, M4, M9), no direct-child check (M6). The second `MAX_FILES` check removed: no test notices.
- `qor/install.py` and `qor/cli.py` of 0.176.1 read: install writes the manifest files and the receipt and deletes nothing. True as claimed.
- Issue #468 and its comments read with GET. The credit in LD11 is accurate.
- Own skill-install attacks: receipts with odd JSON, a null entry, other spellings of the path, a linked spelling, an absent entry; destination as a link, a folder, a hard link; a source that vanishes or becomes a pipe halfway; `.failsafe` as a file or a link; an own file that appears during the backup; an empty file; three installs at once, staggered and in the same tick; two installs in a row; short writes; nearly full tmpfs and ext4.
- Own marketplace attacks: 15 ids (dots, absolute, other case, unicode, backslash, NUL, trailing slash, `state.json`) and 4 non-string ids; `.failsafe` as a file; the item as a file or a dangling link; a dangling marketplace link; three uninstalls at once; a writer that is active during the delete; 11 shapes of `state.json`, `__proto__` included.
- Windows junctions, locks and names by reading `containment.ts`, `writeAuthorization.ts` and the new file.

## What held

- No race between installs lost the user's bytes: each installer run is preceded by its own backup, and a file that appears in between refuses with `destination-set-changed`.
- A backup that stops halfway by an error installs nothing, and Restore ignores the incomplete folder.
- Links, folders and hard links at a destination refuse before anything is written.
- No id or state file moved the delete out of the marketplace folder. Junctions are reported as links by `lstat` and the canonical path is compared too, so the reading supports the Windows claim.
- A partial delete is reported as a failure and the item stays installed.
- The Console shows the reason through `alert`, so the path is not HTML.
- No check was weakened. `MARKETPLACE_INSTALLS_ENABLED` stays false. The two owner questions are left to the owner.

## Findings

### F1 (high, BLOCKS): on a full disk a cut-off backup counts as complete, and the user's file is then overwritten

`writeExclusive` (`FailSafe/extension/src/qorlogic/skillBackupFs.ts:43`) calls `fs.writeSync(fd, data)` once and ignores how many bytes were written. A nearly full disk writes a part and reports no error. `copySources` records the digest of the bytes it read, not of what was stored, so nothing notices. If the small `backup.json` still fits, the backup is "ok" and the installer starts.

Reproduced with the prototype, a real mount and the suite's stand-in installer:

- plain ext4, 1200 KiB free, own `SKILL.md` of 1,500,000 bytes: install ok, one spawn, own file replaced, 1,048,576 bytes stored, Restore answers `skill-restore-refused:digest-mismatch`
- ext4 with `inline_data`, 16 or 24 KiB free, own file of 30,000 bytes: the same, 16,384 or 24,576 bytes stored
- in other cases (tmpfs, less space) `backup.json` did not fit either and the install was refused, so it depends on the free space

This makes Definition of Done D1, LD3 and the changelog sentence "If a file cannot be backed up, nothing is installed" untrue. The helper is older than this plan, but this plan makes it the only protection of files the user wrote, and it does not list the limit. Other files of this repository already loop over `writeSync` (`trackerConfigWrite.ts:86`, `riskDocument.ts:190`).

Restore uses the same helper (`skillBackups.ts`, `writeRestored`): by reading, a cut-off temporary file is renamed over the user's current file before the digest check reports it. The same fix closes that.

Smallest fix: write until all bytes are written, for example `fs.writeFileSync(fd, data)` or the loop used in `trackerConfigWrite.ts`. Tried in a copy: the full-disk case then ends in `skill-backup-failed`, zero spawns, file unchanged, and the backup, restore and install suites stay green (100 pass, 0 fail). Add `skillBackupFs.ts` to the plan and one test (U6): `fs.writeSync` replaced so that its first call writes only half. Today the install succeeds with half the bytes stored; after the fix all bytes are stored. With an ENOSPC on the next call it must refuse, start nothing and leave the file unchanged. The half-write case is the one that is red today.

### F2 (low, does not block): the second `MAX_FILES` check has no test

`found.files.length > MAX_FILES` in `planBackup` can be removed without a red test. Without it a backup could be made that Restore refuses. Add a case with a receipt of 2047 existing files plus one unlisted file, or a direct `planBackup` call.

### F3 (low, does not block): on Windows a crafted receipt can hide a file from the backup

The duplicate check in `collectSources` uses `destinationKey`, which lower-cases with `toLowerCase()`. By reading: a receipt that lists a separate file whose name holds the KELVIN SIGN (U+212A) gives the same key as the real `SKILL.md`, so the real file is skipped and replaced. It needs a crafted receipt. Comparing the returned paths exactly avoids it, because `checkContained` has already refused other spellings.

### F4 (low, does not block): `too-large` does not name the file

`skill-backup-refused:too-large` now stops installs because of a user's own file, but does not say which one. Add the relative path or say in the wiki where to look. Codes were promised unchanged, so a follow-up is fine.

### F5 (low, does not block): the second install hides the user's own file from Restore

Confirmed: after two installs the newest backup holds only the installer's files. The plan says so and files it. The wiki should add that older backups stay under `.failsafe/backups/qor-skills/`, because a user who retries a failed install meets this at once.

### F6 (note): a receipt alone is replaced without a backup

When a receipt exists but no skill file the install replaces, no backup is made and the receipt is overwritten. Harmless, but D1 says "an existing file"; write "an existing skill file".

### F7 (note): size limits

New and changed small functions are inside 40 lines. `MarketplaceCatalog.ts` (449 lines), `MarketplaceInstaller.ts` (291 lines) and `stage` (87 lines) were over the limits before; both files get shorter and `stage` grows by one line. Accepted, but the plan should say it.

## Conditions for the implementation

- F1 fixed with its test shown red on today's code.
- Ledger entries PLAN, GATE TRIBUNAL and IMPLEMENT before the merge, and the `B-NEXT-1` number, are settled at integration.
- #468 stays open for the gap between check and delete and for isolation.
- `installPath` and status values in `state.json` can still be forged. They are read only behind the release gate today; keep that in mind before installs are switched on.

## Not run

No full test suite, no installed VS Code, no Windows or macOS, no real installer run (the suite's stand-in was used), no network share. Tests ran as root, so read-only and unreadable files were judged by reading only: an unreadable source refuses the backup, a read-only destination makes the installer fail after the backup exists.

## Disposition

VETO. Correct F1 and resubmit; the rest of the design needs no change. A next iteration can be limited to F1, its test and the texts.
