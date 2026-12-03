# Plan: #723 governed commit publication scope (exact-base, immutable-SHA, create-only)

**change_class**: feature

**doc_tier**: standard

**risk_grade**: L3 (security: what a governed commit publishes to a remote under the operator's credentials)

**terms**: none introduced (publication scope, approved base and create-only are described in the integration contract, not added to the glossary)

**boundaries**:
- limitations:
  - The approved base can move between the post-consent `ls-remote` read and the push, and Git config or the remote identity can race with the checks. There is no atomicity across Git and the GitHub API.
  - A malicious Git hook (pre-push), credential helper or same-OS-principal process is not contained. This plan narrows what FailSafe itself publishes; it is not a sandbox.
  - A concurrent creator of the same branch with the same SHA makes Git report up to date. No overwrite happens, and FailSafe does not claim exclusive branch creation.
  - The single-parent policy refuses legitimate local multi-commit workflows and existing target branches. Those commits stay local; the operator publishes them manually.
  - The base SHA shown before consent comes from the local remote-tracking ref. It is a claim, verified against the remote only after consent. FailSafe does not fetch.
  - Consent is exact-selection consent (files, modes, raw blob ids, base, branch), not review of content.
- non_goals:
  - Automatic fetch or refresh of the remote-tracking ref, before or after consent.
  - Publication of pre-existing local history, multi-parent commits or reuse of an existing local or remote branch.
  - Deleting or rewriting a remote branch after a refusal, or resetting local commits, index or worktree.
  - Wiring the verified SHIELD Check Run publisher (#476 remains open for that).
  - Version bump, CHANGELOG stamp, tag or release.
- exclusions:
  - `.github/workflows/**` (protected).
  - The owner's evidence archive `failsafe-shield-publication.zip` is not available to this cycle; nothing is imported from it. The guard and its tests are re-derived from the 2026-11-29 comment text and reproduced on this host (research brief F2).
  - Pre-existing Section 4 findings in `governedCommit.ts` (407 lines; `commitPushOpenPr` 227 lines) are reduced, not removed (targets below).

## Open Questions

None blocking. Owner items for merge admission (not inferred, not approved by this plan):

- **O1**: owner acceptance of the single-parent publication policy (LD2) as the default. It is fail-closed and grants no new authority. Until accepted, #723 is not merge-admissible.
- **O2**: the pre-existing #723 holds remain: owner GO for merge, installed Windows VS Code / Dev Container acceptance (#719 handoff contract of 2026-11-19), and the #705 credential separation gate.
- **O3**: whether #715 closes at merge depends on the owner recording the #715 consent-scope decision (#715 checklist item 1) and on O2. This plan supplies the evidence; it does not decide closure.

Design dialogue record: the governing design is the owner's 2026-11-29 "Native integration design (proposed, no policy approval inferred)" and the 2026-12-03 owner directive (single-parent default, refusal instead of refresh). Approaches weighed: (a) flow-level guard only: rejected, `commitPushOpenPr` is exported and `approvedFiles` is optional (research F3), so a direct caller could bypass it; (b) bind and publish full outgoing history with a wider consent: rejected, it widens authority and needs a different owner decision; (c) guard inside `commitPushOpenPr` with an approved publication scope as a value object: chosen.

## Locked Decisions

- **LD1 guard lives in the lower layer.** `commitPushOpenPr` never pushes without an `approvedPublication` scope and an `approvedFiles` manifest in the request; absent either, it commits locally and returns `committed` with warning `no approved publication scope; committed locally only, nothing pushed`. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'export async function commitPushOpenPr' -> 91:export async function commitPushOpenPr(
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'approvedFiles\?: ApprovedFile' -> 41:  approvedFiles?: ApprovedFile[];
- **LD2 single-parent exact base.** The commit to publish must be an object of type `commit` whose raw headers (`git --no-replace-objects cat-file commit <sha>`) carry exactly one `parent`, equal to the approved base SHA.
- **LD3 exact path set.** `git --no-replace-objects diff-tree --no-commit-id -r --no-renames --no-ext-diff --no-textconv --ignore-submodules=none --name-only -z <baseSha> <sha> --` must equal, as a set, the approved files mapped to repository-relative paths (`rev-parse --show-prefix` prefix + approved path). Output over 256 KiB, more than 64 paths, a missing NUL terminator, an empty or duplicate record, a missing path or an extra path refuses.
- **LD4 immutable SHA, create-only.** The only push is `git --no-replace-objects push --porcelain --no-follow-tags --recurse-submodules=no --force-with-lease=refs/heads/<branch>: origin <sha>:refs/heads/<branch>`. No `-u`, no branch-name push, no tag or submodule push. Replaces:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "'push', '-u', 'origin'" -> 287:  const pushed = await git(['push', '-u', 'origin', req.branch], cwd);
- **LD5 remote proof after consent.** Before push: `git ls-remote --refs origin refs/heads/<base> refs/heads/<branch>` must return exactly one line for the base, equal to the approved base SHA, and no line for the branch. Before the PR: base still equal and branch equal to the pushed SHA. Malformed, duplicate, extra or oversized (> 4 KiB) output refuses.
- **LD6 destination verified twice.** Before the `ls-remote` read and again before the push (and again before the PR), `remote get-url origin` must equal the approved fetch URL and `inspectPushBinding` must return the approved push URL. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/githubPushBinding.ts | grep -nE 'export async function inspectPushBinding' -> 18:export async function inspectPushBinding(
- **LD7 no egress before consent.** The scope reader runs only local commands: `remote get-url`, `remote get-url --push --all`, `check-ref-format`, `--no-replace-objects rev-parse --verify --quiet` of `refs/remotes/origin/<base>`, `HEAD` and `refs/heads/<branch>`. No `fetch`, `ls-remote` or `push` before `confirm` resolves.
- **LD8 consent names what leaves the machine.** The prompt adds: repository (`host/owner/repo`), base ref and full base SHA with the words "local tracking ref, verified against the remote after you approve; FailSafe does not fetch", the new branch, "pushes only the new commit, create-only", and per file its state, mode and 12-hex raw blob prefix (or `deleted`). When publication is not possible, the prompt says `Publication refused: <reason>. Yes commits locally only; nothing is pushed.` Reasons: tracking ref missing or not a full name; HEAD is not the base (local history not on the base, or unborn); target branch exists locally; destination unverifiable; invalid base or branch name; base equals branch.
- **LD9 no checkout fallback.** `checkout -b <branch>` failure is a `noop` refusal before staging; the `checkout <branch>` fallback is removed. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "checkout', req.branch" -> 144:    const switched = await git(['checkout', req.branch], cwd);
- **LD10 refusal preserves work.** After the commit, any refusal returns `committed` (before push) or `pushed` (after push) with a warning and the bound `commitSha`. No reset, unstage, branch deletion or remote deletion.
- **LD11 scope is a value.** `PublicationScope` is an immutable record created before consent and passed unchanged to `commitPushOpenPr`; `commitPushOpenPr` re-validates every field (full 40/64-hex names, `check-ref-format`, `base !== branch`, `scope.branch === req.branch`, `scope.baseRef === req.base`) because a direct caller can construct one.
- **LD12 no spec delta.** This repository holds contracted integration behavior in `docs/architecture/integrations/governed-commit-pr.md` (checked by FX1003); no `qor/specs` corpus exists (`ls qor` -> `references`). Matches the #682 and #703 seals (`spec_fold: no deltas declared`).

## Phase 1: Publication guard module and real-Git guard tests

### Affected Files

- `FailSafe/extension/src/test/shared/publicationGitFixture.ts` - NEW. Isolated Git env (`GIT_CONFIG_NOSYSTEM=1`, empty `GIT_CONFIG_GLOBAL` file created in `suiteSetup`, removed in `suiteTeardown`, `GIT_TERMINAL_PROMPT=0`, fixed author/committer); disposable worktree plus local bare remote; `runner` (real Git); `githubShimRunner` that rewrites only the stdout of `remote get-url` and `remote get-url --push --all` from the bare-remote path to `https://github.com/acme/repo.git` (declared seam: `bindGitRemote` refuses file URLs; all object and ref traffic stays real); helpers `commitFile`, `remoteTree`, `remoteRefs`, `remoteTags`.
- `FailSafe/extension/src/test/extension/governedCommitPublication.guard.realGit.test.ts` - NEW. Cases L0, G1-G15 below.
- `FailSafe/extension/src/extension/governedCommitPublication.ts` - NEW (at most 250 lines, every function at most 40 lines, nesting at most 3).
- `FailSafe/extension/src/extension/governedCommit.ts` - `redactUrlCredentials` and `compareUrl` move out; `export { redactUrlCredentials } from './governedCommitPublication';` replaces the definition (no behavior change in Phase 1).

### Changes

`governedCommitPublication.ts` exports:

```ts
export interface PublicationScope {
  readonly remoteUrl: string; readonly pushUrl: string; readonly repository: string;
  readonly baseRef: string; readonly baseSha: string; readonly branch: string;
}
export type ScopeCheck = { ok: true } | { ok: false; reason: string };
export function validScopeShape(scope: PublicationScope, branch: string, base: string): ScopeCheck;
export async function verifyPublishableCommit(git: GitRunner, cwd: string, scope: PublicationScope, sha: string, repoPaths: string[]): Promise<ScopeCheck>;
export async function verifyRemoteRefs(git: GitRunner, cwd: string, scope: PublicationScope, branchSha: string | null): Promise<ScopeCheck>;
export async function verifyDestination(git: GitRunner, cwd: string, scope: PublicationScope, apiBaseUrl?: string): Promise<ScopeCheck>;
export async function pushCreateOnly(git: GitRunner, cwd: string, scope: PublicationScope, sha: string): Promise<ScopeCheck>;
```

- `validScopeShape`: LD11 checks; `check-ref-format` is called by the async callers, not here (pure).
- `verifyPublishableCommit`: `cat-file -t` equals `commit`; LD2 header parse stops at the first blank line; LD3 path-set equality; duplicates in `repoPaths` refuse.
- `verifyRemoteRefs`: LD5 parse of `<40|64 hex>\t<ref>` lines; `branchSha === null` means the branch must be absent.
- `verifyDestination`: LD6.
- `pushCreateOnly`: LD4; success only on exit 0. Stderr is passed through `redactUrlCredentials` before any warning.
- Import direction is one-way: `governedCommitPublication.ts` imports only types from `governedCommit.ts` (`import type`), as `governedCommitSelection.ts` already does. `redactUrlCredentials` and `compareUrl` move from `governedCommit.ts` into `governedCommitPublication.ts`; `governedCommit.ts` re-exports `redactUrlCredentials` so `governedCommitFlow.ts` and `src/test/extension/governedCommit.test.ts` keep their import path.
- The module spells no `-c` or `-m` argument (keeps the `no-bare-exec` T12 R2 allowlist unchanged) and calls Git only through the injected `GitRunner` (no new `no-bare-git` site).

### Unit Tests

`governedCommitPublication.guard.realGit.test.ts` (real Git, local bare remote, no network). Each case asserts the guard's return value and the bare remote's resulting refs and trees:

- L0 leak reproduction: a fresh branch from a HEAD carrying an unpublished commit; the OLD sequence `push -u origin <branch>` publishes `outside-approval.txt` (remote tree contains it). Then the same fixture through `verifyPublishableCommit` returns `ok: false` naming the parent.
- G1 unpublished ancestor: refuses; no remote branch created.
- G2 extra path: a single-parent commit on the base that adds an unapproved file refuses with `unapproved path`.
- G3 branch tip movement: after the check, local `refs/heads/<branch>` is moved to another commit; `pushCreateOnly` publishes the approved SHA and the remote branch equals it, not the moved tip.
- G4 existing remote branch: `verifyRemoteRefs(..., null)` refuses; remote branch unchanged.
- G5 concurrent branch creation: the branch is created on the remote between `verifyRemoteRefs` and `pushCreateOnly`; push refuses (stale info); the remote branch keeps the other value.
- G6 remote base drift: remote base advanced after scope creation; `verifyRemoteRefs` refuses.
- G7 post-push drift: base advanced or branch moved after push; `verifyRemoteRefs(..., sha)` refuses.
- G8 followTags: `push.followTags=true` and an annotated tag on the commit; after `pushCreateOnly` the remote has 0 tags.
- G9 nested workspace: workspace `docs/`; approved `a.md` maps to `docs/a.md`; accepted; remote base-relative diff is exactly `docs/a.md`.
- G10 invalid or duplicate approvals: duplicate path, empty path and a path absent from the commit each refuse.
- G11 replacement refs: `refs/replace/<sha>` replacement whose parent equals the base; refuses (the real parent is read).
- G12 mirror config: `remote.origin.mirror=true`; push fails closed; nothing published.
- G13 concurrent same-SHA creation: the remote branch already equals the approved SHA when pushing; no overwrite; the result does not claim exclusive creation (the remote branch equals the SHA; `verifyRemoteRefs(..., null)` refused it beforehand).
- G14 clean-base positive control: accepted; remote branch equals the SHA; base-relative diff equals the approved set.
- G15 destination changed: `remote.origin.pushurl` changed after scope creation; `verifyDestination` refuses before any `ls-remote` or push (via the shim runner's call log).

Red-first: L0 and G1-G13, G15 are written before the module and fail on a stub returning `ok: true`; G14 passes on the stub and remains as the positive control.

## Phase 2: Integration into commitPushOpenPr and the consent flow

### Affected Files

- `FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts` - NEW. F1-F7 below.
- `FailSafe/extension/src/test/shared/governedCommitApprovalFixture.ts` - answers the new Git commands from fixture state: `check-ref-format`, `rev-parse` of `refs/remotes/origin/main`, `HEAD`, `refs/heads/<branch>`, `cat-file -t|commit`, `diff-tree`, `ls-remote`, the LD4 push.
- `FailSafe/extension/src/test/extension/governedCommit.test.ts` - push assertions move to the LD4 argv; the `push failed` and redaction cases keep their intent.
- `FailSafe/extension/src/test/extension/governedCommitLink.test.ts` - fakes supply a scope; link offer still receives the bound SHA.
- `FailSafe/extension/src/test/extension/governedCommitPreEgress.security.test.ts` - adds: no publication without scope (direct caller).
- `FailSafe/extension/src/test/extension/githubPushBinding.security.test.ts` - the `requireExactRemoteApproval` / `approvedRemoteUrl` / `approvedPushUrl` cases (lines 103-104, 129-130) move to `approvedPublication`.
- `FailSafe/extension/src/test/extension/governedCommitFlow.test.ts` - prompt text assertions for LD8; B311 cases keep their caps.
- `FailSafe/extension/src/test/integrations/github-checks/github-token-egress.test.ts` - PR egress cases supply a scope and the LD5 fakes.
- `FailSafe/extension/src/test/integrations/credentials/credentialConsumers.test.ts` - flow fakes answer the new local commands.
- `FailSafe/extension/src/test/extension-arch/delivery-assessment.extensionHost.test.ts` - no change expected (no origin, commit stays local); listed because it runs `runGovernedCommitFlow` with the production runner.
- `FailSafe/extension/src/extension/governedCommitPublication.ts` - adds `readPublicationScope` and `publishApprovedCommit`.
- `FailSafe/extension/src/extension/governedCommit.ts` - request and deps changes; tail replaced; fallback removed.
- `FailSafe/extension/src/extension/governedCommitFlow.ts` - scope before consent; prompt text; `githubDestinationNote` removed.
- `FailSafe/extension/src/extension/bootstrapServers.ts` - exempt: calls `runGovernedCommitFlow` with unchanged deps (no `base`, defaults to `main`).

### Changes

`governedCommitPublication.ts` adds:

```ts
export type ScopeRead = { label: string; scope?: PublicationScope };
export async function readPublicationScope(git: GitRunner, cwd: string, want: { branch: string; base: string; apiBaseUrl?: string; prTokenConfigured: boolean }): Promise<ScopeRead>;
export async function publishApprovedCommit(input: {
  git: GitRunner; cwd: string; req: GovernedCommitRequest; deps: GovernedCommitDeps;
  sha: string; commit: string; prefix: string;
}): Promise<GovernedCommitResult>;
```

- `readPublicationScope` (LD7, LD8): destination via `inspectPushBinding`; names via `check-ref-format refs/heads/<name>`; base SHA from `--no-replace-objects rev-parse --verify --quiet refs/remotes/origin/<base>` (full name); HEAD must equal it; `refs/heads/<branch>` must not exist. Returns the LD8 label, with `scope` only when every check passes. The authenticated PR API origin line is kept when `prTokenConfigured`.
- `publishApprovedCommit` (LD1, LD5, LD6, LD10), split so each function is at most 40 lines: scope and manifest present, else local; `validScopeShape`; `verifyPublishableCommit` with `approvedFiles` mapped through `prefix`; `verifyDestination`; `verifyRemoteRefs(null)`; `verifyDestination`; `pushCreateOnly`; no token -> `pushed` with compare URL; `verifyDestination`; `verifyRemoteRefs(sha)`; `createPullRequest` with `head: scope.branch`, `base: scope.baseRef`.

`governedCommit.ts`:
- `GovernedCommitRequest` gains `approvedPublication?: PublicationScope`.
- `GovernedCommitDeps` loses `requireExactRemoteApproval`, `approvedRemoteUrl`, `approvedPushUrl` (subsumed by the scope).
- LD9: lines 142-148 become a single `checkout -b` with `noop` refusal `target branch already exists or checkout failed; no changes committed or pushed`.
- Lines 263-316 become `return publishApprovedCommit({ git, cwd, req, deps, sha: bound.sha, commit, prefix })` with `commitSha` set by the callee.
- Razor targets: file at most 365 lines; `commitPushOpenPr` at most 185 lines (from 407 and 227). No new logic is added to `commitPushOpenPr`.

`governedCommitFlow.ts`:
- Compute `branch` once before consent from a single `deps.now()` stamp; `readPublicationScope` replaces `githubDestinationNote`; the prompt appends `scope.label`.
- `exactFileDisplay` takes `ApprovedFile[]` and renders `path (XY, mode, blob <12 hex>|deleted)`; the 8192-character cap stays.
- `commitPushOpenPr` receives `approvedPublication: read.scope`.
- File at most 215 lines.

### Unit Tests

`governedCommitPublication.flow.realGit.test.ts` (real Git through `runGovernedCommitFlow` and `commitPushOpenPr`, shim runner, fake `post`, no network):

- F1 end-to-end positive: prompt names `github.com/acme/repo`, `main`, the full base SHA, the branch, each file with blob prefix; Yes yields step `pr`; the fake `post` body has `head` = branch and `base` = `main`; remote branch equals `commitSha`.
- F2 no egress before consent: the call log up to `confirm` contains no `fetch`, `ls-remote` or `push`; on No, the call log contains none at all and the remote is unchanged.
- F3 local history not on base: HEAD carries an unpublished commit; prompt says `Publication refused` and `commits locally only`; Yes yields `committed` with the bound SHA; remote has no new branch.
- F4 missing tracking ref: no `refs/remotes/origin/main`; prompt refuses publication; no `fetch` is attempted; commit stays local.
- F5 existing local branch: `refs/heads/<branch>` exists; prompt refuses publication; after Yes, `commitPushOpenPr` refuses at checkout with `noop`, index and HEAD unchanged.
- F6 direct-caller bypass: `commitPushOpenPr` with `approvedFiles` but no `approvedPublication`, and with a forged scope whose `baseSha` differs from the commit parent; both yield `committed`, no push in the call log.
- F7 original leak through the product: the L0 fixture driven through `commitPushOpenPr` with a scope naming the remote base; result `committed` naming the parent; the remote has no branch and no `outside-approval.txt`.

Mock-suite updates keep each test's original assertion intent; no security check is relaxed to obtain green.

## Phase 3: Contract, inventory, reconciliation and qualification

### Affected Files

- `docs/architecture/integrations/governed-commit-pr.md` - line 35 and the push/egress paragraphs describe LD4-LD8 with `path:line` source anchors into `governedCommitPublication.ts`; residuals (limitations above) stated.
- `docs/FEATURE_INDEX.md` - FX885 row: publication scope, new tests and residuals.
- `docs/GOVERNANCE_INDEX.md` - Last Reviewed line at seal.
- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` - re-chained branch-local entries after the merge.
- `.failsafe/governance/evidence/issue-723/LEDGER-RECHAIN.md` and `.failsafe/governance/evidence/issue-723/branch-local/*.appended` - NEW, re-chain record.

### Changes

1. After audit PASS, in the implement phase, before source edits: `git merge origin/main` into the branch (two-parent merge, no rebase or squash; conflict-free per research F4). Re-append this cycle's branch-local META_LEDGER entries (#976 onward) after main's last entry and Shadow Genome Failure Entry #337 after main's last Failure Entry, changing only number, Previous Hash and Chain Hash (Shadow Genome: number and cited ledger numbers), as in `a1922f6b` and `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`. If `origin/main` moves again before the push, repeat as round 2 in the same file.
2. Implement Phases 1-2 test-first; update the contract and FX885.
3. Local validation gate (CI Commands below) on this host, all green, before any push. Record exact counts.
4. Confirm `origin/fix/719-preconsent-discovery` is still `1ce100c4a361563c0fb66004eaa1434bf3dd02c6` (or re-merge), then one push: `git push origin HEAD:fix/719-preconsent-discovery` from the local branch `pr723/fix-719-publication-scope` (fast-forward; no force).
5. Exact-head CI on the pushed SHA, inspected per job; re-run a failed workflow at most once, then reproduce locally. PR stays draft.
6. Request `@codex review` on the PR; answer every thread with evidence or a fix (a fix means a new local gate run and one push).
7. `/qor-substantiate` seal by an independent Judge.
8. Closure, evidence-backed, only after merge: #715 closes only if O1-O3 are met, citing the merged SHA, the L0/G1-G15/F1-F7 test names and the CI job; otherwise a status comment and #715 stays open. #476 stays open with a comment that the publication-scope and repository identity slices merged and the verified SHIELD publisher remains unwired. #719 is a closed, superseded pull request; it gets a pointer comment only.

### Unit Tests

- `FailSafe/extension/src/test/docs/integration-contracts.test.cjs` - FX1003 verifies every new `path:line` anchor in `governed-commit-pr.md` resolves to the cited source text.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.guard.realGit.test.ts | an unpublished ancestor, extra path, existing or concurrently created remote branch, moved remote base, replacement parent or mirror config refuses publication; a clean single-parent commit on the remote base is pushed by SHA to a new branch with no tags |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts | the prompt names repository, base ref and SHA, branch and per-file blob; nothing is fetched or pushed before Yes; local history off the base or a direct call without a scope commits locally and pushes nothing |
| FX1008 | n/a-justified | FailSafe/extension/src/test/extension/governedCommitLink.test.ts | the bound commit (parent, tree, message, tip) is still offered for linking after committed, pushed and pr |

## Definition of Done

### Deliverable: publication guard

- **D1**: a governed commit publishes only one new commit whose sole parent is the approved remote base and whose base-relative paths equal the approved files, by SHA, to a branch that did not exist.
- **D2**: `governedCommitPublication.ts` exports as specified; at most 250 lines, functions at most 40 lines, nesting at most 3; `commitPushOpenPr` cannot push without `approvedPublication` and `approvedFiles`.
- **D3**: `governed-commit-pr.md` anchors pass FX1003; FX885 updated; audit, implement and seal ledger entries chained after the re-chained cycle entries.
- **D4**: L0 and G1-G15 pass on head and L0-G13, G15 fail against a stub returning `ok: true` (recorded in the implement report).

### Deliverable: consent and no-bypass integration

- **D1**: the operator sees repository, base ref and SHA, branch and per-file content identity before Yes; nothing leaves the machine before Yes.
- **D2**: `GovernedCommitRequest.approvedPublication`; deps without the three remote-approval fields; `checkout -b` without fallback; Razor targets met.
- **D3**: no new `no-bare-git` or `no-bare-exec` allowlist entries.
- **D4**: F1-F7 pass; updated mock suites pass with their original intent.

### Deliverable: reconciliation and qualification

- **D1**: the branch contains current `origin/main` with a valid ledger chain.
- **D2**: two-parent merge commit; no force push; one push.
- **D3**: `LEDGER-RECHAIN.md` table (number, old and new Previous and Chain Hash, unchanged Content Hash); verify-ledger post-anchor clean; ledger-fork rc 0.
- **D4**: the local gate counts and the exact-head CI job ids recorded in the seal report.

## CI Commands

Run from `FailSafe/extension` unless noted:

- `npm ci` - clean dependency install
- `npm run compile` - TypeScript build
- `npm run lint` - ESLint, 0 errors
- `npm run test:node` - node suites, including `no-bare-git` and `no-bare-exec`
- `node --test src/test/docs/integration-contracts.test.cjs` - FX1003 contract anchors
- `npm run test:citation-parity` - plan citation structure
- `npm test` - extension-host Mocha, including the new real-Git suites
- `npm run test:ui` - Playwright
- `npm run governance:ledger-fork` - duplicate entry numbers and Previous Hash forks
- `qor-logic verify-ledger --post-anchor --boundary 382` (repository root) - chain verification
- `qor-logic governance-health --profile skill-entry` (repository root) - governance artifact health
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` (repository root) - pre-push gate
