# IMPLEMENTATION - minimatch 11.0.10 lockfile update

**Plan**: `.failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md` (iteration 1, sha256 8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae)
**Audit**: `AUDIT-PLAN-iter1-r1.md` (sha256 6b2c4279607000a00afb828430304838b44dd9c651ac6120d97c370bd3256081), the format-only reissue of `AUDIT-PLAN-iter1.md` (PASS L2, ledger #1154, reissue #1155)
**Session**: `2026-12-22T0127-bae2c3`
**Branch**: `fix/minimatch-11.0.8-lockfile`, worktree `C:/dev/mythologiq/failsafe-minimatch`. The branch name still says 11.0.8 and was not renamed; the head locks 11.0.10.
**Implementer**: AI Specialist (claude). No human reviewed this record.
**Toolchain (qualification host)**: Windows 11 Pro 10.0.26300; `node -v` v24.19.0; `npm -v` 11.17.0 (system Node). CI runs Node 22; Node 22 behaviour is not claimed here.

## Gate entry

| Check | Command | Result |
|---|---|---|
| Governance health | `qor-logic governance-health --profile skill-entry` (qor-logic 0.176.1) | rc 0, 8 of 8 OK |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0127-bae2c3/audit.json` | 0 findings, rc 0 (on the reissue; the original report gave `report-unreadable`, rc 1, which stopped the first implement attempt before any change) |
| Intent lock | `qor-logic reliability intent_lock capture --session 2026-12-22T0127-bae2c3 --plan .failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md --audit .agent/staging/AUDIT_REPORT.md` | `LOCKED: 2026-12-22T0127-bae2c3`, rc 0, captured at HEAD dc37cc28 |

Deviation: `governance_helpers.current_phase_plan_path()` raises `InterdictionError: Not on a phase branch: 'fix/minimatch-11.0.8-lockfile'`, so the plan path was passed explicitly. It is the target recorded in `audit.json`.

## Phase 1: absorb main

- `git fetch origin main`: origin/main is `d06c666b10ce622ed25868aa3f9b84aa025233fc`, unchanged from the plan baseline.
- `git merge --no-ff d06c666b...` -> merge commit `8a883710`, no conflict (ort). No rebase.
- `git diff --stat d06c666b HEAD -- FailSafe/` -> `FailSafe/extension/package-lock.json | 6 +++---` only; lock blob `c082614eed987983e1c7159bdaa6762bc0ae6d27` (as planned).

## Phase 2: lock 11.0.10

- From `FailSafe/extension`: `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/setmm.cjs package-lock.json package-lock.json`.
- Lock blob `c3deba54a289d5b15d82b3377fa31cc1a78d3db3` (as planned). Work-tree sha256 (CRLF, core.autocrlf) `9a657f6cbf9ba97bd3383b258feb3cc660ac4ac20684ac8c0285e8c67f36125a`; LF-normalized sha256 `b2a3356db5c74c46bf3247f08bc2517b2be78bbddceb8ff1b4fbb515d0b9bcc0`, equal to the Judge's R3.
- `npm install --package-lock-only --ignore-scripts`: "up to date, audited 675 packages", rc 0; lock sha256 identical before and after (9a657f6c... both times, run twice).
- `lockdiff.cjs <main lock> package-lock.json`: removed 0, added 0, changed 1 (`node_modules/minimatch 11.0.5 -> 11.0.10 version,resolved,integrity`), top-level diffs `[]`.
- `git diff` of the lock is the three lines version, resolved and integrity (`sha512-L3/cjhQ5...WQs9Tw==`) of `node_modules/minimatch`. `package.json` blob `58dbcd373e02a414c2bd15554ef13f10a0d736a9`, unchanged; no `overrides` change.
- Commit `63f345e2` `build(deps): lock minimatch 11.0.10 for glob 14 (lockfile only)`.

## Phase 3: verification on 63f345e2

| Step | Command | Result |
|---|---|---|
| Clean install | `npm ci` | rc 0, "added 674 packages, audited 675"; lock sha256 unchanged (9a657f6c); installed `node_modules/minimatch` 11.0.10. npm 11.17.0 printed `allow-scripts` warnings for @vscode/vsce-sign, better-sqlite3, esbuild and keytar; better-sqlite3 loads (`:memory:`, ABI 137) and `@esbuild/win32-x64` is present. |
| Copy census | `npm ls minimatch --all` | rc 0; `glob@14.0.6` -> `minimatch@11.0.10`; dev copies unchanged: 9.0.9 under @typescript-eslint/typescript-estree, @vscode/test-cli and mocha; 10.2.5 under @vscode/vsce; 3.1.5 under @eslint/eslintrc, @humanwhocodes/config-array, eslint, rimraf (glob 7.2.3) and test-exclude |
| Compile | `npm run compile` | rc 0 |
| Lint | `npm run lint` | rc 0; 0 errors, 148 warnings |
| Dependency floors | `node --test src/test/scripts/dependencyFloor.test.cjs` | rc 0; tests 7, pass 7, fail 0 |
| Node suites | `npm run test:node` | rc 0; tests 1610, suites 110, pass 1598, fail 0, cancelled 0, skipped 12, duration 364556 ms. All 12 skips are POSIX-only or file-symlink rows (EPERM without Developer Mode on win32). |
| Extension host | `npm test` (one attempt) | rc 1, **not run**. pretest `build:package` completed, then VS Code 1.122.1 refused to launch twice: `checkInnoSetupMutex: vscode-updating still held after 31118ms, giving up` / `Error: Code is currently being updated. Please wait for the update to complete before launching.` A VS Code installer held the update mutex (`CodeSetup-stable-5333c1dd` PIDs 42456 and 40816). It was not stopped. No extension-host test result is claimed. |

Host-only failures expected from earlier cycles (tar voice-pack tests, pip blocked by Application Control) did not occur in this run: test:node reported 0 failures, so there was no failure to compare against main.

### npm audit (scratch copies of package.json and lock; before = main d06c666b, after = 63f345e2)

| Mode | Before | After |
|---|---|---|
| full | 22 (9 high, 13 moderate); `minimatch` high, 5 nodes incl. `node_modules/minimatch`, via GHSA-c859, GHSA-cf2h, GHSA-g3hv, GHSA-hqmv | 22 (8 high, 14 moderate); `minimatch` moderate, 4 dev nodes (typescript-estree, test-cli, vsce, mocha nested copies), via GHSA-c859, GHSA-g3hv |
| --omit=dev | 2 high (minimatch: `node_modules/minimatch` via GHSA-c859, GHSA-cf2h, GHSA-hqmv; ws) | 1 high (ws); no minimatch record |

In both modes, every non-minimatch record is identical before and after. The after-reports do not cite GHSA-cf2h, GHSA-hqmv or GHSA-3924 and do not list `node_modules/minimatch`. Report sha256: before full 3ae6349c2e34e0a5b610f074b06442deef1821debd260bb4f0756c138edf2938, before prod 32743b8a610cd2fc65f38cb52bae501227f4355376415fb028bdce01388285eb, after full 399718791dcc3db05852daf9b21f346580c06c23b09c7110182a6298221c4677, after prod 855e36f62015a09a0e59a17bce3827d33826a6ed362df9762c8a43ef2194c5b1.

### Package and shipped-byte comparison

- `node scripts/package-target.cjs --host --out <scratch>/failsafe-minimatch-host.vsix`: rc 0, 195 files, 7.49 MB.
- `node scripts/validate-vsix.cjs <scratch>/failsafe-minimatch-host.vsix`: rc 0; `[PASS]` release metadata v6.0.13, native SQLite win32-x64, packaged hygiene, VSIX validated.
- The VSIX has no entry containing `minimatch`; its only `node_modules` folder is `better-sqlite3`.
- Reference: `git archive d06c666b FailSafe` in scratch, `npm ci --ignore-scripts` (installed minimatch 11.0.5), `node scripts/bundle.cjs` rc 0.
- `extension/dist/extension/main.js` in the VSIX: sha256 `2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8`, byte-equal to the reference; one `// node_modules/glob/dist/esm/index.min.js` marker, zero `// node_modules/minimatch/` markers.
- `extension/dist/acp-proxy.js`: sha256 `af22740bfb757f264d1e1b41b68cd8d28429c8250adf70ae79f91a6aa45f7e30`, byte-equal to the reference.
- All 143 `extension/dist/` files in the VSIX are byte-equal to the reference `dist/` tree.

## What this change does and does not do

- Does: moves the locked and installed `node_modules/minimatch` (npm's production classification) from 11.0.5 on main to 11.0.10. This takes the lock out of GHSA-cf2h, GHSA-hqmv and GHSA-3924, and the production copy out of GHSA-c859 and GHSA-g3hv. Alerts #193 and #192 are expected to close after merge; #196 and #183 stay open on the dev 9.0.9/10.2.5 copies (read-only expectation, not verified here).
- Does not: change the shipped extension. glob 14.0.6's `index.min.js` inlines minimatch 11.0.5 source, so the shipped JavaScript is byte-identical to main and its exposure to GHSA-cf2h, GHSA-hqmv and GHSA-c859 is unchanged. The shipped extension is **not** remediated by this change (plan Q1; glob 14.0.8 is an owner decision).

## Record notes (Judge observations, not rewritten in sealed files)

- `lock-tools/lockdiff.cjs` keeps its header comment "#750 evidence"; the tool was reused unchanged from #750. It was committed with the plan at 97a69434 and is not edited here.
- `lock-tools/setmm.cjs` is listed as NEW in the plan's Phase 2 table. It was committed with the plan at 97a69434 and was used, not created, in this pass.
- The branch name says 11.0.8. It was not renamed; the head locks 11.0.10.

## Razor and scope

No source, test, script, workflow or `package.json` file changed. Under `FailSafe/`, only `package-lock.json` changed (3 lines). Section 4: no function or file added on the build path. Step 9.5 simplification: no refinement is applicable (a lock-entry change). FEATURE_INDEX: no touch (plan "Feature Inventory Touches: None"). BACKLOG: no minimatch blocker entry.

## Commits

- `8a883710` merge: main d06c666b into minimatch lock update (preserve #749 #751 #752)
- `63f345e2` build(deps): lock minimatch 11.0.10 for glob 14 (lockfile only)
- records commit (this file, implement gate, ledger #1156, GOVERNANCE_INDEX line)

Not sealed, pushed or merged.
