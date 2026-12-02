# AUDIT REPORT

**Date**: 2026-12-02T23:41:09Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 18, sha256 a1adee16cc5c4b4427e4d81737a3de2735ddb380efaf439c8806f9c1707e96ad)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD 7d3db883. The iteration-18 commit touches only the plan, `pr2-plan-iter17.md` and the plan gate files. No file under `FailSafe/` changed.
**Prior**: iteration 17 (c6468a83..., preserved at `pr2-plan-iter17.md`, which matches), audit VETO #1090 (`AUDIT-PR2-PLAN-iter17.md`, Shadow Genome #403)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, independent Judge. I did not write the plan or any implementation or seal. I audited iteration 17 (#1090).

## Verdict: VETO

One ground (V38, coverage-gap).

The security design of iteration 18 holds. V36 and V37 are closed:
- Every restore path is now built from the raw host base, and `hostRootFor` is removed.
- The raw root prefix is ASCII-insensitive on `win32`, while the canonical step (4) stays ordinal.
- `rebase` maps prior-session receipts to root-relative keys and fails closed.
- The remainder below the canonical root is compared ordinally and refuses `case-mismatch`.

My prototype of the iteration-18 text refuses every earlier vector. It also refuses every attack I could build against the new insensitive raw prefix and against `rebase`. The positive controls (p1)-(p4), (q1)-(q3) and (s) behave as the plan says.

The one problem is in the test plan. Mutation M10 names only rows that cannot turn red. N90 (line 145, and T2.21 line 318) states that "a named row that stays green fails the mutation check". So the plan as written cannot be implemented without deviating from it. This is the V35 class.

## Preflight

- **Plan hash and gate**:
  - The committed plan has sha256 a1adee16..., which matches. It has LF line endings and is ASCII only.
  - `pr2-plan-iter17.md` has sha256 c6468a83..., which matches.
  - Gate `plan-iter19.json` records `iteration: 18` and `plan_sha256` a1adee16....
- **Iteration-17 text preserved**: `diff` against `pr2-plan-iter17.md` changes 12 hunks:
  - the header;
  - history lines 140-145 (new);
  - LD5 (line 170);
  - LD14 and LD15 (lines 216-217);
  - LD18 (line 220);
  - Affected Files rows 251 and 269;
  - docs row 292;
  - T2.21 (line 318);
  - D3 (line 331);
  - Not claimed (line 334);
  - FEATURE_INDEX descriptor (line 371).

  No requirement, refusal code, test row or owner requirement was dropped. These all still stand:
  - write authorization for every destination;
  - fail-closed verdicts;
  - `rel` never decides;
  - the restore guarantees;
  - the TOCTOU boundaries;
  - the machine-state rule;
  - N59.
- **Host**: Windows 11 (10.0.26300), Node 24.19.0, unelevated.
  - `file` and `dir` symlinks return `EPERM`.
  - Junctions, hard links and 8.3 names are available.
  - `fsutil file setCaseSensitiveInfo` succeeds on an empty directory and refuses a non-empty one (0x91).

## Prototype results (scratchpad `audit18/proto18.cjs`, `attack18.cjs`, `subst18.cjs`)

The prototype implements LD18 as written for iteration 18:
- step (1), `scope` and `rebase` (i) use the raw prefix rule;
- step (1b) is the name rule;
- steps (2)-(3);
- step (4) uses the ordinal canonical prefix and the ordinal remainder, refusing `case-mismatch` (with `onDisk`) or `redirected`;
- `rebase` (ii) uses the `.native` canonical path.

Mutant switches cover M1, M6, M7, M8, M9, M10, M11, M12 and M13.

| Vector | Spec result | Mutant |
|---|---|---|
| All iteration-17 rows ((a)-(n), the KELVIN, ANGSTROM and OHM siblings, the other Unicode look-alikes, `\\?\` and UNC roots, scope edge cases) | unchanged from audit #1090 | M1, M6, M7, M8 and M9 bite as before |
| Raw prefix: root `<t>\desk`, target `<t>\DESK-evil\...`; root `ws`, target `WSX\...` | `outside-root` (step (1) needs a separator after the prefix) | - |
| Case-sensitive parent holding `ws` (the root) and `WS` (a twin): target or receipt entry spelled through `WS` | pass, acting on `...\ws\...` (bytes read: the in-root file, never the twin) | M10: `outside-root` |
| The same, for a file that exists only in the twin | `exists: false` (S2 skip, S3/S4-post `missing-write`, `verifyEntry` entry failure); the twin is never read | - |
| Root `<t>\<U+00C5>ng\ws`, receipt spelled `<U+00E5>ng` (NTFS-equal) | pass via `rebase` (ii) | - |
| Root containing ASCII `k` or `A`-ring, receipt spelled through a KELVIN or ANGSTROM sibling | `outside-root` at `rebase` | M7: pass |
| (p1) case-variant root, (p2) junction root, (p3) 8.3 root, (p4) `subst W:` root: raw-built S1 and S5 targets | pass | **M10: still pass (all four)**; M11: (p2), (p3), (p4) `outside-root`, (p1) pass |
| (q1) receipt in an ASCII-case-variant root spelling, file present | pass (via `rebase` (i)) | **M10: still pass, via `rebase` (ii)** |
| (q1) the same, listed file absent | `exists: false` | M10: `outside-root` (the only row M10 turns red) |
| (q2) receipt spelled through a junction, `subst W:` or the 8.3 alias; the session opens the canonical spelling | pass via (ii) | M12: `outside-root` |
| (q3) the `subst`-spelled receipt after the mapping is removed | `outside-root` (fails closed) | - |
| `rebase` attacks: an outside junction to an outside directory; another volume (`D:`); the root itself; an ADS spelling; an in-root volume-GUID junction to an outside target | refused (`outside-root`, or `hardlinked` at step (3) when the outside file is hard-linked) | - |
| `rebase` (ii) through an outside junction into the host base, or a `\\?\Volume{...}` spelling of an in-root file | pass, acting on the in-root canonical path | - |
| `rebase` (ii) whose old spelling dissolves into `ws\src2` (outside the host base) | `outside-root` (scope) | - |
| `rebase` (ii) whose old spelling crosses the in-root ordinary junction `.claude\jn2` -> `.claude\other` | pass on `.claude\other\SKILL.md` (the current spelling through `jn2` refuses `link-in-chain`); N93 | - |
| (o) case-sensitive workspace, volume-GUID junction `.claude` -> `.CLAUDE`, `.failsafe` -> `.FAILSAFE`, at kinds `new-file` and `dir` | `case-mismatch` | M13: pass |
| (r) user-made `.Claude` in an ordinary workspace | `case-mismatch`, `onDisk` `.Claude\skills\x\SKILL.md` (for an absent deeper target, the nearest component `.Claude\skills`) | M13: pass |
| (s) standard layout, including a lower-case drive-letter root | pass | - |

Cleanup:
- Every probe tree, junction, hard link and case-sensitive directory was created under `scratchpad\audit18\` and removed.
- One `subst W:` was created after checking that `W` was not a volume and was absent from `subst`, `Get-PSDrive` and `net use`. It was removed in `finally` before (q3) ran.

## Ground

### V38 (coverage-gap): mutation M10 names only rows that stay green, so N90's mutation check cannot pass

T2.21 (line 318) says "(M10) iteration 18, V36: the raw prefix compared ordinally on `win32` (iteration 17's rule): the (p1) rows at S1-S6 and the (q1) rows". N90 (lines 145 and 318) says "a named row that stays green fails the mutation check".

Measured with the iteration-18 prototype and M10 applied:
- **(p1)**: every S1-S6 target is built with `path.join(root, ...)` from the case-variant root itself, so the raw prefix matches ordinally. The fake spawner's receipt carries the same spelling, because the child's base is `QORLOGIC_PROJECT_DIR = workspaceRoot`. So M10 cannot affect any (p1) row: backup, install and restore all still succeed.
- **(q1)**: when `rebase` (i) fails ordinally, `rebase` (ii) canonicalizes the existing receipt-listed file and finds it under `canonical(root)`. The row still backs up, verifies and reinstalls.
- **The only row that turns red under M10** is a case-variant receipt entry whose file is absent:
  - spec: `exists: false`, which gives S2 skip and S3/S4-post `skill-install-missing-write`;
  - M10: `outside-root`, which gives `outside-host-root` or `skill-install-redirected-write`.

  The plan names no such row.

Consequences:
- The implementer must either record a failed mutation check (D4 and the implement record cannot be completed as written) or deviate from the plan.
- It also shows that the ASCII-insensitive raw prefix is load-bearing only for absent files, because `rebase` (ii) already accepts case-variant receipts of existing files.

Required (T2.21, line 318, and history line 142 as needed). Either:
1. Re-target M10 at rows where the raw fold is the only acceptance path:
   - a (q1) variant at S2 source whose case-variant receipt lists an absent file (expect the skip, or no backup entry);
   - the same at S3/S4-post (expect `skill-install-missing-write:<rel>`, while M10 gives `skill-install-redirected-write:<rel>`).

   Remove (p1) and the file-present (q1) rows from M10's list. Or:
2. Drop the raw-prefix fold and M10. `rebase` (ii) carries the case-variant migration for existing files, and an absent file under another spelling fails closed. State the resulting codes in (q1).

## Verified (no ground)

- **V36 closed**:
  - LD5 (line 170), LD15 (line 217) and LD18 S5 (line 220) build every restore destination, the `makeDirs` base, the temporary sibling `<returned path>.failsafe-restore-*` and the rename target from `path.join(root, layout.base)`. Every site acts only on the returned path. `hostRootFor` is removed; its one remaining mention, in the iteration-15 history at line 217, is explicitly superseded in the same paragraph.
  - The insensitive raw prefix cannot be exploited:
    - it requires a separator after the prefix (`DESK-evil` and `WSX` refuse);
    - it is ordinal for every non-ASCII code unit (the KELVIN, ANGSTROM and OHM spellings refuse);
    - its only effect is to choose `rel`, and `examined` is in the root's own spelling, so a twin in a case-sensitive parent is never read or written;
    - step (4) still decides containment ordinally on canonical paths.
  - `rebase` (ii) accepts only a `.native` path under `canonical(root)`. Any failure, `ENOENT` included, is `outside-root`, mapped to the existing codes: S2 `outside-host-root`, `verifyEntry` `invalid location` (hence `install-receipt-integrity-failed`), S3/S4-post `skill-install-redirected-write`. (q3) fails closed as stated.
  - Membership is decided on `destinationKey` of the returned path.
- **V37 closed**:
  - The remainder is ordinal on every platform, and the false "strict subset" sentence is removed.
  - `cs.cjs` (row (o)) now refuses `case-mismatch` at `new-file` and `dir` kinds and for both `.CLAUDE` and `.FAILSAFE`. Under M13 it passes, so the mutation bites. (r) refuses with `onDisk`, and (s) passes.
  - The over-refusal is disclosed in `qor-logic-consumer.md` (line 292) and Not claimed (line 334), with its remedy.
  - `case-mismatch` is checked only after the canonical prefix holds, so `onDisk` is always a workspace-relative remainder and cannot leak an outside path. On `win32`, neither `rel` (step (1b)) nor an NTFS name can contain `:`, so the code splits unambiguously there (POSIX: N94). No source consumer parses these codes; `embeddedRuntimeActivation.ts` line 119 only displays them.
- **Mutations other than M10**:
  - M1: (d) and (g) turn red.
  - M2: (d), (g), (j) and (o) turn red with step (4) removed.
  - M6: (j) turns red at step (4).
  - M7: the (j) S2 source and S3/S4-post rows turn red; for the receipt-verifier row see N96.
  - M8: (k)-(m) turn red.
  - M9: (n) turns red; for the receipt-verifier row see N96.
  - M11: the S5 rows of (p2), (p3) and (p4) turn red.
  - M12: (q2) turns red.
  - M13: (o) and (r) turn red.
  - M3, M4 and M5 are unchanged from iteration 17.
- **Feasibility without admin**:
  - (o): `fsutil` works on an empty, test-created directory, and the attribute is removed with it.
  - (p1)-(p3), (q1)-(q3), (r) and (s) need no privilege.
  - (p4) and the `subst` half of (q2)/(q3) follow the free-letter rule. I measured them with `W:`, removed in `finally`.
- **Notes from #1090**:
  - N88 not adopted, with a reason (inside the declared TOCTOU limitation), which is acceptable.
  - N89 adopted: `seen` is keyed on `destinationKey`.
  - N90 adopted, apart from V38.
  - N91 adopted (line 371).
  - N92 out of scope.
- **Other checks**:
  - The Razor limits are unchanged: `containment.ts` at most 160 lines with `rebase` and `case-mismatch`, which is plausible (the prototype is about 120 dense lines); `qorHostReceiptVerify.ts` at most 140 lines.
  - D3 (line 331) binds `AUDIT-PR2-PLAN-iter18.md` and iteration 18.
  - No regression against V33-V35 or earlier acceptance criteria.
  - N59 stays owner-pending and is not blocking.

## Notes (non-blocking)

- **N93**: `rebase` (ii) canonicalizes the old spelling, so an in-root ordinary junction on that old path is dissolved, and the candidate becomes the junction's in-host-base target. The current spelling through the same junction refuses `link-in-chain`. This cannot escape, because the candidate is re-checked from the raw root under `scope`. LD18 should still say that (ii) names the canonical target and therefore does not report links crossed by the old spelling.
- **N94**: `onDisk` is the remainder of the nearest present component, so for an absent target it is shorter than `rel`. On `win32` it carries `\` separators. State that it is normalized to `/`, and that (r)'s full-path expectation assumes the target exists. On POSIX a name may contain `:`, so `<rel>:<onDisk>` is ambiguous to a parser. This is the same as the existing `enforcement:<rel>:<reason>`, and no parser exists.
- **N95**: the `win32` raw-prefix fold maps a case-sensitive-parent twin spelling onto the in-root path. This is safe (measured: the twin's bytes are never read), and it matters only for absent files (see V38).
- **N96**: the M7 and M9 receipt-verifier rows turn red only if the in-root counterpart exists with the receipt's digest. Otherwise spec and mutant both end in `install-receipt-integrity-failed`. Have the fixtures state this.

## Checks

- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `cycle_count_escalator.check` and `check_session_total` both returned `None`. Escalation did not fire, so override e0024901 is not needed, and no new override was recorded.
- **Plan lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the same 8 known false-positive WARNs. No new WARN.
  - `plan_continuity_lint --artifact plan-iter19.json`: SKIP (no `execution_continuity` declaration).
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`**: post-anchor clean.
- **`npm run governance:ledger-fork`**: inspected 1108 entries, no fork reported.

## Required Actions

Amend T2.21's M10 as iteration 19, using either V38 option 1 (re-target the named rows) or option 2 (drop the raw fold and M10, and state the (q1) codes). Then re-run /qor-audit. Notes N93-N96 are optional.

## Machine state

- **Before**: volumes C:, D:; `subst` showed only `Q:\: => ...\scratchpad\vmstage`; `Get-PSDrive` showed C, D, Q; `net use` had no entries.
- **During**: one `subst W:` (verified free), removed in `finally`. Per-directory case sensitivity was set only on empty directories created under `scratchpad\audit18\`, and those directories were deleted.
- **After**: identical to before. No environment, registry, 8.3 or system setting was changed.
