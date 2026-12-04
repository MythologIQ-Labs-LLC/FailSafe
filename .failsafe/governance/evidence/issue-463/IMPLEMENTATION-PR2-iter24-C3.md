# IMPLEMENTATION ADDENDUM - #463 PR-2 plan iteration 24 (post-seal Codex containment amendment, C3)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 24, sha256 69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f (audit PASS L3 #1106)
**Audit report**: `AUDIT-PR2-PLAN-iter24.md`, sha256 2ffca2e58a737eca6c70344eee7fe286769de2bbdabd6b36b41adf581fd3af3a. It equals `.agent/staging/AUDIT_REPORT.md`.
**Prior**: sealed at `845b5944` (seal #1104, seal commit `a5de8d88`, the pushed head); plan #1105 at `bea3ddab`; audit #1106 at `b9f0b2ae`
**Commits**: `8029c39c` (test first, red), `00df75f9` (the one-line fix)

## Step 5.5 intent lock and verdict reconcile

Both ran before any edit, from the worktree root:

| Field | Value |
|---|---|
| `plan_hash` | `69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f` (iteration 24) |
| `audit_hash` | `2ffca2e58a737eca6c70344eee7fe286769de2bbdabd6b36b41adf581fd3af3a` |
| `head_commit` | `b9f0b2ae20ce0801a6811ebaaeab86624a474bf8` |
| `captured_ts` | `2026-12-03T21:44:42.394170Z` |

- `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/<session>/audit.json --plan-digest 69f4b888...`: 0 findings, rc 0.
- `intent_lock capture` returned LOCKED; `verify` returned VERIFIED.
- The gate `audit.json` records verdict PASS with `target_content_hash` equal to the plan hash.

## Scope

C3 only, as the plan states. Two files changed:

- `FailSafe/extension/src/test/qorlogic/substrate/secretScannerOutput.test.cjs`: T2.18 (d), (e1), (e2), (e3). The file grows from 116 to 196 lines (bound 250).
- `FailSafe/extension/src/qorlogic/containment.ts`: one line of `isWithinFolded`. The file stays at 170 lines (LD18 cap 170).

No other production line changed. The publication block (owner decision 9) and the quota failover (owner decision 20) are untouched. C4 is the seal's evidence check and is not part of this record. O-C3-1, O-C3-2 and the pre-existing instances on `main` are report-only, with no edit.

## Tests first (T2.18, iteration 24)

- **(d)** `isWithinFolded` matrix: W1-W25 on `win32`, P1-P13 on POSIX. Rows from the other platform skip, and each skip is named. Every row is built at run time from the fixture root `R = F.fresh('fold')`, using `path.join`, `path.parse(R).root`, a computed next drive letter, ASCII case changes, and literal UNC and device prefixes. The file has no drive-letter literal. Each row asserts two things: `path.relative` equals the matrix's `rel` (or is absolute where the matrix says so), and the classification equals the expected value. The test reports misclassified rows by id.
- **(e1)** `TEMP`/`TMP`/`TMPDIR` = `<ws>/..temp` and **(e2)** `<ws>/..temp/x` run through the real `SecretScannerModule.run()`, with no gate and no intent. Both use the existing `refuses` helper. Each must return `ok: false` with exactly `secret-scan-refused:temp-inside-workspace`, 0 invoker calls, 0 `mkdtempSync` calls, an unchanged workspace tree and no `failsafe-secret-scan-*` entry under the temp folder (RC97).
- **(e3)** Control: the sibling `<ws>..temp` scans. It must show 1 invoker call, 1 `mkdtempSync` call, an `--out` below the sibling, 1 finding and the temporary folder removed.

## Red (unchanged source, tree `8029c39c`)

`git diff HEAD -- FailSafe/extension/src/qorlogic` was empty. `npm run compile` exited 0. I then ran `node --test src/test/qorlogic/substrate/secretScannerOutput.test.cjs` (Node 24.19.0, win32). Paths are redacted to `<ws>`:

```
ok   T2.18 first three cases, N60 (inside, ancestor, case variant), (a), (b), (c)
FAIL win32 rows W1-W25
     AssertionError: rows isWithinFolded misclassifies
     actual: ['W7','W8','W9','W14','W16','W18','W20','W23']   expected: []
skip POSIX rows P1-P13 # POSIX rows do not run on win32
FAIL (e1) <ws>/..temp refuses     AssertionError: true !== false   (r.ok: the scan ran)
FAIL (e2) <ws>/..temp/x refuses   AssertionError: true !== false   (r.ok: the scan ran)
ok   (e3) control: the sibling <ws>..temp lies outside and scans
tests 17, pass 11, fail 5, skipped 1
```

Every `path.relative` assertion passed, so the rows exercise the intended `rel` values. The misclassified rows are exactly the plan's eight `win32` "old wrong" rows.

POSIX rows cannot run on this host. I simulated them in a scratch script outside the repository, with the same row builder on `path.posix` and a POSIX-shaped fixture root. Results: 0 `rel` mismatches, 0 misclassifications under the new predicate, and the old predicate misclassifies P5, P6, P7, P9, P10 and P12, which are the plan's POSIX "old wrong" rows.

## Fix and green (tree `00df75f9`)

The fixed line:

```ts
return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));
```

- `npm run compile` exited 0.
- The same command gave tests 17, pass 16, fail 0, skipped 1 (the POSIX rows on win32). (d) win32 rows, (e1), (e2) and (e3) all pass.
- `containment.ts` sha256 at the fix is `448d9e0189fa06fceef8cc6a6604adca92cf69840b62ed84d9429854725de8f5`.

## Mutations

For each mutation I replaced the fixed line, ran `npm run compile`, ran T2.18, and restored the line with `git checkout`:

| Mutation | Line | Failing in T2.18 (observed, win32) | POSIX rows (scratch simulation) |
|---|---|---|---|
| MC3a | `!rel.startsWith('..')` restored | (d) W7, W8, W9, W14, W16, W18, W20, W23; (e1); (e2) (fail 5) | P5, P6, P7, P9, P10, P12 |
| MC3b | `rel !== '..'` dropped | (d) W2 (fail 2: subtest and parent) | P2 |
| MC3c | `'..' + path.sep` clause dropped | (d) W3, W4, W5, W6, W15, W17, W22, W25; (e3); T2.18 first case; T2.18 parse-error case (fail 6) | P3, P4, P11, P13 |
| MC3d | `isAbsolute` clause dropped | (d) W12, W13, W24 (fail 2) | none (no POSIX row, as the plan states) |

After the four runs, `containment.ts` sha256 was `448d9e01...25de8f5` again and `git diff` was empty, so the file was restored byte-identical. `out/` was recompiled from the restored source (exit 0).

**Deviation (disclosure, wider than predicted):** under MC3c, T2.18's parse-error case also fails, not only its first case. Both cases scan with the default temporary folder. The fixture workspace lies below that folder, so the over-broad predicate refuses both. The plan names only the first case. Nothing else differs from the plan's predicted rows.

## Scratch reproduction at the implement head

I re-ran the audit's reproduction from a scratch script outside the repository, against the compiled tree at `00df75f9`. `TEMP`, `TMP` and `TMPDIR` were set to a workspace child, and the fake invoker writes `[{"RuleID":"demo"}]` to its `--out`. The child folders were created through the long-path prefix, so the trailing-dot and trailing-space names exist on disk.

| TEMP (below `<ws>`) | ok | refusal | findings | invoker calls | mkdtemp calls | tree unchanged |
|---|---|---|---|---|---|---|
| `inner` (control) | false | temp-inside-workspace | 0 | 0 | 0 | yes |
| `..temp` | false | temp-inside-workspace | 0 | 0 | 0 | yes |
| `..temp\x` | false | temp-inside-workspace | 0 | 0 | 0 | yes |
| `..foo` | false | temp-inside-workspace | 0 | 0 | 0 | yes |
| `.hidden` (control) | false | temp-inside-workspace | 0 | 0 | 0 | yes |
| `...` | false | temp-inside-workspace | 0 | 0 | 0 | yes |
| `.. ` (trailing space) | false | temp-inside-workspace | 0 | 0 | 0 | yes |

Every bypass row from the audit now refuses.

## Section 4 Razor

- `isWithinFolded` is still 4 lines.
- The new test helpers are under 40 lines each: `win32Rows` 18, `posixRows` 11, `checkRows` 7.
- ESLint with `no-nested-ternary`, `max-depth: 3` and `max-lines-per-function: 40` reports 0 problems on both files.
- File lengths: 170 (cap 170) and 196 (bound 250).
- No new dependency.
- Both touched files are ASCII-only (`grep -nP '[^\x00-\x7F]'` finds nothing) and LF-terminated, as at HEAD.

## Validation (`FailSafe/extension`, tree `00df75f9`)

- `npm run compile`: exit 0.
- `npm run lint`: 0 errors, 137 warnings (unchanged).
- `npm run test:citation-parity`: OK (56 tracked plans).
- `npm run test:node`: 1546 tests, 1511 pass, 0 fail, 35 skipped. The baseline was 1539 tests, 1505 pass, 34 skipped. The 7 new tests are (d) with 1 test and 2 subtests, and (e) with 1 test and 3 subtests. The extra skip is the POSIX rows on win32.
- **PR-2 suites**:

  | Suite | Result |
  |---|---|
  | T2.16 `skillBackupAuthorization` | 25/25 |
  | T2.17 `skillInstallAuthorization` | 30 pass, 1 skip (EPERM) |
  | T2.18 `secretScannerOutput` | 16 pass, 1 skip (POSIX rows on win32) |
  | `writeAuthorization` | 7/7 |
  | T2.21 matrix write | 72 pass, 16 skip (EPERM) |
  | T2.21 matrix read | 41 pass, 6 skip (EPERM) |

- `verify-ledger --post-anchor --boundary 382`: post-anchor clean.
- `governance:ledger-fork`: rc 0.
- `governance-health`: 8/8 OK.
- `publication_boundary_lint` (`collect_findings`, scope structural): 724 findings, none in a touched file, so this cycle adds 0. This record and its gate script add 0 (re-checked after the records commit).
- vscode-test: not re-run. Only `containment.ts`'s S7 predicate and a `node --test` file changed.

## Not claimed

This cycle made no push, PR comment, label change, thread resolution, alert dismissal, seal, merge or release. The intent lock file is local and not committed. Substantiation, including the C4 evidence check, is outstanding.
