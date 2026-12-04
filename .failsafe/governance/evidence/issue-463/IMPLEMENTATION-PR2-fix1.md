# IMPLEMENTATION - #463 PR-2 seal-VETO fixes (plan iteration 8)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 8, sha256 2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af (unchanged; audit PASS #1063)
**Prior**: implement Entry #1064 (`IMPLEMENTATION-PR2.md`); substantiate VETO Entry #1065 (`SEAL-PR2.md`, S1-S3)
**Commit**: `ad30c375`

## Fixes

- **S1 (nesting 4 in `legacyInstalls.ts` `detectExternalInstall`)**: the inner site-packages loop moved to a new helper `installFor`; both functions now nest at most 2; behaviour unchanged; both T2.6 tests pass.
- **S2 (`substrate-command.test.cjs` +13 against LD12's +3)**: the suite now uses the shared `fakeEmbeddedSpawner` helper; 250 lines against 254 at `d851947c` (net -4). Every plan-named assertion remains, including the `secret_scanner`/`model_pinning_lint` unavailable marker and the zero-spawn check.
- **S3 (no function metrics)**: table below.
- **Seal warning (LD5 re-check of written files)**: restore writes each file to a temporary file, renames it, then re-hashes the destination against the manifest digest; a mismatch returns `skill-restore-failed:written-digest-mismatch:<rel> (i of n restored)`. No rollback: the design verifies everything before the first write and has no undo step, so the message states how far it got. New T2.8 case replaces `fs.writeFileSync` for the test so the written bytes differ; it fails with the re-hash bypassed and passes with it.
- Five documentation line citations shifted by these edits were re-anchored (`integration-contracts` 91/91).

## Function metrics (effective lines / max nesting, TypeScript AST)

| Function | Lines / nesting | Note |
|---|---|---|
| about 70 functions in the 13 new modules | at most 28 lines (`restoreSkillsCommand`) | new |
| `readMetadataVersion` | 14 / 3 | new; the only function at nesting 3, the allowed maximum |
| `installFor`, `detectExternalInstall` | 7 / 2, 11 / 2 | changed (S1) |
| `writeRestored`, `restoreBackup` | 10 / 1, 10 / 2 | changed (re-hash) |
| `QorScriptInvoker.invoke` | 54 -> 51 / 1 | over 40 before PR-2; shrank |
| `registerSubstrateCommand` | 59 -> 58 / 3 | over 40 before PR-2; shrank |
| `bootstrapServers` | 306 -> 277 / 1 | over 40 before PR-2; shrank |
| `buildApiRouteDeps` | 69 -> 67 / 0 | over 40 before PR-2; shrank |
| `operationLines`, `activate` | net 0 | unchanged from `d851947c` |
| other changed functions | at most +2 lines, nesting at most 2 | |

No new or changed function exceeds 40 effective lines or nesting 3, apart from the four that already did at `d851947c` and each shrank.

## Validation at `ad30c375`

- `npm run compile`: clean. `npm run lint`: 0 errors (136 warnings, existing). ESLint `max-depth:[error,3]` on the 27 changed TypeScript sources: 0 errors (the four changed UI `.js` modules were not in that run).
- `npm run test:node`: 1301 tests, 1290 pass, 0 fail, 11 skipped.
- vscode-test (full, PowerShell): 6228 passing, 34 pending, 0 failing (591/591 files); architecture-index configuration 19 passing.
- `npm run test:runner-coverage`: PASS (781 files).

## Outstanding

Independent substantiation; push of the sealed head as a draft PR; GitHub Codex review at that head; exact-head CI; owner GO. Not a seal, merge or release.
