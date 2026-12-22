# #592 implementation record (plan-592 iteration 1)

**Plan**: `.failsafe/governance/plans/plan-592-node22-toolchain.md` (iteration 1, sha256 `e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201`)
**Audit**: GATE TRIBUNAL PASS, L2, ledger #1154 (`AUDIT-PLAN-iter1.md`, sha256 `b61ad823...4a78`); gate `.qor/gates/2026-12-22T0110-5220fd/audit-iter1.json`, human_oversight `override` under owner authorization 8 (`OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e...d855`). No human reviewed the audit gate.
**Session**: `2026-12-22T0110-5220fd`
**Author**: the Qor-logic Specialist (AI, Claude). Nothing here was reviewed by a human.
**Host**: Windows 11 Pro 10.0.26300 x64. Local paths are written as `<scratch>` (session scratchpad) and `<user>`.

## Commits (branch `fix/592-node22-toolchain`, not pushed)

| Commit | Content |
|---|---|
| `a5e77194` | Audit gate (override), report copy at `.agent/staging/AUDIT_REPORT.md`, ledger #1154, Governance Index line |
| `737f878a` | Phase 1: `nodeToolchainParity.test.cjs`, `packageTargetNodeGuard.test.cjs`, `nodeVersionPreload.cjs`; intent lock (captured at `a5e77194`) |
| `f585f0c0` | Phase 2: both `.nvmrc` = `22`; LD2 guard in `package-target.cjs`; LD5 prose |
| this commit | Phase 3 records: this file, `qual/`, FX950 row, implement gate, ledger #1155, Governance Index line |

`verdict_reconcile` on the staged report against `audit.json`: 0 findings. `intent_lock capture`: LOCKED (plan hash `e32c46ed...`, audit hash `b61ad823...`, head `a5e77194`). The explicit plan path was used because the frozen resolver refuses `fix/` branches.

## LD7 toolchain (exact versions)

Downloaded from `https://nodejs.org/dist/` into new empty directories under `<scratch>/node-dl/`, extracted into their own directories, and used only through a per-process `PATH` prefix. The system Node (24.19.0) and the user `PATH` were not changed.

| Release | Zip sha256 (= `SHASUMS256.txt` line = HOST-FACTS) | `SHASUMS256.txt` sha256 | Signature (`.sig` and `.asc`) |
|---|---|---|---|
| `node-v22.24.0-win-x64.zip` | `4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366` | `cca1065fd6c115a5e36949bce2f9a9f4902580a953e23e5f35a9af274452ebae` | Good, EDDSA key `5BE8A3F6C8A5C01D106C0AD820B1A390B168D356` (Antoine du Hamel), made 2026-12-09 |
| `node-v20.18.1-win-x64.zip` | `56e5aacdeee7168871721b75819ccacf2367de8761b78eaceacdecd41e04ca03` | `74f47c6be3c28525ee7c04d785314e82c80c08696db15b8bf7e978b3eba7080f` | Good, RSA key `CC68F5A3106FF448322E48ED27F5E38D5B0A215F` (marco-ippolito), made 2024-11-20 |

- **Keyring provenance (audit F8)**: `https://github.com/nodejs/release-keys`, shallow clone at commit `aa9c60e03ede6da1e133786ee621a6083b3a5e71` (2026-12-17). All 30 `keys/*.asc` were imported into a new empty `GNUPGHOME` under `<scratch>`; `keys.list` (30 lines, sha256 `fba781c42565d06b090fae314004455c1f29462e7773abef08da083e83a75f72`) lists both signing fingerprints (lines 28 and 26). gpg is GnuPG 2.4.9 (Git for Windows). gpg reports the keys as not certified by a trusted signature: trust rests on the release-keys repository fetched over HTTPS, not on a web of trust.
- **Qualification toolchain**: `node --version` = `v22.24.0`, `npm --version` = `10.9.9` (the npm bundled in the verified zip), both resolved from the extracted directory.
- **Negative-case toolchain**: `node.exe --version` = `v20.18.1`, used only for the run below.

## Red then green (Node 22.24.0)

- **Red** (`qual/phase1-red-node22.txt`), at `737f878a` whose `FailSafe/`, `.nvmrc` and `.github/` equal `d06c666b`: 7 tests, 2 pass, 5 fail. N1 fails (`'20.18.1'` does not match `^\d+$`), N2 fails (`cross-platform-compile.yml declares Node 22; .nvmrc declares 20.18.1`), N3 fails (`19.99.99` reaches `usage:`), G1 and G2 fail (no refusal; `usage:` reached). G3 and G4 pass; G3 also shows that the preload's loader wrapping reports `./native-targets.cjs` on Node 22.24.0.
- **Green** (`qual/phase2-green-node22.txt`), at `f585f0c0`: 7 tests, 7 pass. G1 passing under Node 22.24.0 closes audit residual F7: the `process.versions.node` redefinition works on Node 22.24.0.
- Both `.nvmrc` files are blob `2bd5a0a98a36cc08ada88b804d3be047e6aa5b8a` (`22` and LF, 3 bytes).

## Real Node 20.18.1 negative case

From the repository root at `f585f0c0`, after `npm ci` (so `node_modules/better-sqlite3/prebuilds/win32-x64.node` existed and the old prebuild precondition would have passed):

```
<scratch>/node-dl/n20/node-v20.18.1-win-x64/node.exe FailSafe/extension/scripts/package-target.cjs --host --out <scratch>\592-impl\n20-out\n20.vsix
[FAIL] unsupported-packaging-node: 20.18.1; use Node 22 (see .nvmrc) and run npm ci.
exit=1
```

The output directory stayed empty (no `n20.vsix`), and no `FailSafe/extension/runtime` directory was created.

## Node 22 host package

`node scripts/package-target.cjs --host --out <scratch>\592-impl\n22-out\n22-host.vsix` exit 0 (195 files, 7.49 MB, sha256 `bf6b9cd6bb6eb04e955bb4bce161d7ce93b251be6c2ee840c839c25719c899a2`); `validate-vsix.cjs` exit 0 (`qual/host-vsix-validate-node22.txt`: native SQLite binary matches win32-x64). Sanity check: `node scripts/package-target.cjs no-such-target` exits 1 with `usage:`.

## LD8 T10c (Windows, Chocolatey absent)

Host facts at run time: `Get-Command choco -All` finds 0 commands; `Test-Path C:\ProgramData\chocolatey` is `False`; `ChocolateyInstall` is unset at Process, User and Machine scope (and in the test shell); `winget --version` is `v1.30.320` at `C:\Users\<user>\AppData\Local\Microsoft\WindowsApps\winget.exe`. No masking was needed or applied.

- Standalone, after `npm run compile` (`qual/t10c-standalone-node22.txt`): 9 tests, 9 pass; `T10c precondition` ok and `T10c: the bootstrap runner starts the installers from their known locations only` ok. With `ChocolateyInstall` unset and `C:\ProgramData\chocolatey\bin\choco.exe` absent, the test's `fs.existsSync(chocoPath)` is false, so it takes the `assert.rejects` branch, and its following `assert.deepEqual(marks(), [])` passed (the planted `choco.exe` never ran).
- Inside the full `test:node`: both T10c tests ok in both head runs (subtests 934 and 935).

## Full qualification (Node 22.24.0, npm 10.9.9)

Baseline is an independent scratch clone at `d06c666b` (not a worktree), installed and run with the same Node and npm.

| Step | Head `f585f0c0` | Baseline `d06c666b` |
|---|---|---|
| clean `npm ci` | exit 0; no EBADENGINE; npm's audit summary reports 22 existing vulnerabilities (the #695 lane) | exit 0 |
| `npm run compile` | exit 0 | exit 0 |
| `npm run lint` | exit 0; 0 errors, 148 warnings | 0 errors, 148 warnings |
| `test:runner-coverage` | PASS, 805 files (142 node) | PASS, 803 files (140 node) |
| `test:citation-parity` | pass (61 plans) | pass (60 plans) |
| `npm test` (vscode-test 1.122.1) | not run: `Error: Code is currently being updated` (Inno Setup mutex `vscode-updating` held by the owner's running VS Code), twice | same error, twice |
| `test:node` | run 1 (clean tree, before any bundle): 1477 tests, 1460 pass, 5 fail, 12 skipped. Run 2 (after `build:package`): 1477 tests, 1462 pass, 3 fail, 12 skipped | 1470 tests, 1456 pass, 2 fail, 12 skipped |
| `test:ui` (Playwright) | run 1: 263 pass, 1 fail, 4 skipped; run 2: 260 pass, 4 fail, 4 skipped | 262 pass, 2 fail, 4 skipped |

`npm run test:all` therefore does **not** pass on this host, at head or at baseline: its chain stops at `npm test` on the VS Code update mutex, so its later legs were run individually above. The extension-host suite (597 vscode-test files) was not executed by this cycle. No change in this branch touches code that suite loads.

Failure classification:
- **containmentMatrix.read / .write** (both head runs, baseline): the test process exits `3221226505` (`0xC0000409`). Identical at baseline under the same Node; the known Node 22 host failure.
- **bundleDeps (3 subtests)**, head run 1 only: `no bundle at ...dist/extension/main.js: run npm run bundle first` on a clean tree. A precondition: `test:all` builds the bundle in `pretest` before `test:node`, and the suite passes in head run 2.
- **g4TokenTime "a token stays valid after its TSA signer expires"**, head run 2 only: the test makes a TSA signer valid for 8000 ms and must checkpoint before it expires; under full-suite load the token was stamped after expiry (`certificate has expired`, verdict REFUSED). It passed in head run 1, at baseline and standalone at head (14/14). Load-dependent timing; no file it uses changed.
- **Playwright**: every failure is a 45 s timeout (`browserContext.newPage` setup or an `afterEach` hook), and the failing set differs on every run (head: bus-renderer-flow; then brainstorm-tab x2, bus-renderer-flow, command-center-glossary; baseline: brainstorm-tab, monitor-a11y). `bus-renderer-flow.spec.ts` passes standalone at head (2/2). No UI source changed.
- Expected host issues that did **not** recur: tar voice tests (`package:voice-pack` wrote the tar.gz) and pip blocked by Application Control.

## Section 4 Razor

Measured with the TypeScript AST (`<scratch>/592-tools/razor.cjs`):

| File | Lines | Longest function | Control nesting | Nested ternaries |
|---|---|---|---|---|
| `scripts/package-target.cjs` | 105 (from 98) | 22 (`main`, unchanged) | 1 | 0 |
| `src/test/scripts/nodeToolchainParity.test.cjs` | 83 | 30 (describe body) | 2 | 0 |
| `src/test/scripts/packageTargetNodeGuard.test.cjs` | 77 | 39 (describe body) | 1 | 0 |
| `src/test/scripts/nodeVersionPreload.cjs` | 34 | 6 | 1 | 0 |

## Implement-time notes required by the audit

- **F8**: keyring source and fingerprints are recorded under LD7 above.
- **F10 (D4.d owner-instruction source)**: the owner's #592 directive, relayed to this cycle by the coordinator session, required eight-target packaging and SQLite persistence evidence to be coordinated with #502, reusing valid evidence. The owner's verbatim text of that directive is not stored in this repository; the citation is that coordinator relay. Owner authorization 8 (verbatim, in this directory) separately decides `22` for both `.nvmrc` files and requires the exact Node and npm versions to be recorded.
- **F11**: `voice-pack-candidate.yml` has a `pull_request` path filter on `package-target.cjs`, so it runs **once per PR push** while that file is in the PR diff (draft or ready), not once. No workflow change.
- **F13**: plan-592 and #502 unit A both edit the `docs/FEATURE_INDEX.md` FX950 row (and both update `docs/SYSTEM_STATE.md`). Whichever lands second gets a mechanical one-line conflict in that row: keep both additions. Ledger and Governance Index re-chain as in plan Q2.
- **F14**: `.github/ISSUE_TEMPLATE/bug_report.yml` line 63 (`Node.js version: [e.g., 20.18.1]`) is left intentionally: it is an example of a reporter's environment, not a toolchain declaration, and it is under `.github/`.

## Documentation

- FX950 row: `packageTargetNodeGuard.test.cjs` added to the test path; behaviour note added.
- `docs/ARCHITECTURE_PLAN.md` toolchain line updated in Phase 2 (LD5). The plan adds no source file, only tests under the existing `src/test/scripts/`.
- `docs/SYSTEM_STATE.md` is not changed by this pass; it is synchronized at substantiation.

## Deviations and disclosures

- `test:all` does not complete on this host (VS Code update mutex at head and baseline). This is reported, not claimed as a pass.
- No masking of Chocolatey was needed.
- The Node 20 negative case was run after `npm ci` so the prebuild existed; that is the harder case the plan describes.
- Scope held: no file under `.github/`, no `package.json`, lockfile, `engines.vscode`, `release.yml` or `bug_report.yml` change (`git diff --stat d06c666b HEAD`).

## Status and open items

Implemented; not sealed, pushed or merged. Platform acceptance (LD9 conditions 1 and 2: eight-target packaging under Node 22 and installed-host SQLite persistence by #502 evidence) is pending and not claimed; #592 stays open until those hold. Next: independent `/qor-substantiate`.
