# Plan: one written order for the release seal, and a tag command that refuses any other

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `9736a2cc` (head of PR #764, not yet on main; it has to be merged first)
**Branch**: `fix/seal-709`

No product code, script, test or document is changed until this plan has a PASS.

**boundaries**:
- limitations: rehearsed on Linux in a throwaway clone, from commit 9736a2cc; not run: the G4 checkpoint and its release verification (needs the owner's key), hosted CI and the rule suite, `tools/validate-release-version.ps1` (no PowerShell here), a build of the packages, Windows
- non_goals: sealing, raising, tagging or releasing 6.1.0; the no-bump, no-tag seal of #705; the embedded-runtime block (#463); the Voice Pack key (#732); the scope of 6.1.0 (#679)
- exclusions: no workflow, `package.json`, lock file, ledger, gate or frozen skill copy is touched; no new dependency; nothing in the installed extension changes

## Open Questions

None. What the owner has to decide is listed under "Left open".

## What goes wrong today

Rehearsal: `/tmp/lanes/seal-709/` (scripts in `steps/`, output in `out/`). Four texts give three different orders.

- **F1 Frozen `/qor-substantiate`.** Step 7.5 looks for a manifest in the repository root and stops with "no supported version manifest". Step 9.5.5 then has no version. Given one by hand, it tags the seal record, not the merge commit (`out/04.txt` D). Step 9.7 waits for a workflow `ci.yml` that is not here. For a feature release Step 7.7.5 also stops (`out/02.txt`).
- **F2 `/qor-repo-release`, all three copies.** Seal first, then bump, then tag on the release branch, then push. The bump voids the seal.
- **F3 `RELEASE_INTEGRATION_PATH.md`.** Bump in the release branch, audit, seal, merge, tag on the merge commit. v6.0.13 was made this way (#967 to #969) and it works for 6.1.0 too. But it says nothing about the bump, or about which frozen steps it replaces.
- **F4 Nothing notices a wrong order.** `release-gate.cjs --tag` wrote the tag in every wrong case tried: no seal at all, bump after the seal, main moved after the seal, squash merge, lock raised but not committed. After a merge the ancestor test of `release.yml` accepts those tags, and it also accepts a tag on the seal record.
- **F5 The version tool is right only once.** `version_applicability_nested.py` (#701) answers 6.1.0 before the bump and 6.2.0, exit 0, after it.
- **F6 Traps in the frozen steps.** `git add -A` leaves out a new plan, because `.failsafe/` is ignored. `seal_stage` fails on a new gate folder. `seal_entry_check` cannot read this ledger. `dist_compile` has nothing to compile here and rewrites the installed Qor-logic package: the rehearsal's first run did that to the shared copy on the planning machine (20 files lost, 7 changed); it was restored from its wheel, and all 807 file hashes match again.

## Locked Decisions

- **LD1 One order, in the document that already holds it.** `RELEASE_INTEGRATION_PATH.md` gets the section "Order of a release seal": nine steps, who does each, how a wrong order shows, the form of the seal entry, and the frozen steps it replaces and why. `AGENTS.md` and FailSafe's own skill copy in `.agents` point to it. The two frozen copies stay as they are; `AGENTS.md` says that the order wins.
- **LD2 The bump is made with `--bump`, before the audited commit.** The frozen bump function, given the nested folder, writes the same bytes (`out/03.txt`). The #701 tool's answer from before the bump is kept as evidence and is the target. This is the link to #701 that #709 asks for.
- **LD3 The release plan is `change_class: governance`,** as for v6.0.12 and v6.0.13 (audited in #919 and #967). It changes version and release text; every product change has its own plan and class. So the frozen bump and tag steps do not apply, and no exception to the frozen skill is needed. #709 speaks of a release-class seal, and a comment on #705 forbids relabelling its hotfix. This does not relabel any product change, but the audit should judge it.
- **LD4 A check is needed (F4).** `release-gate.cjs --tag` refuses unless HEAD has no changed tracked file, holds a seal entry for this version, still has the sealed extension tree, changed only governance paths since the sealed commit, is a merge commit with exactly the tree of the merged branch, and is on `origin/main`. `--sealed` runs the same check without writing a tag, so the result can be shown before the owner's GO. The tag is made in the repository that was checked; today it is made in the current folder's repository.
- **LD5 Where the check stays out.** Not in `--preflight` or the `[RELEASE]` commit hook: both run before there can be a seal. Not in `release.yml`: the owner's decision.
- **LD6 Seal entry.** The title ends with `(vX.Y.Z release)`, and two lines name the sealed commit and extension tree. #968 has the same facts in running text. With only that wording adapted, the check accepts the real v6.0.13 merge commit, and refuses its sealed commit, seal record and branch head, and both v6.0.12 tag commits, which were pushed straight to main (`out/05.txt`).

## Phase 1: check and document

### Affected Files

- `FailSafe/extension/scripts/lib/release-seal-check.cjs` - NEW, 72 lines, reads git only
- `FailSafe/extension/scripts/release-gate.cjs` - `--sealed`, and the check before `--tag`; 181 to 189 lines
- `FailSafe/extension/src/test/scripts/releaseSeal.test.cjs` - NEW, five tests in temporary repositories
- `docs/releases/RELEASE_INTEGRATION_PATH.md` - the new section
- `AGENTS.md` - one line; `.agents/skills/qor-repo-release/SKILL.md` - one short section at the top
- `docs/FEATURE_INDEX.md` - FX280 (note) and FX281

### Changes

- A maintainer who runs `npm run release:tag` in the wrong place gets the reason and the name of the section instead of a tag. In the right place the tag is the same as today. Users of the extension see nothing.

### Unit Tests

All five fail on today's code and pass with the patch (`out/red.txt`, `out/green.txt`). Each of eleven deliberate faults in the new code fails at least one (`out/mutations.txt`).

- the merge commit of a sealed branch passes `--sealed`, which writes no tag; `--tag` then tags exactly that commit, also when started from another folder
- a release without its own seal is refused before and after the merge, although the ledger has another plan's seal
- a changed `package.json` or `release.yml` after the seal is refused; a changed file under `docs/releases/` is not
- the seal record itself, a squash merge and a merge onto a moved main are refused
- a merge that is not on `origin/main`, a changed tracked file, a false tree, a malformed and an unknown sealed commit are refused

## The procedure in short

- **Must be true before step 1:** PR #764 and everything else meant for 6.1.0 is merged. Since #1199, twelve implementations are recorded as not sealed (#1211 to #1264); each has its audit PASS, and the release audit lists them, as for v6.0.13. The runtime block and the missing Voice Pack key are resolved: with 6.1.0 set, `validate-vsix.cjs --source-only` stops at "approved public key missing".
- **Owner's explicit go:** the start of the release (scope and version), the G4 checkpoint, the merge of the release pull request, the release GO before the tag and its push, the approval of the `production` environment.
- **If a check fails:** no tag. Correct it, commit a new S, audit and seal again. A tag that was pushed is never moved.

## Left open

- **#709** can close when this is merged and the audit accepts LD3. The real 6.1.0 seal is the first use, not part of the fix.
- **Known gaps of the check:** the chain itself, a change made and undone between S and H, the G4 witness, the rule suite, a stale `origin/main`. The document names the manual check for the first four.
- **Seen, not changed:** `check-ledger-anchor.cjs` loses its last lines when its output is piped; its exit code is right.
- **Owner, workflows:** should `release.yml` refuse a tag without a seal, or a tag that is not a merge commit? Today it does neither. A pushed tag is also checked with the category "none", so the size of the version step is not judged.
- **Owner, other:** a rule that protects `v*` tags; whether the "carry" of the held #695 change needs more than its changelog entry (the decision behind it, OD-695-D1, ended on 2026-12-17); whether 6.0.14 comes first (#679, 2026-12-10).

## Feature Inventory Touches

- FX281 (`docs/FEATURE_INDEX.md`): the new test file and one sentence. FX280: its note no longer says "not code". No new row. `ARCHITECTURE_INDEX.md` lists `docs/releases/**` already; `docs/BACKLOG.md` and the changelogs need no line, because nothing in the installed extension changes.

## Definition of Done

### Deliverable: release order and tag check

- **D1**: one document gives the order; a tag outside that order is refused locally with a reason; the nine steps were run once from start to tag with the change in place (`out/06.txt`).
- **D2**: one new flag and stricter `--tag`; `--preflight` and `--bump` behave as today.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge.
- **D4**: all commands below pass. The change is `/tmp/lanes/seal-709/proto/full.patch` (sha256 `91c3a40b693eec15e8330f8752c5b9e3bd8fadfea1ae7b59cfc884941c4ca049`), which applies cleanly on `9736a2cc`.

## CI Commands

- `cd FailSafe/extension && node --test src/test/scripts/releaseSeal.test.cjs src/test/scripts/releaseGate.test.cjs src/test/scripts/releaseGateVersions.test.cjs` - release check
- `cd FailSafe/extension && npx tsc -p ./ && npx mocha --ui tdd --exit out/test/scripts/release-gate.test.js` - release check, TypeScript suite
- `cd FailSafe/extension && node --test src/test/docs/*.test.cjs` - documentation checks
