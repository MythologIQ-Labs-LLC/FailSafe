# SUBSTANTIATE: #463 PR-2 embedded runtime consumption (plan iteration 8), re-run after the second GitHub Codex fixes

## Verdict: PASS; session SEALED

**Date**: 2026-12-02
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation or the fixes.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 8, sha256 `2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af` (unchanged)
**Audit**: PASS L3 #1063 (`AUDIT-PR2-PLAN-iter8.md`)
**Prior seal**: #1069 at `7fd141ed` (`SEAL-PR2-iter3.md`)
**Fix**: commit `fe1b601e`; record `IMPLEMENTATION-PR2-fix3.md`, Entry #1070
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `11ad3cef` (clean tree)
**Ledger**: Entry #1071 (SESSION SEAL)
**Host**: Windows 11, Node v24, CPython 3.11 with qor-logic 0.176.1 run through `python -m`. Local paths and user names are redacted.

## Scope of change since the prior seal

`git diff --stat 7fd141ed..HEAD`: 13 files. Source: `embeddedRuntime.ts` (+16/-2: `real`, `realOutside`, two call sites in `runtimeRoot`), `skillBackups.ts` (222 lines; helpers moved out, `writeBackup` and `writeRestored` rewired) and new `skillBackupFs.ts` (62 lines: `realDirChain` and `writeExclusive` and `removeIfPresent` moved, `mkdirOne` and `makeDirs` new). Tests: one new case each in `embeddedRuntime.test.cjs` (246 lines) and `skillBackupRestore.test.cjs` (121 lines). Contract: `docs/architecture/integrations/qor-logic-consumer.md` (citations re-anchored, `skillBackupFs.ts` named, one sentence on the override refusal; every cited line resolves to its quoted text). Everything else is governance records (fix record, implement gate script, implement gate and provenance, ledger #1070). Nothing under `.github/`, `FailSafe/extension/scripts/`, plans or `.vscodeignore` changed.

## Codex thread dispositions

| Thread | Finding at `7fd141ed` | Verification at `11ad3cef` | Disposition |
|---|---|---|---|
| P1 | backup reused an existing, predictable timestamp directory; recursive `mkdirSync` reused planted descendants and `writeFileSync` followed links, so a link at a receipt-relative path redirected a backup write outside the workspace | `writeBackup` creates `.failsafe/backups/qor-skills/<host>` one level at a time through `makeDirs` (an existing component must be a real directory, never a link) and re-checks it with `realDirChain`. The timestamp directory is created by non-recursive `mkdirOne`; any existing entry there (directory, file, junction, dangling junction) returns `skill-backup-refused:exists`. Each subdirectory is created by `makeDirs` with the `fresh` set, and every file and `backup.json` is written by `writeExclusive` (`wx`, O_CREAT\|O_EXCL; CREATE_NEW on Windows). Restore creates missing parent folders through `makeDirs` and returns `destination-parent-linked` on a linked or non-directory component. Mutations on the compiled module: `'wx' -> 'w'` fails the planted-temp restore case (14 pass, 1 fail); `mkdirSync(p)` made recursive fails the new pre-existing-directory case (14 pass, 1 fail). Judge probes, all with an empty outside directory afterwards: timestamp directory as a junction, as a dangling junction and as a regular file give `refused:exists`; a junction at `.failsafe/backups` and a dangling junction at the host directory give `skill-backup-failed`; a second backup in the same millisecond gives `refused:exists`; restore with a junction at a nested skill folder gives `destination-parent-linked` before any write, with a dangling junction at `skills` gives `destination-parent-linked` at write time; restore with missing parent folders recreates them and the content matches. | RESOLVED |
| P2 | in development and test mode the override containment was lexical; an override outside the workspace that links to a runtime inside it was accepted and its launchers reached terminal PATH | `runtimeRoot` passes the override (and the development fallback) through `realOutside`: `fs.realpathSync.native` of the root and of `<root>/launchers` is compared, case-folded on win32, against the real path of every workspace folder (`embedded-runtime-override-inside-workspace`), and a root that is itself a link is refused (`embedded-runtime-override-linked`). A rejection leaves `resolveOnce` with no runtime, and activation then calls `applyRuntimePath(collection, undefined)`, which deletes the PATH contribution. Mutation: replacing the real path with `path.resolve` fails the new T2.3 case (14 pass, 1 fail). Judge probes: junction to a parent of the workspace (`linked`); a path through that junction into the workspace runtime (`inside-workspace`); junction to an outside runtime (`linked`); dangling junction root (`missing`); junction with the workspace folder given in upper case (`inside-workspace`); a real root whose `launchers` is a junction into the workspace (`inside-workspace`); a workspace folder that is itself a junction with the override naming the real path (`inside-workspace`); an 8.3 short name of the workspace runtime (`inside-workspace`); a `\\?\`-prefixed path (`inside-workspace`); a development fallback whose extension path is a junction into the workspace (`inside-workspace`); a genuine outside runtime still resolves. | RESOLVED |

Notes (not grounds):

- UNC loopback alias (residual, recorded): an override written as `\\localhost\C$\...` naming the workspace runtime resolves, because `realpathSync.native` keeps the UNC form and the comparison is by path string. The same would hold for a parent-component directory symlink whose target is such a UNC path (not reproducible here: symlink creation fails with EPERM on this host; junctions cannot target UNC paths). The override is read only in development and test mode, from the operator's own environment; workspace content cannot set it, and a root that is itself a link is refused. A robust follow-up would compare volume and file identity (`dev`/`ino`) instead of path strings. This is outside the Codex finding, which is about links.
- Two documented sub-properties survive mutation in the suite and were verified by the Judge's probes instead. Removing the `fresh` check in `makeDirs` leaves 15/15 passing, because the non-recursive timestamp mkdir already refuses every pre-existing directory; the `nested-path-exists` refusal is defence in depth that only a concurrent writer could reach. Removing the `embedded-runtime-override-linked` check also leaves 15/15, because the existing T2.3 cases are caught by the real-path comparison first; probes 1 and 2 above exercise the linked refusal directly.
- Behavioural side effects, fail-closed: a receipt file whose relative path is `backup.json`, or two receipt paths that differ only in case on a case-insensitive file system, now make the backup refuse instead of overwriting. Neither occurs in a Qor-logic receipt.
- A failed backup after the timestamp mkdir leaves a partial directory with no `backup.json`; `newestBackup` skips directories without a valid manifest.
- TOCTOU residual carries forward: a concurrent same-user process could swap a directory or the override root between the check and the use. This is not a privilege boundary. Recorded, not claimed closed.
- The containment check covers workspace folders, not the extension's other excluded folders (disclosed by the fix record).
- UNPLANNED (WARNING, disclosed): `FailSafe/extension/src/qorlogic/skillBackupFs.ts`, extracted to keep `skillBackups.ts` within the Razor file bound. The earlier warnings for `fakeEmbeddedSpawner.ts`, `src/test/qorlogic/embeddedRuntimeFixtures.cjs` and `skillBackupRestore.test.cjs` carry forward.

## Section 4 Razor

ESLint `max-depth: [error, 3]` on `skillBackups.ts`, `skillBackupFs.ts` and `embeddedRuntime.ts`: 0 problems. Files: 222, 62 and 121 lines. Changed functions are at most 22 lines (`writeBackup`, nesting 3, at the limit). The Judge's count matches the fix record's metrics table. No nested ternaries, stubs, TODOs or new dependencies.

## Verification commands

| Check | Result |
|---|---|
| governance-health skill-entry | all OK |
| `npm run compile` | exit 0 |
| `npm run lint` | 0 errors, 136 warnings |
| ESLint `max-depth: [error, 3]` on the three changed sources | 0 problems |
| `npm run test:node` | 1307 tests, 1296 pass, 0 fail, 11 skipped |
| `skillBackupRestore.test.cjs` + `embeddedRuntime.test.cjs` | 15/15; red-then-green confirmed by mutation (P1 and P2 above) |
| `npm test` (vscode-test, PowerShell, System32 first on PATH; Windows tar) | default 6228 passing, 34 pending, 0 failing (census 591/591); architecture-index 19 passing (census 5/5); exit 0 |
| `npm run test:runner-coverage` | PASS, 782 files |
| `integration-contracts.test.cjs` | 91/91 |
| Step 4.7 doc_integrity strict (tier `standard`) | PASS |
| Step 6.5 doc currency | WARN: README.md and CHANGELOG.md not touched (no release in scope) |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `npm run governance:ledger-fork` | exit 0 (1088 entries) |
| intent_lock verify | VERIFIED |
| skill_admission / gate_skill_matrix / substantiate_gates | ADMITTED / 32 skills, 0 broken / 10 gates, order verified |
| secret_scanner `--staged` and `--files` (changed files) | exit 0 |
| procedural_fidelity, dod_check, merge_velocity, ledger_commitment (9 artifacts), plan_text_consistency_lint `--check` | exit 0 |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no migrations) |
| install_drift | OK |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 814, verified 774, unverified 0, n/a 40; rc 0 |
| governance_index `--advance-last-reviewed 2026-12-02 --enforce` | rc 0 (no unregistered or tier3-unarchived drift) |
| gate_chain_completeness `--phase-min 52` | rc 0 (WARN: 0 phase-tagged sessions inspected) |
| seal_entry_check (Step 7.7) | not applicable here: it requires a `plan-qor-phase<N>-` plan name and fails identically ("no parseable latest entry") on the ledger as sealed at #1069; the Judge checked the appended entry by `verify-ledger` and `governance:ledger-fork` instead |

## Disposition

SEALED at Entry #1071. SKIP: version bump, CHANGELOG stamp and tag (no root version manifest; owner decisions 9 and 12; version stays 6.0.13), dist_compile (no skill change), session rotation. Not claimed: push, replies on the two Codex threads, exact-head CI, merge, release, signing. The Judge made no source, test, workflow or plan edit and no push, dispatch, comment, merge or release; it committed only the seal records.
