# AUDIT REPORT - #463 PR-2 plan iteration 24 (post-seal Codex containment amendment)

**Date**: 2026-12-03
**Phase**: GATE (independent /qor-audit, native Qor-logic 0.176.1, fresh context; the auditor did not author the plan)
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` iteration 24, sha256 69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f
**Supersedes**: iteration 23, sha256 9893a4ec0b4abc82c492a35a1eaeb2dd5a1f15e3e1dfe38934b7c4ab468a313c (preserved at `.failsafe/governance/evidence/issue-463/pr2-plan-iter23.md`; recomputed: byte-identical to the plan at `a5de8d88`)
**Head audited**: `bea3ddab` on the pushed seal head `a5de8d88` (seal #1104); ledger #1105 (PLAN)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3

## Verdict: PASS

## Scope

`git diff a5de8d88 bea3ddab -- FailSafe/` is empty: the amendment commit changes no source, test or build file. In the plan it changes only the iteration number, the iteration-24 history block (C3 finding, fix, case matrix, tests, sweep, pre-existing instances, C4, owner dispositions, reachability delta), the owner-decision record (P2-1 revision, P2-2 to P2-4), LD17's wording of the S7 rule, the RC97 row, two Affected Files notes and the T2.18 acceptance text. No other LD, RC code, CI command, owner decision 9 (publication block) or the quota failover changes; no workflow file is touched.

## Findings

### 1. C3 defect reproduced independently at `a5de8d88`

A scratch script outside the repository loaded the compiled `out/qorlogic/substrate/SecretScannerModule.js` (compiled `isWithinFolded` is the old line; `src/` at HEAD equals `a5de8d88`), set `TEMP`, `TMP` and `TMPDIR` to a workspace child and used a fake invoker that writes `[{"RuleID":"demo"}]` to the `--out` it receives (Node 24.19.0, win32):

| TEMP (below `<ws>`) | ok | refusal | findings | invoker calls | mkdtemp calls | `--out` inside `<ws>` | file present during run | tree unchanged after run |
|---|---|---|---|---|---|---|---|---|
| `inner` (control) | false | temp-inside-workspace | 0 | 0 | 0 | - | - | yes |
| `..temp` | **true** | - | 1 | 1 | 1 | yes | yes | yes |
| `..temp\x` | **true** | - | 1 | 1 | 1 | yes | yes | yes |
| `..foo` | **true** | - | 1 | 1 | 1 | yes | yes | yes |
| `.hidden` (control) | false | temp-inside-workspace | 0 | 0 | 0 | - | - | yes |
| `...` | **true** | - | 1 | 1 | 1 | yes | yes | yes |
| `.. ` (trailing space) | **true** | - | 1 | 1 | 1 | yes | yes | yes |

The bypass is real. In every bypass row the workspace tree is unchanged after `run()` because `run()`'s `finally` removes the `mkdtemp` folder, so a tree-unchanged assertion alone is vacuous. The plan's detectors (invoker-call count, `mkdtempSync` count, exact refusal code) are the right ones; the plan states this explicitly.

### 2. Predicate evaluated independently: no misclassification

`rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel))` was evaluated on explicit `path.win32` / `path.posix` semantics for all 25 win32 and 13 POSIX plan rows and 35 additional rows. 0 mismatches; every plan row's `rel`, old and new classification matches the plan text, including the 14 "old wrong" rows. Additional rows (all correct under the new predicate):

- `..` followed by the alternate separator on win32 (`<ws>/..`, `<ws>\../x`): `path.win32.relative` resolves first and returns `..` / `..\x`, out. No win32 result in any row contains `/`.
- Trailing dot/space and ADS-shaped names (`.. `, `.. x`, `..:ads`, `..temp:stream`): in (a child), which refuses at S7 and fails safe. At S7 both inputs come from `fs.realpathSync.native`, which returns the on-disk name.
- 8.3 short names: `<C>\WS~1\x` against `<C>\ws` is out lexically; at S7 the 8.3 alias is resolved by `realpathSync.native` before comparison (T2.18 (a) covers it, passing at HEAD).
- Device paths `\\?\`, `\\.\`, `\\?\UNC\`: absolute rel, out, under both predicates (W24 class); device-to-device root/target compare correctly (`\\?\<C>\ws` vs `\\?\<C>\ws\..temp` in; vs `\\?\<C>\x` out).
- Case folding (ASCII and UNC host/share case) folds to in; non-ASCII length-changing fold (`U+0130`) also folds to in (a false "in" refuses: fail safe). Outside targets with `U+0130` in the root stay out.
- Root edges: `<C>\` vs `<C>\x` in, vs `<D>\` out; UNC share root vs sibling share out; POSIX `/` vs `/` in; `//ws/x` in.
- Empty root: `fs.realpathSync.native('')` throws `ENOENT`, so S7 refuses with `temp-canonicalization-failed` before the predicate runs.

`isWithinFolded` has exactly one caller (`SecretScannerModule.ts:41`, `tempBase()`). The backup path (`skillBackups.ts`, `skillBackupPlan.ts`, `governedSkillInstall.ts`, `QorLogicSkillIngestor.ts`) does not reference it; it uses `checkContained` and the component-aware `relIsSafe` / `split('/').includes('..')`.

### 3. Fix and mutations simulated on the real `run()`

Swapping `containment.isWithinFolded` at run time (the compiled scanner reads it through the module object) on the real `SecretScannerModule.run()`:

| predicate | default TEMP (T2.18 first case) | (e1) `<ws>/..temp` | (e2) `<ws>/..temp/x` | (e3) sibling `<ws>..temp` |
|---|---|---|---|---|
| planned fix | scans | refuses, 0 invoker, 0 mkdtemp | refuses, 0, 0 | scans |
| MC3a (old) | scans | **scans** | **scans** | scans |
| MC3b (no `!== '..'`) | scans | refuses | refuses | scans |
| MC3c (no `'..'+sep`) | **refuses** | refuses | refuses | **refuses** |
| MC3d (no `isAbsolute`) | scans | refuses | refuses | scans |

This matches the plan exactly: MC3a is detected by (e1), (e2) and the (d) "old wrong" rows; MC3c by (e3) and T2.18's first case; MC3b and MC3d only by the (d) unit rows W2/P2 and W12/W13/W24 (the plan says so, and that MC3d has no POSIX detector). Red at `a5de8d88`: (e1), (e2) fail at `ok` (Finding 1) and (d) fails on the "old wrong" rows (Finding 2).

### 4. Test placement is correct

`secretScannerOutput.test.cjs` is discovered by `scripts/run-node-tests.cjs` (`*.test.cjs`), so it runs under `test:node`; FX711 `SecretScannerModule.test.ts` is compiled into the vscode-test suite only. Placing (d) and (e) in the `.cjs` file reuses its `scanWithTemp`/`refuses` helpers and the real compiled module, with no gate and no intent. The file is 116 lines at HEAD (budget 250). The existing T2.16, T2.17, T2.18 and T2.21 suites pass at HEAD: 201 tests, 178 pass, 0 fail, 23 skipped (recorded EPERM / platform skips).

### 5. Sweep verified

`git diff ad94b9dd...HEAD -- FailSafe/extension/src` without tests (`ad94b9dd` is the merge-base with `main`) adds exactly 3 `startsWith('..')` lines: `containment.ts:58`, `embeddedRuntime.ts:46`, `legacyInstalls.ts:88`; neither of the latter two files exists at `ad94b9dd`. Every added `path.relative(` (11) was read; the others label or key paths, or are component-aware (`skillBackups.ts:66` `relIsSafe`, `skillBackupPlan.ts` `rel.split('/').includes('..')`).

- O-C3-1 `insideAny`: `runtimeRoot` returns the extension's own `runtime` folder in production mode before `insideAny` runs; in development/test mode its input is the operator's `FAILSAFE_EMBEDDED_RUNTIME_DIR` or the extension folder, never a workspace value. Not a governed write; out of minimal scope is correct.
- O-C3-2 `matchesVariant`: a false "outside" returns false, so the host is not classified `equal`; read-only display state after `verifyHostInstallReceipt`. Fail-closed; out of scope is correct.
- Pre-existing on `main` (report-only, confirmed at `ad94b9dd`): the 8 sites listed in the plan. Auditor note for the owner: `intentDecision.ts:103` and `Axiom2Enforcer.ts:58/:68` sit on governance decision paths, so they merit priority in the separate owned issue the plan recommends.

### 6. Scope and caps

One line replaced in `containment.ts` (170 lines, cap 170, net 0; no `max-len` rule in `.eslintrc.cjs`). No new module, gate or dependency. Decision 9 and the quota failover are unchanged (not in the diff).

### 7. Owner dispositions

P2-1 (revised), P2-2, P2-3 and P2-4 are each recorded as "RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION, not accepted". Alert #31 is never called a false positive; nothing is dismissed and nothing is posted to #244. Checked read-only: #244 is open and its body covers performance and status accuracy with no mention of rate limiting or alert #31; the plan records exactly that as an owner question.

### 8. C4 evidence definition is sufficient and checkable

Each element is mechanically checkable at the implement head: (i) `skillBackupAuthorization.test.cjs` has 6 tests and `skillInstallAuthorization.test.cjs` 14 (counted); (ii) the T2.21 matrix files exist and pass at HEAD; (iii) the only production call of `writePlannedBackup` is `QorLogicSkillIngestor.ts:161`, reached only after `authorizeSkillInstall`, which calls `authorizeWrites(gate, 'skill-backup', ...)` on `planBackup`'s destinations (`governedSkillInstall.ts:81-89`); (iv) the backup path does not use `isWithinFolded`. Note: `backupReceiptFiles` in the plan's grep is a test-only helper (`legacyInstallClassify.test.cjs`), so the grep also lists test sites; this does not weaken the check. Resolving the thread stays with the owner.

## Report-only observations (non-blocking, not introduced by C3)

- **O-J1**: `path.win32.relative` correctness under length-changing Unicode case folds is a property of Node, not of the predicate. Verified correct on Node 24.19.0 and on VS Code 1.149's runtime (Electron Node 24.22.3); not verified on the `engines.vscode ^1.101.0` floor's Node 22. A Node with the historical index-misalignment defect could, for a canonical workspace path containing two or more length-changing characters, return a shifted `rel`; this would affect the old predicate equally. Recommended to the owner as a follow-up (for example, S7 using the ordinal `canonicalRemainder` primitive), outside this minimal scope.
- **O-J2**: a volume mounted on a folder without a drive letter could make `realpathSync.native` return a non-drive spelling (W24 class); unchanged by C3, pre-existing since iteration 15, not reproduced here.

## Audit Checklist

- [x] Section 4 Razor: one line replaced, no function grows, no nesting, no nested ternary.
- [x] No security stubs, logic stubs or hardcoded allow/deny.
- [x] No ghost paths; no UI change.
- [x] No hallucinated dependency.
- [x] Build path connected: `secretScannerOutput.test.cjs` under `test:node`; `containment.ts` imported by the scanner.
- [x] Merkle chain valid.

## Checks (run by this auditor at `bea3ddab`)

- Plan lints, `--plan`: rc 0, no findings: `plan_test_lint`, `plan_enumeration_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `plan_iteration_status_lint`; `plan_text_consistency_lint --check` rc 0; `gate_schema_freeze_lint` 0 unjustified schemas; `plan_grep_lint` rc 0 with 18 WARNs, identical to the preserved iteration-23 copy after path/line normalization.
- `test:citation-parity`: rc 0, 56 tracked plans.
- Gate: `plan.json` byte-equal to `plan-iter25.json` (payload `iteration: 24`, `plan_sha256` 69f4b888..., `supersedes_plan_sha256` 9893a4ec..., `source_revision` a5de8d88); both HMAC sidecars verify; `plan-iter24.json` keeps payload `iteration: 23`.
- Ledger: #1105 Content Hash equals the plan sha256; Previous equals the #1104 seal 7f7c14a7...; Chain recomputed SHA256(content|previous) = 244bb864ab3eae6b8699a9844635c21de1a01500ac481c67480a1ce290c5ad7c. `verify-ledger --post-anchor --boundary 382`: rc 0, post-anchor clean through #1105. `governance:ledger-fork`: rc 0. Lines added by `bea3ddab` to the ledger are ASCII.
- Publication boundary (`collect_findings`): 724 findings (structural scope), unchanged; files added by `bea3ddab` (3): 0 findings; no added line carries a local user path or owner identifier.

## Required Actions

None. Next: `/qor-implement` of iteration 24 (red-first T2.18 (d), (e1)-(e3); the one-line fix; MC3a-MC3d recorded with observed failing rows; the scratch reproduction re-run at the implement head), then substantiation with the C4 evidence check. Owner items: P2-1 to P2-4 confirmation, O-C3-1, O-C3-2, the 8 pre-existing sites, O-J1, thread resolution. No agent dismisses alert #31 or resolves a thread.
