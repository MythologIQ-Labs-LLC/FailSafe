# AUDIT REPORT

**Date**: 2026-12-02T23:26:34Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 17, sha256 c6468a83d90cc5c0c374f1b2944fae78375d34ff665957ce9dcf680882aca4f8)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD 4427f8aa. The iteration-17 commit touches only the plan, `pr2-plan-iter16.md` and the plan gate files. No file under `FailSafe/` changed.
**Prior**: iteration 16 (07c55a8e..., preserved at `pr2-plan-iter16.md`, which matches), audit VETO #1089 (`AUDIT-PR2-PLAN-iter16.md`, Shadow Genome #402)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge. I did not write the plan or any earlier audit, implementation or seal.

## Verdict: VETO

Two grounds (V36, V37).

V33-V35 are closed:
- I rebuilt the prototype from the iteration-17 text (ordinal canonical prefix with an ASCII-insensitive drive letter, ASCII-only fold below the root, ordinal raw prefix in step (1), returned `examined` path, the (1b) name rule and `scope`).
- It refuses every prior vector. It also refuses the U+212A/U+212B/U+2126 sibling attack at step (4) and the raw sibling spelling at step (1).
- With iteration 16's folded comparison restored as a mutant, the same rows pass.

Two problems remain, both in how the new prefix and fold rules meet the sites:
- **V36**: restore destinations are still built from the canonical `hostRoot`, but S5 checks them against the raw workspace root under an ordinal rule. Every restore therefore refuses whenever the VS Code spelling of the workspace differs from its canonical spelling in anything but the drive letter: an ASCII case variant, a junctioned root, an 8.3 alias or `subst`. This is undisclosed, and the plan text contradicts itself about which string S5 writes.
- **V37**: the stated invariant "ASCII fold is a strict subset of NTFS `$UpCase`, so it never declares equal two names NTFS keeps distinct" is false on Windows. An unelevated user can mark a directory case-sensitive. A volume-GUID junction `.claude` into its case twin `.CLAUDE` then passes all five steps, and the write lands at an in-workspace path the engine never evaluated. I reproduced this.

## Preflight

- **Plan hash and gate**:
  - The committed plan blob has sha256 c6468a83..., which matches. It has LF line endings and is ASCII only.
  - `pr2-plan-iter16.md` has sha256 07c55a8e..., which matches.
  - Gate `plan-iter18.json` (numbered by write count) records `iteration: 17`, `plan_sha256` c6468a83... and `supersedes_plan_sha256`.
- **Iteration-16 text preserved**: `diff` against `pr2-plan-iter16.md` changes 10 hunks:
  - the header;
  - the boundaries sentence (line 19, one clause appended);
  - history lines 133-139 (new);
  - LD14 (line 210, codes added);
  - LD15 (line 211: N86 (6a) clause, the S3/S4-post pointer, and the V33 supersession note replacing "compare case-insensitively");
  - LD18 (line 214);
  - three Affected Files rows;
  - T2.21 (line 312);
  - D3 (line 325).

  No requirement, refusal code, test row or owner requirement was dropped. These all still stand:
  - write authorization through the engine for every destination (LD14-LD16);
  - fail-closed verdicts;
  - `rel` never decides;
  - the restore guarantees;
  - the TOCTOU boundaries;
  - the machine-state rule for `subst`;
  - N59.
- **Host**: Windows 11 (10.0.26300), Node 24.19.0, unelevated.
  - `fs.symlinkSync` with `file` and `dir` returns `EPERM`.
  - Junctions and hard links need no privilege.
  - 8.3 names are generated on C:.
  - `fsutil file setCaseSensitiveInfo <empty dir> enable` succeeds unelevated.

## Prototype results (scratchpad `audit17/proto17.cjs`, `attack17.cjs`, `j.cjs`, `cs.cjs`, `substroot.cjs`)

The prototype implements LD18 steps (1), (1b), (2)-(5) and the prefix and name-fold rules literally. Mutant switches restore iteration 16's folding in step (4) or step (1), drop the name rule, drop `scope`, or swap `.native` for `fs.realpathSync`.

| Vector | Result (spec) | Mutant |
|---|---|---|
| control file / new-file; drive-letter case variant of the root | pass | - |
| (a) file symlink, (b) dir symlink | `EPERM`, skip (V35 closed) | - |
| (c) junction; (i) case variant of (c); (e) dangling junction | `link-in-chain` | - |
| (d) volume-GUID junction (new-file, file, dir) | `outside-root` at step (4) | `realpathSync`: **pass** |
| (f) hard link | `hardlinked` | - |
| (g) volume-GUID junction to an 8.3-spelled outside dir (`lstat` plain dir, JS realpath in-workspace) | `outside-root` at step (4) | `realpathSync`: **pass** (N83 holds) |
| (j) KELVIN / ANGSTROM / OHM sibling via volume-GUID junction (same leaf name) | `outside-root` at step (4) | iteration-16 folded step (4): **pass** (all three) |
| (j) S2 source spelled through the KELVIN / ANGSTROM / OHM sibling | `outside-root` at step (1) | folded step (1): pass, but `examined` is the in-workspace path |
| dotless i, dotted I, long s, fullwidth, NFC/NFD, combining mark, sharp s, ligature siblings | `outside-root` at steps (1) and (4) | folded mutants also refuse (JS-unequal) |
| (k)-(m): `b.md:evil`, `b.md::$DATA`, `hl.md:evil` on a hard-linked file, `NUL`, `nul.txt`, `con.txt`, `COM1`, `LPT<U+00B9>`, `com<U+00B2>.md`, `CONIN$`, `CONOUT$.x`, `x.`, `x `, `NUL .txt`, `AUX`, `prn.tar.gz` | `unsafe-name` | name rule removed: `hl.md:evil` **passes** |
| `CONSOLE`, `COM10`, `COM0` | pass (not reserved) | - |
| `.claude::$INDEX_ALLOCATION\...` | `outside-root` (scope) | - |
| (n) `<ws>\src\x` with scope = host base; `.claude2` sibling of scope; scope == target; scope outside root | `outside-root` | `scope` removed: pass |
| `..` resolving outside; `..` staying inside | `outside-root`; pass with `examined` free of `..` | - |
| `\\?\`-form root with raw targets; UNC (`\\localhost\C$`) root; subst root `W:` (both letter cases); junction root; 8.3 root | pass for targets built from the raw root; volume-GUID and ordinary junctions under them still refuse | - |
| `\\?\` vs plain spelling mixed between root and target | `outside-root` (fail-safe) | - |
| **S5 target built from the canonical `hostRoot`, with root = an ASCII case variant / junction / 8.3 alias / subst letter** | **`outside-root` at step (1), for every legitimate restore** (V36) | - |
| **case-sensitive `ws\` holding a real `.CLAUDE` and a volume-GUID junction `.claude` -> `ws\.CLAUDE`** | **pass**; `.native` = `ws\.CLAUDE\skills` (V37) | - |

Cleanup:
- All probe trees, junctions, hard links and the case-sensitive directories were created under `scratchpad\audit17\` and removed.
- One `subst W:` mapping was created after checking that `W` was not a volume and was absent from `subst`, `Get-PSDrive` and `net use`. It was removed in `finally`.
- The owner's `Q:` was untouched before and after.

## Grounds

### V36 (specification-drift): S5 checks canonical restore destinations against the raw root under an ordinal prefix, so restore refuses in any non-canonically spelled workspace

The plan specifies three things that conflict:
- **LD5 (line 164)**: `planRestore` "returns each absolute destination `path.join(hostRoot, ...rel.split('/'))`".
- **LD15 "Canonicalization" (line 211)**: `hostRootFor` (`skillBackups.ts` lines 36-37) uses `fs.realpathSync.native`. Today's `destinationsOf`, `restoreBackup` and `writeRestored` (lines 196-243) build every destination, `makeDirs` base and temporary path from that canonical `hostRoot`. LD18 keeps this explicitly: "its parent (`dir`) again at each level of `makeDirs(hostRoot, ...)`" (line 214).
- **LD18 (line 214)**:
  - `root` is "the raw workspace root as VS Code reports it, at every site".
  - `scope` is "a raw absolute path the site builds with `path.join(root, ...)`".
  - Step (1) requires the resolved target to start with the resolved raw root "under the prefix rule", which is ordinal except for the drive letter.
  - "Every site performs its read, `lstat`, open, `mkdir`, write or rename on exactly the returned `path`".

Taken literally, S5 calls `checkContained(<raw root>, path.join(<canonical hostRoot>, rel), 'file', path.join(<raw root>, base))`. Measured on this host:
- With root = the same workspace spelled `...\DESK\ws` (on disk `desk`), a junction to it, its 8.3 alias, or `W:\ws` after `subst`, every restore destination refuses `outside-root` at step (1), which maps to `skill-restore-refused:destination-outside-host-root`.
- The same targets built from the raw root pass.

VS Code reports the folder as it was opened (`code .` after `cd c:\users\...`, a recent-list entry, an 8.3 `TEMP`-derived path, the owner's `Q:` mapping). An ASCII case variant is ordinary on Windows.

The iteration-16 step (1) (`path.win32.relative`) tolerated the case variant. N78 (lines 130, 286, 328) discloses only that `subst`, mapped and 8.3 workspaces "may have restore or install refused in enforce mode (the engine compares the raw workspace spelling ...)". This refusal is broader:
- it comes from the primitive, so it fires in every governance mode;
- it covers ASCII case variants and junctioned roots, which the plan does not disclose.

The plan is also self-contradictory about which string S5 writes: `makeDirs(hostRoot, ...)` and `path.join(hostRoot, rel)` (canonical) against "exactly the returned `path`" (`examined`, the raw root's spelling). That is the V33 class of "site acts on a different string than the one examined", left open at the one site that still uses a canonical base.

The same rule also causes a smaller, also undisclosed, over-refusal for receipt-derived paths:
- A receipt's `files[].path` is written by the child with `QORLOGIC_PROJECT_DIR = workspaceRoot` (`QorLogicSkillIngestor.ts` line 167, `qor/hosts.py` `_scoped_base`), so it carries the root spelling of the session that installed.
- In a later session that opens the same folder with a different ASCII case, S2 sources refuse `skill-backup-refused:outside-host-root`, and `verifyHostInstallReceipt` refuses `install-receipt-integrity-failed` (`within` and `verifyEntry` now ordinal).
- So the reinstall is blocked, and the readiness panel reports an integrity failure for a receipt it accepts today.

Required:
1. **LD5 (line 164), LD15 (line 211) and LD18 S5 (line 214)**:
   - State that every restore destination, the `makeDirs` base, the temporary sibling and the rename target are built from the raw host base `path.join(workspaceRoot, layout.base)`, not from `hostRootFor`'s canonical value.
   - Make S5 act on the returned `path` only.
   - State what remains of `hostRootFor` (nothing that builds a path).
2. **Over-refusal disposition**: choose one, state it, and test it.
   - (a) On `win32`, step (1) and `within` compare the raw root prefix with the ASCII-only fold, still ordinal for non-ASCII and still drive-insensitive. This is safe because step (1) only selects the remainder, the site acts on `examined` in the root's spelling, and step (4) decides containment ordinally on canonical paths.
   - (b) Keep the ordinal raw prefix, and extend N78 (lines 286 and 328) to state that a workspace opened under a spelling other than its canonical one (case, junction, 8.3, `subst`, mapped) has restore refused in every mode, and that a receipt written under another spelling refuses backup and receipt verification. Give the remedy.
3. **T2.21 (line 312)**: add a positive control row per site with the root opened through an ASCII case variant and through a junction. Each must pass (option 2(a)), or refuse with the disclosed code (option 2(b)). Today's matrix runs only where raw equals canonical and cannot see this.

### V37 (security-l3): the ASCII fold below the root equates names that a case-sensitive NTFS directory keeps distinct, so a write lands on an unevaluated in-workspace path

LD18 (line 214) states that on `win32` the remainder below the root is compared after folding ASCII `a`-`z`, and that "this is a strict subset of the NTFS `$UpCase` equivalences, so it never declares equal two names NTFS keeps distinct". That holds only for case-insensitive directories. Windows supports per-directory case sensitivity (`FILE_CASE_SENSITIVE_DIR`), settable on an empty directory by its owner without elevation.

Reproduced on this host, unelevated (`audit17/cs.cjs`):
1. Create `ws\` empty and run `fsutil file setCaseSensitiveInfo ws enable` (succeeds).
2. Create `ws\.CLAUDE\skills`, then the junction `ws\.claude` -> `\\?\Volume{<C: GUID>}\...\ws\.CLAUDE`. Both coexist, and `lstat` reports `.claude` as a plain directory.
3. `checkContained(ws, ws\.claude\skills\SKILL.md, 'new-file', ws\.claude)` returns `ok`, `path: ...\ws\.claude\skills\SKILL.md`:
   - step (4)'s `.native` is `ws\.CLAUDE\skills`;
   - it is ordinally under `canonRoot`;
   - its remainder `.CLAUDE\skills` ASCII-folds equal to the raw `.claude\skills`.

The write that follows lands in `ws\.CLAUDE\skills\SKILL.md`, a different directory entry that the engine was never asked about. The same works below any directory the attacker creates fresh: `.claude` on a first install, a skill directory, or a backup timestamp directory. It does not leave the workspace. It does break R1/LD14's guarantee that every write is the evaluated destination, and LD18's own claim that step (4) "refuses every redirection". T2.21 has no row for it.

Required:
1. **LD18 name fold (line 214)**: either
   - compare the remainder below the canonical root ordinally on `win32` too (as on `darwin`): a case-only difference refuses, fail-safe, and an on-disk spelling that differs from FailSafe's (for example a user-made `.Claude`) is disclosed with the remedy; or
   - fold only after proving that no examined directory has the case-sensitive attribute, stating how this is queried read-only.

   Either way, remove or correct the "strict subset" sentence.
2. **T2.21 (line 312)**: add row (o):
   - at S1-S6, a case-sensitive directory (created empty under the test's temporary root) holding a case twin reached through a volume-GUID junction;
   - each expects `redirected`;
   - skip only off `win32`, or when `setCaseSensitiveInfo` is refused (recorded);
   - plus the mutation "ASCII fold below the root", which turns these rows red.

## Verified (no ground)

- **V33 closed**:
  - The step (4) prefix is ordinal on exact code units, with only the drive letter ASCII-insensitive.
  - `isWithinFolded` survives only in S7 (inverse use, refusal on a false inside).
  - Step (1) applies the same rule to the raw target and returns `examined = path.join(r, rel)`, which contains no `.` or `..` (N87 closed).
  - `within` (line 29) is on the prefix rule.
  - The KELVIN, ANGSTROM and OHM siblings are distinct NTFS directories (measured) and are refused at step (4) and at step (1). The iteration-16 folding mutant passes them, so the (j) rows and the "case-folded root-prefix comparison in step (4)" mutation are meaningful.
  - Dotless i, dotted I, long s, fullwidth, NFC/NFD, combining marks, sharp s and the `ff` ligature are distinct NTFS names, refused under the spec and under the mutants.
  - Root forms:
    - a mixed-case drive letter passes;
    - a `\\?\` root canonicalizes to the drive form (`.native` strips the prefix), and raw-built targets pass;
    - a UNC admin-share root canonicalizes to `\\localhost\C$\...`, and raw-built targets pass;
    - junction, 8.3 and `subst` roots are absorbed by `canonical(root)`, with only V36 for canonically built targets;
    - mixing `\\?\` and plain spellings between root and target refuses.
- **Scope**: strictly-under on resolved paths; scope equal to the target, scope outside the root, a scope-prefix sibling (`.claude2`) and row (n) all refuse; a scope spelled with `..` is resolved first.
- **(1b)**: ADS, `::$DATA`, `$INDEX_ALLOCATION`, the reserved names with superscript digits and extensions, and trailing dot or space refuse `unsafe-name` before any `lstat`; `CONSOLE`, `COM10` and `COM0` pass. The name-rule-removed mutant passes `hl.md:evil` on a hard-linked file. The (k)-(m) rows are feasible unelevated, and `relIsSafe` (`skillBackups.ts` lines 123-126) admits `skills/x:s/SKILL.md`, so the S5/S6 rows reach the primitive.
- **V34 closed**:
  - (a) S3/S4-post at LD15 step (8), kind `file`, scope the host base, after `verifyHostInstallReceipt` and the set comparison. Every reason, plus absent, maps to a code, and all six codes are in LD14 (line 210).
  - (b) `scope` on S1, S2, S3, S5 and S6. The backup `rel` comes from the returned path against the raw host base, and `planBackup` also refuses a `..` `rel`.
  - (c) `loadReceipt` and `verifyEntry` call the primitive with `root` = workspace and scope = host base. Refusals keep `install-receipt-integrity-failed` and the `invalid location` throw; absent keeps `install-receipt-missing` or the entry failure; the returned path is opened and added to `seen`; no realpath remains in the file.
- **N84**: `makeDirs(..., onLevel)` runs the primitive after each created or accepted level and stops on `false`. `onAfterMkdir` fires from `onLevel`, with an intermediate-level row per site.
- **N86**: S3/S4 kind `file`, with absent returning `exists: false`. A `dir`-kind file refuses `not-a-directory`. Step (6a) refuses `destination-set-changed` when `exists` differs per `destinationKey`, and it has an S3 row.
- **S7**: `canonical` and `isWithinFolded` only.
- **T2.21 feasibility unelevated**:
  - (c), (d), (e)-junction, (f), (g) (volume-GUID junction to an 8.3-spelled target: `lstat` plain directory, JS realpath in-workspace, `.native` outside), (i), (j), (k)-(m) and (n) are all creatable.
  - (b) skips `EPERM`, recorded (V35 closed), with (c) as never-skip junction coverage.
  - (h) is S7-only.
  - The `subst` letter procedure is sound: measured with `W:` and removed in `finally`.
- **Mutations**: `realpathSync` for `.native` turns (d) and (g) red. Folded step (4) turns (j) red at every site. The name rule removed turns (k)-(m) red. `scope` removed turns (n) red. Folded step (1), see N90.
- **Razor and docs**: `containment.ts` is raised to 160 and disclosed (lines 139, 214, 245); every function stays within 40 lines and nesting 3.
- **D3** (line 325) binds `AUDIT-PR2-PLAN-iter17.md` and iteration 17.
- **Owner requirements and earlier acceptance criteria are unchanged.** N59 is documented (lines 109, 211, 286, 328), "owner confirmation pending, not blocking" (line 138), and does not block.

## Notes (non-blocking)

- **N88**: `canonical(root)` is recomputed at every call, so the trust anchor is not pinned per operation. A same-user process that can replace the workspace directory itself (which needs write access to its parent, outside the workspace) moves the anchor between calls. This is within the declared TOCTOU limitation. Consider capturing `canonRoot` once per operation and refusing if it changes.
- **N89**: `seen` in `verifyEntry` is keyed on the returned `examined` string. Two receipt entries differing only in ASCII case are counted twice (iteration 15's `.native` key would have merged them). Key it on `destinationKey(examined)`.
- **N90**: the mutation "the same folding in step (1)" names a single row (the (j) S2 source row), against the plan's rule that each mutation turns several rows red. Add the ANGSTROM and OHM spellings, or an S5/S6 planted-path row.
- **N91**: the FEATURE_INDEX descriptor for "NEW (containment primitive)" (line 365) still lists only the iteration-16 vectors. Add the fold-equivalent sibling, unsafe names and scope (and V37's row).
- **N92**: `plan_live_progress_lint --repo-root .` reports 65 repository-wide pre-existing findings in files this plan does not touch. Not plan-scoped.
- N61-N63, N65, N74, N76, N78-N82 are unchanged. N78's text needs widening only under V36 option 2(b).

## Checks

- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `cycle_count_escalator.check` and `check_session_total` for the session both returned `None`. Escalation did not fire, so override e0024901 is not needed, and no new override was recorded.
- **Plan lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the same 8 known false-positive WARNs on the unchanged line-158 citations. No new WARN.
  - `plan_continuity_lint --artifact plan-iter18.json`: SKIP (no `execution_continuity` declaration).
  - `plan_live_progress_lint`: N92.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`**: post-anchor clean. Only the disclosed pre-anchor residuals remain (#232-#236, #340, #382).
- **`npm run governance:ledger-fork`** (FailSafe/extension): inspected 1107 entries, no fork reported.

## Required Actions

Amend the plan as iteration 18 to:
1. Fix V36 items 1-3:
   - restore paths come from the raw host base, and S5 acts only on the returned path;
   - choose and test the over-refusal disposition, either an ASCII-folded raw prefix on `win32` or a widened N78;
   - add positive control rows for case-variant and junctioned roots.
2. Fix V37 items 1-2:
   - an ordinal remainder (or a proven case-insensitive chain), with the false "strict subset" sentence corrected;
   - T2.21 row (o) with its mutation.

Then re-run /qor-audit. Notes N88-N92 are optional.

## Machine state

- **Before**: volumes C:, D:; `subst` showed only `Q:\: => ...\scratchpad\vmstage`; `Get-PSDrive` showed C, D, Q; `net use` had no entries.
- **During**: one `subst W:` (checked free against volume, `subst`, `Get-PSDrive` and `net use`), removed in `finally`. Per-directory case sensitivity was set only on directories created under `scratchpad\audit17\`, and those directories were deleted.
- **After**: identical to before. No environment, registry, 8.3 or system setting was changed.
