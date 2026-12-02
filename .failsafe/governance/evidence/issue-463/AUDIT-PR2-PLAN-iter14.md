# AUDIT REPORT

**Date**: 2026-12-02T22:35:39Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 14, sha256 70fdc60f1e790eaac72af51351c51274e186dcc1910b2e1e69c8bb56ce451cf7)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD cf59af8c. The source tree is unchanged since the sealed 58a11e2d; the iteration-14 commit touches only the plan, `pr2-plan-iter13.md` and the plan gate files.
**Prior**: iteration 13 (d01a359d..., preserved at `pr2-plan-iter13.md`, which matches), audit VETO #1086 (`AUDIT-PR2-PLAN-iter13.md`, Shadow Genome #399)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge. I did not write the plan or any earlier audit, implementation or seal.

## Verdict: VETO

Two grounds (V29, V30).

All three prior grounds are closed as designs:
- **V26**: the `nlink` refusal works. I reproduced the hard-link attack on this host, and the planned check catches it.
- **V27**: on the specified fixture, (h) now isolates step (6a).
- **V28**: the check now runs before `mkdtempSync`.

V28's fix is still not delivered as specified, though. It canonicalizes with `fs.realpathSync`, the JavaScript implementation, which on Windows does not expand 8.3 short names or `subst` drive aliases. A `TEMP` value that aliases a directory inside the workspace passes the check, and `mkdtempSync` then creates a directory inside the workspace with no evaluation. I reproduced both aliases on this host.

The N67 case the plan documents is a home-directory workspace with a short-form `TEMP` such as `C:\Users\JOHNSM~1\AppData\Local\Temp`. That is a standard Windows configuration, and it is exactly where the plan's promise ("always refuses") fails.

Separately, the new restore refusal `destination-hardlinked` has no test.

## Preflight

- **Plan hash and gate**:
  - The plan sha256 at HEAD is 70fdc60f..., which matches. The committed plan blob has no CR bytes.
  - Gate `.qor/gates/2026-12-02T0315-a147ec/plan-iter15.json` records `iteration: 14`, `plan_sha256` 70fdc60f... and `supersedes_plan_sha256` d01a359d.... `plan.json` is byte-identical to it.
  - The provenance `payload_sha256` 927bad72... equals the sha256 of the committed `plan-iter15.json` blob. The working copy differs only by CRLF checkout conversion.
  - The file is numbered by write count (iteration 13 used two writes), which is consistent with the N69 history line at plan line 112.
- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `cycle_count_escalator.check` and `check_session_total` for the session both returned `None`. Escalation did not fire, so override e0024901 is not needed. No new override was recorded.
- **Step 0.6 lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0, no WARN: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the same 8 known false-positive WARNs on the unchanged LD1-LD11 text. No new WARN.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`** (worktree root): post-anchor clean. Only the disclosed pre-anchor residuals remain (#232-#236, #340, #382).
- **`npm run governance:ledger-fork`** (FailSafe/extension): inspected 1104 entries, no fork reported.
- **Frozen Qor 0.176.1**:
  - The wheel `.runtime-cache/qor_logic-0.176.1-py3-none-any.whl` has sha256 dd6eec66..., which equals `runtime-lock.json:55`.
  - In its `qor/install.py`: `:37` `dst.parent.mkdir`, `:38` `dst.write_bytes`, `:39` `shutil.copystat`, `:43` `base.mkdir`, `:44` the receipt `write_text`.
  - No other write, unlink, rename or temporary file exists in the install path.

## Prior grounds, verified

### V26: closed

**Reproduction.** I ran this on this host (Windows 11, Node v24.19.0, unprivileged, scratch directory):
- `fs.linkSync(outside/target.txt, ws/.claude/skills/x/SKILL.md)` gives:
  - `lstat` `isFile` true, `isSymbolicLink` false, `nlink` 2;
  - a realpath inside `ws`.
- A second link at `ws/.claude/.qorlogic-installed.json` also gives `nlink` 2.
- The planned rule (`lstat(p).nlink > 1` -> `destination-hardlinked`) refuses both.
- Without the rule, `python -I -c "pathlib.Path(dst).write_bytes(b'PWNED')"` rewrote the outside file. The attack is real, and the check catches it.

**Coverage in the plan text:**
- The rule applies to install destinations including the receipt, at planning and at (6a), before any evaluation (line 190).
- The new codes join LD14's list (line 189).
- (6a) re-plans with `exists` recomputed, so a hard link planted between planning and (6a), at a path that was absent at planning, is now present and refused.
- Backup sources (`source-hardlinked`) and restore destinations (`destination-hardlinked`) are covered.
- The residual window (a hard link created after (6a), undetected afterwards) is disclosed in the boundaries (line 19) and in Not claimed (line 303).
- Today `git grep nlink -- FailSafe/extension/src` finds no hard-link check, so all of this is new code.
- T2.17 (i) needs no privilege, never skips, and records the mutation.

### V27: closed

(h) now runs on a claude host with no receipt and an empty `.claude/skills/` (line 285), and the implementer may not add a receipt. Walking `runQorInstall` in order:
- `planBackup` returns no plan, because the receipt is absent (`skillBackups.ts:55`, now `lstatOrAbsent`).
- Steps (4) and (6) do nothing.
- The swap during step (5) is seen only by the (6a) re-plan: `realDirChain` finds `.claude/skills` to be a junction, giving `destination-parent-linked`.
- With (6a) removed, the fake `run` is called and the zero-spawn assertion fails, so the mutation goes red.
- The (i) during-evaluation subcase on the same fixture plants a real directory `x` and a hard link. Only the (6a) `nlink` check refuses it.

### V28: ordering closed; canonicalization defective (V29)

The check now precedes `mkdtempSync` and uses `path.win32.relative`, which I confirmed compares case-insensitively: `relative('C:/Users/<USER>', 'c:/users/<user>/AppData/Local/Temp')` is `AppData\Local\Temp`. T2.18 adds the `mkdtempSync` spy, the tree-unchanged assertion and the "check after mkdtemp" mutation. The canonicalization is the problem; see V29.

### Notes from iteration 13

- **N64 (adopted)**: implementable on both platforms. `fs.constants.O_NOFOLLOW` is `undefined` on win32 (measured, Node 24.19.0). The plan's "(where defined)" therefore falls back to the `fstat` identity comparison, the same pattern the sealed `qorHostReceiptVerify.ts:83-86` already uses (`O_RDONLY | (O_NOFOLLOW ?? 0)`, then `dev`/`ino` against the `lstat`). On Windows, `lstat` of a final-component link reports the link's own file id, and `fstat` after `open` reports the target's, so a final-component swap is detected. Two weaknesses are recorded in N70. Both affect disclosure into an authorized backup only, never an unauthorized write.
- **N66**: adopted (line 190). Behavior is unchanged: a dangling receipt link makes `loadReceipt` report `install-receipt-missing`.
- **N67**: the sentence is in `docs/SUBSTRATE_MODULES.md` (line 232). Its claim is not delivered on hosts with short-name or `subst` `TEMP` (V29).
- **N68**: D3 binds `AUDIT-PR2-PLAN-iter14.md` (line 300). This report is VETO, so iteration 15 must bind its own PASS report.
- **N69**: recorded in the history (line 112), and it matches the gate files.
- **N59**: documented and unchanged (plan line 110, LD15 line 190, Not claimed line 303, the consumer-doc paragraph at line 262). It still awaits owner confirmation and does not block.

## Grounds

### V29 (specification-drift, R1): the temp-inside-workspace check uses a canonicalization that does not resolve Windows path aliases

LD17 (line 192) and its history (line 116) specify `fs.realpathSync(os.tmpdir())` against `fs.realpathSync(workspaceRoot)`. On win32, `fs.realpathSync` (the JavaScript implementation) resolves symbolic links and junctions component by component, but it leaves two kinds of alias unchanged:
- 8.3 short names;
- `subst` (and mapped) drive letters.

`fs.realpathSync.native` (GetFinalPathNameByHandle) resolves both.

**Reproduced on this host.** The workspace was `...\a14\LongDirectoryNameForShort`.

| `TEMP` value | Planned check (`fs.realpathSync` + `path.win32.relative`) | `fs.realpathSync.native` | What happened |
|---|---|---|---|
| `...\a14\LONGDI~1\inner` (8.3 alias of `<ws>\inner`) | outside (passes) | `<ws>\inner`, inside | `fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-secret-scan-'))` created `<ws>\inner\failsafe-secret-scan-qDnyzu`, a directory inside the workspace |
| `Q:\inner` (`subst Q: <ws>`, no privilege) | outside (passes) | `<ws>\inner`, inside | not run further |

So the exact mutation V28 removed (an unevaluated directory created inside the workspace, contrary to R1 and R2, line 169) still happens whenever `TEMP` reaches the workspace through an alias.

The N67 case is the common one. Windows commonly sets `TEMP` in 8.3 form when the profile name is long or contains a space, for example `C:\Users\JOHNSM~1\AppData\Local\Temp`. If the user opens their home directory `C:\Users\johnsmith` as the workspace:
- the planned check compares `C:\Users\johnsmith` with `C:\Users\JOHNSM~1\...`;
- it finds them unrelated;
- the scanner creates its directory and writes the findings file inside the workspace.

The plan's own documentation promises the opposite: "always refuses with `secret-scan-refused:temp-inside-workspace` and writes nothing" (line 232).

Required:
1. **LD17 (line 192) and the history line (line 116)**:
   - Canonicalize both sides with `fs.realpathSync.native`, then compare with `path.win32.relative` on win32.
   - A realpath failure (for example a missing `TEMP` directory) refuses with the same code and creates nothing.
   - Read `os.tmpdir()` once, and pass the canonicalized value that was checked to `mkdtempSync`, so the check and the creation use the same location.
2. **T2.18 (line 286)** adds alias subcases on win32:
   - an 8.3 alias of a directory inside the workspace;
   - a `subst` drive (no privilege needed; remove it in `finally`).
   - Each must refuse with zero `mkdtempSync` calls and the tree unchanged.
   - When 8.3 generation is disabled on the test volume (no short name is returned), the 8.3 subcase skips, and the skip is recorded in the implement record.
   - Record the mutation "`fs.realpathSync` in place of `.native`" failing.
3. **`docs/SUBSTRATE_MODULES.md` (line 232)**: keep the N67 sentence, which becomes true once item 1 is in place.

### V30 (coverage-gap): the new restore refusal `skill-restore-refused:destination-hardlinked` has no test and no mutation

LD15 (line 190) adds an `nlink` refusal to `checkDestination`, and LD14 (line 189) lists `destination-hardlinked` as a restore code. No test asserts it:
- T2.8 (line 282) lists the restore hostile cases without it;
- T2.15 (line 283) and T2.20 (line 287) do not mention it;
- T2.16 (f) covers only `source-hardlinked`.

Every other refusal this plan adds since iteration 12 carries a named case and a recorded mutation, and D3 makes the seal review every new refusal path. This one would ship as unexercised code that changes restore behavior: a restore over a hard-linked host file now refuses.

Required: add a case to T2.8 or T2.15:
- a restore whose existing destination has `nlink` 2 (made with `fs.linkSync` from a file outside the host root);
- it refuses `skill-restore-refused:destination-hardlinked` at `planRestore`, with zero evaluations and the host files and outside file unchanged;
- no privilege is needed, so the case never skips;
- record the mutation "remove the `nlink` check in `checkDestination`" failing.

## Other paths re-examined (no ground)

- **Writes before authorization**: every iteration-14 addition (the `nlink` checks, the N64 pre-pass and pre-read re-checks, the N66 `lstatOrAbsent`) is read-only. The pre-pass runs before the first `mkdir`. No new path writes before authorization, apart from V29.
- **Other write-through-link vectors for the installer child**:
  - Symbolic links, junctions (mount-point junctions included) and hard links are covered at planning and at (6a).
  - Directories cannot be hard-linked on NTFS or Linux.
  - `wx` and `renameSync` writers (backup, restore) neither follow a final link nor write through a hard link.
  - libuv's `lstat` treats non-link reparse tags (cloud placeholders, dedup) as ordinary files. Those are data reparse points, not name redirection, so a write stays on the same file.
  - Name-surrogate reparse tags other than symlink and mount point (WCI and silo links) need administrator or container context, which is outside the same-user threat model (N75).
- **NTFS alternate data streams**:
  - Install destinations come from the verified runtime's manifest.
  - A planted `backup.json` `rel` containing `:` passes `relIsSafe` (`skillBackups.ts:123-126`, which rejects only a drive prefix). The restore target is then a stream of a file inside the host root. That path is still contained, evaluated on its exact string and confirmed in the modal, so nothing escapes (N74, pre-existing).
- **Case folding**: `destinationKey` lower-cases on win32, and `lstat` and the parent-chain walk are case-insensitive there. darwin stays as recorded in N61.
- **Python side**: `qor/install.py` writes only the lines listed in the preflight. `copystat` follows links; the hard-link and link checks cover that. `base.mkdir` (`:43`) is an R3 ancestor of the receipt.
- **Partial failure**:
  - A refusal in N64's pre-pass creates nothing.
  - A refusal in the write loop leaves already written authorized files without `backup.json`, which `newestBackup` and restore ignore.
  - A (6a) refusal leaves an authorized backup.
  - All three are stated in the plan.

## Owner-visible behavior change (N59): flagged, not blocking

In enforce mode, the default, every skill install needs an active intent covering the host base directory. That includes a first install through interactive bootstrap or the Console scaffold. A reinstall over a receipt also needs `.failsafe/backups/qor-skills` in scope.

It is documented at plan lines 110, 190 and 303 and in the `qor-logic-consumer.md` disposition (line 262), with both refusal strings and both remedies. The owner should still confirm it. The verdict does not depend on that confirmation.

## Other acceptance criteria

- **Iteration-13 text preserved**: a word-level diff against `pr2-plan-iter13.md` touches only the header, the boundaries line, a new history block, LD14's code list, LD15, LD16, LD17, the SUBSTRATE_MODULES.md disposition, T2.16-T2.18, D3 and Not claimed. Every change is an addition or a replacement that a ground or note requested. No requirement, refusal code or test was dropped.
- **Razor**: the bounds are unchanged. `skillBackupPlan.ts` (at most 120) now also carries N64's two re-checks and the descriptor read, and `governedSkillInstall.ts` (at most 150) carries the `nlink` checks. Both are feasible but tight (N76).
- **FEATURE_INDEX**: no row changes are needed. The T2.16 and T2.17 descriptors still hold.
- **Docs**: SUBSTRATE_MODULES.md (N67) and qor-logic-consumer.md (N59) are listed.

## Notes (non-blocking)

- **N70 (N64 identity)**:
  - (a) The pre-read comparison of `fstat` against "that `lstat`" cannot detect a parent-directory junction swap between the `realDirChain` re-check and `open`. `lstat` follows parent junctions too. I measured that `lstat` and `fstat` of a file reached through a junction parent agree on `dev` and `ino`. Compare the `fstat` identity with the planning-time `lstat` identity stored in the plan instead; that also catches a swap at any earlier moment.
  - (b) Node's `Number` `ino` exceeds `Number.MAX_SAFE_INTEGER` on NTFS (measured 10414574141839878 on this host), so distinct file ids can round equal. Use `{ bigint: true }` for the identity fields. The same applies to the sealed `qorHostReceiptVerify.ts:83-86`.
  - (c) Define "where `lstat` reports them": treat `ino` `0n` as unavailable. Size alone then remains on FAT and some network shares; that is acceptable and should be disclosed.
- **N71**: the window between the synchronous pre-read re-check and the read is microseconds. Its worst effect is copying outside bytes into an authorized backup (disclosure into the workspace), never a write outside it.
- **N72**: cheap after-the-fact detection exists for the disclosed residual. `unauthorizedWrite` could refuse a receipt-listed file whose `lstat` `nlink` is greater than 1 after the install. Optional; the boundary text would then change from "nothing detects it" to "detected after the write".
- **N73**: users who hard-link skill files across repositories on purpose will now get a permanent `destination-hardlinked` refusal. Document the remedy (replace the links with copies) in `qor-logic-consumer.md`.
- **N74**: `relIsSafe` could reject `:` on all platforms. This is pre-existing and contained.
- **N75**: as defense in depth, the install destination's parent could also be required to have `fs.realpathSync.native` within the workspace. That would cover name-surrogate reparse points libuv does not report as links.
- **N76**: the implement record must show the measured sizes of `skillBackupPlan.ts` and `governedSkillInstall.ts` against their bounds. Raise a bound in the plan rather than exceed it.
- **N77**: D3 must bind iteration 15's PASS report.
- **N61-N63, N65**: unchanged.

## Disposition

VETO. Amend V29 and V30 (and preferably N70) as iteration 15, rebind D3, and re-run /qor-audit. The Judge made no push, comment, implementation, plan edit or source edit.
