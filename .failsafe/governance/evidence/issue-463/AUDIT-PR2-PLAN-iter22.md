# AUDIT REPORT

**Date**: 2026-12-03T17:28:26Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 22, sha256 6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD ce64d039 (local), on top of the iteration-21 audit commit 23b0d9ac. The iteration-22 commit touches only the plan, `pr2-plan-iter21.md` and the plan gate files. No file under `FailSafe/` changed.
**Prior**: iteration 21 (0bb041d1..., preserved at `pr2-plan-iter21.md`, which matches), audit VETO #1095 (`AUDIT-PR2-PLAN-iter21.md`, Shadow Genome #407); remediation #1094 (`REMEDIATE-463-PR2.md`)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, independent Judge (Option B: I did not write the plan, the remediation, any implementation or seal). I audited iteration 21 (#1095). I am fresh to the author's context, but not to iteration 21, which is disclosed here. No Codex plugin and no external reviewer is configured, so a `capability_shortfall` (codex-plugin) was emitted.

## Verdict: PASS

V41 is closed. Both RCR-2 corrections are closed. N104-N107 are closed. The whole-table reachability pass required by RCR-A1 found no pre-emption.

**Reachability pass: 94 active RC lines (99 ids, 5 retired, 11 module-only) and 38 mutation entries walked over the whole flow (I1-I8e, R1-R5, C1, L1, and the V module-level calls); 0 pre-emptions found.**
- The 38 entries are T2.21 M1-M14 plus the T2.15 (5), T2.16 (5), T2.17 (7), T2.18 (4) and T2.19/T2.20 (3) lists.
- T2.16 now has five entries: `sameDestinationSet`, the skipped backup `authorizeWrites`, the moved `writePlannedBackup`, the seam-run pair, and the I4-timed layered run.
- Every RC line's fixture reaches its code with no earlier refusal (RCR-4).
- Every mutation's walked outcome differs from the expected code and equals the stated outcome (RCR-5, RCR-2).

**Step 0.5 escalation (state recorded, no action taken)**:
- `check`: `None`.
- `check_session_total`: `EscalationRecommendation(suggested_skill='/qor-remediate', escalation_reason='session-total', signature='3de72aeb48f32473', cycle_count=3)`, unchanged.
- No owner override is recorded for that signature. /qor-remediate #1094 was the response.
- I recorded no override and no decline.
- Because this audit is a PASS with `reviews-remediate:.qor/gates/2026-12-02T0315-a147ec/remediate.json`, the Step 4.2 two-stage flip was invoked for process shadow event 4012c073 (closure enforcer `/qor-audit Step 3`). See Checks.

## Preflight

- **Plan hash and gate**:
  - Plan sha256 6835d5f7..., raw and with CR stripped, which matches. It is LF, ASCII only.
  - `pr2-plan-iter21.md` has sha256 0bb041d1..., which matches.
  - `plan-iter23.json` records `iteration: 22` and that `plan_sha256`.
  - `check_prior_artifact`: found and valid.
  - Step 0.4: `should_skip=False`.
- **Iteration-21 text preserved**: a word-level diff of `pr2-plan-iter21.md` against the plan shows only additions and restatements in these places:
  - the header;
  - history line 165;
  - LD16 (seam declaration);
  - RC2, RC8, RC19, RC24, RC25, RC26, RC41, RC43, RC60, RC68 and RC92;
  - T2.15, T2.16, T2.17 and T2.21 mutation outcomes;
  - the T2.21 N106 post-install fixture paragraph and the N107 preconditions;
  - D3, with N104 restored and binding `AUDIT-PR2-PLAN-iter22.md`.

  No requirement, code, row or bound was dropped.
- **Lints**: `plan_iteration_status_lint` rc 0. Prompt-injection canaries rc 0; the only hits are WARN-level `<script` code spans in `META_LEDGER.md` and in the plan's T2.12 XSS description.
- **Host**: Windows 11 (10.0.26300), Node 24.19.0, unelevated.

## Reachability model (scratchpad `audit21/`)

I extended my own iteration-21 model independently. I did not read or run the author's `m22` scripts. New and changed files:
- **`flow22a.cjs`**: my `flow21.cjs` with four changes:
  - the S2-receipt `case-mismatch` mapping;
  - the `skill-install-` prefix for post-install codes;
  - the receipt's 1 MiB upper bound;
  - the `onBeforeSourceRead(rel, index)` seam, called in the write loop after the pre-pass and before each pre-read re-check.
- **`restore22.cjs`**: new.
  - R1 `newestBackup`/`readManifest`.
  - R3 `planRestore`: S6 `dir`, then the `backup.json` checks (base, count, digest), then per file `relIsSafe`, S6 stored file, size, digest and S5 destination.
  - R4 `authorizeWrites` with the iteration-11 `evaluateDestination` semantics, including verdict object shapes, `refusalText` and the mutation switches.
  - R5 `restoreBackup`: authorized-set check, re-verification, `makeDirs` with the `onLevel` S5 re-check and an `onAfterMkdir` hook, then temporary write and rename.
  - C1 (S7) and L1.
- **Runners**: `run22.cjs`, `run22b.cjs`, `runR22.cjs`, `runj22.cjs`.

The model ran on real NTFS:
- ordinary, dangling and volume-GUID junctions;
- hard links;
- case-variant and junction root spellings;
- the KELVIN, ANGSTROM and OHM siblings (in-root names spelled with Latin `k`, U+00C5 and U+03A9);
- `fsutil` case sensitivity on a directory the model created.

No `subst` was used, and the plan's free-letter rule was not exercised. Symlink cells (priv) were walked through their junction or directory counterparts.

| Line / row | Spec outcome (measured) | Mutation outcome (measured) = stated |
|---|---|---|
| **V41 seam, hard link at the second source** | RC26 naming `skills/qor-audit/SKILL.md`; first source written, no `backup.json`, 0 spawns | pre-read re-check and identity together: outside bytes copied, then I6a RC41 at that file; either alone: RC26 (unchanged) |
| **V41 seam, junction-swapped parent** | RC26 | together: I6a RC38 (`destination-parent-linked`); either alone: RC26 |
| **V41 seam, size change** | RC26 | together: host succeeds with the changed bytes; either alone: RC26 |
| RC26 I4-timed hard link (layered) | RC26 (pre-pass first) | pre-pass, pre-read and identity removed: I6a RC41 |
| RC24 T2.16 (a) | RC24 | backup `authorizeWrites` skipped, no set: RC25 at I6, 0 spawns |
| RC41 T2.17 (i3), destination and receipt runs | RC41 | M4: RC43 `destination-set-changed` (both) |
| RC2 / N105 | RC2 for non-JSON; a JSON receipt without `files`: no backup, host succeeds | post-install, the same receipt: RC45 |
| RC60 (h), (i): missing, `''`, `'   '` | `verdict-malformed` | `refusalText` returning `text`: missing gives restore writes; `''` and `'   '` refuse with that blank text |
| RC60 (j): DENY, `allow`, no status, null | `evaluation-failed` | final return `undefined`: restores (all four) |
| RC59 | RC59 | gate check removed: RC60 `evaluation-failed` |
| RC62-RC71 (S6, S5; (c), (d), (e)-junction, (f), (l), (r), directory) | each as stated | M1, M2, M3, M4, M5, M8, M13 as stated |
| RC68 R5 `onAfterMkdir` (N107 precondition: `qor-audit` parent absent) | RC68 | M5: restore writes |
| RC61, RC94, RC95, RC96 (module-only) | as stated | check removed: writes / `ok` / duplicate authorized |
| RC97 (inside, case variant), RC98, RC99 (all six arguments) | as stated | check removed: scan runs |
| RC1-RC57 install lines from iteration 21 (re-run on `flow22a`, 93 runs) | all as stated, including RC7 `receipt-case-mismatch` and RC48-RC50 `skill-install-*-write` | as stated |
| (q1a), (q1b), (t), (t2), (t3), (q2) at S2 source and post | as stated | M10, M14, M12 as stated |
| (j spelled) post, K/A/O, FX-0, old spelling only (N106) | RC51 | M7: host succeeds (all three) |

The seven DIFF lines `run22.cjs` prints are my iteration-21 expectations for the I4-timed runs ("changed bytes copied"), kept on purpose. They reproduce V41 and are superseded by the iteration-22 text, which my model matches.

## Adjudication of the author's claims about my iteration-21 model

The author's reported totals (94/94 lines, 390 cases, 183 mutated runs, 0 mismatches) are theirs. I did not run their harness and do not adopt those numbers.

1. **S2-receipt `case-mismatch` mapping missing.** Valid. I disclosed it in `AUDIT-PR2-PLAN-iter21.md` as a model artifact. The reaching step was right; the printed code was wrong. Fixed in `flow22a.cjs`; RC7 now prints `skill-backup-refused:receipt-case-mismatch:...`.
2. **`skill-install-` prefix artifacts at RC7/RC48-RC50.** Valid for RC48-RC50 and disclosed in iteration 21. RC7 was the S2-receipt mapping in claim 1, not the prefix. Fixed.
3. **"Shared receipt size limit".** Not accurate as stated about my model. `flow21.cjs` had no receipt upper bound at all and did not read `backup.json`, so there was nothing to share. The real point is that my model omitted the 1 MiB receipt bound. That is valid, but no RC outcome I reported depended on it, because no iteration-21 fixture approached 1 MiB. Fixed. The RC8 fixture clarification (ordinary-length entries keep the receipt under 1 MiB) is a sound plan precision.
4. **Missing verdict shapes.** Valid, and it hid a plan error I should have caught in iteration 21. My gate returned strings only, and I accepted RC60's `refusalText` outcome ("(h), (i) restore and write") by hand. Measured now: only the missing-field subcases restore; `''` and `'   '` refuse with the blank text. That is a fourth mis-walked outcome my iteration-21 pass missed. It never made a mutation inert, because every subcase still differs from `verdict-malformed`. Iteration 22 corrects it at RC60 and T2.15.

## Verified (no ground)

- **V41 closed**:
  - LD16 (plan line 244) declares the seam `onBeforeSourceRead(rel, index)` as an optional `writePlannedBackup` option, like `tempSuffix` and `onAfterMkdir`, called after the pre-pass and immediately before each pre-read re-check.
  - The seam is a test-only option with no production caller. Its sibling `onAfterMkdir` is also declared only in LD16/LD18/T2.21 and not as a separate Affected Files line, so this follows established precedent.
  - The `skillBackupPlan.ts` bound (at most 150 lines), the LD12 per-function limit of 40 lines and nesting depth 3 are unchanged, and the plan restates them.
  - Every walked outcome matches the table above.
  - The named mutation removes the pre-read re-check and the identity comparison together; each alone catches all three seam runs. "Either removed alone changes no seam run" is stated, so this is not presented as a single-check mutation.
- **RCR-2 corrections**:
  - RC41 under M4 gives RC43, at RC41, RC43, T2.17 (i3) and T2.21 M4 (both S3 and S4).
  - RC24's mutation is defined as skipped with no set and gives RC25, at RC24, RC25 and T2.16.
- **N104**: D3 requires the implement record to list, for each recorded mutation, the rows observed failing.
- **N105**: RC2 no longer claims "no `files` array"; I8b's RC45 covers the post-install case.
- **N106**: the M7/M12/M14 post-install fixture is FX-0 with the old spelling only, and the whole-operation (q2) under M12 stops at RC12 at I2d.
- **N107**: the RC19/RC68/T2.21 `onAfterMkdir` preconditions are stated.
- **RC8 and RC92 fixtures** are now feasible as bounded: 2048 ordinary-length entries stay under 1 MiB; at least 16 sources each at most 8 MiB.
- **RCR-1, RCR-3, RCR-6, RCR-7, RCR-8**:
  - The table structure is unchanged.
  - Every row, cell and mutation cites RC ids.
  - The reachability delta lists RC2, RC8, RC19, RC24, RC25, RC26, RC41, RC43, RC60, RC68 and RC92, and no code is added, retired or moved.
  - Never-skip rows are reachable unelevated (measured).
  - The module-only lines are unchanged.
- **D3**: binds `AUDIT-PR2-PLAN-iter22.md` and iteration 22, listing VETO #1085-#1093 and #1095.
- **No regression against V33-V41.** The primitive and `rebase` text are unchanged, and the V33-V40 rows re-ran unchanged on `flow22a`.
- **The other Step 3 passes are unchanged from iteration 20/21**: Security/L3, OWASP (A03 list-form argv, A04 fail-closed everywhere, A05, A08), Ghost UI, Razor, Dependency (none new), Macro, Orphan, Infrastructure Alignment (8 known `plan_grep_lint` false positives), Filter-stage. The seam adds no acceptance path.

## Notes (non-blocking)

- **N108**: `writePlannedBackup` now holds the set check, pre-pass, per-level `onLevel`, mkdir, the per-file seam, pre-read re-check, `fstat` identity, read, nested `makeDirs`, the write and `backup.json`. The implementer should split it into helpers to keep the LD12 40-line function limit; the implement record measures it (D2/D3).
- **N59**: owner confirmation pending, not blocking.

## Checks

- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `check` `None`; `check_session_total` signature 3de72aeb48f32473, count 3. No override or decline was recorded.
- **Step 1.a**: `should_run_adversarial_mode()` False, and `capability_shortfall` (codex-plugin) was emitted. Option B is satisfied by an independent Judge (`audit_risk_score` `option_b_required: true`).
- **Plan lints**:
  - rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the 8 known WARNs.
  - Repository-wide WARN-only signals unchanged from #1095. `sg_closure_lint` and version applicability: SKIP (prerequisite absent, as in #1095).
- **Step 4.2**: the gate `audit-iter22.json` (PASS, `reviews_remediate_gate` `.qor/gates/2026-12-02T0315-a147ec/remediate.json`) was written first. `remediate_mark_addressed.mark_addressed(['4012c073...'], review_pass_artifact_path=audit.json, closure_enforcer='/qor-audit Step 3')` returned `MarkResult(changed=1, missing=[], skipped=[])`. The event in `docs/PROCESS_SHADOW_GENOME.md` now has `addressed: true`, `addressed_reason: remediated` and `addressed_ts` 2026-12-03T17:28:27Z.
- **`verify-ledger --post-anchor --boundary 382`** and **`governance:ledger-fork`**: run after Entry #1096; results in the coordinator report.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

PASS. Next phase is `/qor-implement` of iteration 22. Per D3, the implementer first captures the intent lock against this plan and this report.

## Machine state

- **Before and after**: `subst` showed only `Q:\: => ...\scratchpad\vmstage`; `net use` had no entries.
- **During**: no `subst`, `net use` or drive mapping was created. Probe trees (junctions, hard links, one case-sensitive directory) exist only under `scratchpad\audit21\` (`w22`, `w2b`, `wr22`, `wj22`). The owner's `Q:` was untouched.
