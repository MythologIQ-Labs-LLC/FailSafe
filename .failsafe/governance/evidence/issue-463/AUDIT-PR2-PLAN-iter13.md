# AUDIT REPORT

**Date**: 2026-12-02T22:24:57Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 13, sha256 d01a359d1b840f89b8639d33f15503ecc4f84fb649026068f21ee2b6ddc06fdf)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD 90032eb5. Source tree equal to the sealed 58a11e2d (`git diff --stat 58a11e2d HEAD -- FailSafe` is empty).
**Prior**: iteration 12 (0810fbbf..., preserved at `pr2-plan-iter12.md`), audit VETO #1085 (`AUDIT-PR2-PLAN-iter12.md`, Shadow Genome #398)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge. I did not write the plan or any earlier audit, implementation or seal.

## Verdict: VETO

Three grounds (V26-V28). All three prior grounds are closed in the plan text: V23 (lstat existence, the pre-spawn re-plan, the stated window), V24 (restore's `authorized` set is now required and checked at runtime) and V25 (test and documentation fallout declared). N58 and N60 are answered, and N59 is stated plainly.

One link-following write is still missed. A destination that is a **hard link** to a file outside the workspace passes every check the plan specifies. It is a regular file to `lstat`, its realpath lies inside the workspace, and Axiom 2 allows it. The Python child then overwrites the outside file. I reproduced this on this Windows host with no privilege.

Two smaller defects remain. T2.17 (h) as specified cannot reach the step it claims to prove. The N60 check runs after `mkdtempSync` has already created a directory inside the workspace.

## Preflight

- Plan sha256 at HEAD is d01a359d..., which matches. `pr2-plan-iter12.md` is 0810fbbf..., which matches.
- `qor-logic governance-health --profile skill-entry`: all OK.
- Step 0.5: `cycle_count_escalator.check` and `check_session_total` for the session both returned `None`. Escalation did not fire, so neither owner override e0024901 nor a new override is needed. None was recorded.
- Step 0.6 lints:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0, no WARN: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: the same 8 known false-positive WARNs on the unchanged LD1-LD11 text (stdlib-allowlist:14, launchers:14, PythonInterpreterResolver:110, qorLogicInstallRecord:41, qorHostReceiptVerify:29, tickers:40, package.json:406, integration-contracts:67). No new WARN.
- `python -m qor.cli verify-ledger --post-anchor --boundary 382` (worktree root): post-anchor clean. Only the disclosed pre-anchor residuals remain (#232-#236 duplicates, #340, #382).
- `npm run governance:ledger-fork` (FailSafe/extension): inspected 1103 entries, no fork reported.
- Frozen Qor 0.176.1: `FailSafe/extension/.runtime-cache/qor_logic-0.176.1-py3-none-any.whl` sha256 dd6eec66ce54b3f13f19b6af2cd802b02dde1787142b2f81a27a7ba8ee5c0e31, which equals `runtime-lock.json:55`. From it, `qor/install.py`:
  - :37 `dst.parent.mkdir(parents=True, exist_ok=True)`
  - :38 `dst.write_bytes(data)`, which opens `wb`, follows links and truncates in place
  - :39 `shutil.copystat(src, dst)`, which follows links by default
  - :44 the receipt `write_text`

## Gate artifact anomaly (plan-iter13.json / plan-iter14.json)

What I verified:
- `plan-iter13.json` (written 22:17:03Z, source_revision d48b43cd) records `iteration: 13` and `plan_sha256` 32201162.... I reproduced 32201162... as the sha256 of the committed plan blob converted to CRLF. It is the CRLF working-copy hash, and no committed byte sequence has it.
- `plan-iter14.json` (22:17:53Z, source_revision f34fc4f2) records `iteration: 13`, `plan_sha256` d01a359d... (equal to the committed LF blob) and `supersedes_plan_sha256` 0810fbbf.... Outside these fields it is identical to plan-iter13.json.
- `plan.json` is byte-identical to `plan-iter14.json`. In the committed blobs, the provenance `payload_sha256` 4a710830... equals the sha256 of `plan-iter14.json`.

Judgement: this is an acceptable disclosed anomaly. No correction is needed.
- `validate_gate_artifact.write_artifact` writes immutable `<phase>-iter<N>.json` files numbered by write count, not by plan iteration, and it refuses to re-target an existing file. A superseding write was therefore the only correct remedy, and it necessarily became `-iter14`.
- The `iteration` field in the payload and the singleton are authoritative. The Governor's commit 90032eb5 discloses the anomaly.
- Recommendation (N69): the next plan iteration's history line should record it, so the record does not depend only on a commit message.

## Prior grounds, verified against the plan and the code

### V23: closed in the plan

- `lstatOrAbsent` in `skillBackupFs.ts` treats only `ENOENT` as absent and rethrows every other error as a refusal (plan line 183). `realDirChain` (today `skillBackupFs.ts:18`, `fs.existsSync`) adopts it.
- I listed every `existsSync` in the affected modules: `skillBackups.ts` :44 checkSource, :55, :132 checkStored, :155/:160 checkDestination, :170 verifyRestore and :199 destinationsOf, plus `skillBackupFs.ts:18`. The plan names every site except `skillBackups.ts:55`, the receipt-presence check in planning. That site is safe: a dangling receipt link makes planning see "no receipt", and the install destination set always contains the receipt path, so the lstat check refuses `destination-not-a-file`. See N66.
- Windows behaviour:
  - Node's `lstat` reports junctions and directory symlinks as `isSymbolicLink()`, dangling or not, and `existsSync` is false for a dangling junction. The (g) junction subcase therefore runs without privilege, and the `existsSync` mutation turns it red on Windows. Under the mutation the junction is skipped as absent, the destination's `lstat` throws `ENOENT`, and it is evaluated as `file_create`.
  - The file-symlink subcase skips with `EPERM`, and the plan requires the skip to be recorded.
- Step (6a) re-plans with the link checks after `writePlannedBackup` and immediately before the spawn, and requires `sameDestinationSet`. Comparing paths only, not the `exists` flags, is correct, because no enforcer reads `action.type` (iteration-12 audit, R3).
- The residual-window statement (boundaries line 19, LD15, Not claimed) is honest for symbolic links and junctions. It is not honest for hard links (V26).

### V24: closed

- `RestoreOptions.authorized` is required. `restoreBackup` refuses `unauthorized-destination` at runtime when `opts?.authorized` is absent or not a `Set` (line 182). The M3 row says so (line 150).
- Every direct test call without a set is covered by the Affected Files disposition (line 227): `skillBackupRestore.test.cjs` :47, :61, :76, :84 and :103, and `legacyInstallClassify.test.cjs:246`.
- The only production caller (`embeddedRuntimeActivation.ts:131`) already passes `authorized`.
- T2.20 is red against 58a11e2d. `restoreBackup` with no options restores and writes there (`skillBackups.ts:221` checks only when given), and the suite module does not exist yet.

### V25: closed

- `SecretScannerModule.test.ts` (112 lines) has five cases. The two that plant `dist/secrets.findings.json` are at :44-:65 and :67-:80, exactly as the plan cites. The disposition (the fake invoker writes to the `--out` it receives, plus a no-`<ws>/dist` assertion) is feasible.
- The test workspaces are `mkdtemp` directories under `os.tmpdir()`, siblings of the scanner's temporary directory, so N60 does not refuse them.
- The FX711 descriptor (line 329) covers both suites. FEATURE_INDEX.md:911 keeps `SecretScannerModule.test.ts` as its test path.
- `docs/SUBSTRATE_MODULES.md` :26, :85 and :101 reproduce verbatim. The replacement wording, including the GDPR statement, is accurate for LD17.

### Notes from iteration 12

- **N58**: closed. `writePlannedBackup` re-derives the destinations with the pure `backupDestinations(plan.dir, plan.files)` and writes exactly those (line 184).
- **N60**: answered (line 185), but the ordering is wrong. See V28.
- **N59**: answered. See "Owner-visible behavior change" below.

## Grounds

### V26 (security-l3): a hard-linked destination redirects the installer child's write outside the workspace, and no check detects it

The plan's destination rule (LD15, line 183) refuses a destination that `lstat` does not report as a regular file, and a link anywhere in the parent chain. A hard link is a regular file to `lstat` (`isFile()` true, `isSymbolicLink()` false), and its realpath is its own in-workspace path. So:
- the planning check and the (6a) re-check pass it;
- Axiom 2 sees an in-workspace target and ALLOWs it;
- `qor/install.py:38` opens it `wb`, truncating and rewriting the inode it shares with the outside file, and `:39` `copystat` changes that inode's mode and times;
- the receipt lists the in-workspace string, so `unauthorizedWrite` passes;
- `verifyHostInstallReceipt` checks only `isFile()`/`isSymbolicLink()` and realpath (`qorHostReceiptVerify.ts:78-79`), so nothing detects it, even after the write.

`git grep nlink` finds no hard-link check anywhere in `src/`. The receipt destination `.claude/.qorlogic-installed.json` (`:44`) is exposed the same way.

Reproduced on this host (Windows 11, unprivileged, scratch directory):
- `fs.linkSync(outside/target.txt, ws/.claude/skills/x/SKILL.md)` gives `lstat` `isFile true`, `isSymlink false`, `nlink 2`, and a realpath inside `ws`.
- `Path(...SKILL.md).write_bytes(...)` under `python -I` replaced the content of `outside/target.txt`.
- On POSIX a hard link needs only write access to the directory, and the file must be on the same filesystem.

This is the same threat model iteration 13 already adopts for V23(b): "a process in the workspace ... plants a link at a destination". The difference is that a hard link needs no race. It can be planted at any time before the install. The boundaries and Not claimed describe only a symbolic-link or junction window after (6a), so the disclosure is wrong as well as the control.

Required:
1. LD15 (line 183): an existing destination whose `lstat` `nlink` is greater than 1 refuses at planning and again at step (6a), before any evaluation. Use either `destination-not-a-file:<rel>` or a new code such as `destination-hardlinked:<rel>`; if new, add it to LD14's code list (line 182).
2. The boundaries (line 19) and Not claimed (line 296) state the residual: a hard link created after the (6a) re-check is inside the same window.
3. Add T2.17 (i): `fs.linkSync` from a file outside the workspace (same temp volume) to a planned destination, and separately to the receipt path. Each must refuse with zero evaluations and zero spawns, the outside file's bytes and mode unchanged. No privilege is needed on Windows or POSIX, so the case never skips. Record the mutation "remove the `nlink` check" failing.

### V27 (coverage-gap): T2.17 (h) cannot reach step (6a) with its stated fixtures, and its mutation would not turn it red

T2.17 uses "the same fixtures" as T2.16 (line 278), and those include a verified claude receipt. (h) swaps `.claude/skills` for a junction to an outside directory during an install evaluation (step 5). With a receipt, step (6) `writePlannedBackup` runs before (6a). Its body is today's `writeBackup`, which reads `fs.readFileSync(path.join(base, rel))` (`skillBackups.ts:88`), with `base` the planning-time realpath of `.claude`. That read goes through the new junction:
- If the outside directory lacks the files, the host fails `skill-backup-failed` before (6a). The asserted `destination-parent-linked` never appears, and the mutation "remove the step (6a) re-check" leaves the test green (zero spawns either way).
- If the test seeds the files, the backup copies outside content into the workspace (N64), and only then does (6a) refuse.

Either way (h) does not isolate (6a).

Required: specify (h) on a host with no receipt, so the backup plan is empty and step (6) writes nothing. Alternatively, swap a directory that holds no receipt-listed source. State which, so the implementer cannot meet the case by changing fixtures silently. Keep the mutation requirement.

### V28 (specification-drift): the N60 check runs after the temporary directory already exists inside the workspace

LD17 (line 185) creates `tmp = fs.mkdtempSync(path.join(os.tmpdir(), ...))` first and only "before invoking" refuses when `realpath(tmp)` lies under the workspace, then removes `tmp`. In exactly the case N60 targets (`TMPDIR`/`TEMP`/`TMP` inside the workspace), the module creates and deletes a directory inside the workspace with no evaluation. That violates R1 (line 162: every write inside the workspace is evaluated before the first mutation) and R2 ("never inside a workspace folder"). T2.18's N60 clause ("no temporary directory remains") would pass while hiding the mutation.

Required:
- Decide before creating anything. Refuse when `fs.realpathSync(os.tmpdir())` lies at or under `fs.realpathSync(workspaceRoot)`. Use the case-insensitive `within`/`path.relative` comparison on `win32`: `fs.realpathSync` does not canonicalize case there, but `path.win32.relative` compares case-insensitively, which I checked.
- Only then call `mkdtempSync`.
- T2.18 asserts that the workspace tree (not only the absence of a leftover directory) is unchanged after the refusal. Record the mutation "check after mkdtemp" failing, observable through an `fs.mkdtempSync` spy that records a call.

## Other paths re-examined (no ground)

- **Writes before authorization**: the writeGate check, `planBackup` and `planInstallDestinations` are read-only, and the evaluations precede the first `mkdir`. `writePlannedBackup` and restore write only through `mkdirOne`/`writeExclusive` (`wx`)/`renameSync`, which never follow a final link. A planted or dangling link at the planned backup `dir` makes `mkdirOne` fail `EEXIST` (refused `exists`), and `makeDirs` refuses a linked component. Apart from V28, no new path writes before authorization.
- **Restore against hard links and links**: `renameSync` replaces the directory entry and does not write through it, so a hard-linked or symlinked restore destination cannot redirect the write. `restoreBackup` re-verifies synchronously immediately before writing (`skillBackups.ts:218`), so the window between the restore evaluations and the write is closed by re-verification.
- **Windows junction versus symlink**: both are `isSymbolicLink()` to `lstat`. Junctions need no privilege, so (d), (g)-junction and (h) all run on Windows. Volume mount-point junctions are reported the same way.
- **Case folding**: `destinationKey` lower-cases on `win32`, `lstat` is case-insensitive there, and the variant manifests have no case-only duplicates (iteration-12 audit). darwin stays as recorded in N61.
- **Partial failure states**: they are stated. A (6a) refusal leaves an authorized backup. An I/O failure after authorization leaves only authorized files and no `backup.json`. A child failure leaves only evaluated predicted writes, apart from the hard-link case (V26).
- **Ordering between the backup write and the install**: they are sequential, and the backup completes before (6a). The source side is N64.
- **N59 refusal guidance**: `qor-logic-consumer.md` (line 255) gets a paragraph naming both refusal strings and both remedies. The owner-visible change is stated at line 110, LD15 and Not claimed.

## Owner-visible behavior change (N59): flagged for the owner, not blocking

In enforce mode, the default, every skill install needs an active intent covering the host base directory. That includes a first install through interactive bootstrap or the Console scaffold. A reinstall over an existing receipt also needs `.failsafe/backups/qor-skills` in scope. Without such an intent the host fails with:
- `skill-install-refused:enforcement:<rel>:<violation>`, or
- `skill-backup-refused:enforcement:<rel>:<violation>`.

The plan documents the refusal and its guidance (activate a suitable intent, or change the governance mode), and no code path relaxes it. This matches the owner's fail-closed direction for complete destination authorization. The owner should confirm the onboarding effect. The verdict does not depend on that confirmation.

## Other acceptance criteria

- **Iteration-12 text preserved**: the diff against `pr2-plan-iter12.md` touches only the header, the boundaries line, a new iteration-12 history block, LD12, the M3 row, LD14-LD17, Affected Files (three additions and the test-update line), the consumer-doc line, T2.17, T2.18, T2.20, D3, Not claimed and the FX711/FX1025 rows. A word-level diff of LD14-LD17 shows additions only; no refusal code or prior requirement was dropped.
- **Razor**: the bounds are stated for every newly touched file: `skillBackupFs.ts` at most 80, `SecretScannerModule.test.ts` at most 130, `SecretScannerModule.ts` at most 120, `governedSkillInstall.ts` at most 150, the ingestor at most 250. All are feasible.
- **FEATURE_INDEX**: FX711 and FX1025 descriptors updated, the four iteration-12 NEW rows unchanged.
- **Docs**: SUBSTRATE_MODULES.md and qor-logic-consumer.md listed.
- **D3**: requires the intent-lock capture against the iteration being implemented and its PASS report before any source or test edit. Because this audit is VETO, the next iteration must re-bind D3 to its own PASS report (N68).

## Notes (non-blocking)

- **N64**: `writePlannedBackup` reads sources with `readFileSync(path.join(base, rel))`, which follows links, and it does not re-check them. Iteration 12 moved up to about 158 awaited evaluations between `checkSource` and that read; before that, the two ran synchronously back to back. A source swapped to a symlink or junction in that window copies outside content into the workspace backup. A swap to an endless device makes the read unbounded. A hard-linked source (V26) copies outside content even without a race. All writes stay authorized, so this is disclosure and resource use, not an unauthorized write. Recommended: re-`lstat` each source immediately before reading (regular file, `nlink` 1, parent chain real, size equal to the planned size), or read through an fd opened after the check and compare `fstat` with the planned `lstat`.
- **N65**: `lstatOrAbsent` rethrowing every non-`ENOENT` error (for example `ENOTDIR` or `EACCES`) as a refusal is correct and fails closed.
- **N66**: `skillBackups.ts:55` (receipt presence in planning) keeps `existsSync`. It is safe for the reason given under V23, but use `lstatOrAbsent` for uniformity.
- **N67**: when the workspace root is an ancestor of `os.tmpdir()` (for example the home directory opened on Windows, where the temp folder is `%LOCALAPPDATA%\Temp`), the corrected N60 check makes `secret_scanner` always refuse. That is fail-closed and acceptable; mention it in SUBSTRATE_MODULES.md.
- **N68**: D3 names `AUDIT-PR2-PLAN-iter13.md` as the PASS report. This report is VETO, so iteration 14 must bind its own PASS report.
- **N69**: record the plan-iter13/plan-iter14 gate anomaly in the next iteration's history line.
- **N61-N63**: unchanged.

## Disposition

VETO. Amend V26-V28 (and preferably N64, N66, N69) as iteration 14 and re-run /qor-audit. The Judge made no push, comment, implementation, plan edit or source edit.
