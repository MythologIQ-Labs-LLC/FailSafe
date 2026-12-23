# Plan: one Node 22 toolchain declaration for local, CI and packaging, with a packaging refusal below Node 22 (#592)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2 (build and packaging toolchain: the guard sits on the entry point `release.yml` reaches through `package-all-targets.cjs`; it can only refuse, and under Node 22 or later it changes no packaged byte)
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc` (tree `d8cd6524078711b8640102679391d2bd97bde7ca`; #751 and #752 merged)
**Branch**: `fix/592-node22-toolchain` (isolated worktree `failsafe-592`; not pushed)
**originating_remediation**: FailSafe #592 (both tracked `.nvmrc` files pin Node 20.18.1 while every workflow installs Node 22, `better-sqlite3` 13 requires Node >=22, and nothing in the packaging path refuses an older Node)
**Research**: in-cycle, `.failsafe/governance/evidence/issue-592/HOST-FACTS.md` (facts F1-F9 below)

**boundaries**:
- limitations: the `.nvmrc` value is a major version, so the exact Node a contributor gets depends on the version manager and the day; each qualification records the exact `node --version`, `npm --version` and installer checksum instead; the packaging guard checks the major only (Node 22.0-22.11 pass it although the release-verification tools need 22.13; `.nvmrc` resolution and CI select a current 22.x); the guard covers every packaging path that goes through `package-target.cjs` (`npm run package`, `package:target`, `package:all-targets`, `release.yml` and `native-vsix-qualification.yml` through `package-all-targets.cjs`, the three single-target CI workflows, and the pre-push gate), not a direct `npx @vscode/vsce package`, whose universal VSIX `validate-vsix.cjs` already refuses (F4); the engine counts in F3 are a static application of npm's own checker to the lockfile, not an observed `npm ci` under Node 20; Node 22 reaches end of life on 2027-04-30, and moving to Node 24 needs its own plan with native package qualification; the eight-target packaging and installed-host SQLite acceptance items are met by reusing #502 evidence under LD9's conditions, not by this cycle's runs
- non_goals: closing #592 before the LD9 reuse conditions hold; `engines.vscode` or any `engines.node` / `devEngines` field; an `.npmrc` `engine-strict` setting; switching workflows to `node-version-file`; Node 24; any #502, #748 or #750 change (including `dependencyFloor.test.cjs`); changing `trustedExecutable.ts`, `gitBootstrap.ts` or the T10c test; rewriting historical records that cite 20.18.1 (CHANGELOG, ledger, Shadow Genome, prior plans, audit reports, `SYSTEM_STATE.md` qualification history)
- exclusions: any change under `.github/workflows/`; `package.json` or `package-lock.json` changes; new dependencies; version bump, tag, CHANGELOG stamp, release, signing or publication; uninstalling, installing or reconfiguring anything system-wide on the qualification host; workflow dispatch or the `ci:full` label

## Open Questions

- **Q1 Major-only versus exact patch** (disclosed, non-blocking): LD1 selects `22`. If the owner prefers an exact patch, the only change is the `.nvmrc` bytes (`22.24.0`) and N1's pattern (`^22\.\d+\.\d+$` with the major compared); the auditor may rule on it. The reasons for `22` are in LD1.
- **Q2 Ledger numbering** (disclosed, non-blocking): main's tail is #1152; this branch numbers from #1153, as the two #502 branches do. Whichever lands later merges main and re-chains its own entries after main's tail (the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`).
- **Q3 #502 unit A coordination note** (disclosed, non-blocking): `plan-502-package-target-binding.md` iteration 3, Q5, says #592 "changes only the two `.nvmrc` files". This plan also changes `package-target.cjs`, which unit A does not edit (its Affected Files are `package-all-targets.cjs`, `validate-vsix.cjs`, the new `vsix-target-binding.cjs` and tests). Unit A's harness copies the scripts tree and blob-checks only its ten listed modules, none of which is `package-target.cjs`; its LD8 live runs use Node 24.19.0, which the guard accepts. No textual or behavioural conflict; the #502 lane is told so through the coordinator.

## Verified facts (citation inventory)

- **F1 `.nvmrc`**: both files hold `20.18.1` (same blob `d4b7699d36cab7061bd1c357b409d31f2f852826`).
  - `git show d06c666b:.nvmrc | grep -n '.' -> 1:20.18.1`
  - `git show d06c666b:FailSafe/extension/.nvmrc | grep -n '.' -> 1:20.18.1`
- **F2 Workflows**: seven workflows install Node, all with `setup-node` `node-version` 22 (ten steps); none reads `.nvmrc`. Examples (full list in HOST-FACTS.md):
  - `git show d06c666b:.github/workflows/cross-platform-compile.yml | grep -n 'node-version' -> 33:          node-version: '22'`
  - `git show d06c666b:.github/workflows/release.yml | grep -n 'node-version' -> 80:          node-version: "22"`
  - the same command's second match: `297:          node-version: "22"`
  - `git show d06c666b:.github/workflows/native-vsix-qualification.yml | grep -n 'node:22' -> 145:          - { os: ubuntu-latest, target: alpine-x64, docker: "node:22-alpine" }`
- **F3 Engine check**: npm's own `checkEngine` (npm-install-checks 8.0.0 from npm 11.17.0) applied to every lockfile entry with `engines.node`: main lockfile (blob `1a4727fc`) 6 failures at 20.18.1, #750 head `aa4ce78a` lockfile (blob `12695430`) 10, and 0 for both at 22.0.0, 22.12.0, 22.23.5, 22.24.0 and 24.19.0. Method, script and lists: HOST-FACTS.md, `engine-check.cjs`, `engine-check-main-d06c666b.json`, `engine-check-pr750-aa4ce78a.json`. Quinn's counts are reproduced.
- **F4 Packaging entry point**: `package-target.cjs` (blob `1aaf557f89aae6bbb9d48395fca22ae8f185904e`, 98 lines, sha256 of the blob `db727d0287593a3f7c7c31c9337ca58a541a961e10b21e931d5971989438d525`, equal to the issue's 2026-12-04 citation) has no Node version check. Its only precondition is the prebuild file:
  - `git show d06c666b:FailSafe/extension/scripts/package-target.cjs | grep -n 'fs.existsSync(path.join(root, prebuildRel))' -> 79:  if (!fs.existsSync(path.join(root, prebuildRel))) {`

  Line 80 then dies with "<prebuildRel> not found; run npm ci with better-sqlite3 >=13 first." So under Node 20, when the prebuild is present (a tree installed under another Node, or an install that proceeded despite EBADENGINE) packaging runs to a VSIX, and when it is absent the message sends the user back to `npm ci`, which does not fix the Node version. Every packaging path reaches this script: `package-all-targets.cjs` line 53 (`packageOne: (target, file) => run("package-target.cjs", [target, "--with-runtime", "--out", file]),`, run with `process.execPath`, so the same Node), `package.json` line 844 (`"package": "node ./scripts/package-target.cjs --host",`), `tools/reliability/prepush-validate.ps1` line 133 (`& node scripts/package-target.cjs --host --out prepush-host.vsix`), and `repo-standards-enforcement.yml`, `voice-pack-candidate.yml` and `vsix-proprietary-guardrails.yml` (`package-target.cjs linux-x64`). A direct `vsce package` gives a universal VSIX, which `native-targets.cjs` `checkNativeBinary` refuses in `validate-vsix.cjs` ("must be platform-targeted").
- **F5 T10c**: `FailSafe/extension/src/test/shared/exec/trustedExecutable.adversarial.test.cjs` test `T10c: the bootstrap runner starts the installers from their known locations only` (Windows branch: the real winget answers; then, with a `choco.exe` planted in the process cwd, the trusted runner must run the real Chocolatey when it exists and reject when it does not, and the plant's marker must stay empty).
  - `git show d06c666b:FailSafe/extension/src/test/shared/exec/trustedExecutable.adversarial.test.cjs | grep -n 'fs.existsSync(chocoPath)' -> 319:      if (fs.existsSync(chocoPath)) {`
  - `git show d06c666b:FailSafe/extension/src/test/shared/exec/trustedExecutable.adversarial.test.cjs | grep -n 'assert.rejects(run' -> 324:        await assert.rejects(run('choco', ['--version']),`
  - The resolver's trusted location reads the same variable: `git show d06c666b:FailSafe/extension/src/shared/exec/trustedExecutable.ts | grep -n 'chocolatey' -> 547:  knownLocations: () => [path.win32.join(env('ChocolateyInstall') || 'C:\\ProgramData\\chocolatey', 'bin', 'choco.exe')],`

  The file is a `.test.cjs` under `src/test`, so `test:node` runs it; on Linux CI only its POSIX branch runs. Windows CI runs one Node test file, `node --test src/test/scripts/g4RecordAtomicity.test.cjs` (`cross-platform-compile.yml` line 42), so no CI run has executed T10c's Windows branch.
- **F6 Host**: Chocolatey is absent here (no `choco` command, no `C:\ProgramData\chocolatey`, `ChocolateyInstall` unset at Machine and User scope); winget v1.30.320 is present; system Node is 24.19.0; the portable 22.24.0 directory has no `node.exe` and an empty `archy` package, so it is unusable. Details: HOST-FACTS.md.
- **F7 Node lines**: newest 22.x is 22.24.0 (2026-12-07, LTS, security release); Node 20 is end of life (2026-04-30).
- **F8 Stale prose** naming Node 18/20 for development:
  - `docs/wiki/Contributing-Guide.md` line 9: "Node.js 18+ (v20.18.1 recommended, see .nvmrc)" (the file puts `.nvmrc` in a code span)
  - `git show d06c666b:docs/wiki/Troubleshooting-and-FAQ.md | grep -n '20.18.1' -> 24:# Recommended: v20.18.1 (see .nvmrc)`
  - `git show d06c666b:docs/wiki/Troubleshooting-and-FAQ.md | grep -n 'Required: v18' -> 23:# Required: v18+`
  - `docs/wiki/Troubleshooting-and-FAQ.md` line 17 begins "FailSafe requires Node.js 18+." (the line continues with a code span)
  - `git show d06c666b:FailSafe/extension/README.md | grep -n 'for development' -> 456:- Node.js 18+ (for development)`
  - `git show d06c666b:FailSafe/extension/scripts/run-node-tests.cjs | grep -n 'pins. Discovering' -> 10: * pins. Discovering the files in JS and passing them explicitly works on both.`
  - the line before it, line 9, ends "is not honoured by Node 20, which CI"
  - `docs/ARCHITECTURE_PLAN.md` line 18 begins "- **Toolchain:** Release and PR CI use Node 22; both repository" and says both `.nvmrc` files "still pin Node 20.18.1, an unresolved local-toolchain policy mismatch" (#592)
- **F9 Preserved declarations**:
  - `git show d06c666b:FailSafe/extension/package.json | grep -n '"vscode": "' -> 14:    "vscode": "^1.101.0"`

  No `engines.node` exists. `release.yml` already installs Node 22, so it needs no edit.

## Locked Decisions

- **LD1 Version policy: major `22` in both files.** Each `.nvmrc` blob becomes exactly `22` and one LF (3 bytes); the two files stay one blob. Reasons: (a) it is the same declaration every workflow already uses (`node-version: "22"`), so local and CI select by one rule and cannot drift apart again; an exact patch would differ from CI on the day the next 22.x ships, which is how 20.18.1 went stale; (b) a major line receives security releases without a repository change (22.24.0 is itself a security release); (c) reproducibility comes from the lockfile and from recording the exact Node, npm and installer digest of every qualification run, not from the `.nvmrc` text. The exact tested versions of this cycle are Node 22.24.0 (qualification) and Node 20.18.1 (negative case), each recorded with its `SHASUMS256.txt` digest. The policy is a minimum floor plus CI parity, not a claim that every later major is qualified.
- **LD2 Packaging guard in `package-target.cjs`, before any `require`.** Inserted between line 19 (`"use strict";`) and line 21 (`const fs = require("fs");`):

  ```js
  // #592: better-sqlite3 13 and the packaging toolchain need Node >=22 (see .nvmrc).
  // Refuse an older Node before loading anything, so it never reaches a package-ready result.
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (!Number.isInteger(nodeMajor) || nodeMajor < 22) {
    console.error(`[FAIL] unsupported-packaging-node: ${process.versions.node}; use Node 22 (see .nvmrc) and run npm ci.`);
    process.exit(1);
  }
  ```

  It runs before argument parsing, before `native-targets.cjs` and `embedded-runtime/build-runtime.cjs` load and before `npx @vscode/vsce`, so no VSIX, temporary ignore file or runtime directory is written. `package-all-targets.cjs` runs this script with its own `process.execPath`, so an old Node fails the first target and the existing driver writes no manifest. Under Node 22 or later the guard is a no-op and packaged bytes are unchanged. Nothing else in the file changes. Rejected: a check only in `package-all-targets.cjs` (misses `npm run package`, the pre-push gate and the three single-target workflows); `engine-strict` or `devEngines` (Node 20.18.1 ships npm 10.8.2, and `engine-strict` would also fail installs for unrelated future engine ranges); a warning instead of a refusal (a warning still ends in a VSIX).
- **LD3 Parity test.** NEW `FailSafe/extension/src/test/scripts/nodeToolchainParity.test.cjs` (`test:node`; repository root is five directories above the test). It reads the two `.nvmrc` files, every `.yml` under `.github/workflows/`, and runs the real `package-target.cjs`:
  - **N1** both `.nvmrc` files, trimmed, are equal and match `^\d+$` (LD1's major-only form).
  - **N2** every `node-version:` value under `.github/workflows/` (quotes stripped) equals the `.nvmrc` major, every `node:<n>-` container image there has `<n>` equal to it, and at least one `node-version:` value is found (non-vacuous; at d06c666b there are ten).
  - **N3** the guard accepts the declared major and refuses the one below it, with `<major>` = `Number(<root .nvmrc trimmed>.split(".")[0])`: `package-target.cjs no-such-target` run with the LD4 preload set to `<major>.0.0` exits 1 with `usage:` on stderr and without `unsupported-packaging-node`; set to `<major-1>.99.99` it exits 1 with `[FAIL] unsupported-packaging-node: <major-1>.99.99` and without `usage:`.
- **LD4 Guard test.** NEW `FailSafe/extension/src/test/scripts/nodeVersionPreload.cjs` (helper, not a test file): when `FAILSAFE_TEST_NODE_VERSION` is set (including to the empty string) it redefines `process.versions.node` with `Object.defineProperty` (the property is configurable), and it wraps `Module._load` to print `[preload] loaded <request>` on stderr for every request that starts with `./`. NEW `FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs` runs the real `scripts/package-target.cjs` as a child (`process.execPath`, `--require <preload>`, argument `no-such-target`, cwd the extension root):
  - **G1** `18.20.8`, `20.18.1`, `21.7.3`: exit 1; stderr contains `[FAIL] unsupported-packaging-node: <v>; use Node 22 (see .nvmrc)`; stderr contains neither `usage:` nor `[preload] loaded` (the guard ran before argument parsing and before any local module load).
  - **G2** malformed `""`, `"x"`, `"22abc"`: exit 1 with `unsupported-packaging-node`.
  - **G3** `22.0.0`, `22.24.0`, `24.19.0`, `26.0.0`: exit 1 with `usage:` and with `[preload] loaded ./native-targets.cjs` (normal path reached; no packaging is attempted because the target is invalid).
  - **G4** no version override (the real runtime, Node 22 or later in every supported run): exit 1 with `usage:` and no `unsupported-packaging-node`.
- **LD5 Prose made true.** Replacement lines, quoted here without their markdown code spans (`.nvmrc` and `better-sqlite3` keep the spans they have today):
  - `docs/wiki/Contributing-Guide.md` line 9: "- Node.js 22 (see .nvmrc; the native SQLite dependency needs Node 22 or later)".
  - `docs/wiki/Troubleshooting-and-FAQ.md` line 17: "FailSafe development requires Node.js 22 or later. The extension uses better-sqlite3, which requires matching Node ABI versions:"; line 23: "# Required: v22 (see .nvmrc)"; line 24 is removed.
  - `FailSafe/extension/README.md` line 456: "- Node.js 22 (for development; see .nvmrc)".
  - `FailSafe/extension/scripts/run-node-tests.cjs` lines 9-10: "Node 20, which CI pins" becomes "Node 20, the former .nvmrc pin"; no code changes.
  - `docs/ARCHITECTURE_PLAN.md` line 18: "- **Toolchain:** CI, release packaging and both .nvmrc files use Node 22 (#592, linked as today); package-target.cjs refuses an older Node."
  - Historical records are not rewritten.
- **LD6 Nothing else changes.** No workflow (all seven already use 22; `release.yml` needs no edit, and `node-version-file` would be an unneeded edit to a protected path), no `package.json`, lockfile, `engines.vscode`, `engines.node` or `devEngines`. `voice-pack-candidate.yml` has a path filter on `package-target.cjs`, so the PR will run it once; no other trigger changes.
- **LD7 Qualification toolchain, isolated.** In two new empty directories under the session scratchpad (`<n22>` and `<n20>`), download `https://nodejs.org/dist/v22.24.0/node-v22.24.0-win-x64.zip`, `https://nodejs.org/dist/v20.18.1/node-v20.18.1-win-x64.zip` and each release's `SHASUMS256.txt`; verify each zip's sha256 equals its `SHASUMS256.txt` line (HOST-FACTS.md records `4263b6f7...` and `56e5aacd...`) and, when `gpg` is available, verify `SHASUMS256.txt.sig` against the Node release keys (the record states whether it ran). Extract each zip into its own empty directory and pass paths as arguments. Qualification commands run in a shell whose `PATH` starts with the extracted Node 22 directory, after checking `node --version` = `v22.24.0` and `npm --version` from that directory; the system installation and the user `PATH` are not changed. The Node 20 binary is used only for the negative guard run.
- **LD8 T10c, Windows, Chocolatey absent.** After `npm run compile` under Node 22.24.0, on this host: record `Get-Command choco -All` (0 commands), `Test-Path C:\ProgramData\chocolatey` (`False`), `ChocolateyInstall` at Process, User and Machine scope (unset), and `winget --version`; then run `node --test src/test/shared/exec/trustedExecutable.adversarial.test.cjs` from `FailSafe/extension`. Acceptance: both T10c tests pass, the run takes the absent branch (`assert.rejects`), and the marker is empty. If Chocolatey is found present at run time, the run masks it for that test process only by setting `ChocolateyInstall` to a new empty directory in that process's environment (the resolver and the test read the same variable, F5) and records that it did; nothing is uninstalled or renamed. The run is then repeated inside the full `test:node`.
- **LD9 Reuse of #502 evidence (no duplicate run).** This cycle does not package eight targets or run an installed-host SQLite check. It accepts #502 evidence for those #592 items only when all of these hold, checked and written into the #592 records:
  1. **Eight-target packaging**: a `native-vsix-qualification.yml` run (or the release workflow's packaging job) whose `package-all` job and all eight `smoke` legs and runtime probes succeeded; its log shows `setup-node` resolving a 22.x Node (exact version recorded); its head commit contains this branch's Phase 2 commit, or else its `FailSafe/extension/package-lock.json`, `package.json`, `scripts/package-all-targets.cjs`, `scripts/validate-vsix.cjs`, `scripts/native-targets.cjs` and `scripts/embedded-runtime/**` blobs equal those at the #592 head and its `package-target.cjs` differs from the #592 head only by the LD2 hunk. Recorded: run id, head SHA, Node version, `targets.json` and `SHA256SUMS.txt` digests. The run needs the owner's dispatch (workflow budget rule); #592 does not dispatch it.
  2. **Installed-host SQLite persistence**: #502's installed-host Windows run (install of the win32-x64 VSIX into VS Code, restart, real SQLite ledger and Shadow Genome write and readback) on a VSIX from a run meeting condition 1, with the VS Code version and the extension host's `process.versions.node` and `electron` recorded. The extension host runs VS Code's bundled Node, not the `.nvmrc` Node, so this item depends on the packaged artifact, not on the local toolchain.
  3. Not reusable for #592: #502 unit A's LD8 live win32 packages (packaged under Node 24.19.0, not Node 22) and unit B's Node-host tests (Node 24.19.0) and development-path extension-host test (no installed VSIX); the #740 qualification archive cited on 2026-12-04 (built before #749, #751 and #752 changed the lockfile). They remain #502 evidence.

  Until 1 and 2 hold, #592 stays open with those two items named as pending; the seal does not claim them.
- **LD10 Razor.** `package-target.cjs` grows from 98 to 105 physical lines; `main` and every function are unchanged; the guard is top-level with nesting 1. The three new files are each under 120 lines, every test body and helper function under 40 lines, nesting at most 3, no nested ternary.

## Phase 1: Red tests

### Affected Files

- `FailSafe/extension/src/test/scripts/nodeToolchainParity.test.cjs` - NEW (LD3)
- `FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs` - NEW (LD4)
- `FailSafe/extension/src/test/scripts/nodeVersionPreload.cjs` - NEW helper (LD4)

### Changes

One commit with the three files and no source change. Run against the d06c666b sources under Node 22.24.0; the red output is kept for the implement record.

### Unit Tests

- `nodeToolchainParity.test.cjs`: N1 red (`20.18.1` fails `^\d+$`), N2 red (`20.18.1` against `22`), N3 red (no guard: `<major-1>.99.99` reaches `usage:`; the major is read from `.nvmrc`, so at d06c666b N3 runs with 20 and 19 and fails on the missing refusal).
- `packageTargetNodeGuard.test.cjs`: G1 and G2 red (no guard: `usage:` and `[preload] loaded` appear); G3 and G4 green before and after (guards of the normal path).

## Phase 2: Declarations, guard and prose

### Affected Files

- `.nvmrc` - `22` (LD1)
- `FailSafe/extension/.nvmrc` - `22` (LD1)
- `FailSafe/extension/scripts/package-target.cjs` - LD2 guard
- `FailSafe/extension/scripts/run-node-tests.cjs` - comment (LD5)
- `FailSafe/extension/README.md` - line 456 (LD5)
- `docs/wiki/Contributing-Guide.md` - line 9 (LD5)
- `docs/wiki/Troubleshooting-and-FAQ.md` - lines 17, 23, 24 (LD5)
- `docs/ARCHITECTURE_PLAN.md` - line 18 (LD5)

### Changes

As LD1, LD2 and LD5. The two `.nvmrc` blobs are identical after the change.

### Unit Tests

- N1-N3 and G1-G4 pass.
- Unchanged suites stay green: `packageAllTargets.test.ts`, `packageAllTargetsRuntime.test.ts` (they inject `run` and never execute the guard), `application-source-readmes.test.cjs` (asserts `package-target.cjs` exists and is documented).

## Phase 3: Qualification and records

### Affected Files

- `.failsafe/governance/evidence/issue-592/` - implement record: LD7 downloads and digests, red and green runs, LD8 host facts and T10c output, Node 20 negative run, host package, `test:all` result with any failure classified against d06c666b under the same Node, user-profile paths redacted
- `docs/FEATURE_INDEX.md` - FX950 row: `packageTargetNodeGuard.test.cjs` added; behaviour note (refuses Node below 22 before loading anything)
- `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed), `docs/SYSTEM_STATE.md` as the native lifecycle requires

### Changes

Records, after running the CI Commands below at the pre-seal head under Node 22.24.0. Negative case with the real Node 20.18.1: `<n20>\node.exe FailSafe/extension/scripts/package-target.cjs --host --out <tmp>\n20.vsix` exits 1 with `[FAIL] unsupported-packaging-node: 20.18.1`, and `<tmp>\n20.vsix` does not exist. Host package under Node 22.24.0: `package-target.cjs --host` then `validate-vsix.cjs` on the result, exit 0 (the pre-push path). The plan is under the Tier 4 plans glob and the evidence under the `evidence/issue-<N>/*` row; no new artifact class.

### Unit Tests

- None new; Phase 3 reruns the suites at the pre-seal head.

## Definition of Done

### Deliverable: one Node 22 toolchain declaration with a packaging refusal

- **D1**: Both `.nvmrc` files declare `22`, equal to every workflow's Node major; packaging through `package-target.cjs` under a Node major below 22, or an unreadable version, stops with `[FAIL] unsupported-packaging-node` before loading any local module or writing any file; under Node 22 or later packaging is unchanged; contributor prose names Node 22.
- **D2**: The LD2 hunk in `FailSafe/extension/scripts/package-target.cjs` and no other change there; `.nvmrc` blobs identical and 3 bytes; the three new test-side files; LD5 prose; LD10 sizes.
- **D3**: Ledger entries for plan, audit, implement and seal on this branch, chained from the previous tail; Governance Index Last Reviewed refreshed; FX950 row updated; no workflow, `package.json`, lockfile, version, tag, signing or publication change.
- **D4**: Under checksum-verified Node 22.24.0 on this Windows host: N1-N3 and G1-G2 fail on the Phase 1 commit and all seven pass at the head; clean `npm ci`, `npm run compile`, `npm run lint` and `npm run test:all` pass, or each failure is shown identical at d06c666b under the same Node; T10c passes on its Chocolatey-absent branch with the LD8 host facts recorded; the real Node 20.18.1 refuses `package-target.cjs --host` with the guard message and writes no VSIX; the Node 22 host package validates.

### Deliverable: platform acceptance by reuse

- **D1**: The eight-target VSIX set built under Node 22 loads its native SQLite binary on each target, and the installed Windows extension persists and reads back its SQLite stores.
- **D2**: No code; LD9 conditions.
- **D3**: The #592 record cites the #502 run ids and heads that meet LD9 and states which condition each meets.
- **D4.d**: Not run by this cycle, to avoid duplicating #502's platform qualification (owner instruction); #592 stays open until LD9 conditions 1 and 2 hold. **Follow-up phase**: #502 platform acceptance (native-vsix-qualification run and installed-host run after #502 units A and B land), then a #592 records-only closure entry.

## Feature Inventory Touches

- `FX950` - MODIFIED - `FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs` - `package-target.cjs` under a Node major below 22 exits 1 with unsupported-packaging-node before loading any local module

## CI Commands

- `node FailSafe/extension/scripts/package-target.cjs no-such-target` - under Node 22.24.0 exits 1 with `usage:` (guard transparent); qualification shell sanity check
- `npm --prefix FailSafe/extension ci` - clean install under Node 22.24.0
- `npm --prefix FailSafe/extension run compile` - TypeScript compile
- `npm --prefix FailSafe/extension run lint` - lint
- `node --test FailSafe/extension/src/test/scripts/nodeToolchainParity.test.cjs FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs` - focused red-then-green suites
- `cd FailSafe/extension && node --test src/test/shared/exec/trustedExecutable.adversarial.test.cjs` - LD8 T10c on Windows with Chocolatey absent
- `npm --prefix FailSafe/extension run test:all` - lint, runner coverage, citation parity, extension host, test:node, Playwright
- `<n20>\node.exe FailSafe/extension/scripts/package-target.cjs --host --out <tmp>\n20.vsix` - real Node 20.18.1 negative case: exit 1, guard message, no file
- `cd FailSafe/extension && node scripts/package-target.cjs --host --out <tmp>\n22-host.vsix && node scripts/validate-vsix.cjs <tmp>\n22-host.vsix` - Node 22 host package validates
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
