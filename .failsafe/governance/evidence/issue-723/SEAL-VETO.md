# SUBSTANTIATE - #723 governed commit publication scope (plan iteration 3): VETO, not sealed

**Date**: 2026-12-03
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1), independent Judge
**Session**: `2026-12-03T1651-b6fe26`
**Risk Grade**: L3
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 3, sha256 (LF) 7f5c938d4a23ce3e644b5c40bff8634f1301e058bd9e4afdf9e39feb6b4649c4 (recomputed); audit PASS #1062; implement #1063
**Target**: local branch `pr723/fix-719-publication-scope` at 20212e6b (merge fc71abc3, implementation 11a57587, records 20212e6b); draft PR #723 head 1ce100c4a361563c0fb66004eaa1434bf3dd02c6 (confirmed with `gh pr view`); origin/main ad94b9dd5ee299eb05659f19a678dacb918e5ea9 (unchanged)
**Mode**: fresh-context Judge that wrote none of the research, plan, audits or implementation

## Verdict: VETO

The code matches the plan, and every security boundary in the plan's regression table was reproduced on this host, including Judge-run mutations. The seal is refused for one blocking reason. The brief says any owner identifier or real local path in an unpushed commit blocks the push. Commit 11a57587 adds four absolute local paths, and the IMPLEMENTATION record's publication-boundary claim is not what this Judge measured. No seal, gate PASS, push or GitHub write was made.

## Blocking ground

**S1 (publication boundary: real local paths in an unpushed commit).** Commit 11a57587 adds `.failsafe/governance/evidence/issue-723/implement/red-phase1-isolation.txt`. Its lines 21, 47, 65 and 83 are Node stack frames that carry the absolute Windows path of the implementer's local worktree (drive, user directory tree and worktree name, down to `publicationBaselineIsolation.test.cjs:78/83/100/113`). The commit is reachable from no remote ref (`git log HEAD --not --remotes` lists 558ae51e..20212e6b). Pushing HEAD would publish it. The scan covered the added lines of every remote-unreachable commit, plus the merge's own resolution diff against the `git merge-tree` result. It looked for drive-rooted user and dev paths, home paths and owner name and e-mail terms. This file is the only hit.

The record does not disclose it. The brief describes the publication-boundary result as "added files 0 findings, modified keep base, repo-wide 698". `qor-logic scripts publication_boundary_lint`, called through `collect_findings` because the CLI prints only the first 200 findings, measures:
- repo-wide at HEAD: 733 findings (structural scope)
- main ad94b9dd (detached main-baseline worktree): 698
- the delta of 35 is entirely in files this branch adds or modifies:
  - 34 in added files: the 4 local paths above, plus 30 `foreign repository URL` hits on the fictional fixture slugs `acme/repo` and `o/r.git` in the plans, audit and test-log evidence
  - +1 in the modified `.agent/staging/AUDIT_REPORT.md` (0 to 1, `acme/repo`)

The Judge rules the 31 fixture-slug hits non-blocking: they are fictional placeholders, not identifiers. The 4 local paths are blocking.

**Required to clear S1**:
1. Redact the four lines, for example to a repository-relative `FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs:<line>`.
2. Keep the paths out of published history. The commit is unpushed, so rewriting the local commits 11a57587 and 20212e6b before the first push needs no force push. Adding a redaction commit on top would still publish the original lines.
3. Correct the boundary claim to the measured delta.
4. Re-run the scan over `HEAD --not --remotes`.
5. Re-run /qor-substantiate.

The IMPLEMENTATION record names the file only by path, so its Content Hash (#1063) and the ledger chain are unaffected. Only commit SHAs change.

## Verified (would stand at a re-seal if the tree is otherwise unchanged)

### Security boundaries (plan regression table)

| Boundary | Judge evidence |
|---|---|
| no egress before consent | F2 green. Mutation M2 (an `ls-remote` added at the top of `readScope`, compiled `out/` only, restored by hash) turns F2, F4 and F8 red. |
| no program before consent | F8 green. `preConsentAllowlist.ts` strips only `core.fsmonitor=false` and `filter.<d>.clean=`, `process=` and `required=false` for drivers the run itself named. |
| guard always active in production | I1-I6 6/6 (`node --test`) against a freshly built `dist/extension/main.js`. A direct grep finds none of the three switch names in the bundle or in non-test source. The bundle has the create-only push (`force-with-lease=`) and no `push -u`. Static imports only; no `process.env` in the guard. |
| guard for direct callers | F6 and F7 green. M4 (parent check disabled) turns L0, G11 and F7 red. G1 and the F6 forged scope are still refused by the path-set and remote-ref checks (defence in depth). |
| create-only | G4, G5 and G13 green. M3 (lease removed) turns G5 red. |
| immutable SHA, no tags | G3 and G8 green. The push is `--no-replace-objects push --porcelain --no-follow-tags --recurse-submodules=no --force-with-lease=refs/heads/<b>: origin <sha>:refs/heads/<b>`. |
| exact single parent = base | LD2: raw `--no-replace-objects cat-file commit` header, exactly one parent, equal to `scope.baseSha`. G1, G6, G11 and G16 green. |
| exact paths | LD3: NUL-framed `diff-tree` set equality, 256 KiB and 64-path caps. G2 and G10 green. |
| destination checked twice and before the PR | `verifyDestination` runs before `ls-remote`, again before the push, and again before `ls-remote(sha)` and `createPullRequest`. G15 green. M1 (both scope comparisons dropped) turns `githubPushBinding.security.test.ts` "HTTPS to SSH rewrite", GRB-12 and GRB-13 red. |

### Red baseline and module run

All runs were made from Git Bash with plain Mocha 11.8.0, after `npm run compile` and `npm run build:package` (both exit 0) at 20212e6b.
- **Baseline** (`FAILSAFE_PUBLICATION_BASELINE=1` as a one-process prefix): exit 14, 5 passing and 14 failing, all `AssertionError`.
  - Red: exactly L0, G1-G8, G10, G11, G13, G15 and G16.
  - Green: both selectors, G9, G12 and G14.
  - This equals plan D4.
- **Module run** (guard, remote and flow suites): exit 0, 27 passing.

### N2

GRB-12/13/14 and the `githubPushBinding.security.test.ts` "HTTPS to SSH" case (implement note ":93", now line 101) carry an approved scope:
- They use `direct()` with `fixtureScope(...)`, or a flow whose `confirm` sees `create-only`, which appears only when a scope was built.
- Their asserted warnings come only from the post-consent scope comparison (`changed after approval`) or from `inspectPushBinding`.

M1 proves they are not vacuous. GRB-14 and G15 stay green under M1 because `inspectPushBinding` refuses independently, as the implement record states.

### Merge and ledger

| Check | Result |
|---|---|
| Ledger prefix | `docs/META_LEDGER.md` lines 1-38506 are byte-equal (CR-stripped sha256) to origin/main's file. |
| Chain #1056-#1063 | Recomputed from main's #1055 chain 404c6f50... with `ledger_hash.chain_hash` (SHA256(content \| prev)); every Previous and Chain Hash reproduces. Tip #1063 = 302db9a8bde4964bfc380d5a9651ca390f26409d2ab9c20c679c85003da764ed. |
| Branch-local originals | `branch-local/META_LEDGER.md.appended` #976-#982 chain-verify on their own. Their Content Hashes, and their bodies apart from number and hash lines, equal #1056-#1062. #976's Previous equals main's chain b9571093... |
| Content Hashes | #1062 = AUDIT-PLAN-iter3.md = `.agent/staging/AUDIT_REPORT.md` (8555210b...). #1063 = IMPLEMENTATION.md (e6a165b4...). |
| Shadow Genome | Lines 1-4210 equal main; #383-#385 appended. |
| Conflicts | Re-measured with `git merge-tree`: only the five record files conflict. The diff from the auto-merge tree to fc71abc3 touches only those five, plus the new `LEDGER-RECHAIN.md` and `branch-local/*`. |

### Section 4

| Unit | Measured | Plan target | Status |
|---|---|---|---|
| `governedCommitPublication.ts` | 250 lines; functions at most 22; nesting at most 2; no nested ternary | file 250, functions 40, nesting 3 | met |
| `governedCommit.ts` | 407 -> 331 | at most 365 | met |
| `commitPushOpenPr` | 227 -> 171 | at most 185 | met |
| `governedCommitFlow.ts` | 186 | at most 215 | met |
| `runGovernedCommitFlow` | about 38 | at most 40 | met |

- The nested ternary at `governedCommit.ts:260` is in `readBeforeCommit`, not in `commitPushOpenPr`. It is byte-identical to 1ce100c4:336 and lies outside the changed lines. The plan's Razor table lists it as pre-existing and disclosed; accepted, not widened.
- Test files:
  - New files are within their caps: fixture 137, allowlist 83, isolation 121, suites 121/119/161.
  - The listed over-250 files did not grow (285, 455, 428, 425, 351).
  - Other listed files stay at most 250 (Discovery 175, PreEgress 247, githubPushBinding 203, Flow 250).
  - `createApprovalFixture` grew from 46 to 47 lines: pre-existing over 40, disclosed.

### Tests (host)

**test:node**: 1289 tests, 1276 pass, 2 fail, 11 skipped.
- The two failures are T13 (g) and the LD20 wrapper.
- Both fail identically on the main-baseline worktree at ad94b9dd (`pythonResolution.adversarial.test.cjs` 13/1; `pythonResolution.tempHygiene.test.cjs` 0/1).
- The PR touches no Python or Bicameral file.

**Extension-host Bicameral install-handler pair** (`vscode-test --label default --grep install-handler`): 17 passing and 2 failing (`no trusted pip executable`) on both HEAD and main-baseline. Pre-existing.

**FX1003** (`integration-contracts.test.cjs`): 91/91.

Not re-run by this Judge: the full 6392-test `npm test`; the Delivery and forget-llm timeouts the record says pass alone.

**prepush-validate.ps1**: `test:ui` (Playwright), the VSIX metadata preflight and VSIX packaging were not run by the implementer. The change has no UI or packaging surface. These are disclosed residuals, not grounds, but they must run before merge admission.

### Gates

| Gate | Result |
|---|---|
| intent lock | `VERIFIED: 2026-12-03T1651-b6fe26` |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean (pre-anchor #340 and #382 disclosed) |
| `governance:ledger-fork` | rc 0 (1081 entries) |
| `governance-health --profile skill-entry` | 8/8 OK |
| Step 4.7 strict doc_integrity | PASS (standard tier, `terms: none`) |

## Deviation rulings (implement record 1-11, plus Judge findings)

1. Refuse-everything skeleton for the module red run: accepted (evidence-only).
2. Mock suites migrated after the guard, pre-migration red recorded: accepted.
3. The PreEgress "fallback remains usable" case was inverted into the LD9 refusal: accepted. LD9 removes the fallback. The new test asserts `noop`, no `checkout <branch>`, and no add, commit, push or remote. This is the planned intent, not a relaxation.
4. The unplanned `integration-contracts.test.cjs` NAMED_HITS scan-2 entry now names `governedCommitPublication.ts`: accepted. The egress moved there, and FX1003 would otherwise fail; the edit swaps one file name and widens no check. Judge-found and also unplanned, same class: `docs/architecture/INTEGRATION_SCENARIOS.md` scenario 3 anchor (`governedCommit.ts:88` -> `:71`), required by FX1003. Not in the record's departure list; disclosed here and accepted.
5. Widened regex `(changed|differs)`: accepted. The new pattern also requires `.*authenticated PR refused`, so it is stricter. `differs` is the `inspectPushBinding` error on the third (pre-PR) destination read. The call-filter changes from `includes(x[0])` to `some(name => x.includes(name))` are also stricter (any argv position), needed because argv now starts with `--no-replace-objects`. The same applies to the one-line `governedCommitLink.test.ts` edit.
6. Branch-local numbers in `**Research**`/`**Answers**` field lines: accepted. This follows the plan's Phase 3 rule, and `LEDGER-RECHAIN.md` maps them.
7. Intent lock captured with an explicit plan path: accepted. Verify passes.
8. `docs/ARCHITECTURE_PLAN.md` drift: reported, not reconciled (repository CLAUDE.md). ARCHITECTURE_PLAN names no governed-commit module at all (the drift predates #723). The architecture authority for this integration is the canonical `governed-commit-pr` contract registered in `ARCHITECTURE_INDEX.md`, which this change updated, and FX1003 passes. Open drift item for the owner.
9. #701 also uses #1056-#1058: confirmed on the local unpushed branch `fix/701-nested-manifest-applicability`. Whichever of #701 and #723 merges second re-chains. This is a merge-admission item.
10. secret_scanner hit on the fake credential URL: the line is unchanged, but the record's premise is wrong. `githubPushBinding.security.test.ts` does not exist on main. It and the `FAKEPASSWORD` literal were introduced by PR-branch commit ca293ecc (2026-11-18) and are already in the pushed head 1ce100c4. The literal is a fake value asserting redaction. Accepted as non-secret, with the correction recorded.
11. GOVERNANCE_INDEX census 111/17 -> 112/18: accepted. `governance-index-census` passes inside test:node.
12. Judge finding: the publication-boundary claim is inaccurate (S1 above).

## Owner items (merge admission, open; this Judge grants none)

- **O1**: owner acceptance of the single-parent publication policy (LD2) as the default.
- **O2**: the existing holds remain:
  - owner GO for merge
  - installed VS Code on Windows and Dev Container acceptance
  - the #705 credential separation gate
- **O3**: #715 closure depends on the owner's #715 consent-scope decision and on O2.
- #476 stays open: the verified SHIELD publisher is unwired. #719 is an already-closed pull request and gets a pointer only.
- Also before merge: the #701/#723 re-chain order (9), the ARCHITECTURE_PLAN drift (8), exact-head CI on the pushed head, and the `prepush-validate.ps1` residuals.

## Disposition

VETO. The session is not sealed. Next: clear S1 (redact the four lines, keep them out of published history, correct the boundary claim), then re-run /qor-substantiate. The code-level findings above stand if the source and test tree is unchanged. Version bump, CHANGELOG stamp and tag: SKIP (non-goal; no release). No push, comment, label, ready, merge or dispatch.
