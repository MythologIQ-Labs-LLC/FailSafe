# Research Brief

**Date**: 2026-12-03T16:54:23Z
**Analyst**: The Qor-logic Analyst
**Target**: FailSafe draft PR #723 (`fix/719-preconsent-discovery`, exact head `1ce100c4a361563c0fb66004eaa1434bf3dd02c6`): governed commit publication scope (`governedCommit.ts` blob `f59fc1805b23f07929de0ac9bb4ace785d9b9549`, `governedCommitFlow.ts` blob `b142d5e47a9773e251e3c82e5eeb0b5838b99454`)
**Scope**: (1) whether the owner's 2026-11-25 publication-scope falsifier holds at the exact head; (2) the Git primitives the owner's 2026-11-29 exact-base, immutable-SHA, create-only candidate relies on; (3) the integration seams, callers and tests the remediation touches; (4) reconciliation with current `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`; (5) which of #476, #715 and #719 the remediation can resolve.

---

## Executive Summary

The falsifier holds at the exact head. Approval binds the selected files and the last commit (parent, tree, message, branch tip), but `git push -u origin <branch>` publishes the whole branch history, so unpublished local ancestors and a reused existing branch publish paths the operator never approved. The owner's candidate primitives were re-derived from the comment text and reproduced on this host with Git 2.55.0.windows.3 against a disposable local bare remote, with no network. The owner's archive (`failsafe-shield-publication.zip`) is not available to this cycle, so no candidate source was imported. The merge with current main is conflict-free. The remediation resolves the publication-scope part of #715. It does not resolve #476 (the verified SHIELD publisher is still not wired). #719 is a pull request, closed as superseded, not an issue.

## Findings

### F1. Publication scope is the branch, approval scope is the last commit (DRIFT, durable)

- `FailSafe/extension/src/extension/governedCommit.ts:142-148`: `checkout -b <branch>` falls back to `checkout <branch>`, so an existing local branch with its own history is reused.
- `governedCommit.ts:142`: a fresh branch is created from the current HEAD, which can carry unpublished local commits.
- `governedCommit.ts:330-364` (`readBeforeCommit`, `bindCommit`): binds the new commit to the HEAD read just before it, the staged tree, the message and the branch tip. Nothing binds that preceding HEAD to the destination base.
- `governedCommit.ts:287`: `git push -u origin req.branch` pushes the branch name (all reachable unpublished commits; `push.followTags` config and submodule recursion config also apply).
- `governedCommit.ts:309-312`: `createPullRequest` opens a PR of `req.branch` against `req.base`; the PR diff is base-relative, not commit-relative.
- `governedCommitFlow.ts:60-62`: the consent prompt names the count, architecture note, destination and exact files. It does not name the base ref, the base SHA or the new branch.
- `governedCommitFlow.ts:74` builds `<prefix>/<action>-<timestamp>`; `governedCommitFlow.ts:80` uses `deps.base || 'main'`; the only production caller (`bootstrapServers.ts:68`) passes no `base`.

Reproduction on this host (Git 2.55.0.windows.3, isolated `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_NOSYSTEM=1`, local bare remote, no network): base pushed; an unpublished local commit adds `outside-approval.txt`; a fresh branch commits only `approved.txt`. Commit parent count 1, parent is not the remote base. `git --no-replace-objects diff-tree --no-commit-id -r --no-renames --no-ext-diff --no-textconv --ignore-submodules=none --name-only -z <base> <sha> --` lists `approved.txt` and `outside-approval.txt`. The old `push -u origin <branch>` sequence publishes both paths (remote tree: `approved.txt`, `base.txt`, `outside-approval.txt`). This reproduces fixture 2 of the 2026-11-25 comment.

### F2. Git primitives of the 2026-11-29 candidate (MATCH, reproduced)

| Primitive | Observed on Git 2.55.0.windows.3 |
|---|---|
| `push --porcelain --no-follow-tags --recurse-submodules=no --force-with-lease=refs/heads/<b>: origin <sha>:refs/heads/<b>` to an existing branch | rc 1, `[rejected] (stale info)`; branch unchanged |
| same to a new branch | rc 0, `[new branch]`; `ls-remote --refs` shows exactly `<sha>` |
| `remote.origin.mirror=true` with an explicit refspec | rc 128, `--mirror can't be combined with refspecs` (fails closed) |
| `push.followTags=true` plus `--no-follow-tags`, annotated tag on the commit | 0 tags on the remote |
| `refs/replace/<sha>` present | `cat-file commit` shows the replacement parent; `--no-replace-objects cat-file commit` shows the real parent |

The empty lease is create-only semantics, not an exclusivity guarantee: a concurrent creator of the same SHA makes Git report up to date (2026-11-29 comment; not re-run here).

### F3. Seams, callers and tests (durable)

- Exported lower-level entry point `commitPushOpenPr` (`governedCommit.ts:91`). Production callers: only `governedCommitFlow.ts:79`. `approvedFiles` is optional at `governedCommit.ts:41`; without it the staged manifest check at `governedCommit.ts:191` is skipped. A direct caller can therefore reach push without a manifest. A publication guard placed only in the flow would be bypassable.
- Destination binding: `githubPushBinding.ts:18-40` (`inspectPushBinding`) proves fetch and effective push URL bind one repository; re-read before PR at `governedCommit.ts:298-307`.
- Section 4 baseline (measured): `governedCommit.ts` 407 lines, `commitPushOpenPr` lines 91-317 (227 lines); `governedCommitFlow.ts` 208 lines; `governedCommitSelection.ts` 238 lines. Pre-existing Razor findings.
- Tests that fake `push` and will see new Git commands: `src/test/extension/governedCommit.test.ts`, `governedCommitLink.test.ts`, `governedCommitPreEgress.security.test.ts`, `githubPushBinding.security.test.ts`, `src/test/integrations/github-checks/github-token-egress.test.ts`, `src/test/integrations/credentials/credentialConsumers.test.ts`, and the shared fixture `src/test/shared/governedCommitApprovalFixture.ts`. Real-Git suites follow the isolated-config pattern of `githubPushBinding.realGit.security.test.ts:12-31`.
- Contract citations held by FX1003 (`src/test/docs/integration-contracts.test.cjs`): `docs/architecture/integrations/governed-commit-pr.md:35` cites `governedCommit.ts:287` and the push command text.

### F4. Reconciliation with current main (durable)

- Merge base `b03e47b75a1e0c5f486e3b0a3051005e8719dd55`; `origin/main` is 206 commits ahead of it at `ad94b9dd`.
- `git merge-tree --write-tree` returns a clean tree (`8ac83971`). The only file both sides changed is `docs/architecture/INTEGRATION_PORTFOLIO.md`, merged automatically.
- The branch adds no META_LEDGER entries (branch tip #975; main tip #1055, Chain Hash `404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9`). Entries this cycle appends after #975 collide by number with main's #976-#1055 and must be re-chained after the merge, as in `a1922f6b` and `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md` (number, Previous Hash and Chain Hash change; Content Hash and Decision text unchanged). The same applies to Shadow Genome Failure Entries (branch #336, main #382).

### F5. Issue scope (durable)

- #715 (OPEN): staged-index ownership and exact-file consent are implemented on the branch with composite CI evidence; its owner-decision, installed-host and native-governance items are open. The publication-scope gap was filed under #715/#476 on 2026-11-25. The remediation closes the publication-scope gap only.
- #476 (OPEN, P0): the remaining items are the production wiring of the verified SHIELD publisher, native chain status, authenticated host tests and installed-host qualification (issue comments 2026-11-13, 2026-11-14, 2026-11-18). The repository identity preflight (#691 slice) is on this branch, but the verified publisher is not wired, so the remediation cannot close #476.
- #719 is a pull request (CLOSED, administratively superseded by #723 on 2026-11-24, not merged). No issue #719 exists to close; its scope ships only if #723 merges.

## Blueprint Alignment

| Blueprint claim | Actual finding | Status |
|---|---|---|
| `governed-commit-pr.md`: an approved exact-file manifest bounds what is published | Bounds the last commit only; branch history is published (F1) | DRIFT |
| `governed-commit-pr.md:35`: push is `git push -u origin <branch>` | Matches source at `governedCommit.ts:287` | MATCH (to be replaced) |
| PR #723 body: "bind locally created commit provenance before remote publication" | True for the last commit; ancestry unbound (F1) | DRIFT |
| Owner's candidate design (2026-11-29) | Primitives reproduce on this host (F2) | MATCH |

## Recommendations

1. P0: integrate the exact-base, immutable-SHA, create-only guard into `commitPushOpenPr` itself (not only the flow), so no direct caller can publish without an approved base, branch and manifest.
2. P0: show repository, base ref and SHA (from the local tracking ref, no network), new branch and exact files in the consent prompt; treat the tracking ref as a claim to be verified against `ls-remote` after consent.
3. P0: real-Git tests for the 15 guard cases plus the original leak reproduction in the repository suite.
4. P1: put the new code in its own module so the Razor baseline of `governedCommit.ts` shrinks rather than grows.
5. P1: owner acceptance of the single-parent publication policy before merge; it refuses some legitimate local multi-commit workflows.
6. P1: merge `origin/main` and re-chain this cycle's ledger and Shadow Genome entries per `LEDGER-RECHAIN-R2.md`.

## Updated Knowledge

Shadow Genome Failure Entry #337 (branch-local) records the pattern: binding consent to the last commit is not binding it to what a branch-name push publishes.

---

_Research complete. Findings are advisory — implementation decisions remain with the Governor._
