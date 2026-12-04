# IMPLEMENTATION - #463 PR-2 fixes for the second GitHub Codex review (plan iteration 8)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 8, sha256 2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af (unchanged; audit PASS #1063)
**Prior**: seal #1069 at `7fd141ed`
**Commit**: `fe1b601e`

## Findings (GitHub Codex review of #742 at `7fd141ed`)

- **P1, `skillBackups.ts:103`**: backup reused an existing timestamp directory. `realDirChain` checked only through that directory, recursive `mkdirSync` reused existing descendants and `writeFileSync` followed links, so a link planted at a receipt-relative path redirected a backup write outside the workspace. Defect against LD5 containment.
- **P2, `embeddedRuntime.ts:55`**: in development and test mode the override containment check was lexical; an override outside the workspace that links to a runtime inside it was accepted and its launchers were added to terminal PATH. Defect against the plan's rule that workspace-controlled launchers never reach PATH.

## Fixes

- **P1**: the timestamp backup directory is created non-recursively and must be new (`skill-backup-refused:exists`; no random suffix, because the newest-backup lookup expects the exact timestamp name). Subdirectories are created one level at a time and must be newly created (`skill-backup-refused:nested-path-exists`). Every backed-up file and `backup.json` is written with exclusive create (`wx`). Restore creates missing parent folders the same way and refuses any linked folder. The link-safe helpers moved to a new module `skillBackupFs.ts` (62 lines), keeping `skillBackups.ts` at 222 lines.
- **P2**: a development/test runtime root (override or fallback) is refused with `embedded-runtime-override-inside-workspace` when its real path or its launcher directory's real path lies inside a real workspace folder, and with `embedded-runtime-override-linked` when the root is itself a link. A refused root never resolves, so nothing is contributed to PATH. The comparison covers workspace folders, not the extension's other excluded folders.
- Contract document citations re-anchored (including `skillBackups.ts:102`, now `:92`); the contract names `skillBackupFs.ts` and the override refusal.

## Tests (red -> green)

- T2.3 (`embeddedRuntime.test.cjs`): an override reaching a workspace runtime through a junction, directly and through a linked parent, is refused and PATH receives no contribution.
- T2.8 (`skillBackupRestore.test.cjs`): a pre-existing timestamp directory with a planted junction, or a planted file at a nested path, makes backup refuse; nothing is written through the junction and the planted file is unchanged.

## UNPLANNED (disclosed)

- `FailSafe/extension/src/qorlogic/skillBackupFs.ts`: new module extracted from `skillBackups.ts` to hold the link-safe filesystem helpers within the Razor file bound. No new behaviour beyond the fixes above.

## Function metrics (effective lines / max nesting)

| Function | Lines / nesting |
|---|---|
| `realDirChain` (moved) | 12 / 2 |
| `mkdirOne` (new) | 6 / 2 |
| `makeDirs` (new) | 11 / 2 |
| `writeExclusive` (moved) | 7 / 1 |
| `removeIfPresent` (moved) | 4 / 1 |
| `writeBackup` | 22 / 3 (at the limit) |
| `writeRestored` | 14 / 2 |
| `real` (new) | 1 / 1 |
| `realOutside` (new) | 8 / 1 |
| `runtimeRoot` | 8 / 1 |

## Validation at `fe1b601e`

- compile clean; lint 0 errors (136 warnings, existing); ESLint `max-depth:[error,3]` on `skillBackups.ts`, `skillBackupFs.ts`, `embeddedRuntime.ts` 0 errors.
- `npm run test:node`: 1307 tests, 1296 pass, 0 fail, 11 skipped.
- vscode-test (full, PowerShell, System32 first): 6228 passing, 34 pending, 0 failing (591/591 files); architecture-index configuration 19 passing (5/5).
- `npm run test:runner-coverage`: PASS (782 files). `integration-contracts`: 91/91.

## Outstanding

Re-substantiation; push; replies on the two Codex threads; exact-head CI; owner GO. Not a seal, merge or release.
