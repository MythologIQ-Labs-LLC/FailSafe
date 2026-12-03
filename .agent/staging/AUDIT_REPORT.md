# AUDIT REPORT

**Date**: 2026-12-03T17:00:25Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 21, sha256 0bb041d1b7013d926e80b21c60a8ab5d230a1471780c88a0bddefddb8f939849)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD 80dfa1d7 (local; the pushed PR head is 58a11e2d). The iteration-21 commit touches only the plan, `pr2-plan-iter20.md` and the plan gate files. No file under `FailSafe/` changed.
**Prior**: iteration 20 (c9d6551c..., preserved at `pr2-plan-iter20.md`, which matches), audit VETO #1093 (`AUDIT-PR2-PLAN-iter20.md`, Shadow Genome #406); remediation #1094 (`REMEDIATE-463-PR2.md`, RCR-1..RCR-8 and RCR-A1..RCR-A4)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B, satisfying `audit_risk_score` `option_b_required: true`, flag `high-citation-surface`, and the remediation's advisory RCR-A4). I did not write the plan, the remediation, any implementation or any seal, and I did not audit iterations 1-20. No Codex plugin and no external reviewer is configured, so a `capability_shortfall` (codex-plugin) was emitted.

## Verdict: VETO

One ground (V41, coverage-gap). It was found by the whole-table reachability pass that RCR-A1 requires. It is not in the iteration-21 delta.

- **V41**: the RC26 / T2.16 (f) mutation "removing the pre-read re-check" cannot turn its row red. The fake gate makes its change during step I4. Step I6 then re-checks the source twice before it reads it: once in the pre-pass and once in the N70 planned-identity comparison. Each of those still refuses with `skill-backup-refused:source-changed:<rel>`, which is RC26 itself. The mutation entry therefore fails RCR-5. Under RCR-A2 that is a coverage-gap VETO ground by itself.
- The same pass found two more Mutations-column outcomes that were never walked. Each mutation still differs from its expected code, so they are corrections required under RCR-2, not separate grounds:
  - **RC41 under M4**: the planted hard link turns an absent destination into a present one, so the N86 comparison at I6a refuses with RC43, `destination-set-changed`. The plan says "the host succeeds", in three places.
  - **RC24 under "skipping the backup `authorizeWrites`"**: with no authorized set, `writePlannedBackup` refuses with RC25 before the spawn. The plan says "the host spawns".

V40 is closed. N100-N103 and both latent fixes are closed. The RC table covers every LD14 code. Every T2.15-T2.21 row and every cell that expects a refusal cites an RC line. The reachability delta (RCR-6) is present.

**Reachability pass: 94 active RC lines (99 ids, 5 retired) and 37 mutation entries walked over the whole flow (I1-I8e, R1-R5, C1, L1); 3 pre-emptions found.** Of the 37 entries, 14 are T2.21 M1-M14 and 23 are the T2.15-T2.20 lists. The 3 pre-emptions:
- RC26 pre-read mutation: pre-empted by the I6 pre-pass and the N70 identity comparison. This is the ground.
- RC41 M4 outcome: pre-empted by the N86 comparison at I6a.
- RC24 skip-mutation outcome: pre-empted by the RC25 set check at I6.

No RC line's own fixture is refused by an earlier call (RCR-4 holds for all 94).

**Step 0.5 escalation (state recorded, no action taken)**:
- `check`: `None`.
- `check_session_total`: `EscalationRecommendation(suggested_skill='/qor-remediate', escalation_reason='session-total', signature='3de72aeb48f32473', cycle_count=3)`. It fired as expected.
- No owner override is recorded for that signature. `/qor-remediate` ran as the response (#1094).
- I recorded no override and no decline, and proceeded with the binding audit as instructed.
- This VETO is categorized `coverage-gap` alone. As the remediation warned, that category set has its own signature, which this audit adds to.

## Preflight

- **Plan hash and gate**:
  - The committed plan's sha256 is 0bb041d1..., computed both raw and with CR stripped. It matches.
  - The plan is LF, ASCII only, 514 lines.
  - `pr2-plan-iter20.md` has sha256 c9d6551c..., which matches.
  - `plan-iter22.json` records `iteration: 21`.
  - `check_prior_artifact`: found and valid.
  - Step 0.4: `should_skip=False`, plan content hash 0bb041d1....
- **Iteration-20 text preserved**: a word-level diff of `pr2-plan-iter20.md` against the plan shows only additions and restatements:
  - header;
  - history lines 156-161;
  - LD14 code list (N101);
  - LD15 steps (2) and (8c);
  - LD18 S2-receipt, step-(6) `source-changed` and `lstatOrAbsent`;
  - the new RC section;
  - RC citations appended to T2.15-T2.21;
  - T2.18 (c) wording;
  - the M1-M14 lists with RC ids;
  - D3.

  One sentence was replaced rather than extended: "the implement record lists rows observed red for each". See N104.
- **`plan_iteration_status_lint`**: rc 0, so the plan is not a draft.
- **Prompt-injection canaries**: rc 0. There are five WARN-level `<script` code-span hits: four in `META_LEDGER.md` and one in the plan's T2.12 XSS test description. None is a canary hit.
- **Host**: Windows 11 (10.0.26300), Node 24.19.0, unelevated.

## Reachability model (scratchpad `audit21/`: `prim21.cjs`, `flow21.cjs`, `run21.cjs`, `run21b.cjs`, `run21c.cjs`)

I wrote my own model from the plan text and did not read or reuse `flow20.cjs` or `proto20.cjs` logic. It has two parts:
- **`prim21.cjs`**: LD18 `checkContained`, steps (1)-(5) with `scope`, (1b), the raw/canonical prefix and remainder rules, plus `rebase` (i)/(ii) with the N93/N97/N99 ancestor walk. Each mutation is a switch: M1-M10, M12-M14.
- **`flow21.cjs`**: the closed step list.
  - I1: gate.
  - I2: I2a `lstatOrAbsent`, I2b S2-receipt, I2c `loadReceipt` and count, I2d sources then the receipt last, I2e S1 and S2 backup files.
  - I3: S3/S4 in manifest order, receipt last.
  - I4, I5: `authorizeWrites`, with a fake gate whose `onEval` hook mutates the tree.
  - I6: set check, pre-pass source re-check, per-level `onLevel`, pre-read re-check and planned-identity `fstat`, writes.
  - I6a: re-plan plus set and `exists` comparison (N86).
  - I7: fake run.
  - I8b: S4-post plus malformed load.
  - I8c: containment over every entry, then membership over every entry.
  - I8d: verifier through `rebase` and the primitive, digests, duplicates.
  - I8e: count.

  Restore (R1-R5) and the scanner (C1) were walked by hand from LD5, LD17 and LD18.

Fixtures were built under the scratchpad from real junctions, volume-GUID junctions (`\\?\Volume{...}` of C:, read with `mountvol C:\ /L`), hard links, directories, dangling junctions, case-variant and junction root spellings, and `fsutil file setCaseSensitiveInfo` on a directory the model created. No `subst` and no symlink privilege was used.

| RC line / row (fixture) | Spec outcome | Mutant outcome |
|---|---|---|
| RC1 T2.16 (c) | RC1 | - |
| RC2 T2.17 (u) planning, non-JSON receipt | RC2, 0 evals | - |
| RC3 T2.17 (i2), receipt hard-linked to outside non-JSON bytes | RC3, 0 evals, 0 spawns | M4: RC2 (differs) |
| RC4 T2.17 (i2), directory at receipt | RC4 | - |
| RC5 S4 (c), `.claude` junction to outside copy | RC5 | M3: RC6 |
| RC6 S4 (d), `.claude` volume-GUID junction | RC6 | M1, M2: planning passes, host succeeds |
| RC7 S4 (o) case-sensitive twin `.CLAUDE`; (r) user `.Claude` | S2-receipt `case-mismatch` at I2b | M13: host succeeds |
| RC10 S2 source (c), (e)-junction at `.claude/skills` | RC10 | M3: RC12, RC17 |
| RC11 / RC12 (d), (n) / RC13 / RC14 (k) / RC15 (o) | each as stated, 0 evals | M1/M2/M9/M4/M8/M13 as stated |
| RC19 S1 (c), (e)-junction; I6 `onAfterMkdir` | RC19 | M3: RC20, RC17; M5: host succeeds |
| RC20 S1 (d) | RC20 | M1: host succeeds (backup written outside) |
| RC24 T2.16 (a) | RC24 | skip backup `authorizeWrites`: **RC25** (stated "the host spawns") |
| **RC26 T2.16 (f), hard-link / junction-parent / size swap during I4** | **RC26** | **pre-read re-check removed: RC26 (row stays green)**; pre-pass also removed: RC26 (identity); identity also removed (hard-link run): RC41-class `destination-hardlinked` at I6a |
| RC29 S3 (c), (e)-junction; S4 (e)-junction (dangling `.claude`) | RC29 `<d1>` | M3: RC32, RC34 |
| RC30, RC31 (i1), RC33 (r) with full `onDisk`, RC37 (a) | as stated | M4 (i1): host succeeds |
| RC38 T2.17 (h) | RC38 | (6a) removed: RC48; M3: RC40 |
| RC39 S4 (6a) directory at receipt | RC39 `<receipt>` | - |
| **RC41 T2.17 (i3), destination and receipt runs** | **RC41** | **M4: RC43 `destination-set-changed`** (stated "the host succeeds") |
| RC43 N86, RC45 (u) post | as stated | - |
| RC48 (c) post; RC49 (j-A), (j-B); RC50 | as stated | M3: RC51; M4: host succeeds / RC46 / host succeeds |
| RC53 (q1b); RC12 (q1a) | RC53; entry skipped | M10: RC51; RC12 |
| (t), (t2), (t3) at S2 source and post (junction-root old spelling) | RC10/RC48, RC12/RC51, RC15/RC54 | M14: host succeeds (see N106) |
| (q2) positive at S2 source and post | success | M12: RC12 / RC51 |
| RC57 T2.17 (c), (v) | RC57, (v) names both extras in receipt order | `unauthorizedWrite` removed: host succeeds |
| FX-R reinstall, FX-0 first install | success | - |

Two artifacts of my model are not plan defects:
- The model's S2-receipt map lacked the `case-mismatch` entry, so the RC7 rows printed the generic S2 form. The reaching step, I2b with reason `case-mismatch`, is the plan's.
- The model printed the S3/S4-post prefix as `skill-install:` in place of `skill-install-`. The reason and the step are the plan's.

## Ground

### V41 (coverage-gap): the RC26 mutation "removing the pre-read re-check" leaves T2.16 (f) green (RCR-5)

**Where the plan says it:**
- RC26 Mutations column (line 276): "T2.16 'removing the pre-read re-check': the changed bytes are copied and the host proceeds".
- T2.16 (line 443): "mutation, recorded failing: removing the pre-read re-check", and in its walked list "removing the pre-read re-check -> (f) the changed bytes are copied and the host proceeds".

**What the flow does.** The T2.16 (f) fixture makes its change "during a backup evaluation", which is step I4, before I6 starts. It replaces a source with a hard link to an outside file, swaps its parent for a junction, or changes its size. LD16 (line 235) and LD18 S2 (line 237) then check the source at I6 three times before any byte is read:
1. **The pre-pass re-check** "before its first `mkdir`". It refuses `hardlinked`, `link-in-chain` or a size difference, and each of those maps to `source-changed:<rel>` (LD18, iteration 21).
2. **The pre-read re-check** "immediately before reading". This is the check the mutation removes.
3. **The N70 planned-identity comparison** of the read-time `fstat` (`dev`, `ino`, `size`) with the identity stored at planning. "Any difference refuses `skill-backup-refused:source-changed:<rel>`".

Removing only the second check leaves the first. The first refuses all three runs with RC26. That is the row's expected code, so the row stays green.

Measured in `flow21` for all three runs: with the pre-read re-check removed, the result is `skill-backup-refused:source-changed:skills/qor-plan/SKILL.md`. With the pre-pass also removed, the result is the same, because the identity comparison refuses. With the identity comparison also removed, the hard-link run still does not copy and proceed: the I6a re-plan refuses `skill-install-refused:destination-hardlinked`, because on FX-R a receipt-listed source is also a predicted install destination.

The plan's stated outcome, "the changed bytes are copied and the host proceeds", is therefore not what the ordered flow produces for any reading of the mutation. RCR-5 makes such an entry invalid ("valid only if its outcome, derived by walking the same ordered flow, differs from the row's expected code"), and RCR-A2 makes an invalid RC line a coverage-gap VETO ground. The entry dates from iteration 14 (N64). A diff-scoped audit could not see it. The RC table, as RCR-1/RCR-2 intended, now states it in one place where the walk can test it.

**Required**: make the RC26 mutation entry valid, and state its walked outcome in RC26, T2.16 and anywhere else it is repeated. Either:
1. **Keep the mutation and change the timing.** Make the change after the pre-pass and before the read, so that only the pre-read re-check and the identity comparison stand between it and the copy. For example, use a seam in the write loop (like `onAfterMkdir`) that swaps the second source after the first is written. Then name the mutation that actually exposes it: the pre-read re-check and the identity comparison removed together, or one of them per run with its own fixture. Give each one's walked outcome.
2. **Or target the check that bites on today's fixture.** Re-target the mutation at the pre-pass re-check together with the identity comparison, and state the walked outcome for each of the three runs. Note that the hard-link run then ends at I6a with `destination-hardlinked`, not with a copy.

**Also correct, in the same pass (RCR-2: the Mutations column must carry the walked outcome, and the plan declares it authoritative):**
- **RC41 under M4** (RC41 line 291; T2.17 walked list "(i3) the host succeeds"; T2.21 M4 "RC41: the host succeeds"): the walked outcome is RC43 `skill-install-refused:destination-set-changed`.
  - The fixture's destination (or receipt) is absent at I3 and present (hard-linked) at I6a. Under M4 the re-plan's containment passes, and N86's `exists` comparison then refuses.
  - Measured for both the destination run and the receipt run.
  - It still differs from RC41, so the mutation bites. Only the stated outcome is wrong.
- **RC24 under "skipping the backup `authorizeWrites`"** (RC24 line 274; T2.16 walked list "(a) the host spawns"):
  - With the call skipped, no authorized set exists, and `writePlannedBackup`'s first statement refuses `skill-backup-refused:unauthorized-destination` (RC25) before the spawn. Measured, with zero spawns.
  - Either define the mutant precisely (for example, "skip the call and pass the plan's own destination set") so that "the host spawns" is the walked outcome, or state RC25.

## Verified (no ground)

- **RCR-1/RCR-2/RCR-3 structure**:
  - The section follows LD18 and has the eight required columns.
  - 99 stable ids, with retired ids kept: RC88, RC89, RC90, RC91, RC93.
  - Eleven module-only lines are marked V (RCR-8): RC25, RC36, RC47, RC61, RC83-RC86, RC94-RC96. Each names its module-level test or "none".
  - Every LD14 code in the per-operation lists has a line (cross-checked against LD14 line 233 and LD18's reason-to-code table).
  - Every T2.15-T2.21 refusal expectation and every cell in the T2.21 "Cells" list cites an RC id.
  - The catch-all paragraph states what each catch-all absorbs (RCR-5).
- **RCR-4, all 94 active lines**: no "earlier calls" entry names a call that refuses the line's own fixture. In particular:
  - S2-receipt (I2b) examines only `.claude` and the receipt, so S2 source vectors sit at `.claude/skills` or below.
  - I2a follows an intermediate junction (RC5, RC6) and returns `ENOENT` through a dangling `.claude`. Measured: `lstat` of a child of a dangling junction gives `ENOENT`, so the S4 (e)-junction cell reaches RC29 `<d1>` at I3.
  - S3 planning on FX-0 (N102) is reached because I2a finds no receipt.
  - S1 is disjoint from I2a-I2d.
  - S6 precedes S5 per file in R3 (RC66 S5 cells coincide with S6, as the line states).
  - I8b precedes I8c.
  - L1 and C1 are first in their flows.
- **RCR-6**: the reachability delta is present (history line 161). It lists the changed lines (T2.17 (i), the S4 planning cells, FX-0 moves, (o) twin placement, RC26, RC98, RC57, retirements, module-only marks).
- **RCR-7**: every never-skip row is reachable unelevated on this host. Measured: junctions, volume-GUID junctions, hard links, `fsutil` case sensitivity on a self-created directory, and an 8.3 or `subst` row by the plan's free-letter rule (not exercised here). Symlink cells skip on `EPERM`.
- **V40 closed**:
  - S2-receipt sits in `planBackup` after the presence check and before `loadReceipt` (LD15 (2) line 234; LD18 call sites and table line 237).
  - The `receipt-*` codes are in LD14.
  - T2.17 (i1) RC31, (i2) RC3/RC4, (i3) RC41 are each reached with zero evaluations (planning) as stated.
  - M4 turns (i2) from RC3 to RC2 on non-JSON outside bytes. Measured.
  - `destination-*:<receipt>` is expected only at I6a (RC39, RC41), and RC39 was measured.
- **N100**: (j-A) under M4 gives host succeeds; (j-B) under M4 gives RC46. Measured.
- **N101**: I8c runs containment over every entry, then membership over every entry. RC57 names every unauthorized entry in receipt order, and T2.17 (v) names both, one first and one last. Measured.
- **N102**: every S3 planning row is on FX-0.
- **N103**: `<rel>` for a `rebase`-refused entry is the listed path with `/`, measured in (t), (t2), (t3), (q1b) under M10, and (j spelled).
- **Latent fixes**:
  - Step (6) source re-check refusals map to `source-changed:<rel>` (LD18 table).
  - T2.18 (c) now expects `secret-scan-refused:temp-canonicalization-failed` (RC98).
- **Razor bounds**: `containment.ts` at most 170 and `skillBackupPlan.ts` at most 150 (LD18 line 237; the S2-receipt mapping lives in `skillBackupPlan.ts`). The LD12 figure of 120 for `skillBackupPlan.ts` is the iteration-12 bound, which N76 raised. It is disclosed and governed by LD18.
- **D3**: binds `AUDIT-PR2-PLAN-iter21.md` and iteration 21, and lists VETO #1085-#1093.
- **No regression against V33-V40**:
  - The prefix, remainder and `rebase` rules are unchanged.
  - The (q1a)/(q1b) M10, (t)/(t2)/(t3) M14 and (q2) M12 walks hold.
  - (p1) stays green under M11, which correctly names only (p2)-(p4).
  - No earlier criterion was dropped (N104 aside).
- **Security, OWASP, Ghost UI, Razor, Dependency, Macro-architecture, Orphan, Infrastructure, Filter-stage**: unchanged from iteration 20. The design remains fail-closed at every site:
  - No new dependency.
  - No new UI.
  - S2-receipt adds a refusal and never adds an acceptance.
  - No `subst`, `net use` or pre-existing mapping is touched by any test.

## Notes (non-blocking)

- **N104**: the T2.21 mutation preamble replaced "the implement record lists rows observed red for each" with "the RC table's Mutations column is authoritative". The implement record should still list the rows observed red per mutation, since the column states predictions and the record is the evidence. Restore the sentence.
- **N105**: RC2's Check column lists "no `files` array" as a cause of `receipt-unreadable` at I2c. `loadReceipt` returns `ok` with `record: null` for JSON without `files`, and `planBackup` then plans no backup. This matches today's `skillBackups.ts` line 58 and was measured: the host proceeds with no backup. Either drop the clause from RC2, or make `planBackup` refuse such a receipt. The latter is fail-closed and would need its own row. The catch-all paragraph is accurate as written.
- **N106**: the M7 (j spelled), M12 (q2) and M14 (t) S3/S4-post outcomes ("the host succeeds", "RC51") assume the fake spawner writes the old-spelling receipt in a separate post-install cell and does not also list the in-root counterpart directly.
  - If it also lists the counterpart, the mutant's `rebase` yields a duplicate and I8d gives `install-receipt-integrity-failed`. That is still red.
  - In a whole-operation (q2) run under M12, I2d refuses with RC12 before any spawn.
  - State the post-install fixture for these cells.
- **N107**: RC68's I6/R5 `onAfterMkdir` row needs a destination whose parent is absent at restore, so that a level is "just created". RC19's I6 row needs at least one receipt-listed source, so that a backup plan exists. State both in the fixtures.
- **N59**: owner confirmation pending, not blocking.

## Checks

- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `check` `None`; `check_session_total` fired (above). No override or decline was recorded.
- **Step 1.a**: `should_run_adversarial_mode()` False. `emit_capability_shortfall('codex-plugin')` was emitted. Independence comes from Option B (a fresh-context subagent).
- **Plan lints**:
  - `plan_iteration_status_lint`, `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` and `gate_schema_freeze_lint`: rc 0.
  - `plan_grep_lint`: rc 0, with the 8 known false-positive WARNs.
  - WARN-only, unchanged repository-wide signals: `ci_coverage_lint` (semgrep pin), `workspace_fragility_check`, `plan_live_progress_lint` (65 repository-wide), `publication_boundary_lint`, and `runtime_contract_walk` (bundled `qor.scripts` modules not in this tree).
  - `sg_closure_lint`: SKIP, because `qor/references/` is absent in this consumer repository.
  - `audit_risk_score`: `option_b_required: true`, satisfied.
  - Version-applicability pass: SKIP, prerequisite absent. `version_applicability.validate` requires `pyproject.toml`, which this repository does not have. `change_class: feature` and no release.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`** and **`npm run governance:ledger-fork`**: run after Entry #1095 was appended. The results are in the coordinator report and the commit.
- **Process shadow event 4012c073** stays `addressed_pending`. The verdict is VETO, so no `reviews-remediate` flip was attempted.

## Required Actions

1. **Fix V41 in iteration 22.** Make the RC26 / T2.16 (f) mutation entry valid by changing the timing or re-targeting the mutation, and state its walked outcome. Also correct the RC41 M4 outcome (RC43) and the RC24 skip-mutation outcome (RC25, or define the mutant). Re-derive the RC26, RC24 and RC41 lines and record a reachability delta (RCR-6).
2. Then re-run /qor-audit with a whole-table pass. The Step 0.5 session-total escalation (signature `3de72aeb48f32473`) remains for the owner to resolve.

Notes N104-N107 are optional.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

`veto_pattern.check` returned `PatternResult(detected=False, recent_phases=[], max_pass_count=0)`. The plan-loop recurrence is tracked by the session-total escalator and process shadow event 4012c073 instead.

## Machine state

- **Before**: volumes C:, D:; `subst` showed only `Q:\: => ...\scratchpad\vmstage`; `net use` had no entries.
- **During**: no `subst`, no `net use` and no drive mapping was created. Junctions, hard links, volume-GUID junctions and one case-sensitive directory were created only under `scratchpad\audit21\` (`probe`, `w`, `w2`, `w3`).
- **After**: `subst` and `net use` are unchanged. The owner's `Q:` mapping was untouched. No environment, registry, 8.3 or system setting was changed.
