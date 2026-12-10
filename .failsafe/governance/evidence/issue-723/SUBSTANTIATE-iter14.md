# SESSION SEAL - #723 governed commit publication scope, Phase 8 (plan iteration 14, LD21 Razor remediation with the iteration-14 amendment)

**Date**: 2026-12-10
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1 frozen runtime), independent fresh-context Judge
**Session**: `2026-12-10T0824-811214`
**Risk Grade**: L3 (GitHub token egress, publication consent and credential snapshot code paths)
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 14, sha256 (LF) 3be39ff47e78f532ecc4ecc0d91a00d2d406442134be0e7ec79247417833ee81 (recomputed). Records: plan #1193 (28ad20d7), plan-text correction #1194 (ff66cca3), audit PASS #1195 (cafb1b5b, `AUDIT-PLAN-iter14.md`, sha256 fe77d1f52ddf00476c011a61a9c026e09fc3335ab821cf760321614ca596b399, notes N1-N6), implement #1196 (f669c64b, `IMPLEMENTATION-iter14.md`, sha256 4c300a14c4f5b29c232cb14307d38399e08a7c81fc7c90f126ed0c4093507064), all branch-local.
**Target**: local branch `work/723-execbit` at f669c64b (records). Implement source commit d9fc6dc746a99f8b132a3577fbc35d457e952e94 (the iteration-14 delta), on top of the stopped iteration-13 attempt c20792b5 (red) and b32c621d (green). f669c64b changes no file under `FailSafe/`, `docs/FEATURE_INDEX.md` or `docs/architecture` relative to d9fc6dc7, so every run below at f669c64b is a run of the d9fc6dc7 source tree.
**Mode**: this Judge wrote none of the plan, audit, implementation or records it verifies. Every claim marked measured was re-run on this host: Windows 11, Git 2.55.0.windows.3, system Node v24.19.0 (Node 22 is not installed; iteration 11 plan-time runs used 22.24.0, audit #1192 N4). The extension `out/` folder was deleted and rebuilt with `npm run compile` before the runs, so no stale compiled test can enter a count.
**Oversight**: no human reviewed this gate. The substantiate gate records `human_oversight: "override"` under the owner's sixth authorization, `.failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-6.md` (sha256 19662e26125ba43332e20dd973ad38be3214fe0e157b06cc6f0d6531bca5cae5, verified), whose verbatim text names the "Iteration 14 seal (substantiation) gate" of plan iteration 14 at 28ad20d7 / #1193, and its extension `.failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md` (sha256 d45bf8d1737933bcfcc3709720862754db9972787350f827fdf49d7319dc1ed7, verified), whose verbatim text extends it to the "audit and seal (substantiation) gates of FailSafe PR #723, iteration 14, at commit `ff66cca3`, ledger entry #1194". This satisfies D6's rule (an override gate cites, by path and sha256, an owner record that names that gate by phase and plan iteration). The authorization covers only the oversight field; it is not a PASS and was not used for any technical finding below.

## Verdict: PASS (Reality = Promise, with disclosures)

## Findings

### F1. Implementation binding (E1', D2) and scope

| Check | Result (measured) |
|---|---|
| E1'(a) `git diff 51bdb75c d9fc6dc7 -- FailSafe docs/FEATURE_INDEX.md docs/architecture \| git patch-id --stable` | c9114339f64fd376d61be5a0ec28b71311404603 (required c9114339...) |
| E1'(b) the same from ff66cca3 | 33451023e10d1b06dd222cf0992a911f8312da8b (required 33451023...) |
| sha256 of the E1'(a) diff and of `.failsafe/local/723-iter14/candidate.patch` | both ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c (the plan's binding) |
| sha256 of `git diff b32c621d d9fc6dc7` on the same paths and of `delta-from-b32c621d.patch` | both 4282c8f471f99f695d4529540ff08677e55e19bff7235d04adc65bc4027ff7db |
| `git diff --name-only 51bdb75c d9fc6dc7` outside the candidate pathspec | governance records only (`.agent/staging/AUDIT_REPORT.md`, `.failsafe/governance/`, `.qor/gates/`, `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md`) |
| `git diff --name-only d9fc6dc7 f669c64b` | governance records only (`.failsafe/governance/evidence/issue-723/`, `.qor/gates/`, META_LEDGER, GOVERNANCE_INDEX) |
| `git diff --name-only df5c8021 HEAD` minus governance records (`.failsafe/`, `.qor/`, `.agent/`, META_LEDGER, GOVERNANCE_INDEX, SHADOW_GENOME, ARCHITECTURE_PLAN (LD20)) | exactly the candidate's 39 files |
| `bootstrapServers.ts`, `sendGitHubRequest` | `git diff 9c70ad92...HEAD -- bootstrapServers.ts` is the one #476 modal line (`showInformationMessage(msg, "Yes", "No")` -> `showWarningMessage(msg, { modal: true }, "Yes", "No")`); the `sendGitHubRequest` body is byte-identical to 9c70ad92 (sha256 of the extracted function equal at both revisions) |
| workflows, versions, dependencies, allowlists | `git diff 9c70ad92 HEAD -- FailSafe/extension/package.json FailSafe/extension/package-lock.json .github` empty; no allowlist file in the range |

The iteration-14 delta (`git diff ff66cca3 d9fc6dc7`) is read in full: in `github-checks-command.ts` the line `recordIntegrationHealth('github-checks', ...healthFromGitHubPublish(result));` leaves `reportAdvisory` and is added in `publishAdvisory` directly after the `withProgress` call and before `reportAdvisory(result, creds);`, and the doc comment becomes `/** Tell the user what the advisory post did. */`; the `reportAdvisory` test drops the health-store stub, the record assertion and the unused import; three FX1003 citations in `github-checks.md` are re-anchored. This is exactly the plan's "The delta". Evaluation order (publish, record health, message, linkage) equals df5c8021.

### F2. The #474 C4 regression is closed (D4, iteration-14 delta)

- Green, measured: `npx vscode-test --label default --run out/test/integrations/conformance/capability-conformance.test.js` at HEAD: **9 passing**, rc 0, including `github-checks-command.ts [after const result = await vscode.window.withP]: the recorder call sits before the first return`.
- Red, read and reasoned (not re-run by this Judge): at ff66cca3/cafb1b5b the recorder sits in `reportAdvisory`, above the anchor `const result = await vscode.window.withProgress(` in `publishAdvisory`, so the check's "recorder call not found after the anchor" failure follows from the source; the implementer's log `implement-iter14/red-c4-conformance.txt` records 8 passing, 1 failing with that message. The red run at cafb1b5b instead of ff66cca3 is a declared deviation; the two are tree-identical on every candidate path (`git diff --stat ff66cca3 cafb1b5b -- FailSafe docs/FEATURE_INDEX.md docs/architecture` empty).
- C4 is a **static** source-text check (it reads the TypeScript source of the command file and runs inside the test host). It pins the placement of the call; it is not a runtime test of `publishAdvisory` (audit N1). `capability-conformance.test.ts` is unchanged in the PR range (`git diff --stat 9c70ad92 HEAD` on `src/test/integrations/conformance` empty).

### F3. Test gates at HEAD (this Judge, Node 24.19.0)

| Command (from `FailSafe/extension`) | Plan / implement claim | Measured |
|---|---|---|
| `npm run compile` (after deleting `out/`) | rc 0 | rc 0 |
| the 13 plain-Mocha governed-commit files (CI command) | 127 passing, 1 pending | **127 passing, 1 pending**, rc 0 |
| plain Mocha `out/test/integrations/github-checks/*.test.js` plus `credentialSnapshotSetting.test.js` | 160 passing | **160 passing**, rc 0 |
| `npx vscode-test --label default` with the seven `--run` files | 51 passing | **51 passing**, rc 0 |
| #474 C4 static conformance | 9 passing | **9 passing** |
| `npm test` (pretest `build:package`, default configuration then architecture-index) | 6463 passing, 35 pending, 2 failing | **6463 passing, 35 pending, 2 failing**; census[default] 621/621 (missing 0); then architecture-index **19 passing**, census 5/5; script rc 1 (the two failures below) |
| `npm run test:node` | 1616 tests, 1578 pass, 0 fail, 38 skipped | **1616 tests, 1578 pass, 0 fail, 38 skipped**, rc 0 (the g4RepoIntegrity observation of the stopped implement did not recur) |
| FX1003 `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 | **91 tests, 91 pass, 0 fail** |
| `npx eslint --max-warnings 0` on `github-checks-command.ts` and `githubAdvisoryApproval.test.ts` | rc 0 | rc 0 |
| `npm run test:citation-parity` | rc 0 | rc 0 (61 tracked plans) |
| `npm run test:runner-coverage` | PASS 828 | PASS, 828 test files, all claimed (141 node, 621 vscode-test, 5 architecture-index, 61 Playwright) |

The two `npm test` failures, verbatim (account name and worktree prefix redacted):

- `1) voice vendor source pins #707 / tar extracts approved member bytes without writing arbitrary paths: AssertionError [ERR_ASSERTION]: tar (child): Cannot connect to C: resolve failed / tar: Child returned status 128 / tar: Error is not recoverable: exiting now / 2 !== 0`, at `FailSafe\extension\out\test\scripts\vendorVoiceSource.test.js:71:25`;
- `2) package-voice-pack.cjs exact asset inventory #707 / positive producer creates archive and sha256 with exactly six required assets: AssertionError [ERR_ASSERTION]: tar: C\:\\Users\\<user>\\AppData\\Local\\Temp\failsafe-voice-verify-bSIGZV: Cannot open: No such file or directory / tar: Error is not recoverable: exiting now / 2 !== 0`, at `FailSafe\extension\out\test\scripts\packageVoicePack.test.js:94:29`.

These are exactly the two failures allowed: same file:line and messages as the ones audit #1195 reproduced on the unchanged baseline 9c70ad92 (GNU tar on PATH reads `C:` as a host name; only the random temp suffix differs). Nothing else fails; the #474 C4 failure of b32c621d is gone.

Not re-run by this Judge: `npm run lint` (whole tree; the two changed files pass `--max-warnings 0`), `npm run build:package` separately (it runs as `npm test`'s pretest, rc 0 there), `npm run test:ui` (implement: 264 passed, 4 skipped; no UI file in the candidate), the plan's historical iteration-4/5/7 red-first Mocha commands (all their files are inside the 13-file command above), and `tools/reliability/prepush-validate.ps1` (pre-push gate; nothing is pushed). `npm ci` was not re-run: `package-lock.json` and `package.json` are unchanged since main 9c70ad92, `npm ls --depth=0` rc 0, and all 709 lockfile entries match the installed `node_modules` versions.

New tests are not presence-only: the four `githubAdvisoryApproval.test.ts` tests call `approveAdvisory`, `reportAdvisory` and `publishLinkageForHead` and assert exact messages, modal flags and returned contexts; a silently broken unit fails them.

### F4. Section 4 Razor (D3), measured by this Judge

`node .failsafe/governance/evidence/issue-723/razor11-measure.cjs --range 9c70ad92...HEAD --revs 9c70ad92,df5c8021,HEAD --markdown` (62 files, rc 0): the table is byte-identical to the committed `implement-iter14/razor-table-HEAD.md`, and identical to `plan-iter14/razor-table-candidate.md` apart from the revision label (`WORKTREE` -> `HEAD`, two header lines). Classification at HEAD: 21 over-limit unit rows, every one "over, equal to the base" (20 unchanged inherited; the one "worsened by the PR" row is `integration-contracts.test.cjs` file lines 1875 / 1876 / 1875, equal to 9c70ad92 at HEAD). The implement report's "25 violations" counts the five nested ternaries of `integration-contracts.test.cjs` individually; it is the same set. No new or increased violation; 0 nested ternaries on lines the range adds or changes; `publishAdvisory` 11/1, `github-checks-command.ts` 178 lines, `githubAdvisoryApproval.test.ts` 90 lines, largest function 16/0. No TODO, stub, `NotImplemented` or `console.log` in the eight changed production files.

### F5. Equivalence and inventories (D4), measured

- `node .failsafe/governance/evidence/issue-723/razor11-equivalence.cjs`: X1 T1 160, T2 17, T3 85, T4 17 inputs, 0 differences; X2 8 files, 80 removed, 128 added, 29 only removed, 77 only added; difference-set sha256 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e; `--print` output byte-identical to `plan-iter14/equivalence-candidate.txt`.
- `razor11-test-inventory.cjs --helpers` with the two file lists of `plan-iter11/test-inventory-files.txt`: 426 lines at df5c8021 (sha256 42c8d9af5ddc99a5e598d16be32e625b4e5c4ffbd1a16f86f7f8fd5f48b22483) and 426 at HEAD (262bb1cf4d010de81019c227c9512ac2b2afed0ff4cf0ba4dd93fe71c2dd8e80); the diff is byte-identical to `plan-iter11/test-inventory.diff` (exactly T5).
- Extension-host titles: the seven-file run includes the four new `githubAdvisoryApproval` titles with the iteration-14 wording `reportAdvisory: shows the local-only, published or failed message`, as `implement-iter14/titles-host.diff` records.

### F6. E2E coverage gate (D5), measured

`FAILSAFE_GATE_MODE=release FAILSAFE_RELEASE_BASE=9c70ad92 FAILSAFE_RELEASE_HEAD=HEAD node FailSafe/extension/scripts/check-e2e-coverage.cjs` (repository root), rc 0:

```
[e2e-gate] AUDIT: FailSafe/extension/src/extension/bootstrapServers.ts excused by [no-e2e: bootstrapServers.ts] — the only change is the #476 modal confirm of the governed commit (line 70); covered by installed-host acceptance step 4, PENDING
[e2e-gate] PASS (change_class=feature, mode=release, surfaces=1, specs=0)
```

The d9fc6dc7 message carries the scoped token verbatim; `OWNER-E2E-TOKEN-AUTHORIZATION.md` hashes to 2ef061a4881186633e9ed30e55c53705146154df9f597d36e45af94a15bc91b8 as cited. Its conditions hold: the complete PR-range change to the file is that one line (re-verified above), and `INSTALLED-HOST-ACCEPTANCE-STEP4.md` records step 4 as **PENDING**, not performed, with a procedure and an empty result template. The modal is not covered until the owner performs step 4.

### F7. Records

| Check | Result (measured) |
|---|---|
| Ledger tail #1196 | chain e7a31e3ca6144f2a9f7e9904a4674504900e96ad249c4a4294e81bb823f6abe3, content hash 4c300a14... = `IMPLEMENTATION-iter14.md` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean, rc 0 |
| `qor-logic governance-health --profile skill-entry` | 8/8 OK, rc 0 |
| `npm run governance:ledger-fork` | rc 0 (1214 entries inspected) |
| Intent lock (Step 4.6) | `qor-logic reliability intent_lock verify --session 2026-12-10T0824-811214`: **VERIFIED**. Lock plan_hash 3be39ff4... and audit_hash fe77d1f5... equal the plan and `.agent/staging/AUDIT_REPORT.md` (byte-identical to `AUDIT-PLAN-iter14.md`); snapshots hash the same; captured 2026-12-10T20:48:57Z at cafb1b5b, after the audit commit (15:47:45-05:00) and before d9fc6dc7 (15:49:42-05:00). The iteration-13 lock is kept as `2026-12-10T0824-811214.iter13-51bdb75c.json` |
| Gate sidecars (`gate_provenance.verify_sidecar`) | plan, plan-iter5, audit, audit-iter4, implement, implement-iter1: payload_ok, hmac_ok, key_present |
| Gate oversight | plan `absent`; audit `override` citing authorization 6 and its extension by path and sha256 (19662e26..., d45bf8d1...), audit ts 20:47:08Z after the extension's receipt 20:44:35Z; implement `absent` (accurate, audit N3); implement `report_content_hash` 4c300a14 and `plan_sha256` 3be39ff4 |
| Full-log bindings (declared deviation) | sha256 of each ignored full log in `.failsafe/local/723-iter14/full-logs/` equals the value in its committed summary: iter14 `gate-npm-test.txt.clean` e8b1f312..., `gate-test-node.txt.clean` c59a86e0..., `gate-test-ui.txt.clean` 05d51b5e...; iter13 `gate-npm-test.txt.clean` 9ed6382d..., `gate-test-node.txt.clean` 3f218832... |
| Publication boundary | `publication_boundary_lint.collect_findings` (no_git) on `git archive` of f669c64b: 754 findings, scope structural; on 51bdb75c: 754; identical finding sets |
| Gate ladder (Step 4.6) | `substantiate_gates --skill .claude/skills/qor-substantiate/SKILL.md`: 10 gates parsed, order verified (the default path `qor/skills/...` is the qor-logic source layout and does not exist in this repository); `skill_admission qor-substantiate` ADMITTED; `gate_skill_matrix` 0 broken; `session_id_lint` rc 0; `procedural_fidelity` 0 findings; `dod_check` rc 0; `merge_velocity_check` rc 0; `skill_size_budget_lint` 1 WARN (`qor-substantiate/SKILL.md` 37.0 KB, below the 40 KB abort); `data_api_acl_lint` SKIP (no SQL migrations); `install_drift_check` OK; 4.6.12 continuity receipt not applicable (the plan declares no `execution_continuity`) |
| Governance index (Step 4.7.5) | `governance-index --advance-last-reviewed 2026-12-10 --enforce` on a `git archive` copy of HEAD: rc 0, no change (the index already reads 2026-12-10) |

## Definition of Done (Phase 8 deliverable, iteration 14)

| Item | Status |
|---|---|
| D1 `docs/ARCHITECTURE_PLAN.md` item 4 carries exactly the LD20 text, limits unchanged | Met. `git diff 9c70ad92 HEAD -- docs/ARCHITECTURE_PLAN.md` is the one item-4 line, equal to the plan's "After" text; the Judge's ruling is recorded in earlier audits (#1188-#1192) |
| D2 exactly the candidate; `bootstrapServers.ts` and `sendGitHubRequest` unchanged; no workflow, version, dependency or allowlist change | Met (F1) |
| D3 Razor at 9c70ad92, df5c8021 and HEAD: 0 new or worsened, remaining equal to 9c70ad92, 0 nested ternaries on changed lines; table committed | Met (F4; `implement-iter14/razor-table-HEAD.md`) |
| D4 red/green, X1, X2, inventory T5, titles, governed-commit suites, FX1003, CI commands, `npm test` only known host failures | Met (F2, F3, F5). Red of the delta from the implement log at cafb1b5b (declared deviation, tree-identical); M5 runs only on POSIX (pending, exact-head Linux CI); `test:ui` and `lint` from the implement run |
| D5 scoped no-e2e token, authorization conditions met, release-mode AUDIT line and PASS, step 4 recorded PENDING with a template | Met (F6). Step 4 itself is PENDING: an owner action and a merge-admission condition, not a seal condition in the plan |
| D6 plan, audit and seal gates; intent lock; truthful `human_oversight`; ledger in chain order | Met. Plan gate absent, audit and seal gates override under an authorization that names each gate (F7, Oversight), implement absent; lock VERIFIED; PLAN #1193 from GATE #1192, #1194, #1195, #1196 and this SESSION SEAL #1197 from #1196, each appended with the verified previous hash |

## Owner authorization 6 terms

1. Runtime coverage reduction: this Judge concurs with audit #1195 owner check 1 that there is no material assurance deficiency. Independently confirmed: the removed assertion counted records and checked only the id; `integration-health.test.ts` runs `healthFromGitHubPublish(await publishCheckRunPayload(...))` over the outcome classes, and the conformance harness exercises the mapper; the static C4 check pins the exact call text in the orchestrator after the publish and before any return (9 passing); neither file changed in the PR range. Residual: a conditional or a `throw` wrapped around the recorder would escape C4; impact is limited to catalog health evidence. An orchestrator-level runtime test stays a recommended follow-up outside this frozen candidate.
2. Tar failures: see F3; both failures are the ones audit #1195 reproduced on the unchanged baseline 9c70ad92, and `git diff --stat 9c70ad92 HEAD -- FailSafe/extension/src/test/scripts FailSafe/extension/scripts` is empty.
3. Records preserved: this seal appends only; no earlier record, gate or ledger byte is changed (append_entry.py prefix check).
4. Frozen scope and single-push strategy: nothing is pushed, packaged, tagged or run in CI by this seal.

## Frozen-runtime steps recorded as they are

- Step 7.7 `qor-logic reliability seal_entry_check`: run before the append (this report is hashed before the ledger write): `FAIL: no parseable latest entry in docs\META_LEDGER.md`, after `WARN: plan filename not phase-tagged`. The same command on `git show main:docs/META_LEDGER.md` gives the same FAIL, so it is the frozen runtime's ledger-dialect mismatch (this repository's entry headers and plan names), not a defect of this seal, as recorded at prior seals. It is re-run after the append and its result is stated in the seal commit message. The chain itself is verified by `verify-ledger --post-anchor --boundary 382` and by append_entry.py's expected-previous and byte-prefix checks.
- Step 7.8 `gate_chain_completeness`: `WARN: gate-chain completeness inspected 0 sessions (phase >= 52) ... completeness is unverified, not confirmed`, rc 0 (same dialect reason: no SESSION SEAL entry the frozen parser recognizes). Directly checked instead: `.qor/gates/2026-12-10T0824-811214/` holds plan.json, audit.json and implement.json with valid sidecars, and this seal writes substantiate.json.
- Not applicable or not performed, as at prior #723 seals: version bump, CHANGELOG stamp, SSDF tag line, seal tag, seal_artifacts badge write, spec fold, dist recompile, push or merge (no release, version or publication authority; branch-local seal).

## Disclosures and open notes (non-blocking)

- Installed-host acceptance step 4 is PENDING; the #476 modal is not covered until the owner performs it (merge admission).
- Unchanged inherited violations, disclosed and not refactored: `bootstrapServers.ts` (527 lines; `bootstrapServers` 277/1; `offerGovernedCommit` 44/2); `sendGitHubRequest` 46/0 and its request arrow 41/2; `integration-contracts.test.cjs` (1875 lines, five nested ternaries at 676, 677, 678, 824, 1160, fourteen functions over 40 lines or depth 3).
- #1190 N6: "all five nested ternaries" as the four production ones plus T5 rests on the plan and audits, not on owner text in the repository.
- The fake credential `tok_SECRET_value_1234` is relocated (`credentialConsumers.test.ts` -> `consumerHarness.ts:10`), not allowlisted; owner decision.
- Audit #1195 N1 (C4 is static), N2 (D6 sentence superseded by authorization 6), N3 (implement gate absent), N4 (intent lock verified here), N5 (gates not re-run at audit, now run), N6 and #1192 N4 (Node 24.19.0, not 22) carry forward to PR text.
- A pre-candidate docs change in `governed-commit-pr.md` (3be3688d, owner decisions O1, O3, O4, ledger #1186) lies between df5c8021 and 51bdb75c; it is a recorded decision, not part of this candidate.
- d5dccdf4 stays excluded; not rejected, implemented or resolved.

## Merge admission

Not merge-admissible by this seal alone. Open: installed-host acceptance step 4 and O2, VSIX reconstruction, the re-chain of the branch-local ledger entries, and the single exact-head hosted CI cycle (including M5 natively on Linux).

## Disposition

Sealed on local branch `work/723-execbit` at ledger #1197 (SESSION SEAL, from #1196, previous e7a31e3c). Branch-local; nothing is pushed, packaged, commented on or run in CI.
