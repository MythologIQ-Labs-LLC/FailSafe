# IMPLEMENTATION: plan-723 iteration 10, Phase 7 (Section 4 Razor of governedCommit.ts, LD19)

**Session**: `2026-12-10T0440-c9c1ea`
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 10, sha256 d42f08c02c4a0e7eca21616d81d698ad2c6cac4a5b7e688a58b85efda0be489e)
**Audit**: GATE TRIBUNAL #1183 PASS (L3), report `AUDIT-PLAN-iter10.md`; gate `.qor/gates/2026-12-10T0440-c9c1ea/audit.json` (commit 2df3e8fc). The gate records human_oversight override under OWNER-OVERRIDE-AUTHORIZATION-2.md (sha256 98c0296ed8fa3bf2c8078f5d619c2fc955685ee76d62acf10164f568f210dfc0), which names this gate. No human reviewed it.
**Intent lock**: captured at head 2df3e8fc, before any Phase 7 change (plan hash d42f08c0, audit report hash d7dc5dc6)
**Branch**: local `work/723-execbit`, not pushed at the time of writing

## Commits

| Commit | Content |
|---|---|
| 979822ff | `git cherry-pick -x 87c18f73`, applied cleanly: `governedCommit.ts` 331 -> 188 lines, new `governedCommitStaging.ts` (189) |
| 176edc77 | `git cherry-pick -x 3838517d`. The FX885 row conflict was resolved by taking `3838517d`'s row with `M1-M6` restored (two places). The contract conflict was resolved by taking `3838517d`'s text, a superset |
| 71c9c75b | The two label changes exactly as the plan states (FX885 row; the contract's `governedCommitStaging.ts` bullet). `grep -c unadmitted` returns 0 on both files |

`git diff 3838517d HEAD` on the two docs files shows 2 changed lines: the FX885 row (labels and `M1-M6`) and the contract bullet. No test, dependency, workflow or allowlist file changed. The evidence script `razor8-equivalence.py` was committed with the plan at 2a4ced4f and is unchanged.

## Equivalence proof (log `implement-iter10/equivalence.log`)

- **E1:** HEAD blobs `governedCommit.ts` = `32c8deaf0fcc1d24189a7c5cae235754dcfc02e1` and `governedCommitStaging.ts` = `bf62daf54ab7d7798d37fe9299cde72dc80ed332`: pass.
- **E2a, E2b, E2c:** pass. The normalized moved-code diff SHA-256 is `ef2edcef70495a48fea24d2ef414a606d576b5e986528fb2982dc6cb0fe6819c`, equal to the pinned value.
- **E3:** `--self-test` shows E1 detects 8/8 mutants and E2 detects 8/8.
- **Audit #1183 note 1:** the plan's list of allowed difference kinds leaves out two lines of the pinned diff. Both are in `verifyManifest`, `governedCommitStaging.ts:170-171`:
  - `const index = await readApprovedIndex(git, cwd, req, literalPaths, req.approvedFiles);`
  - `if ('step' in index) return index;`

  They call the extracted index reader and propagate its refusal. They are part of the pinned diff, so E2c binds them.
- **Audit #1183 note 2:** two kinds of change escape E2 but not E1: whitespace inside a literal, and a code line hidden behind a leading comment token. E1 passed, so neither is present.

## Section 4 Razor (TypeScript compiler API, AGENTS.md:19)

| Measure | main 9c70ad92 | ff607167 | HEAD | Limit |
|---|---|---|---|---|
| `governedCommit.ts` lines | 209 | 331 | 188 | 250 |
| `commitPushOpenPr` lines | 58 | 171 (nesting 4) | 27 (own nesting 1; file maximum 2) | 40, nesting 3 |
| `governedCommitStaging.ts` | absent | absent | 189 lines; 16 functions, longest 35 (`verifyFile`); nesting at most 2 | 250, 40, 3 |
| other functions in `governedCommit.ts` | | | 10 functions, maximum span 27, nothing over the limit | 40 |

## Regression guard, Node 22.24.0 win-x64, Git 2.55.0.windows.3

| Command | Before (2df3e8fc, FailSafe tree = ff607167) | After (71c9c75b) |
|---|---|---|
| plain Mocha, the nine governed-commit suites | 125 passing, 1 pending (M5 on win32) | 125 passing, 1 pending; test names identical (`implement-iter10/suites-before.txt`, `suites-after.txt`) |
| `npm run compile`, `npm run build:package` | rc 0 | rc 0 |
| `npm run lint` | 0 errors, 148 warnings | 0 errors, 148 warnings |
| eslint `--max-warnings 0` on the two modules | | rc 0 |
| `npm run test:node` | 1476 tests, 1457 pass, 4 fail, 15 skipped (ff607167 qualification) | 1476 tests, 1457 pass, 4 fail, 15 skipped: the same 4 (containmentMatrix read/write crash 0xC0000409 on Node 22 win32; T13(g) and LD20 host pip shims). Main 9c70ad92: 1470 tests, 1450 pass, the same 4 plus a bundleDeps artifact of a temporary junction |
| FX1003 contract anchors (in test:node) | 91/91 | 91/91 |
| `npm test` (extension host, includes `governedCommitLink.test`) | seal #1177: 6446 passing, 2 failing (host pip); 6448 counted tests, as after | 6444 passing, 35 pending, 4 failing. Two are the host-pip install-handler pair. The other two are #707 voice tar tests that fail only because this run's shell put Git Bash GNU tar first on PATH ("Cannot connect to C: resolve failed"). With Windows tar first, `vendorVoiceSource.test` and `packageVoicePack.test` pass 12, with 4 pending; with GNU tar they fail 2. Neither touches governed-commit code |

Not run: `npm run test:ui` (no UI change). M5 has no native run on this host, so its native proof is the exact-head Linux CI job.

## Deviations

None. Both production blobs equal the owner-tested candidate (E1), and no test or assertion changed. Receipt candidate d5dccdf4 remains excluded: the exclusion is not a rejection, implementation or resolution of it.
