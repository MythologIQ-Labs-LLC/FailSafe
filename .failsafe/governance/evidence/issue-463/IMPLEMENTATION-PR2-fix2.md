# IMPLEMENTATION - #463 PR-2 post-seal fixes for GitHub Codex findings (plan iteration 8)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 8, sha256 2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af (unchanged; audit PASS #1063)
**Prior**: seal #1067 at `33198beb`
**Commit**: `9799422f`

## Findings (GitHub Codex review of #742 at `33198beb`)

- **P1, `skillBackups.ts:216`**: restore's temporary path `${dest}.failsafe-restore-${pid}` was predictable; a symlink planted there was followed by `fs.writeFileSync` (a write outside the workspace), renamed onto the destination, and followed again by the digest check, so restore reported success. This is a defect against LD5 (containment for every restore write).
- **P2, `skillBackups.ts:206`**: the backup held only receipt-listed files, not `.qorlogic-installed.json`; after a reinstall and restore the old skills returned with the new receipt and `verifyHostInstallReceipt` failed. This is a defect against LD5's promise that restore returns a verifiable prior installation.

## Fixes

- Each restored file is written to `<dest>.failsafe-restore-<24 random hex>` created with `fs.openSync(tmp, 'wx', 0o644)` (refuses anything already present, including a symlink), written through that handle, fsynced, closed and renamed; after rename a destination that is a link or not a regular file is refused before the digest check; an existing temp path fails with `temp-exists` and is left untouched; a temp file this code created is removed on failure. A test-only `{ tempSuffix }` option makes the name predictable in tests.
- The host receipt is backed up as the manifest's last entry under the same containment, digest and bounds, so restore writes it after every skill file; the file-count bound reserves one slot for it.
- Two contract-document citations re-anchored; the contract states that the receipt is backed up.

## Tests (new `skillBackupRestore.test.cjs`, 104 lines; `legacyInstallClassify.test.cjs` 244 lines)

- Planted temp path (red -> green): a regular file at the exact temp name, and a symlink to an outside file, each fail restore with the outside target, destination and planted file unchanged. The file-symlink variant needs a privilege this Windows host lacks and skips here; the regular-file plant covers the exclusive-create refusal.
- Install -> backup -> reinstall -> restore round trip (red -> green): the receipt is the last backup entry, `verifyHostInstallReceipt` passes, and classification moves from `unknown` to equal 0.169.0.
- Already green before: a junction at the destination is refused with the outside target unchanged; a successful restore leaves no temp files.
- The written-bytes re-hash case moved to the new file and now substitutes `fs.writeSync`.

## Validation at `9799422f`

- compile clean; lint 0 errors (136 warnings, existing); ESLint `max-depth:[error,3]` on `skillBackups.ts` 0 errors; `skillBackups.ts` 249 lines; changed functions at most 22 effective lines, nesting at most 2.
- `npm run test:node`: 1305 tests, 1294 pass, 0 fail, 11 skipped.
- vscode-test (full, PowerShell, System32 tar first): 6228 passing, 34 pending, 0 failing; architecture-index configuration 19 passing.
- `npm run test:runner-coverage`: PASS (782 files). `integration-contracts`: 91/91.

## Outstanding

Re-substantiation; push; replies on the two Codex threads; exact-head CI; owner GO. Not a seal, merge or release.
