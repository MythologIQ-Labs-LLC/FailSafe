# IMPLEMENTATION ADDENDUM - #463 PR-2 plan iteration 22 (SUBSTANTIATE VETO #1098 grounds S2 and S3)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 22, sha256 6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e (audit PASS L3 #1096). The plan is unchanged.
**Audit report**: `AUDIT-PR2-PLAN-iter22.md`, sha256 4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535. It equals `.agent/staging/AUDIT_REPORT.md`.
**Amends**: `IMPLEMENTATION-PR2-fix6.md` (implement #1097). That record is hash-bound and is not edited. This addendum corrects its disclosure 7 and records the new rows.
**Answers**: `SEAL-PR2-fix6.md` (VETO #1098), grounds S2 and S3. Ground S1 is handled in `REDACTION-PR2-iter14.md`: the history rewrite of the unpushed range, plus the re-derivation and re-chain of ledger #1087-#1098 in commit `e202986f`.
**Commit**: `6f47cc68` (test-only: `containmentFixtures.cjs`, `containmentMatrix.write.test.cjs`, `containmentMatrix.read.test.cjs`). No source file changed.

## Step 5.5 intent lock (re-captured) and verdict reconcile

The S1 history rewrite gave the captured head `0694026c` a new id, `0a57d07f`. Its tree is identical except for the redacted line. As a result `intent_lock verify` reported `DRIFT: head`, because the captured head was no longer an ancestor. I re-captured the lock against the same plan and audit:

| Field | Before | After |
|---|---|---|
| `plan_hash` | 6835d5f7... | 6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e (unchanged) |
| `audit_hash` | 4929bd41... | 4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535 (unchanged) |
| `head_commit` | 0694026cc4a02ae4b76f94b50ecffe5079e2820f | e202986f34a5c9cf800e7c7c13ab496fde75439c |
| `captured_ts` | 2026-12-03T17:30:44.864828Z | 2026-12-03T19:47:57.922522Z |

`intent_lock verify` then reported VERIFIED. Disclosure: I captured the lock after editing the three test files but before committing them. The bound head `e202986f` contains none of the addendum edits. `verdict_reconcile` (report `.agent/staging/AUDIT_REPORT.md`, gate `audit.json`, plan digest 6835d5f7) found 0 findings.

## What changed

- **S2 (LD12)**: the (k)-(m) row labels in `containmentMatrix.read.test.cjs` (old line 74) and `containmentMatrix.write.test.cjs` (old line 112) used the nested ternary `name === 'x:s' ? 'k' : /trail/.test(name) ? 'm' : 'l'`. They now come from the `UNSAFE` lookup table exported by `containmentFixtures.cjs`. The test names and the order of the names are unchanged.
- **S3 (T2.21 S4 at (6a))**: the plan's cell list wants these S4 cells at (6a): (a) RC39, (b) RC38, (c) RC38, (d) RC40, (e) file RC39 and junction RC38, (f) RC41, (g) RC40, (i) RC38, (j) RC40 and (o) RC42. The chain cells are planted at `.claude` and cite the S3 (6a) lines with `<d1>`.

  | Cell | Before | Now |
  |---|---|---|
  | (c), (d), (dir) | present in the matrix | unchanged |
  | (f) | through T2.17 (i3) | also a matrix row |
  | (a), (b), (e) file, (e) junction, (g), (i), (j), (o) | absent | matrix rows |

  The plan's S3 (6a) file cells (a) RC39, (e) file RC39 and (f) RC41 were also absent from the matrix: (f) was covered only through T2.17 (i3). They are now rows. The (6a) file cells use a destination that is absent at planning; the fake gate creates and replaces it during the first install evaluation.
- **Dangling junction at the destination (the Judge's Item 2)**: a new planning row is `S3 (e) dangling junction at the destination RC30`, using vector `ej`, a junction whose target has been removed, planted at the destination file path. It needs no privilege, does not skip, and runs off `win32` too, where it is a dangling directory symlink. The expected code is `skill-install-refused:destination-not-a-file:.claude/skills/qor-plan/SKILL.md`, with zero evaluations, zero spawns and both trees unchanged.

New rows (13): S3 (a), (ef), (f) at (6a); S4 (b), (e), (i), (g), (j), (o) at (6a) at `.claude`; S4 (a), (ef), (f) at (6a) at `<receipt>`; S3 (e) dangling junction at the destination.

## Red and green

The rows above test behaviour already delivered in `d2b6f5ef`, so no row can be red against the HEAD source. Before this commit, none of them existed: the Judge's VETO and the M3 citation of a missing row record that. Each row's red evidence comes from the mutations named for it, applied reversibly to the compiled `out/qorlogic/containment.js`; the file's sha256 was `0b685dcd...` before and after every run.

Green at `6f47cc68`, rebuilt with `npm run compile`:

| Suite | Before (#1097) | Now |
|---|---|---|
| matrix write | 75 tests: 64 pass, 11 skip | 88 tests: 72 pass, 16 skip, 0 fail |
| matrix read | 47 tests: 41 pass, 6 skip | unchanged |

Skips in the new rows (5) are all `EPERM: no symlink privilege` (file or directory symlink without Developer Mode or elevation): S3 (a), (ef) (6a); S4 (b) (6a); S4 (a), (ef) (6a). The junction and hard-link cells added here, S4 (e), (i), (f), S3 (f) and the dangling junction, never skip on `win32`, as RCR-7 requires. The (g), (j) and (o) cells ran here, so none of them skipped.

### Mutations (eight PR-2 suites, 243 tests)

| Mutation | Fail (#1097) | Fail now | New rows observed red, with the code observed under the mutation |
|---|---|---|---|
| M1 `realpathSync` for `.native` | 40 | 43 | S4 (g) (6a), S4 (j) (6a) (RC40 expected), S4 (o) (6a) (RC42 expected) |
| M2 step (4) removed | 33 | 36 | S4 (g), (j), (o) (6a) |
| M3 link accepted in chain (step (2) walk continues past a link; the dir-kind link check also removed, as in #1097) | 32 | 34 | S4 (i) (6a): RC38 -> RC40 `destination-redirected:<d1>`, as M3 names; S4 (e) (6a): RC38 -> RC34 `canonicalization-failed:<d1>` |
| M3 chain only (the dir-kind check kept) | - | 30 | the same two rows; the four `onAfterMkdir` rows stay green because the dir-kind check still refuses them |
| M13 case-mismatch as ok | 11 | 12 | S4 (o) (6a) |
| T2.17-existsSync-for-lstat (existence from `existsSync` in the walk) | 0 | 10 | the dangling-junction row: planning passes, the gate evaluates and the fake installer is spawned. The test fails inside the fake run, which writes through the dangling junction. Also the (e)-junction cells at S1, S2 source, S3, S4 (planning and (6a)) and S5, plus T2.17 (g) and its "dangling junction parent" subtest. |

Full lists of rows observed red:

- **M1** adds three rows to #1097's list: S4 (g) (6a), S4 (j) (6a) and S4 (o) (6a).
- **M2** adds the same three.
- **M3** (34) adds S4 (e) (6a) and S4 (i) (6a).
- **M13** adds S4 (o) (6a).
- **existsSync-for-lstat** (10): T2.21 S5 (e) RC68; S1 (e) junction RC19; S2 source (e) RC10; S3 (e) RC29; S4 (e) junction RC29; S3 (e) (6a) RC38; S4 (e) (6a) at `.claude`; S3 (e) dangling junction at the destination RC30; T2.17 (g); and its "dangling junction parent" subtest.

The (a), (ef) and (b) rows added here are EPERM-skipped on this host, so no mutation is observed on them.

## Section 4 Razor on the touched `.cjs` files

ESLint was run with `no-nested-ternary`, `max-depth: 3` and `max-lines-per-function: 40` over every PR-2 test file: the matrix pair, the fixtures, T2.15-T2.18 and T2.20, `skillBackupRestore`, `legacyInstallClassify`, `embeddedRuntime` and its fixtures, `pythonSafePath`, `pythonResolution.adversarial` and `governanceReadiness`.

- **Nested ternaries**: 0.
- **Remaining finding**: one, the pre-existing `skillBackupRestore.test.cjs:65` depth 4. It came from 9799422f and was observed at #1084 and by the Judge at #1098. It is not touched here.
- **File lengths**: `containmentFixtures.cjs` 193 (was 190), `containmentMatrix.write.test.cjs` 144 (was 131), `containmentMatrix.read.test.cjs` 208 (unchanged). All are under 250.
- **Out of scope**: the branch's other touched `.cjs` files (`integration-contracts`, `bootstrapWorkspaceAssembleReport`, `substrate-command`) have the same findings on main `ad94b9dd` (33, 1 and 2). They are not PR-2 additions.

## Validation (`FailSafe/extension`, tree `6f47cc68`)

- `npm run compile`: exit 0.
- `npm run lint`: 0 errors, 137 warnings (unchanged).
- `npm run test:node`: 1539 tests (110 suites).

  | | Count |
  |---|---|
  | pass | 1503 |
  | fail | 2 |
  | skipped | 34 |

  The two failures are T13 (g) and LD20. Both are pre-existing, environmental and identical to #1097 and #1098. Against #1097, there are 13 more tests, 8 more passes and 5 more skips.
- **PR-2 suites**:

  | Suite | Result |
  |---|---|
  | matrix write | 72 pass, 16 skip |
  | matrix read | 41 pass, 6 skip |
  | T2.16 | 25/25 |
  | T2.17 | 30 pass, 1 skip |
  | T2.18 | 10/10 |
  | `writeAuthorization` | 7/7 |
  | `skillBackupRestore` | 28/28 |
  | `legacyInstallClassify` | 7/7 |
  | `embeddedRuntime` | 9/9 |
  | `pythonSafePath` | 6/6 |
  | `governanceReadiness` | 4/4 |
- `test:runner-coverage`: PASS, 791 files. `integration-contracts`: 91/91.
- `verify-ledger --post-anchor --boundary 382`: post-anchor clean. `governance:ledger-fork`: no fork. `governance-health`: OK for every artifact.
- **`publication_boundary_lint`**: 724 findings, against 698 on main `ad94b9dd`. The 26 added findings break down as follows:
  - **17 in the PR-2 audit, ledger and Shadow Genome records**: the 15 synthetic examples the Judge justified, plus line 78 of the iteration-14 audit, now two placeholders.
  - **9 in the Judge's own `SEAL-PR2-fix6.md` line 90**, which quotes those same synthetic strings. Its 715 count was taken before that report existed.

  None of the 26 holds a real user, host or path. The files added in this cycle have 0 findings: `REDACTION-PR2-iter14.md`, `rechain463-redaction.py`, this record, its gate script, and the three test files.
- **vscode-test**: not re-run. This addendum changes `node --test` files only, and none of them is in the vscode-test census.

## Disclosure 7 (corrected)

Disclosure 7 of `IMPLEMENTATION-PR2-fix6.md` said that S4 at step (6a) was covered for (c), (d) and (dir) only, and that (g) and (j) were absent. That understated the gap. Measured against the plan's T2.21 cell list, S4 at (6a) also lacked (a), (b), (e) file and junction, (i) and (o). (f) was only reached through T2.17 (i3). The plan's S3 (6a) file cells (a), (e) file and (f) also had no matrix row. M3's named row, (i) at S4 (RC38 -> RC40), did not exist. All of these cells now exist. (e) and (i), the never-skip junction cells, pass at HEAD, and M3 turns them red. The (i) cell gives exactly the RC40 that M3 names.

The record's disclosure 6 is superseded as well. existsSync-for-lstat is now observable on an unprivileged host: the dangling-junction row and nine others turn red.

## Not claimed

No push, PR comment, seal, merge or release. The frozen Qor package, `.github/workflows/**` and the owner's `Q:` mapping were not touched. The intent lock file is local and not committed. Substantiation is outstanding.
