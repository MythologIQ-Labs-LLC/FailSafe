# IMPLEMENTATION - #723 governed commit publication scope (plan iteration 3)

**Session**: `2026-12-03T1651-b6fe26`
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 3, sha256 (LF) 7f5c938d4a23ce3e644b5c40bff8634f1301e058bd9e4afdf9e39feb6b4649c4
**Audit**: PASS L3, Entry #1062 (branch-local #982 before the merge; `AUDIT-PLAN-iter3.md`, byte-equal LF copy at `.agent/staging/AUDIT_REPORT.md`); intent lock captured at 8e80b094 (`.qor/intent-lock/2026-12-03T1651-b6fe26.json`, plan and audit hashes as above)
**Base**: draft PR #723 head 1ce100c4; origin/main ad94b9dd merged at fc71abc3
**Commits**: `fc71abc3` (merge of main and re-chain), `11a57587` (implementation), plus the records commit carrying this report and ledger #1063
**Delivery**: committed locally only. Not pushed, sealed, merged or released. Owner items O1-O3 remain open; this pass grants none.

## Phase 3 step 1: merge of main and re-chain

`fc71abc3` merges origin/main ad94b9dd. Conflicts were confined to governance records (META_LEDGER, SHADOW_GENOME, GOVERNANCE_INDEX, `.qor/session/current`, `.agent/staging/AUDIT_REPORT.md`). Main had added META_LEDGER #976-#1055 and Shadow Genome #337-#382. The branch entries #976-#982 are re-appended as #1056-#1062 and Shadow Genome #337-#339 as #383-#385, with Content Hashes unchanged and Previous/Chain recomputed from main's #1055 chain (404c6f50...). The table is in `LEDGER-RECHAIN.md` (precedent a1922f6b, `issue-660/LEDGER-RECHAIN-R2.md` format); the pre-merge appended blocks are kept under `branch-local/`. New tip #1062 chain 2cf22c26e406b8a0c72fa31cfe1f0bfebd271731ae43ee7a86eacf15c592350d. verify-ledger post-anchor clean; ledger-fork rc 0.

## Source (Phase 1-2)

- `FailSafe/extension/src/extension/governedCommitPublication.ts` (new, 250 lines; largest function 22 lines; nesting 2; no nested ternary). It holds `PublicationScope` (a frozen value, LD11), `readPublicationScope` (local reads only before consent: remote-tracking base, HEAD, absence of the local branch, origin fetch and push URL; LD7), `verifyPublishableCommit` (the raw `--no-replace-objects cat-file commit` header names exactly one parent, equal to the base, LD2; the diff-tree path set equals the approved paths, LD3), `verifyRemoteRefs` (ls-remote by exact full ref name, 4 KiB cap, LD5), `verifyDestination` (fetch URL plus `inspectPushBinding` push URL, LD6), `pushCreateOnly` (the LD4 push by SHA with an empty lease) and `publishApprovedCommit` (destination twice and refs before the push; destination and the branch at the pushed SHA before the PR; every refusal keeps the commit local, LD10). `redactUrlCredentials` moved here and is re-exported by `governedCommit.ts`.
- `governedCommit.ts` (407 -> 331 lines): `approvedPublication?: PublicationScope` on the request; without a scope and manifest a direct caller commits locally and pushes nothing (LD1). One `checkout -b`, no existing-branch fallback (LD9). The old push/PR tail is replaced by `publishApprovedCommit`. `requireExactRemoteApproval`, `approvedRemoteUrl` and `approvedPushUrl` are removed (superseded by the scope).
- `governedCommitFlow.ts` (186 lines): the branch is computed and the scope read before consent; the prompt carries the scope label (repository, base ref and full SHA as a local claim, new branch, create-only) or `Publication refused: <reason>. Yes commits locally only; nothing is pushed.`; each file is shown with state, mode and a 12-hex raw blob prefix or `deleted` (LD8).
- The red-baseline switch (`FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest`, `baselineGuard`) lives only in `src/test/shared/publicationGitFixture.ts` (LD13).

## Tests, red first

All red runs were recorded before the corresponding implementation and are under `implement/`.

Phase 1 baseline (plain Mocha 11.8.0, `node_modules/mocha`, hoisted; `FAILSAFE_PUBLICATION_BASELINE=1` as a one-process prefix; no vscode-test), `red-phase1-baseline.txt`: 5 passing, 14 failing, all AssertionErrors.

| Row | Baseline | Module |
|---|---|---|
| selector (guard suite) | green | green |
| L0 | red | green |
| G1-G8 | red | green |
| selector (remote suite) | green | green |
| G9 | green | green |
| G10, G11 | red | green |
| G12 | green | green |
| G13 | red | green |
| G14 | green | green |
| G15, G16 | red | green |

This matches the plan's table exactly. Before the real guard existed, the module run against a refuse-everything skeleton gave 10 passing and 9 failing (`red-phase1-module-skeleton.txt`); with the guard it is 19/19.

Isolation (`publicationBaselineIsolation.test.cjs`, `node --test`), `red-phase1-isolation.txt`: before the bundle and wiring existed, I1 and I4 green; I2 and I5 red (no bundle); I3 and I6 red (no static wiring). After the wiring and `npm run build:package`, 6/6 green (`green-isolation.txt`).

Phase 2 flow (`governedCommitPublication.flow.realGit.test.ts`), `red-phase2-flow.txt`: F1-F7 red, F8 green before Phase 2 (F8 exercises the new test-only matcher, not product code). After Phase 2, F1-F8 8/8; module run 27/27.

N1: plan:249's red claim for F8 was not copied. A scratch key-only matcher (strips `-c <key>=<any>` for core.fsmonitor and filter.*.{clean,process,required}) accepts (a), (b) and (c) and rejects (d) and (e), so F8 is red against it (`n1-keyonly-matcher.txt`); the shipped matcher rejects all five. The auditor's reading is confirmed; the plan's "(a), (b) and (d)" is wrong.

N2: GRB-12/13/14 (`github-token-egress.test.ts`) and `githubPushBinding.security.test.ts:93` now run with an approved scope, so they reach the post-consent destination check instead of passing through the LD1 no-scope refusal. Mutation (compiled `out/` only, restored afterwards): with the scope URL comparison dropped from `verifyDestination`, the :93 HTTPS-to-SSH case, GRB-12 and GRB-13 fail; GRB-14 and G15 still pass because `inspectPushBinding` catches them independently (`n2-mutation-scope-comparison-dropped.txt`).

N4: Mocha 11.8.0 for both plain-Mocha runs.

Mock suites migrated to the scope (`premigration-mock-suites.txt` records them red against the new module before migration): governedCommit 26, githubPushBinding 13, Flow 11, Discovery 6, PreEgress 24, token-egress 21 passing under plain Mocha; Selection 24 unchanged.

## Validation

Run on the pr723 worktree at 11a57587 (code identical to the tree tested).

- `npm run compile` exit 0; `npm run build:package` exit 0 (npm ci skipped allow-scripts install scripts; the bundle built). `npm run lint` 0 errors (139 existing warnings); the changed files lint clean.
- Baseline (plain Mocha 11.8.0, `FAILSAFE_PUBLICATION_BASELINE=1`): exit 14, 5 passing, 14 failing, exactly L0, G1-G8, G10, G11, G13, G15, G16 (`implement/final-baseline.txt`). Module run with the flow suite: exit 0, 27 passing (`implement/final-module.txt`).
- `npm run test:node` (alone): 1289 tests, 1276 pass, 2 fail, 11 skipped. Both failures are host-environmental: `pythonResolution.adversarial` T13 (g) asserts `pipAvailable` and LD20 wraps that suite; T13 (g) fails identically on the main-based #701 worktree. FX1003 integration contracts pass; publicationBaselineIsolation I1-I6 pass. A first concurrent run also failed T7 (planted gh, load) and the GOVERNANCE_INDEX census; T7 passes alone and the census is fixed (see Departures).
- `npm test` (vscode-test, Windows tar on PATH): 6392 passing, 34 pending, 6 failing. Isolated re-run of the failing files plus governedCommitLink: 109 passing, 2 failing, both `integrations/bicameral install-handler` with `no trusted pip executable`, identical on the main-based #701 worktree (host-environmental). Delivery review B344 R1/R2/R4 and forget-llm R1 were 15 s timeouts under load and pass alone; governedCommitLink passes. A first run under the Git Bash PATH also failed the two #707 voice tar tests (GNU tar PATH artifact, as at the #682 seal).
- `npm run test:runner-coverage` PASS (794 files); `npm run test:citation-parity` rc 0; governance node tests 50/50.
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean. `npm run governance:ledger-fork` rc 0. `qor-logic governance-health --profile skill-entry` 8/8 OK.
- `secret_scanner --staged`: one finding, the pre-existing fake fixture (Departure 10).
- `prepush-validate.ps1` not run as a whole: compile, lint, runner-coverage, citation-parity, vscode-test and test:node are covered above; `test:ui` (Playwright), the VSIX metadata preflight and VSIX packaging were not run for this local, unpushed commit.

## Section 4 Razor

- `governedCommitPublication.ts` 250/250 lines, largest function 22, nesting 2. `governedCommitFlow.ts` 186 lines, largest function 38 (`runGovernedCommitFlow`).
- `governedCommit.ts` is 331 lines (was 407) and `commitPushOpenPr` is 171 lines (was 227; plan target <=185). Nesting depth 4 and the nested ternary (now line 260, was 336) predate this pass (measured on 1ce100c4 with the same probe); not widened.
- Test files: `createApprovalFixture` is 47 lines; Mocha `suite()` callbacks exceed 40 lines as before. `governedCommit.test.ts` (285), `github-token-egress.test.ts` (425) and `governedCommitLink.test.ts` (455, with a pre-existing 58-line test and a ternary at line 140) were already over 250 lines and did not grow.

## Departures (disclosed)

1. Phase 1 used a refuse-everything module skeleton so the module run could be recorded red before the guard was written.
2. The mock suites were migrated after the guard was implemented; their pre-migration red is recorded.
3. `governedCommitPreEgress.security.test.ts` "fallback remains usable" is inverted into an LD9 refusal test (the fallback is removed by the plan).
4. `src/test/docs/integration-contracts.test.cjs` NAMED_HITS scan-2 now lists `governedCommitPublication.ts` instead of `governedCommit.ts` (the egress moved); not in the plan's file list.
5. One `githubPushBinding.security.test.ts` regex widened to `(changed|differs)`; GRB-14's bad push targets now switch after consent so they reach the post-consent check.
6. In the re-chained entries the `**Research**`/`**Answers**` field lines keep their branch-local numbers (#976, #978/#980); `LEDGER-RECHAIN.md` maps them.
7. `intent_lock` was captured with the explicit plan path, because the current-phase-plan helper does not resolve off a phase branch.
8. `docs/ARCHITECTURE_PLAN.md`'s tree does not list these modules (unchanged; reported as drift, not reconciled).
9. The #701 branch (fix/701-nested-manifest-applicability) also uses branch-local #1056-#1058; whichever of #701 and #723 merges second re-chains.
10. secret_scanner reports one finding: the pre-existing fake credential-bearing URL fixture (password literal FAKEPASSWORD) in `githubPushBinding.security.test.ts` (line 186 before, 195 now; the line is unchanged). Not allowlisted in this pass.
11. `docs/GOVERNANCE_INDEX.md` publication census re-counted 111/17 -> 112/18: the branch's research row (`research-brief-<slug>-<YYYY-MM-DD>.md` shape) was never counted (the branch already claimed 110/16 against 111/17 before the merge), so `governance-index-census.test.cjs` failed after the merge.

## Outstanding

Independent substantiation; owner push of the sealed head to draft #723; exact-head CI; owner items O1-O3. Not a seal, merge or release.
