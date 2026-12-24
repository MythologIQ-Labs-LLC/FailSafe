# AUDIT REPORT: the corrupt-copy backup never creates a file through a planted link on Windows (#528, RiskStore T19 (b)), iteration 1

**Tribunal Date**: 2026-12-23 (UTC)
**Target**: `.failsafe/governance/plans/plan-528-t19b-dangling-symlink.md`, iteration 1, sha256 50a0cf7856a3706d0d39df31c7193503c6f2d79817af66182c1d5b2f67cf7337 (verified)
**Baseline**: `0debfad1` (main); branch `fix/528-t19b-dangling-symlink` at `f1a1bc5c` (records only)
**Session**: `2026-12-23T2214-6ed85b`; plan gate `.qor/gates/2026-12-23T2214-6ed85b/plan-iter1.json` (found, valid)
**Risk Grade**: L2
**Auditor**: a fresh-context AI Judge (subagent) that wrote none of the plan, the diagnosis or the probes. Mode: solo with respect to Codex (no codex plugin); this audit is itself the Option B independent review that `audit_risk_score` made mandatory (flag `high-citation-surface`).
**Human oversight**: `override`, under owner override authorization 18 (`OWNER-OVERRIDE-AUTHORIZATION-18.md` in this folder, sha256 5160f3132ecb80710113f1d08c8c17abe711fd1dd86a4d37d8b2674a48066450; the scratchpad original has the same digest). Override means that no human reviewed this gate. It overrides no technical finding, test, evidence requirement, release control or merge authorization.

## VERDICT: VETO

## Summary

The diagnosis is right and the design is the right one. The Judge re-ran both probes on this host and got the same results. The Judge's own probes found no Node primitive on Windows that creates a regular file without following a link at its name. Every one of the 29 grep citations holds at `0debfad1`. A prototype of LD2 (one line, `if (exists(full)) return false;`) turns T19 (b) green and keeps the other 34 RiskStore tests green.

Two grounds return the plan for a short iteration 2:

1. **specification-drift.** U5 is declared "Green before and after". As specified, with the lstat seam planting the link, it is red at the baseline. At `0debfad1` no lstat runs before the open. The open creates a regular file at draw 1, then the seam's `symlinkSync` hits EEXIST at the post-open lstat. Draw 1 ends up a regular file, not a symlink, so U5's "draw 1 is still a symlink" assertion fails (`false !== true`). The plan's stated test contract therefore misstates the baseline, and the red/green evidence that D4 requires could not match it.
2. **coverage-gap.** The defect can be exploited without symlink privilege. A directory junction needs no privilege on Windows. An exclusive open at a junction's name follows it and creates the target outside the store, and `lstat` reports the junction as a link. The plan treats symlink privilege as what decides whether the defect can be tested. It names junctions only in LD2's list. It has no test that plants a junction, the one exploit path that works on every Windows host, Developer Mode or not. On a host without symlink privilege the plan's proof would come down to U4, which uses a seam and plants no link.

## Judge's probes (this host: Windows 11, Node v24.19.0, Developer Mode on and unchanged, no elevation)

| Probe | Result |
|---|---|
| `probe-root-cause.cjs` against the worktree's compiled `out/` (writeFresh unpatched, checked) | identical to `probe-root-cause.out.txt`: `O_NOFOLLOW undefined`; raw exclusive open on a dangling link succeeds and creates the target; a live link gives EEXIST; `saveCorruptCopy` returns the third draw and leaves `absent.txt` (size 0) outside |
| `probe-alternatives.cjs` | identical to `probe-alternatives.out.txt` (all seven rows) |
| `fs.constants` open flags | `O_RDONLY O_WRONLY O_RDWR O_CREAT O_EXCL UV_FS_O_FILEMAP O_TRUNC O_APPEND`: no no-follow flag |
| `judge-probe-extra.cjs` (output `judge-probe-extra.out.txt`) | junction at the name, exclusive open: **OK, outside target created**. Directory symlink: same. `O_EXCL` with `UV_FS_O_FILEMAP`: same. `\\?\` long-path prefix: same. `renameSync(src, link)` replaces the link without following it, but it is not exclusive. `symlinkSync` over a link: EEXIST. A3 (`mkdtemp`, then wx inside on a planted link): **outside target created** |
| T19 at `0debfad1` (`npx mocha ... RiskStore.test.js -g T19`) | (a), (c) and (d) pass; (b) fails `true !== false` at the `absent.txt` assertion, as in `red-T19-baseline-0debfad1.txt` |
| Whole `RiskStore.test.js` with the compiled riskDocument redirected to a copy carrying LD2's one line | 35 passing, 0 failing (baseline 34 passing, 1 failing). T19 (a) to (d) all pass, which bears out LD6 |
| `judge-proto-tests.cjs`: U1 to U6 as the plan specifies them, plus J1 (junction at draw 1) | baseline (`judge-proto-tests-0debfad1.out.txt`): U1 red, U2 green, U3 red, U4 red, **U5 red**, U6 green, J1 red. With LD2 (`judge-proto-tests-with-LD2.out.txt`): all green; under U5 the Windows target exists (size 0), the residual of LD3 as stated |

The prototype was run outside the repository (scratch), and no product file in the worktree was changed. That junctions need no privilege is documented Windows behaviour (libuv creates them with `FSCTL_SET_REPARSE_POINT`, not `CreateSymbolicLinkW`). The Judge did not turn Developer Mode off to show it on this host.

## Design adjudication

- **Design A (LD2: lstat, then exclusive open, fail closed): sound, and the best that Node offers on Windows.** lstat never follows the final component. It reports dangling and live symlinks, junctions, hard links and directories as present. `exists()` turns any error other than ENOENT into UNSAFE_PATH, which the `saveCorruptCopy` loop catches (lines 219 to 223), so a failure means no copy rather than a fail-open. On POSIX, open(2) with `O_CREAT|O_EXCL` already refuses a symlink at the name, so the change has no effect there.
- **Temp file plus `fs.linkSync` publish (A2, the shared fix the review and the private advisory proposed): not sound as a closing fix for this site on Windows.** The publish step is safe: linkSync gave EEXIST on dangling and live links. The temp file, however, comes from the same exclusive open, which follows a link planted at the temp name (probe row "design B temp open wx on planted temp link": outside target created). So A2 needs LD2's lstat on its temp name and keeps the same check-to-open window, only moved. On top of that it adds a second name to clean up, a crash state with two links, which `findExistingCopy` skips (`nlink !== 1n`, line 161), and a dependency on hard-link support. The advisory's temp+link proposal is sound only if it is restated as "temp+link with an lstat pre-check on the temp name". Even then it closes nothing more than A, and that should go to the #528 sibling review. The plan already says so.
- **A3 (private `mkdtemp` folder, then create inside): rejected, and slightly worse than the plan says.** The Judge's probe shows the create inside still follows a planted link. The random folder name is on disk before the file open, so a watcher on `.failsafe/risks/` learns it and can plant in the window. Under A and A2 the final or temp name is not on disk until the open creates it.
- **Other primitives**: `renameSync` does not follow, but it replaces whatever is at the name, so it cannot provide exclusivity. `copyFileSync(COPYFILE_EXCL)`, `writeFileSync('wx')`, `UV_FS_O_FILEMAP` and the `\\?\` prefix all follow. A no-follow create needs `FILE_FLAG_OPEN_REPARSE_POINT` with `CREATE_NEW` through a native addon, which is outside a hotfix lane.

## Residual (LD3)

Acceptable for a hotfix. To win the window, a planter must write the link after the lstat and before the open, at a 48-bit random name that is not on disk before the open, within one of three draws. The post-open fstat/lstat identity check still keeps every byte out, so the worst case is an empty file at a path the planter chose. One sentence of the rationale is inaccurate and must be fixed in iteration 2. "such a process can already create that file itself" does not hold for a planter that can write only inside the workspace and points the link outside it: that is a confused-deputy case. The residual remains acceptable on probability and on what can happen (an empty file, no bytes), not on that sentence.

## Audit passes

| Pass | Result |
|---|---|
| Governance health preflight (`governance-health --profile skill-entry`) | all OK |
| Step 0 prior artifact | plan gate found and valid; no `gate_override` event needed |
| Step 0.3 readiness lint | exit 0 |
| Step 0.4 unchanged-plan / 0.5 cycle count | first audit of this plan; no prior VETO |
| Step 0.6 lints | `plan_test_lint`, `plan_text_consistency_lint`, `plan_feature_tdd_lint`: clean. `plan_grep_lint`: 28 citations truth-checked, none failed. `ci_coverage_lint`: one WARN (oss-sast semgrep install), outside this lane's scope. `workspace_fragility_check`: WARN (80 active branches, 3 dirty gate artifacts, pre-anchor ledger chain residuals that governance-health already discloses). WARN-only, see the ruling below |
| Prompt injection (`prompt_injection_canaries`) | exit 0; four WARN hits are `<script` inside code spans of older META_LEDGER entries, not in the plan |
| Version applicability | `change_class: hotfix`; no version change planned |
| Security L3 / OWASP | no auth, secrets or deserialization. A04: fail-closed is confirmed (UNSAFE_PATH caught, no copy). No violation |
| Ghost UI / Live progress | not applicable (no UI) |
| Section 4 Razor | `riskDocument.ts` is 249 lines at `0debfad1` (`grep -c ''`; 8381 bytes, LF in the index). One added line makes 250, which is inside the limit of 250 physical lines (ARCHITECTURE_PLAN line 107: "enforce 250 physical lines"; repository usage "keep both files <=250L"). `writeFresh` goes from 25 to 26 lines (limit 40); nesting is unchanged; no nested ternary. The docstring rewrite stays one line. OK, with no margin left |
| Self-application (`originating_remediation` set) | the plan introduces no discipline beyond the fix; nothing to apply |
| Test functionality | U1 to U6 all call `saveCorruptCopy` and assert its return value, bytes, link state and outside targets: functional, none presence-only. **Baseline claim of U5 false (ground 1)** |
| Dependency | none added |
| Macro architecture | one-line change inside the module; no new boundary |
| Feature Test Coverage | FX972 row names a new test path and a behavioural descriptor. FX972 is referenced in `docs/FEATURE_INDEX.md`. OK |
| Infrastructure alignment | all 29 `git show 0debfad1:... \| grep` citations reproduce exactly (Judge's runner, bash). `exists()` throw at line 44 confirmed. `test/suite/index.ts` glob, `test:runner-coverage`, `test:node` and `test:all` scripts, `CHANGELOG.md` `[Unreleased]`/`### Fixed`: all present. Patching `fs` on the module object reaches riskDocument because the compiled `__importStar` binds getters, and T19 (d) depends on the same mechanism |
| Filter-stage ordering | `saveCorruptCopy`: reuse scan, then draw, then lstat, then exclusive open, then identity check, then write. No stage runs before its precondition |
| Orphan | the new test file is picked up by the `**/*.test.js` glob and must be claimed by `test:runner-coverage` (listed in CI Commands) |
| Workflows | no `.github/workflows` change planned (exclusions, LD8) |
| Definition of Done / CI Commands | concrete and runnable. D4 must be restated after ground 1 |

## Rulings requested by the implementer

- **workspace_fragility WARN**: WARN-only by the skill's contract. The signals belong to the repository, not to this lane, and governance-health reports the ledger residuals as disclosed. Recording it in this report is enough; no event or override is needed.
- **No research gate in the session**: qor-audit's Step 0 checks only for the plan artifact, which is present and valid. Research is not a precondition of the audit, so no `gate_override` event was owed and none is emitted.

## Required next action (Governor, plan text; re-run /qor-audit)

1. U5: either restate it as red at the baseline, giving the reason (no pre-open lstat exists, so the seam fires after the open has created a regular file), or move the planting to a point that also exists at the baseline. Keep the per-platform assertion on the outside target. Align D4.
2. Add a junction test (for example U7: a junction at draw 1 pointing at an absent folder outside; returns draw 2; the target is not created; the entry at draw 1 is still a link). Mark it as running without symlink privilege on Windows (red at the baseline there; the Judge's J1 shows it). Restate the `limitations` boundary and F1, and the CHANGELOG line if it names only symlinks, so they say the planted link can be a junction, which needs no privilege.
3. LD3: replace "such a process can already create that file itself" with the actual grounds: a name that cannot be predicted and is not on disk before the open, and an outcome of an empty file only.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Evidence added by the Judge

`judge-probe-extra.cjs` / `.out.txt`, `judge-proto-tests.cjs`, `judge-proto-tests-0debfad1.out.txt`, `judge-proto-tests-with-LD2.out.txt`. `judge-proto-tests.cjs` takes one argument, a folder holding a `riskDocument.js` (compiled) and its `riskStoreError.js`.
