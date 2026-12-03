# AUDIT REPORT

**Date**: 2026-12-02T23:58:59Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 20, sha256 c9d6551c852bebb6d25f46b5eaf986a2dc5e5b383dccec782cc8df195d95dc77)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD 664aa90a. The iteration-20 commit touches only the plan, `pr2-plan-iter19.md` and the plan gate files. No file under `FailSafe/` changed.
**Prior**: iteration 19 (511031f0..., preserved at `pr2-plan-iter19.md`, which matches), audit VETO #1092 (`AUDIT-PR2-PLAN-iter19.md`, Shadow Genome #405)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, independent Judge. I did not write the plan or any implementation or seal. I audited iterations 17-19 (#1090-#1092).

## Verdict: VETO

One ground (V40, coverage-gap).

V39 is closed. I modelled the full post-install order (8a)-(8e) on top of the iteration-20 primitive, and every `skill-install-*-write` row comes out with its stated code:
- T2.17 (j);
- the (c), (j), (t), (t2) and (t3) rows;
- (q1b).

Each named mutation turns its row red. The (8d) re-check catches a swap between (8c) and (8d). N97 and N99 behave as written.

The ground comes from a reachability pass over every LD14 code, which the coordinator asked for after V39. One more planning-time code is pre-empted in the same way V39 was:
- T2.17 (i)'s receipt-path run, and the T2.21 S4 target-vector cells at planning, expect `skill-install-refused:destination-hardlinked` (or `destination-not-a-file`) for `.claude/.qorlogic-installed.json`.
- Step (2), `planBackup`, runs before step (3) and loads that same receipt through `loadReceipt`. Since iteration 17, `loadReceipt` calls the primitive on it.
- So the host always fails with `skill-backup-refused:receipt-unreadable` first. M4 also leaves that row green unless the outside file happens to be a valid receipt.

**Step 0.5 escalation fired** (details under Checks):
- `check_session_total` returned session-total, signature `3de72aeb48f32473`, count 3 (22:35:39Z, 22:49:08Z, 23:48:56Z).
- Override e0024901 does not cover it. That override names signature `31501b86b1c1c0a3`, and its suppression timestamp (15:45:22Z) is earlier than this signature's anchor.
- No new override was recorded. The owner must decide between /qor-remediate and a decline.

## Preflight

- **Plan hash and gate**:
  - The committed plan has sha256 c9d6551c..., which matches. It has LF line endings and is ASCII only.
  - `pr2-plan-iter19.md` has sha256 511031f0..., which matches.
  - Gate `plan-iter21.json` records `iteration: 20` and `plan_sha256` c9d6551c....
- **Iteration-19 text preserved**: `diff` changes only:
  - the header;
  - the boundaries clause (line 19);
  - history lines 151-155 (new);
  - LD15 step (8) (line 227);
  - LD18 (line 230);
  - T2.17 (j) (line 325);
  - T2.21 (line 328: (t2), (t3), preconditions, M10/M14 lists, the mutation walk);
  - D3 (line 341).

  No requirement, code, row or owner requirement was dropped.
- **Host**: Windows 11 (10.0.26300), Node 24.19.0, unelevated.

## Prototype results (scratchpad `audit20/proto20.cjs`, `flow20.cjs`, `run20.cjs`, `attack20.cjs`, `attack18on20.cjs`)

`proto20` adds the iteration-20 `rebase` (ii) rules to `proto19`:
- no root-equal ancestor refuses `outside-root`;
- an ancestor whose canonicalization throws is passed over;
- a case-only old remainder refuses `case-mismatch`.

It also adds M3 and M4 switches. `flow20` models:
- **planning**: step (2), `planBackup`'s receipt-presence check, `loadReceipt` through the primitive and the S2 sources; then step (3), S3 and S4;
- **post-install**: (8b) S4-post and a bounded load with the malformed definition; (8c) S3-post through `rebase` and the primitive, then membership by `destinationKey`, first failure wins; (8d) `verifyHostInstallReceipt` with the LD18 receipt verifier, digests and duplicates; (8e) the count check.

| Row (flow) | Spec | Mutant |
|---|---|---|
| T2.17 (j): an outside name hard-linked to a written destination | `skill-install-hardlinked-write` | M4: host succeeds |
| T2.17 (j): the destination replaced by a link to an outside file | `skill-install-hardlinked-write` | M4: `install-receipt-integrity-failed` (digest), still red; see N100 |
| (c) junction planted at a listed file's parent after writing | `skill-install-linked-write` | M3: `skill-install-redirected-write` |
| (q1b) case-variant receipt with an absent entry | `skill-install-missing-write` | M10: `skill-install-redirected-write` |
| (t) junction-root and `subst` spellings through in-root `jn` | `skill-install-linked-write` | M14: host succeeds (precondition: `other/SKILL.md` predicted with its digest) |
| (t2) outside `K` -> in-root `jn` (no root-equal ancestor) | `skill-install-redirected-write` | M14: host succeeds |
| (t3) old spelling `.CLAUDE` where disk has `.claude` | `skill-install-case-mismatch-write` | M14: host succeeds; with the N99 rule off: `linked-write` |
| 8.3 old spelling below the root | `skill-install-linked-write` | - |
| (j) KELVIN sibling entry (N96 precondition) | `skill-install-redirected-write` | M7: host succeeds |
| Absent entry listed before an unauthorized entry | `skill-install-missing-write` (the host fails; the unauthorized write is not named; N101) | - |
| Junction swapped in between (8c) and (8d) | `install-receipt-integrity-failed` at (8d) | - |
| Malformed receipt (relative entry path); absent receipt | `install-receipt-integrity-failed`; `install-receipt-missing` | - |
| **T2.17 (i) receipt run at planning: outside file hard-linked to the receipt path, non-JSON bytes** | **`skill-backup-refused:receipt-unreadable`** (expected `skill-install-refused:destination-hardlinked:<receipt rel>`) | **M4: `receipt-unreadable` (stays green)** |
| The same with outside bytes that are a valid empty receipt | **`receipt-unreadable`** | M4: planning ok (red) |
| T2.17 (i) destination run, no receipt | `skill-install-refused:destination-hardlinked` | - |
| The same destination also listed in a receipt | `skill-backup-refused:source-hardlinked` (S2 first; N102) | - |

`attack20.cjs` re-runs the iteration-19 `rebase` suite on `proto20`, and `attack18on20.cjs` re-runs the iteration-18 suite. They are unchanged except for the intended N97/N99 changes:
- no root-equal ancestor now gives `outside-root`;
- an old `.CLAUDE` spelling now gives `case-mismatch`.

All earlier V33-V38 rows hold. Probe trees and junctions were created under `scratchpad\audit20\` and removed. `subst W:` was used by `attack20.cjs` after the free-letter checks and removed in `finally`.

## Ground

### V40 (coverage-gap): the receipt-path cells at planning are pre-empted by `planBackup`'s receipt load

**Expectations in the plan:**
- **T2.17 (i)** (line 325): "`fs.linkSync` from a file outside the workspace ... in a separate run to the receipt path `.claude/.qorlogic-installed.json` -> `skill-install-refused:destination-hardlinked:<rel>`, zero evaluations, zero spawns".
- **T2.21** (line 328) maps T2.17 (i) to "(f) at S3 and S4, at planning and at (6a)". It also declares (a) and (e), a file symlink and a dangling symlink at the target, applicable at S4, expecting `destination-not-a-file:<rel>`. On POSIX they do not skip.

**What the ordering does.** LD15's order (line 227) runs (2) `planBackup` before (3) `planInstallDestinations`:
1. In each of these fixtures the receipt path is present to `lstat`: a hard link, a symlink or a dangling symlink. So `planBackup`'s receipt-presence check (N66, `lstatOrAbsent`) proceeds to `loadReceipt`.
2. Since iteration 17, `loadReceipt` is `checkContained(workspaceRoot, recordPath, 'file', <host base>)` (LD18, line 230). It refuses `hardlinked` or `not-a-file`, and "a refusal keeps today's outcomes (`install-receipt-integrity-failed` from `loadReceipt`)".
3. `planBackup` keeps "the same receipt loading" (LD16, line 228), and today maps that error to `skill-backup-refused:receipt-unreadable` (`skillBackups.ts` line 57).
4. The host fails with that code before step (3) can produce the S4 code.

Measured in `flow20`, the hard-linked receipt gives `skill-backup-refused:receipt-unreadable` whether its bytes are JSON or not. Under M4 (the `nlink` check removed) with non-JSON outside bytes, which is the natural fixture, the result is the same, so the row also stays green under its mutation.

The pre-emption predates iteration 20. Since iteration 14, `checkSource` refused the receipt as a hard-linked source, and since iteration 17 `loadReceipt` refuses it directly. My audits #1090-#1092 checked that these codes were mapped, not that they were reached. The (6a) variants (planted by the fake gate after step (2)) are reachable, as is the destination run on a receipt-less fixture.

Required. Either:
1. **Restate the expectations** (T2.17 (i) line 325, T2.21 line 328):
   - When the receipt itself is the target at planning ((a), (e), (f) at S4), the host fails at step (2) with `skill-backup-refused:receipt-unreadable`, or with a new specific code if LD16 maps `loadReceipt`'s refusal reason (for example `skill-backup-refused:receipt-hardlinked`), added to LD14. Zero evaluations and zero spawns as before.
   - `destination-hardlinked:<receipt rel>` is expected only at (6a).
   - Name the M4 row so that it turns red: an outside file whose bytes are a valid receipt, or the (6a) variant.
2. **Or move step (3) before step (2).** Both are read-only. State that S2 rows then use sources that are not predicted install destinations, otherwise S3 pre-empts them in turn.

In either case, state that the S3 target-vector rows at planning use a receipt-less fixture (N102).

## Verified (no ground)

- **V39 closed**:
  - The step-(8) order (8a)-(8e) is identical in `installHost` and `runHosts` (LD15 line 227, LD18 line 230).
  - Every `skill-install-*-write` row is reachable with its stated code (table above).
  - The plan's mutation walk is correct: M1, M2, M5, M6, M11 and M13 are untouched by the post-install order; M3, M7, M10 and M14 turn red as measured. M4 turns red in both hard-link directions, but "the host succeeds" holds only for the outside-name direction (N100).
  - The malformed-receipt definition fails closed before any per-file check. An absent receipt fails `install-receipt-missing`.
  - No path accepts a listed file unchecked: every entry passes (8c) and then (8d).
  - First-failure-wins never lets the host succeed; any failure fails the host (N101).
- **(8d)**: it repeats the (8b)-(8c) primitive on the same inputs (same kind, same scope), so it can refuse only on a change in between; measured with a junction swap. A change after (8d) falls within the declared limitation (line 19).
- **N97**: no root-equal ancestor refuses `outside-root` ((t2) is reachable unprivileged and never skips; M14 bites). A throwing ancestor is passed over, which cannot dissolve an in-root link: a later root-equal ancestor still carries the crossed link in its remainder, and only a loop to the root itself (N98, safe) can be absorbed.
- **N99**: a case-only old remainder gives `case-mismatch` with `onDisk` ((t3)). 8.3 aliases and crossed links stay `link-in-chain`.
- **Other LD14 codes walked for reachability**:
  - Restore: S6 is checked before S5 per file; the (k)-(m) codes coincide (`skill-restore-refused:unsafe-name:<rel>`).
  - Backup: S1 needs at least one receipt-listed source for a plan to exist.
  - Install: `enforcement-unavailable`, `variant-manifest-invalid`, `destination-set-changed` and N86 are reachable.
  - Scanner: S7.

  No other pre-emption found.
- **Unchanged**:
  - `containment.ts` stays at most 170 lines and is disclosed.
  - D3 (line 341) binds `AUDIT-PR2-PLAN-iter20.md` and iteration 20.
  - No regression against V33-V38.
  - N59 stays owner-pending and is not blocking.

## Notes (non-blocking)

- **N100**: T2.17 (j) "hard-links one written destination to a file outside the workspace" can be read in two directions. M4's claim "the host succeeds" holds only when an outside name is linked to the written file (digest intact). When the destination is replaced by a link to an outside file, M4 gives `install-receipt-integrity-failed`, which is still red. State the direction.
- **N101**: with first-failure-wins, an unauthorized write listed after an absent or otherwise refused entry is not named in the failure code. The host fails either way; consider running the membership check over all entries first, or logging every failing entry.
- **N102**: the S3 target-vector rows at planning reach S3 only if no receipt lists the destination; otherwise S2 refuses first (`source-hardlinked`, measured). The (6a) variant states its receipt-less fixture; the planning variant should too.
- **N103**: the `<rel>` label for an entry that `rebase` refuses (spelled outside the root) is not defined. In my model it fell back to a `..` relative or a JavaScript-folded form. Define it, for example as the receipt's own path string, or its basename under the host base.

## Checks

- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**:
  - `cycle_count_escalator.check`: `None`.
  - `check_session_total`: **fired**, `EscalationRecommendation(suggested_skill='/qor-remediate', escalation_reason='session-total', signature='3de72aeb48f32473', cycle_count=3)`, timestamps 22:35:39Z, 22:49:08Z and 23:48:56Z.
  - Override e0024901 (`docs/PROCESS_SHADOW_GENOME.md`, signature `31501b86b1c1c0a3`, suppression marker 2026-12-02T15:45:22Z) **does not cover it**: the signature is different, and the marker is earlier than this signature's K-window anchor (22:35:39Z).
  - No new override was recorded. This audit proceeded because the coordinator requested a binding audit. The owner must either run /qor-remediate or record a decline.
- **Plan lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the 8 known false-positive WARNs.
  - `plan_continuity_lint --artifact plan-iter21.json`: SKIP.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`**: post-anchor clean.
- **`npm run governance:ledger-fork`**: inspected 1110 entries, no fork reported.

## Required Actions

1. Fix V40, as iteration 21: restate the receipt-target cells at planning (and M4's named row), or reorder steps (2) and (3), and state the receipt-less fixture for the S3 target rows.
2. The owner must resolve the Step 0.5 session-total escalation (signature `3de72aeb48f32473`) before the next cycle.

Then re-run /qor-audit. Notes N100-N103 are optional.

## Machine state

- **Before**: volumes C:, D:; `subst` showed only `Q:\: => ...\scratchpad\vmstage`; `Get-PSDrive` showed C, D, Q; `net use` had no entries.
- **During**: `subst W:` (verified free) was used by `attack20.cjs`, remapped once for the nested case, and removed in `finally`. Probe trees existed only under `scratchpad\audit20\`.
- **After**: identical to before. No environment, registry, 8.3 or system setting was changed.
