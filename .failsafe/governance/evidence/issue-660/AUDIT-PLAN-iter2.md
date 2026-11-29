# AUDIT REPORT

**Tribunal Date**: 2026-11-29T02:37:46Z
**Target**: `.failsafe/governance/plans/plan-731-g4-modular-record-publication.md` (iteration 2, sha256 875ba242f899c5cac74cc7b7cb2340206da54d16caac10863103d98383306fda)
**Scope audited**:
- PR #731 head bcc1a9a26d1610e55fbd722f563d8dc1b2dc9b6b (protected main cabef6167267f4b78dc0181ff93f8088cf7ee012).
- The LD1a candidate set (`stage731/out-razor`).
- The staged Phase 2 suite `g4RecordEntrypoints.cjs` (sha256 32a220a520deb719d5c9f21b9cd1bf474f950b93c8ad217d6ad850d1e84b468d).
- The scratch worktrees `scratch731` (candidate) and `scratch731m` (original `records.cjs`).

**Session**: `2026-11-29T0214-0294e7`.
- `plan-iter2.json` and `plan.json` both record iteration 2 and plan_sha256 875ba242..., which equals the target.
- Iteration 1 is preserved at `.failsafe/governance/evidence/issue-660/plan-iter1.md`, sha256 4495233d..., which equals the iteration-1 target.

**Risk Grade**: L3
**Auditor**: The Qor-logic Judge, solo mode (codex-plugin shortfall emitted). I am the iteration-1 Judge, re-checking my own grounds. I neither wrote nor edited the plan or the candidate.
**Tooling**: qor-logic 0.176.1, QOR_SKILL_ACTIVE=audit, QOR_MODEL_FAMILY=claude, Node v22.23.5 win-x64, OpenSSL 3.5.7.

---

## VERDICT: VETO

---

### Executive Summary

All three iteration-1 grounds are closed, and I checked each one under execution:
- **V1:** the two nested ternaries are replaced by table lookups. Measured Razor values match LD7.
- **V2:** E1-E3 now use `ts.verifyToken` against `base.tsa.rootPath`.
- **V3:** a doc revision phase was added, and installed-host and crash/restart evidence moved to Not claimed.

The LD1a edits preserve behaviour. The suites give these results:
- Entrypoint: 36 tests, 35 pass, 0 fail, 1 skip.
- `g4KeyTransition`: 19 of 19.
- Mutation run against the original `records.cjs`: 3 of 6, with E4-E6 failing on "no reply.tsr in the foreign directory".

Re-walking the plan's new text found two new plan-text defects:
- **V1:** Phase 3 would commit a wrong refusal code into the operations document. Replacing the output directory refuses with `RECORD_PATH`, not `RECORD_BUSY`.
- **V2:** LD8's re-chain covers only `META_LEDGER.md`. The branch-local Shadow Genome entry #337 collides with main's own #337, and its "ledger Entry #976" cross-reference names a different entry on main.

Both are cheap to fix. Neither is a code defect.

### Preflight and Step 0

- governance-health: OK.
- Prior artifact `plan-iter2.json`: found and valid.
- `plan_iteration_status_lint`: rc 0.
- Step 0.4: should_skip false (new hash).
- Cycle-count and session-total: None.
- Lint ladder (WARN-only): clean, apart from the following.
  - **plan_grep_lint, 3 WARNs, all false positives:**
    - workflow:42 reproduces at bcc1a9a2.
    - `docs/ARCHITECTURE_PLAN.md:91` was verified by hand in iteration 1.
    - `qor.scripts.ledger_hash` is the installed qor-logic package, not a repository path.
  - **runtime_contract_walk:** 1 WARN, the same `ledger_hash` false positive.
- `audit_risk_score`: option_b_required false.
- `gate_schema_freeze_lint`: 0.
- Prompt-injection canaries: rc 0. The only hits are the historical `<script` code spans in META_LEDGER.
- Version applicability: SKIP (no `pyproject.toml`). `change_class: hotfix`, and there is no release action.

### Closure verification (iteration 1 grounds)

**V1, closed.**
- **Diff scope:** a recursive `diff` of `judge731/out` (my iteration-1 rebuild) against `out-razor` shows exactly the declared changes:
  - `record-io.cjs`: the `UNSUPPORTED_DIR_FSYNC` table, and the call becomes `UNSUPPORTED_DIR_FSYNC[process.platform] || []`.
  - `g4TsaOwnership.test.cjs`: `LEVEL_DEPTH` plus the `ancestor` helper, and the call becomes `ancestor(stage, LEVEL_DEPTH[level])`.
  - `g4RecordAtomicity.test.cjs`: Phase 2's `require` and the new comment.
  - `g4RecordEntrypoints.cjs`: the new Phase 2 file.
- **Hashes:** the sha256 values equal `candidate-razor-sha256.txt` and LD1a (43b47da4... and 619ee259...). The other eight files are byte-identical to the payload. All 11 files are byte-identical to scratch731.
- **record-io.cjs behaviour is preserved:**
  - The table holds the same codes in the same order for `win32` and `darwin`.
  - Every other platform falls back to `[]`.
  - No `process.platform` value collides with an `Object.prototype` key, so the lookup cannot return a non-array.
- **g4TsaOwnership.test.cjs behaviour is preserved:** `ancestor(stage, 0/1/2)` returns `stage`, `dirname(stage)` and `dirname(dirname(stage))`, which are the original three branches.
- **Razor:** my `razor.cjs` probe on the LD1a set gives the following. It matches LD7 exactly. Every file is at most 250 lines, every function at most 40 effective lines, nesting at most 3, with no nested ternary.

| File | Lines | Max function | Max nesting |
|---|---|---|---|
| records.cjs | 81 | 23 | 2 |
| record-cleanup.cjs | 97 | 26 | 2 |
| record-io.cjs | 45 | 16 | 3 |
| record-paths.cjs | 92 | 29 | 3 |
| record-transaction.cjs | 106 | 20 | 2 |
| part1 | 195 | 22 | 2 |
| part2 | 186 | 20 | 3 |
| part3 | 122 | 20 | 1 |
| entrypoint | 7 | - | 0 |
| g4TsaOwnership.test.cjs | 92 | 20 | 1 |
| g4RecordEntrypoints.cjs | 120 | 14 | 1 |

**V2, closed.**
- The staged suite's `verifyTokenImprint` calls `ts.verifyToken(found.bin, { imprintHex, tsrPath, caFile: base.tsa.rootPath })` and asserts `r.ok === true`. That function is at `timestamp.cjs:93-98` and runs `openssl ts -verify -digest`.
- Compared with my iteration-1 run of the draft, the only other change is the E4-E6 matcher `err.code === "RECORD_BUSY"`, which answers iteration-1 note N4.

**V3, closed as a structure:**
- Phase 3 adds the doc to Affected Files.
- Installed-host and crash/restart evidence are in Not claimed and in the limitations.
- Closing #660 is conditional on the owner accepting them at merge GO.

The planned wording has a factual error; see new V1.

**Execution, run by me:**
- `scratch731`, `g4RecordAtomicity.test.cjs`: 36 tests, 35 pass, 0 fail, 1 skipped (the file-symlink case).
- `scratch731`, `g4KeyTransition.test.cjs`: 19 of 19. This exercises the edited `syncDirectory` through the real writers.
- `scratch731m`, which holds the original `records.cjs` (blob bf95438e) with the staged suite: E1-E3 pass. E4-E6 fail, each on "no reply.tsr in the foreign directory". That is LD5's 3/6, and the planned mutation check is reproduced.

### Audit Results

#### Security Pass
**Result**: PASS. Production code changes from iteration 1 only by the declared lookup table. The verifier is untouched, and no key, TPM or network TSA is involved.

#### OWASP Top 10 Pass
**Result**: PASS. `verifyToken` spawns with argv arrays.

#### Ghost UI Pass
**Result**: PASS (N/A).

#### Section 4 Razor Pass
**Result**: PASS (table above).

#### Test Functionality Pass
**Result**: PASS.
- E1-E3 invoke the production entrypoints and verify the token, the signature and the retry refusal.
- E4-E6 assert the refusal code and the preservation predicates, and the mutation run shows they fail on the original.
- The plan has no presence-only test.

#### Dependency Pass
**Result**: PASS. No new package.

#### Orphan Pass
**Result**: PASS. `g4RecordEntrypoints.cjs` is required from the entrypoint.

#### Macro-Level Architecture Pass
**Result**: PASS. The structure is unchanged from iteration 1.

#### Infrastructure Alignment Pass
**Result**: PASS for code citations. LD4, LD6 and the fixture citations re-walked, including `rootPath` at `g4TestPki.cjs:80`. See new V2 for LD8's governance-file scope.

#### Filter-Stage Ordering Pass
**Result**: PASS. The order is unchanged.

### Violations Found

| ID | Category | Location | Description |
|---|---|---|---|
| V1 | specification-drift | plan Phase 3 Changes, bullet 1 | Planned doc text says the writer "refuses (`RECORD_BUSY`) when any was replaced"; output-directory replacement refuses `RECORD_PATH` |
| V2 | specification-drift | plan LD8 | Re-chain scope omits `docs/SHADOW_GENOME.md`; branch Failure Entry #337 duplicates main's #337 and its "ledger Entry #976" reference will name main's unrelated #976 |

### Per-ground directives

#### Plan-text

**V1.**
- Phase 3 says the writer re-checks "the output directory, lock and stage identity ... and refuses (`RECORD_BUSY`) when any was replaced while the request was in flight".
- In the candidate:
  - `assertStage` calls `assertOwnedOutputDirectory`, which throws `refuse("RECORD_PATH", ...)` for a replaced or missing output directory or ancestor (`record-paths.cjs:52`, `:56`, `:58-60`).
  - Only the lock and stage checks (`record-paths.cjs:72`, `:75`) and the cleanup checks throw `RECORD_BUSY`.
- Measured with a probe on scratch731 through `writeNew` and `requestToken`, substituting during the TSA await:

| Substituted | Code | Message |
|---|---|---|
| stage | RECORD_BUSY | "G4 lock contents changed" |
| lock | RECORD_BUSY | "G4 lock identity changed" |
| output directory | **RECORD_PATH** | "record output directory identity changed during preparation" |

- An operator recovering from a refusal would read the wrong code for the parent case. Row A5 rests on this section's accuracy.

**Correction:** state `RECORD_BUSY` for lock or stage replacement and `RECORD_PATH` for output-directory or ancestor replacement. Alternatively, drop the code and say "refuses with a manual-inspection error".

**V2.**
- LD8 re-appends this cycle's META_LEDGER entries after main's #1000, with new numbers and re-computed chain hashes. That approach is sound for `META_LEDGER.md`:
  - it avoids the duplicate numbers that `scripts/check-ledger-fork.cjs` refuses;
  - main's Previous Hash lineage stays single;
  - the post-anchor verification will recompute.
- The same branch also appended `docs/SHADOW_GENOME.md` Failure Entry #337 (the iteration-1 VETO). Main's file already ends at #348, and main's own #337 is the plan-703 VETO, which cites "ledger Entry #976".
- The branch entry #337 text cites "ledger Entry #976". After LD8 that branch audit becomes a later number, so the cross-reference would point at main's unrelated #976.
- LD8 says nothing about this file. The Phase 1 merge will hit an append conflict there, and the plan gives no resolution.

**Correction:** extend LD8 to `docs/SHADOW_GENOME.md`:
- Take main's file in the merge.
- Re-append the branch entry as the next number after main's last (#349 at cabef616), with its ledger cross-reference updated to the re-chained ledger number.
- Record the old and new SG and ledger numbers in `LEDGER-RECHAIN.md`.
- State the same rule for any later VETO entry in this cycle.
- Also reword "Content Hash and text unchanged". The header number and the Previous and Chain Hash lines necessarily change, so the accurate statement is "report Content Hash and Decision text unchanged".

**Required next action:** Governor: amend plan text, re-run `/qor-audit`.

### Notes (non-blocking)

- **N1.** The workflow file `.github/workflows/cross-platform-compile.yml` gets a comment edit (LD6, D2), but no phase lists it under Affected Files. List it in Phase 1 or Phase 3 so the implement record scopes the protected-file change. Owner GO is still needed for both the step and the comment.
- **N2.** The Phase 1 heading "(no behavioral edits)" still holds. The LD1a edits are behaviour-preserving (closure V1 above).
- **N3.** E1-E3 have no negative `verifyToken` control (a wrong imprint must not verify). This is optional and does not block.
- **N4.** The E4-E6 suite moves the original stage to `<record parent>/moved-original-stage`, beside the final record paths, inside the disposable repository copy. Its assertions do not depend on that location, and the copy is removed with `base.work`.
- **N5.** `core.autocrlf` rewrites the working copies to CRLF on this host. "sha256 as committed" in the implement record should name the LF blob bytes (`git show HEAD:<path> | sha256sum`), not the working copy.
- **N6.** The iteration-1 notes on test:node double-run, ino precision and cleanup-error masking are now disclosed in the boundaries. I verified the text.
- **N7.** The scratch results above use the LD1a set over merge b0cd5dbd. The `npm run compile && npm run bundle && npm run test:node` CI command remains unexercised, because scratch731 has no `node_modules`.

### Documentation Drift

<!-- qor:drift-section -->
(clean)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->

> No repeated-VETO pattern detected in the last 2 sealed phases.

---
_This verdict is binding._
