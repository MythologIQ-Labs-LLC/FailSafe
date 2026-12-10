VERDICT: PASS

# AUDIT: plan-723 iteration 14 (answers the #474 C4 regression found by the stopped iteration-13 implement)

**Risk grade**: L3 (GitHub token egress, publication consent and credential snapshot code paths are touched)
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 14 at plan commit ff66cca3 (branch work/723-execbit), sha256 3be39ff47e78f532ecc4ecc0d91a00d2d406442134be0e7ec79247417833ee81 over the LF blob (verified); candidate `.failsafe/local/723-iter14/candidate.patch` (not committed), sha256 ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c, patch id c9114339f64fd376d61be5a0ec28b71311404603.
**Session**: `2026-12-10T0824-811214` (PLAN #1193 at 28ad20d7, plan-text correction #1194 at ff66cca3; chain head 63666baca1edb43114f7a000da9458b9e031e81759d58ffbf078a3aeca8bc085 verified at the ledger tail; `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean)
**Judge**: independent fresh-context /qor-audit tribunal, 2026-12-10. This Judge wrote neither the plan nor any earlier #723 audit.
**Oversight**: no human reviewed this audit. The gate records `human_oversight: "override"` under `OWNER-OVERRIDE-AUTHORIZATION-6.md` (sha256 19662e26125ba43332e20dd973ad38be3214fe0e157b06cc6f0d6531bca5cae5), which names the "#723 plan iteration 14 ... audit gate" at 28ad20d7 / #1193, and `OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md` (sha256 d45bf8d1737933bcfcc3709720862754db9972787350f827fdf49d7319dc1ed7), which extends it verbatim to the audit and seal gates of iteration 14 at ff66cca3 / #1194 with candidate patch id c9114339. The authorizations are not a PASS; the verdict is the Judge's alone.
**Phases 1-7**: sealed; not re-audited.

## Step 0.3 abort at 28ad20d7 (disclosed)

The first run of this audit, at 28ad20d7 (plan sha256 a4ca6e14, #1193), stopped at Step 0.3: `qor-logic scripts plan_iteration_status_lint` returned rc 1 (`draft-iteration`, plan:3) because the iteration header contained the substring "pre-audit" (in "`npm test` in the pre-audit verification"; the frozen lint's draft tokens are `draft` and `pre-audit`). The iteration-13 plan passes the same lint (rc 0). Per the skill, no gate, no ledger entry and no report were written at that point. The Governor's ff66cca3 rewords only that phrase.

## What was run (nothing below is marked verified unless it was run or read)

- `git diff 28ad20d7 ff66cca3 -- <plan>`: one line changed (plan:3); the word diff is exactly `[-pre-audit verification,-]{+verification before audit,+}`. No candidate path changed (`git diff --stat 28ad20d7 ff66cca3 -- FailSafe docs/FEATURE_INDEX.md docs/architecture` empty). The rest of the commit is records (plan gate plan-iter5.json with human_oversight absent, plan-iter14b-gate.py, entry-1194-spec.json, ledger #1194, one GOVERNANCE_INDEX line).
- Step 0.3 at ff66cca3: `plan_iteration_status_lint` rc 0. Step 0.4: not a re-run (should_skip False). Step 0.5: no cycle-count or session-total escalation. Step 0.6 (WARN-only): `plan_grep_lint` 4 warnings and `ci_coverage_lint` 2 warnings, identical to the iteration-13 plan (pre-existing); the other lints clean; `publication_boundary_lint` reports repository-wide findings, none in the plan. Step 0.7: no spec delta (LD12).
- Bindings: candidate.patch sha256 ac9e8628... and patch id c9114339 reproduced; delta-from-b32c621d.patch sha256 4282c8f471f99f695d4529540ff08677e55e19bff7235d04adc65bc4027ff7db, patch id 33451023e10d1b06dd222cf0992a911f8312da8b reproduced. The scratch worktree (b32c621d plus the delta) equals the delta and the candidate byte for byte (`git diff` compared to each patch) and by patch id, re-checked after ff66cca3. 28ad20d7 and ff66cca3 are tree-identical to b32c621d on the candidate paths, so E1'(b) holds; the delta passes `git apply --check` at 28ad20d7.
- The delta, read in full: the recorder `recordIntegrationHealth('github-checks', ...healthFromGitHubPublish(result));` moves from `reportAdvisory` into `publishAdvisory` directly after `withProgress` and before `reportAdvisory(result, creds)` (candidate line 162); the doc comment is updated; the `reportAdvisory` test drops the health-store stub, the five-record assertion and the unused import; three FX1003 citations are re-anchored (:113 -> :162, :124 -> :123, :143 -> :142), each checked against the candidate's lines.
- Clean `npm run compile` in the scratch worktree (rc 0), Node 24.19.0, then every run below. The changed plan line affects none of them (prose only).

## Re-run results versus the plan's claims

| Check | Plan claims | Measured |
|---|---|---|
| 13 plain-Mocha governed-commit files | 127 passing, 1 pending | 127 passing, 1 pending |
| plain Mocha github-checks plus snapshot | 160 passing | 160 passing |
| `vscode-test --label default`, seven files | 51 passing | 51 passing (title "reportAdvisory: shows the local-only, published or failed message") |
| #474 C4 conformance (`capability-conformance.test.js`) | 9 passing | 9 passing, github-checks row included |
| full-range Razor table | two cells differ from b32c621d | byte-identical to `plan-iter14/razor-table-candidate.md` (sha256 3761810e1217cedb86ba25bf75a5b8e3afb565952659806d847a2211f3090a2b); against the b32c621d table only `githubAdvisoryApproval.test.ts` (102, 25/1 -> 90, 16/0) and `publishAdvisory` (10/1 -> 11/1) differ; no new or increased violation; 21 over-limit rows all equal to 9c70ad92 |
| X1 / X2 | 0 differences; 80/128, 29/77, 1dc201ca | T1 160, T2 17, T3 85, T4 17, 0 differences; 80 removed, 128 added, 29 only removed, 77 only added, sha256 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e; `--print` byte-identical to `plan-iter14/equivalence-candidate.txt` |
| static assertion inventory | 426/426, diff T5, 262bb1cf | 426/426, diff exactly T5, candidate sha256 262bb1cf4d010de81019c227c9512ac2b2afed0ff4cf0ba4dd93fe71c2dd8e80 |
| FX1003 | 91/91 | 91/91 |
| eslint `--max-warnings 0`, two changed files | rc 0 | rc 0 |
| `npm test` (default configuration) | 6463 passing, 35 pending, 2 failing | 6463 passing, 35 pending, 2 failing (census 621/621), then 19 passing (architecture-index); rc 1; failures only `vendorVoiceSource.test.js:71:25` and `packageVoicePack.test.js:94:29` |

Script hashes equal the plan (razor11-equivalence.cjs 8a3dea66..., LF). The red-step correction matches `implement-iter13/red-compile.txt` (12 errors, including the `./consumerHarness` TS2307 and TS7006 at lines 29, 36, 45). The iteration-13 `gate-npm-test.txt` shows the #474 C4 failure at b32c621d (6462 passing, 3 failing), and `.qor/gates` holds no implement gate, as disclosed.

## Owner check 1: runtime coverage reduction (the reportAdvisory test no longer asserts the health record)

Finding: no material assurance deficiency.

Mutation test of the unchanged C4 check (its `placedBeforeFirstReturn` function extracted from the test source at run time and applied to mutants of the candidate file):
- detected: recorder deleted; recorder moved into `reportAdvisory` (the iteration-13 shape that failed); wrong integration id; wrong mapper; an early `return` inserted before the recorder; recorder commented out;
- not detected: recorder wrapped in a condition (`if (result.ok) ...`, `if (false) { ... }`); a `throw` inserted before it; recorder moved after the linkage call (harmless ordering).

Why the residual is not material, on the merits:
1. The removed assertion checked only the record count (5) and `args[0] === 'github-checks'`, never the health values. C4 pins the id and the mapper call text exactly.
2. The health values are runtime-tested: `integration-health.test.ts` "GitHub: created run is verified; refusal, bad base URL, auth and transport map" runs `healthFromGitHubPublish(await publishCheckRunPayload(...))` over six outcome classes (contract-verified, refused, config, auth, network, contract).
3. No runtime test exercises `publishAdvisory` (not exported), in this iteration or in iteration 13: nothing in iteration 13 proved that the orchestrator calls `reportAdvisory`, so the production property "every completed publish records health" had no runtime test there either. Iteration 14 adds what iteration 13 lacked, a passing static pin of the exact call in the orchestrator, after the publish and before any return.
4. Error paths reach the recorder: `publishCheckRunPayload` returns result objects for its refusals, and a transport throw maps to `failing/network` (tested above), so the only undetected classes are deliberate structural edits (a condition or a throw) of an 11-line straight-line function.
5. The impact of those classes is limited to catalog health status evidence; no security, egress, consent or credential control depends on it.

Recommended (non-blocking) follow-up: an orchestrator-level runtime test, which needs injection seams in `publishAdvisory`; outside this frozen candidate.

## Owner check 2: the two tar failures reproduce on the unchanged baseline

Finding: both reproduce identically at origin/main 9c70ad92 (also the merge-base) and are not attributable to the candidate.

- Fresh scratch worktree at 9c70ad92 on this host; `npm ci` rc 0; `npm run compile` rc 0; Node v24.19.0; the same Git Bash PATH, `tar` = `/usr/bin/tar` (GNU tar 1.35).
- `npx vscode-test --label default --run out/test/scripts/vendorVoiceSource.test.js --run out/test/scripts/packageVoicePack.test.js`: 10 passing, 4 pending, 2 failing, exit code 1. Verbatim (user-profile path elided):
  - `1) voice vendor source pins #707 / tar extracts approved member bytes without writing arbitrary paths: AssertionError [ERR_ASSERTION]: tar (child): Cannot connect to C: resolve failed / tar: Child returned status 128 / tar: Error is not recoverable: exiting now / 2 !== 0`, at `out/test/scripts/vendorVoiceSource.test.js:71:25`;
  - `2) package-voice-pack.cjs exact asset inventory #707 / positive producer creates archive and sha256 with exactly six required assets: AssertionError [ERR_ASSERTION]: tar: C\:\\Users\\...\\Temp\failsafe-voice-verify-979XRm: Cannot open: No such file or directory / tar: Error is not recoverable: exiting now / 2 !== 0`, at `out/test/scripts/packageVoicePack.test.js:94:29`.
- The candidate's `npm test` shows the same two failures at the same file:line with the same messages (only the random temp suffix differs).
- The compiled test files are byte-identical between baseline and candidate (`cmp`). `git diff --stat 9c70ad92 28ad20d7` (and the scratch worktree) over `FailSafe/extension/src/test/scripts` and `FailSafe/extension/scripts` is empty: neither test, its support module, `vendor-voice.cjs` nor `package-voice-pack.cjs` is touched in the PR range.
- Cause: GNU tar on PATH reads `C:` in an archive path as a remote host name. Host environment, not the candidate.

## Adversarial re-check

- Option A versus B: A restores the df5c8021 placement and leaves the cross-lane #474 C4 contract untouched; B would weaken a contract test to fit a refactor. A is the correct choice, and it meets every Razor limit.
- E1' two-part rule: (a) from 51bdb75c gives c9114339, (b) from the iteration-14 plan commit gives 33451023. Both reproduced; (b) holds at ff66cca3 as well, because ff66cca3 changes no candidate path.
- D6: the extension names the audit gate by phase, plan iteration, commit and ledger entry and is cited with authorization 6 by path and sha256; override is recorded truthfully as "no human reviewed".
- Security stubs, ghost paths, hallucinated dependencies, orphans: none (three files, no new import beyond removal, no TODO or placeholder).
- Publication boundary: this report and the two authorization copies contain no drive or user-profile paths (elided above).

## Advisory notes (not VETO grounds)

- **N1.** The amendment's delta bullet says "Runtime coverage of the record's placement is the #474 C4 source check"; C4 is a static source-text check that runs inside the test host. The P2 test bullet states it correctly ("pinned by the unchanged #474 C4 source check"). Seal and PR text should say static.
- **N2.** D6's sentence "No current owner authorization names any iteration-14 gate" was true at the plan commits; authorization 6 and its extension postdate it and satisfy the operative rule.
- **N3.** The implement gate is not covered by authorization 6 or the extension; record it truthfully.
- **N4.** The intent lock re-capture for this plan (sha256 3be39ff4) is an implement step (D6); not verified here.
- **N5.** Not re-run in this audit: `test:node` (including the intermittent g4RepoIntegrity observation), `test:ui`, `test:runner-coverage`, `test:citation-parity`, the release-mode E2E gate, governance-health. These remain implement gates.
- **N6 (carried).** #1190 N2, N5, N6 and #1192 N4 (Node version) carry forward to implement, seal and PR text.

## Disposition

PASS. The iteration-14 delta is minimal and correct, the candidate (sha256 ac9e8628, patch id c9114339) and every claimed measurement reproduce, the full `npm test` shows only the two host tar failures, which reproduce identically on the unchanged baseline, and the reduced runtime assertion leaves no material assurance gap. Next: implement exactly the delta under the iteration-14 protocol (re-capture the intent lock, red C4 run at the plan commit, one green commit, full gates), with the implement gate recorded truthfully and the seal gate under authorization 6 and its extension.
