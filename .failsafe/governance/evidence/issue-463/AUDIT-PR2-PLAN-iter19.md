# AUDIT REPORT

**Date**: 2026-12-02T23:48:56Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 19, sha256 511031f01dcabf082acdbbaaea4f7cb062ade1234b90ecae04f5f38b53d6c525)
**Baseline**: branch `feat/463-pr2-embedded-consumption`, HEAD fd6b554f. The iteration-19 commit touches only the plan, `pr2-plan-iter18.md` and the plan gate files. No file under `FailSafe/` changed.
**Prior**: iteration 18 (a1adee16..., preserved at `pr2-plan-iter18.md`, which matches), audit VETO #1091 (`AUDIT-PR2-PLAN-iter18.md`, Shadow Genome #404)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, independent Judge. I did not write the plan or any implementation or seal. I audited iterations 17 and 18 (#1090, #1091).

## Verdict: VETO

One ground (V39). V38 and N93 are closed as far as the containment logic goes:
- With M10 applied, (q1a) turns red.
- The new `rebase` (ii) old-remainder check refuses every link crossing I built, including nested `subst` and junction chains and the `\\?\` and `\\?\Volume{...}` spellings. M14 removes the check and lets (t) through.

V39 is a reachability defect I missed in audits #1090 and #1091. The plan places S3/S4-post after `verifyHostInstallReceipt` succeeds. Since iteration 17, though, `verifyEntry` runs the same primitive, with the same kind and scope, on the same receipt-listed paths. So every S3/S4-post refusal is pre-empted: the host fails first with `install-receipt-integrity-failed`, and the `skill-install-*-write` codes cannot occur through `installHost` or `ingest`.

As a result, these rows expect codes the flow cannot produce:
- T2.17 (j) (line 320);
- the (c) S3/S4-post row;
- (q1b), which also makes M10's second named row unsatisfiable (V38 again);
- (t) at S3/S4-post;
- the (j) S3/S4-post rows.

## Preflight

- **Plan hash and gate**:
  - The committed plan has sha256 511031f0..., which matches. It has LF line endings and is ASCII only.
  - `pr2-plan-iter18.md` has sha256 a1adee16..., which matches.
  - Gate `plan-iter20.json` records `iteration: 19` and `plan_sha256` 511031f0....
- **Iteration-18 text preserved**: `diff` changes only:
  - the header;
  - history lines 146-150 (new);
  - LD18 (line 225: `onDisk` definition, `link-in-chain` in the `rebase` type, the (ii) old-remainder rule, the code mapping, the 170-line limit);
  - the Affected Files `containment.ts` row (line 256);
  - T2.21 (line 323: the N96 precondition, (r) with the file present, (q1) outcome, (q1a), (q1b), (t), M10 re-targeted, M14);
  - D3 (line 336).

  No requirement, code, row or owner requirement was dropped.
- **Host**: Windows 11 (10.0.26300), Node 24.19.0, unelevated.

## Prototype results (scratchpad `audit19/proto19.cjs`, `attack19.cjs`)

`proto18` is extended with the iteration-19 `rebase` (ii) step. It finds the shortest ancestor of `path.resolve(p)` whose `canonical` equals `canonical(root)`, and then compares the old remainder with the canonical remainder ordinally. If no such ancestor exists, the prototype refuses `link-in-chain`; N97 covers the alternative reading.

| Vector | Spec result | Mutant |
|---|---|---|
| (q1) case-variant receipt, file present | pass via (i) | M10: pass via (ii) (correctly not named) |
| (q1a) the same, listed file absent | `exists: false` (skip) | **M10: `outside-root` -> `outside-host-root` (red, as stated)** |
| Junction-spelled receipt, plain path | pass via (ii) | - |
| (t) old spelling through in-root junction `.claude\skills\jn` -> `other`, via a junction root and via `subst W:` | `link-in-chain` (old remainder `.claude/skills/jn/...` against canonical `.claude/skills/other/...`) | **M14: pass on `other\SKILL.md` (red, as stated)** |
| Current spelling through `jn` | `link-in-chain` (step 2), the same class | - |
| Nested junction chain `j2` -> `jroot` -> `ws`; `subst W:` over `jroot`; `subst W:` over `j2` through `jn` | pass; pass; `link-in-chain` | - |
| Old spelling `jroot\.claude\loop\.claude\...` with an in-root loop junction `.claude\loop` -> `ws` | `link-in-chain` (the shortest ancestor wins) | - |
| `outerJ` (-> `ws\.claude`) then `.claude\loop` -> `ws`: the only ancestor equal to the root is reached through an in-root loop junction | pass, on the real in-root file (N98) | - |
| Outside junction `K` aimed directly at the in-root junction `jn`, or at the host base (no ancestor equals the root) | `link-in-chain` (with "not found" read as refusal) | if "not found" is read as pass: **pass on `other\SKILL.md`** (N97) |
| 8.3 root alias in an old receipt | pass | - |
| 8.3 component below the root in an old receipt | `link-in-chain` (fail-safe over-refusal, misleading reason; current spelling gives `redirected`) (N99) | - |
| Case-variant component below the root in an old receipt (`.CLAUDE`) | `link-in-chain`; the current spelling gives `case-mismatch` (N99) | - |
| `\\?\` and `\\?\Volume{...}` spellings: plain, and through `jn` | pass; `link-in-chain` | - |
| UNC (`\\localhost\C$\...`) spelling | `outside-root` (its canonical stays UNC; fails closed, as before) | - |
| (r) `.Claude`: target present / absent | `case-mismatch` with `onDisk` `.Claude/skills/x/SKILL.md` / `.Claude/skills` (N94 as now specified) | - |
| (q2) `subst W:` receipt; (q3) after the mapping is removed | pass via (ii); `outside-root` | - |

Cleanup:
- All probe trees and junctions were created under `scratchpad\audit19\` and removed.
- `subst W:` was created after checking it was free (not a volume, absent from `subst`, `Get-PSDrive` and `net use`). It was remapped once for the nested case, and removed in `finally`.

## Ground

### V39 (coverage-gap / specification-drift): S3/S4-post codes are unreachable because `verifyHostInstallReceipt` refuses the same paths with the same primitive first

**LD18 (line 225)** places S3/S4-post "at LD15 step (8), after `verifyHostInstallReceipt` succeeds and after `unauthorizedWrite`'s set comparison, kind `file` with scope the host base on every receipt-listed path and on the receipt". The same LD18 "Receipt verifier" text makes `loadReceipt` and `verifyEntry` call the same primitive:
- `loadReceipt`: `checkContained(workspaceRoot, recordPath, 'file', <host base>)`;
- `verifyEntry`: `rebase` followed by `checkContained(workspaceRoot, path.join(workspaceRoot, rel), 'file', <host base>)`.

Any refusal there becomes the `invalid location` throw, or "the entry failure" for an absent entry, and `verifyHostInstallReceipt` maps every throw to `install-receipt-integrity-failed`. `installHost` (`QorLogicSkillIngestor.ts` lines 114-115) and `runHosts` (lines 196-197) return that error before any later step.

So, for every reason S3/S4-post can give (`hardlinked`, `link-in-chain`, `not-a-directory`, `not-a-file`, `outside-root`, `redirected`, `unsafe-name`, `case-mismatch`, `canonicalization-failed`, `stat-failed`, and absent), the host has already failed with `install-receipt-integrity-failed`. The codes cannot occur through `installHost` or `ingest`:
- `skill-install-hardlinked-write`;
- `skill-install-linked-write`;
- `skill-install-not-a-file-write`;
- `skill-install-redirected-write`;
- `skill-install-missing-write`;
- `skill-install-case-mismatch-write`;
- `skill-install-failed:*`.

The only exception would be a file changing between the two checks. The plan's unauthorized-write set comparison is unaffected.

Rows whose stated expectations the flow cannot produce. T2.21 requires "the exact reason (so a refusal for the wrong reason fails the row)":
- **T2.17 (j)** (line 320): "the host fails `skill-install-hardlinked-write:<rel>` through `installHost` and through `ingest`". The hard-linked entry fails `verifyEntry` first.
- **The (c) row at S3/S4-post** (line 323): expects `skill-install-linked-write:<rel>`.
- **(q1b)** (line 323): expects `skill-install-missing-write:<rel>`. The absent entry fails `verifyEntry`.
  - Under M10, `verifyEntry` refuses `invalid location` instead. Both end in `install-receipt-integrity-failed`, so (q1b) also stays green under M10.
  - N90 ("a named row that stays green fails the mutation check") then fails for M10 again. This is V38 recurring.
- **(t) at S3/S4-post**: expects `skill-install-linked-write:<rel>`.
- **The (j) S3/S4-post rows under M7**: the spec outcome is `install-receipt-integrity-failed`, not `skill-install-redirected-write`.

This originates in iteration 17 (V34 (a)), when `verifyEntry` gained the primitive. Audits #1090 and #1091 checked that each code was mapped, but not that it could be reached.

Required (LD15 step (8) line 222, LD18 line 225, LD14 line 221, T2.17 line 320, T2.21 line 323). Either:
1. Run S3/S4-post immediately after `qualifyQorHostExit` and before `verifyHostInstallReceipt`. It reads the receipt's `files[].path` through the bounded loader, takes the receipt itself first, and keeps the `unauthorizedWrite` set comparison there. The specific `skill-install-*-write` codes then surface, and `verifyHostInstallReceipt` stays the digest check. State the new order in LD15 (8) and in both `installHost` and `runHosts`. Or:
2. Declare `verifyHostInstallReceipt` the post-install containment check:
   - remove the S3/S4-post containment codes from LD14 and LD18, keeping `skill-install-unauthorized-write`;
   - restate T2.17 (j), the (c), (j), (t) and (q1b) S3/S4-post rows as `install-receipt-integrity-failed`;
   - remove (q1b) from M10. M10 is still satisfied by (q1a), so state that M10 names only (q1a).
   - Note that option 2 loses the specific post-write code that N72 introduced.

## Verified (no ground)

- **V38**: (q1a) at S2 source is reachable. `planBackup` reads the receipt through `loadReceipt`, does not verify digests, and skips an absent listed source. Under M10 it turns red as stated. (q1)'s outcome is stated correctly, and M10 correctly does not name it.
- **N93**: the (ii) old-remainder check refuses an old spelling that crosses an in-root junction, through:
  - a junction root, a `subst` root, nested `subst` over a junction or a junction chain;
  - `\\?\` and `\\?\Volume{...}` spellings;
  - an in-root loop junction to the root (the shortest ancestor wins).

  Each refusal is the same class as the current spelling's step-(2) `link-in-chain`. M14 bites. The code mapping (S2 `source-parent-linked:<rel>`, `verifyEntry` `invalid location`, S3/S4-post `skill-install-linked-write:<rel>`) is stated, with the S3/S4-post part subject to V39. Links at or above the old root are absorbed, as stated.
- **N94**: `onDisk` is defined as the nearest present component's remainder with `/` separators. (r) now requires the file to be present; measured `.Claude/skills/x/SKILL.md`, and `.Claude/skills` when absent.
- **N96**: the M7 and M9 receipt-verifier fixture precondition is stated.
- **N95**: recorded.
- **`containment.ts`**: raised to 170 lines and disclosed (lines 150, 225, 256). This is plausible: the prototype with the ancestor walk is about 135 dense lines.
- **Regressions**:
  - V33-V37 rows are unchanged: the prototype reproduces the iteration-18 table for (a)-(s), (o), (r), (p1)-(p4) and (q2)-(q3).
  - Earlier acceptance criteria and owner requirements are preserved.
  - D3 (line 336) binds `AUDIT-PR2-PLAN-iter19.md` and iteration 19.
  - N59 stays owner-pending and is not blocking.

## Notes (non-blocking)

- **N97**: LD18 does not state what happens when no ancestor of the old spelling canonicalizes to `canonical(root)`. Example: an outside junction aimed at an in-root junction or into the host base.
  - Read as "refuse `link-in-chain`", the result is fail-safe, and old receipts always have such an ancestor (their old root).
  - Read as "skip the check", the N93 dissolution returns: measured, `K` -> `.claude\skills\jn` passes on `other\SKILL.md`.

  State the refusal explicitly and add a (t) variant for it. Also state that an ancestor whose canonicalization throws is passed over, not refused.
- **N98**: the root-equal ancestor can itself be reached through an in-root loop junction (`outerJ` -> `ws\.claude`, then `.claude\loop` -> `ws`). The result is a real in-root file, re-checked from the raw root, so it is safe. Recorded only.
- **N99**: an old spelling below its root that differs from the on-disk names only by 8.3 aliases or ASCII case refuses `link-in-chain`. In the current spelling the same difference gives `redirected` or `case-mismatch`. This is fail-safe and the child never writes such spellings, but consider mapping a case-only difference to `case-mismatch` for consistency with V37's disclosure.

## Checks

- **`qor-logic governance-health --profile skill-entry`**: all OK.
- **Step 0.5**: `cycle_count_escalator.check` and `check_session_total` both returned `None`. Escalation did not fire, so override e0024901 is not needed, and no new override was recorded.
- **Plan lints**:
  - `plan_text_consistency_lint --check`: rc 0.
  - Clean, rc 0: `plan_test_lint`, `plan_enumeration_lint`, `plan_signature_widening_caller_lint`, `plan_feature_tdd_lint`, `plan_data_round_trip_lint`, `plan_iteration_status_lint`.
  - `plan_grep_lint`: rc 0, with the 8 known false-positive WARNs.
  - `plan_continuity_lint --artifact plan-iter20.json`: SKIP.
- **`python -m qor.cli verify-ledger --post-anchor --boundary 382`**: post-anchor clean.
- **`npm run governance:ledger-fork`**: inspected 1109 entries, no fork reported.

## Required Actions

Choose V39 option 1 (S3/S4-post before `verifyHostInstallReceipt`) or option 2 (`verifyHostInstallReceipt` is the post-install containment check, with the rows and M10 restated). Amend LD14, LD15 (8), LD18, T2.17 and T2.21 as iteration 20, and re-run /qor-audit. N97 is recommended; N98 and N99 are optional.

## Machine state

- **Before**: volumes C:, D:; `subst` showed only `Q:\: => ...\scratchpad\vmstage`; `Get-PSDrive` showed C, D, Q; `net use` had no entries.
- **During**: `subst W:` (verified free), remapped once for the nested case, and removed in `finally`. Probe junctions existed only under `scratchpad\audit19\`.
- **After**: identical to before. No environment, registry, 8.3 or system setting was changed.
