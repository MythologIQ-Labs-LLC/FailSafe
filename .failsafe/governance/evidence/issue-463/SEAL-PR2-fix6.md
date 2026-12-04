# SUBSTANTIATE: #463 PR-2 authorized and contained write paths (plan iteration 22)

## Verdict: VETO; session not sealed

**Date**: 2026-12-03
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation or the records under review.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 22, sha256 `6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e`
**Audit**: PASS L3 #1096 (`AUDIT-PR2-PLAN-iter22.md`, sha256 `4929bd41...`, equal to `.agent/staging/AUDIT_REPORT.md`)
**Implement**: #1097 (`IMPLEMENTATION-PR2-fix6.md`, sha256 `767a80d5...`, chain `edd63540...`, recomputed)
**Under review**: `d2b6f5ef` (source, tests, docs) and `1caa412c` (implement record, gate, ledger #1097); base `0694026c`
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `1caa412c` (clean tree); pushed PR head `58a11e2d` is an ancestor
**Ledger**: Entry #1098 (SUBSTANTIATE VETO)
**Host**: Windows 11, Node v24, CPython with qor-logic 0.176.1, no symlink privilege. Local paths and user names are redacted.

## Grounds

| ID | Category | Finding | Required action |
|---|---|---|---|
| S1 | Publication boundary (owner identifier) | `publication_boundary_lint` at HEAD reports 715 findings against 698 at main `ad94b9dd`. Two of the 17 added findings are on line 78 of `AUDIT-PR2-PLAN-iter14.md` (added by `7c9e5733`, ledger #1087, not yet pushed): a quoted `path.win32.relative` call whose two arguments spell the operator's real Windows profile path, account name included. That is a local user path and an owner identifier in committed text; it cannot be justified as a synthetic example, and the requested push would publish it. | Owner decision on a redaction of the hash-bound iteration-14 audit report (placeholder for the account name, with a recorded redaction note and re-derived Content Hash disclosure, or another owner-approved route), then re-run /qor-substantiate. The Judge does not edit hash-bound records. |
| S2 | Section 4 Razor (LD12) | LD12 binds every touched file: "no nested ternaries". Two new test files contain one each, used to label cells: `containmentMatrix.read.test.cjs:74` and `containmentMatrix.write.test.cjs:112` (`name === 'x:s' ? 'k' : /trail/.test(name) ? 'm' : 'l'`). `npm run lint` covers `src --ext ts` only, so it does not see them; the implement record's Razor table measured source files only. | Replace both with a lookup or a helper; re-measure the touched `.cjs` files with `no-nested-ternary`, `max-depth: 3` and `max-lines-per-function: 40`. |
| S3 | Reality vs Promise (T2.21 matrix) | The plan's T2.21 cell list requires S4 cells at step (6a) for (a) RC39, (b), (c), (i) RC38, (d), (g), (j) RC40, (e) RC38, (f) RC41 and (o) RC42, and RCR-7 makes the junction cells never-skip. The executed S4 (6a) cells are (dir), (c) and (d) at `.claude`, plus (f) through T2.17 (i3). Absent: (e) and (i) (never-skip junction cells), (g), (j), (o), and the privilege cells (a), (b). M3 names "(i) at S4 (RC38 -> RC40)", a row that does not exist. Disclosure 7 lists only (g) and (j). | Add the missing S4 (6a) cells (planted at `.claude`, citing the S3 (6a) lines as the plan states), re-run M1, M2, M3 and M13 against them, and correct disclosure 7. |

Behaviour is not in doubt: every probe below refused correctly. The grounds are a publication leak in a record the push would publish, and two places where the delivered tests fall short of the hash-bound plan.

## Item 1: the Codex P1 probe and every PR-2 mutation path

Independent probe through `installHost` on fixtures built with the suite's helpers (scenarios are the Judge's own), with an outside directory listed before and after:

| Scenario | HEAD `1caa412c` | Base `0694026c` |
|---|---|---|
| `.failsafe` a junction to an outside folder | `skill-backup-refused:backup-dir-linked`, 0 evaluations, 0 spawns, outside unchanged | `skill-backup-failed`, 0 evaluations |
| `.failsafe/backups/qor-skills/claude` a junction | `backup-dir-linked`, 0 evaluations, 0 spawns | `skill-backup-failed` |
| `.failsafe` replaced by a junction during the first evaluation | `backup-dir-linked` (pre-pass), 0 spawns, outside folder empty | host succeeds, 0 evaluations, 1 spawn |
| `.failsafe/backups/qor-skills` planted during evaluation | `backup-dir-linked`, 0 spawns, outside empty | host succeeds, 0 evaluations |
| receipt lists an absolute path outside the workspace | `outside-host-root`, 0 evaluations | same |
| `.claude/skills` a junction to an outside copy | `source-parent-linked`, 0 evaluations | `outside-host-root` |
| `.claude/skills` swapped during an install evaluation | `source-changed` (pre-pass), 0 spawns, outside copy unchanged | host succeeds, 0 evaluations |
| no write gate | `skill-install-refused:enforcement-unavailable`, 0 spawns | host succeeds, 1 spawn |
| backup ALLOW, install BLOCK | `skill-install-refused:enforcement:...`, 0 spawns, no backup tree | host succeeds |
| control, all ALLOW | succeeds, 7 evaluations, 1 spawn | succeeds, 0 evaluations |

Restore: no authorized set, a subset, `.claude` or `.claude/skills` swapped for a junction after authorization, and the backup directory swapped after authorization each refused with nothing written outside; the control restored 3 files. Seam-timed race (the timestamp directory swapped for a junction between two file writes): refused `backup-dir-linked` with 0 spawns, but one empty directory level was created in the outside target before the per-level check refused. That is inside the plan's declared TOCTOU boundary (header limitations: a link created after the last check and before the write it guards lies in the window the primitive narrows but cannot close); no file byte was written outside.

Mutation sites walked in source: backup (`planBackup`, pre-pass, `createBackupDir`, `copySources`, `writeExclusive`, `backup.json`), restore (`verifyRestore`, `restoreBackup` set check, `writeRestored` per-level and pre-temp checks, exclusive temp, rename, post-rename `lstat`), install (gate, both plans, both evaluations, backup, (6a) re-plan, spawn, (8b)-(8c) containment and membership), scanner (canonical temp outside the workspace checked before `mkdtempSync`, removed in `finally`), CLI (`list`/`info` only, refused before the availability check). The other spawn sites PR-2 rewired (`QorScriptInvoker`, `loadShadowGenome`) run read-only modules; `bootstrapWorkspace.ts:85` and `bootstrapServers.ts:74` are pre-existing writes the plan reports to the owner. RC rows spot-checked against code: RC12, RC24/RC25, RC29/RC30, RC38-RC43, RC57, RC61, RC94-RC99.

## Item 2: red/green and mutations

Green at HEAD (rebuilt): matrix write 64 pass 11 skip, matrix read 41 pass 6 skip, T2.16 25/25, T2.17 30 pass 1 skip, `writeAuthorization` 7/7, T2.18 10/10, `skillBackupRestore` 28/28, `legacyInstallClassify` 7/7, `embeddedRuntime` 9/9, `pythonSafePath` 6/6, `governanceReadiness` 4/4. Red on base `0694026c` source with the HEAD tests (separate worktree): matrix write 63 fail, read 47 fail, T2.16 25 fail, T2.17 29 fail, T2.18 10 fail (the record says 9 fail 1 pass; immaterial), `writeAuthorization` 6 fail.

Judge mutations on compiled `out/` in a separate worktree (restored byte-identical):

- M9 (scope check removed): red rows exactly "receipt verifier (j spelled) ... (n)" and "primitive unit rows"; "S2 source (n) RC12" stays green. M9+dotdot (also removing the `..` check in `checkSource`): S2 source (n) turns red. **Ruling: plan defect, not a test gap.** LD16 mandates the `..` check in `planBackup`, which refuses the (n) input with the same code `outside-host-root`; the RC12 Mutations cell ("M9 (n): accepted") was never walked through that second check. The implementation follows the plan, the scope check is load-bearing elsewhere, and the defense is layered. No fix before seal.
- `T2.17-existsSync-for-lstat`: **Ruling: the "unexercisable here" claim is incorrect; no code fix needed.** A dangling junction planted at the destination file path needs no privilege (`lstat` reports a link, `existsSync` false). At HEAD it refuses `skill-install-refused:destination-not-a-file:<rel>` with 0 evaluations; with existence taken from `existsSync` in the primitive's walk, planning passes and the fake installer spawns, while every PR-2 suite stays green. The named plan row (g) symlink runs on privileged hosts. Recommended with S3: add the unprivileged dangling-junction-at-destination row so the mutation is observed on unprivileged hosts.

## Item 3: D4 (0 failures)

- `test:node` at HEAD (Judge run): 1526 tests, 1495 pass, 2 fail, 29 skipped. The two are T13 (g) and LD20. Both also fail on main `ad94b9dd` and on `0694026c` built separately (T13 (g) asserts `pipAvailable === true`; LD20 re-runs that suite).
- vscode-test: the five timeout cases pass when run alone at HEAD (41 passing, 2 failing on the grep subset). The two bicameral install-handler cases fail with "pip was not found on a trusted path" at HEAD and identically on main `ad94b9dd` (same compiled test run under mocha on both). PR-2 does not touch the bicameral handler or the trusted-executable modules. The full vscode-test was not re-run by the Judge.
- **Ruling: D4 is unmet but the failures are pre-existing on main and environmental (host pip trust state); disclose, not blocking.**

## Item 4: disclosures

| # | Ruling |
|---|---|
| 1 matrix split into read/write plus shared fixtures | Accept (250-line bound) |
| 2 test-only `seams` sixth constructor parameter | Accept; the one production caller passes five arguments |
| 3 extra export `destinationSetChanged` | Accept; it is step (6a) as planned |
| 4 fixture corrections (q1a message, (t) `other/`) | Accept; no expected outcome changed |
| 5 M9 S2 (n) green | Accept as a plan defect (Item 2) |
| 6 existsSync-for-lstat | Accept the disclosure, reject its reasoning (Item 2) |
| 7 S4 (6a) coverage | Reject as stated: the gap is wider (S3) |
| 8 backup write attempted with no authorized set | Accept; fails closed at RC25 |
| 9 baseline environment | Accept; verified (Item 3) |

## Item 5: other checks

| Check | Result |
|---|---|
| `intent_lock verify` | VERIFIED (plan 6835d5f7, audit 4929bd41, head 0694026c, captured before d2b6f5ef) |
| Section 4 on changed `.ts` source | 0 new findings; `main.ts` and `bootstrapServers.ts` net 0 lines, `activate`/`bootstrapServers` pre-existing; new files 170/139/147/98 lines, longest function 40 (`scan`) |
| Section 4 on touched tests | S2 (two nested ternaries); `skillBackupRestore.test.cjs:65` depth 4 pre-existing (9799422f, observed at #1084) |
| Stubs, TODO, console.log | none in the changed source |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | 1115 entries inspected, no fork |
| #1096 and #1097 hashes | report hashes and chain recompute |
| governance-health | 8/8 OK |
| doc_integrity strict (tier `standard`) | PASS |
| FEATURE_INDEX FX1026-FX1029 | present, each cites its LD and an existing suite |
| publication boundary | 715 vs 698. Added findings: iteration-14 audit 8 (line 78 two: S1; six synthetic `JOHNSM~1`, `johnsmith`, `Q:\inner` examples), iteration-15 audit 3 (`W:\inner`, `C:\...`, `X:\\`), iteration-16 audit 1 (`C:\Users\<me>`), iteration-17 audit 2 (`W:\ws`, `c:\users\...`), ledger #1087/#1088 two (`Q:\inner`, `W:\inner`), Shadow Genome #400 one (`JOHNSM~1`). Fifteen are illustrative vectors with no real user or host data and are justified individually; the two on line 78 are not (S1). Files added by `d2b6f5ef`/`1caa412c`: 0 findings. |

## Disposition

VETO. The session is not sealed and nothing is pushed. Required: S1 (owner decision on redacting the iteration-14 audit report), S2 and S3 (an implement addendum), then re-run /qor-substantiate. Shadow Genome #408. The Judge made no source, test, workflow, plan or Qor package edit, and no push, dispatch or comment. It committed only these records. Probe trees stayed under the session scratchpad and OS temp; no subst or net use mapping was created and the owner's Q: mapping was not touched.
