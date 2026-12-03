# IMPLEMENT report: plan-731 iteration 3 (#660, PR #731)

**Session**: `2026-11-29T0214-0294e7`. **Plan**: `.failsafe/governance/plans/plan-731-g4-modular-record-publication.md` iteration 3, sha256 fdf8722f972cda2739519e4bd27ac97276f9672752d6deba2e788838269b2efb; audit PASS L3 (re-chained Entry #1003, branch-local #978); iterations 1-2 VETO (re-chained #1001-#1002).

## Gate and lock

- `verdict_reconcile --report AUDIT-PLAN-iter3.md --artifact audit.json` -> 0 findings.
- `intent_lock capture` -> `LOCKED: 2026-11-29T0214-0294e7` (before any source commit).

## Commits

- `83afba61` merge of `origin/main@cabef616` into the branch (no conflict, no history rewrite).
- LD8 re-chain (in the records commit): META_LEDGER #976-#978 -> #1001-#1003 after main's #1000; SHADOW_GENOME Failure Entries #337-#338 -> #349-#350 after main's #348; map in `LEDGER-RECHAIN.md`. `qor-logic verify-ledger --post-anchor --boundary 382` -> post-anchor clean; `npm run governance:ledger-fork` -> rc 0 (1021 entries inspected).
- `fb13827c` the candidate (C1): 11 files whose committed Git blob sha256 equal `candidate-razor-sha256.txt` (`committed-blob-sha256.txt`, 11/11): eight payload files byte-identical, `record-io.cjs` 43b47da4... and `g4TsaOwnership.test.cjs` 619ee259... (LD1a Razor-only edits), `g4RecordEntrypoints.cjs` 32a220a5..., entrypoint with one added `require` and its comment; `docs/releases/G4_WITNESS_OPERATIONS.md` Phase 3 revision (C6 codes `RECORD_BUSY` lock/stage, `RECORD_PATH` output directory or ancestors; installed-host and crash/restart evidence under "Not provided"); `.github/workflows/cross-platform-compile.yml` comment line only (C4).

## Verification (Windows x64, Node v22.23.5 checksum-verified; C5)

- `node --test src/test/scripts/g4RecordAtomicity.test.cjs` -> 36 tests, 35 pass, 0 fail, 1 skipped (`pre-existing file or dangling symlink never gets replaced # SKIP file symlink denied by runner`) (`local-g4RecordAtomicity-win32.tap`).
- `node --test src/test/scripts/g4KeyTransition.test.cjs` -> 19 pass, 0 fail.
- `npm ci && npm run compile && npm run bundle && npm run test:node` -> 1241 tests, 1230 pass, 0 fail, 11 skipped (`local-test-node-win32.txt`).
- actionlint 1.7.12 on `cross-platform-compile.yml` -> exit 0.
- Mutation (C3): `g4RecordEntrypoints.cjs` against the original `records.cjs` (blob bf95438e, disposable worktree at the merge of main) -> E1-E3 pass, E4-E6 fail on `no reply.tsr in the foreign directory` (`mutation-original-records-win32.tap`).
- Outstanding: exact-head CI on ubuntu, windows and macos (C5, recorded at substantiation), seal, owner GO (workflow comment line, closure of #660 with installed-host and crash/restart evidence out of scope).

This is not a seal, merge or release.
