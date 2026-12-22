# #592 plan-time host and source facts (2026-12-21)

Recorded by the Governor while writing `plan-592-node22-toolchain.md` iteration 1, in the isolated worktree on protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc` (tree `d8cd6524078711b8640102679391d2bd97bde7ca`). Local user-profile paths are written as `<scratch>`. Nothing here is qualification evidence; the implement record re-checks every host fact at run time.

## Host (Windows 11 Pro 10.0.26300, x64)

- System Node: `C:\Program Files\nodejs\node.exe`, `v24.19.0`, npm 11.17.0. Not used for #592 qualification and not modified.
- Portable Node 22.24.0 from an earlier session (`<scratch>\node22\x\node-v22.24.0-win-x64`): the directory holds only `node_modules` (`corepack`, and `npm` with 153 dependency directories); `npm/node_modules/archy` holds only an `examples` directory and no `index.js` (the reported "archy missing" npm failure); there is no `node.exe`. It is an incomplete extraction and is not used.
- Chocolatey: `Get-Command choco -All` finds 0 commands; `Test-Path C:\ProgramData\chocolatey` is `False`; `ChocolateyInstall` is unset at Machine and User scope. Chocolatey is absent from this host without masking.
- winget: `C:\Users\<user>\AppData\Local\Microsoft\WindowsApps\winget.exe`, `winget --version` -> `v1.30.320` (T10c's Windows branch needs the real winget).
- Node release index (`https://nodejs.org/dist/index.json`, read 2026-12-21): newest 22.x is `v22.24.0` (2026-12-07, LTS Jod, security release); previous `v22.23.5` (2026-11-11). Newest 20.x is `v20.20.2` (Node 20 reached end of life on 2026-04-30). `SHASUMS256.txt` lines: `4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366  node-v22.24.0-win-x64.zip`; `56e5aacdeee7168871721b75819ccacf2367de8761b78eaceacdecd41e04ca03  node-v20.18.1-win-x64.zip`.

## Engine check (method and result)

No Node 20 binary is installed. The check applies npm's own engine checker to the lockfile instead of installing: `engine-check.cjs` (this directory) loads `checkEngine` from `npm-install-checks` 8.0.0 bundled with npm 11.17.0 (the same function `npm ci` uses for EBADENGINE, `semver.satisfies(node, engines.node, { includePrerelease: true })`) and applies it, with the npm version omitted, to every `packages` entry of a lockfile (v3) that records `engines.node`. Run under system Node 24.19.0; the evaluated Node version is an argument, so the result does not depend on the running Node.

`node engine-check.cjs "<npm 11.17.0 dir>" <lockfile> 20.18.1 22.0.0 22.12.0 22.23.5 22.24.0 24.19.0`

| Lockfile | Blob | 20.18.1 | 22.0.0 | 22.12.0 | 22.23.5 | 22.24.0 | 24.19.0 |
|---|---|---|---|---|---|---|---|
| main `d06c666b` `FailSafe/extension/package-lock.json` | `1a4727fc75b729f00abc21aa57f7ffa7583f96b0` | 6 | 0 | 0 | 0 | 0 | 0 |
| #750 head `aa4ce78a` (vsce 4.1.1) | `12695430dba369c386e0c90079f84305d45850e4` | 10 | 0 | 0 | 0 | 0 | 0 |

Under 20.18.1 on main: five dev `@csstools/*` packages (`>=20.19.0`) and the optional `better-sqlite3@13.0.3` (`>=22`). #750 adds `@azure/core-process@1.0.0` and `@azure/identity@4.14.1` (`>=22.0.0`, dev), `@vscode/vsce@4.1.1` (`>= 22`, dev) and `entities@9.0.0` (`>=20.19.0`, dev). Full lists: `engine-check-main-d06c666b.json`, `engine-check-pr750-aa4ce78a.json`. This reproduces Quinn's counts (6, 10, 0, 0) by a static method; it does not show what `npm ci` under Node 20 actually installs, which the plan does not depend on.

## Workflows

All seven workflows that install Node use `actions/setup-node` with `node-version` 22 (ten steps): `cross-platform-compile.yml` (33, single-quoted), `native-vsix-qualification.yml` (51, 159; plus `node:22-alpine` at 145-146), `pr-full-test.yml` (35), `release.yml` (80, 297), `repo-standards-enforcement.yml` (36), `voice-pack-candidate.yml` (81, 184), `vsix-proprietary-guardrails.yml` (31). The other four workflows (`dependency-review`, `oss-sast`, `skills-governance-enforcement`, `wiki-init`) install no Node. None reads `.nvmrc` (`node-version-file` appears nowhere). `cross-platform-compile.yml` line 42 is the only Windows Node test step: `node --test src/test/scripts/g4RecordAtomicity.test.cjs`; T10c is not run on any Windows CI leg.
