# AUDIT REPORT - plan-seal-709 (iteration 1)

**Tribunal Date**: 2026-12-23T04:14Z (UTC)
**Target**: `.failsafe/governance/plans/plan-seal-709.md`, sha256 `50a72db926fb5d03d9f0a72254ba884e631cfd800754730edeadd221ca27a04e`
**Prototype**: `/tmp/lanes/seal-709/proto/full.patch`, sha256 `91c3a40b693eec15e8330f8752c5b9e3bd8fadfea1ae7b59cfc884941c4ca049`
**Baseline**: `9736a2cc78548b2631885e54a22f2f2eb68f2b15`
**Risk Grade**: L2 (release tooling and release procedure; nothing in the installed extension)
**Auditor**: a fresh-context AI subagent that wrote none of the plan; no person reviewed it
**Human oversight**: none in this audit; the owner has not seen this report

## VERDICT: VETO

## Summary

The faults are real, the direction is right and LD3 is acceptable. Three things have to be corrected before implementation.
The new check does what the title says it does not: it tags a commit that is not the merge commit of the sealed release.
The written order, followed to the letter, makes a release commit that FailSafe's own CI test refuses.
And it keeps two frozen steps in force that fail, or that void the seal under this very order.
All three have small fixes.

## Checks run (own copies under /tmp/judge/seal-709/, no key used, no push, tags only in throwaway clones)

- Patch applies on the baseline. `releaseSeal`, `releaseGate`, `releaseGateVersions`: 21 pass, 0 fail. `tsc` clean. Mocha `release-gate.test.js`: 11 pass. `src/test/docs/*.test.cjs`: 152 pass, 0 fail.
- The new test file on today's code: 5 of 5 fail.
- Plan lints (iteration status, test, enumeration, grep, feature TDD): exit 0.
- Attacks on the check: later merges, updated branch, shallow (depth 1, 2, 50), full and single-branch clones, detached HEAD, linked worktree, other remote name, CRLF ledger, re-seal, fast-forward, hidden index flag, untracked file, rewritten checkpoint.
- Checkout with `core.autocrlf=true`: no changed tracked file, so the clean-tree test does not refuse a Windows checkout for line endings.
- Steps 2 to 9 of the written order on the real tree for 6.1.0, then FailSafe's own release-marker and documentation tests.
- Frozen 0.176.1 text of `/qor-substantiate` read step by step; Steps 4.7.5 and 7.4 run.
- History: ledger #919, #922, #925, #967, #968, #969; tag objects and parents of v6.0.12 and v6.0.13. For v6.0.13, `git rev-list --merges S..M` prints exactly M.
- F1 to F6 agree with the frozen text, the code and the author's output. The twelve unsealed implementations are in the ledger. The shared qor-logic files match the wheel's RECORD (812 files, 0 differ).
- `release.yml`, `--preflight` and `--bump` are not changed by the patch.

## Binding findings

**V1 (high, blocks): the check accepts, and `--tag` tags, commits that are not the merge commit of the sealed release.**
- Case A. The release is merged as M. Before the owner's GO, another pull request that changes only governance paths (a ledger entry, a plan) is merged as M2. On an up-to-date main, `--sealed` prints "[PASS] HEAD is the merge commit of the sealed release v6.1.0" and `--tag` puts the tag on M2. Reproduced on the real tree: M `d794e3d7`, tag on `21a8f80d`. `RELEASE_INTEGRATION_PATH.md` step 5 says that the tag is on M. Pull requests of this kind are ordinary here (#676 was one), and the wait for the owner's GO is exactly the window.
- Case B. main moves after S by a governance-only change, main is merged into the release branch (GitHub's "Update branch") and nothing is sealed again. `--sealed` passes. The document's own check 1 (`git rev-list --merges S..H` prints nothing) and step 7 of the new order call this a void seal.
- The plan does not list either as a known gap, and the new section says that `--sealed` refuses.
- Smallest fix: before the `origin/main` test, refuse unless `git rev-list --merges <sealed commit>..HEAD` prints HEAD and nothing else. One line. Tried: both cases are refused, the five planned tests and every correct case above still pass, and v6.0.13 satisfies it.
- Add both cases as tests. The eleven mutations could not show this gap.

**V2 (high, blocks): the list of files in step 3 is incomplete, and FailSafe's own CI refuses the result.**
- Followed as written, `--preflight` passes, but `node FailSafe/extension/scripts/check-governance-currency.cjs --repo-root . --enforce` exits 1: FC002 `docs/SYSTEM_STATE.md` and FC003 `docs/ARCHITECTURE_PLAN.md` still say 6.0.13; warning FC005 for the first line of `docs/FEATURE_INDEX.md`.
- The test `#722: the checked-out repository has no current-release marker error` fails. `repo-standards-enforcement.yml` runs it on every release pull request.
- `docs/ARCHITECTURE_PLAN.md` is not a governance path, so correcting it after S voids the seal: the omission costs a second audit and seal.
- A new "What's New" section also moves the README lines cited in `docs/architecture/integrations/marketplace.md` and `shield-receipts.md`; test FX1003 fails until they are corrected. The v6.0.13 plan listed SYSTEM_STATE and two such citations. The new list has neither.
- The rehearsal ran neither check, so D1 ("the nine steps were run once") does not show it.
- Smallest fix: name the three files and the citations in step 3, and make `check-governance-currency.cjs --enforce` and `node --test src/test/docs/*.test.cjs` part of step 3, before S. Rehearse steps 2 to 4 again with them.

**V3 (medium, blocks): "All other steps stay" is not true under this order and class.**
- Step 4.7.5 writes the seal date into `docs/GOVERNANCE_INDEX.md` during substantiation, so after S, and stages it with the seal. It is not a governance path. With a seal one UTC day after S, `--sealed` refuses R and M ("1 other file(s) changed after the seal"), and the document's own rule voids the seal. The rehearsal ran on one day, so it did not see this.
- Step 7.4 refuses `--change-class governance` (exit 2, invalid choice). LD3 makes this step fail. The repository already has the answer, `tools/governance/ssdf_governance_emit.py` (#699), but the plan and the section do not name it. The rehearsal called the frozen tool with `feature` instead and does not say that this differs from the plan's class.
- Smallest fix: one sentence for each. Step 4.7.5 is run, and its result committed, before S, and nothing outside the governance paths is committed after S. Step 7.4 uses the #699 tool.

## Non-binding findings

- N1: a clone of depth 1 or 2 refuses a correct M with "the sealed commit is not part of HEAD"; a remote with another name says "not on origin/main". Safe, but misleading. Step 8 should say "a full clone whose remote is `origin`".
- N2: `CLAUDE.md`, the instruction file for Claude Code sessions, names neither `AGENTS.md` nor the new section. Add the same line there. `.gemini/commands` has the old order too.
- N3: the break-glass path of the same document (direct push to main) can never pass `--tag`. Say that such a tag is made by hand under the written owner authorization.
- N4: Step 9.6 option 3 (local merge to main) is also replaced by step 7; name it in the list.
- N5: the list "What `--sealed` does not see" leaves out a changed decision file that the seal cites by SHA-256 (excluded by the document, accepted by the check) and an edit hidden by `assume-unchanged`. An existing checkpoint rewritten after S passes too; "the G4 witness" covers it only loosely.
- N6: on today's code all five tests fail for one reason, the missing library file, not because a wrong tag is made. The mutations carry the proof; say so.
- N7: LD3 says "as for v6.0.12 and v6.0.13". The v6.0.12 plan has the canonical header. The v6.0.13 plan says "Change class: governance and release" in free text, which the frozen parser refuses; its gate file says `governance`. State it exactly.

## The questions put to this audit

- **LD3 (`change_class: governance`)**: accepted for the release plan. Two owner-authorized releases were sealed so, the frozen tools know the class, and no product change is relabelled. Conditions: V3 (Step 7.4) is corrected, and the text says that the frozen tool calls the class "non-release", so the version is judged only by step 1, the audit and the owner, and the tag message no longer carries the seal hash (as for v6.0.13).
- **Correct releases refused**: apart from N1 and N3, none found. Hotfix and re-seal work. A prerelease was judged by reading only: the text match accepts it, `--bump` does not make one.
- **Hidden owner decision**: none that blocks. #709 asked how a release-class seal records an outside bump; this plan answers that there is no release-class seal. That is stated openly. Name it as one sentence for the owner when #709 is closed.
- **`release.yml`**: unchanged; that it still accepts a tag on the seal record is stated.

## Conditions for the implementation

1. The corrected plan gets a new audit before any file changes.
2. The check stays one read-only library under 250 lines, functions under 40.
3. Ledger entries and the feature-index wording are settled at integration.

## Not run

Hosted CI, the full suite, a package build, PowerShell scripts, Windows, the G4 checkpoint and its release verification, `dist_compile`, `npm install` for the lock (its two lines were edited by hand).

## Disposition

VETO, iteration 1. Back to `/qor-plan` for V1, V2 and V3. Nothing was implemented, sealed, posted or tagged in a shared repository.
