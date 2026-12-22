# Plan evidence, iteration 2: #695 glob lane (bundled minimatch)

Plan: `.failsafe/governance/plans/plan-695-glob-bundled-minimatch.md` (iteration 2). Iteration 1 is preserved byte for byte as `plan-iter1.md` (sha256 `f02267682646654586c4121dc1b8dc528fa35a54009be847d5a95c936afa7bee`).
Answers: GATE TRIBUNAL VETO, ledger #1172 (`AUDIT-PLAN-iter1.md`), grounds V1, V2, V3, and the Q3 note.
Branch head when observed: `8e2836d5` (FailSafe/ identical to main ca910543). Protected main: `63bbd5cf6addd0bd3dd7eb98a520fb44707f0e0d` (`git ls-remote origin refs/heads/main`, 2026-12-22).
Host and tools: Windows 11 Pro; Node v24.19.0; npm 11.17.0; gh 2.101.0; Python 3.11.9; qor-logic 0.176.1.
Path placeholder: `<scratch>` is a session scratch directory outside the repository. Tarballs were packed with `npm pack <spec> --ignore-scripts`, each into its own directory; the tools take paths as arguments.

Every claim below was re-observed by the Governor on 2026-12-22. None is copied from the audit report without re-running the command.

## Files

| File | What it records |
|---|---|
| `advisories-iter2-output.txt` | Global database (`gh api -X GET advisories -f ecosystem=npm -f affects=<pkg>`) and maintainer repository (`gh api repos/<owner>/<repo>/security-advisories`) listings for glob, minimatch, @isaacs/nonrecursive-glob-match, brace-expansion, balanced-match, path-scurry, lru-cache and minipass; global presence of the nine repository-only records; the output of `tools/advisory-ranges.cjs` |
| `iter2-checks-output.txt` | V2 cooling sources and age arithmetic; V3 CI order and the in-suite bundle precedent; bundle markers and hashes of the current (main-equivalent) build; census re-run on freshly packed tarballs; the LD2 command on copies of main 63bbd5cf's files (lock delta, ws, npm audit); the 63bbd5cf vs ca910543 lock difference |
| `tools/advisory-ranges.cjs` | Prototype of the plan's ADVISORIES table (33 rows), the union rule and `affectedBy`; prints which records cover the shipped and target versions and the boundary probes |
| `plan-iter1.md` | Iteration 1, unchanged |
| `plan-gate-iter2.py` | Writes the iteration 2 plan gate from the plan's own fields |

## Key results

- V1: the LD4 rule yields 33 records. The shipped glob 14.0.6 code is inside 10: minimatch 11.0.5 in GHSA-cf2h (global high; repository medium), GHSA-c859, GHSA-hqmv (both global, medium) and GHSA-49wm (repository-only, low); glob 14.0.6 in GHSA-ph72, -c2rc, -hp5p; nonrecursive-glob-match 1.1.0 in GHSA-5r2g; brace-expansion 5.0.12 in GHSA-6jwq; path-scurry 3.0.0 in GHSA-86h8. minimatch 11.0.5 is not in GHSA-g3hv: its global range is `>= 7.0.0, < 11.0.1` (the repository record's range field reads `10.2.6`, patched 11.0.1). glob 15.0.7, its census versions and the target lock versions are in none of the 33.
- V1: `npm audit --package-lock-only --omit=dev` on main 63bbd5cf's lock is 0, while the shipped code is inside GHSA-cf2h (high). The audit cannot see inlined code whatever the advisory's global status.
- V2: glob 15.0.7 was published 2026-12-17T17:46:31.444Z. The 14-day admission lint (`DEFAULT_THRESHOLD_DAYS = 14`, `Math.floor` of age in days) reports age 13 at 2026-12-31T17:46:31Z and 14 at 2026-12-31T17:46:32Z, so Phase 2 cannot start before 2026-12-31T17:46:32Z. The 7-day baseline is met from 2026-12-24T17:46:32Z but does not clear the lint, whose only early path is a `**Dependency admission override**` line that owner authorization 13 forbids.
- V3: `pr-full-test.yml` line 48 runs `npm run test:all`; `test:all` (package.json line 833) runs `npm test` before `npm run test:node`; `pretest` (line 828) runs `build:package` (line 823), which bundles. `bundleDeps.test.cjs` lines 10-11 already require the bundle and fail when it is missing.
- Q3: the LD2 command on copies of main 63bbd5cf's files exits 0, changes `package.json` only at line 884, and changes the same 8 lock entries as on ca910543, with `node_modules/minimatch` 11.0.10 -> 11.0.15; ws stays 8.23.4.

No claim is made here that any shipped or published FailSafe copy is remediated.
