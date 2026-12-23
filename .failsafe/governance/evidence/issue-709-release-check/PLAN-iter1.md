# Plan: release check covers the lock file, runtime licence texts, and complete changelogs

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `main@fad6546e`
**Branch**: `fix/release-709-463`

No product code, test or changelog line is changed until this plan has a PASS.

**boundaries**:
- limitations: the pinned runtime inputs are not on the planning machine except the PyYAML source archive, so the two new Windows digests are not known yet and Phase 2 cannot land without them; the licence texts inside the pinned CPython archives were not read; no VSIX is packaged and no installed host is run
- non_goals: the audited release seal of #709 (who tags, which version, the carry-forward proof); signing; provisioning a Voice Pack publisher key; writing the `[6.1.0]` section or its release notes
- exclusions: no version bump, tag or publication now; `package.json` and `package-lock.json` are not touched; `release-runtime-gates.cjs`, `voice-publisher-release-gate.cjs` and all workflows are not touched; no new dependency

## Open Questions

None. What the owner has to decide is listed under "Left open".

## Locked Decisions

- **LD1 Lock check.** The local release check gets one more line, `manifest-versions`: `package.json`, the lock's own `version` and the lock's `packages[""].version` must all equal the release version. A missing, broken or rootless lock fails that line and does not crash the check. Today all of these pass (`repro-709.out`; this and the other scripts, outputs and the prototype are in `/tmp/lanes/release-709-463/`). The candidate in #709 (comment of 2026-12-06) found the same gap and proposed the same three fields; it is credited here. Its limit to `lockfileVersion` 3 and to stable versions is left out: the three fields decide it, and `tools/validate-release-version.ps1` already checks the version's form.
- **LD2 `--bump` raises all three fields.** That candidate left `--bump` alone. This plan changes it, because a check that always fails after the project's own bump command would only move the work to a hand edit of the lock. Both files are read and checked before either is written, the lock is written first, and only the version fields change. If the second write fails, the versions differ and LD1 reports it. Nothing calls `--bump` in this change; tests run it in temporary folders. A bump is still not a release decision and still makes no tag.
- **LD3 Split `preflight`.** The function has 82 lines and the limit is 40, so a ninth check may not simply be added. It is split into `documentChecks` and `backlogChecks`. The eight existing checks keep name, order, result and message; compared with today's code in 260 cases, all the same (`diff-preflight.out`).
- **LD4 Release commit.** Both copies of the release skill stage named files and leave the lock out, so a correct bump would still be committed without it. `package-lock.json` is added to that one `git add` line in each copy.
- **LD5 PyYAML licence.** Only `win32-arm64` takes PyYAML from the source archive. The filter keeps `.py` files, so the licence is dropped (`repro-463.out`, run with the real pinned archive: sha256 equals the lock, `pyyaml-6.0.3/LICENSE`, 1101 bytes, sha256 `8d3928f9...`). The other seven targets use the PyYAML wheel, all of whose files are kept; #463 comment 7606193621 found the same 1101 bytes in seven of eight real packages. The file goes to `Lib/site-packages/yaml/LICENSE`, unchanged. A `dist-info` folder with only a licence is avoided: Python would then list a package without a name or version.
- **LD6 A second gap: distlib.** `qor-logic.exe` and `qor-python.exe` begin with a program stub from distlib 0.4.4 (PSF-2.0). `THIRD_PARTY_NOTICES.md` says that each part's licence text ships with it, but no distlib text does, on either Windows target. The builder already reads the pinned distlib wheel, so it takes the text from there to `licenses/distlib-LICENSE.txt`. The member name goes into the lock as `distlib.licenseMember`. The name `distlib-0.4.4.dist-info/licenses/LICENSE.txt` is taken from an installed 0.4.3 and is unproven for 0.4.4; a wrong name stops the build.
- **LD7 No silent repeat.** The builder refuses with `embedded-runtime-license-missing:<part>` when a bundled part has no non-empty file named LICENSE or COPYING. Launchers on Linux and macOS are FailSafe's own scripts and are exempt. This guards all eight targets and every later version change.
- **LD8 Digests.** `runtime-lock.json` pins the digest of each target's MANIFEST.json. The digests of `win32-x64` (LD6) and `win32-arm64` (LD5, LD6) change; the other six must not. Builder and digests land in one commit or not at all: with old digests both Windows packages refuse to build. The conditional digest `95ac93ec...` in #463 is not used, since it lacks distlib and does not name the path it assumed.
- **LD9 Changelog.** Entries say what the merged code does, not what is hoped for. Both `[Unreleased]` sections stay identical, as today.

## Phase 1: release check and bump (#709)

### Affected Files

- `FailSafe/extension/scripts/release-gate.cjs` - `readManifests`, `manifestVersionCheck`, `documentChecks`, `backlogChecks`, `bumpManifests`; 179 to 186 lines
- `FailSafe/extension/src/test/scripts/releaseGateVersions.test.cjs` - NEW, five tests (the existing `releaseGate.test.cjs` is over 250 lines and may not grow)
- `FailSafe/extension/src/test/scripts/release-gate.test.ts` - its valid fixture gets a lock file
- `.agents/skills/qor-repo-release/SKILL.md`, `.claude/skills/qor-repo-release/SKILL.md` - the lock on the `git add` line

### Changes

- A maintainer sees one more `[PASS]` or `[FAIL]` line, with the three versions found. `--preflight`, `--tag` and the `[RELEASE]` commit hook refuse a stale lock. `--bump <level>` also updates the lock. Users of the extension see nothing.

### Unit Tests

All five fail on today's code and pass on the prototype.

- preflight passes when all three fields name the release and exits 1 with the stale version in the text for: both lock fields old, only the inner one old, only the outer one old
- a missing, broken, `null` or rootless lock exits 1 with a `[FAIL]` line
- a version that `package.json` does not have fails only `manifest-versions`
- `--bump minor` gives exactly the expected bytes of both files, leaves a dependency that happens to have the old version alone, and the check passes afterwards
- `--bump` with a broken lock or an unknown level exits non-zero and leaves both files byte for byte

## Phase 2: licence texts in the runtime (#463)

### Affected Files

- `FailSafe/extension/scripts/embedded-runtime/build-runtime.cjs` - LD5 to LD7; 215 to 234 lines
- `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` - `distlib.licenseMember` and two `manifestSha256` values
- `FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs` - the fixture distlib wheel gets a licence
- `FailSafe/extension/src/test/scripts/embeddedRuntimeLicenses.test.cjs` - NEW, four tests on small synthetic archives
- `FailSafe/extension/THIRD_PARTY_NOTICES.md` - where the PyYAML licence is on Windows ARM64 and where the distlib licence is

### Changes

- The new digests are computed and checked in this order, with `/tmp/lanes/release-709-463/runtime-digests.cjs` in new, empty folders:
  1. Fetch only the URLs in `runtime-lock.json` that the targets `win32-x64`, `win32-arm64` and `linux-x64` need. The builder refuses each file whose sha256 differs from the lock. This download is outside the lane's rules and needs the lane lead's go-ahead.
  2. Build the three targets with today's builder. All three must give the digests pinned today; this proves inputs and machine.
  3. Build them with the changed builder. `linux-x64` must keep its digest. The comparison must show exactly: for `win32-arm64` two added files and a changed `SBOM.cdx.json`; for `win32-x64` one added file and a changed `SBOM.cdx.json`. The added PyYAML licence must have sha256 `8d3928f9dc4490fd635707cb88eb26bd764102a7282954307d3e5167a577e8a4`. Any other difference stops the phase.
  4. Write the two digests, build both again offline without a refusal, and have the implementation audit repeat steps 2 and 3 in its own folders.
- In step 2 the CPython `LICENSE.txt` of all three archives is also read. If it lacks the notices for the libraries built into Python, which the notices file says it has, that sentence is corrected to what ships, and the missing texts are reported on #463.

### Unit Tests

All four fail on today's code and pass on the prototype; the 37 existing runtime tests also pass there.

- the PyYAML licence ships with unchanged bytes, and no other file of the source archive comes along
- an absent, empty, linked or misplaced licence is refused and no runtime is written
- a wheel without a licence is refused; LICENSE and COPYING are both accepted
- the distlib licence ships with the Windows launchers, and a wrong member name is refused

## Phase 3: changelogs

### Affected Files

- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - the same text under `[Unreleased]`; the entries there today stay

### Changes

**Added**
- FailSafe runs Qor-logic 0.176.1 with a Python runtime that comes with the extension, on all eight supported platforms. It no longer uses a Python, pip or Qor-logic installed on your machine, and installing Python packages first is no longer needed. The runtime's files are checked before first use, and there is no fallback to another Python. The Console shows when the runtime is missing, damaged, for another platform or blocked by Windows. `failsafe.qorlogic.pythonPath` is deprecated: it is only read to notice an existing external install (#463).
- Before FailSafe installs Qor-logic skills over existing ones, it backs up the skill files under `.failsafe/backups/qor-skills/`. **FailSafe: Restore Qor-logic Skills from Backup** puts them back after you confirm (#463).

**Security**
- The Voice Pack installer accepts only a pack signed with FailSafe's publisher key, and the signature and files are checked again whenever the pack's status is read, also after a restart. An unsigned or changed pack is shown as corrupt and is not used, and an older signed pack does not replace a newer one. If an install fails, FailSafe keeps or puts back the previous pack and says so when it could not confirm that. Uninstall refuses a folder that holds files it does not know (#710, #732).

**Fixed**
- Failure records (Shadow Genome) are saved again. Every write failed with `no such table: main.soa_ledger`. The database is updated at the next start and keeps its existing records. A record that names a ledger entry which does not exist is refused (#502).
- In Workspace > Delivery, a review note you are typing stays when the page refreshes, and the result of a review shows only on the intent it belongs to (#703).

**Changed**
- Release tooling: a platform package built or labelled for another platform is refused (#502), and the local release check and version bump cover `package-lock.json` (#709). This is not part of the installed extension.
- Working on FailSafe needs Node.js 22, and packaging refuses an older version. Users of the extension are not affected (#592).

**Dependencies**
- ws 8.23.4 (security fix), hono 4.13.18, @hono/node-server 2.1.8, cross-spawn 7.1.2, glob 14.0.6.

**Known Limitations**
- The release pipeline refuses packages that contain the bundled runtime until its Windows files are signed (#463).
- No signed Voice Pack has been published and no publisher key is in the repository yet, so the Voice Pack cannot be installed until both exist (#732).

Notes for the auditor: #753 is packaging tooling, not a user-visible SQLite change; #754 is. #706 (#703) and the dependency updates were not in the request but are missing too. #682 (stricter admission of MCP connections) is left out because its effect is internal; say so if you disagree. minimatch is left out on purpose: #756 says the copy inside glob that ships is still 11.0.5. The two limitations must be removed in the release that ends them.

### Unit Tests

- None: text only. Check: the two `[Unreleased]` sections are equal, and `releasePdf.test.cjs` and the documentation checks still pass.

## Left open

- #709: the audited way to seal, bump and tag 6.1.0 stays open; this change only closes the local check. #463: signing, the signed-file check, the eight-target run and the installed host stay open.
- Owner: signing identity for the Windows files; Voice Pack publisher key and first signed pack; the release go-ahead.

## Feature Inventory Touches

- FX1013 (`docs/FEATURE_INDEX.md`): add the new test file and the licence rule, and replace the quoted `win32-x64` digest `dda0dcc4...`.
- FX281: add `releaseGateVersions.test.cjs`. No new row. `docs/BACKLOG.md`, `ARCHITECTURE_INDEX.md` and `docs/ARCHITECTURE_PLAN.md` name neither the checks nor the digests and need no change.

## Definition of Done

### Deliverable: release check, licence texts, changelogs

- **D1**: a stale lock stops the local release check; each Windows package holds the PyYAML and distlib licence texts; both changelogs name the merged work.
- **D2**: one new check line, one new build refusal code and one new lock field; no setting, command or runtime behaviour of the extension changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: all commands below pass; the nine new tests fail on `fad6546e`; the digest comparison of Phase 2 is kept as evidence. If the download is not allowed, Phases 1 and 3 land alone and #463 keeps the licence gap.

## CI Commands

- `cd FailSafe/extension && npx tsc -p ./` - compile
- `cd FailSafe/extension && node --test src/test/scripts/releaseGateVersions.test.cjs src/test/scripts/releaseGate.test.cjs src/test/scripts/releasePdf.test.cjs` - release check
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/scripts/release-gate.test.js` - release check, TypeScript suite
- `cd FailSafe/extension && node --test src/test/scripts/embeddedRuntimeLicenses.test.cjs src/test/scripts/embeddedRuntimeBuild.test.cjs src/test/scripts/validateVsixRuntime.test.cjs src/test/scripts/probeRuntime.test.cjs src/test/scripts/releaseRuntimeGates.test.cjs` - runtime build, validation, probe and release block
