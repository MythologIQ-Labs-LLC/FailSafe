# IMPLEMENTATION - #463 PR-1 plan iterations 12-22 (LD20, LD22; owner decisions 14-19)

**Session**: `2026-11-29T1625-7fd869`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` iteration 22, sha256 d19675709fdff4ebd811ea25aa86efe16743f7d77acc7bc2144300bb9cecea76
**Audit**: PASS L3, Entry #1047 (`AUDIT-PR1-PLAN-iter22.md`); `verdict_reconcile` 0 findings; intent lock captured at iteration 22
**Previous implement record**: Entry #1028 (`IMPLEMENTATION-PR1-iter11.md`, commit `84eb4d64`); substantiation VETO Entry #1030 (`SEAL-PR1.md`, S1-S3)

## Source changes

Commit `ee1c681f` (LD20, owner decision 15), documentation only:

- `qor/references/glossary.md`: three fenced entries, `embedded governance runtime` (home `docs/ARCHITECTURE_PLAN.md`; referenced by `FailSafe/extension/THIRD_PARTY_NOTICES.md`), `runtime lock` (home `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json`; referenced by `docs/ARCHITECTURE_PLAN.md`) and `runtime integrity manifest` (home `FailSafe/extension/scripts/embedded-runtime/runtime-manifest.cjs`; referenced by `docs/ARCHITECTURE_PLAN.md`), each `introduced_in_plan: plan-v610-463-pr1-embedded-runtime`, each describing only what PR-1 ships.
- `docs/ARCHITECTURE_PLAN.md` step 6: reworded to use all three terms (each term occurs once there; `THIRD_PARTY_NOTICES.md` already used the first).

No file under `FailSafe/`, `.github/` or `tools/` changed after `39042745`: `git diff --name-only 39042745 HEAD` lists only `docs/ARCHITECTURE_PLAN.md`, `qor/references/glossary.md` and governance records (LD22 code identity).

## Verification

- Strict Step 4.7: `doc_integrity.run_all_checks_from_plan(plan, '.', strict=True)` with the iteration gate (`doc_tier: standard`, the three terms and homes) passes on the repository at `ee1c681f`; at `system` it raises S1 regardless (LD20 drift, reported on #463 per D3).
- `qorlogic-config.test.cjs` (glossary-adjacent): 8/8.
- Development-host `npm run test:node` at `964bea88` (code identical): 1281 tests, 1270 pass, 0 fail, 11 skipped. Smart App Control still enforces (`VerifiedAndReputablePolicyState = 1`) but now allows the host Python's `pip3.exe` (no Code Integrity 3077 for pip in the preceding two hours), so the two cases D4 allows to fail (T13 (g), LD20) passed. The seal re-runs this at its head.
- LD22 evidence:
  1. run 46471074706 (`native-vsix-qualification.yml`, `qualification_only`, `39042745`): 8 digests equal to the lock, 8 VSIXs validated, probe 13/13 on all 8 native legs including win32-x64 and win32-arm64 (`QUALIFICATION-PR1-run46471074706.md`);
  2. run 46471074112 (`pr-full-test.yml`, `test:all`, `39042745`): success; `test:node` 1281 tests, 0 failures, 35 skipped; T1.22, T1.24, T1.25 pass; UI suite 264 passed;
  3. development-host build and validation at `ee1c681f` under Node v22.23.5: two builds reproducing manifest `dda0dcc4...` (equal to the lock), both validating, no Code Integrity 3033/3076/3077 event in the window (`HOSTBUILD-PR1-ee1c681f.md`).
- Recorded as the Smart App Control result (owner decision 8 input, not a D4 failure): the development-host probe of the unsigned runtime on 2026-11-30, 3/13 (exit `0xC0E90002` on steps 1-8, 11, 12; Code Integrity 3077 naming `python311.dll` and `launchers\qor-logic.exe`).
- Supplementary, not D4 evidence: `failsafe-qual` diagnostic run `ee1c681f-a1` (probe 13/13 on a hash-bound VSIX; `test:node` with toolchain gaps), made with the credential copied under decision 16, before decision 18.

## VM state

`failsafe-qual` (FailSafe-owned copy, decision 16) was reverted to `failsafe-baseline` on 2026-12-01 and left running; no D4 clause depends on it (LD21 superseded by LD22, owner decision 19). `ggcore-qual` was never started, stopped, reverted, signed into or staged into; its state, checkpoints and disks were recorded unchanged before and after the export.

## Outstanding

Independent substantiation (seal), including `test:node` at its head and the code-identity diff; one push of the sealed head; the exact-head `pr-full-test.yml` `test:all`, which must pass; a GitHub Codex review request on PR #740 at that head; the #463 drift comment (D3); the merge evidence for owner GO. This record is not a seal, merge or release.
