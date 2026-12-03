# AUDIT REPORT: plan-v610-736-voice-pack-custody-reconciliation (iteration 6, post-seal amendment)

**Date**: 2026-12-03T19:45:00Z
**Phase**: GATE (native /qor-audit, Qor-logic 0.176.1), audit of the iteration-6 amendment plus regression check of the whole plan
**Judge**: independent, non-author Judge (audited iterations 4 and 5; wrote no plan iteration, implementation or seal). Option B (`audit_risk_score` mandatory, high-citation-surface) satisfied by non-authorship; reviewer continuity disclosed.
**Session**: `2026-12-03T1654-ce3125`; bound to gate `plan-iter7.json` (= `plan.json`, byte-identical; ts 2026-12-03T19:35:35Z, iteration 6, plan_sha256 `b2b2a0f7...`)
**Target**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, sha256 (LF) `b2b2a0f7af600505aac7e9f96e5463bb6a5d7a28624713fb280c1ae591a69c00` (recomputed); iteration 5 preserved byte-identical as `evidence/issue-736/plan-iter5.md` (`fe83deec...`, recomputed)
**HEAD**: `c00ad38e` on sealed `c091166c` (SESSION SEAL #1065). `git diff --stat c091166c c00ad38e`: the plan, `plan-iter5.md`, GOVERNANCE_INDEX, META_LEDGER only; no file under `FailSafe/extension/src` changed.
**Risk Grade**: L3

## Verdict: PASS

The amendment does what it says. P1 is a wording change with no semantic effect, and all 15 LDs remain under the LD heading where `plan_grep_lint` reads them. P2 is a test-only fixture fix. The sweep found every remove-then-recreate substitution fixture. The side paths cannot collide with the staging prefix filter, and the four tests still prove what they claim, now without depending on inode allocation. Three non-blocking notes (N23-N25) follow.

## Step 0 results

- governance-health: all OK.
- `check_prior_artifact(audit)`: valid (`plan-iter7.json`).
- `cycle_count_escalator`: none.
- `plan_iteration_status_lint`, `plan_test`, `plan_enumeration`, `delivery_branch`, `plan_text_consistency` and `runtime_contract_walk` (0): all exit 0.
- `plan_grep_lint`: 20 citations truth-checked, the same 20 WARNs as iterations 4-5.
- doc_integrity (strict): passes; both declared terms are now in `qor/references/glossary.md`.

## P1: citation parity

- **The plan diff from `c091166c` removes exactly two lines.** One is `**iteration**: 5`. The other is the Phase 2 Changes line `LD2-LD4. Every test key ...`, which now reads `Implements LD2-LD4. Every test key ...`. The rest is additions: the iteration-6 history, Phase 5, the Phase 5 deliverable, and a CI command. Every LD bullet, phase, TC, E1-E3, A1-A3 and D item from iteration 5 is byte-unchanged. The reworded line was a cross-reference to LD2-LD4, so prefixing a verb changes no meaning.
- **All LDs stay under the LD heading.** LD1-LD15 are bullets on lines 84-127, all under `## Locked decisions and evidence` (line 82), which matches `/^#+\s.*(locked decision|citation inventory)/i`. `plan_grep_lint` still reports 20 citations truth-checked from that region.
- **The failure is reproduced.** Applying the script's `LD_RE` (`/^LD\d+\s*[<em dash>-]/gm`, an LD number at line start followed by an em dash or hyphen) and its orphan scan to iteration 5 gives declared=1 with an orphan at line 154. Iteration 6 gives declared=0. `npm run test:citation-parity` now exits 0 (57 tracked plans; 1 declares Locked Decisions; 0 orphans).
- **declared=0 is acceptable for this plan.** The guard exists to catch LDs that `plan_grep_lint` cannot see, the case where the lint reports 0 checked while exiting 0. This plan's LDs are visible, and the lint truth-checks 20 citations from them, so the risk the guard targets does not apply. The real limitation is in the tool: `LD_RE` only counts `LD<n> -` at line start and does not count bullet LDs (`- **LD<n> (...)**:`). A bullet LD placed outside the heading would therefore go unnoticed. That is a pre-existing tool coverage gap, out of scope for this plan (N25).

## P2: inode recycling in substitution fixtures

- **The defect is confirmed in the sealed tests.** `transactional-swap-substitution.test.ts:31-33` (TC3) calls `createOwnedChildDir`, then `fs.rmdirSync(staging.path)`, then `sentinel(staging.path)`, which runs `mkdirSync` at the same path. With the original gone, a filesystem that reuses the freed inode immediately can give the replacement the recorded dev/ino. Production then treats it as held and removes it, so the test fails, or passes without exercising a foreign identity. TC4 (lines 41-45), TC15 (`voice-pack-install-custody.test.ts:86-88`) and TC16 (lines 100-102) have the same remove-then-create shape.
- **The sweep is complete.** I grepped every `rmSync`, `rmdirSync`, `renameSync`, `unlinkSync`, `mkdirSync`, `symlinkSync`, `linkDirectory` and `sentinel(` site under `src/test/voice-pack/` and in `src/test/extension/voice-pack-*.ts`. The only identity-based remove-then-recreate fixtures are TC3, TC4, TC15 and TC16. The rest are excluded for these reasons:
  - TC2 (`transactional-swap-custody.test.ts:36`) removes and never recreates.
  - TC5 (substitution :52-55) moves in a directory created before the identity and still alive, so its identity differs.
  - TC6-TC9, TC19 and TC20, plus `voice-pack-detector.test.ts:120` and `voice-pack-restart-auth.test.ts:106`, already rename the original aside.
  - The detector :101-111 and restart-auth :107 cases swap files for symlinks. Those are foreign by type, not by inode.
  - `transactional-swap.test.ts:124` removes a staged asset with no recreate.
  - The activation, guards and install tests use `rmSync` only for teardown, or `mkdirSync` on paths with no recorded identity.
- **The side paths cannot collide with the staging filter.** TC15 and TC16 rename to `path.join(temp.root, 'side-original-staging')`. `stagings()` filters `readdirSync(temp.root)` on `name.startsWith('failsafe-voice-pack-staging-')`, and `side-original-staging` does not start with it. Each test gets a fresh `useTempRoot()`, so a leftover side directory cannot reach TC12 or TC13, which assert `stagings()` is empty. The side path is a sibling in the same temp root (same volume), so the rename is a plain same-directory rename. TC3 and TC4 rename to `path.join(root, 'stage-original-side')` inside the fixture root, which `fixture()` removes.
- **The tests still prove their claims.**
  - With the original alive at the side path, the replacement is a distinct live directory, so each test exercises what its title says: a substituted directory or link survives cleanup.
  - The existing assertions (AggregateError and `errors[0]` identity, the sentinel, link survival, `ok` with a warning naming the path, `sha256 mismatch` first) are kept.
  - The added identity-differs assertion turns the precondition from an assumption into a checked fact.
  - At TC16's hold point the original staging is empty with no open handle: `downloadToFile` awaits `fetchAllowlisted` before `createWriteStream`. Renaming it is no more disruptive than the removal it replaces.
- **No production change.** D2 requires `git diff c091166c -- FailSafe/extension/src/voice-pack` to be empty, and it is empty at `c00ad38e`. Both test files stay well under the LD11 cap (151 and 165 lines today, a few lines added each).

## Notes (non-blocking; checked at re-substantiation)

- **N23.** In TC3 and TC4, also assert that the replacement differs from the recorded `staging` identity (`staging.dev`/`staging.ino`), which is the comparison production makes. The side-path comparison equals it only where rename preserves the inode. That holds on NTFS, ext4 and tmpfs, and the plan's boundaries flag FAT/exFAT as exceptions. In TC15 and TC16 the installer's identity is internal, so the side-path comparison is the available proxy.
- **N24.** TC15 renames a staging directory full of freshly written files on Windows. A scanner holding a child handle can make a directory rename fail with EPERM or EBUSY, which is the same exposure the replaced `rmSync` had. D3's focused Windows run must pass before the push. If it flakes, fix it in the test without fixed sleeps.
- **N25.** `check-plan-citation-parity.cjs` does not count bullet-style LDs. This is a tool-level gap, to be raised as a separate issue, and does not bear on this plan's correctness.

## Documentation Drift

None for this amendment. Phase 4 landed both glossary terms before seal #1065 (glossary lines 414 and 426), and strict doc_integrity passes.

## Disposition

PASS. Implement Phase 5 (test-only), run D3 locally, re-substantiate, then make the one push. Owner admission items A1-A3 remain merge-time decisions and are not granted by this verdict.

## Constraint compliance

- No plan, source or test edits.
- No push, no GitHub write, no downloads and no keys.
- The iteration-5 orphan reproduction used a scratchpad copy, which was removed.
- Other worktrees were not modified.
