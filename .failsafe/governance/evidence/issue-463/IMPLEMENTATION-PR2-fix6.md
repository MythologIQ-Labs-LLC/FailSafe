# IMPLEMENTATION - #463 PR-2 authorized and contained write paths (Codex P1 backup-authorization bypass, plan iteration 22)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 22, sha256 6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e (audit PASS L3, ledger #1096, chain b5bf72681c1685c78aa80f015a7631d960e6efcf206bbe142e54d053f9c46d9f)
**Audit report**: `AUDIT-PR2-PLAN-iter22.md`, sha256 4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535, equal to `.agent/staging/AUDIT_REPORT.md` at capture
**Prior**: implement #1083 (`IMPLEMENTATION-PR2-fix5.md`, plan iteration 11); plan iterations 12-22 and audits #1084-#1096 (VETO #1085-#1093, #1095)
**Base head**: `0694026c` (audit commit for #1096)
**Commit**: `d2b6f5ef` (source, tests, contract and inventory docs)

## Step 5.5 intent lock and verdict reconcile

Run first, before any source or test edit, from the worktree root:

```
$ qor-logic reliability intent_lock capture --session 2026-12-02T0315-a147ec --plan .failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md --audit .agent/staging/AUDIT_REPORT.md
LOCKED: 2026-12-02T0315-a147ec
$ qor-logic reliability intent_lock verify --session 2026-12-02T0315-a147ec
VERIFIED: 2026-12-02T0315-a147ec
```

| Field | Value |
|---|---|
| `plan_hash` | `6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e` (iteration 22) |
| `audit_path` | `.agent/staging/AUDIT_REPORT.md` |
| `audit_hash` | `4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535` (`AUDIT-PR2-PLAN-iter22.md`) |
| `head_commit` | `0694026cc4a02ae4b76f94b50ecffe5079e2820f` |
| `captured_ts` | `2026-12-03T17:30:44.864828Z` |

`verdict_reconcile`: 0 findings, exit 0. Gate: `.agent/staging/AUDIT_REPORT.md` verdict PASS.

## What changed (`FailSafe/extension`, commit `d2b6f5ef`)

- NEW `src/qorlogic/containment.ts` (LD18, 170 lines, bound 170): `checkContained(root, target, kind, scope?)` (raw prefix rule with ASCII-only folding on win32, bigint `lstat` walk, kind check, canonical prefix under `realpathSync.native` with drive-letter normalization, ordinal remainder comparison giving `case-mismatch` or `redirected`), `rebase` (i)/(ii) with the old-spelling ancestor walk, `canonical`, `lstatOrAbsent`, `isWithinOrEqual`, `isWithinFolded`, `listedLabel`, `siteCode` and the per-site `CodeTable`.
- `src/qorlogic/writeAuthorization.ts` (LD14, renamed from `restoreAuthorization.ts`, 98 lines): `authorizeWrites(gate, operation, destinations, now, timeoutMs?)` for `skill-backup`, `skill-install` and `skill-restore`; empty and duplicate destination sets refuse; `destinationKey`, `sameDestinationSet`; fail-closed verdict handling from iteration 11 kept.
- NEW `src/qorlogic/skillBackupPlan.ts` (LD16, 147 lines, bound 150): `planBackup` (S1 backup directory, S2 sources, S2-receipt), `backupDestinations`, `writePlannedBackup(plan, authorized, seams)` (set check, pre-pass, per-level `onLevel`, per-file `onBeforeSourceRead` seam, pre-read re-check, `fstat` identity, nested `makeDirs`, write, `backup.json`). N108: split into helpers; `writePlannedBackup` is 12 lines, nesting 2.
- `src/qorlogic/skillBackupFs.ts`: `makeDirs` takes an `onLevel` callback; `realDirChain` removed.
- `src/qorlogic/skillBackups.ts` (193 lines): restore verifies the backup chain (S6) and the restore destination (S5) through the primitive; `restoreBackup` refuses unless `opts.authorized` is a `Set` equal to the planned destinations; each created level and the temp file are checked; refusals are `skill-restore-refused:<code>`.
- NEW `src/qorlogic/governedSkillInstall.ts` (LD15, 139 lines, bound 150): `planInstallDestinations` (variant manifest under `qor/dist/variants/<host>/manifest.json`, receipt last), `authorizeSkillInstall` (steps (2)-(5), no write), `destinationSetChanged` (step (6a)), `unauthorizedWrite` ((8b)-(8c): S4-post on the receipt, bounded load, S3-post per entry, membership over all entries, comma-joined).
- `src/qorlogic/qorHostReceiptVerify.ts`: raw-prefix `within`; `loadReceipt` and `verifyEntry` use `rebase` plus `checkContained`, compare bigint identity and key `seen` by `destinationKey`.
- `src/qorlogic/QorLogicSkillIngestor.ts` (213 lines): order gate check, `authorizeSkillInstall`, `writePlannedBackup` whenever a backup plan exists, (6a) `destinationSetChanged`, spawn, then (8a)-(8e) for `installHost` and `runHosts`.
- `src/qorlogic/substrate/SecretScannerModule.ts` (LD17, S7): temp base is the canonical OS temp dir, refused when inside the workspace (`temp-inside-workspace`, `temp-canonicalization-failed`); `mkdtempSync` only after the check; findings `--out` inside that temp dir; removed in `finally`.
- `src/qorlogic/qorCliRun.ts` (LD17): only `list` and `info` run; anything else refuses `qor-cli-refused:not-read-only:<arg|none>` before the availability check.
- `src/extension/embeddedRuntimeActivation.ts`, `main.ts`, `bootstrapServers.ts`: `setEmbeddedWriteGate`/`getEmbeddedWriteGate`; the restore command uses `authorizeWrites(writeGate, 'skill-restore', ...)`; the ingestor receives the gate as its fifth argument (`main.ts` and `bootstrapServers.ts` net line delta 0).
- Docs: `docs/architecture/integrations/qor-logic-consumer.md` (citations re-anchored; backup and install evaluation, containment codes, CLI allowlist, N59 enforce-mode intent, N73 hard links, N78/V36 spellings, V37 case variants, scanner temp; integration-contracts 91/91), `docs/SUBSTRATE_MODULES.md` (S7 and N67), `docs/FEATURE_INDEX.md` (FX1026-FX1029 added, FX711 and FX1025 modified; 840 rows, 781 verified, 93.0%).

## Tests

NEW: `containmentFixtures.cjs` (190), `containmentMatrix.write.test.cjs` (131), `containmentMatrix.read.test.cjs` (208), `skillBackupAuthorization.test.cjs` (T2.16, 136), `skillInstallAuthorization.test.cjs` (T2.17, 171), `substrate/secretScannerOutput.test.cjs` (T2.18, 116), `writeAuthorization.test.cjs` (T2.15/T2.20, 114). Updated: `QorLogicSkillIngestor.test.ts`, `fakeEmbeddedSpawner.ts`, `embeddedRuntimeFixtures.cjs`, `embeddedRuntime.test.cjs`, `pythonResolution.adversarial.test.cjs`, `pythonSafePath.test.cjs` (CLI calls now `['list']`), `skillBackupRestore.test.cjs`, `legacyInstallClassify.test.cjs` (backup failure via an injected `fs.openSync` `'wx'` EIO fault), `governanceReadiness.test.cjs`, `substrate/SecretScannerModule.test.ts`.

### Red against the unchanged source (base `0694026c`, new tests added, compiled)

| Suite | Result |
|---|---|
| T2.16 `skillBackupAuthorization` | 25 tests, 25 fail |
| T2.17 `skillInstallAuthorization` | 31 tests, 29 fail, 1 skip (EPERM), 1 pass ((u)) |
| containment matrix, write | 75 tests, 63 fail, 10 skip (EPERM), 2 pass (pre-existing behaviour) |
| containment matrix, read | 47 tests, 47 fail |
| T2.18 `secretScannerOutput` | 10 tests, 9 fail, 1 pass |
| `writeAuthorization` | 7 tests, 6 fail, 1 pass |
| (d) S1 probe (the Codex P1) | `backup.json` written outside the workspace through a planted link, 0 evaluations, 1 spawn |

### Green after the fix

matrix write 64 pass, 11 skip (EPERM); matrix read 41 pass, 6 skip (EPERM); T2.16 25/25; T2.17 30 pass, 1 skip (EPERM); `writeAuthorization` 7/7; T2.18 10/10; `skillBackupRestore` 28/28; `legacyInstallClassify` 7/7; `governanceReadiness` 4/4; `embeddedRuntime` 9/9; `pythonSafePath` 6/6; `pythonResolution.adversarial` 10 pass, 1 fail (T13 (g), pre-existing, below), 2 skip.

EPERM skips: file-symlink rows need Developer Mode or elevation on this host; each skip names that reason.

## Mutation campaign (N104)

Each mutation is applied reversibly to the compiled `out/` JavaScript and runs the eight PR-2 suites (230 tests). `out/` was byte-identical to a fresh `tsc` afterwards. The mutations are M1-M14 from the plan, the per-test mutations it names, and one extra (M9+dotdot). Rows observed failing per mutation are listed below. A parent test and its subtests are both counted in "fail".

| Mutation | Fail | Mutation | Fail |
|---|---|---|---|
| M1 `realpathSync` for `.native` | 40 | T2.15-a-check | 2 |
| M2 no canonical check | 33 | T2.15-block-check | 14 |
| M3 link accepted in chain | 32 | T2.15-escalate-check | 9 |
| M4 hard link accepted | 19 | T2.15-catch-check | 4 |
| M5 `onLevel` ignored | 4 | T2.15-timeout-check | 4 |
| M6 lower-case canonical compare | 14 | T2.15-refusalText-returns-text | 13 |
| M7 `toLowerCase` prefix folding | 7 | T2.15-final-return-undefined | 5 |
| M8 no unsafe-name rule | 13 | T2.16-no-sameDestinationSet | 1 |
| M9 no scope check | 2 | T2.16-skip-backup-authorize | 65 |
| M9+dotdot (extra) | 3 | T2.16-backup-before-install-eval | 14 |
| M10 no win32 folding | 3 | T2.16-no-preread-recheck-and-identity | 4 |
| M11 canonical backup base | 5 | T2.17-drop-receipt-from-prediction | 4 |
| M12 rebase (ii) refuses | 7 | T2.17-no-unauthorizedWrite | 18 |
| M13 case-mismatch as ok | 11 | T2.17-existsSync-for-lstat | 0 |
| M14 old spelling not walked | 3 | T2.17-no-6a-recheck | 16 |
| T2.18-no-check | 6 | T2.18-check-after-mkdtemp | 7 |
| T2.18-workspace-out-path | 3 | T2.19-no-allowlist | 1 |
| T2.20-no-duplicate-check | 1 | T2.20-empty-list-ok | 1 |
| T2.20-no-runtime-absence-check | 1 | | |

Every named row present in the suites turned red under its mutation, with two exceptions (M9 and T2.17-existsSync-for-lstat), disclosed below. Cells that need file symlinks are EPERM-skipped on this host. The (b) cells are among them.

T2.16-backup-before-install-eval writes the backup inside `authorizeSkillInstall` immediately after the backup authorization (before the install evaluation) and disables the ingestor's own write. It was first written unfaithfully as a double write (53 fail) and then re-run in the faithful form (14 fail, listed).

### Rows observed failing, per mutation

- **M1** (fail 40): T2.21 S5 (d) RC70; T2.21 S5 (g) RC70; T2.21 S5 (j) RC70; T2.21 S5 (o) RC67; T2.21 S5 (r) RC67; T2.21 S6 (d) RC63; T2.21 S6 (g) RC63; T2.21 S6 (j) RC63; T2.21 S6 (o) RC67; T2.21 positive (p3) root through its 8.3 alias; T2.21 positive (p4) root through a subst letter; T2.21 (t) a subst-spelled entry crossing an in-root junction (RC10, RC47, RC48); T2.21 (t3) a subst-spelled entry spelling .CLAUDE for .claude (RC15, RC47, RC54); T2.21 positive (q2) a prior-session receipt under a subst spelling backs up, verifies and reinstalls; T2.21 primitive unit rows: one per reason; T2.21 S1 (d) RC20; T2.21 S1 (g) RC20; T2.21 S1 (j) RC20; T2.21 S1 (o) RC21; T2.21 S2 source (d) RC12; T2.21 S2 source (g) RC12; T2.21 S2 source (j) RC12; T2.21 S2 source (o) RC15; T2.21 S3 (d) RC32; T2.21 S3 (g) RC32; T2.21 S3 (j) RC32; T2.21 S3 (o) RC33; T2.21 S3 (r) RC33; T2.21 S4 (d) RC6; T2.21 S4 (g) RC6; T2.21 S4 (j) RC6; T2.21 S4 (o) RC7; T2.21 S4 (r) RC7; T2.21 S3 (d) (6a) RC40; T2.21 S3 (g) (6a) RC40; T2.21 S3 (j) (6a) RC40; T2.21 S4 (d) (6a) at .claude cites S3 (RC40); T2.21 S3 (o) (6a) RC42; T2.18 (a) S7 (g): TEMP spelled through the 8.3 alias of a folder inside the workspace refuses (RC97); T2.18 (b) S7 (h): TEMP on a subst letter mapped to the workspace refuses (RC97)
- **M2** (fail 33): T2.21 S5 (d) RC70; T2.21 S5 (g) RC70; T2.21 S5 (j) RC70; T2.21 S5 (o) RC67; T2.21 S5 (r) RC67; T2.21 S6 (d) RC63; T2.21 S6 (g) RC63; T2.21 S6 (j) RC63; T2.21 S6 (o) RC67; T2.21 primitive unit rows: one per reason; T2.21 S1 (d) RC20; T2.21 S1 (g) RC20; T2.21 S1 (j) RC20; T2.21 S1 (o) RC21; T2.21 S2 source (d) RC12; T2.21 S2 source (g) RC12; T2.21 S2 source (j) RC12; T2.21 S2 source (o) RC15; T2.21 S3 (d) RC32; T2.21 S3 (g) RC32; T2.21 S3 (j) RC32; T2.21 S3 (o) RC33; T2.21 S3 (r) RC33; T2.21 S4 (d) RC6; T2.21 S4 (g) RC6; T2.21 S4 (j) RC6; T2.21 S4 (o) RC7; T2.21 S4 (r) RC7; T2.21 S3 (d) (6a) RC40; T2.21 S3 (g) (6a) RC40; T2.21 S3 (j) (6a) RC40; T2.21 S4 (d) (6a) at .claude cites S3 (RC40); T2.21 S3 (o) (6a) RC42
- **M3** (fail 32): T2.21 S5 (c) RC68; T2.21 S5 (e) RC68; T2.21 S5 (i) RC68; T2.21 S6 (c) RC62; T2.21 S6 (i) RC62; T2.21 S5 onAfterMkdir: a junction planted in a level restore just created refuses with nothing written through it (RC68); T2.21 primitive unit rows: one per reason; T2.21 S1 (c) RC19; T2.21 S1 (e) junction RC19; T2.21 S1 (i) RC19; T2.21 S2 source (c) RC10; T2.21 S2 source (e) RC10; T2.21 S2 source (i) RC10; T2.21 S3 (c) RC29; T2.21 S3 (e) RC29; T2.21 S3 (i) RC29; T2.21 S4 (c) RC5; T2.21 S4 (i) RC5; T2.21 S4 (e) junction RC29; T2.21 S3 (c) (6a) RC38; T2.21 S3 (e) (6a) RC38; T2.21 S3 (i) (6a) RC38; T2.21 S4 (c) (6a) at .claude cites S3 (RC38); T2.21 S1 timestamp dir onAfterMkdir RC19; T2.21 S1 intermediate level onAfterMkdir RC19; T2.21 S2 nested level onAfterMkdir RC19; T2.8 restore refuses hostile or oversized backups and leaves the host directory unchanged; T2.17 (d) a linked .claude/skills or a directory at a destination refuses before any evaluation (RC29, RC30); dangling junction parent; T2.17 (g) a dangling symlink at a destination, or a dangling junction parent, refuses before evaluation (RC30, RC29); T2.17 (h) .claude/skills swapped for a junction during an install evaluation refuses at (6a), zero spawns (RC38); T2.21 (c) at S3/S4-post: a junction planted at a written file's parent fails the host (RC48)
- **M4** (fail 19): T2.21 S5 (f) RC71; T2.21 S6 (f) RC65; T2.21 primitive unit rows: one per reason; T2.21 S2 source (f) RC13; T2.21 S3 (f) RC31; T2.21 S4 (f) RC3; T2.21 S4-post (f) RC50; planning: a source that is a hard link refuses source-hardlinked with nothing created (RC13); T2.16 (f) a source changed at the write-loop seam refuses source-changed naming it; zero spawns, no backup.json (RC26); (i1) destination at planning; (i2) receipt at planning; (i3) planted at (6a): .claude/skills/qor-plan/SKILL.md; (i3) planted at (6a): .claude/.qorlogic-installed.json; T2.17 (i) hard links: a destination at planning (RC31), the receipt at planning (RC3, RC4), and both at (6a) (RC41); j-A via installHost; j-A via ingest; j-B via installHost; j-B via ingest; T2.17 (j) a written destination hard-linked after the write fails the host (RC49)
- **M5** (fail 4): T2.21 S5 onAfterMkdir: a junction planted in a level restore just created refuses with nothing written through it (RC68); T2.21 S1 timestamp dir onAfterMkdir RC19; T2.21 S1 intermediate level onAfterMkdir RC19; T2.21 S2 nested level onAfterMkdir RC19
- **M6** (fail 14): T2.21 S5 (j) RC70; T2.21 S6 (j) RC63; T2.21 receipt verifier (j spelled) K, A, O and (n) refuse install-receipt-integrity-failed (RC47); T2.21 S1 (j) RC20; T2.21 S2 source (j) RC12; T2.21 S3 (j) RC32; T2.21 S4 (j) RC6; T2.21 S3 (j) (6a) RC40; T2.21 S2 source (j spelled K) RC12; T2.21 S2 source (j spelled Å) RC12; T2.21 S2 source (j spelled Ω) RC12; T2.21 S3-post (j spelled K) RC51; T2.21 S3-post (j spelled Å) RC51; T2.21 S3-post (j spelled Ω) RC51
- **M7** (fail 7): T2.21 receipt verifier (j spelled) K, A, O and (n) refuse install-receipt-integrity-failed (RC47); T2.21 S2 source (j spelled K) RC12; T2.21 S2 source (j spelled Å) RC12; T2.21 S2 source (j spelled Ω) RC12; T2.21 S3-post (j spelled K) RC51; T2.21 S3-post (j spelled Å) RC51; T2.21 S3-post (j spelled Ω) RC51
- **M8** (fail 13): T2.21 S5/S6 (k) "x:s" RC66; T2.21 S5/S6 (l) "NUL" RC66; T2.21 S5/S6 (l) "con.txt" RC66; T2.21 S5/S6 (l) "COM1" RC66; T2.21 S5/S6 (m) "trail." RC66; T2.21 S5/S6 (m) "trail " RC66; T2.21 primitive unit rows: one per reason; T2.21 S2 source (k) "x:s" RC14; T2.21 S2 source (l) "NUL" RC14; T2.21 S2 source (l) "con.txt" RC14; T2.21 S2 source (l) "COM1" RC14; T2.21 S2 source (m) "trail." RC14; T2.21 S2 source (m) "trail " RC14
- **M9** (fail 2): T2.21 receipt verifier (j spelled) K, A, O and (n) refuse install-receipt-integrity-failed (RC47); T2.21 primitive unit rows: one per reason
- **M10** (fail 3): T2.21 (q1a) a case-variant receipt entry naming an absent file is skipped and the backup proceeds; T2.21 (q1b) at S3/S4-post: a case-variant entry naming an absent file fails skill-install-missing-write (RC53); T2.21 S2 source (i) RC10
- **M11** (fail 5): T2.21 S5 (o) RC67; T2.21 S5 (r) RC67; T2.21 positive (p2) root through a junction; T2.21 positive (p3) root through its 8.3 alias; T2.21 positive (p4) root through a subst letter
- **M12** (fail 7): T2.21 positive (p2) root through a junction; T2.21 positive (p3) root through its 8.3 alias; T2.21 positive (p4) root through a subst letter; T2.21 positive (q2) a prior-session receipt under a junction spelling; T2.21 (t) a subst-spelled entry crossing an in-root junction (RC10, RC47, RC48); T2.21 (t3) a subst-spelled entry spelling .CLAUDE for .claude (RC15, RC47, RC54); T2.21 positive (q2) a prior-session receipt under a subst spelling backs up, verifies and reinstalls
- **M13** (fail 11): T2.21 S5 (o) RC67; T2.21 S5 (r) RC67; T2.21 S6 (o) RC67; T2.21 primitive unit rows: one per reason; T2.21 S1 (o) RC21; T2.21 S2 source (o) RC15; T2.21 S3 (o) RC33; T2.21 S3 (r) RC33; T2.21 S4 (o) RC7; T2.21 S4 (r) RC7; T2.21 S3 (o) (6a) RC42
- **M14** (fail 3): T2.21 (t) a subst-spelled entry crossing an in-root junction (RC10, RC47, RC48); T2.21 (t2) an outside junction aimed at an in-root junction (RC12, RC47, RC51); T2.21 (t3) a subst-spelled entry spelling .CLAUDE for .claude (RC15, RC47, RC54)
- **T2.15-a-check** (fail 2): T2.15 (a) no restore gate refuses with enforcement-unavailable and writes nothing; T2.20 authorizeWrites prefixes each refusal with its operation; no gate refuses with zero evaluations (RC94)
- **T2.15-catch-check** (fail 4): rejecting via installHost; rejecting via ingest; T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24); T2.15 (d) a rejecting or throwing evaluation, or intent read, refuses with evaluation-failed; nothing is written
- **T2.15-timeout-check** (fail 4): never settles via installHost; never settles via ingest; T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24); T2.15 (g) an evaluation or intent read that never settles refuses with evaluation-timeout; nothing is written
- **T2.15-refusalText-returns-text** (fail 13): malformed via installHost; malformed via ingest; T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24); missing; empty; whitespace; non-string (N56); T2.15 (h) a BLOCK without a usable violation refuses with verdict-malformed; nothing is written; T2.15 (i) an ESCALATE without a usable reason refuses with verdict-malformed; nothing is written
- **T2.15-final-return-undefined** (fail 5): unknown status; wrong case; no status; null; T2.15 (j) a verdict that is not an explicit ALLOW refuses with evaluation-failed; nothing is written
- **T2.16-no-sameDestinationSet** (fail 1): T2.16 (e) writePlannedBackup refuses a set missing or adding one destination; nothing is created (RC25)
- **T2.16-skip-backup-authorize** (fail 65): T2.21 S5 (b) RC68; T2.21 S5 (c) RC68; T2.21 S5 (e) RC68; T2.21 S5 (i) RC68; T2.21 S5 (a) RC69; T2.21 S5 (dir) RC69; T2.21 S5 (ef) RC69; T2.21 S5 (d) RC70; T2.21 S5 (g) RC70; T2.21 S5 (j) RC70; T2.21 S5 (f) RC71; T2.21 S5 (o) RC67; T2.21 S5 (r) RC67; T2.21 S6 (b) RC62; T2.21 S6 (c) RC62; T2.21 S6 (i) RC62; T2.21 S6 (d) RC63; T2.21 S6 (g) RC63; T2.21 S6 (j) RC63; T2.21 S6 (a) RC64; T2.21 S6 (dir) RC64; T2.21 S6 (ef) RC64; T2.21 S6 (f) RC65; T2.21 S6 (o) RC67; T2.21 S5/S6 (k) "x:s" RC66; T2.21 S5/S6 (l) "NUL" RC66; T2.21 S5/S6 (l) "con.txt" RC66; T2.21 S5/S6 (l) "COM1" RC66; T2.21 S5/S6 (m) "trail." RC66; T2.21 S5/S6 (m) "trail " RC66; T2.21 S5 onAfterMkdir: a junction planted in a level restore just created refuses with nothing written through it (RC68); T2.21 positive (s) standard layout; T2.21 positive (p1) root through an ASCII case variant; T2.21 positive (p2) root through a junction; T2.21 positive (p3) root through its 8.3 alias; T2.21 positive (p4) root through a subst letter; T2.21 positive (q1) a prior-session receipt in an ASCII case variant of the root; T2.21 positive (q2) a prior-session receipt under a junction spelling; T2.21 positive (q2) a prior-session receipt under a subst spelling backs up, verifies and reinstalls; T2.21 S1 timestamp dir onAfterMkdir RC19; T2.21 S1 intermediate level onAfterMkdir RC19; T2.21 S2 nested level onAfterMkdir RC19; T2.8 installHost and ingest back up receipt-listed files before the install spawn; T2.8 a backup write failure returns skill-backup-failed and spawns nothing; BLOCK via installHost; BLOCK via ingest; T2.16 (a) the first backup destination BLOCKed refuses before any mkdir, write or spawn (RC24); ESCALATE via installHost; ESCALATE via ingest; malformed via installHost; malformed via ingest; rejecting via installHost; rejecting via ingest; never settles via installHost; never settles via ingest; T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24); installHost; ingest; T2.16 (d) all ALLOW: the evaluated backup paths, all file_create and evaluated before the first mkdir, are exactly the files written; hard link to an outside file; junction-swapped parent; different size; I4-timed: a source hard-linked during a backup evaluation is caught by the pre-pass; T2.16 (f) a source changed at the write-loop seam refuses source-changed naming it; zero spawns, no backup.json (RC26); T2.17 (f) every evaluation happens before any write, backup evaluations first
- **T2.16-backup-before-install-eval** (fail 14): T2.21 S1 timestamp dir onAfterMkdir RC19; T2.21 S1 intermediate level onAfterMkdir RC19; T2.21 S2 nested level onAfterMkdir RC19; T2.8 a backup write failure returns skill-backup-failed and spawns nothing; installHost; ingest; T2.16 (d) all ALLOW: the evaluated backup paths, all file_create and evaluated before the first mkdir, are exactly the files written; hard link to an outside file; junction-swapped parent; different size; I4-timed: a source hard-linked during a backup evaluation is caught by the pre-pass; T2.16 (f) a source changed at the write-loop seam refuses source-changed naming it; zero spawns, no backup.json (RC26); T2.17 (a) an install destination BLOCKed refuses with zero spawns and no backup directory (RC37); T2.17 (f) every evaluation happens before any write, backup evaluations first
- **T2.16-no-preread-recheck-and-identity** (fail 4): hard link to an outside file; junction-swapped parent; different size; T2.16 (f) a source changed at the write-loop seam refuses source-changed naming it; zero spawns, no backup.json (RC26)
- **T2.17-drop-receipt-from-prediction** (fail 4): T2.21 S4 (dir) (6a) RC39; T2.17 (b) all ALLOW evaluates exactly the prediction plus the receipt, in manifest order, then spawns once; (i3) planted at (6a): .claude/.qorlogic-installed.json; T2.17 (i) hard links: a destination at planning (RC31), the receipt at planning (RC3, RC4), and both at (6a) (RC41)
- **T2.17-no-unauthorizedWrite** (fail 18): T2.21 (q1b) at S3/S4-post: a case-variant entry naming an absent file fails skill-install-missing-write (RC53); T2.21 (t) a subst-spelled entry crossing an in-root junction (RC10, RC47, RC48); T2.21 (t2) an outside junction aimed at an in-root junction (RC12, RC47, RC51); T2.21 (t3) a subst-spelled entry spelling .CLAUDE for .claude (RC15, RC47, RC54); T2.21 S4-post (f) RC50; T2.21 S3-post (j spelled K) RC51; T2.21 S3-post (j spelled Å) RC51; T2.21 S3-post (j spelled Ω) RC51; installHost; ingest; T2.17 (c) a receipt listing a path outside the authorized set fails the host (RC57); j-A via installHost; j-A via ingest; j-B via installHost; j-B via ingest; T2.17 (j) a written destination hard-linked after the write fails the host (RC49); T2.17 (v) every unauthorized entry is named in receipt order (RC57); T2.21 (c) at S3/S4-post: a junction planted at a written file's parent fails the host (RC48)
- **T2.17-existsSync-for-lstat** (fail 0): none
- **T2.17-no-6a-recheck** (fail 16): T2.21 S3 (c) (6a) RC38; T2.21 S3 (e) (6a) RC38; T2.21 S3 (i) (6a) RC38; T2.21 S3 (dir) (6a) RC39; T2.21 S4 (dir) (6a) RC39; T2.21 S3 (d) (6a) RC40; T2.21 S3 (g) (6a) RC40; T2.21 S3 (j) (6a) RC40; T2.21 S4 (c) (6a) at .claude cites S3 (RC38); T2.21 S4 (d) (6a) at .claude cites S3 (RC40); T2.21 S3 (o) (6a) RC42; T2.17 (h) .claude/skills swapped for a junction during an install evaluation refuses at (6a), zero spawns (RC38); (i3) planted at (6a): .claude/skills/qor-plan/SKILL.md; (i3) planted at (6a): .claude/.qorlogic-installed.json; T2.17 (i) hard links: a destination at planning (RC31), the receipt at planning (RC3, RC4), and both at (6a) (RC41); T2.21 N86 at S3: a destination absent at planning made a regular file before (6a) refuses destination-set-changed (RC43)
- **T2.18-no-check** (fail 6): inside; workspace is an ancestor; case variant (win32); T2.18 N60: a temp folder inside the workspace refuses before anything is created (RC97; S7 (i) case variant on win32); T2.18 (a) S7 (g): TEMP spelled through the 8.3 alias of a folder inside the workspace refuses (RC97); T2.18 (b) S7 (h): TEMP on a subst letter mapped to the workspace refuses (RC97)
- **T2.18-check-after-mkdtemp** (fail 7): inside; workspace is an ancestor; case variant (win32); T2.18 N60: a temp folder inside the workspace refuses before anything is created (RC97; S7 (i) case variant on win32); T2.18 (a) S7 (g): TEMP spelled through the 8.3 alias of a folder inside the workspace refuses (RC97); T2.18 (b) S7 (h): TEMP on a subst letter mapped to the workspace refuses (RC97); T2.18 (c) S7 missing TEMP: a temp folder that cannot be canonicalized refuses (RC98)
- **T2.18-workspace-out-path** (fail 3): T2.18 findings go to a private temp dir outside the workspace, removed after the run; no dist/ is created; T2.18 the temp dir is removed after a parse error too; T2.18 a planted dist/secrets.findings.json is never read
- **T2.19-no-allowlist** (fail 1): T2.19 runQorlogicCli refuses every writing or missing subcommand without spawning (RC99)
- **T2.20-no-duplicate-check** (fail 1): T2.20 a relative or duplicate destination refuses destination-set-invalid before any evaluation (RC96)
- **T2.20-empty-list-ok** (fail 1): T2.20 an empty list refuses empty-destination-set (RC95)
- **T2.15-block-check** (fail 14): BLOCK via installHost; BLOCK via ingest; T2.16 (a) the first backup destination BLOCKed refuses before any mkdir, write or spawn (RC24); malformed via installHost; malformed via ingest; T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24); T2.15 (b) a BLOCK on the second destination refuses naming it and the violation; nothing is written; missing; empty; whitespace; non-string (N56); T2.15 (h) a BLOCK without a usable violation refuses with verdict-malformed; nothing is written; T2.17 (a) an install destination BLOCKed refuses with zero spawns and no backup directory (RC37); T2.20 authorizeWrites prefixes each refusal with its operation; no gate refuses with zero evaluations (RC94)
- **T2.15-escalate-check** (fail 9): ESCALATE via installHost; ESCALATE via ingest; T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24); T2.15 (c) an ESCALATE refuses with its reason; nothing is written; missing; empty; whitespace; non-string (N56); T2.15 (i) an ESCALATE without a usable reason refuses with verdict-malformed; nothing is written
- **T2.20-no-runtime-absence-check** (fail 1): T2.20 restoreBackup without an authorized set refuses unauthorized-destination; the host is unchanged (RC61)
- **M9+dotdot** (fail 3): T2.21 receipt verifier (j spelled) K, A, O and (n) refuse install-receipt-integrity-failed (RC47); T2.21 primitive unit rows: one per reason; T2.21 S2 source (n) RC12

## Section 4 Razor (measured with the TypeScript AST; `npm run lint` includes `max-depth:[error,3]`)

| File | Lines | Longest function | Deepest nesting | Nested ternaries |
|---|---|---|---|---|
| `containment.ts` (NEW) | 170 / 170 | `checkContained` 20 | `walk` 3 | 0 |
| `writeAuthorization.ts` | 98 | `evaluateDestination` 19 | 2 | 0 |
| `governedSkillInstall.ts` (NEW) | 139 / 150 | `unauthorizedWrite` 22 | 2 | 0 |
| `skillBackupPlan.ts` (NEW) | 147 / 150 | `planBackup` 16 (`writePlannedBackup` 12) | 2 | 0 |
| `skillBackupFs.ts` | 49 | `makeDirs` 10 | 2 | 0 |
| `skillBackups.ts` | 193 (was 244) | `writeRestored` 19 | 2 | 0 |
| `qorHostReceiptVerify.ts` | 128 | `verifyHostInstallReceipt` 31 | 2 | 0 |
| `QorLogicSkillIngestor.ts` | 213 (was 225) | `runHosts` 24 | 2 | 0 |
| `SecretScannerModule.ts` | 94 | `scan` 40 | 2 | 0 |
| `qorCliRun.ts` | 27 | `runQorlogicCli` 17 | 1 | 0 |
| `embeddedRuntimeActivation.ts` | 145 | `restoreSkillsCommand` 28 | 1 | 0 |

`main.ts` (506) and `bootstrapServers.ts` (527) were already over the limits: `activate` is 382 lines and `bootstrapServers` is 362. This change edits one or two lines in each with a net delta of 0 and does not lengthen either function. Test files: every new file is at or under 250 lines (`legacyInstallClassify.test.cjs` 250, `skillBackupRestore.test.cjs` 246, `embeddedRuntime.test.cjs` 246). `QorLogicSkillIngestor.test.ts` was already 333 lines and is now 334.

## Validation (FailSafe/extension, tree `d2b6f5ef`)

- `npm run compile`: exit 0.
- `npm run lint`: 0 errors, 137 warnings, the same count as fix5.
- `npm run test:node`: 1526 tests, 1495 pass, 2 fail, 29 skipped (110 suites). The two failures are pre-existing and environmental, and they fail the same way on the unchanged baseline `0694026c` (1331 tests, 1318 pass, 2 fail, 11 skipped):
  - T13 (g) (`pythonResolution.adversarial.test.cjs`, `AdapterService.checkState never reports the planted interpreter`, `false !== true`).
  - LD20 (`pythonResolution.tempHygiene.test.cjs`). It re-runs the adversarial suite, so it fails because T13 (g) fails.
  - D4 requires 0 failures on the development host, so these two remain open against D4 and are not claimed fixed.
- `npm run test:runner-coverage`: PASS, 791 test files, all claimed (137 node --test, 588 vscode-test, 5 architecture-index configuration, 61 playwright).
- `node --test src/test/docs/integration-contracts.test.cjs`: 91/91.
- `npm test` (vscode-test, System32 first on PATH, cached VS Code 1.122.1 already in `.vscode-test`; nothing downloaded): default label 6256 passing, 34 pending, 7 failing (census 593/593 files), exit 1; architecture-index configuration 19 passing (5/5), exit 0. None of the 7 is in a PR-2 file:
  - Five are 15 s timeouts under full-suite load: `#538 LLM transport` T1 and T2b, `#538 LLMClient egress` E1/E2 (workspace-file and workspace-setting), and `tracker preview and chat Markdown safety` control render probe. Re-run alone with `npx vscode-test --label default --grep "LLM transport|LLMClient egress|render probe turns a real image|bicameral install-handler"` at `d2b6f5ef`, all five pass (41 passing, 2 failing).
  - Two are `integrations/bicameral install-handler` (`runStep timeout` and `spawn throw`). They fail because `pip was not found on a trusted path` (no pip on this host's trusted PATH), and they fail identically on the baseline: base `0694026c` source restored in place, `build:package`, same grep, 41 passing, 2 failing on the same two tests. HEAD source was then restored and rebuilt (`git status` clean).
- `governance-health`, `verify-ledger --post-anchor --boundary 382` and `governance:ledger-fork` run after the record commit; their results are in the handoff for ledger #1097.

## Disclosures (deviations and gaps; the plan is hash-bound and not edited)

1. **Containment matrix split.** The plan names one `containmentMatrix.test.cjs`. It is split into `containmentMatrix.write.test.cjs` and `containmentMatrix.read.test.cjs`, with shared `containmentFixtures.cjs`, to stay under the 250-line test bound. The rows are unchanged.
2. **Ingestor sixth constructor parameter.** `QorLogicSkillIngestor` takes `seams: IngestorSeams = {}` as a sixth parameter. It is test-only, has no production caller, and forwards the LD16 `onBeforeSourceRead`/`onAfterMkdir` seams to `writePlannedBackup`.
3. **Extra export.** `destinationSetChanged` (step (6a)) is exported from `governedSkillInstall.ts`. The plan describes the step but not a named export.
4. **Fixture corrections after red-first.**
   - Read matrix (q1a): the assertion message is now `p.error`. It used to be a `JSON.stringify` of a result holding BigInt identity fields, which threw instead of reporting.
   - T2.17 (t), post half: the fixture creates `other/` and the fake run writes `other/SKILL.md` (N106).
   - Neither correction changes an expected outcome.
5. **M9 named row stays green (plan defect).** With M9 applied, the verifier (n) row and the primitive unit row turn red, but "S2 source (n) RC12" stays green. The cause is the `..` relative-path check that LD16 also mandates in `planBackup`, which refuses the same input first. The extra mutation M9+dotdot removes both and turns S2 (n) red.
6. **T2.17-existsSync-for-lstat is unobservable here.** Its only named row, (g) dangling symlink, needs a file symlink and is EPERM-skipped on this host, so the mutation shows 0 failures. A host with Developer Mode or elevation is needed to observe it.
7. **S4 coverage at (6a).** S4 at step (6a) is covered for (c), (d) and (dir) only. The (g) and (j) cells are absent.
8. **Ingestor backup call.** The ingestor calls `writePlannedBackup` whenever a backup plan exists, including when `backupAuthorized` is undefined. `writePlannedBackup` then refuses at its set check. This follows the RC24 mutation semantics ("skipped with no set gives RC25").
9. **Baseline environment.** fix5 recorded 0 `test:node` failures and 0 vscode-test failures. On this host at this time, T13 (g) and LD20 (`test:node`) and the two bicameral install-handler tests (vscode-test) also fail on the unchanged baseline (the bicameral pair because no trusted pip is found; T13 (g) through the host pip state). Five vscode-test cases timed out only under full-suite load.

## Audit notes carried

- **N104**: the rows observed failing per mutation are listed above.
- **N106**: the post-install fixture is FX-0 with the old spelling only. (q2) under M12 stops at RC12 at I2d.
- **N107**: the `onAfterMkdir` preconditions are exercised in T2.21 (S1 timestamp directory, S1 intermediate level, S2 nested level).
- **N108**: `writePlannedBackup` is split into helpers: 12 lines, nesting 2. No function in `skillBackupPlan.ts` exceeds 16 lines.
- **N59**: owner confirmation is still pending. The enforce-mode intent requirement is documented in `qor-logic-consumer.md`.

## Not claimed

No push, PR comment, seal, merge or release. Not claimed: anything on the plan's Not-claimed line, the LD10 (2) development-host run, or the `no-bare-exec` inventory (both unchanged from the earlier records). The intent lock files are local and not committed.

## Outstanding

- Substantiation.
- D4: the 0-failure `test:node` requirement (T13 (g), LD20) and the extension-host suites (the two bicameral install-handler cases), all pre-existing on this host.
- Owner confirmation of N59.
- Push and exact-head CI.
- Owner GO.
