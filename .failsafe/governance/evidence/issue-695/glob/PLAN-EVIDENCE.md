# Plan evidence: #695 glob lane (bundled minimatch)

Plan: `.failsafe/governance/plans/plan-695-glob-bundled-minimatch.md` (iteration 1).
Baseline: main `ca910543e0c106d2fbe520f567fcd53589352e57` (verified with `git ls-remote origin refs/heads/main` on 2026-12-22).
Compared lane: #756 head `84ebab544d33b695ae69cbdbd30eccb5e6a0d7f5` (`git ls-remote origin refs/heads/fix/minimatch-11.0.8-lockfile` on 2026-12-22).
Owner authorization 12: sha256 `e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8` (held outside the repository).

Host and tools: Windows 11 Pro; Node v24.19.0; npm 11.17.0; esbuild 0.28.1 (from main's lock); TypeScript 5.9.3; mocha 11.8.0; gh 2.101.0; Python 3.11.9; qor-logic 0.176.1.

Path placeholders: `<scratch>` is a session scratch directory outside the repository; `<repo>` is this worktree; `<main-checkout>` is the primary checkout of the same repository. Downloaded tarballs were packed with `npm pack <pkg>@<version> --ignore-scripts` and each was extracted into its own directory; the tools take paths as arguments and were run from a separate directory.

Everything here was run before any repository change. Nothing was installed into the worktree.

## Files

| File | What it records | Command |
|---|---|---|
| `inline-census-output.txt` | Which release of each inlined package (minimatch, @isaacs/nonrecursive-glob-match, brace-expansion, balanced-match, path-scurry, lru-cache, minipass) is byte-equal to what glob 14.0.6, 14.0.9, 15.0.0, 15.0.5-15.0.9 inline, ESM and CommonJS | `node tools/inline-census.cjs <scratch>/dl/x` |
| `advisories-output.txt` | Maintainer advisories of isaacs/minimatch, isaacs/node-glob, isaacs/path-scurry, isaacs/nonrecursive-glob-match, juliangruber/brace-expansion, juliangruber/balanced-match, and presence of each in the global advisory database | `gh api repos/<owner>/<repo>/security-advisories`; `gh api advisories/<ghsa> --jq .type` |
| `registry-output.txt` | Publish times (cooling arithmetic), declared dependencies and engines, registry integrity and packed-tarball sha512/sha256 | `npm view <pkg> time --json`; `npm view <pkg>@<v> dependencies engines --json`; `npm view <pkg>@<v> dist.integrity`; `openssl dgst -sha512 -binary`; `sha256sum` |
| `lock-prototype-output.txt` | The LD2 command on copies of main's and #756's `package.json` and `package-lock.json`, the resulting lock deltas, and `npm audit --package-lock-only` with and without `--omit=dev` on all four | `npm install glob@15.0.7 --package-lock-only --ignore-scripts --before=2026-12-17T17:47:00Z`; `node tools/lockdiff.cjs <before> <after>`; `npm audit --package-lock-only [--omit=dev] --json` |
| `bundle-prototype-output.txt` | Bundles built from `git archive ca910543` with main's lock and with prototype A's lock: sha256 values, glob markers, installed `index.min.js` sha256, section diff | `npm ci --ignore-scripts`; `node scripts/bundle.cjs`; `node tools/section-diff.cjs <base> <head> [--normalize]` |
| `glob-parity-output.txt` | FailSafe's four runtime `globSync` calls and the test-runner `glob` call under packed glob 14.0.6 and 15.0.7, over two trees | `node tools/glob-parity.cjs <A> <B> <cwd>` |
| `head-prototype-checks-output.txt` | `tsc --noEmit`, FX344 under plain mocha, censusCore and dependency-floor suites on the head prototype tree | as recorded in the file |

## Tools

- `tools/inline-census.cjs`: reads each glob release's `dist/{esm,commonjs}/index.min.js.map`, groups `sources` by `node_modules/<pkg>/`, and lists the extracted releases of `<pkg>` whose `src/*` (from their own `dist/esm/*.js.map` `sourcesContent`) or `dist/esm/index.min.js` are byte-equal to every inlined file. Limitation: glob 15.0.9's map and newer minimatch maps carry `null` `sourcesContent` for some files, so 15.0.9 is reported as matching no release; 15.0.9 is not a candidate.
- `tools/lockdiff.cjs`: lists lock entries added, removed or changed (version, dev flag, dependencies, engines, integrity prefix).
- `tools/section-diff.cjs`: splits an esbuild bundle at its `// src/...` and `// node_modules/...` module comments and lists differing sections; `--normalize` folds esbuild's collision renames (`v2` -> `v`, `x: x` -> `x`).
- `tools/glob-parity.cjs`: runs the same glob calls with two glob builds and compares sorted results.

## Key results (details in the files)

- Main ships glob 14.0.6's inlined minimatch 11.0.5 (`bundle-prototype-output.txt`, `inline-census-output.txt`).
- No glob 14.x inlines a minimatch outside GHSA-2mvf, -49wm and -x3pc; glob 15.0.6 is the first whose inlined minimatch is outside all three, and glob 15.0.7 is the first that is also outside GHSA-5r2g, GHSA-6jwq, GHSA-86h8, GHSA-ph72, GHSA-c2rc and GHSA-hp5p.
- The LD2 command gives the same 8-entry lock delta on main and on #756; the results differ only in ws.
- `npm audit` cannot see the maintainer-only advisories: `--omit=dev` is 0 on #756 although it still ships minimatch 11.0.5 code.
- With glob 15.0.7 only two of 1161 bundle sections differ after normalization (glob itself and the `globSync` binding name in `ArchitectureEngine.ts`); `acp-proxy.js` is byte-identical; the runtime glob calls return identical results.
- Cooling: the newest admitted package (glob 15.0.7) was published 2026-12-17T17:46:31Z; the 14-day window closes 2026-12-31T17:46:31Z (owner decision Q1).

No claim is made here that any shipped or published FailSafe copy is remediated.
