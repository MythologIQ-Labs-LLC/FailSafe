# SUBSTANTIATE: #463 PR-2 authorized and contained write paths (plan iteration 22, after VETO #1098)

## Verdict: PASS; session sealed

**Date**: 2026-12-03
**Judge**: fresh-context independent Qor-logic Judge (the Judge of VETO #1098). It did not write the plan, the audits, the implementation, the addendum or the redaction.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 22, sha256 `6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e` (unchanged)
**Audit**: PASS L3 #1096 (`AUDIT-PR2-PLAN-iter22.md`, sha256 `4929bd41...`, equal to `.agent/staging/AUDIT_REPORT.md`)
**Prior seal**: VETO #1098 (`SEAL-PR2-fix6.md`, grounds S1-S3; Shadow Genome #408)
**Under review**: `e202986f` (redaction re-chain, note `REDACTION-PR2-iter14.md`), `6f47cc68` (tests), `be394687` (addendum `IMPLEMENTATION-PR2-fix6-addendum.md`, gate `implement-iter8.json`, ledger #1099)
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `be394687` (clean tree); pushed PR head `58a11e2d` is an ancestor
**Ledger**: Entry #1100 (SESSION SEAL)
**Host**: Windows 11, Node v24, CPython with qor-logic 0.176.1, no symlink privilege. Local paths and user names are redacted.

## S1 closed: redaction and re-chain

- **Absence**: in every one of the 30 commits in `58a11e2d..HEAD` the set of files containing a profile path with the operator's account name is identical to main `ad94b9dd` (14 historical `.agent/staging` reports already published on main). No line added or removed by any commit in the range contains the account name, and no commit message does. The search used the original string; it is not repeated here.
- **Rewrite scope**: the 27 rewritten commits pair one-to-one with the pre-rewrite commits (same subjects). Each pair differs only in `AUDIT-PR2-PLAN-iter14.md` (21 commits) or `.agent/staging/AUDIT_REPORT.md` (the two commits where it was a copy of that report), and the only changed line is line 78, where the account-name segment of the two quoted path arguments became `<USER>` and `<user>`. The pre-rewrite tip and `5d532757` differ in that one line only.
- **Re-chain**: the old #1087 Content Hash `76d04d5f...` equals the pre-rewrite report; the new `3e3eef85...` equals the committed report. Recomputed from #1086: #1087-#1099 each have Previous equal to the prior Chain, Chain = SHA256(content|previous), and the report's LF SHA256 equal to its Content Hash. The `e202986f` ledger diff changes only Content (one), Previous and Chain lines.
- **Old-hash citations**: `IMPLEMENTATION-PR2-fix6.md`, `SEAL-PR2-fix6.md` and the HMAC-bound substantiate gate files keep the chain values they cited when written; the note maps each one. Accepted: editing them would change bound Content Hashes or forge a Judge artifact, and the same convention was used for `LEDGER-RECHAIN-R2.md`.

## S2 closed

Both nested ternaries are replaced by the `UNSAFE` lookup exported from `containmentFixtures.cjs`; test names and order are unchanged. ESLint `no-nested-ternary`, `max-depth: 3` and `max-lines-per-function: 40` over every `.cjs` test PR-2 touches: no finding in a file this cycle changed; the remaining findings (`integration-contracts.test.cjs` 32, `bootstrapWorkspaceAssembleReport.test.cjs` 1, `substrate-command.test.cjs` 2) equal main, and `skillBackupRestore.test.cjs:65` depth 4 is the one observed at #1084.

## S3 closed

Matrix write: 88 tests, 72 pass, 16 skip (EPERM file-symlink cells only), 0 fail. New executed rows: S4 at (6a) (e) and (i) at `.claude` (junction, never skip, both pass), (g), (j), (o), (f); S3 at (6a) (f); the unprivileged "S3 (e) dangling junction at the destination RC30". Skipped with the EPERM reason: S3/S4 (6a) (a), (ef) and S4 (6a) (b).

Judge mutations on compiled `out/qorlogic/containment.js` (restored byte-identical after each):

| Mutation | New rows red |
|---|---|
| M3 (links accepted as directories in the walk) | S3 and S4 (6a) (c), (e), (i); M3's named row S4 (i) (6a) now exists and is red |
| M1 (`realpathSync` for `.native`) | S3 and S4 (6a) (d), (g), (j), (o) |
| M2 (step (4) removed) | the same eight |
| M13 (case-mismatch accepted) | S3 and S4 (6a) (o) |
| M4 (`nlink` check removed) | S3 and S4 (6a) (f) |
| existsSync in place of `lstat` for the target | the new dangling-junction row |

The rows are non-vacuous: each plants during a gate evaluation of a `.claude` destination, asserts the exact code, zero spawns and an unchanged outside tree, and turns red under its mutation.

## Intent lock

`intent_lock verify`: VERIFIED. The lock binds plan `6835d5f7...` and audit `4929bd41...` (both unchanged; the snapshots hash equal) at head `e202986f`, captured 2026-12-03T19:47:57Z, after the rewrite and before `6f47cc68`. The re-capture was needed because the rewrite renamed the earlier captured head; the addendum discloses that the three test files were edited but not committed at capture. Accepted: the plan and audit binding, which is what the lock guards, is unchanged.

## Publication boundary

724 findings at HEAD vs 698 at main. Added-file and modified-file deltas, each justified:

| File | Delta | Strings | Justification |
|---|---|---|---|
| `AUDIT-PR2-PLAN-iter14.md` | 8 | line 22, 108, 109 (`JOHNSM~1`, `johnsmith`): 8.3-name example; line 104 subst example; line 78 two placeholders `<USER>`/`<user>` | synthetic examples and placeholders, no user or host data |
| `AUDIT-PR2-PLAN-iter15.md` | 3 | subst `W:` example, elided path, `X:` existence probe | synthetic |
| `AUDIT-PR2-PLAN-iter16.md` | 1 | `Users\<me>` placeholder | synthetic |
| `AUDIT-PR2-PLAN-iter17.md` | 2 | subst `W:` example, elided path | synthetic |
| `SEAL-PR2-fix6.md` | 9 | line 90, the VETO report's own table quoting the strings above | quotation of synthetic strings |
| `docs/META_LEDGER.md` | 2 | #1087, #1088 subst examples | synthetic |
| `docs/SHADOW_GENOME.md` | 1 | #400 8.3-name example | synthetic |

Files added by the implementation and the addendum: 0 findings. This report adds none.

## Verification at HEAD `be394687`

| Check | Result |
|---|---|
| `npm run compile` / `npm run lint` | rc 0 / 0 errors, 137 warnings |
| `npm run test:node` | 1539 tests, 1503 pass, 2 fail, 34 skipped; the two (T13 (g), LD20) fail identically on main `ad94b9dd` (host pip trust state), D4 unmet but pre-existing and disclosed |
| PR-2 suites | matrix write 72/16 skip, read 41/6 skip, T2.16 25, T2.17 30/1 skip, T2.18 10, `writeAuthorization` 7, `skillBackupRestore` 28, `legacyInstallClassify` 7, `embeddedRuntime` 9, `pythonSafePath` 6; 0 fail |
| vscode-test | not re-run: changes since VETO #1098 are three node-test `.cjs` files and governance records; the #1098 findings (5 timeouts pass alone, 2 bicameral pip cases fail identically on main) stand |
| runner-coverage / integration-contracts | PASS 791 / 91/91 |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | rc 0, 1117 entries before #1100 |
| governance-health | 8/8 OK |
| doc_integrity strict (tier `standard`) | PASS |
| skill_admission / gate_skill_matrix / substantiate_gates | ADMITTED / 0 broken / 10 gates, order verified |
| secret_scanner `--files` (files changed since main) | rc 0 |
| procedural_fidelity, merge_velocity, data_api_acl, install_drift | rc 0 / rc 0 / SKIP (no SQL) / OK |
| skill_size_budget | WARN only (37.0 KB) |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 821, verified 781, unverified 0, n/a 40; rc 0 |

Behavioural findings of #1098 Item 1 (the Codex P1 probe: every write path authorized and contained before mutation, refusal before any spawn) are unaffected: no source changed since `d2b6f5ef`'s rewritten counterpart `0e9246d8`.

## Rulings carried from #1098

M9 S2 (n): plan defect, no fix. existsSync-for-lstat: now observed by the dangling-junction row. D4: unmet, pre-existing on main, disclosed. Disclosures 1-6, 8, 9 accepted; disclosure 7 corrected by the addendum. Residual (plan-declared TOCTOU): a junction swapped between per-level checks can cause one empty directory level outside before refusal; no file byte.

## Disposition

PASS; the session is sealed at ledger #1100 for HEAD `be394687`. Owner items: N59 (enforce-mode intent requirement for skill install, owner confirmation pending) and merge GO; see `MERGE-ADMISSION.md`. Not claimed: exact-head CI, the Codex thread disposition, ready-for-review, merge, release or signing. The Judge made no source, test, workflow, plan or Qor package edit; it committed only these records.
