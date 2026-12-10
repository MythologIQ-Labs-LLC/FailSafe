VERDICT: VETO

# AUDIT: plan-723 iteration 11 (Phase 8, LD20, LD21)

**Risk grade**: L3 (GitHub token egress, publication consent and credential snapshot code paths are touched)
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 11 at plan commit 553e4b55 (branch work/723-execbit); amendment to `docs/ARCHITECTURE_PLAN.md` Build and Verification Path item 4; candidate `.failsafe/local/723-iter11/candidate.patch` (not committed).
**Judge**: independent fresh-context /qor-audit tribunal, 2026-12-10.
**Phases 1-7**: sealed; not re-audited except where Phase 8 interacts.

## What was run (nothing below is marked verified unless it was run or read)

- `git show 553e4b55 --stat`; `git diff 61997b96 553e4b55` (plan, ARCHITECTURE_PLAN.md, GOVERNANCE_INDEX.md, OWNER-OVERRIDE-AUTHORIZATION-3.md, evidence list).
- Candidate binding: sha256 of candidate.patch = 90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c; `git patch-id --stable` = e940afa14248e537851049ab4e21dc889cb6dc70; the scratch worktree (df5c8021 plus candidate) `git diff HEAD | git patch-id --stable` = e940afa1... (same). At the plan commit: `git apply --check` passes, and applying the patch to a temporary index at 553e4b55 and diffing `-- FailSafe docs/FEATURE_INDEX.md docs/architecture` gives patch id e940afa1... (E1' is reproducible from the plan commit; the only intervening change in those paths, the O3 paragraph in governed-commit-pr.md, cites files the candidate does not touch).
- Script hashes match the plan: razor11-measure.cjs e1663567..., razor11-equivalence.cjs 8a3dea66..., razor11-test-inventory.cjs d8bf1e2d....
- `razor11-measure.cjs --range 9c70ad92 --revs 9c70ad92,df5c8021,WORKTREE` (scratch root, plus `--json`), and `--range 9c70ad92...df5c8021 --revs 9c70ad92,df5c8021` (real worktree).
- `razor11-equivalence.cjs --print` (scratch root, after confirming `tsc -p . --noEmit` rc 0 and no source newer than out/).
- `razor11-test-inventory.cjs` with both file lists from `plan-iter11/test-inventory-files.txt` (`--rev df5c8021` and `--rev WORKTREE`, `--helpers`).
- Plain Mocha, each candidate file individually; Mocha `--dry-run --reporter json` full titles over the seven relocated plain files; the plan's iteration-11 plain-Mocha CI command as written; the plan's iteration-11 vscode-test CI command as written.
- `npx eslint --max-warnings 0` over every touched or new candidate .ts file: rc 0.
- `node --test src/test/docs/integration-contracts.test.cjs` (FX1003) on the candidate: 91/91.
- `check-e2e-coverage.cjs` in release mode (base 9c70ad92, head 553e4b55) and a read of its token parser and surface patterns.
- `publication_boundary_lint` at 553e4b55: 754 findings, none in any file this plan commit adds; per-file non-ASCII scan of the plan commit's added lines.
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean; Entry #1187 present.
- Read every production hunk of the candidate and the split/differential test files cited below.
- Not run: `npm test`, `npm run test:node`, `npm run test:ui`, `test:runner-coverage`, `governance:ledger-fork`, `governance-health`, the red step, a single-mutant battery.

## R1. ARCHITECTURE_PLAN.md item-4 amendment

**Ruling: the amendment is minimal in form and correct in its five clauses, but the closing sentence is not the owner's line, though the plan says it is. Not accepted as written (V3).**

- Minimality: the first sentence, which states the four limits (250 physical lines per touched file, 40 effective lines per function, nesting three, no nested ternaries), is byte-unchanged. The amendment adds one passage to the same item. No unit of measure, threshold, enforcement mechanism or other item changes, and `AGENTS.md:19` is untouched. The text is ASCII.
- Faithfulness, clause by clause:
  1. "new files and functions meet every limit" matches bullet 1.
  2. "files and functions that met the limits still meet them" matches bullet 2.
  3. "a change does not introduce, increase or deliberately propagate a violation" matches bullet 3.
  4. "a change that worsens a violation brings the affected file or function into compliance" matches bullet 4. Rendering "architectural unit" as "file or function" is accepted: those are the units the limits measure, and a nested ternary is located in one of them.
  5. "violations a change leaves unchanged are identified and disclosed, and do not by themselves require refactoring unrelated code before a bounded correction is delivered" matches bullet 5. "by themselves" for "automatically" and "before ... is delivered" for "as a condition of delivering" are faithful. Dropping "historical" does not change scope.
  None of the five weakens a limit or creates an exemption.
- Closing sentence: the owner wrote "This is not a blanket exemption from architectural standards." The amendment says "This is not an exemption from the limits." The plan's minimality claim ("the closing sentence is the owner's last line") is false. The rewording also changes the meaning. The owner's sentence disclaims a *blanket* exemption, which concedes the bounded relief that clause 5 grants. The rewritten sentence is absolute, so it reads against clause 5 and invites the very dispute the amendment exists to settle. It also narrows "architectural standards" to "the limits".
- Exact correct text: keep the amendment word for word, except that its last sentence becomes the owner's line verbatim:
  `... and do not by themselves require refactoring unrelated code before a bounded correction is delivered. This is not a blanket exemption from architectural standards.`

## R2. Nested-ternary scope ("zero nested ternaries across the full PR range")

**Ruling: satisfied. Not a VETO ground.**

- The demonstration covers the full range: all 62 product code files (TypeScript anywhere and JavaScript under FailSafe/, including `integration-contracts.test.cjs`), not only TypeScript. Measured on the candidate:
  - nested ternaries on lines the range adds or changes: 0;
  - nested ternaries in every TypeScript file of the range: 0 (the four inherited production ternaries and T5 are removed);
  - the only nested ternaries left are five in `integration-contracts.test.cjs`, at lines 676, 677, 678, 824 and 1160.
- Those five are byte-identical to main. Against 9c70ad92 the candidate's change to that file is exactly one removed and one added line, the NAMED_HITS path entry near line 69. That entry is a functional change the PR needs, because the push moved into `governedCommitPublication.ts`. The ternaries sit 600 or more lines away, in unrelated validators.
- The owner gave three instructions that bear on these five, and all three point the same way:
  - "Do not refactor bootstrapServers.ts or other unchanged inherited violations; record them accurately";
  - bullet 5 of the interpretation;
  - "all five nested ternaries", where "five" counts the four inherited production ternaries the admission findings listed plus T5.
  Read together, "demonstrate zero nested ternaries across the full PR range" is met by a full-range scan showing zero in everything the PR adds or changes and in every unit the PR touches for a reason, with the five inherited JavaScript ternaries disclosed. The plan surfaced the conflict openly instead of resolving it silently, which is the correct handling.
- Condition (carried as N5): the implement and seal records, and the PR description, must state the five inherited ternaries and fourteen over-limit functions of `integration-contracts.test.cjs` by line. Implement must not touch those lines.

## R3. Introduced or worsened violations remediated; classification table

**Ruling: correct. Every introduced or worsened violation is remediated without moving or duplicating complexity.**

- My measurement reproduces the plan's table cell for cell:
  - `publishAdvisory` 44/2, 61/2, 10/1;
  - `createPullRequest` 42/3, 43/3, 31/1;
  - `pr-linkage-audit.ts` 262, 266, 233; `runLinkageAudit` 56/3, 60/3, 37/2;
  - `credentialConsumers.test.ts` 324, 351, 200;
  - `github-token-egress.test.ts` 324, 425, 230;
  - `governedCommit.test.ts` 241, 285, 144;
  - `governedCommitLink.test.ts` 228, 455, 182, with its T5 ternary and the 53/1 gitlink test absent at the candidate;
  - `governedCommitSelection.test.ts` absent, 428, 131;
  - the governed-commit consumer test 34/0, 41/0, moved;
  - `createApprovalFixture` absent, 47/1, 19/1;
  - the four inherited production ternaries 1, 1, 0.
  On the candidate: 25 violations, each equal to its 9c70ad92 value (`bootstrapServers.ts` 3, the `sendGitHubRequest` pair 2, `integration-contracts.test.cjs` 20). At df5c8021 there are 42.
- No new function or file over a limit appears anywhere in the 62 files. No oversized unit is relocated whole. Each split extracts cohesive steps:
  - approval, report and linkage hand-off;
  - the issue window and the truncation disclosure;
  - response mapping;
  - the fixture's content-id and answer table;
  - test helpers.
- Duplication is limited to `providerMessage(x ?? 'unknown error', creds)` inlined at two call sites in place of a one-line local helper. That is trivial and not a propagation of complexity.
- The Mocha container convention is examined in N1. It is accepted.

## R4. Behaviour preservation

**Ruling: preserved.**

- X1: T1 160 inputs, T2 17, T3 85, T4 17, 0 differences. The old expressions are compiled from the df5c8021 blobs. T1, T3 and T4 are compared with compiled out/ code. T2's new side is a literal checked textually against the working tree (N6).
- X2: "8 changed, 0 added; removed 79, added 127; only removed 29, only added 77", `X2 difference-set sha256: 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e`, reproduced. The listing is byte-identical to `plan-iter11/equivalence-candidate.txt` apart from the header lines. I read every line of it: it holds only the categories the plan enumerates.
- Static inventory: 426 lines before and 426 after. The hashes equal the local inventories (42c8d9af... and 262bb1cf...). The diff is exactly one line, T5. The `EXPECTED_WARNING` table holds the same three regular expressions keyed by the same phases.
- Runtime titles:
  - plain: I regenerated the 71 full titles of the seven relocated plain files on the candidate, and they equal `titles-plain-candidate.txt`, which equals `titles-plain-df5c8021.txt`;
  - extension host: the plan's vscode-test command gave 51 passing, the 47 relocated titles plus the 4 `githubAdvisoryApproval` tests (count discrepancy in N4).
- Evaluation order and error handling, read in the hunks:
  - P1: `fetchIssueWindow` is awaited inside `runLinkageAudit`'s `try`, so a malformed page and `token host mismatch` still reach the generic catch (pinned by the differential test). The PR fetch and head check precede the window; the page loop, the cap, per_page=100, state=all, the HTTP-failure text and the truncation disclosure are verbatim.
  - P2: the pre-consent `ctx` (not the re-read) still feeds the payload and linkage. The order is unchanged: consent, re-read, publish, report, fresh re-read, slug, PR number, linkage. `return;` becoming `return undefined;` and the inverted `slug && prNumber` guard have the same outcomes.
  - P3: `interpretPullRequestResponse` is called inside the same `try`, with the same status order and texts.
  - P4: `wrap` still routes only `cwd === workspaceRoot`.
  - T1-T4: the conditions are side-effect free. T3's short-circuit of a pure `some()` changes no result.
  - Type-only back-imports (`pr-linkage-issues` from `pr-linkage-audit`, `pull-request-response` from `github-checks-client`) are erased at compile time, so no runtime cycle exists.
- Fixture isolation, verified against df5c8021:
  - `governedCommitMockLadder.ts` keeps the module-level fixture and `process.on('exit', approval.cleanup)` exactly as the original file had them (one instance per process, shared by the two suites as before);
  - `credentialConsumers.governedCommit.test.ts` and `github-token-egress.publication.test.ts` each create the same suite-level `createApprovalFixture(['.gitignore'])` with `suiteTeardown` cleanup, which only the moved tests used;
  - `linkWorkspace()` rebuilds the same identity, no-signing and no-hooks workspace and IntentService per test through `setup`/`teardown` in each split file;
  - `exactSelectionRepo` is per test.
- Inherited claims:
  - `github-checks-client.ts` from `function sendGitHubRequest(` to the end of the file has the same sha256 (555dfb6c...) at 9c70ad92, df5c8021 and the candidate;
  - `bootstrapServers.ts` differs between 9c70ad92 and df5c8021 by one line, and the candidate does not touch it.

## R5. Binding, red-first, E2E token, differential tests, CI commands

**Ruling: binding and differential tests adequate. One CI command is not executable (V1). The E2E token lacks recorded owner acknowledgment (V2).**

- E1': reproducible from both df5c8021 and the plan commit (above). Adequate.
- Red-first: executable. `npm run compile` is `tsc -p ./ && ...`, so importing the absent exports and modules fails compilation. Note: `credentialSnapshotSetting.test.ts` is a characterization test that compiles and passes at the red step (N7).
- Differential tests: 17 tests in six files, all passing:
  - plain Mocha: HeadBefore 2, pr-linkage-issues 6, pull-request-response 3, shield-check-refusal 1, credentialSnapshotSetting 1;
  - extension host: githubAdvisoryApproval 4.
  They pin outcome tables, request order, the page cap, truncation, the HTTP failure, a malformed page and a PR-head mismatch with no issue request. They do not exercise the no-workspace refusal (N3).
- E2E token: the gate is executable. At 553e4b55 it BLOCKs on `bootstrapServers.ts`, the only surface file in the range. The token format parses: the em-dash separator is accepted, and the scope `bootstrapServers.ts` matches only that file. But see V2.
- CI commands:
  - the vscode-test line runs (51 passing);
  - the measure, equivalence, inventory and E2E lines are executable as written;
  - the iteration-11 plain-Mocha line aborts (V1).

## Normal passes

- Security: no check, re-read, consent point, host binding, token placement or generic error text is removed or reordered. Exported test seams are noted in N2. Fake credential `tok_SECRET_value_1234` is relocated, not duplicated in the committed tree, and not allowlisted; it remains the owner's decision as the plan states.
- Ghost paths: none. Every new export is called by production code or by its differential test.
- Dependencies: none added.
- Specification drift: V2 and V3. Count discrepancy in N4.
- Razor: R3. The evidence scripts are governance records, not product.
- Test adequacy: V1. Otherwise adequate (R4, R5).
- Publication boundary: `publication_boundary_lint` at 553e4b55 = 754, with no finding in any file the plan commit adds. No drive paths, user-profile paths, account names or e-mail addresses appear in the added text. The only non-ASCII added text is test titles quoted in the measurement JSON and title lists, and the em dash the E2E gate's token syntax requires (two plan lines).
- Merkle: post-anchor clean at boundary 382; #1187 present.

## VETO grounds

**V1. test-adequacy / specification-drift (plan text). Location: plan "CI Commands", the iteration-11 line `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommit*.test.js out/test/integrations/github-checks/*.test.js out/test/integrations/credentials/credentialSnapshotSetting.test.js`; D4 ("the full CI Commands green").**

The glob `governedCommit*.test.js` matches `governedCommitIndexGuard.test.js`, `governedCommitLink.test.js` and `governedCommitScope.test.js`. Each imports `vscode` through `deliveryFixtures`/`SessionManager`. Run as written on the candidate, Mocha stops with "Exception during run: Error: Cannot find module 'vscode'" before running a single test. The plan's own parenthetical admits these suites need the host, but the command does not exclude them. The same glob also fails at df5c8021 (`governedCommitLink.test.js`). D4 therefore cannot be met as written.

Remedy: replace the glob with the explicit plain list:
- the 13 governed-commit files (`governedCommit`, `governedCommitBinding`, `governedCommitDiscovery`, `governedCommitFlow`, `governedCommitHeadBefore`, `governedCommitManifestMode.realGit`, `governedCommitPreEgress.security`, `governedCommitPublication.flow.realGit`, `governedCommitPublication.guard.realGit`, `governedCommitPublication.remote.realGit`, `governedCommitSelection`, `governedCommitSelectionScan`, `governedCommitSelectionCommit`);
- `out/test/integrations/github-checks/*.test.js`;
- `credentialSnapshotSetting.test.js`.

State the expected result. I measured 127 passing and 1 pending for the 13 governed-commit files, and 169 for github-checks plus snapshot.

**V2. specification-drift / governance provenance (plan text). Location: plan Phase 8 "E2E coverage gate" and D5.**

The plan writes a scoped `[no-e2e: bootstrapServers.ts <em-dash> ...]` override into the implement commit. The cycle's own admission evidence (`ADMISSION-FINDINGS-df5c8021.md` section 1) says closing the gap needs either (a) a test or (b) "an owner-acknowledged scoped token", and "The choice is the owner's." No committed record, and nothing in the owner direction as relayed to this audit, shows the owner choosing (b). The plan cites none. An agent-chosen coverage override on an L3 consent surface, contrary to the cycle's own finding, cannot pass.

Remedy: either
- record the owner's choice of option (b) verbatim, with provenance, as an evidence file, cite it by path and sha256 in the E2E section and D5, and state that the token's scope and reason are the ones the owner acknowledged; or
- adopt option (a): a host test that stubs `vscode.window.showWarningMessage` around `offerGovernedCommit` and asserts `{ modal: true }`, "Yes" and "No". This changes the candidate, so it needs a new candidate patch, a new E1' id and re-measurement.

**V3. specification-drift (plan text and the applied amendment). Location: `docs/ARCHITECTURE_PLAN.md` item 4, last sentence; plan LD20 "After" text and its minimality claim; D1.**

The amendment's closing sentence "This is not an exemption from the limits." is not the owner's line, but the plan claims it is. The rewording drops "blanket", which turns a bounded disclaimer into an absolute one in tension with clause 5, and narrows the scope (R1).

Remedy: in the next plan commit, change only that sentence to the owner's verbatim line, "This is not a blanket exemption from architectural standards.", in both `docs/ARCHITECTURE_PLAN.md` and the plan's "After" text. Correct the minimality claim to match. Make no other change to the amendment.

## Advisory notes (for implement and seal)

- **N1. Mocha container convention.** The convention exempts callbacks passed directly to `suite`/`describe`/`context` from the 40-line function limit, leaving them under the 250-line file limit. The plan and the committed script declare it, and it matches the "test bodies at most 40" rows of earlier PASSed phases. Because a container's effective lines include its nested tests' text, counting containers would double-count. I checked every container in the 62 files on the candidate: maximum nesting depth 1, with registration, per-test setup and phase loops only, so no logic hides in a container. The convention is accepted as a measurement rule, not an exemption. If the owner wants it binding beyond this cycle, it belongs where the Razor is defined, as a separate owner-approved change, not in LD20.
- **N2.** `approveAdvisory`, `reportAdvisory` and `publishLinkageForHead` are now exported, and two accept an injectable `readContext`. `publishLinkageForHead` posts without consent by design (consent is held by its caller). Implement must not register any of them as a command or call them from anywhere other than `publishAdvisory` and the differential test. Consider an `@internal` doc tag.
- **N3.** `githubAdvisoryApproval.test.ts` does not exercise the no-workspace refusal, because the host always opens a folder. The plan's "each refusal before consent" overstates coverage. Reword it, or rely on the textual X2 evidence for that line.
- **N4.** The plan claims "extension host ... 52 passing" and lists the credential snapshot title in `titles-host.diff`. `credentialSnapshotSetting` is a plain-Mocha suite and is not in the vscode-test command, so that command gives 51 (47 relocated plus 4). Correct the counts and the host title evidence at implement.
- **N5.** The seal must carry the R2 disclosure by line (five ternaries, fourteen functions and file length of `integration-contracts.test.cjs`, plus `bootstrapServers.ts` and the `sendGitHubRequest` pair) and must not describe the range as free of nested ternaries without that qualification.
- **N6.** X1 T2 evaluates a literal copy of the replacement and checks textually that the working tree contains it. Together with `credentialSnapshotSetting.test.ts`, which goes through the compiled `buildCredentialSnapshot`, this is adequate. Keep both.
- **N7.** At the red step, record that `credentialSnapshotSetting.test.ts` compiles and passes. It is a characterization test, not a red test, and the compile errors should name only the eight listed exports and modules.
- **N8.** If V2 is answered with option (a), or V3 changes any committed text the X2, inventory or FX1003 pins depend on, regenerate and re-pin them. Do not reuse the iteration-11 hashes.
- **N9.** The `integration-contracts.test.cjs` "worsened (one comment line)" row is resolved by the delivered range not worsening the file (1875 lines, as on main). That is accepted under clause 5 as a net-unchanged inherited unit, because the PR's only change there is a required one-line path update.
- **N10.** OWNER-OVERRIDE-AUTHORIZATION-3 covers human_oversight "override" for the iteration-11 audit and substantiate gates only. By its own text it does not override technical VETOs. It does not cover a later iteration's gates. If the re-plan is numbered iteration 12, those gates need their own authorization.

## Disposition

VETO. Required next action: Governor amends the plan as V1-V3 direct (plan text and the item-4 closing sentence), then re-runs /qor-audit. R2, R3 and R4 stand as ruled here unless the candidate changes. Shadow Genome category: specification-drift (V2, V3) and test-adequacy (V1). This report does not write a gate artifact or a ledger entry.
