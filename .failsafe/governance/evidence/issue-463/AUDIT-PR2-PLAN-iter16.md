# AUDIT REPORT

**Date**: 2026-12-02T23:04:49Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 16, sha256 07c55a8e6e34b7bb80762d06565654273929b5d224916e6715ff1c4fa60c7c2b)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD b6f9923e. The source tree is unchanged since the sealed 58a11e2d. The iteration-16 commit touches only the plan, `pr2-plan-iter15.md` and the plan gate files.
**Prior**: iteration 15 (1a8c8dc7..., preserved at `pr2-plan-iter15.md`, which matches), audit VETO #1088 (`AUDIT-PR2-PLAN-iter15.md`, Shadow Genome #401)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge. I did not write the plan or any earlier audit, implementation or seal.

## Verdict: VETO

Three grounds (V33, V34, V35).

The restructuring is the right shape. One primitive, LD18 (line 207), is called at seven sites (S1-S7) before the first mutation, after each mkdir and at step (6a). Per-site checks are forbidden, and one matrix (T2.21) tests it.

I built a prototype of the primitive in the scratchpad, following the 5-step text literally, and ran it against this host's link forms. It refuses:
- ordinary junctions, including case-variant spellings;
- volume-GUID junctions;
- dangling junctions;
- hard links;
- a junction to an 8.3 alias;
- a volume-GUID junction to an 8.3 alias.

V31 is closed for every vector the plan names.

The primitive's own comparison is defeatable, though:
- Step (4) and `isWithinOrEqual` decide "same path" by JavaScript Unicode case folding (`path.win32.relative`, which uses `toLowerCase`). NTFS case-insensitivity uses a different rule.
- A directory whose name differs from a workspace ancestor only by U+212A KELVIN SIGN (which JavaScript folds to ASCII `k`) is a separate NTFS directory, but it folds equal.
- A volume-GUID junction into such a sibling passes all five steps and the post-mkdir re-check. The write then lands outside the workspace. I reproduced this on this host, unelevated.

The plan's site list also omits checks that it now forbids implementing separately (V34). One matrix row it declares never-skip cannot run without privilege on Windows (V35).

## Preflight

- **Plan hash and gate**:
  - The committed plan blob has sha256 07c55a8e..., which matches. It has LF line endings.
  - `pr2-plan-iter15.md` has sha256 1a8c8dc7..., which matches.
  - Gate `plan-iter17.json` (numbered by write count, N69) records the iteration-16 plan.
- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `cycle_count_escalator.check` and `check_session_total` for the session both returned `None`. Escalation did not fire, so override e0024901 is not needed, and no new override was recorded.
- **Step 0.6 lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the same 8 known false-positive WARNs on the unchanged LD1-LD11 citations. No new WARN.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`**: post-anchor clean. Only the disclosed pre-anchor residuals remain (#232-#236, #340, #382).
- **`npm run governance:ledger-fork`** (FailSafe/extension): inspected 1106 entries, no fork reported.
- **Iteration-15 text preserved**: a word-level diff against `pr2-plan-iter15.md` removes only:
  - the header iteration number;
  - the cosmetic `<X>:\\inner`;
  - D3's binding;
  - two `T2.8-T2.20` ranges, which become `T2.8-T2.21`.

  No requirement, refusal code, test or owner requirement was dropped. These all still stand:
  - write authorization through the engine for every destination (LD14-LD16);
  - fail-closed verdict handling (LD5, O1);
  - `rel` never decides (LD5);
  - the restore guarantees (LD5, V24).
- **Host**: Windows 11, Node 24.19.0, unelevated.
  - `fs.symlinkSync` of type `file` and `dir` returns `EPERM` (no symlink privilege).
  - Junctions and hard links need no privilege.
  - 8.3 names are generated on C:.

## Prototype results (scratchpad `audit16/proto.cjs`, `attack.cjs`, `kelvin.cjs`; workspace `<t>\Desktop\ws`)

| Vector | Kind | Result |
|---|---|---|
| control file / new-file | file, new-file | pass |
| (a) file symlink, (b) dir symlink, (e) dangling file symlink | - | `EPERM` (no privilege) |
| (c) junction; (i) case variant of (c) | new-file | `link-in-chain` |
| (d) volume-GUID junction (`lstat` dir, not link; JS realpath in-workspace; `.native` outside) | new-file, file, dir | `outside-root` |
| (e) dangling junction | new-file | `link-in-chain` |
| (f) hard link to outside file | file | `hardlinked` |
| (g) junction to 8.3 alias of outside dir | new-file | `link-in-chain` (step 2, not step 4) |
| (g') volume-GUID junction to 8.3 alias | new-file | `outside-root` |
| `.claude::$INDEX_ALLOCATION\skills\a.md` | file | `redirected` (fail-safe) |
| `hl.md:evil` where `hl.md` is hard-linked outside | new-file and file | **pass** (N85) |
| `NUL`, `CON.txt`, trailing dot or space | new-file, file | pass as absent (N85) |
| **volume-GUID junction `ws\.failsafe` -> `<t>\De<U+212A>top\ws\.failsafe`** | dir, new-file | **pass, and the post-write re-check passes** (V33) |
| the same with an ordinal root-prefix comparison | dir, new-file | `redirected` |

All probe files and junctions were created under `scratchpad\audit16\` and removed. No `subst` mapping was created.

## Grounds

### V33 (security-l3): the primitive's case-folded comparison passes a redirection into a fold-equal sibling directory outside the workspace

LD18 step (4) (line 207) has two clauses:
- `canonNearest` "must lie at or under `canonRoot` (`isWithinOrEqual`)";
- it "must equal `path.join(canonRoot, <raw relative path>)` (case-folded on `win32`)".

`isWithinOrEqual` is `path.win32.relative`, which lower-cases both sides with JavaScript `String.prototype.toLowerCase`. NTFS case-insensitivity compares names through the volume's `$UpCase` table instead.

The two rules disagree. U+212A KELVIN SIGN lower-cases to ASCII `k` in JavaScript, but NTFS upper-cases `k` to U+004B and leaves U+212A unchanged. So `Desktop` and `De<U+212A>top` are two distinct directories, which I measured: both exist side by side. U+212B ANGSTROM SIGN and U+2126 OHM SIGN behave the same way.

**Reproduced on this host, unelevated (`kelvin.cjs`):**
1. The workspace is `<t>\Desktop\ws`. A same-user process creates `<t>\De<U+212A>top\ws\.failsafe` and the junction `ws\.failsafe` -> `\\?\Volume{<C: GUID>}\...\De<U+212A>top\ws\.failsafe`. Neither step needs privilege, and the GUID comes from the read-only `mountvol`.
2. The junction is invisible to the link checks: `lstat` reports a directory, not a link, and the JS realpath returns the in-workspace spelling. `.native` returns `...\De<U+212A>top\ws\.failsafe`.
3. `path.win32.relative(canonRoot, canonNearest)` returns `".failsafe"`, so `isWithinOrEqual` holds. The folded equality also holds.
4. The prototype returns `ok` for:
   - S1 `dir` on `.failsafe`;
   - `new-file` on `.failsafe\backups\qor-skills\claude`;
   - `new-file` on `...\TS\backup.json`.
5. After `mkdirSync` and an exclusive write, the post-write re-check (`file`) also returns `ok`. The file exists only under `De<U+212A>top`, outside the workspace.
6. With the root prefix compared ordinally (exact code units) and only the remainder folded, all three checks refuse `redirected`.

This is the V31 vector, which iteration 16 exists to close, defeated by a one-character directory name. It needs a `k` (or `a` with ring, or omega) in some workspace ancestor whose parent the user can write. Common examples are `C:\Users\<me>\Desktop\...` and `<drive>:\work\...` (Authenticated Users may create folders at a volume root).

The same folding applies at every S1-S6 site and in `within` (`qorHostReceiptVerify.ts:29`), which `loadReceipt` and the post-install `verifyEntry` use. The outcome is the one R1 forbids: authorized backup files, restore temporaries or the installer's writes land outside the workspace. S7 is unaffected, because there a folding false positive only refuses.

A second, related gap is in steps (1)-(2). Components are built as `path.join(root, part...)` from the root's spelling. The site, however, acts on the raw `target` string. For workspace-controlled absolute targets (the receipt-listed backup sources), step (1) folds `<ws-ancestor-with-U+212A>\...` into a valid relative path. The primitive then examines the in-workspace object while the site may open the outside one. N70's planned-identity comparison would refuse that read, but the primitive must not rely on its caller to detect that it checked a different path.

Required:
1. **LD18 step (4) (line 207)**:
   - `canonNearest` must equal `canonRoot` or begin with `canonRoot + sep` by **ordinal** (exact code unit) comparison. Both values come from `GetFinalPathNameByHandle` for the same objects, so the root's spelling is stable.
   - Only the remainder below `canonRoot` may be compared case-insensitively. A folding difference there stays inside the root.
   - `isWithinOrEqual` as used for containment (S1-S6) is defined ordinally on the canonical prefix.
   - The folded form survives only in S7's inverse check, where a false "inside" refuses.
2. **LD18 steps (1)-(2)**: the primitive returns the normalized path it examined (`path.join(root, rel)`), and every site performs its read or mutation on that path. Alternatively, step (1) refuses a target whose prefix is not `root` by ordinal comparison.
3. **`within` (`qorHostReceiptVerify.ts:29`)**, used by `loadReceipt` and `verifyEntry`: route it through the ordinal rule, or state why it is exempt (see V34 (c)).
4. **T2.21 (line 305)** adds vector (j), a fold-equivalent sibling (a U+212A spelling of a workspace ancestor, created under the test's temp root):
   - reached through a volume-GUID junction at S1-S6;
   - an S2 source row whose receipt-listed path is spelled through that ancestor;
   - a recorded mutation, "case-folded root-prefix comparison in step (4)", that turns those rows red;
   - a skip only off `win32`, when `mountvol` yields no volume name, or when the volume rejects the name (recorded).

### V34 (specification-drift): LD18's call-site list and code table omit checks that it forbids implementing separately

History line 127 and LD18 say that the per-site containment texts remain "only as the list of call sites, the ordering and the refusal codes, and nothing in them may be implemented as a separate check". They also say that `realDirChain` and "the per-site `nlink` and `.native` checks are removed in favour of the primitive". Three existing checks then have no site:

- **(a) Post-install check (LD15 step (8), line 204, N72)**:
  - It `lstat`s every receipt-listed file and the receipt, and fails with `skill-install-hardlinked-write:<rel>`.
  - S3 and S4 list only "at planning and at step (6a)".
  - The code table maps S3 `hardlinked` to `destination-hardlinked:<rel>`, and has no post-install entry for `hardlinked` or for any other reason.
  - T2.21 keeps T2.17 (j) as "the post-write row of (f) at S3" expecting `skill-install-hardlinked-write`.

  An implementer must either delete the N72 detection or write the separate `nlink` check that LD18 forbids.
- **(b) Backup-source host-root containment (LD5 line 157, `checkSource`, today `skillBackups.ts:47`)**:
  - LD18 fixes `root` as the raw workspace root "at every site", so the primitive cannot refuse a receipt-listed source that is inside the workspace but outside the host base.
  - The table still maps S2 `outside-root`/`redirected` to `outside-host-root`.
  - If the host-root test goes, a planted receipt listing `<ws>\src\x` passes. Its backup `rel` (relative to the host root) becomes `../src/x`, so the backup destination `path.join(dir, rel)` leaves `plan.dir`. It stays inside the workspace and is evaluated by the engine, which is why this is not a security ground.
- **(c) The receipt verifier's realpath containment**:
  - `loadReceipt` (`qorHostReceiptVerify.ts:49-51`) and `verifyEntry` (`:79-80`) do realpath containment, which Affected Files line 256 says becomes `.native`.
  - LD18 removes per-site `.native` checks "in favour of the primitive" but names no S-site for these reads.

Required:
1. Add a post-install call point to S3/S4: kind `file`, on each receipt-listed path and the receipt, after `verifyHostInstallReceipt`. Map its codes, for example `hardlinked` -> `skill-install-hardlinked-write:<rel>`, and every other reason to a stated code added to LD14.
2. Give S2 sources, and S5/S6 for consistency, a stated sub-root rule. Either:
   - the primitive takes an optional `scope` (the host base or the backup directory) whose raw relative path must not leave it, with `outside-root` meaning outside that scope; or
   - LD18 states that the lexical host-root test stays as a non-link check.

   Either way, state that backup `rel` is computed from the examined path relative to the raw host root.
3. State the disposition of `loadReceipt` and `verifyEntry`: primitive calls with `root` = workspace, or explicitly exempt read-side checks that keep `.native` and the V33 ordinal rule.

### V35 (coverage-gap): T2.21 declares vector (b) never-skip on `win32`, but a directory symlink needs privilege

T2.21 (line 305) says "(b), (c), (f) and (i) never skip on `win32`".

Vector (b) is "a directory symlink at a chain component". On this host, unelevated, `fs.symlinkSync(out, p, 'dir')` returns `EPERM`, just as `file` symlinks do, and the plan already lets those skip for (a) and (e). Only junctions are creatable without privilege.

As written, the matrix fails on the development host, so D4's "`npm run test:node` 0 failures" (line 319) is unreachable. The implementer would have to deviate from the plan.

Required: let (b) skip on `win32` when `fs.symlinkSync(..., 'dir')` returns `EPERM`, recorded like (a), with (c) as the junction row that never skips. Alternatively, define (b) on `win32` as a junction and say so.

## Verified (no ground)

- **Coverage M1-M13 -> S1-S7**:

  | Inventory | Sites |
  |---|---|
  | M1 | S1 + S2 |
  | M2 | S3 + S4 |
  | M3 | S5, with its reads S6 |
  | M4 | the temporary sibling under S5's post-mkdir re-check |
  | M5 | S7 |

  M6-M13 make no workspace write or only R2 writes. No write path skips the primitive, apart from V34's three omissions.
- **Placement**:
  - S1: post-mkdir after `makeDirs(<backups root>)` and after `mkdirOne(dir)`.
  - S2: after each nested `makeDirs`.
  - S5: after `makeDirs(hostRoot, ...)` and before the temporary file.
  - Step (6a): before the spawn.
  - S7: the inverse use, with `canonical` and `isWithinOrEqual` only, read once and checked before `mkdtempSync`.

  All are consistent with LD15-LD17 and R1-R3.
- **Algorithm otherwise**:
  - Steps (1)-(3) and the existence rule (only `ENOENT` means absent) are complete for the link forms libuv reports.
  - Step (4) on the nearest present component covers every ancestor redirection, because `.native` resolves the whole chain.
  - A junction on or above the root is absorbed by `canonical(root)` and stays fail-safe, with N78 as the functional effect.
  - A mount point to a volume without a drive letter makes `.native` throw, so it refuses `canonicalization-failed`.
  - A `\\?\`-spelled target against a drive-letter root is absolute relative to the root, so it refuses `outside-root`.
  - UNC roots canonicalize to the same `\\server\share` form on both sides.
  - NFC/NFD and Turkish dotless or dotted i can only cause false refusals here (NTFS-equal but JS-different), never a pass. Only the reverse direction (JS-equal but NTFS-distinct) is V33.
- **TOCTOU honesty**: the boundaries (line 19) and Not claimed (line 321) state the remaining window after a site's last check. The `O_EXCL` final-component behavior narrows it as described.
- **T2.21**:
  - Rows (c), (d), (e)-junction, (f), (g), (h) and (i) are feasible unelevated, apart from V35.
  - Skips are justified and recorded.
  - Prior cases preserved as rows: T2.15 (k), T2.17 (g)-(i), T2.18 (a)-(c), and the auditor's T2.16 (g), T2.17 (k) and T2.15 (l).
  - T2.17 (j) is kept, subject to V34 (a).
  - The red-first claim (the (d) row at S1 writes `backup.json` outside at 58a11e2d) matches the iteration-15 measurement.
  - Each named mutation turns several rows red. The first does so through its (d) rows; see N83 for its other rows.
- **Machine-state rule for tests (line 131)**: the free-letter rule now includes `net use` (N81), and tests remove only what they created.
- **LD14 additions**: the new codes (`backup-dir-linked`, `backup-dir-redirected`, `destination-redirected`, `stored-hardlinked`, `canonicalization-failed:<rel>`, `stat-failed:<rel>`) are listed. N79's distinct S7 code `temp-canonicalization-failed` is in the table.
- **Razor**: my prototype is 55 lines, against the 140-line bound for `containment.ts`. `skillBackupPlan.ts` is raised to 150 (N76). Removing `realDirChain` and the per-site checks shrinks the other files.
- **FEATURE_INDEX**: a NEW containment-primitive row is present (line 358).
- **Docs**: the N78 sentence and the LD18 codes are in the `qor-logic-consumer.md` disposition (line 279).
- **D3** binds `AUDIT-PR2-PLAN-iter16.md` (line 318). This report is a VETO, so iteration 17 must bind its own PASS report.
- **N59**: documented at lines 110, 204, 279 and 321. It is still pending owner confirmation and does not block.

## Notes (non-blocking)

- **N83**: the T2.21 mutation list says "`fs.realpathSync` in place of `.native`" turns the (g) and (h) rows at S1-S6 red. Those rows are ordinary junctions (to an 8.3 or `subst` spelling), and step (2) refuses them `link-in-chain` before step (4) runs. I measured this for (g).
  - To make the rows exercise canonicalization, use a volume-GUID junction whose path is spelled through the 8.3 alias. I measured that this refuses `outside-root`.
  - A `subst` letter cannot appear inside a volume-GUID path, so declare (h) at S1-S6 equal to (c), or not applicable.
  - The mutation still turns the (d) rows and S7 (g)/(h) red.
- **N84**: `makeDirs` creates several levels in one call (`skillBackupFs.ts:38-48`). "Again immediately after every directory the site itself creates" therefore needs either a per-level callback into the primitive or one level per call. State which.
- **N85**: the primitive passes these Windows name forms:
  - `x:stream`, including on a hard-linked base file (measured). The `nlink` check never looks at a stream's base file.
  - Reserved device names (`NUL` passes as absent).
  - Trailing dots or spaces.

  `relIsSafe` (`skillBackups.ts:123-126`) admits `:` after the first character. A planted backup that hosts a stream on a directory could make restore's temporary `writeExclusive` create a stream on a hard-linked outside file before `renameSync` fails, after evaluation and the modal confirmation. The effect is transient, but cheap to close: on `win32`, refuse any component below `root` that contains `:`, ends in `.` or a space, or is a reserved device name.
- **N86**: three wording or behavior points.
  - S3 says "`file` when present, else checked as absent", but the kind is chosen before the call. Say `file`; an absent target returns `exists: false`.
  - A `dir`-kind target that is a regular file refuses `link-in-chain`; `not-a-directory` would be more accurate.
  - `sameDestinationSet` at (6a) ignores a change in `exists` (absent at planning, a regular file at (6a)). Consider comparing it.
- **N87**: on POSIX, `path.relative` resolves `..` lexically, while the kernel resolves it after following symlinks. Every target is `path.join`-normalized except the raw receipt-listed source strings, so V33 required action 2 (sites use the examined path) also closes this.
- **N61-N63, N65, N74, N76, N78-N82**: unchanged.

## Machine state

| | Before | After |
|---|---|---|
| `subst` | `Q:` -> `...\scratchpad\vmstage` (the owner's) | the same; not touched |
| `Get-PSDrive` (FileSystem) | C, D, Q | the same |
| `net use` | no entries | no entries |

- No `subst` or `net use` mapping was created.
- The probe junctions, hard links and directories were created only under `scratchpad\audit16\t` and `\k`, and both trees were removed.
- `vmstage` was not touched.
- No environment, registry, 8.3 or system setting was changed.

## Disposition

VETO. Amend V33-V35 as iteration 17, rebind D3 to `AUDIT-PR2-PLAN-iter17.md`, and re-run /qor-audit. The Judge made no push, comment, implementation, plan edit or source edit.
