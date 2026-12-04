# IMPLEMENTATION - #463 PR-2 fail-closed restore verdicts and intent lock (seal #1081 S1 and O1, plan iteration 11)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 11, sha256 bee0c1790d85a1ed778951dce33e5abd85e86e285b4a641ad09424fc99b99ce8 (audit PASS L3, ledger #1082, chain 7ad524bd827c1bbf6c62bf4c046bdbd02875c376fb68bafa65a35a8b009e1143)
**Audit report**: `AUDIT-PR2-PLAN-iter11.md`, sha256 3ffd114d3cb894bc836d63c6d74bf5f4e5efa50b1a171649d08fae2accb34b22, byte-identical to `.agent/staging/AUDIT_REPORT.md` at capture (`cmp` exit 0)
**Prior**: implement #1080 (`IMPLEMENTATION-PR2-fix4.md`, plan iteration 10, source `06417080`); substantiate VETO #1081 (`SEAL-PR2-fix4.md`, S1 intent lock drift, observation O1); Shadow Genome #397
**Base head**: `7e638bbf` (audit commit for #1082)
**Commit**: `52dfa17b` (source, tests, FX1025 row, contract doc)

## Step 5.5 intent lock (D3, seal #1081 S1, N57)

Run first, before any source or test edit, from the worktree root, with `.agent/staging/AUDIT_REPORT.md` byte-identical to `AUDIT-PR2-PLAN-iter11.md` (nothing wrote that file between the audit and the capture):

```
$ qor-logic reliability intent_lock capture --session 2026-12-02T0315-a147ec --plan .failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md --audit .agent/staging/AUDIT_REPORT.md
LOCKED: 2026-12-02T0315-a147ec
(exit 0)
$ qor-logic reliability intent_lock verify --session 2026-12-02T0315-a147ec
VERIFIED: 2026-12-02T0315-a147ec
(exit 0)
```

The lock `.qor/intent-lock/2026-12-02T0315-a147ec.json` (gitignored, local to this worktree) binds:

| Field | Value |
|---|---|
| `plan_hash` | `bee0c1790d85a1ed778951dce33e5abd85e86e285b4a641ad09424fc99b99ce8` (iteration 11) |
| `audit_path` | `.agent/staging/AUDIT_REPORT.md` |
| `audit_hash` | `3ffd114d3cb894bc836d63c6d74bf5f4e5efa50b1a171649d08fae2accb34b22` (`AUDIT-PR2-PLAN-iter11.md`) |
| `head_commit` | `7e638bbff30eea5d84cc3d7404a152aa7484826c` |
| `captured_ts` | `2026-12-02T20:24:49.367291Z` |

Disclosure: plan iteration 10 was implemented (`06417080`, record `IMPLEMENTATION-PR2-fix4.md`, #1080) without the Step 5.5 capture, so the session lock still bound plan iteration 8 (`2ec39ffc...`, `AUDIT-PR2-PLAN-iter8.md`, head `6623f36f`) when the seal ran, and the seal vetoed on it (#1081, S1). No hash-bound record was edited to correct this: `IMPLEMENTATION-PR2-fix4.md`, `SEAL-PR2-fix4.md`, the iteration-10 gate artifacts and ledger #1080-#1082 are unchanged. This capture binds iteration 11, the plan this record implements.

## Fix (LD5 verdict handling, iteration 11, O1)

`FailSafe/extension/src/qorlogic/restoreAuthorization.ts` (71 lines, plan bound 80):

- NEW module-private `refusalText(text: unknown): string` (`:36-38`) returns `text` when `typeof text === 'string' && text.trim() !== ''`, otherwise `'verdict-malformed'`.
- `evaluateDestination` (`:41-59`): the two text returns become `return refusalText(verdict.violation);` (`:56`, under `status === 'BLOCK'`) and `return refusalText(verdict.reason);` (`:57`, under `status === 'ESCALATE'`). The `catch` (`evaluation-failed`, `:53`), the timeout (`evaluation-timeout`, `:54`), the `ALLOW` branch (`:55`, the only statement that returns `undefined`) and the final `return 'evaluation-failed';` (`:58`) are unchanged.
- The module header and the `evaluateDestination` doc comment state the fail-closed rule. `rel` remains label-only (`:68`); `ProposedAction`, the decisions and the authorized set are unchanged.

`docs/architecture/integrations/qor-logic-consumer.md`: the restore-refusal paragraph now states `verdict-malformed` and that only an exact `ALLOW` proceeds, citing `restoreAuthorization.ts:56` and `:58`; the moved citations are re-anchored (`:44` -> `:50` `proposedBy`, `:59` -> `:65` `enforcement-unavailable`, `:48` -> `:54` `evaluation-timeout`). `skillBackupRestore.test.cjs:152` is unchanged. `docs/FEATURE_INDEX.md` FX1025: LD5 iterations 10 and 11, T2.15 h-j behaviour added; totals unchanged (836 / 777 verified / 40 n/a).

## Tests: T2.15 (h)-(j)

`FailSafe/extension/src/test/qorlogic/skillBackupRestore.test.cjs` (240 lines, plan bound 250). A helper `refusesEach(t, tag, verdicts, why)` runs each variant as a node:test subtest with a fresh `changedBackup` and a fresh `fakeGate` (N55), through the same `gatedRestore` sequence (plan, authorize, restore), and asserts the exact error `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:<why>`, `gate.actions.length === 1` and the host state unchanged.

- (h) `BLOCK`: missing `violation`, `''`, `'   '` and, per N56, `violation: 42` -> `verdict-malformed`.
- (i) `ESCALATE` (`escalationTo: 'HUMAN_REVIEW'`): missing `reason`, `''`, `'   '` and, per N56, `reason: 42` -> `verdict-malformed`.
- (j) `{ status: 'DENY', reason: 'x' }`, `{ status: 'allow', reason: 'x' }`, `{ reason: 'x' }`, `null` -> `evaluation-failed`.

### Red against the unchanged `restoreAuthorization.ts` (base `7e638bbf`, tests added, compiled)

`node --test src/test/qorlogic/skillBackupRestore.test.cjs`: 28 tests, 18 pass, 10 fail (exit 1). Per N53, the observed failure per variant, not the plan's single sentence. The "writes" column is from a scratch probe running the same plan/authorize/restore sequence against the same compiled module and reading `SKILL.md` afterwards:

| Variant | Observed `error` (expected `...:verdict-malformed`) | Restore wrote? | Evaluations |
|---|---|---|---|
| (h) BLOCK missing | `undefined` (result `{ ok: true, restored: 2 }`) | yes, `SKILL.md` = `# original` | 2 |
| (h) BLOCK `''` | `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:` | no | 1 |
| (h) BLOCK `'   '` | `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:   ` | no | 1 |
| (h) BLOCK `42` | `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:42` | no | 1 |
| (i) ESCALATE missing | `undefined` (result `{ ok: true, restored: 2 }`) | yes, `SKILL.md` = `# original` | 2 |
| (i) ESCALATE `''` | `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:` | no | 1 |
| (i) ESCALATE `'   '` | `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:   ` | no | 1 |
| (i) ESCALATE `42` | `skill-restore-refused:enforcement:skills/qor-audit/SKILL.md:42` | no | 1 |

So only the two missing-text variants fail because the restore succeeds and writes (the seal's O1 probe); the empty, whitespace and non-string variants already refused without writing and fail on the error label only. (j) passed on all four variants against the unchanged code, as the plan predicts (regression lock).

### (j) mutation: final `return 'evaluation-failed';` -> `return undefined;`

Applied to `restoreAuthorization.ts:52` (base numbering), compiled, run: 28 tests, 13 pass, 15 fail (exit 1). All four (j) subtests fail with `actual: undefined` (the restore was authorized and succeeded): `unknown status`, `wrong case`, `no status`, `null`. (h) and (i) were also red (unfixed code). The file was restored from a copy and `git diff` was empty before the fix.

### Green after the fix

Compiled, run: 28 tests, 28 pass, 0 fail (exit 0); all 12 (h)-(j) subtests pass and (a)-(g) and the six T2.8 cases stay green.

### Post-fix mutation: `refusalText` -> `return text as string;`

Compiled, run: 28 tests, 18 pass, 10 fail (exit 1): all eight (h) and (i) subtests red, (j) green. The file was restored from a copy (`cmp` equal) and recompiled before validation.

## Function metrics (physical lines / max nesting)

| Function | Lines / nesting |
|---|---|
| `refusalText` (new) | 3 / 0 |
| `evaluateDestination` | 19 / 2 (unchanged shape) |
| `authorizeRestore` | 10 / 2 (unchanged) |
| `refusesEach` (test, new) | 12 / 2 |

ESLint (`npm run lint`, includes `max-depth:[error,3]`): 0 errors.

## Audit notes carried (N53-N57)

- **N53**: per-variant red recorded above; the `''`, `'   '` and `42` variants refuse today and fail on the label, without writing.
- **N54**: plan wording only; the plan is hash-bound and not edited. The install gap (consented skill installation does not consult `EnforcementEngine`) is recorded in-repo (plan Not-claimed line, fix4 N49, this record) and is not yet tracked on GitHub; posting that note remains an owner or Governor action. This implementation did not post it.
- **N55**: each variant uses a fresh `fakeGate` and `changedBackup` inside its own subtest.
- **N56**: a non-string `violation: 42` / `reason: 42` variant added to (h) and (i); test file 240 lines.
- **N57**: `.agent/staging/AUDIT_REPORT.md` compared equal to `AUDIT-PR2-PLAN-iter11.md` immediately before capture; the captured `audit_hash` is the #1082 Content Hash.

## Validation (FailSafe/extension, PowerShell `npm.cmd`, tree at `52dfa17b`)

- `npm run compile`: exit 0.
- `npm run lint`: 0 errors, 137 warnings (existing).
- `npm run test:node`: 1331 tests, 1320 pass, 0 fail, 11 skipped (110 suites).
- `npm run test:runner-coverage`: PASS, 785 test files all claimed (131 node --test, 588 vscode-test, 5 architecture-index configuration, 61 playwright).
- `node --test src/test/docs/integration-contracts.test.cjs`: 91/91.
- Full `npm test` (System32 first on PATH): 6263 passing, 34 pending, 0 failing (census 593/593 files); architecture-index configuration 19 passing (5/5); exit 0. "Error mutex already exists" was printed and is benign (mocha reported counts).
- `npm run governance:ledger-fork` and `python -m qor.cli verify-ledger --post-anchor --boundary 382`: run after the record commit; results in the ledger #1083 handoff.

## Not claimed

No push, PR comment, seal, merge or release. The intent lock files are local to this worktree and are not committed. The LD10 (2) development-host run and the `no-bare-exec` inventory cited by earlier implement records are unchanged by this fix (no spawn path touched).

## Outstanding

Re-substantiation (Step 4.6 intent lock verify should now print VERIFIED for iteration 11); the #463 install-gap tracking note (N49/N54); push; exact-head CI; owner GO.
