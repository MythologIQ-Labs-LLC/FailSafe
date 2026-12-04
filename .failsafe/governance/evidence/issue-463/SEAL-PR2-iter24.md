# SUBSTANTIATE: #463 PR-2 post-seal Codex containment amendment (plan iteration 24)

## Verdict: PASS; session sealed

**Date**: 2026-12-03
**Judge**: fresh-context independent Qor-logic Judge. It did not write the iteration-24 plan amendment, its audit, the C3 tests or the C3 fix.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 24, sha256 `69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f` (PLAN #1105; iteration 23 preserved at `pr2-plan-iter23.md`, sha256 `9893a4ec...`, equal to the plan sealed at #1104)
**Audit**: PASS L3 #1106 (`AUDIT-PR2-PLAN-iter24.md`, sha256 `2ffca2e5...`, equal to `.agent/staging/AUDIT_REPORT.md`)
**Implement**: #1107 (`IMPLEMENTATION-PR2-iter24-C3.md`, chain `3e08c7dc...`)
**Prior seal**: #1104 at `a5de8d88` (pushed)
**Under review**: `bea3ddab` (plan), `b9f0b2ae` (audit), `8029c39c` (tests first), `00df75f9` (fix), `ddfd6d18` (records)
**Target**: branch `feat/463-pr2-embedded-consumption` (local HEAD `ddfd6d18`, clean tree; pushed head `a5de8d88` is an ancestor)
**Ledger**: Entry #1108 (SESSION SEAL)

## Scope of `git diff a5de8d88 ddfd6d18`

23 files. Under `FailSafe/` exactly two files change:

- `src/qorlogic/containment.ts`, one line in `isWithinFolded`: `return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));` in place of the `!rel.startsWith('..')` test. The file stays at 170 lines (cap 170).
- `src/test/qorlogic/substrate/secretScannerOutput.test.cjs`, +80 lines: the T2.18 (d) matrix (W1-W25 on win32, P1-P13 on POSIX, rows built from the fixture root with no drive-letter literal) and (e1), (e2), (e3).

Everything else is governance records: plan iteration 24 and the preserved iteration 23, audit and implement reports, the implement gate script, gate files, `.agent/staging/AUDIT_REPORT.md`, META_LEDGER #1105-#1107 and GOVERNANCE_INDEX. No other source file, no workflow (`.github/` unchanged), no `FailSafe/extension/scripts/` file and no Qor package path changed. The publication block (decision 9) and the quota failover (decision 20) have no changed line; `verify:publish-block` rc 0.

## C3 verified independently

- **Red reproduced.** With `containment.ts` set to its `8029c39c` content and the tests of `8029c39c` (the test file is identical at `ddfd6d18`), T2.18 reports 17 tests, 11 pass, 5 fail, 1 skipped: (d) win32 rows misclassified exactly `W7, W8, W9, W14, W16, W18, W20, W23`; (e1) and (e2) fail at `ok`; (e3) passes; the POSIX rows skip on win32 by name. At `00df75f9` (equal to the head source): 16 pass, 0 fail, 1 skipped.
- **Mutations spot-checked by the Judge.** MC3a (the old `!rel.startsWith('..')`, byte-identical to the pre-fix line): the same 5 failures as the red step. MC3c (the `'..' + path.sep` clause dropped): 6 failures, (d) misclassifies exactly `W3, W4, W5, W6, W15, W17, W22, W25`, (e3) fails, and the T2.18 first case and parse-error case fail, as the implement record discloses (the fixture workspace lies below the default temporary folder). After each mutation the file was restored from a saved copy; sha256 `448d9e01...` before and after, `git status` clean, recompiled.
- **Bypass reproduction at the head**, with a scratch script outside the repository against the compiled `SecretScannerModule.run()` and `TEMP`/`TMP`/`TMPDIR` set to the candidate: `<ws>/..temp`, `<ws>/..temp/x`, `<ws>/..foo`, `<ws>/...` and `<ws>/.. ` each return `ok: false` with `secret-scan-refused:temp-inside-workspace`, 0 invoker calls and 0 `mkdtempSync` calls; the controls `inner` and `.hidden` refuse the same way.

## C4 evidence check (thread PRRT_kwDOQ-y_cs6-1TrF): PASS

As defined in plan iteration 24, at the head:

- (i) T2.16 `skillBackupAuthorization.test.cjs`: 25 tests (its 6 cases and their subtests), 25 pass, 0 fail. T2.17 `skillInstallAuthorization.test.cjs`: 31 tests, 30 pass, 0 fail, 1 skipped (`dangling symlink (priv)`, `EPERM: no symlink privilege`).
- (ii) T2.21 `containmentMatrix.write.test.cjs`: 88 tests, 72 pass, 0 fail, 16 skipped; `containmentMatrix.read.test.cjs`: 47 tests, 41 pass, 0 fail, 6 skipped. Every skip is labelled `EPERM: no symlink privilege` (symlink cells, unelevated host); no other skip.
- (iii) `git grep` of non-test sources: the only backup write call is `writePlannedBackup` at `QorLogicSkillIngestor.ts:161`, inside `runQorInstall`, after `authorizeSkillInstall` (`governedSkillInstall.ts`) has run `planBackup` and then `authorizeWrites(gate, 'skill-backup', ...)`; `writePlannedBackup` refuses `unauthorized-destination` as its first statement unless the authorized set equals its destination set. `backupReceiptFiles` has no remaining non-test caller.
- (iv) `isWithinFolded` has one caller, `SecretScannerModule.ts:41` (S7). `skillBackupPlan.ts` uses `checkContained` only, and `checkContained` does not call `isWithinFolded`. C3 does not touch the backup path.

Resolving the thread remains the owner's action; this record does not resolve it.

## Bindings and rulings

- `intent_lock verify`: VERIFIED (`2026-12-02T0315-a147ec`; plan `69f4b888...`, audit `2ffca2e5...`, head `b9f0b2ae`, captured before `8029c39c`).
- `verdict_reconcile` on `AUDIT-PR2-PLAN-iter24.md` against `audit.json` with the plan digest: 0 findings.
- Ledger #1104-#1107 recomputed: each Previous equals the prior Chain, each Chain = SHA256(content|previous), each report's LF SHA256 equals its Content Hash, #1105 (PLAN, no report) binds the plan hash; all four entries ASCII.

## Verification at HEAD `ddfd6d18`

| Check | Result |
|---|---|
| `npm run compile` / `npm run lint` | rc 0 / 0 errors, 137 warnings |
| `npm run test:node` | 1546 tests, 1511 pass, 0 fail, 35 skipped (equal to the implement record) |
| PR-2 suites | T2.16 25/25; T2.17 30 + 1 EPERM skip; T2.18 16 + 1 skip (POSIX rows on win32); T2.21 write 72 + 16 EPERM skips, read 41 + 6 EPERM skips; 0 fail |
| vscode-test | not re-run: the change is one predicate line used only by the node-tested S7 check |
| `test:citation-parity` | rc 0, 56 tracked plans |
| `verify-ledger --post-anchor --boundary 382` / `governance:ledger-fork` | post-anchor clean / rc 0, 1125 entries inspected before #1108 |
| governance-health / doc_integrity strict (tier `standard`) | 8/8 OK / PASS |
| skill_admission / substantiate_gates | ADMITTED / 10 gates, order verified |
| secret_scanner `--files` (files changed since `a5de8d88`) | rc 0 |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 821, verified 781, unverified 0, n/a 40; rc 0 |
| publication boundary (`collect_findings`, scope structural) | 724, unchanged from #1104; the 10 files added since `a5de8d88` have 0 findings, and no finding falls on a line added since `a5de8d88` |
| owner identifiers / local paths | no line added by `a5de8d88..HEAD` and no commit message contains the operator's account name, e-mail or a user-profile or local checkout path (the one pattern hit is the generic `%APPDATA%\Python\...` placeholder in the preserved iteration-23 plan copy) |
| `origin/main` | `ad94b9dd`, unchanged |

## Owner notes (recorded, not decided)

- P2-1 (revised), P2-2, P2-3 and P2-4 stand as **RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION**; none is accepted here. Alert #31 is not a false positive and is not dismissed.
- #244 tracking question: #244 does not mention rate limiting or alert #31; the owner confirms or names the tracking issue (carried to `MERGE-ADMISSION.md`).
- O-J1: `path.win32.relative` behaviour under length-changing Unicode case folds is Node's; verified on Node 24 only, not on the `engines.vscode ^1.101.0` floor's Node 22. Suggested follow-up: S7 on the ordinal `canonicalRemainder` primitive.
- O-J2: a folder-mounted volume could give `realpathSync.native` a non-drive spelling (W24 class); pre-existing, unchanged by C3.
- Pre-existing `startsWith('..')` sites on `main` (report-only): `intentDecision.ts:103` and `Axiom2Enforcer.ts:58` / `:68` sit on governance decision paths and merit priority in a separately owned issue. O-C3-1 and O-C3-2 stay report-only.

## Disposition

PASS; the session is sealed at ledger #1108 for HEAD `ddfd6d18`. C4: PASS. Not claimed: exact-head CI, any thread resolution, any alert dismissal, ready-for-review, merge, release or signing. The Judge made no source, test, workflow, plan or Qor package edit; it committed only these records.
