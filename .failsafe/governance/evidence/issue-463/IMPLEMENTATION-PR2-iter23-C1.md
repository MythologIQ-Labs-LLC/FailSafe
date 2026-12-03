# IMPLEMENTATION ADDENDUM - #463 PR-2 plan iteration 23 (post-seal CodeQL amendment, C1)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 23, sha256 9893a4ec0b4abc82c492a35a1eaeb2dd5a1f15e3e1dfe38934b7c4ab468a313c (audit PASS L3 #1102)
**Audit report**: `AUDIT-PR2-PLAN-iter23.md`, sha256 5cf0f9de8eb35beaeec24e818c8730579878b3a9a03450f82048d2a65410efe1. It equals `.agent/staging/AUDIT_REPORT.md`.
**Prior**: sealed at `4092da0e` (seal #1100); plan #1101; audit #1102 at `468b57f8`
**Commit**: `81de773a` (test-only: `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs`, 1 line changed)

## Step 5.5 intent lock and verdict reconcile

The lock was captured before any edit, from the worktree root:

| Field | Value |
|---|---|
| `plan_hash` | `9893a4ec0b4abc82c492a35a1eaeb2dd5a1f15e3e1dfe38934b7c4ab468a313c` (iteration 23) |
| `audit_hash` | `5cf0f9de8eb35beaeec24e818c8730579878b3a9a03450f82048d2a65410efe1` |
| `head_commit` | `468b57f885f0e8014247e9c6fd0cecdb352c5a6f` |
| `captured_ts` | `2026-12-03T20:53:12.236966Z` |

`intent_lock capture` returned LOCKED and `verify` returned VERIFIED. The gate `audit.json` records verdict PASS with `target_content_hash` equal to the plan hash.

`verdict_reconcile` (plan digest 9893a4ec) returned one finding: `report-unreadable: no **Target** line`. The report does have a Target line, but a comma follows the closing backtick (`` `...plan-v610-463-pr2-embedded-consumption.md`, iteration 23, ... ``). `verdict_dialect.TARGET_RE` only accepts whitespace before a trailing qualifier. This is a report-format mismatch, not a disagreement between the verdict and the target. The report is hash-bound and was not edited. It is disclosed here for the Judge.

## What changed

C1 only. `rejectsCorrupt` in `embeddedRuntime.test.cjs` used to build `new RegExp(...)` from `expectPath`, escaping only `.`. It now passes `assert.rejects` a validation function:

```js
(e) => e instanceof Error && e.message === `embedded-runtime-corrupt:${expectPath}`
```

The four call sites and their expected paths are unchanged. No RegExp is built from input, no other file changed, and the file stays at 246 lines.

Alert #31 (`js/missing-rate-limiting`, `ConsoleRouteRegistrar.ts`) belongs to owner decision P2-1. I made no change for it and dismissed nothing.

## Red step (in-repository)

1. With the old helper in place, I changed the expected path of the `__pycache__` call to `'__pycache__/x.py[c]'` and ran `node --test --test-name-pattern='T2.2 a changed byte' src/test/qorlogic/embeddedRuntime.test.cjs`. Result: `✔ T2.2 a changed byte, an extra file, a deleted file and a symlink each reject naming the path`, pass 1, fail 0. The old helper accepted a wrong expected path, because the character class `[c]` matched `c`.
2. With the new helper and the same wrong path, the same command gave `✖ T2.2 ...`, pass 0, fail 1, with `AssertionError [ERR_ASSERTION]: The validation function is expected to return "true". Received false`.
3. I restored the real path, `'__pycache__/x.pyc'`. `embeddedRuntime.test.cjs` then ran 9 tests: 9 pass, 0 fail.

The compiled `out/` was rebuilt with `npm run compile` (exit 0) before step 1.

## Section 4 Razor

- The helper is still 5 lines.
- ESLint with `no-nested-ternary`, `max-depth: 3` and `max-lines-per-function: 40` on the file reports 0 problems.
- File length is 246, unchanged (bound 250).
- No new dependency.

## Validation (`FailSafe/extension`, tree `81de773a`)

- `npm run compile`: exit 0.
- `npm run lint`: 0 errors, 137 warnings (unchanged).
- `npm run test:citation-parity`: rc 0 (56 tracked plans).
- `npm run test:node`: 1539 tests, 1505 pass, 0 fail, 34 skipped. T13 (g) and LD20, which failed at #1097-#1099 for host pip state, passed in this run; that is environmental, and this change does not touch them.
- **T2.x suites**:

  | Suite | Result |
  |---|---|
  | T2.16 `skillBackupAuthorization` | 25/25 |
  | T2.17 `skillInstallAuthorization` | 30 pass, 1 skip (EPERM) |
  | T2.18 `secretScannerOutput` | 10/10 |
  | `writeAuthorization` | 7/7 |
  | T2.21 matrix write | 72 pass, 16 skip (EPERM) |
  | T2.21 matrix read | 41 pass, 6 skip (EPERM) |
  | `skillBackupRestore` | 28/28 |
  | `legacyInstallClassify` | 7/7 |
  | T2.2 `embeddedRuntime` | 9/9 |
  | `pythonSafePath` | 6/6 |
- `governance:ledger-fork`: no fork. `verify-ledger --post-anchor --boundary 382` and `governance-health`: see the handoff for this entry.
- `publication_boundary_lint`: 724 findings. The set is identical to the one before this cycle, so this cycle adds no finding. This record and its gate script add 0.
- vscode-test: not re-run. Only a `node --test` file changed.

## Not claimed

No push, PR comment, alert dismissal, seal, merge or release. The intent lock file is local and not committed. Substantiation is outstanding.
