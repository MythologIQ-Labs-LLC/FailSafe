# IMPLEMENTATION: plan-723 iteration 14, Phase 8 (Razor remediation across the PR range, LD21, with the iteration-14 amendment)

**Session**: `2026-12-10T0824-811214`
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 14, sha256 3be39ff47e78f532ecc4ecc0d91a00d2d406442134be0e7ec79247417833ee81, LF; plan commits 28ad20d7 #1193 and ff66cca3 #1194)
**Audit**: GATE TRIBUNAL #1195 PASS (L3), report `AUDIT-PLAN-iter14.md` (sha256 fe77d1f52ddf00476c011a61a9c026e09fc3335ab821cf760321614ca596b399, equal to `.agent/staging/AUDIT_REPORT.md`); gate `.qor/gates/2026-12-10T0824-811214/audit.json` (commit cafb1b5b). The audit gate records human_oversight override under `OWNER-OVERRIDE-AUTHORIZATION-6.md` and its extension; no human reviewed it.
**verdict_reconcile**: report against `audit.json` with plan digest 3be39ff4: 0 findings, rc 0.
**Intent lock**: re-captured at cafb1b5b before any iteration-14 source change, `.qor/intent-lock/2026-12-10T0824-811214.json` (plan 3be39ff4, audit fe77d1f5). The iteration-13 lock captured at 51bdb75c (plan 93060e20) is kept as `.qor/intent-lock/2026-12-10T0824-811214.iter13-51bdb75c.json` with its two snapshots.
**Implement gate**: human_oversight absent (accurate). No owner authorization covers the implement gate (audit #1195 N3).
**Host**: Node v24.19.0, npm 11.17.0, Git 2.55.0.windows.3, Windows (`implement-iter14/node-version.txt`). Node 22 is not installed on this host; plan-time runs of iteration 11 used 22.24.0 (audit #1192 N4).
**Branch**: local `work/723-execbit`, not pushed.

## Commits

| Commit | Content |
|---|---|
| c20792b5 | Iteration-13 red step: the six differential test files alone (not repeated, plan protocol). Compile rc 2 (`implement-iter13/red-compile.txt`) |
| b32c621d | Iteration-13 green step: the rest of the iteration-13 candidate (patch id e940afa1), with the scoped no-e2e token. Its `npm test` gate found the #474 C4 regression, so that implement stopped (no gate, no ledger entry) |
| d9fc6dc7 | Iteration-14 green step: `delta-from-b32c621d.patch` applied exactly, one commit, no other source edit. Its message repeats the scoped token of b32c621d byte for byte |
| (records commit) | this report, the step-4 checklist, the evidence of both implement runs, the gate, ledger #1196, the index line |

Scoped token (both b32c621d and d9fc6dc7): `[no-e2e: bootstrapServers.ts — the only change is the #476 modal confirm of the governed commit (line 70); covered by installed-host acceptance step 4, PENDING]`, authorized by `OWNER-E2E-TOKEN-AUTHORIZATION.md` (sha256 2ef061a4881186633e9ed30e55c53705146154df9f597d36e45af94a15bc91b8), for that file only.

## Implementation binding (E1', iteration 14)

- (a) `git diff 51bdb75c d9fc6dc7 -- FailSafe docs/FEATURE_INDEX.md docs/architecture | git patch-id --stable` = c9114339f64fd376d61be5a0ec28b71311404603 (the candidate, sha256 ac9e8628).
- (b) from the plan commit ff66cca3 (and from cafb1b5b, tree-identical on these paths) = 33451023e10d1b06dd222cf0992a911f8312da8b (the delta, sha256 4282c8f4).
- `git diff --name-only df5c8021 d9fc6dc7`: the candidate's 39 files plus governance records only (`.agent/staging/AUDIT_REPORT.md`, `.qor/`, `.failsafe/governance/`, `docs/ARCHITECTURE_PLAN.md` (LD20, plan commit), `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md`, `docs/SHADOW_GENOME.md`).

## Red and green of the iteration-14 delta (D4)

- Red, at cafb1b5b (the audited head, tree-identical to the plan commit ff66cca3 on the candidate paths), after `npm run compile` rc 0: `vscode-test --label default --run out/test/integrations/conformance/capability-conformance.test.js` gives 8 passing, 1 failing, rc 1. The failing case is `github-checks-command.ts [after const result = await vscode.window.withP]: the recorder call sits before the first return`, with `"recorder call not found after the anchor: recordIntegrationHealth('github-checks', ...healthFromGitHubPublish(result));"` (`implement-iter14/red-c4-conformance.txt`).
- Green, at d9fc6dc7: the same command gives 9 passing, rc 0 (`green-c4-conformance.txt`).
- The #474 C4 check is a static source-text check (it reads the TypeScript source and runs inside the test host); it is the unchanged contract the delta restores, not a runtime test of `publishAdvisory` (audit #1195 N1).

## Unit and suite gates at implement (d9fc6dc7, Node 24.19.0)

| Command | Result |
|---|---|
| `npm run compile` | rc 0 |
| `npm run build:package` | rc 0 (bundle only; no VSIX built) |
| `npm run lint` | 0 errors, 148 warnings |
| eslint `--max-warnings 0` on the two changed source files | rc 0 |
| 13 plain-Mocha governed-commit files (CI command) | 127 passing, 1 pending (M5, POSIX only) |
| plain Mocha github-checks plus snapshot (CI command) | 160 passing |
| `vscode-test --label default`, seven files (CI command) | 51 passing |
| #474 C4 static conformance | 9 passing |
| FX1003 `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 |
| `npm run test:citation-parity` | rc 0 (61 tracked plans) |
| `npm run test:runner-coverage` | PASS, 828 test files, all claimed |
| `npm run test:node` | 1616 tests, 1578 pass, 0 fail, 38 skipped, rc 0 |
| `npm test` (default configuration, then architecture-index) | 6463 passing, 35 pending, 2 failing (census 621/621), then 19 passing (5/5); rc 1 |
| `npm run test:ui` | 264 passed, 4 skipped, rc 0 |
| release-mode E2E gate (base 9c70ad92) | `[e2e-gate] AUDIT: FailSafe/extension/src/extension/bootstrapServers.ts excused by [no-e2e: bootstrapServers.ts] — ...`, then `[e2e-gate] PASS (change_class=feature, mode=release, surfaces=1, specs=0)` |
| `git diff 9c70ad92...HEAD -- bootstrapServers.ts` | the one modal line only (`bootstrapServers-pr-range.diff`) |
| `npm run governance:ledger-fork` | rc 0 |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |

The two `npm test` failures, verbatim (paths redacted):
- `1) voice vendor source pins #707 / tar extracts approved member bytes without writing arbitrary paths: AssertionError [ERR_ASSERTION]: tar (child): Cannot connect to C: resolve failed / tar: Child returned status 128 / tar: Error is not recoverable: exiting now / 2 !== 0`, at `out/test/scripts/vendorVoiceSource.test.js:71:25`;
- `2) package-voice-pack.cjs exact asset inventory #707 / positive producer creates archive and sha256 with exactly six required assets: AssertionError [ERR_ASSERTION]: tar: C\:\\Users\\<user>\\AppData\\Local\\Temp\failsafe-voice-verify-7sXali: Cannot open: No such file or directory / tar: Error is not recoverable: exiting now / 2 !== 0`, at `out/test/scripts/packageVoicePack.test.js:94:29`.

Both reproduce identically on the unchanged baseline 9c70ad92 on this host (audit #1195, owner check 2: GNU tar on PATH reads `C:` as a host name); neither file is touched in the PR range. No new failure. No pip Application Control failure and no g4RepoIntegrity failure appeared in this run (the g4 observation of the stopped implement, `implement-iter13/gate-test-node.summary.txt`, did not recur).

Not run: `npm ci` was run on this worktree at the stopped iteration-13 implement (rc 0, `implement-iter13/gate-npm-ci.txt`); the lockfile and dependencies are unchanged since. The iteration-5 one-process `--require platform-linux.cjs` red protocol step (historical, scratch file not in the repository). `tools/reliability/prepush-validate.ps1` (pre-push gate; nothing is pushed).

## Equivalence, inventory, titles and Razor

- **X1** (`razor11-equivalence.cjs`, sha256 8a3dea66...): T1 160, T2 17, T3 85, T4 17 inputs, 0 differences.
- **X2**: 8 files, 80 code lines removed, 128 added, 29 only removed, 77 only added; difference-set sha256 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e. `--print` is byte-identical to `plan-iter14/equivalence-candidate.txt`.
- **Static inventory** (`razor11-test-inventory.cjs`): 426 lines at df5c8021 (sha256 42c8d9af5ddc99a5e598d16be32e625b4e5c4ffbd1a16f86f7f8fd5f48b22483) and 426 at HEAD (262bb1cf4d010de81019c227c9512ac2b2afed0ff4cf0ba4dd93fe71c2dd8e80); `test-inventory.diff` is byte-identical to `plan-iter11/test-inventory.diff` (exactly T5). The two inventories stay in `.failsafe/local/723-iter14/` (fixture slugs).
- **Runtime titles**: plain Mocha `--dry-run` over the relocated plain suites, 71 titles, identical to `plan-iter11/titles-plain-df5c8021.txt` (`titles-plain.diff` empty). Extension host, regenerated from this head's seven-file run (`titles-host-HEAD.txt`, 51) against `plan-iter11/titles-host-df5c8021.txt` (47): `titles-host.diff` adds exactly the four `githubAdvisoryApproval` tests, with the iteration-14 wording `reportAdvisory: shows the local-only, published or failed message`. This replaces the stale plan-time `titles-host.diff` (plan, iteration-13 N3).
- **Razor** (`razor11-measure.cjs --range 9c70ad92...HEAD --revs 9c70ad92,df5c8021,HEAD`, 62 files): the markdown table is byte-identical to `plan-iter14/razor-table-candidate.md` apart from the revision label (`WORKTREE` -> `HEAD`). `publishAdvisory` 11/1, `github-checks-command.ts` 178 lines, `githubAdvisoryApproval.test.ts` 90 lines, largest function 16/0. Violations at HEAD: 25, each equal to its 9c70ad92 value; 0 nested ternaries on lines the range adds or changes; 0 new or worsened violations.

## Disclosures carried forward (audit #1190 N2, N5, N6; #1192 N4; #1195 N1-N6)

- Installed-host acceptance step 4 is PENDING; the modal is not covered until it is performed. Checklist and evidence template: `INSTALLED-HOST-ACCEPTANCE-STEP4.md` (first defined here).
- Unchanged inherited violations, disclosed and not refactored: `bootstrapServers.ts` (527 lines; `bootstrapServers` 277/1; `offerGovernedCommit` 44/2); `github-checks-client.ts` `sendGitHubRequest` 46/0 and its request arrow 41/2; `integration-contracts.test.cjs` (1875 lines; five nested ternaries at lines 676, 677, 678, 824, 1160; fourteen functions over 40 lines or depth 3, listed in `razor-table-HEAD.md`). The range is free of nested ternaries in TypeScript and on every added or changed line, not in that inherited JavaScript file.
- #1190 N6: the identification of "all five nested ternaries" as the four production ones plus T5 rests on the plan and audits, not on owner text in the repository.
- The reduced runtime assertion in the `reportAdvisory` test (no health-record count) is covered for placement by the static #474 C4 check; audit #1195 owner check 1 found no material assurance deficiency and recommends an orchestrator-level runtime test as a later follow-up.
- The fake credential `tok_SECRET_value_1234` is relocated (`credentialConsumers.test.ts` -> `consumerHarness.ts:10`), not allowlisted; owner decision.

## Evidence and publication boundary

- `implement-iter14/`: every log above. `implement-iter13/`: the logs of the stopped iteration-13 implement at b32c621d (red compile, the focused CI commands, the full gate including the `npm test` run that found the regression), kept as the record of that attempt; its `razor-*-HEAD` and `titles-*-HEAD` files measure b32c621d.
- Host paths are redacted in both folders: the worktree prefix is made repository-relative, the user profile reads `<user-profile>` and the account name `<user>`.
- The full `npm test`, `test:node` and `test:ui` logs contain test-title fixture strings that the boundary lint counts (55 findings). They are kept in the ignored folder `.failsafe/local/723-iter14/full-logs/` (redacted, ANSI stripped) and committed as `*.summary.txt` files that carry every count line, every failure block verbatim and the sha256 of the full log.
- `qor.scripts.publication_boundary_lint.collect_findings` (no_git) on the `git archive` tree of d9fc6dc7: 754, and with the evidence added: 754, identical finding set. 754 at 51bdb75c as well. The records commit is re-measured by the seal Judge.

## Deviations

- The red run of the iteration-14 delta was made at cafb1b5b (the audited head), which carries the plan commit's tree on every candidate path.
- The full test logs are committed as summaries (above) to keep the publication boundary at 754; the full logs are bound by sha256.
- No source deviation: the implement head equals the candidate (E1' (a) and (b)).
