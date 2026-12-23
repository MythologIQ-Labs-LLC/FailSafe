# Plan: one written order for the release seal, and a tag command that refuses any other

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2
**Risk Grade**: L2
**Baseline**: `9736a2cc` (head of PR #764, not yet on main; it has to be merged first)
**Branch**: `fix/seal-709`

No product code, script, test or document is changed until this plan has a PASS.

**boundaries**:
- limitations: rehearsed on Linux in a throwaway clone, from commit 9736a2cc; not run: the G4 checkpoint and its release verification (needs the owner's key), hosted CI and the rule suite, all PowerShell scripts, a build of the packages, the gate files of a real session, the full test suite, Windows
- non_goals: sealing, raising, tagging or releasing 6.1.0; the no-bump, no-tag seal of #705; the embedded-runtime block (#463); the Voice Pack key (#732); the scope of 6.1.0 (#679)
- exclusions: no workflow, `package.json`, lock file, ledger, gate or frozen skill copy is touched; no new dependency; nothing in the installed extension changes

## Open Questions

None. What the owner has to decide is listed under "Left open".

## Changes since iteration 1

The independent audit refused iteration 1 with three binding findings. All three were right and are fixed. Rehearsal and output of this iteration: `/tmp/lanes/seal-709/iter2/`.

- **V1, the check accepted a later merge.** The check now also refuses unless `git rev-list --merges <S>..HEAD` prints only HEAD (one line). Both cases of the audit are tests, and both are refused on the real tree (`out/06.txt`). The document tells the maintainer to check out M itself, which works after `main` has moved on.
- **V2, the list of documents was incomplete.** The new section has a table of every document that names the release, what in it changes and which check sees it. The currency check and the documentation and governance tests now belong to step 3 and have to pass on S. Steps 2 to 4 were run again: with the old list the currency check gives 2 errors and FX1003 fails; with the new list both pass, and so does what FailSafe's CI runs on that commit and can run here (`out/07.txt`), except the known Voice Pack key.
- **V3, two frozen steps under this order.** Step 4.7.5 runs before S and not again. Step 7.4 uses `ssdf_governance_emit.py` (#699). The rehearsal had S, the seal, the merge and the tag on four UTC days; Step 4.7.5 repeated on the day of the seal is refused, as the audit said. After S the frozen steps can also change the feature index and `docs/PROCESS_SHADOW_GENOME.md`, neither of which is a governance path; the document says so.
- **N1 to N7: all taken.** N1 full clone with a remote `origin`, and a hint in the message. N2 the line in `CLAUDE.md`; the frozen `.gemini` copy stays, as the `.claude` copy does. N3 a tag after a break-glass push. N4 Step 9.6 option 3. N5 the longer list of what the check does not see. N6 and N7 are corrected below.
- **Own finding:** one deliberate fault (the extension tree test left out) survived iteration 1's tests, because a second test in the code catches the same file. The test now asks for the exact reason.

## What goes wrong today

Rehearsal of iteration 1: `/tmp/lanes/seal-709/` (scripts in `steps/`, output in `out/`). Four texts give three different orders.

- **F1 Frozen `/qor-substantiate`.** Step 7.5 looks for a manifest in the repository root and stops with "no supported version manifest". Step 9.5.5 then has no version. Given one by hand, it tags the seal record, not the merge commit (`out/04.txt` D). Step 9.7 waits for a workflow `ci.yml` that is not here. For a feature release Step 7.7.5 also stops (`out/02.txt`).
- **F2 `/qor-repo-release`, all copies** (`.claude`, `.agents`, `.gemini`)**.** Seal first, then bump, then tag on the release branch, then push. The bump voids the seal.
- **F3 `RELEASE_INTEGRATION_PATH.md`.** Bump in the release branch, audit, seal, merge, tag on the merge commit. v6.0.13 was made this way (#967 to #969) and it works for 6.1.0 too. But it says nothing about the bump, or about which frozen steps it replaces.
- **F4 Nothing notices a wrong order.** `release-gate.cjs --tag` wrote the tag in every wrong case tried: no seal at all, bump after the seal, main moved after the seal, squash merge, lock raised but not committed. After a merge the ancestor test of `release.yml` accepts those tags, and it also accepts a tag on the seal record.
- **F5 The version tool is right only once.** `version_applicability_nested.py` (#701) answers 6.1.0 before the bump and 6.2.0, exit 0, after it.
- **F6 Traps in the frozen steps.** `git add -A` leaves out a new plan, because `.failsafe/` is ignored. `seal_stage` fails on a new gate folder. `seal_entry_check` cannot read this ledger. `dist_compile` has nothing to compile here and rewrites the installed Qor-logic package: the rehearsal's first run did that to the shared copy on the planning machine (20 files lost, 7 changed); it was restored from its wheel, and all 812 file hashes match again (iteration 2 used only its own copy).

## Locked Decisions

- **LD1 One order, in the document that already holds it.** `RELEASE_INTEGRATION_PATH.md` gets the section "Order of a release seal": nine steps, who does each, how a wrong order shows, the documents of the version step with their checks, what may change after S, the form of the seal entry, and the frozen steps it replaces or moves and why. `AGENTS.md`, `CLAUDE.md` and FailSafe's own skill copy in `.agents` point to it. The frozen copies in `.claude` and `.gemini` stay as they are; both instruction files say that the order wins.
- **LD2 The bump is made with `--bump`, before the audited commit.** The frozen bump function, given the nested folder, writes the same bytes (`out/03.txt`). The #701 tool's answer from before the bump is kept as evidence and is the target. This is the link to #701 that #709 asks for.
- **LD3 The release plan is `change_class: governance`,** as in the v6.0.12 plan (audited in #919). The v6.0.13 plan says "governance and release" in free text, which the frozen parser refuses; its gate file says `governance` (#967). The release plan changes version and release text; every product change has its own plan and class. So the frozen bump and tag steps do not apply, and no exception to the frozen skill is needed. #709 speaks of a release-class seal, and a comment on #705 forbids relabelling its hotfix. This does not relabel any product change; the iteration 1 audit accepted it. The frozen tools call the class non-release, so the version is judged by step 1, the audit and the owner, and the tag message does not carry the seal hash. The document says both.
- **LD4 A check is needed (F4).** `release-gate.cjs --tag` refuses unless HEAD has no changed tracked file, holds a seal entry for this version, still has the sealed extension tree, changed only governance paths since the sealed commit, is a merge commit with exactly the tree of the merged branch, is the only merge since the sealed commit, and is on `origin/main`. `--sealed` runs the same check without writing a tag, so the result can be shown before the owner's GO. The tag is made in the repository that was checked; today it is made in the current folder's repository.
- **LD5 Where the check stays out.** Not in `--preflight` or the `[RELEASE]` commit hook: both run before there can be a seal. Not in `release.yml`: the owner's decision.
- **LD6 Seal entry.** The title ends with `(vX.Y.Z release)`, and two lines name the sealed commit and extension tree. #968 has the same facts in running text. With only that wording adapted, the check accepts the real v6.0.13 merge commit, and refuses its sealed commit, seal record and branch head, and both v6.0.12 tag commits, which were pushed straight to main (`iter2/out/05.txt`).

## Phase 1: check and document

### Affected Files

- `FailSafe/extension/scripts/lib/release-seal-check.cjs` - NEW, 74 lines, reads git only
- `FailSafe/extension/scripts/release-gate.cjs` - `--sealed`, and the check before `--tag`; 181 to 187 lines, and one nesting level less in this block
- `FailSafe/extension/src/test/scripts/releaseSeal.test.cjs` - NEW, seven tests in temporary repositories, 176 lines
- `docs/releases/RELEASE_INTEGRATION_PATH.md` - the new section
- `AGENTS.md` and `CLAUDE.md` - one line each; `.agents/skills/qor-repo-release/SKILL.md` - one short section at the top
- `docs/FEATURE_INDEX.md` - FX280 (note) and FX281

### Changes

- A maintainer who runs `npm run release:tag` in the wrong place gets the reason and the name of the section instead of a tag. In the right place the tag is the same as today. Users of the extension see nothing.

### Unit Tests

All seven fail on today's code and pass with the patch (`iter2/out/red.txt`, `green.txt`). As written they fail today for one reason: the new library file is missing. With an empty stand-in for that file, and the command started inside the repository, tests 2 to 7 fail because today's `--tag` writes the tag, and test 1 because there is no `--sealed`. Against iteration 1's code exactly the two new tests fail. Each of fourteen deliberate faults in the new code fails at least one test (`mutations.txt`).

- the merge commit of a sealed branch passes `--sealed`, which writes no tag; `--tag` then tags exactly that commit, also when started from another folder
- a release without its own seal is refused before and after the merge, although the ledger has another plan's seal
- a changed `package.json` or `release.yml` after the seal is refused; a changed file under `docs/releases/` is not
- the seal record itself, a squash merge and a merge onto a moved main are refused
- a later merge that changes only governance records is refused, and M itself can still be tagged afterwards (V1, case A)
- `main` merged into the sealed branch is refused, and passes after a new seal (V1, case B)
- a merge that is not on `origin/main`, a changed tracked file, a false tree, a malformed and an unknown sealed commit are refused

## The procedure in short

- **Must be true before step 1:** PR #764 and everything else meant for 6.1.0 is merged. Since #1199, twelve implementations are recorded as not sealed (#1211 to #1264); each has its audit PASS, and the release audit lists them, as for v6.0.13. The runtime block and the missing Voice Pack key are resolved: with 6.1.0 set, `validate-vsix.cjs --source-only` stops at "approved public key missing".
- **Owner's explicit go:** the start of the release (scope and version), the G4 checkpoint, the merge of the release pull request, the release GO before the tag and its push, the approval of the `production` environment.
- **If a check fails:** no tag. Correct it, commit a new S, audit and seal again. A tag that was pushed is never moved.

## Left open

- **#709** can close when this is merged. The real 6.1.0 seal is the first use, not part of the fix. One sentence for the owner then: a FailSafe release has no release-class seal; its release plan is `governance`, and the version is raised before the audit.
- **Known gaps of the check:** the chain itself, whether the audit was real, a change made and undone between S and H, a changed decision file that the seal cites, a rewritten checkpoint, the G4 witness, the rule suite, an edit hidden by `assume-unchanged`, a stale `origin/main`. The document lists them; its manual checks 1 to 7 cover the changes between S and H, the decision file, the checkpoint and the witness.
- **After a seal on a later day than S,** the frozen read-only cross-check calls the governance index older than the seal until the post-publication record. FailSafe's own currency check passes.
- **Seen, not changed:** `check-ledger-anchor.cjs` loses its last lines when its output is piped; its exit code is right.
- **Owner, workflows:** should `release.yml` refuse a tag without a seal, or a tag that is not a merge commit? Today it does neither. A pushed tag is also checked with the category "none", so the size of the version step is not judged.
- **Owner, other:** a rule that protects `v*` tags; whether the "carry" of the held #695 change needs more than its changelog entry (the decision behind it, OD-695-D1, ended on 2026-12-17); whether 6.0.14 comes first (#679, 2026-12-10).

## Feature Inventory Touches

- FX281 (`docs/FEATURE_INDEX.md`): the new test file and one sentence. FX280: its note no longer says "not code". No new row. `ARCHITECTURE_INDEX.md` lists `docs/releases/**` already; `docs/BACKLOG.md` and the changelogs need no line, because nothing in the installed extension changes.

## Definition of Done

### Deliverable: release order and tag check

- **D1**: one document gives the order; a tag outside that order is refused locally with a reason; the nine steps were run from start to tag with the change in place and the checks of step 3 on S (`iter2/out/06.txt`, `07.txt`); K, hosted CI and the pushes were left out.
- **D2**: one new flag and stricter `--tag`; `--preflight` and `--bump` behave as today.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge.
- **D4**: all commands below pass. The change is `/tmp/lanes/seal-709/iter2/full.patch` (sha256 `e06c992790b18d134f30b1120658e4badb5ad654bcf7551ae699e31864e240ba`), which applies cleanly on `9736a2cc`.

## CI Commands

- `cd FailSafe/extension && node --test src/test/scripts/releaseSeal.test.cjs src/test/scripts/releaseGate.test.cjs src/test/scripts/releaseGateVersions.test.cjs` - release check
- `cd FailSafe/extension && npx tsc -p ./ && npx mocha --ui tdd --exit out/test/scripts/release-gate.test.js` - release check, TypeScript suite
- `cd FailSafe/extension && node --test src/test/docs/*.test.cjs src/test/governance/*.test.cjs` - documentation and governance checks
