# Plan evidence: minimatch 11.0.10 lockfile update

Collected 2026-12-22 by the Governor (AI) for `plan-minimatch-11-0-10-lockfile.md`, iteration 1. No human reviewed it. Read-only against the repository; prototypes ran in a scratch directory outside it.

- Host toolchain: Node v24.19.0, npm 11.17.0 (system), git 2.55.0.windows.3, Windows 11.
- Baseline: protected main `d06c666b10ce622ed25868aa3f9b84aa025233fc`, `FailSafe/extension/package-lock.json` blob `1a4727fc75b729f00abc21aa57f7ffa7583f96b0`, sha256 `75caec4c1ece017707a09b06ff4afcf2f377bb97037530dd87b859b97d879f2c`.
- Branch: `fix/minimatch-11.0.8-lockfile` at `2910872b7359a2895c09e41e99abaa4a5f7faab2` (lock blob `01fa53864106af9a97f5a0cacc21ecf579523661`), parent `0b33a832`; 1 ahead of and 4 behind main; not on the remote.
- Owner decision: authorization 8 (scratchpad file `OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`): minimatch 11.0.10, lockfile-only where possible, advisories verified, no unrelated dependency changes or incompatible transitive overrides.

## E1 Every minimatch copy in main's lock

Output of `node lock-tools/mmcopies.cjs <main lock>` is in `minimatch-copies-main-d06c666b.txt`. Summary:

| Lock path | Version | Flag | Required by (range) |
|---|---|---|---|
| `node_modules/minimatch` | 11.0.5 | prod | `glob` 14.0.6 `^11.0.5` |
| `node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch` | 9.0.9 | dev | typescript-estree 6.21.0 `9.0.3` (raised by the existing `"minimatch@9": "^9.0.9"` override) |
| `node_modules/@vscode/test-cli/node_modules/minimatch` | 9.0.9 | dev | test-cli 0.0.11 `^9.0.3`; its glob 10.5.0 `^9.0.4` |
| `node_modules/mocha/node_modules/minimatch` | 9.0.9 | dev | mocha 11.8.0 `^9.0.5`; its glob 10.5.0 `^9.0.4` |
| `node_modules/@vscode/vsce/node_modules/minimatch` | 10.2.5 | dev | vsce 3.9.2 `^10.2.2`; its glob 13.0.6 `^10.2.2` |
| `node_modules/@eslint/eslintrc/node_modules/minimatch` | 3.1.5 | dev | eslintrc 2.1.4 `^3.1.2` |
| `node_modules/@humanwhocodes/config-array/node_modules/minimatch` | 3.1.5 | dev | config-array 0.13.0 `^3.0.5` |
| `node_modules/eslint/node_modules/minimatch` | 3.1.5 | dev | eslint 8.57.1 `^3.1.2` |
| `node_modules/rimraf/node_modules/minimatch` | 3.1.5 | dev | rimraf's glob 7.2.3 `^3.1.1` |
| `node_modules/test-exclude/node_modules/minimatch` | 3.1.5 | dev | test-exclude 6.0.0 `^3.0.4`; its glob 7.2.3 `^3.1.1` |

The 3.1.5 copies are below every advisory's lower bound (>= 7.0.0).

## E2 Advisories (read with `gh api`, read-only, 2026-12-22)

| Alert | GHSA / CVE | Severity | Vulnerable | Patched | Alert scope |
|---|---|---|---|---|---|
| #193 | GHSA-cf2h-pxjq-68xw / CVE-2026-140008 | high | >= 11.0.0, <= 11.0.6 | 11.0.7 | runtime, open |
| #192 | GHSA-hqmv-qgp3-jx75 / CVE-2026-140007 | medium | >= 11.0.3, <= 11.0.7 | 11.0.8 | runtime, open |
| #196 | GHSA-c859-jr93-m5j4 / CVE-2026-140006 | medium | >= 7.4.0, <= 11.0.7 | 11.0.8 | runtime, open |
| #183 | GHSA-g3hv-75wg-m249 / CVE-2026-118764 | medium | >= 7.0.0, < 11.0.1 | 11.0.1 | development, open |
| none on main | GHSA-3924-r96c-gp9w / CVE-2026-141514 | low | >= 11.0.6, <= 11.0.9 | 11.0.10 | (11.0.8 on this branch falls in it) |

Each advisory lists one vulnerable range for `minimatch` and no backport to 9.x or 10.x. Latest releases: 9.x is 9.0.9 (`legacy-v9` dist-tag), 10.x is 10.2.6; both lie inside GHSA-g3hv and GHSA-c859.

## E3 minimatch 11.0.10

- `npm view minimatch@11.0.10`: engines `node: "20 || >=22"`; dependencies `brace-expansion ^5.0.12`, `@isaacs/nonrecursive-glob-match ^1.1.0` (the same as 11.0.5 and 11.0.8, which the lock already satisfies with 5.0.12 and 1.1.0); published 2026-11-30T19:39:15Z (22 days before this plan, past a 14-day cooling period); license BlueOak-1.0.0; no install scripts.
- `npm pack minimatch@11.0.10`: integrity `sha512-L3/cjhQ5E6lft0VCp/2mO3Ic74RnutKy3rz7iGwp/6w1hKcO262g2rbfacFyw6eBig5OdI0nu5PpuA0/WQs9Tw==`, equal to the registry's `dist.integrity`; the tarball's package.json repeats the engines and dependencies.
- glob 14.0.6 declares `minimatch: ^11.0.5`; 11.0.10 satisfies it.

## E4 Lock prototype

1. `git merge-tree --write-tree 2910872b d06c666b` -> tree `7506af4efd3c45e753fd5734f6bece542ab22168`, no conflict; `git diff --stat d06c666b 7506af4e` -> only `FailSafe/extension/package-lock.json | 6 +++---` (the 11.0.8 entry); merged lock blob `c082614eed987983e1c7159bdaa6762bc0ae6d27`.
2. `node lock-tools/setmm.cjs <merged lock> <out>` -> lock with only the `node_modules/minimatch` version, resolved and integrity rewritten; git blob `c3deba54a289d5b15d82b3377fa31cc1a78d3db3`, sha256 `b2a3356db5c74c46bf3247f08bc2517b2be78bbddceb8ff1b4fbb515d0b9bcc0`.
3. `lockdiff.cjs` main -> prototype: removed 0, added 0, changed 1 (`node_modules/minimatch 11.0.5 -> 11.0.10 version,resolved,integrity`), top-level diffs none (`lockdiff-main-to-prototype.txt`). `git diff --no-index --stat`: 3 insertions, 3 deletions.
4. With main's `package.json` (blob `58dbcd37`, unchanged on the branch): `npm install --package-lock-only --ignore-scripts` -> "up to date", lock byte-identical; `npm ci --ignore-scripts` -> exit 0, 674 packages, lock byte-identical afterwards; installed `node_modules/minimatch` 11.0.10; `npm ls minimatch --all` shows the ten copies of E1 with only the glob copy changed.

## E5 npm audit (registry, same host, scratch copies of package.json and lock)

| Lock | Full audit | `--omit=dev` | minimatch record |
|---|---|---|---|
| main d06c666b (11.0.5) | 22: 9 high, 13 moderate | 2 high (minimatch, ws) | high; nodes include `node_modules/minimatch`; via g3hv, cf2h, c859, hqmv |
| branch merged with main (11.0.8) | 22: 8 high, 14 moderate | 1 low (minimatch), 1 high (ws) | moderate; nodes include `node_modules/minimatch`; via g3hv, c859, 3924 |
| prototype (11.0.10) | 22: 8 high, 14 moderate | 1 high (ws) | moderate; nodes are the four dev 9.0.9/10.2.5 copies only; via g3hv, c859 |

The record count stays 22 because the remaining dev copies keep a `minimatch` record; its severity falls from high to moderate. GHSA-3924 appears at 11.0.8 and not at 11.0.10. Every other record (ws, parse5, cheerio, css-what, semver, @azure, @typescript-eslint, glob, mocha, @vscode/*) is unchanged and out of scope.

## E6 What ships: glob inlines its own minimatch

- glob 14.0.6 `exports["."]` maps `import` to `./dist/esm/index.min.js`, a self-contained minified bundle whose only imports are `node:` modules. Its source map lists `../../node_modules/minimatch/src/index.ts`, `escape.ts`, `unescape.ts`, `assert-valid-pattern.ts`, brace-expansion and @isaacs/nonrecursive-glob-match.
- `node lock-tools/inlined.cjs`: the inlined `minimatch/src/index.ts` is byte-equal to the 11.0.5 release's source (from its `dist/esm/index.js.map` `sourcesContent`) and differs from 11.0.3, 11.0.4 and 11.0.6 through 11.0.10. glob 14.0.7 also inlines 11.0.5; glob 14.0.8 and 14.0.9 inline 11.0.10 and declare `minimatch: ^11.0.8`.
- The extension bundle `dist/extension/main.js` contains the module marker `// node_modules/glob/dist/esm/index.min.js` and no `// node_modules/minimatch/` marker. `.vscodeignore` excludes `node_modules/**` apart from better-sqlite3.
- Reference build (git archive of d06c666b, `npm ci --ignore-scripts`, `node scripts/bundle.cjs`) with main's lock and with the prototype lock: `dist/extension/main.js` sha256 `2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8` and `dist/acp-proxy.js` sha256 `af22740bfb757f264d1e1b41b68cd8d28429c8250adf70ae79f91a6aa45f7e30` in both.

Consequence: the lock update clears the lock-level alerts and npm audit records for the production copy, but the shipped extension's glob code keeps minimatch 11.0.5 logic, inside GHSA-cf2h, GHSA-hqmv and GHSA-c859, whatever the lock says. Only a glob release that inlines a fixed minimatch (14.0.8 or later, `^14.0.6` admits it lockfile-only) changes the shipped code. That is outside this item's owner-approved scope and is raised as an open question.

## E7 Interaction with #750 (@vscode/vsce 4.1.1)

`git merge-tree --write-tree aa4ce78a d06c666b` gives #750's merged lock (blob `303ac33110b6caa0184ed08ab58aa12350002206`): vsce's nested minimatch becomes 10.2.6 (vsce 4.1.1 `^10.2.6`) and vsce's nested glob 13.0.6 copy goes away. A three-way `git merge-file` of the prototype lock and #750's merged lock over main's lock merges without conflict and holds `node_modules/minimatch` 11.0.10 with vsce's 10.2.6. 10.2.6 is still inside GHSA-g3hv and GHSA-c859, so #750 does not close #183 or #196.
