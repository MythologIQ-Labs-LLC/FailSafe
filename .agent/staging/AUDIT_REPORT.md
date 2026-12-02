# AUDIT REPORT

**Date**: 2026-12-02T22:49:08Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 15, sha256 1a8c8dc740eb50937c132ccdafa500c934e375dc504775d04ef8911d7d99ee47)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD f4763fec. The source tree is unchanged since the sealed 58a11e2d. The iteration-15 commit touches only the plan, `pr2-plan-iter14.md` and the plan gate files.
**Prior**: iteration 14 (70fdc60f..., preserved at `pr2-plan-iter14.md`, which matches), audit VETO #1087 (`AUDIT-PR2-PLAN-iter14.md`, Shadow Genome #400)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge. I did not write the plan or any earlier audit, implementation or seal.

## Verdict: VETO

Two grounds (V31, V32).

Both prior grounds are closed as designs:
- **V29**: the iteration-15 LD17 design refuses both aliases. I reproduced an 8.3 alias and a `subst` alias on this host. The iteration-14 check passes both; the iteration-15 check refuses both, and a missing `TEMP` refuses too.
- **V30**: T2.15 (k) is present and feasible.

The new canonicalization rule stops short of one write path, though. A directory junction whose target is a volume GUID path (`\\?\Volume{...}\...`) can be created by an unprivileged user, including through Node's own `fs.symlinkSync(..., 'junction')`. libuv's `lstat` reports such a junction as a plain directory (`isSymbolicLink()` false), and the JavaScript `fs.realpathSync` does not resolve it. Only `fs.realpathSync.native` does.

The plan adds a `.native` ancestor check for install destinations (N75), which catches this. It adds no such check for the backup write path. `writePlannedBackup` still relies only on `lstat`-based `makeDirs`/`realDirChain` for `.failsafe/backups/qor-skills/<host>`. I ran the real compiled helpers on this host: the authorized backup files land outside the workspace.

Separately, apart from LD17, none of the new `.native` checks has a test. That includes the new N75 check, which is the only defense against this junction class on the install path.

## Preflight

- **Plan hash and gate**:
  - The committed plan blob has sha256 1a8c8dc7..., which matches. It contains 0 CR bytes.
  - `pr2-plan-iter14.md` at HEAD has sha256 70fdc60f..., which matches.
  - Gate `.qor/gates/2026-12-02T0315-a147ec/plan-iter16.json` records `iteration: 15`, `plan_sha256` 1a8c8dc7... and `supersedes_plan_sha256` 70fdc60f....
  - Its provenance `payload_sha256` 2698b19a... equals the sha256 of the committed blob, and the committed `plan.json` is byte-identical to it. Numbering by write count is consistent with N69.
- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `cycle_count_escalator.check` and `check_session_total` for the session both returned `None`. Escalation did not fire, so override e0024901 is not needed, and no new override was recorded.
- **Step 0.6 lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the same 8 known false-positive WARNs on the unchanged LD1-LD11 text (line 143 citations). No new WARN.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`**: post-anchor clean. Only the disclosed pre-anchor residuals remain (#232-#236, #340, #382).
- **`npm run governance:ledger-fork`** (FailSafe/extension): inspected 1105 entries, no fork reported.
- **Frozen Qor 0.176.1**:
  - The wheel `.runtime-cache/qor_logic-0.176.1-py3-none-any.whl` has sha256 dd6eec66..., which equals `runtime-lock.json:55`.
  - `qor/install.py` writes at `:37`-`:39` and `:43`-`:44`.
  - Destinations come from `Path(QORLOGIC_PROJECT_DIR)` or `Path.cwd()` (`qor/hosts.py:48-49`) with no `.resolve()`. Receipt paths therefore keep the spelling FailSafe passes, and the receipt-to-authorized comparison is unaffected by the `.native` change.
- **Host**: Windows 11, Node 24.19.0, unelevated shell. 8.3 generation is active on C: (short names were returned).

## Prior grounds, verified

### V29: closed (LD17); rule incomplete elsewhere (V31)

LD17 (line 198) now specifies:
- `os.tmpdir()` read once;
- both sides canonicalized with `fs.realpathSync.native`;
- a refusal when either canonicalization throws;
- comparison with `path.win32.relative`;
- `mkdtempSync` under the checked canonical value.

The history (line 121) says the same.

I reproduced the alias attack against that design (probe script in the session scratchpad; the workspace was `<base>\LongDirectoryNameForShort`):

| `TEMP`/`TMP` value | Iteration-14 check (`fs.realpathSync`) | Iteration-15 design (`.native`) |
|---|---|---|
| `...\LONGDI~1\inner` (8.3 alias, obtained at run time with `%~sI`) | passes (would create inside) | `refused:temp-inside-workspace` |
| `W:\inner` after `subst W: <ws>` (W: verified unused first; the probe removed only its own mapping) | passes (would create inside) | `refused:temp-inside-workspace` |
| a missing directory | error | refused (`ENOENT` from `.native`) |

The workspace tree was unchanged after all three cases.

T2.18 (a)-(c) (line 292) are feasible and safe for machine state:
- the short name can be obtained without privilege;
- `subst` needs no privilege;
- the plan requires a letter found unused at test time and removal only of a mapping the test created.

The doubled backslash in `<X>:\\inner` is cosmetic.

The canonicalization list in LD15 (line 196) cites the real call sites at HEAD, all reproduced with `grep -n`:

| File | Lines |
|---|---|
| `skillBackups.ts` | 36-37 (`hostRootFor`), 47 and 49 (`checkSource`), 136 (`checkStored`), 158 (`checkDestination`), 176 (`verifyRestore`) |
| `qorHostReceiptVerify.ts` | 49-51 (`loadReceipt`), 79 (per-file) |

For install destinations, the N75 nearest-existing-ancestor rule sits inside `planInstallDestinations`, so it runs at planning and again at step (6a).

The list has no entry for the backup write path. See V31.

### V30: closed

T2.15 (k) (line 289) is specified:
- a hard-linked existing restore destination (`fs.linkSync`, `nlink` 2; measured `2n` with `{ bigint: true }`) refuses `destination-hardlinked` at `planRestore`;
- zero evaluations;
- the host and outside files are unchanged;
- no privilege is needed;
- the mutation is recorded.

`planRestore` precedes `authorizeWrites`, so "zero evaluations" holds.

### Notes from iteration 14

- **N70 (adopted, line 197)**: implementable.
  - `fs.lstatSync(p, { bigint: true })` and `fs.fstatSync(fd, { bigint: true })` on this host gave equal `dev`, `ino` (4503599631370023n), `size` and `mtimeNs` for a regular file.
  - `fs.constants.O_NOFOLLOW` is `undefined`, so the planned `O_RDONLY` fallback and the comparison with the planned identity are the operative controls.
  - Treating `ino` `0n` as "not reported" and requiring `size` plus `mtimeNs` is disclosed as weaker.
  - The receipt verifier's identity comparison also moves to `{ bigint: true }` (line 245, bound 140 lines; the file is 126 today).
- **N72 (adopted)**:
  - LD15 step (8) adds the post-install `nlink` check with the code `skill-install-hardlinked-write:<rel>`, which is in LD14's code list.
  - T2.17 (j) and its mutation are present.
  - The boundaries (line 19) and Not claimed (line 309) say "detected after the write".
  - With `{ bigint: true }`, `nlink` is a bigint, and `> 1` compares correctly.
- **N73**: the consumer-doc disposition (line 268) states both hard-link refusals and the remedy.
- **N74, N76**: recorded.
- **N75**: adopted for install destinations only (V31).
- **N77**: D3 (line 306) binds `AUDIT-PR2-PLAN-iter15.md`. This report is VETO, so iteration 16 must bind its own PASS report.
- **N59**: documented and unchanged (lines 110, 196, 268, 309). It is still pending owner confirmation and does not block.

## Grounds

### V31 (specification-drift, R1): the backup write path is not covered by the `.native` canonicalization, and a volume-GUID junction redirects authorized backup writes outside the workspace

LD15 "Canonicalization" (line 196) says `.native` replaces `fs.realpathSync` in "every realpath containment check the plan relies on". It adds the N75 nearest-ancestor rule for install destinations, because libuv does not report some name-surrogate reparse points as links.

The backup write path has no realpath check at all:
- LD16 (line 197) keeps today's `writeBackup` body: `makeDirs(workspaceRoot, <backupsRoot>)` and `realDirChain(workspaceRoot, root)` (`skillBackups.ts:84`), then `mkdirOne(dir)` and `writeExclusive`.
- `makeDirs` and `realDirChain` (`skillBackupFs.ts:12-23`, `:38-48`) decide "real directory" with `lstat` alone.

**Reproduced on this host, unelevated, against the compiled HEAD `out/qorlogic/skillBackupFs.js`:**
1. `fs.symlinkSync('\\\\?\\Volume{<C: GUID>}\\<path>\\outside', '<ws>\\.failsafe', 'junction')` succeeded without privilege (the GUID came from the read-only `mountvol C:\ /L`).
2. The junction looked like a plain directory:
   - `lstat`: `isSymbolicLink()` false, `isDirectory()` true;
   - `readlinkSync`: `EINVAL`;
   - `fs.realpathSync`: returned the in-workspace spelling;
   - `fs.realpathSync.native`: returned `<base>\outside\...`.
3. The writer helpers followed it:
   - `makeDirs(ws, '.failsafe\\backups\\qor-skills\\claude')` returned true;
   - `realDirChain` returned true;
   - `mkdirOne(<root>\\TS)` returned true;
   - `writeExclusive(<root>\\TS\\backup.json)` succeeded;
   - the file landed at `<base>\outside\backups\qor-skills\claude\TS\backup.json`, outside the workspace.
4. The planned N75 rule applied to the same ancestor reports it outside (`.native` ancestor not under `.native` workspace).

So a same-user process that plants such a junction at `.failsafe`, `.failsafe/backups` or `.failsafe/backups/qor-skills` makes the next authorized reinstall:
- write copies of the receipt-listed skill files, the receipt and `backup.json` into a directory outside the workspace;
- after `EnforcementEngine` allowed the in-workspace paths (Axiom 2's own JavaScript `fs.realpathSync` sees the same in-workspace spelling).

This is the threat class of V23 (links in the chain) and V26 (hard links), which this plan treats as grounds. It contradicts R1/R2 (line 175): no write outside the workspace except VS Code state or a private `mkdtemp`.

The install path is covered by N75. Restore is covered: `hostRootFor` and `checkDestination` resolve the parent with `.native`, and `makeDirs(hostRoot, ...)` then creates only below a canonical host root.

Required:
1. **LD15 "Canonicalization" (line 196) and LD16 (line 197)**: apply the N75 rule to the backup directory.
   - In `planBackup`, and again in `writePlannedBackup`'s pre-pass before the first `mkdir`, the nearest existing ancestor of `plan.dir` must have a `fs.realpathSync.native` value at or under `fs.realpathSync.native(workspaceRoot)`. Otherwise refuse with a backup code, for example `skill-backup-refused:backup-dir-linked`, and add the code to LD14's list (line 195).
   - After `mkdirOne(dir)` creates the fresh directory, re-check `.native(dir)` under the canonical workspace before the first file write. This narrows the window to the disclosed TOCTOU.
   - A canonicalization error refuses, and nothing is created.
2. **T2.16 (line 290)** adds case (g), on `win32`:
   - a volume-GUID junction at `.failsafe` (or `.failsafe/backups`) pointing outside the workspace;
   - the GUID read with `mountvol <drive>\ /L`, the junction created with `fs.symlinkSync(<\\?\Volume{...}\...>, p, 'junction')` (no privilege);
   - it refuses with the new code, with zero spawns, nothing created outside the workspace, and the outside directory unchanged;
   - it skips with a recorded reason only when not on `win32` (POSIX `lstat` reports every symlink) or when `mountvol` yields no volume name;
   - record the mutation "remove the backup `.native` ancestor check" failing.
3. **The boundaries (line 19) or Not claimed (line 309)**: say that redirection of the backup directory by a link created after that re-check falls under the declared TOCTOU limitation.

### V32 (coverage-gap): the new `.native` checks outside LD17, including the N75 install-ancestor check, have no test and no mutation

Iteration 15 introduces three things outside LD17:
- a new refusal condition for install destinations: the N75 `.native` nearest-ancestor check, reusing the code `destination-parent-linked`;
- `.native` canonicalization in `hostRootFor`, `checkSource`, `checkStored`, `checkDestination`, `verifyRestore`, `loadReceipt` and the receipt per-file check;
- the history (line 121) presents both as part of the V29 remedy.

Only LD17 gets a test: T2.18 (a)-(c) and the mutation "`fs.realpathSync` in place of `.native`". No case in T2.15, T2.16, T2.17 or T2.20 exercises a path that the JavaScript realpath and `.native` resolve differently.

So the mutation "`fs.realpathSync` in place of `.native`" survives every planned test at every site except LD17, and so does "remove the N75 ancestor check".

This is the discipline the plan applies to every other new refusal since iteration 12, and the one V30 enforced: a named case plus a recorded mutation. It matters here because the N75 check is the only control against the junction class shown in V31 on the install path:
- `realDirChain` passes such a junction;
- the Python child follows it;
- the receipt verifier would see the outside path only after the write.

Required:
1. **T2.17 (line 291)** adds case (k), on `win32`:
   - a volume-GUID junction at `.claude/skills` pointing to a directory outside the workspace (created as in V31, no privilege);
   - it refuses `skill-install-refused:destination-parent-linked:<rel>` with zero evaluations and zero spawns, and the outside directory is unchanged;
   - the same junction planted by the gate during an install evaluation on the (h) fixture refuses at step (6a);
   - record the mutations "remove the N75 `.native` ancestor check" and "`fs.realpathSync` in place of `.native` in that check" failing.
2. **T2.15 (line 289)** adds case (l):
   - a verified backup with a volume-GUID junction at `.claude/skills` pointing outside the host root;
   - `planRestore` refuses (`destination-outside-host-root`), with zero evaluations and the outside directory unchanged;
   - record the mutation "`fs.realpathSync` in place of `.native` in `checkDestination`" failing.
3. **Skip policy**: the same as V31 (only off `win32`, or with no volume name), recorded in the implement record.

## Other paths re-examined (no ground)

- **UNC and `\\?\` paths**:
  - libuv's `realpath.native` strips `\\?\` and turns `\\?\UNC\` into `\\server\share`, and both sides of every comparison are canonicalized the same way.
  - Raw-path checks (`realDirChain`, `path.relative(workspaceRoot, dir)`) compare raw with raw.
  - A `\\server\share` `TEMP` against a mapped-drive workspace on the same share canonicalizes to the same UNC form and is refused.
- **Mapped network drives and `subst`**:
  - The check resolves both to the target. Containment stays sound.
  - The functional effect on restore is N78.
- **Volume mount points**:
  - A real volume mount point inside the workspace, or a junction to `\??\Volume{...}`, is reported by libuv as a directory (V31).
  - `.native` resolves it to the target volume's drive-letter path. Where the volume has no drive letter, `.native` fails, and the plan refuses on canonicalization failure.
  - Covered for install (N75) and restore; not for backup (V31).
- **Junction to another volume**:
  - Plain junctions are reported as links by libuv (measured: `isSymbolicLink()` true for a `C:\...` target), so `realDirChain` refuses them.
  - `.native` across drives makes `path.relative` absolute, which is outside.
- **Case and Unicode normalization**:
  - `path.win32.relative` and `within` fold case with `toLowerCase`, and `.native` returns on-disk names on both sides, so the workspace prefix is byte-identical.
  - NTFS does not normalize Unicode, and both sides come from the same directory entries.
  - The worst outcome of a folding difference is a false refusal, never a pass. darwin stays as N61.
- **`realpath.native` on dangling links**: it throws `ENOENT`, and the plan refuses on canonicalization failure.
  - In `loadReceipt`, `ENOENT` maps to `install-receipt-missing`, so a dangling receipt link skips the backup. The install plan then refuses that receipt path as `destination-not-a-file`, because it is present to `lstatOrAbsent` and not a regular file.
  - A dangling junction in the chain is refused by `realDirChain` before any `.native` call.
- **Writes before authorization**: every iteration-15 addition is read-only:
  - `.native` calls;
  - the planned identity;
  - the post-install `lstat`;
  - the LD17 pre-check.

  LD17 calls `mkdtempSync` only after the check. No new path writes before authorization. V31 is a redirect after authorization, not a write before it.
- **Receipt comparison**: Python writes receipt paths from `QORLOGIC_PROJECT_DIR`/`cwd` without resolving them, so `unauthorizedWrite`'s raw `destinationKey` comparison is unaffected by `.native`.

## Owner-visible behavior change (N59): flagged, not blocking

In enforce mode, every skill install needs an active intent covering the host base directory, first installs included. A reinstall over a receipt also needs `.failsafe/backups/qor-skills` in scope.

It is documented at plan lines 110, 196, 268 and 309. Owner confirmation is still pending, and the verdict does not depend on it.

## Other acceptance criteria

- **Iteration-14 text preserved**: a word-level diff against `pr2-plan-iter14.md` removes only words that iteration 15 replaces:
  - the header;
  - the boundaries residual;
  - LD14's code list;
  - LD17's `fs.realpathSync` wording;
  - D3's binding;
  - Not claimed.

  No requirement, refusal code or test was dropped.
- **Razor**:
  - `qorHostReceiptVerify.ts` (126) gets a 140-line bound.
  - The other bounds are unchanged.
  - `governedSkillInstall.ts` (at most 150) now also carries N75 and N72. It is tight but feasible, and N76 stands.
- **FEATURE_INDEX**: no row change is needed. The FX711 descriptor covers the temp refusal, and the T2.16 and T2.17 descriptors hold.
- **Docs**: `qor-logic-consumer.md` (N59, N73) and `SUBSTRATE_MODULES.md` (N67) are listed. N67's "always refuses" is now true for alias spellings.
- **D3**: binds `AUDIT-PR2-PLAN-iter15.md`.

## Notes (non-blocking)

- **N78**:
  - Because the restore host root is now `.native`-canonical, a workspace opened through a `subst` or mapped drive letter or an 8.3 spelling gets restore destinations in the target spelling. Axiom 2 then BLOCKs them against VS Code's workspace root in enforce mode.
  - Install and backup are unaffected, because they use raw `workspaceRoot` paths.
  - This fails safe and extends N43. Mention it in `qor-logic-consumer.md`.
- **N79**: on a filesystem whose redirector does not support `GetFinalPathNameByHandle` (some RAM-disk and network providers), `.native` throws.
  - Install, backup, restore and the secret scan then refuse.
  - On a first install the refusal reads `destination-parent-linked`, which is misleading.
  - Consider a distinct `canonicalization-failed` reason, or document it.
- **N80**: on restore, `verifyRestore` checks the backup directory chain with `lstat` (`realDirChain`, line 170). A volume-GUID junction there makes restore read stored files from outside the workspace.
  - Reads are digest-bound to a `backup.json` that would also be outside, and they are written only after evaluation and the modal confirmation, so the read adds no capability beyond the N19 boundary.
  - Applying the V31 ancestor check to `dir` in `verifyRestore` would be cheap.
- **N81**: T2.18 (b) should also treat a letter listed by `net use` (a remembered but disconnected mapping) as in use. `fs.existsSync('X:\\')` misses those. This is harmless under the plan's remove-only-what-you-created rule.
- **N82**: `legacyInstalls.ts:97` (`fs.realpathSync` of the host base) is read-only classification and is not on the canonicalization list. That is acceptable. Note it so that the implementer does not add it to the containment set by accident, or adds it consistently.
- **N61-N63, N65, N74, N76**: unchanged.

## Machine state

- I created one temporary `subst W:` mapping, after verifying that W: was absent from `subst`, `Get-PSDrive` and `net use`, and removed it in `finally`.
- `subst` before and after lists only the owner's `Q:`, which I did not touch.
- The junctions, hard link and files were created only under the session scratchpad, and the junctions were removed.
- Environment changes were process-local. No registry, 8.3 or system setting was changed.

## Disposition

VETO. Amend V31 and V32 as iteration 16, rebind D3 to `AUDIT-PR2-PLAN-iter16.md`, and re-run /qor-audit. The Judge made no push, comment, implementation, plan edit or source edit.
