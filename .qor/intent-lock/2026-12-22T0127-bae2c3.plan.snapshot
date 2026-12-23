# Plan: lock the production minimatch at 11.0.10 (lockfile only) on current main

**change_class**: governance
**doc_tier**: minimal
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Current Version**: v6.0.13 (`FailSafe/extension/package.json` version 6.0.13, newest tag v6.0.13)
**Target Version**: unchanged; no release version change
**Change Type**: hotfix (dependency lock only)
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc` (includes #749 glob 14.0.6, #751 cross-spawn 7.1.2, #752 serialize-javascript 7.1.5)
**Candidate**: `fix/minimatch-11.0.8-lockfile` at `2910872b7359a2895c09e41e99abaa4a5f7faab2` (lock-only minimatch 11.0.5 -> 11.0.8), parent `0b33a832`; 1 ahead of and 4 behind main; local only
**Branch**: `fix/minimatch-11.0.8-lockfile`, worktree `C:/dev/mythologiq/failsafe-minimatch` (the branch name keeps 11.0.8; the head after Phase 2 locks 11.0.10)
**Owner decision**: authorization 8 (sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`): minimatch 11.0.10; lockfile-only where possible; verify advisory resolution; no unrelated dependency change and no incompatible transitive override; human_oversight override authorized for this item's audit and seal gates only (this plan gate is human_oversight absent)
**originating_remediation**: Dependabot alerts #193 (GHSA-cf2h-pxjq-68xw, high), #192 (GHSA-hqmv-qgp3-jx75) and #196 (GHSA-c859-jr93-m5j4) on `node_modules/minimatch` 11.0.5; GHSA-3924-r96c-gp9w (low) introduced by 11.0.8 on this branch; program issue #695
**Evidence**: `.failsafe/governance/evidence/minimatch-11.0.10/PLAN-EVIDENCE.md`

**boundaries**:
- limitations: the change moves the locked and installed production minimatch only; the shipped extension bundle takes glob 14.0.6's self-contained `index.min.js`, which inlines minimatch 11.0.5 source, so shipped JavaScript is byte-identical before and after and its exposure to GHSA-cf2h, GHSA-hqmv and GHSA-c859 is unchanged (LD6, Q1); local qualification runs on system Node v24.19.0 / npm 11.17.0, while CI runs Node 22 (#592); packaging is checked for the host target win32-x64 only
- non_goals: a glob update (Q1); the dev 9.0.9 and 10.2.5 copies (#183, the dev part of #196); @vscode/vsce 4.1.1 (#750); the Node 22 `.nvmrc` change (#592); #502 package-target binding; every other npm audit record (ws, parse5, cheerio, css-what, semver, @azure, @typescript-eslint, glob, mocha); the release version
- exclusions: any change to `FailSafe/extension/package.json`, including `overrides`; any test or script change; any change under `.github/workflows/`; rebase, force-push or history rewrite; push, PR or merge; edits to the frozen qor-logic 0.176.1 runtime or other worktrees

## Open Questions

- **Q1 shipped code keeps minimatch 11.0.5 logic** (disclosed, non-blocking for this item; owner decision for the release): glob 14.0.6 inlines minimatch 11.0.5 into the bundle the extension ships (LD6). This plan clears the lock-level alerts and npm audit records as the owner directed, but it must not be described as remediating the shipped code. glob 14.0.8 (or 14.0.9) inlines minimatch 11.0.10, declares `minimatch: ^11.0.8` and satisfies the declared `glob: ^14.0.6`, so it is also a lockfile-only change; it is a different package from the one authorized, so it is not planned here.
- **Q2 no new floor test** (disclosed, non-blocking): no dependency floor test covers minimatch today and this plan adds none. Reasons: the owner asked for a lockfile-only change; a lock revert would reopen Dependabot alerts and the npm audit record checked in Phase 3; the only test file that holds floors, `dependencyFloor.test.cjs`, is being rewritten by #750, so a new case there adds a merge interaction; and a floor on the lock copy would not guard what ships (Q1). The auditor may require one.
- **Q3 second-lander re-merge** (disclosed, non-blocking): if #750, #592, #502 or another change to `FailSafe/extension/package-lock.json` reaches main first, this branch merges the new main (merge commit) and reruns the Phase 1 and Phase 2 checks before seal; if this lands first, #750 does the same. A three-way merge of the prototype lock with #750's merged lock is conflict-free (LD8).

## Locked decisions and evidence

- **LD1 (copies on main)**: ten `minimatch` lock entries (PLAN-EVIDENCE E1). One production copy, `node_modules/minimatch` 11.0.5, required only by `node_modules/glob` 14.0.6 with `^11.0.5`. Dev copies: 9.0.9 under @typescript-eslint/typescript-estree, @vscode/test-cli and mocha; 10.2.5 under @vscode/vsce; 3.1.5 under @eslint/eslintrc, @humanwhocodes/config-array, eslint, rimraf and test-exclude.
  - `git show d06c666b:FailSafe/extension/package.json | grep -n '"glob": "^14.0.6"'` -> 884:    "glob": "^14.0.6",
  - `git show d06c666b:FailSafe/extension/package.json | grep -n '"minimatch@9": "^9.0.9"'` -> 895:    "minimatch@9": "^9.0.9",
- **LD2 (advisories)**: alerts #193 (high, >= 11.0.0 <= 11.0.6), #192 (>= 11.0.3 <= 11.0.7) and #196 (>= 7.4.0 <= 11.0.7) cover the 11.0.5 copy; #196 and #183 (>= 7.0.0 < 11.0.1) cover the dev 9.0.9 and 10.2.5 copies; GHSA-3924-r96c-gp9w (low, >= 11.0.6 <= 11.0.9, fixed 11.0.10) covers 11.0.8 and has no alert on main (E2).
- **LD3 (target)**: minimatch 11.0.10 has engines `20 || >=22` (unchanged from 11.0.5), the same two dependencies the lock already satisfies, no install script, integrity `sha512-L3/cjhQ5...WQs9Tw==` checked against `npm pack`, published 2026-11-30 (E3). glob 14.0.6 `^11.0.5` admits it. It lies outside all five advisory ranges, so GHSA-3924 is cleared.
- **LD4 (nested copies stay)**: no 9.x or 10.x release leaves GHSA-g3hv or GHSA-c859 (newest 9.0.9, newest 10.2.6, both inside). Every requirer allows only 9.x or 10.x (`^9.0.3`, `^9.0.4`, `^9.0.5`, the override `^9.0.9`, `^10.2.2`), so a fix needs an override across a major version into tools that expect the older API. The owner excluded incompatible overrides; the copies stay, dev-only, and #183 and the dev part of #196 remain open.
- **LD5 (lock method)**: npm has no command that moves a transitive entry to one named version without editing `package.json` (`npm update minimatch` would take 11.0.21). The update rewrites the three fields of the one entry, as 2910872b did, with `lock-tools/setmm.cjs`; `npm install --package-lock-only --ignore-scripts` then proves npm accepts the lock unchanged, and `npm ci` checks the integrity against the tarball (E4).
- **LD6 (shipped code)**: `ArchitectureEngine.ts` imports glob; esbuild resolves it to glob's `dist/esm/index.min.js`, which inlines minimatch 11.0.5 (`lock-tools/inlined.cjs`). Reference bundles from main's lock and from the prototype lock are byte-identical (`dist/extension/main.js` sha256 `2908666c...a4c8`, `dist/acp-proxy.js` `af22740b...7e30`); `node_modules/**` is excluded from the VSIX (E6).
  - `git show d06c666b:FailSafe/extension/src/sentinel/engines/ArchitectureEngine.ts | grep -n "import { globSync } from 'glob'"` -> 4:import { globSync } from 'glob';
  - `git show d06c666b:FailSafe/extension/.vscodeignore | grep -n '^node_modules/\*\*$'` -> 50:node_modules/**
- **LD7 (absorbing main)**: a merge commit of main into the branch, no rebase. `git merge-tree --write-tree 2910872b d06c666b` -> tree `7506af4e`, no conflict, lock blob `c082614e`, whose only difference from main is the 11.0.8 entry. Rebuilding the branch from main would discard 2910872b, a local commit, and gains nothing a merge does not give; the merge keeps history and the final diff from main is the same.
- **LD8 (#750)**: #750's merged lock moves vsce's nested copy to 10.2.6 and drops vsce's nested glob 13.0.6; a three-way merge with this prototype is conflict-free and keeps `node_modules/minimatch` 11.0.10 (E7).
- **LD9 (Node)**: minimatch 11.0.10 `20 || >=22` and glob 14.0.6 `18 || 20 || >=22` accept the repository's `.nvmrc` 20.18.1, the CI Node 22, the #592 target 22 and the local Node v24.19.0.

## Phase 1: Absorb main

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/package-lock.json` | MODIFIED (merge result, no hand edit) | `git log --oneline -1 2910872b -- FailSafe/extension/package-lock.json` shows `2910872b build(deps): lock minimatch 11.0.5 -> 11.0.8 for glob 14 (lockfile only)` | MODIFIED-VERIFIED |

### Changes

1. `git merge --no-ff d06c666b10ce622ed25868aa3f9b84aa025233fc -m "merge: main d06c666b into minimatch lock update (preserve #749 #751 #752)"` after the plan records commit. If origin/main has moved, merge its head instead and record the hash. On a lock conflict: take main's lock, apply `setmm.cjs` in Phase 2, and record why.
2. Check: `git diff --stat d06c666b HEAD -- FailSafe/` lists only `FailSafe/extension/package-lock.json` with 3 insertions and 3 deletions (the 11.0.8 entry), and the lock blob is `c082614eed987983e1c7159bdaa6762bc0ae6d27` when main is still d06c666b.

### Unit Tests

- None. No source or test file changes; Phase 3 runs the existing suites.

## Phase 2: Lock 11.0.10

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/package-lock.json` entry `node_modules/minimatch` | MODIFIED (version, resolved, integrity only) | `git show d06c666b:FailSafe/extension/package-lock.json \| grep -n '"node_modules/minimatch": {'` -> 6296 | MODIFIED-VERIFIED |
| `.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/setmm.cjs` | NEW (committed with this plan) | `git log -- .failsafe/governance/evidence/minimatch-11.0.10/lock-tools/setmm.cjs` returns empty before this commit | NEW-VERIFIED |

### Changes

1. From `FailSafe/extension`: `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/setmm.cjs package-lock.json package-lock.json`.
2. `npm install --package-lock-only --ignore-scripts` reports up to date and leaves the lock byte-identical (compare sha256 before and after).
3. `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <main lock> package-lock.json` reports removed 0, added 0, changed 1 (`node_modules/minimatch 11.0.5 -> 11.0.10 version,resolved,integrity`), top-level diffs none; with main at d06c666b the lock blob is `c3deba54a289d5b15d82b3377fa31cc1a78d3db3`.
4. `git diff --stat d06c666b HEAD -- FailSafe/` lists only `FailSafe/extension/package-lock.json | 6 +++---`; `package.json` blob stays `58dbcd373e02a414c2bd15554ef13f10a0d736a9`.
5. One commit, message `build(deps): lock minimatch 11.0.10 for glob 14 (lockfile only)`, with the co-author line.

### Unit Tests

- None (Q2). The existing `src/test/scripts/dependencyFloor.test.cjs` must still pass 7 of 7.

## Phase 3: Verification and records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `.failsafe/governance/evidence/minimatch-11.0.10/IMPLEMENTATION.md` | NEW | `ls .failsafe/governance/evidence/minimatch-11.0.10/IMPLEMENTATION.md` returns no such file | NEW-VERIFIED |
| `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` | MODIFIED (IMPLEMENT entry, one index line) | `git log --oneline -1 -- docs/META_LEDGER.md` non-empty | MODIFIED-VERIFIED |
| `FailSafe/extension/scripts/package-target.cjs`, `FailSafe/extension/scripts/validate-vsix.cjs`, `FailSafe/extension/scripts/bundle.cjs` | EXISTING-USE (REUSE) | `git log --oneline -1 -- FailSafe/extension/scripts/validate-vsix.cjs` non-empty | EXISTING-VERIFIED |

### Changes

Run from `FailSafe/extension` on the Phase 2 head and record commands, exit codes, counts and hashes in `IMPLEMENTATION.md`, with `node --version` and `npm --version` (expected v24.19.0 and 11.17.0):

1. `npm ci`; `npm ls minimatch --all` shows `glob@14.0.6` -> `minimatch@11.0.10` and the nine dev copies of LD1 unchanged; the lock is byte-identical after `npm ci`.
2. `npm run compile`; `npm run lint`; `node --test src/test/scripts/dependencyFloor.test.cjs` (7 of 7); `npm run test:node`. Any failure is compared with main d06c666b on the same host before it is called pre-existing.
3. `npm audit --json` and `npm audit --omit=dev --json` on main's lock (before) and on the head's lock (after), from scratch copies of `package.json` and the lock: after, no record lists `node_modules/minimatch`; no record cites GHSA-cf2h, GHSA-hqmv or GHSA-3924; the `minimatch` record lists only the four dev 9.0.9/10.2.5 copies via GHSA-g3hv and GHSA-c859; `--omit=dev` has no minimatch record. Every non-minimatch record is the same before and after.
4. `node scripts/package-target.cjs --host --out <scratch>/failsafe-minimatch-host.vsix`; `node scripts/validate-vsix.cjs <scratch>/failsafe-minimatch-host.vsix`; the VSIX holds no `node_modules/minimatch` entry; its `extension/dist/extension/main.js` has the marker `// node_modules/glob/dist/esm/index.min.js`, no `// node_modules/minimatch/` marker, and sha256 equal to a `node scripts/bundle.cjs` build from main's lock in scratch (LD6).
5. GitHub alerts are read-only evidence: after merge to main (not part of this plan) #193 and #192 are expected to close and #196 and #183 to stay open on the dev copies.

### Unit Tests

- None new. Phase 3 runs the existing suites and packaging scripts.

## Definition of Done

### Deliverable: production minimatch 11.0.10 on current main, lock only

| Row | Claim | Proof |
|---|---|---|
| P1 | The branch contains main by a merge commit, no rebase | Phase 1 |
| P2 | The diff from main is the `node_modules/minimatch` version, resolved and integrity in `FailSafe/extension/package-lock.json`, nothing else under `FailSafe/` | Phase 2 checks 3 and 4 |
| P3 | npm accepts the lock unchanged and installs 11.0.10 with a matching integrity | Phase 2 check 2, Phase 3 step 1 |
| P4 | The lock no longer holds a copy in GHSA-cf2h, GHSA-hqmv or GHSA-3924, and the production copy is outside GHSA-c859 and GHSA-g3hv | Phase 3 step 3 |
| P5 | Compile, lint, dependency floors and test:node results match main's on the same host | Phase 3 step 2 |
| P6 | The host VSIX validates and its shipped JavaScript equals main's | Phase 3 step 4 |

**Not claimed**: remediation of the minimatch code inlined in the shipped glob bundle (Q1); closure of #183 or #196; Node 22 behaviour (CI runs it); targets other than win32-x64.

- **D1**: one merge commit and one lock commit on the branch; the plan records commit before them.
- **D2**: PLAN, GATE TRIBUNAL, IMPLEMENT and SESSION SEAL ledger entries (branch-local numbering, re-chained at merge); evidence under `.failsafe/governance/evidence/minimatch-11.0.10/`; one GOVERNANCE_INDEX line per phase.

## Feature Inventory Touches

None. The change is the development and production lock only; no user-touchable feature changes and no shipped byte changes.

## CI Commands

- `npm ci` - clean install from the lock (in `FailSafe/extension`)
- `npm install --package-lock-only --ignore-scripts` - npm accepts the lock unchanged
- `npm ls minimatch --all` - installed minimatch copies
- `npm run compile` - TypeScript build
- `npm run lint` - lint
- `node --test src/test/scripts/dependencyFloor.test.cjs` - dependency floors
- `npm run test:node` - node --test suites
- `npm audit --json` - full advisory records, before and after
- `npm audit --omit=dev --json` - production advisory records, before and after
- `node scripts/package-target.cjs --host --out <scratch>/failsafe-minimatch-host.vsix` - host package
- `node scripts/validate-vsix.cjs <scratch>/failsafe-minimatch-host.vsix` - package, README and native SQLite validation
- `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <main-lock> package-lock.json` - entry-level lock diff from main
- `git diff --stat origin/main HEAD` - branch diff from main
