# /qor-remediate: #463 PR-2 plan audit loop (session 2026-12-02T0315-a147ec)

**Date**: 2026-12-03 (UTC; see the ledger entry timestamp)
**Persona**: Governor (Qor-logic 0.176.1, native `/qor-remediate`)
**Target plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 20, sha256 c9d6551c852bebb6d25f46b5eaf986a2dc5e5b383dccec782cc8df195d95dc77 (not edited by this remediation)
**Branch / HEAD at start**: `feat/463-pr2-embedded-consumption`, d0d9594b (local only)
**Risk Grade**: L3 (the plan governs filesystem write authorization and containment)

## Trigger

`cycle_count_escalator.check_session_total` fired at the iteration-20 audit (ledger #1093):
`EscalationRecommendation(suggested_skill='/qor-remediate', escalation_reason='session-total', signature='3de72aeb48f32473', cycle_count=3)`, from the VETOs at 22:35:39Z (iteration 14, #1087), 22:49:08Z (iteration 15, #1088) and 23:48:56Z (iteration 19, #1092). `check` (consecutive mode) returns `None`. Override e0024901 covers signature 31501b86b1c1c0a3 only, and its suppression marker (15:45:22Z) predates this signature's K-window anchor (22:35:39Z), so it does not apply. No override and no decline were recorded. This remediation is the response.

Session-total state at the time of writing (`stall_walk.count_session_signature_totals`): 3de72aeb48f32473 = 3, 31501b86b1c1c0a3 = 3, and 1b1b06caabd5e2b1, 5a5cd8dfb990a8cc and d3d29c40b9855932 = 2 each. Signatures are computed from the category set, so any further VETO categorized `coverage-gap` alone, `security-l3 + specification-drift`, or `security-l3 + coverage-gap + specification-drift` will fire again for a different signature.

## Step 1: context read

`remediate_read_context.load_unaddressed_groups()` for this session returned `degradation/qor-substantiate` (2), `orchestration_override/qor-implement` (1, e0024901) and `capability_shortfall/qor-audit` (10). None of these records the plan VETO loop. As in the #233 and #703 remediations, the loop lives in `audit_history.jsonl`, the ledger (#1085-#1093) and the Shadow Genome (#398-#406), not as process shadow events.

A process shadow event was therefore recorded by hand for the pattern (LOCAL, `docs/PROCESS_SHADOW_GENOME.md`):

- **4012c07321d647cead88520828b48ec8a28e9b9c1af6bce88ff4fe943bbfe26f**: `repeated_veto_pattern`, skill `qor-plan`, severity 3, signature "refusal code expected by a test or mutation row is unreachable because an earlier step in the ordered flow calls the same check on the same path and refuses first". It lists escalator signature 3de72aeb48f32473, VETO entries #1085-#1093, instances V27, V35, V38, V39 and V40, and the prior recurrence ce7c36d8 (plan-233, class `unreachable-test-state`, still `addressed_pending`).

## Step 2: pattern

- **Classifier output** (`remediate_pattern_match.classify`): `repeated-veto-pattern` for the group (`repeated_veto_pattern`, `qor-plan`, this session).
- **Pattern from the audit record**: reachability defects. A row expects a refusal code that the ordered flow cannot produce.

| Ground | Iteration (ledger) | What was unreachable | Why |
|---|---|---|---|
| V27 | 13 (#1086) | T2.17 (h) expected `destination-parent-linked` at (6a) | step (6) `writePlannedBackup` read through the swapped junction and failed first (`skill-backup-failed`), and the (6a) mutation stayed green |
| V35 | 16 (#1089) | T2.21 vector (b) declared never-skip on win32 | a directory symlink needs privilege; the row is unreachable unelevated on the development host |
| V38 | 18 (#1091) | M10 "turns red" on the (p1) and file-present (q1) rows | `rebase` (ii) accepts those rows anyway, so they stay green; only an absent-file case-variant row reacts |
| V39 | 19 (#1092) | every S3/S4-post `skill-install-*-write` code, and (q1b) under M10 | `verifyHostInstallReceipt` (`loadReceipt`, `verifyEntry`) calls the same primitive on the same paths first and maps every refusal to `install-receipt-integrity-failed` |
| V40 | 20 (#1093) | T2.17 (i) receipt run and the T2.21 S4 receipt cells (a), (e), (f) at planning | step (2) `planBackup` loads the receipt through `loadReceipt`, which calls the same primitive and maps the refusal to `skill-backup-refused:receipt-unreadable`; M4 stays green with non-JSON outside bytes |

The other grounds in iterations 12-18 were per-site containment gaps: V23 and V26 (dangling or hard-linked destinations), V29 and V31 (non-native canonicalization), V33 and V37 (case folding), V34 (call points missing from LD18's table), V36 (canonical restore destination checked against the raw root). The fixes for those gaps are what created the later reachability defects. V34's answer added the primitive to `loadReceipt` and `verifyEntry` (iteration 17). That made the same path go through the same check two or three times along one operation, and the first call wins. V39 and V40 are the direct consequences.

## Root cause

The loop has one root cause, a missing artifact, and three things that let defects through:

1. **No artifact joins an expected code to the ordered flow.** The plan states the step order in one place (LD15 prose, steps (1)-(8e)), the reason-to-code mapping in another (LD18's per-site table), and the expectations in a third (T2.17 and T2.21 rows, M1-M14). Each part is locally correct. Nothing records, for each code, the first step that can emit it, the fixture that reaches it, and the earlier calls on the same path that could refuse first. Without that join, reachability is a property nobody writes down, so neither the author nor the auditor can check it line by line.
2. **Making a check consistent has a non-local effect.** Containment fixes were applied per site, and iteration 16 moved them into one shared primitive called from every site. A shared check called at several steps on one path silently changes which code is observable at every later step. The author re-verified the site being fixed, not the codes downstream of it. Each fix for a completeness gap therefore created a reachability gap one or two iterations later (V34 -> V39 -> V40).
3. **Generic catch-all codes absorb specific refusals.** `install-receipt-integrity-failed` and `skill-backup-refused:receipt-unreadable` swallow every primitive reason. A pre-empted row and its mutant then converge on the same generic code, so the mutation check cannot tell them apart (V38, V39 (q1b), V40 M4).
4. **Audits checked mapping, and were scoped to the diff.** The iteration-19 and iteration-20 reports say this directly: audits #1090-#1092 "checked that these codes were mapped, not that they were reached". Each audit verified the prior ground's closure plus the iteration diff, and prototyped the primitive in isolation (`proto17`-`proto19`). The first whole-flow model (`flow20.cjs`) was built at iteration 20, only because the coordinator asked for a reachability pass, and it found V40 at once. A pre-emption introduced in iteration 14 or 17 survived three audits because no audit re-walked rows the diff did not touch. The same Judge audited iterations 17-20, so the blind spot carried over.

The same class (`unreachable-test-state`) was recorded for plan-233 (event ce7c36d8, Failure Entry instances V4 and B2). The #233 countermeasure covered completeness claims in general, not a structural table, and it was not carried into this plan. This is therefore a cross-plan recurrence, not a one-off.

## Step 3: proposal (proposal_kind: doctrine, plan-scoped, binding on iteration 21 and its audit)

### Countermeasure RCR: the Refusal-Code Reachability table (binding)

**For the plan author (iteration 21 of `plan-v610-463-pr2-embedded-consumption.md`, and every later iteration):**

RCR-1. The plan gains one section, `## Refusal-Code Reachability`, placed after LD18. It is the single authoritative statement of where each code is observable. No other section may state a reachability claim that contradicts it. It has one line per distinct refusal or failure code the plan defines or relies on: every LD14 code, every LD16 backup code, every LD18 S1-S7 mapped code, every `skill-install-*-write` code, `install-receipt-*`, `install-output-receipt-count-mismatch`, the restore codes, the scanner codes, and any new code iteration 21 introduces. A code that occurs at several steps gets one line per step at which a row expects it.

RCR-2. Columns, all required:
- **RC-id**: `RC1`, `RC2`, and so on, stable across iterations. Retired ids are kept and marked retired.
- **Code**: the exact string, including the `<rel>` form.
- **First emitting step**: one step from the closed ordered list. The steps are planning (1), (2), (3), (4), (5), write (6), re-plan (6a), spawn (7), post-install (8a), (8b), (8c), (8d), (8e), the restore steps in their LD5/LD15 order, the backup write-loop checks, and the scanner (LD17).
- **Check and call point**: the S1-S7 site and the primitive reason, or the non-primitive check.
- **Reaching fixture**: concrete. It names the host, whether a receipt is present, whether the target path is receipt-listed, whether it is a predicted install destination, the vector, and the platform and privilege needed.
- **Earlier calls on the same path**: every earlier step that examines the same path with the same check or any check that would refuse this fixture, each with the reason it does not refuse here. "None" is allowed only with a one-line reason.
- **Rows**: the T2.x row and cell letters that expect this code.
- **Mutations**: each mutation that names one of those rows, with the code or outcome the walked flow produces under that mutation.

RCR-3. Every T2.17 row, every T2.21 cell with a refusal or failure expectation, and every mutation row (M1-M14 and any new one) cites the RC-id of each code it expects. A row or mutation that expects a code without citing an RC line is incomplete.

RCR-4. An RC line is invalid if its "earlier calls" column names an earlier call that refuses the stated fixture. The author resolves it in one of three ways: change the fixture (for example a receipt-less host, as N102 asks), reorder the steps (and re-derive every affected line), or restate the expectation to the earlier step's code, which then needs its own RC line.

RCR-5. A mutation entry is valid only if its outcome, derived by walking the same ordered flow, differs from the row's expected code. "Host succeeds" or a different exact code both count. Where an outcome is a catch-all (`install-receipt-integrity-failed`, `skill-backup-refused:receipt-unreadable`, `skill-backup-failed`, `install-receipt-missing`), the author states which reasons it absorbs and confirms the expected code is not the same catch-all.

RCR-6. Any iteration that adds, moves or removes a call to a check at any step re-derives the "earlier calls" and "Mutations" columns for every RC line whose path crosses that step. This applies especially to the LD18 primitive, `loadReceipt`, `verifyEntry`, `lstatOrAbsent` and `realDirChain`. The iteration history records the result as "reachability delta: RCa, RCb re-derived; RCc changed (old -> new)". An empty delta must be stated.

RCR-7. A never-skip row must be reachable unelevated on the stated development host, Windows 11 and Node 24 (the V35 class). Rows that need privilege say so in the fixture column, together with the skip rule.

RCR-8. A code reachable only by calling a module directly, not through `installHost`, `ingest`, `runHosts`, the restore command or the scanner, is marked "module-only", names its module-level test, and is not cited by an end-to-end row.

**For the auditor (`/qor-audit` of iteration 21 and every later iteration of this plan; closure enforcer `/qor-audit Step 3`):**

RCR-A1. The Step 3 Test Functionality and Feature Test Coverage passes include a whole-table reachability pass, not a diff-scoped one. For each RC line, walk the ordered flow from step (1) with the stated fixture and confirm that no earlier step refuses. For each mutation entry, walk the flow under the mutation and confirm the outcome differs from the expected code. The iteration-20 flow model (`scratchpad audit20/flow20.cjs`) or an equivalent should be kept and extended each iteration rather than rebuilt.

RCR-A2. Each of the following is a coverage-gap VETO ground by itself:
- the table is missing;
- a row, cell or mutation that expects a code cites no RC line;
- an RC line fails RCR-4 or RCR-5;
- a reachability delta (RCR-6) is missing.

RCR-A3. The report states "Reachability pass: N RC lines and M mutation entries walked over the whole flow; K pre-emptions found". A statement that covers only the diff does not satisfy this rule.

RCR-A4. Advisory, not binding: use a fresh-context auditor for iteration 21. Iterations 17-20 had the same Judge, and audits #1090-#1092 share the blind spot that Judge disclosed.

### V40 disposition (recommended: option 1, a specific code, not the reorder)

Recommendation: restate the planning-time receipt cells with new specific LD16 codes, and keep the step order (2) before (3).

The recommended shape for the author:
- At step (2), `planBackup` runs the LD18 primitive on the receipt path itself, as a new call point named S2-receipt: kind `file`, scope the raw host base. It runs after the `lstatOrAbsent` presence check and before `loadReceipt`.
- S2-receipt maps the primitive's reasons to specific codes:
  - `hardlinked` -> `skill-backup-refused:receipt-hardlinked:<rel>`;
  - `not-a-file` -> `skill-backup-refused:receipt-not-a-file:<rel>`;
  - `link-in-chain` and `not-a-directory` -> a receipt-parent code;
  - `outside-root` and `redirected` -> a receipt-redirected code.
  - The author decides and lists the exact strings in LD14 and LD18. Any remaining reason keeps `receipt-unreadable`.
- `loadReceipt`'s own call can then refuse only if the file changed in between. This is the same "check, then repeat in the loader" pattern the iteration-20 audit accepted at (8b) and (8d).
- Expected codes:
  - T2.17 (i) receipt run at planning, and the T2.21 S4 receipt cells (f) and (a)/(e) at planning, expect the specific code, with zero evaluations and zero spawns.
  - `skill-install-refused:destination-hardlinked` and `destination-not-a-file` for the receipt path are expected only at (6a), the variant planted after step (2).
- M4 then names the planning receipt row with the natural non-JSON fixture. The spec gives `receipt-hardlinked`; M4, with the `nlink` check removed, gives `receipt-unreadable` (the JSON parse fails). That is a different exact code, so the row turns red. The (6a) variant also turns red, because under M4 the host proceeds to the spawn.
- Each of these lines goes into the RCR table with its "earlier calls" column. For the S2-receipt line, the only earlier call is the `lstatOrAbsent` presence check, which does not refuse a present receipt.

Reasons:
1. **It is specific and fail-closed.** Every receipt fault still refuses at step (2), before any evaluation, write or spawn. The operator sees the actual reason instead of `receipt-unreadable`, and the code passes T2.21's exact-reason rule.
2. **It makes M4 bite on the natural fixture.** With option 1 restated to plain `receipt-unreadable`, M4 bites only with an artificial fixture (outside bytes that are a valid receipt). A specific code removes the dependency on fixture bytes.
3. **It is local.** It changes the receipt lines and adds one call point and a few LD14 codes. The reorder (option 2) moves planning step (3) ahead of step (2), which every S2 row depends on. On a reinstall the receipt-listed backup sources are normally also predicted install destinations, because the receipt mirrors the manifest. So S3 would then pre-empt S2 `source-hardlinked`, `source-parent-linked`, `not-a-regular-file` and others for those sources. Every S2 row would need a fixture whose source is not a predicted destination, which is not how a reinstall works. That trades one V40 for a cascade of the same class, the outcome this remediation exists to stop.
4. **It follows a pattern already audited.** "Run the primitive on the receipt first with specific codes, and let the loader's repeat refuse only on change" is the (8b)/(8d) structure the iteration-20 audit closed V39 with.

Option 1 with plain `receipt-unreadable` is acceptable only as a fallback, and the M4 row must then use the valid-receipt-bytes fixture or the (6a) variant. It is not preferred because the refusal is less specific and the mutation depends on the fixture.

### Notes N100-N103 for the plan author (non-blocking, but cheap to close inside the RCR table)

- **N100**: state the direction for T2.17 (j). If an outside name is hard-linked to the written destination, M4 gives "host succeeds". If the destination is replaced by a link to an outside file, M4 gives `install-receipt-integrity-failed`, which is still red. Give each direction its own RC line or mutation entry.
- **N101**: under first-failure-wins, an unauthorized write listed after an absent or refused entry is not named. Either run the membership check over all entries first, or log every failing entry. If the plan keeps first-failure-wins, the RC line for `skill-install-unauthorized-write` must state the fixture ordering it needs.
- **N102**: the S3 target-vector rows at planning reach S3 only when no receipt lists the destination; otherwise S2 refuses first (`source-hardlinked`). State the receipt-less fixture for the planning variant. Under RCR-4 this becomes mandatory, not a note.
- **N103**: define the `<rel>` label for an entry that `rebase` refuses because it is spelled outside the root, for example the receipt's own path string or its basename under the host base. Every RC line's Code column needs a defined `<rel>`.

### Capability shortfall (unchanged)

No Codex plugin or external reviewer is configured. The ten `capability_shortfall` events of this session are not addressed by this remediation and stay unaddressed.

## Step 4: addressed markers

`remediate_mark_addressed.mark_addressed_pending(['4012c07321d647cead88520828b48ec8a28e9b9c1af6bce88ff4fe943bbfe26f'], session_id='2026-12-02T0315-a147ec')` returned `MarkResult(changed=1, missing=[], skipped=[])`. `addressed` stays false. The Step 6 flip happens only when `/qor-audit` of plan iteration 21 runs with `reviews-remediate:.qor/gates/2026-12-02T0315-a147ec/remediate.json` and reaches PASS, with `closure_enforcer` `/qor-audit Step 3`.

## Step 5: gate artifact

`.qor/gates/2026-12-02T0315-a147ec/remediate.json` (and its versioned copy) is written through `gate_chain.write_gate_artifact('remediate', ...)` with `ai_provenance` (QOR_SKILL_ACTIVE=remediate, QOR_MODEL_FAMILY=claude, human_oversight absent).

## Escalation status after this remediation

Remediation does not change the inputs `check_session_total` reads. It counts every VETO per signature across the session and never resets. Only a suppression marker written by `orchestration_override.record` silences it, and the marker must have a timestamp at or after the signature's K-window anchor, 2026-12-02T22:35:39Z. So the check keeps returning signature 3de72aeb48f32473 until the owner records an override that cites this remediation as the response, as was done for plan-703 (override 05e2ca3b after REMEDIATE-703). This remediation does not record that override, by instruction.

The marker is a single file per session, and its comparison is inclusive against each signature's own window floor. A marker written now would also silence any of 1b1b06caabd5e2b1, 5a5cd8dfb990a8cc or d3d29c40b9855932 that reaches 3 at the next VETO, because their window floors predate the marker. The owner should know this before recording the override.

## Rules observed

- No plan, source, Qor package or workflow edits.
- No push, PR or GitHub write.
- No execution of downloaded binaries.
- No machine-state change: no `subst`, no drive mapping, and the owner's Q: was untouched.
