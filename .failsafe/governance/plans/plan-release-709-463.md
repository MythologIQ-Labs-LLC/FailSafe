# Plan: the release check covers the lock file, and the changelogs name the merged work

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L2
**Baseline**: `main@fad6546e`
**Branch**: `fix/release-709-463`

No product code, test or changelog line is changed until this plan has a PASS.

**boundaries**:
- limitations: the check reads the working folder, not the commit: whoever raises the lock but commits only `package.json` still passes the commit hook and `--tag`; only the npm version on the planning machine (10.9.9) was tried; no VSIX is packaged and no installed host is run
- non_goals: the audited release seal of #709 (who tags, which version, the carry-forward proof); a governed bump; the missing licence texts in the runtime (#463); signing; a Voice Pack publisher key; writing the `[6.1.0]` section
- exclusions: no version bump, tag or publication now; `package.json`, `package-lock.json`, `runtime-lock.json`, `build-runtime.cjs`, `THIRD_PARTY_NOTICES.md` and all workflows are not touched; no frozen skill copy is touched; no download; no new dependency

## Open Questions

None. What the owner has to decide is listed under "Left open".

## Changes since iteration 2

The audit of iteration 2 (VETO) had one binding finding, in one changelog line. Only the two changelogs, `docs/BACKLOG.md` and this plan change. The release check, its tests, the skill text, the index row and the first backlog item are byte-identical to iteration 2.

- **G1**: @hono/node-server 2.1.8 moves into the entry for security updates, with its four advisories, and its own entry is gone. FailSafe 6.0.13 had 2.1.5 (compared in both lock files).
- **N1**: a review note stays "when the view updates itself", not "when the page refreshes", because reloading the page loses it.
- **N2**: ws gets its five advisories (from `.failsafe/governance/evidence/issue-695-ws/`), hono and cross-spawn one more each, and the entry says "among others". GHSA-h25j-2p75-qj33 is left out on purpose: that hono fault came with 4.13.16, and 6.0.13 had 4.13.13.
- **N3**: confirmed in the code and by a run, LD7. It becomes a second BACKLOG item.

## Changes since iteration 1

- **F1**: the edit to `.claude/skills/qor-repo-release/SKILL.md` is gone (LD4).
- **F2**: `--bump` no longer writes the lock. #709 is quoted in LD2.
- **F3**: the backup entry is limited to files an earlier install recorded and says what happens to others. The behaviour is a new BACKLOG item (LD6).
- **F4**: the Python sentence is limited to running Qor-logic and names the installs that still use the user's Python. The `PATH` change has its own entry.
- **F5**: the runtime limitation uses the audit's wording: every package is refused, and three things have to be added.
- **F6**: the missing publisher key is named as a second release block, here and in the changelog. The entry says that the key has to be inside the installed version and the pack published for that same version.
- **F7**: cross-spawn, hono and glob are marked as security fixes next to ws, with advisory numbers and without a claim that FailSafe was open to them. @hono/node-server was missed there; iteration 3 adds it.
- **F8**: the runtime licence phase has left this plan. It is a draft outside the repository, on hold until the owner approves its download: `/tmp/lanes/release-709-463/phase2-licences-draft.md`. FX1013 is not touched.
- **N1** is in the boundaries and D1. **N2** is taken. **N3** and **N4** are under "Left open". **N5**: #682 stays out, its effect is internal.
- New entries go into the existing `### Fixed`, so the release notes parser accepts the section.

## Locked Decisions

- **LD1 Lock check.** The local release check gets one more line, `manifest-versions`: `package.json`, the lock's own `version` and the lock's `packages[""].version` must all equal the release version. Today a stale, broken, missing or rootless lock passes (`repro-709.out`; this and the other files named here are in `/tmp/lanes/release-709-463/`). A stale lock is refused with the command that fixes it: `npm install --package-lock-only --ignore-scripts`. On copies of the real files, offline, it changed exactly the two version lines, also when only one of the two was old (`iter2/bump-real.txt`). A lock that is missing or cannot be read is refused with "Restore the file from git", because npm would otherwise choose all versions anew. The candidate in #709 (comment of 2026-12-06T00:36Z) found the same gap and the same three fields; it is credited here. Its limits to `lockfileVersion` 3 and stable versions are left out: the three fields decide it, and `tools/validate-release-version.ps1` already checks the version's form.
- **LD2 `--bump` does not write the lock.** #709 (2026-12-06T00:10Z) says "Do not silently add lockfile writes to --bump" and "Govern actual bump transaction and tag separately". `--bump` therefore changes `package.json` exactly as today. It only prints one more line: the lock is unchanged, and which command to run. After a bump the check refuses until that command has run. This is wanted.
- **LD3 Split `preflight`.** The function has 82 lines and the limit is 40, so another check may not simply be added. It is split into `documentChecks` and `backlogChecks`. The eight existing checks keep name, order, result and message: the same as today's code in 260 cases (`diff-preflight.cjs`).
- **LD4 Release skill copies.** There are three. `.claude/skills/qor-repo-release/SKILL.md` (sha256 `32361ed3...`) and `.gemini/commands/qor-repo-release.toml` hold the frozen Qor-logic 0.176.1 text and are not touched; their `git add` line fails here anyway, because the repository root has no `package.json`. `.agents/skills/qor-repo-release/SKILL.md` (sha256 `876b95eb...`) is not a frozen copy: it is FailSafe's own older text with the real paths. It gets the npm command after the bump and the lock on its `git add` line; without that, following it would commit the bump without the lock.
- **LD5 Changelog.** Entries say what the merged code does. Both `[Unreleased]` sections stay identical, as today. The order of headings follows 6.0.12.
- **LD6 Skill overwritten without a backup.** Found by the audit and reproduced with the compiled installer class (`repro-backup.out`): an own, edited skill without an install receipt is replaced, the install reports success and there is no backup. The frozen installer itself also replaces such a file. Fixing it changes what an install writes and asks for, so it is not part of this plan. It becomes a BACKLOG item rated high, which also names four texts that promise a backup of all existing skills.
- **LD7 An installed Voice Pack is never served.** Found by the audit and reproduced with the compiled `ConsoleServer`, `wireVoicePack` and `reprobeAndSet`, and a pack signed with a test key (`iter3/repro-voice-pack.out`). The `/vendor` mount is decided in the constructor, before the pack's path is known. After activation and after an install the path is set, but a file only the pack has gives 404. With the routes set up after the path is known, the same file is served. This is old, no pack can be installed today, and fixing it is not part of this plan. It becomes a BACKLOG item rated medium, to be fixed before the first signed pack.

## Phase 1: release check (#709)

### Affected Files

- `FailSafe/extension/scripts/release-gate.cjs` - `manifestVersions`, `manifestVersionCheck`, `documentChecks`, `backlogChecks`, one more line after `--bump`; 179 to 181 lines
- `FailSafe/extension/src/test/scripts/releaseGateVersions.test.cjs` - NEW, four tests (the existing `releaseGate.test.cjs` is over 250 lines and may not grow)
- `FailSafe/extension/src/test/scripts/release-gate.test.ts` - its valid fixture gets a lock file
- `.agents/skills/qor-repo-release/SKILL.md` - LD4
- `docs/FEATURE_INDEX.md` - FX281

### Changes

- A maintainer sees one more `[PASS]` or `[FAIL]` line. `--preflight`, `--tag` and the `[RELEASE]` commit hook refuse a stale lock and say how to fix it. `--bump` says that the lock is unchanged. Users of the extension see nothing. No workflow calls this script, so CI does not get the check.

### Unit Tests

All four fail on today's code and pass with the patch. Eight deliberate faults in the new code each fail at least one of them (`iter2/mutations.txt`).

- preflight passes when all three fields name the release, and exits 1 with the old version and the npm command in the text for: both lock fields old, only the inner one old, only the outer one old
- a missing, broken, `null` or rootless lock exits 1 with its reason and "Restore the file from git"
- a version that `package.json` does not have fails only `manifest-versions`, also when the lock has it
- `--bump minor` changes `package.json` only, leaves the lock byte for byte, prints the command, and the check then refuses

## Phase 2: changelogs and backlog

### Affected Files

- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - the same text under `[Unreleased]`; the five entries there today stay as they are
- `docs/BACKLOG.md` - LD6 as `B-NEW` and LD7 as `B-NEW2`, until integration gives them numbers

### Changes

**Added**
- FailSafe runs Qor-logic 0.176.1 with a Python runtime that comes with the extension, on all eight supported platforms. To run Qor-logic it no longer uses a Python, pip or Qor-logic installed on your machine, and you no longer need to install Python packages for it first. Other installs, such as Bicameral or the agent-failsafe adapter, still use your own Python and pip. The runtime's files are checked before first use, and there is no fallback to another Python. The Console shows when the runtime is missing, damaged, for another platform or blocked by Windows. `failsafe.qorlogic.pythonPath` is deprecated: it is only read to notice an existing external install (#463).
- FailSafe puts the runtime's `qor-logic` and `qor-python` commands at the front of `PATH` in VS Code terminals. `qor-logic` typed there now runs the bundled version instead of one you installed, unless your shell's own startup files put another first (#463).
- Before FailSafe installs Qor-logic skills again, it backs up the skill files that an earlier Qor-logic install recorded, under `.failsafe/backups/qor-skills/`. **FailSafe: Restore Qor-logic Skills from Backup** puts them back after you confirm. Skill files without such a record are replaced without a backup if they have the same name, so copy your own edits first (#463).

**Fixed** (two entries at the top of the existing heading)
- Failure records (Shadow Genome) are saved again. Every write failed with `no such table: main.soa_ledger`. The database is updated at the next start and keeps its existing records. A record that names a ledger entry which does not exist is refused (#502).
- In Workspace > Delivery, a review note you are typing stays when the view updates itself, and the result of a review shows only on the intent it belongs to (#703).

**Security**
- The Voice Pack installer accepts only a pack signed with FailSafe's publisher key, and the signature and files are checked again whenever the pack's status is read, also after a restart. An unsigned or changed pack is shown as corrupt and is not used, and an older signed pack does not replace an intact newer one. If an install fails, FailSafe keeps the previous pack, puts it back, or tells you where it is. Uninstall refuses a folder that holds files it does not know (#710, #732).

**Changed**
- Release tooling: a platform package built or labelled for another platform is refused (#502), and the local release check refuses when `package-lock.json` does not have the version of `package.json` (#709). This is not part of the installed extension.
- Working on FailSafe needs Node.js 22, and packaging refuses an older version. Users of the extension are not affected (#592).

**Dependencies**
- Updates with security fixes, among others for the advisories named here: ws 8.23.4 (GHSA-37g9-w4hg-h9qr, GHSA-w7p6-25gg-jppr, GHSA-rx28-c24h-x234, GHSA-8862-65x6-997w, GHSA-25qv-j4h4-x525), cross-spawn 7.1.2 (command and argument injection on Windows, GHSA-w3gc-668g-rf8f, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh), hono 4.13.18 (GHSA-92p4-j3wq-jmqx, GHSA-39q9-qp46-w8xg, GHSA-74fm-fwc7-3fwp), @hono/node-server 2.1.8 (GHSA-jpvv-r467-5p4w, GHSA-7v5p-43qr-wch5, GHSA-qv5m-9pm6-hqp3, GHSA-fj57-4f93-cfw6) and glob 14.0.6 (GHSA-qxr8-q827-836c). These are faults in the libraries; whether they could be used against FailSafe was not tested.

**Known Limitations**
- The release pipeline refuses every package that contains the bundled Qor-logic runtime. Signing, a check of the signed files and the qualification of all eight platforms have to be added before that changes (#463).
- The release checks refuse version 6.1.0 and later while FailSafe's Voice Pack publisher key is missing from the repository. It is missing today (#732).
- The Voice Pack cannot be installed yet: no publisher key is provided and no signed pack is published. The key has to be inside the FailSafe version you have installed, and the pack has to be published for that same version (#732).

The first two limitations describe today's source. The release that ends one of them has to remove it.

### Unit Tests

- None: text only. Checks: the two sections are equal; renamed to `[6.1.0]`, the section is accepted by the release notes parser (`sectionsFor`) with one heading of each kind (3, 7, 1, 2, 1 and 3 entries); the 145 documentation tests in `src/test/docs` pass.

## Left open

- #709: the audited way to seal, bump and tag 6.1.0; a check of the commit instead of the working folder. #463: signing, the signed-file check, the eight-platform run, the installed host, and the licence texts. `THIRD_PARTY_NOTICES.md` says that each part's licence text ships; for PyYAML on Windows ARM64 and distlib on both Windows targets that stays untrue until the draft is approved and done.
- Blocks of the 6.1.0 release that this plan does not lift: the runtime release block and the missing Voice Pack publisher key.
- Owner: the download for the licence texts; the signing identity for the Windows files; the Voice Pack publisher key and first signed pack; whether the changelog should mention that glob ships minimatch 11.0.5, for which its maintainer has a newer advisory (#756, left out here); the release go-ahead.

## Feature Inventory Touches

- FX281 (`docs/FEATURE_INDEX.md`): the new test file and one sentence on the check. No new row. `ARCHITECTURE_INDEX.md`, `docs/ARCHITECTURE_PLAN.md` and the wiki do not name these checks and need no change.

## Definition of Done

### Deliverable: release check and changelogs

- **D1**: a stale lock in the working folder stops the local release check and the message names the fix; both changelogs name the merged work and every sentence holds in the code of `fad6546e`; the unrecorded-skill overwrite and the Voice Pack that is never served are on the backlog.
- **D2**: one new check line and one more line of `--bump` output; no setting, command or runtime behaviour of the extension changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: all commands below pass; the four new tests fail on `fad6546e`. The change is `iter3/full.patch` (sha256 `58aa3e8d397080bc8d03e2d9a0dd1cd4c423c3d4923c8d5acad350d8a977c559`), which applies cleanly on `fad6546e`.

## CI Commands

- `cd FailSafe/extension && npx tsc -p ./` - compile
- `cd FailSafe/extension && node --test src/test/scripts/releaseGateVersions.test.cjs src/test/scripts/releaseGate.test.cjs src/test/scripts/releasePdf.test.cjs` - release check and release notes
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/scripts/release-gate.test.js` - release check, TypeScript suite
- `cd FailSafe/extension && node --test src/test/docs/*.test.cjs` - documentation checks
