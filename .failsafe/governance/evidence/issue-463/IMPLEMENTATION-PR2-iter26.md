# IMPLEMENTATION ADDENDUM - #463 PR-2 plan iteration 26 (C7 integration with main 33d3d2f6, C5 insideAny, C6 restore host base)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 26, sha256 f56826391c8a78e62dedaa790ff89f558ef0b63b9024dd18ef06feeb198881bc (audit PASS L3, recorded as #1112 and now #1126 after the re-chain)
**Audit report**: `AUDIT-PR2-PLAN-iter26.md`, sha256 514312496bb609f032abea6fc74e9d354d906e28ef4e0e039d4c24428230f792. It equals `.agent/staging/AUDIT_REPORT.md`. C5 and C6 findings carry over from `AUDIT-PR2-PLAN-iter25.md`.
**Prior**: sealed at seal commit `f6936e44` (seal #1108, now #1122; this is the pushed head). Plan #1111 is at `d7670500` and audit #1112 at `bb318f9b` (now #1125 and #1126).
**Commits**, in the plan's order:

| Commit | What |
|---|---|
| `67646eea` | merge of `origin/main` `33d3d2f6` (C7), conflicts resolved, ledger re-chained |
| `50e8b775` | C5 tests (red) |
| `ce992d53` | C5 fix |
| `0c0da05f` | C6 tests (red) |
| `fa62a941` | C6 fix |
| this records commit | |

## Step 5.5: verdict reconcile and intent lock

Both ran before any change, from the worktree root, at `bb318f9b`:

| Field | Value |
|---|---|
| `plan_hash` | `f56826391c8a78e62dedaa790ff89f558ef0b63b9024dd18ef06feeb198881bc` (iteration 26) |
| `audit_hash` | `514312496bb609f032abea6fc74e9d354d906e28ef4e0e039d4c24428230f792` |
| `head_commit` | `bb318f9be3dc949c535c5b6ecae7f6ad9a9fa1c8` |
| `captured_ts` | `2026-12-03T23:06:37.198498Z` |

- `governance-health --profile skill-entry` reported 8/8 OK.
- `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/<session>/audit.json --plan-digest f5682639...` returned 0 findings, rc 0.
- `intent_lock capture` returned LOCKED. `verify` returned VERIFIED at `bb318f9b`, again after the merge, and again at the records head. The lock's head check is an ancestor check, and `bb318f9b` is an ancestor of the merge.

## C7: integration with origin/main

- `git fetch origin`: `origin/main` was `33d3d2f6` as planned (Merge #736). It had not moved further.
- `git merge --no-ff origin/main` (no rebase) produced merge commit `67646eea`. `git merge-base --is-ancestor f6936e44 HEAD` and the same check for `bb318f9b` both return rc 0.
- Content conflicts occurred in exactly the 9 planned files. Resolutions:
  - `no-bare-exec.test.cjs`: Git auto-merged every hunk except the header comment. The header takes #736's R1 wording (the ps sampler is the only deferred site) and PR-2's R2 wording (`embeddedArgv(`). The body holds #736's `R1_ALLOW` (ps only), `r1a.length === 1` with its `execFile('ps',` match and its test title, plus PR-2's `insideEmbeddedArgv`, the embeddedArgv self-test rows and `r2g === 4`. T12 passes in `test:node`.
  - `acp-devin.md` and `voice-pack.md`: main's text, with every stale citation recomputed against the merged tree. `bootstrapServers.ts` is unchanged by #736, so PR-2's line numbers apply: 395->370, 419->394, 256->250, 381->356, 379-383->360-364 and 397->372 in voice-pack.md, and `main.ts` 404->401 in acp-devin.md. FX1003 passes 91/91 and `test:citation-parity` returns rc 0.
  - `FEATURE_INDEX.md`, `SYSTEM_STATE.md` and `GOVERNANCE_INDEX.md`: union of both lanes. Main's #736 sections come first in SYSTEM_STATE. GOVERNANCE_INDEX keeps the Last Reviewed lines newest first and adds a MERGE AND LEDGER RE-CHAIN line that registers `LEDGER-RECHAIN-R3.md` (covered by the `evidence/issue-<N>/*` Tier 4 row).
  - `.agent/staging/AUDIT_REPORT.md`: keeps this lane's current report (the iteration-26 audit). Main's #736 report stays in `evidence/issue-736/`.
  - `META_LEDGER.md` and `SHADOW_GENOME.md`: main's files are taken byte-identically and the branch tail is re-appended by `rechain463-r3.py`.
- Re-chain, per C7 step (iii). Full detail is in `LEDGER-RECHAIN-R3.md`.
  - META_LEDGER: branch #1056-#1112 become #1070-#1126 (57 entries). Only the header, Previous Hash and Chain Hash change. Content Hash, Target and Decision text are unchanged. The chain is recomputed with the installed `qor.scripts.ledger_hash.chain_hash` from main's #1069 seal `4cc9e101...`. The new #1070 Chain is `527d65d0...`. #1126 has Previous `e6af31eb...` and Chain `086af80dd59b3f02756cc76124dd207835cdcef36b818f0fef75a7006b9cc2f0`; the old #1112 Chain was `59095963...`.
  - SHADOW_GENOME: Failure Entries #383-#410 become #387-#414 (28 entries). One regex pass remaps 32 cited numbers: 30 branch-local ledger numbers (+14, 12 of them citing #1056-#1069) and 2 Shadow Genome numbers, `SG #393` -> `SG #397` (in old #394) and `Failure Entry #405` -> `Failure Entry #409` (in old #406). `SG #381` and main's numbers are untouched. This matches the iteration-26 auditor's dry run exactly (32 = 30 + 2).
  - Proof by masking: the ledger tail differs from the branch tail in exactly 171 lines (57 x 3), and the SG tail in 58 lines (28 headers plus 30 citation lines). With numbers and hashes masked, every changed line is identical.
- Validation at the merge tree (`67646eea`), before any C5/C6 edit:

| Check | Result |
|---|---|
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | rc 0, 1144 entries |
| `npm run compile` | 0 |
| `npm run lint` | 0 errors, 148 warnings |
| `test:node` | 1603 tests: 1566 pass, 0 fail, 37 skipped; the merged T12 and FX940 included |
| `test:citation-parity` | rc 0 |
| FX1003 | 91/91 |
| strict `doc_integrity` (tier `standard`) | PASS |
| governance-health | 8/8 |
| publication boundary (`collect_findings`) | 724, unchanged from `bb318f9b`, with no per-file change; main's added files have 0 findings, and so do this lane's new files (`LEDGER-RECHAIN-R3.md`, `rechain463-r3.py`) |
| owner decision 9 (runtime publication block) | `release-artifacts.cjs` and the four `runtime-release-block` steps are unchanged against `f6936e44`. #736 changes only `release.yml`'s tag trigger (`!v*-voice`) and adds voice-pin steps to `bundle.cjs`/`copy-ui-js.cjs`/`validate-vsix.cjs`. `verify:publish-block` rc 0 |
| owner decision 20 (quota failover) | PR-2 implements none of it, and the merge adds none: no `quota` line in the `src/` diff against `f6936e44` |

## C5: insideAny (red first)

The tests are T2.3 in `embeddedRuntime.test.cjs`. The file grows from 246 to 250 lines (bound 250); the added rows join statements on a line and contain no nested ternary.

- **(t1)-(t4)** are added to the existing development-mode T2.3 test. The workspace is a canonical temporary folder `ws` (`realpathSync.native`). Fixture runtimes sit under `<ws>/..runtime`, `<ws>/..rt/x`, `<ws>/...` and the sibling `<ws>..runtime`. One `deepEqual` records all four outcomes, so every row is observed in every run. Expected: three `embedded-runtime-missing`, then `resolved:below-sibling`.
- **(t5)** is added to the existing link test. `dot-link` is a junction (win32) or directory symlink to a fixture extension folder under `<ws>/..rt`, and the override is `<outside>/dot-link/runtime`. It must reject with `embedded-runtime-override-inside-workspace` (the realOutside path).

| Run | (t1) | (t2) | (t3) | (t4) | (t5) |
|---|---|---|---|---|---|
| red, unchanged source (`50e8b775`) | resolved (fail) | resolved (fail) | resolved (fail) | resolved below sibling (pass) | resolved (fail) |
| green (`ce992d53`) | missing (pass) | missing (pass) | missing (pass) | pass | override-inside-workspace (pass) |

The fix is `embeddedRuntime.ts:46`: `return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));`. This is the predicate `containment.ts:58` carries, written inline. One line changes and the file stays at 121 lines. Green: `embeddedRuntime.test.cjs` 9/9.

Mutations. Each was applied to the source, then the tree was compiled and the file run. The source was restored byte-identically afterwards (sha256 31800bce... before and after) and recompiled.

| Mutation | Rows observed failing |
|---|---|
| MA1, the old `!rel.startsWith('..')` | (t1), (t2), (t3) (`resolved:elsewhere`) and (t5) (missing rejection) |
| MA2, drop `rel !== '..'` | none (declared unbitten, fail safe) |
| MA3, drop the `'..' + path.sep` clause | (t4) (`embedded-runtime-missing`), plus the existing link-test row `runtime-link`. That row is still refused, but with `embedded-runtime-missing` instead of `embedded-runtime-override-inside-workspace`, because the lexical check now calls every relative path inside. The plan predicted (t4) only; the extra row is disclosed here. |
| MA4, drop the `isAbsolute` clause | none (declared unbitten, fail safe) |

## C6: restore host base (red first)

The tests are T2.21 in `containmentMatrix.read.test.cjs`. The file grows from 208 to 235 lines. FX-B0 is FX-B with `.claude` removed after the backup, plus an empty outside folder and the backup manifest.

- **(hb1)**: `{ ok: true, restored: m.files.length }` (3), one gate evaluation per destination, and every file present below `.claude` with its manifest digest.
- **(hb2)** and **(hb3)**: `onAfterMkdir` replaces the host base level that restore just created with a junction to the outside folder (hb2) or with a regular file (hb3). Each must refuse with `destination-parent-linked` while the outside folder stays empty.
- **(hb4)**: a junction is planted at the absent host base after `authorizeWrites` and before `restoreBackup`. It must refuse with `destination-parent-linked` at R5 and leave the outside folder empty.
- **(hb5)**: the S5 vectors (b), (c) and (e) are applied at `.claude` itself before planning, through `rcell`. Each must refuse with `destination-parent-linked`, with zero evaluations and both trees unchanged.

| Run | (hb1) | (hb2) | (hb3) | (hb4) | (hb5 b) | (hb5 c) | (hb5 e) |
|---|---|---|---|---|---|---|---|
| red, unchanged source (`0c0da05f`) | fail: `skill-restore-failed:write-failed:skills/qor-plan/SKILL.md (0 of 3 restored)` | fail (same) | fail (same) | pass | skip (EPERM, no symlink privilege) | pass | pass |
| green (`fa62a941`) | pass | pass | pass | pass | skip (EPERM) | pass | pass |

The fix is in `skillBackups.ts`:

- `RestoreTarget` gains `baseRel` (line 164).
- `restoreBackup` sets it to `HOST_INSTALL_LAYOUTS[host].base` (line 156).
- `writeRestored` calls `makeDirs(t.ws, `${t.baseRel}/${path.posix.dirname(f.rel)}`, undefined, onLevel)` (line 180). The per-level `levelRefusal` is unchanged: `checkContained(ws, level, 'dir')` and then the destination.
- The doc comment (line 174) now reads "LD5: the host base and its parents one level at a time from the workspace root (each re-checked), ...".

The change is net zero and the file stays at 193 lines. The cited lines `:149` (`export function restoreBackup(`) and `:153` (`unauthorized-destination`) do not move. The authorized set is unchanged, so the host base is not evaluated (C6 authorization decision). The N40 and LD13 M3 wording is already in the plan at lines 252 and 266, so no document needed an edit. O-C5-1 stays report-only, so `qor-logic-consumer.md` is unchanged and no cited line moves. Green: `containmentMatrix.read.test.cjs` has 54 tests: 47 pass, 0 fail, 7 skipped.

Mutations. The source was restored byte-identically afterwards (sha256 aa9afd73... before and after) and recompiled.

| Mutation | Rows observed failing |
|---|---|
| MB1, `makeDirs(t.base, ...)` | (hb1), (hb2), (hb3) (`write-failed`) |
| MB2, unchecked `fs.mkdirSync(t.base, { recursive: true })` then the base-rooted `makeDirs` | (hb2), (hb3): the restore proceeds (`ok: true`, `error` undefined) |
| MB3, skip `levelRefusal` at the host base level | (hb2): refused, but the outside folder gains `skills` through the planted junction; (hb3): `write-failed` |

## Full validation at `fa62a941`

| Check | Result |
|---|---|
| `npm run compile` | 0 |
| `npm run lint` | 0 errors, 148 warnings (unchanged from the merge tree) |
| `test:node` | 1610 tests: 1572 pass, 0 fail, 38 skipped. That is 7 new tests (hb1-hb4, hb5 x3) and 1 new skip (hb5 b). C5's rows sit inside existing tests. |
| `test:citation-parity` | rc 0 |
| FX1003 | 91/91 |

PR-2 suites:

| Suite | Result |
|---|---|
| T2.3 `embeddedRuntime` | 9/9 |
| T2.8 `legacyInstallClassify` | 7/7 |
| T2.8/T2.15 `skillBackupRestore` | 28/28 |
| T2.16 | 25/25 |
| T2.17 | 30 pass, 1 skip |
| T2.18 | 16 pass, 1 skip |
| T2.19/T2.20 `writeAuthorization` | 7/7 |
| T2.21 read | 47 pass, 7 skip |
| T2.21 write | 72 pass, 16 skip |

Other checks:

- The publication boundary is 724, unchanged. The four touched source and test files have 0 findings, and this record and its gate script add 0 (re-checked after the records commit).
- No local user path or owner identifier was added.
- `grep -nP '[^\x00-\x7F]'` finds nothing in `embeddedRuntime.ts`, `skillBackups.ts`, `embeddedRuntime.test.cjs`, `no-bare-exec.test.cjs` or the lines added to `containmentMatrix.read.test.cjs`. The file's pre-existing line 19 holds the fold letters.
- The new ledger entry is ASCII.
- vscode-test was not re-run.

## Deviations (disclosed)

1. **FEATURE_INDEX id collision, a merge consequence outside the plan's list.** Both lanes allocated FX1025 and FX1026. PR-2 took them in `06417080` (2026-12-02) and `0e9246d8` (2026-12-03 13:34); #736 took them in `fb9e341c` (2026-12-03 14:01). The plan's union rule would allocate each id twice, which FX940 refuses ("renumber the newer claim"; the FX935 -> FX940 precedent). Main's two newer Voice Pack rows became FX1030 and FX1031, and the totals were recomputed from the rows (842 entries, 783 verified, 93.0%). The audited plan, which cites PR-2's FX1025-FX1029, is unchanged. Main's sealed #736 evidence keeps its original ids as history.
2. **INTEGRATION_PORTFOLIO computed count.** The automatic merge kept `scan-2-files` at 6. Each lane had removed a different scan-2 file, so the merged tree computes 5, and the value was set to 5 so that FX1003 passes.
3. **Status-document citation remap.** Round 2 (`39bc8617`) remapped this branch's ledger and Shadow Genome numbers in its GOVERNANCE_INDEX Last Reviewed lines and SYSTEM_STATE sections, and this round follows that practice: 36 citations in SYSTEM_STATE and 40 in GOVERNANCE_INDEX, each listed in `LEDGER-RECHAIN-R3.md`. Round-2 description text and main's numbers are left unchanged. The plan's step (iii) names only the ledger and Shadow Genome rules.
4. **MA3 bit one more row than predicted** (see C5).
5. **The re-chain inputs are read from git** (`ad94b9dd`, `bb318f9b`, `33d3d2f6`) instead of committed `branch-local-r3/*.appended` copies, so the only new evidence files are `LEDGER-RECHAIN-R3.md` and `rechain463-r3.py`, as the plan names.

## Owner dispositions

Unchanged: P2-1 (revised) to P2-4 and MERGE-ADMISSION A5 are RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION. Alert #31 is not called a false positive. Nothing was pushed, posted, labeled, dismissed or resolved, and nothing was merged on GitHub.
