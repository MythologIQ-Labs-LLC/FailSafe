# AUDIT REPORT

**Date**: 2026-12-02T22:10:25Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 12, sha256 0810fbbf10f93d020fd720fc3d4d421788ecfaafc7b36d50df0f0a28dda880fd)
**Baseline**: main@ad94b9dd; branch `feat/463-pr2-embedded-consumption`, HEAD f4807ecc (source tree equal to the sealed 58a11e2d; f4807ecc adds only the plan)
**Prior**: iteration 11 (bee0c179..., preserved at `pr2-plan-iter11.md`), audit PASS #1082, seal PASS #1084
**Trigger**: Codex P1 (comment 4775950431, `QorLogicSkillIngestor.ts:158` at 58a11e2d): backup destinations written with no EnforcementEngine evaluation. Owner direction: inventory every PR-2 mutation, close every equivalent bypass with one generalized mechanism, authorize the whole destination set before the first mutation, fail closed, red-first tests.
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (authored neither the plan nor any prior audit, implementation or seal)

## Verdict: VETO

Three grounds (V23-V25). Most of the design holds. The inventory is complete: an independent enumeration found no missed mutation site. Rules R1-R3 are correctly sourced. The generalized gate, the backup plan/write split, the CLI allowlist and the scanner relocation close the reported P1 and its equivalents. The install-side destination check (LD15) does not hold: the Python child follows links, and the check, as specified, misses dangling links and is never repeated before the spawn. A latent restore bypass of the kind LD17 closes for `runQorlogicCli` stays open. The LD17 test and documentation fallout is undeclared.

## Preflight

- Plan file sha256 = 0810fbbf... (matches); iteration-11 copy sha256 = bee0c179... (matches).
- `qor-logic governance-health --profile skill-entry`: all OK.
- Step 0.5 `cycle_count_escalator.check` and `check_session_total` for the session: both `None`. The session-total check did not fire, so neither owner override e0024901 nor a new override is needed.
- Step 0.6 lints: `plan_text_consistency_lint --check` rc 0; `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`, `delivery_branch_lint`, `gate_schema_freeze_lint`: clean. `plan_grep_lint`: the same 8 known false-positive WARNs as iterations 4-11 (all on the LD1-LD11 line, unchanged text; iteration 11 yields the same 8). `ci_coverage_lint` (semgrep pip line), `workspace_fragility_check`, `plan_live_progress_lint` (an unrelated UI spec), `publication_boundary_lint` (other issues' records) and `sg_closure_lint` (missing doctrine file in the CLI install) report repository-wide WARNs that do not involve this plan.
- `python -m qor.cli verify-ledger --post-anchor --boundary 382` (worktree root): post-anchor clean (only the disclosed pre-anchor residuals #234-#236, #340, #382).
- `npm run governance:ledger-fork` (FailSafe/extension): inspected 1102 entries, no fork reported.

## Citations, verified

- Every LD13 evidence grep reproduces at HEAD: `AGENTS.md:18`, `Axiom2Enforcer.ts:58`, `bootstrapGovernance.ts:125`, `skillBackups.ts:84`, `:234`, `:243`, `skillBackupFs.ts:61`, `QorLogicSkillIngestor.ts:158`, `:164`, `SecretScannerModule.ts:31`, `qorCliRun.ts:21`, `bootstrapServers.ts:74`, `:314`, `:343`, `embeddedRuntimeActivation.ts:47`, `:66`, `:83`, `bootstrapWorkspace.ts:85`, `main.ts:165`.
- Frozen Qor-logic source: `.runtime-cache/qor_logic-0.176.1-py3-none-any.whl` sha256 dd6eec66... equals `runtime-lock.json:55`. From it: `qor/install.py` 37 (`dst.parent.mkdir`), 38 (`write_bytes`), 39 (`copystat`), 43-44 (receipt), 78 (skip absent source or unrouted entry); `qor/hosts.py` 55; `qor/scripts/secret_scanner.py` 253-254; `model_pinning_lint.py` has no write; `qor/cli.py` `_do_list`/`_do_info` (dispatch 322-323) are read-only. The installed 0.176.1 the plan cites has a byte-equal `install.py` and claude `manifest.json`.
- Variant manifests: claude, codex and kilo-code have 78 entries each (65 skills, 13 agents) and gemini has 47 (commands). No source file is absent and no case-only duplicate exists. Each manifest is at most 20,202 bytes. That matches LD15's "78 entries, 79 destinations".
- File sizes match LD12: ingestor 225, `skillBackups.ts` 244, `restoreAuthorization.ts` 71, `qorCliRun.ts` 25, `SecretScannerModule.ts` 109, activation 140, `main.ts` 506, `bootstrapServers.ts` 527, the tests 250/240/246/341/333.

## 1. Inventory (LD13)

Method: `git diff --name-status ad94b9dd...HEAD -- FailSafe/extension/src` (41 non-test files). I searched every added or modified file for writes, directory and link operations, write-mode `open`, VS Code state and spawns. Then I traced every child process to its frozen source, including import-time code: `qor.cli` imports `cli_handlers.release` and `cli_handlers.reconcile`, which import `qor.scripts.shadow_process`, whose module-level `_workdir.shadow_log()` only builds paths.

Dynamic confirmation, in a scratch directory outside the repository and using the installed 0.176.1 under `-I -B -X utf8`:
- `qor.cli list --available` and `qor.cli info qor-plan` wrote nothing.
- `qor.cli install --host claude --scope repo` with `QORLOGIC_PROJECT_DIR` set to an empty directory wrote exactly 79 files: the 78 predicted destinations plus `.claude/.qorlogic-installed.json`. That equals the LD15 prediction, and every directory it created is an ancestor of one of those files.
- `secret_scanner --staged --out <path>` in a scratch git repository wrote only `<path>`. Its `git diff --cached --name-only` call is read-only.

Result: M1-M13 is complete. Other paths checked and correctly left out: `installSkillsHandler.runProvenanceStep`, `installAuthorization.ts`, `embeddedStatus.ts`, `legacyInstalls.ts`, the substrate TypeScript modules, `SubstrateRunner`, the UI modules and `ConsoleRouteRegistrar.ts` (stub only).

"Not claimed" writes: `bootstrapWorkspace.ts:85` (`stepGovernanceDirs`) and `WorkspaceMigration` run unchanged, in the same order and before the replaced step. `bootstrapServers.ts:74-75` sits in `offerGovernedCommit`, which serves Organize/Initialize only, and its hunks are line shifts. None is changed or newly reached by PR-2, so leaving them out of scope is correct.

R1-R3: R1's sources reproduce. R2 holds: Axiom 2 can only BLOCK a target outside the workspace. R3 holds: Axiom 2's prefix match BLOCKs the parent directory of a file-scoped intent, and no enforcer reads `action.type`, so a stale `exists` flag (`file_write` vs `file_create`) cannot change a decision.

## 2. Design

Sound as specified: LD14 (`authorizeWrites`, refusal prefixes, restore codes unchanged, `rel` label-only, duplicate and relative refusals before any evaluation, key set returned); LD16 (planning reads only, `.failsafe/backups` not created on refusal, `wx`/`mkdirOne` writes, so a planted link is never followed, `backup.json` last, no delete after an I/O failure); LD17 (argparse in Python 3.11 has no subcommand abbreviation and `qor.cli` has only `--version` before the subcommand, so a first-element allowlist is sufficient); the LD15 ordering (gate, plans, both evaluations, then the backup write, then the spawn); the receipt comparison as a subset check. Path keys: the child writes `str(Path(QORLOGIC_PROJECT_DIR)/...)`, which `path.resolve` plus `win32` lower-casing matches. The receipt blind-spot statement is honest: by its source and by the dynamic run, the child's write set equals the predicted set.

### V23 (security-l3): the install destination check misses dangling links and goes stale before the spawn

The installer child follows links when it writes (`qor/install.py:37-39`; Python `open(..., 'wb')` follows a final-component symlink and creates its target). LD15 is the only control against that. It has two defects:

(a) Existence is under-specified. LD15 refuses "an existing destination [that is not] an `lstat` regular file", and `exists` is "the destination's existence at planning time". The helper LD15 reuses, `realDirChain` (`skillBackupFs.ts:18`), decides existence with `fs.existsSync`, which follows links and returns false for a dangling one. On the same check the probe on this host printed `existsSync false`. Suppose a destination such as `.claude/skills/qor-plan/SKILL.md` is a dangling symlink to a path outside the workspace whose parent exists (a cloned repository carries such a link on POSIX by default). Then:
- it is planned as absent (`file_create`) and gets no `lstat` check;
- Axiom 2's `realpathSync` throws `ENOENT` and falls back to the in-workspace path (`Axiom2Enforcer.ts` isPathInScope), so the verdict is ALLOW;
- the child creates the file outside the workspace;
- the post-install comparison sees the in-workspace string, which is in the authorized set, and only `verifyHostInstallReceipt` later fails the host (`linked file`), after the write.

Windows file symlinks need a privilege this host lacks (`WinError 1314`), so the behaviour was not reproduced here; it is standard POSIX semantics.

(b) No re-check before the spawn. The link checks run once, before the evaluations. Between them and the spawn come up to 79 install and 79 backup evaluations, run in sequence and awaited, each bounded only at 10 s, followed by the backup write. Nothing re-checks the destinations before `spawner.run`. A process in the workspace (the actor the engine governs) can replace `.claude/skills` with a link or junction, or plant a link at a planned `file_create` destination, inside that window. The child then writes outside the workspace. The receipt strings still equal the authorized strings, so `unauthorizedWrite` cannot detect it. The boundary's TOCTOU sentence covers the runtime tree ("a write between verification and a spawn") and the variant tree. It does not name this destination-side window, so the limitation is not disclosed honestly.

Required:
1. LD15 decides existence with `lstat`: only `ENOENT` means absent. Any destination present to `lstat` that is not a regular file, a dangling link included, refuses `destination-not-a-file:<rel>`. The directory-chain check used by LD15 also uses `lstat`, so a dangling link or junction component refuses `destination-parent-linked:<rel>`.
2. After `writePlannedBackup` and immediately before the spawn, re-run `planInstallDestinations` with its link checks. Require `sameDestinationSet(installAuthorized, ...)`, otherwise refuse with zero spawns and a stated code.
3. State the remaining window, from that re-check to the child's writes, in the boundaries.
4. T2.17 gains: (g) a dangling symlink at a planned destination is refused with zero evaluations and zero spawns (POSIX; on `win32` without symlink privilege it skips, and the skip is recorded); (h) a fake gate that, during an evaluation, replaces `.claude/skills` with a link or junction to an outside directory is refused with zero spawns. Mutations, each recorded failing: `existsSync` in place of `lstat` turns (g) red; removing the pre-spawn re-check turns (h) red.

### V24 (security-l3): the restore writer is still callable without authorization

`restoreBackup(workspaceRoot, host, dir, opts: RestoreOptions = {})` takes `authorized?` as optional and applies the set check only when it is given (`skillBackups.ts:189`, `:217`, `:221`). LD5 and LD14 keep that shape and only swap `sameSet` for `sameDestinationSet`. That conflicts with the rest of iteration 12:
- LD16 makes the backup's set required "so no exported function writes a backup without an authorized set";
- LD17 closes `runQorlogicCli` because it is a latent bypass with no current caller;
- the owner directed one mechanism, with equivalent bypasses closed.

An exported writer that skips the engine when a caller omits an option is that same class of latent bypass.

Required: `restoreBackup` takes `authorized: ReadonlySet<string>` as required and refuses `skill-restore-refused:unauthorized-destination` at runtime when it is absent (the `.cjs` tests bypass TypeScript). The LD13 M3 row says so. The T2.8 restore cases pass the set from `planRestore` (or an all-ALLOW gate). T2.15 (f) or T2.20 adds "no `authorized` -> `unauthorized-destination`, nothing written", red against 58a11e2d.

### V25 (specification-drift): LD17's blast radius is undeclared

(a) `src/test/qorlogic/substrate/SecretScannerModule.test.ts` "findings present" (`:44`-`:52`) and "parse error" (`:67`-`:71`) plant `<ws>/dist/secrets.findings.json` and assert that the module parses it. Under LD17 the module never reads that path, so both cases fail. The plan lists this suite only for its iteration-1 fake-spawner update. The FX711 row it modifies (`docs/FEATURE_INDEX.md:911`: test path `SecretScannerModule.test.ts`, "5 mocha `tdd` cases") is re-pointed to the new `secretScannerOutput.test.cjs`, with no disposition for the five existing cases.

(b) `docs/SUBSTRATE_MODULES.md` (FX711's and FX715's spec) says `--staged --out dist/secrets.findings.json` (`:26`), "no on-disk run log beyond `dist/s...`" (`:85`), and that the only persistent disk write is `dist/...` (GDPR, `:101`). After LD17 all three are false, and the file is not in Affected Files.

Required: declare the `SecretScannerModule.test.ts` disposition (its fake invoker writes to the `--out` it receives, with the same assertions, or the cases move into `secretScannerOutput.test.cjs`) and state the FX711 descriptor accordingly. Add `docs/SUBSTRATE_MODULES.md` (the three lines) to Affected Files.

## 3. Tests

- T2.16-T2.20 test behaviour. Red first is feasible against 58a11e2d: the `.cjs` suites pass a fifth constructor argument, which the old 4-parameter constructor ignores, so the backup is written and the spawn runs; T2.18 and T2.19 fail on the old paths; T2.20 fails on the absent module. The named mutations are meaningful.
- T2.15 keeps its strings through `authorizeWrites(gate, 'skill-restore', ...)`.
- Other suites that use the ingestor: `installSkillsHandler.test.ts` casts a fake and `bootstrapSkillOutcome.test.ts` uses types only, so neither needs the fifth argument. The other constructor users are declared.
- Missing, as stated under V23-V25.

## 4. Scope and the Governor's defaults

Scope is limited to what the owner directed. The defaults:

1. External installer kept, with prediction and receipt check: sound once V23 is fixed. The prediction was verified exactly.
2. R3 directory coverage: sound.
3. Enforce-mode intent covering the host directory and the backups: sound, but the wording understates it (N59).
4. Scanner output to a temporary directory: sound (N60).
5. Non-PR-2 writes not claimed: verified correct.
6. No total timeout: acceptable. Every evaluation is bounded and fails closed, the engine is local, and a hung engine costs time, not safety (worst case about 158 x 10 s).

## 5. Other acceptance criteria

The iteration-11 text outside C1-C5 is unchanged: the diff against `pr2-plan-iter11.md` touches only the header, the boundary sentence, the iteration-11 history paragraph, LD12, LD13-LD17, Affected Files, T2.16-T2.20, D3, D4, Not claimed, the FEATURE_INDEX rows and CI Commands. D3's iteration-12 intent-lock capture is specified before the first source or test edit. Razor bounds are stated for every touched file.

## Notes (non-blocking)

- **N58**: C1 says `writePlannedBackup` refuses "unless its re-derived set equals the authorized set". LD16 compares `plan.destinations`, which is computed at planning. Re-derive the set from `plan.dir` and `plan.files` at write time (and write exactly those), or correct C1.
- **N59**: the enforce mode is the default (`EnforcementEngine.getGovernanceModeState`, `{ mode: "enforce", defaulted: true }`). LD15 then refuses every skill install without an active PASS intent covering the host bases, including a first install through bootstrap or the Console scaffold, not only a reinstall. Not claimed covers this; state it plainly and have the owner confirm the onboarding impact.
- **N60**: R2 says the temporary directory is never inside a workspace folder, but LD17 does not check it. Refuse, or fall back, when `realpath(tmp)` lies within the workspace (for example `TMPDIR` set inside it).
- **N61**: `destinationKey` lower-cases only on `win32`. Case-insensitive `darwin` volumes are not folded. That is harmless, because every compared set derives from the same strings.
- **N62**: `qor.cli info <skill>` joins an unvalidated name into a read path, which can disclose at most 500 characters. It is read-only and has no caller. Recorded only.
- **N63**: two concurrent installs of one host remain possible (pre-existing). Each is fully authorized.

## Disposition

VETO. Amend V23-V25 (and preferably N58-N60) as iteration 13 and re-run /qor-audit. No push, comment, implementation, plan or source edit by the Judge.
