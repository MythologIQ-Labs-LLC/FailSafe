# SUBSTANTIATE: #463 PR-2 embedded runtime consumption (plan iteration 8), re-run after the GitHub Codex fixes

## Verdict: PASS; session SEALED

**Date**: 2026-12-02
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation or the fixes.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 8, sha256 `2ec39ffc7f5e066090490ea7cae17f40b5505a42c76900bbea5e1551d14ad1af` (unchanged)
**Audit**: PASS L3 #1063 (`AUDIT-PR2-PLAN-iter8.md`)
**Prior seal**: #1067 at `33198beb` (`SEAL-PR2-iter2.md`)
**Fix**: commit `9799422f`; record `IMPLEMENTATION-PR2-fix2.md`, Entry #1068
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `25b312e7` (clean tree)
**Ledger**: Entry #1069 (SESSION SEAL)
**Host**: Windows 11, Node v24, CPython 3.11 with qor-logic 0.176.1 run through `python -m`. Local paths and user names are redacted.

## Scope of change since the prior seal

`git diff --stat 33198beb..HEAD`: 11 files. Source: `skillBackups.ts` only. Tests: new `skillBackupRestore.test.cjs` (104 lines) and `legacyInstallClassify.test.cjs` (250 -> 244; backup count 2 -> 3, the receipt filtered from the digest comparison, the re-hash case moved). Contract: `docs/architecture/integrations/qor-logic-consumer.md` (two citations re-anchored, `:198 -> :208` and `:219 -> :213`; one sentence now says the receipt is backed up as the last entry). Everything else is governance records (fix record, implement gate script, implement gate and provenance, ledger #1068). Nothing under `.github/`, `FailSafe/extension/scripts/`, plans or `.vscodeignore` changed.

## Codex thread dispositions

| Thread | Finding at `33198beb` | Verification at `25b312e7` | Disposition |
|---|---|---|---|
| P1 | restore temp path `${dest}.failsafe-restore-${pid}` was predictable; a symlink planted there was followed by `writeFileSync` (write outside the workspace) and by the digest check | `writeExclusive` opens with `fs.openSync(tmp, 'wx', 0o644)` (O_CREAT\|O_EXCL; on Windows CREATE_NEW, which fails on any existing name or reparse point). Name suffix `randomBytes(12)` (96 bits). Writes go through that handle only, then fsync, close, rename. `rename` replaces a link at the destination; it does not follow it. After the rename a link or non-file at the destination returns `destination-linked` before the digest is read. `temp-exists` returns before the `try/finally`, so a planted path is never removed. Any other failure removes the temp file. Mutations on a scratch copy of the compiled module: `'wx' -> 'w'` makes the planted-temp case fail (4 pass, 1 fail); with the `temp-exists` early return disabled, the same case fails because the plant is removed. Judge probes: a junction planted at the temp name gives `temp-exists`, the outside directory stays empty and the junction remains. A dangling junction as the parent directory gives `write-failed`, with nothing created outside. A junction at the receipt destination is refused before any write (`destination-not-a-file`). A `writeSync` failure leaves no temp file. | RESOLVED |
| P2 | the backup did not include `.qorlogic-installed.json`, so after reinstall and restore the verifier failed | `backupReceiptFiles` appends the receipt through the same `checkSource` (absolute path, regular file and not a link, `within` host base, per-file and total bounds) after every listed file. The count bound reserves a slot (`listed.length + 1 > MAX_FILES`). Restore handles the receipt like any other entry: the same `verifyRestore` containment, `lstat` bounds, exact set and digest checks, then the same exclusive write and re-hash, last in manifest order. `recordPath` is under `base` for every host layout. Mutation: dropping `files.push(rec)` makes the round-trip case fail (4 pass, 1 fail). In the round trip, `verifyHostInstallReceipt` passes and the install classifies as equal 0.169.0. | RESOLVED |

Notes (not grounds):

- The file-symlink plant variant skips on this host. Symlink creation fails here with EPERM, which the Judge confirmed. The regular-file plant exercises the same `EEXIST` refusal, because `wx`/CREATE_NEW refuses any existing name. The Judge's junction-plant probe adds a reparse-point case. POSIX O_EXCL does not follow symlinks. This counts as honest coverage.
- Two documented sub-properties survive mutation in the test suite. A predictable suffix (`String(process.pid)`) and removal of the failure-path cleanup still leave 5/5 passing. The test titled "temp names are unpredictable and leave nothing behind" checks a successful restore and the absence of leftovers, not unpredictability. It invokes `restoreBackup` and asserts output, so it is not presence-only. The Judge verified both properties independently: by code inspection (`randomBytes(12)`), and with a `writeSync`-failure probe, which left no temp file. With O_EXCL, a predictable name enables only a refusal (denial of service), never an outside write.
- TOCTOU residual: a concurrent process could swap a parent directory between `verifyRestore` and the write. That process would need write access to the workspace and would run as the same user, so this is not a privilege boundary. The post-rename `lstat` refusal narrows the window. The residual is recorded, not claimed closed.
- The contract citation `skillBackups.ts:102` (`manifestSha256: manifestDigest(files)`) now resolves at line 105. That is inside the contract checker's three-line tolerance (`integration-contracts.test.cjs`, passing). A re-anchor is advisable.
- UNPLANNED (WARNING): `skillBackupRestore.test.cjs`. The fix record discloses it as a split that keeps `legacyInstallClassify.test.cjs` under 250 lines. The earlier warnings for `fakeEmbeddedSpawner.ts` and `src/test/qorlogic/embeddedRuntimeFixtures.cjs` carry forward.

## Verification commands

| Check | Result |
|---|---|
| governance-health skill-entry | all OK |
| `npm run compile` | exit 0 |
| `npm run lint` | 0 errors, 136 warnings |
| ESLint `max-depth: [error, 3]` on `skillBackups.ts` | 0 problems (249 lines; changed functions at most 22 lines, nesting at most 2) |
| `npm run test:node` | 1305 tests, 1294 pass, 0 fail, 11 skipped |
| `skillBackupRestore.test.cjs` | 5/5; red-then-green confirmed by mutation (P1 and P2 above) |
| `npm test` (vscode-test, PowerShell, System32 first on PATH) | default 6228 passing, 34 pending, 0 failing (census 591/591); architecture-index 19 passing (census 5/5); exit 0 |
| `npm run test:runner-coverage` | PASS, 782 files |
| Step 4.7 doc_integrity strict (tier `standard`) | PASS |
| Step 6.5 doc currency | WARN: README.md and CHANGELOG.md not touched (no release in scope) |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `npm run governance:ledger-fork` | exit 0 (1086 entries) |
| intent_lock verify | VERIFIED |
| skill_admission / gate_skill_matrix / substantiate_gates | ADMITTED / 32 skills, 0 broken / 10 gates, order verified |
| secret_scanner `--staged` and `--files` (changed files) | exit 0 |
| procedural_fidelity, dod_check, merge_velocity, ledger_commitment (8 artifacts), plan_text_consistency_lint `--check` | exit 0 |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no migrations) |
| install_drift | OK |
| feature_index_verify `--snapshot 2026-11-29T1625-7fd869` | total 814, verified 774, unverified 0, n/a 40; rc 0 |

## Disposition

SEALED at Entry #1069. SKIP: version bump, CHANGELOG stamp and tag (no root version manifest; owner decisions 9 and 12; version stays 6.0.13), dist_compile (no skill change), session rotation. Not claimed: push, replies on the two Codex threads, exact-head CI, merge, release, signing. The Judge made no source, test, workflow or plan edit and no commit, push, dispatch, comment, merge or release.
