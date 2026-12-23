# Plan: a skill install backs up every file it replaces, and a marketplace uninstall deletes only its own folder

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L3
**Baseline**: commit `9736a2cc`
**Branch**: `plan/skills-b417-468`

This plan is written before the change. No product file is changed until it has a PASS. A prototype outside the repository was used to check the design; the red and green results below come from it. The whole change is one patch, and each phase is also a patch of its own that can be reverted alone.

**boundaries**:
- limitations: tests run on Linux with real files and real symlinks, not in an installed VS Code and not on Windows or macOS (the tests create junctions on Windows, but no Windows run was made); the skill tests use the suite's stand-in for the bundled installer, and the frozen `qor/install.py` was only read: it writes the manifest files and the receipt and deletes nothing
- not fixed here: the check of the marketplace folder and its deletion are two steps, so a program that can write to the home folder could swap in a link between them (#468 stays open for it); an edit made between the skill backup and the installer's write a moment later is not in the backup, as today; Restore offers only the newest backup of a host (new BACKLOG entry); after restoring a backup that was made without a receipt, the receipt of the replaced install stays and no longer matches the files
- non_goals: isolation, scanning or staged install for the marketplace; a server-side confirmation for uninstall; pruning old backups; naming each replaced file in the install dialog
- exclusions: any new dependency; any change to `MARKETPLACE_INSTALLS_ENABLED`, to what the enforcement engine allows, to the backup format or to Restore; version bump, tag or publication

## Open Questions

None that block this plan. For the owner, not decided here: whether marketplace installs are ever switched on, and whether uninstall should be switched off until a deletion without the remaining gap exists (the #468 comment of 2026-12-06 proposes that).

## Locked Decisions

- **LD1 What is wrong today (B417), reproduced on compiled code.** `planBackup` takes its files only from `.qorlogic-installed.json`. An own, edited `.claude/skills/qor-plan/SKILL.md` was overwritten, the install reported success, and its bytes were in no backup, in three cases: no receipt (no backup at all), a receipt that lists only another file, and a receipt without a `files` array. With a receipt that lists it, it was backed up. `installHost` and `ingest` behave the same.
- **LD2 Back up, do not only reword.** BACKLOG allows either. The list of existing destinations is already computed before anything is written, so the promise can be kept. The dialog, the card, the README and the wiki then say what is true: every file the install replaces, not every skill the user has.
- **LD3 One backup, same rules.** The unlisted files go into the same backup after the listed ones, and the receipt stays last, as Restore expects. They pass the same containment, size, evaluation and re-check steps. A file that is listed already is not added twice. Files that the install does not write are not backed up. An install that replaces nothing makes no backup.
- **LD4 Refusals keep their order.** The install is now planned first, because the backup needs its list, but a backup refusal is still reported before an install refusal. When the install plan itself is refused, nothing is written, as today.
- **LD5 What is wrong today (#468), reproduced over HTTP with the real catalog and installer.** `uninstall` joins `~/.failsafe/marketplace` and `item.id` and deletes that path recursively. (a) When `~/.failsafe/marketplace` or `~/.failsafe` is a link, the folder with the item's name behind the link was deleted. (b) `state.json` is merged over the catalog with every field, the id too: with the id `../../Documents` the uninstall deleted `~/Documents`, with `.` the whole marketplace folder, with another item's id that item. (c) `uninstall` returning false was answered with status 200, and the Console then showed the item as removed.
- **LD6 What is not wrong today.** When the item folder itself is a link, or a link lies inside it, Node 22 removes the link and not its target. Test M1 holds the second case.
- **LD7 Reachable by a user today: yes.** Install, update and scan are off, uninstall is not behind that switch. The Console shows Uninstall or Remove for an item that an earlier release installed or quarantined, and the local route deletes for any catalog id in any state. A new installation has no such item, so its Console shows no button. The two faults need a linked folder or a changed `state.json`; the link case can be a user's own setup.
- **LD8 One place deletes.** New file `marketplaceItemFolder.ts`: the folder must lie directly inside the marketplace folder and pass the existing `checkContained` below the home folder. The home folder itself may be a link, as on some Linux systems. A linked item folder is refused too, because what a recursive delete does with a link depends on the Node version of the user's editor. When nothing is at the path, uninstall succeeds, so a user with a moved `~/.failsafe` can delete the folder by hand and then clear the item. `stage` uses the same function; it is behind the release gate and has no user today.
- **LD9 The state file holds state.** Only the seven fields that `persistState` writes are read back. This keeps the id, repository, name and permissions of the compiled catalog.
- **LD10 A refusal is visible.** `uninstall` returns `{ success, error }`, like `install` and `update`. The route answers 500 with the reason. The Console already shows the `error` of such an answer and leaves the item as it is, so its code does not change.
- **LD11 Credit.** The use of `checkContained`, the refusal of linked parents and the seven-field rule follow the #468 comments of 2026-12-06. Different here: a linked home folder is accepted (LD8), and uninstall is not switched off.

## Phase 1: skill backup (B417)

### Affected Files

- `FailSafe/extension/src/qorlogic/skillBackupPlan.ts` - `planBackup` takes the files to be replaced (147 to 157 lines)
- `FailSafe/extension/src/qorlogic/governedSkillInstall.ts` - plans the install first and passes its existing destinations (139 to 140 lines)
- `FailSafe/extension/src/roadmap/routes/installAuthorization.ts` - two dialog texts
- `FailSafe/extension/src/roadmap/ui/modules/install-skills-card.js` - card text
- `FailSafe/extension/src/test/qorlogic/skillBackupUnlisted.test.cjs` - NEW
- `FailSafe/extension/src/test/qorlogic/skillInstallAuthorization.test.cjs` - T2.17 (b) expected no backup for an existing file; it now expects the two backup evaluations before the unchanged install evaluations
- `FailSafe/extension/README.md`, `docs/wiki/Skills-System.md` - the promise in exact words
- `docs/architecture/integrations/qor-logic-consumer.md` - behaviour, Enforce mode, cited lines
- `docs/FEATURE_INDEX.md` - row FX1021
- `docs/BACKLOG.md` - B417 done; one new open item for Restore (number given at integration)
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - the Unreleased sentence that says such files are replaced without a backup

### Changes

- `planBackup(workspaceRoot, host, now, replaced = [])`: a missing receipt, or one without a `files` array, counts as an empty list instead of ending the plan. A receipt that cannot be read still refuses. `collectSources` adds each path of `replaced` that is not planned yet. More than `MAX_FILES` files refuse, because Restore would refuse them.
- `authorizeSkillInstall`: calls `planInstallDestinations` first and passes the destinations that exist.

### Unit Tests

All in `skillBackupUnlisted.test.cjs`, with the compiled installer class. U1, U2, U3 and U5 and the changed T2.17 (b) fail on today's code; U4 passes there and guards the limits.

- U1: an own file without a receipt is in the backup, and Restore brings its exact bytes back, through both entry points
- U2: a file missing from the receipt is backed up after the listed ones, and the receipt stays last
- U3: a receipt without a `files` array does not hide the file
- U4: a skill the install does not write is unchanged and not backed up, and with nothing to replace there is no backup folder
- U5: when the backup is refused, by the enforcement engine or because the file is over 8 MiB, the installer is not started and the file is unchanged

## Phase 2: marketplace uninstall (#468)

### Affected Files

- `FailSafe/extension/src/roadmap/services/marketplaceItemFolder.ts` - NEW, the checked deletion (45 lines)
- `FailSafe/extension/src/roadmap/services/marketplaceItemState.ts` - NEW, the seven state fields (24 lines)
- `FailSafe/extension/src/roadmap/services/MarketplaceInstaller.ts` - `uninstall` and `stage` use the checked deletion (296 to 291 lines)
- `FailSafe/extension/src/roadmap/services/MarketplaceCatalog.ts` - reads and writes state through the seven fields (456 to 449 lines)
- `FailSafe/extension/src/roadmap/routes/marketplaceScanRoutes.ts` - a failed uninstall is a 500 with the reason (same number of lines)
- `FailSafe/extension/src/test/roadmap/marketplaceUninstallFolder.test.ts` - NEW
- `FailSafe/extension/src/test/roadmap/MarketplaceInstaller.test.ts`, `FailSafe/extension/src/test/extension/marketplace-route.test.ts` - one place each: the new return shape
- `docs/architecture/integrations/marketplace.md` - owned files, the check, the 500, the remaining gap, cited lines
- `docs/FEATURE_INDEX.md` - rows FX383 and FX384
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - one line under Unreleased, Fixed

### Changes

- `removeItemFolder(cachePath, id)`: nothing at the path is a success; otherwise the folder check, then the deletion. A refusal names the path and says that nothing was removed; an error during the deletion says that it may be incomplete.
- `pickItemState(value)`: the seven fields of an object, else nothing.

### Unit Tests

All in `marketplaceUninstallFolder.test.ts`, with real links in a temporary home. M2 to M6 and M9 fail on today's code; M1, M7 and M8 pass there and guard what must keep working.

- M1: a real folder is removed; a link inside it goes and its target stays
- M2, M3: with `~/.failsafe/marketplace` or `~/.failsafe` as a link, the file behind it is unchanged, the answer is 500 with the reason, the item stays installed and nothing is announced
- M4: a linked item folder is refused the same way
- M5: the ids `../../Documents`, `.` and another item's id in `state.json` delete nothing but the item's own folder
- M6: the installer refuses such ids from any caller, also an empty one and a nested path
- M7: with a moved `~/.failsafe`, uninstall clears the item once its folder is gone
- M8: a home folder that is itself a link still works
- M9: `stage` refuses the linked folder before it clones

### What a user will notice

- A skill install over own files makes a backup and Restore offers it. In Enforce mode such an install now needs an active intent that covers `.failsafe/backups/qor-skills` too, as a reinstall already does; without it, or with a skill file over 8 MiB, the install is refused and nothing changes. Before, it went through and replaced the files.
- An uninstall that would leave the marketplace folder shows "Uninstall failed: Nothing was removed" with the path. A user who moved `~/.failsafe` with a link must delete the item's folder by hand and uninstall again.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX1021 | MODIFIED | `FailSafe/extension/src/test/qorlogic/skillBackupUnlisted.test.cjs` | an own skill file in no receipt is backed up before it is replaced and restored byte for byte, and a refused backup installs nothing |
| FX384 | MODIFIED | `FailSafe/extension/src/test/roadmap/marketplaceUninstallFolder.test.ts` | uninstall deletes only a real folder directly inside the marketplace folder, never through a linked parent or a forged id, and reports a refusal |
| FX383 | MODIFIED | `FailSafe/extension/src/test/roadmap/marketplaceUninstallFolder.test.ts` | a state file with a forged id or repository does not replace the catalog's own values |

## Definition of Done

### Deliverable: skill backup

- **D1**: no skill install replaces an existing file whose bytes, as read just before, are not in a backup, and the four texts and the changelog say exactly that.
- **D2**: `planBackup` gets one optional argument; error codes, their order and the backup format are unchanged.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: U1, U2, U3, U5 and T2.17 (b) red before and green after the change; the backup, restore and containment suites green.

### Deliverable: marketplace uninstall

- **D1**: uninstall deletes nothing outside `~/.failsafe/marketplace/<catalog id>` in the reproduced cases, and a refusal is never shown as a removal. #468 stays open for the gap between check and deletion and for install isolation.
- **D2**: `uninstall` returns `{ success, error }`; a failed uninstall answers 500 instead of 200; `MARKETPLACE_INSTALLS_ENABLED` stays `false`.
- **D3**: as above.
- **D4**: M2 to M6 and M9 red before and green after the change; the marketplace suites and the integration contract citations green.

## CI Commands

- `cd FailSafe/extension && npx tsc -p ./` - compile sources and tests
- `cd FailSafe/extension && node --test src/test/qorlogic/skillBackupUnlisted.test.cjs src/test/qorlogic/skillInstallAuthorization.test.cjs src/test/qorlogic/skillBackupAuthorization.test.cjs src/test/qorlogic/skillBackupRestore.test.cjs src/test/qorlogic/legacyInstallClassify.test.cjs src/test/qorlogic/containmentMatrix.read.test.cjs src/test/qorlogic/containmentMatrix.write.test.cjs` - phase 1 and its neighbours
- `cd FailSafe/extension && npx mocha --ui tdd --timeout 20000 --exit out/test/roadmap/marketplaceUninstallFolder.test.js out/test/roadmap/MarketplaceInstaller.test.js out/test/roadmap/MarketplaceInstallCompletion.test.js out/test/roadmap/MarketplaceCatalog.test.js out/test/roadmap/MarketplaceTypes.test.js out/test/roadmap/marketplace-release-gate.test.js out/test/extension/marketplace-route.test.js` - phase 2 and its neighbours
- `cd FailSafe/extension && node --test src/test/docs/integration-contracts.test.cjs src/test/docs/architecture-index.test.cjs src/test/docs/backlog-version-status.test.cjs src/test/governance/feature-index-id-integrity.test.cjs` - cited lines and the indexes
