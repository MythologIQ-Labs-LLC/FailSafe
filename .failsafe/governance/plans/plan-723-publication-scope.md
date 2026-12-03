# Plan: #723 governed commit publication scope (exact-base, immutable-SHA, create-only)

**iteration**: 4 (amendment after seal #1065; supersedes iteration 3, sha256 7f5c938d4a23ce3e644b5c40bff8634f1301e058bd9e4afdf9e39feb6b4649c4, preserved in Git as blob 3aa4948d592c98ee894f278982feaa9243fdea84 (`git show 215f8dd9:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied, so the public tree gains no duplicate fixture-slug findings); iteration 2 at `.failsafe/governance/evidence/issue-723/plan-iter2.md`; iteration 1 at `.failsafe/governance/evidence/issue-723/plan-iter1.md`. Answers Codex P1 review comment 4791182643 on exact head 215f8dd9 (`governedCommitSelection.ts:133`, submodule traversal by the pre-consent status). Phases 1-3 are implemented and sealed at #1065 and are not reopened; this iteration adds LD14 and Phase 4 only. LD1-LD13 stand. Iteration 3 answered audit #980 VETO V1-V2; audit #978 grounds stay closed)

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
  - Anyone with push access to the remote can block governed publication by creating many refs whose names end in `refs/heads/<base>` (for example `refs/heads/x/refs/heads/main`) until `ls-remote` output exceeds the 4 KiB cap. Such decoys never satisfy or replace the exact base (LD5, G16); the effect is refusal, not wider publication.
  - Transport configuration that runs programs is invisible to `inspectPushBinding`: `remote.<name>.vcs` (a `git-remote-<helper>`), `core.sshCommand`, `remote.<name>.receivepack` and `uploadpack`, credential helpers and hooks. They are same-principal configuration and are not contained (audit N5).
  - (iteration 4) Submodule changes inside a selected directory are not offered: a moved, staged or dirty gitlink is excluded from the pre-consent manifest instead of refusing the selection (LD14). It is never committed or published, because staging uses the exact listed files and the post-consent index checks and LD3 run with `--ignore-submodules=none`. A selection that names only a submodule (or a path inside one) refuses because it yields no verifiable files.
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

Design dialogue record: the governing design is the owner's 2026-11-29 PR #723 comment "Native integration design (proposed, no policy approval inferred)", which already allows "refuse or offer separately authorized refresh"; this plan takes the refusal branch. The 2026-12-03 owner directive cited in iteration 1 is the owner's chat instruction to this planning session (delivery-first: complete #723 using the evidence and remediation candidates recorded in its comments, preserving security, acceptance, privacy and authority boundaries; plan the single-parent policy as the default and list its acceptance as an owner item). It is not recorded in a PR comment or repository file. It does NOT answer O1 (acceptance of the single-parent policy), O2 or O3; those remain open owner items. Approaches weighed: (a) flow-level guard only: rejected, `commitPushOpenPr` is exported and `approvedFiles` is optional (research F3), so a direct caller could bypass it; (b) bind and publish full outgoing history with a wider consent: rejected, it widens authority and needs a different owner decision; (c) guard inside `commitPushOpenPr` with an approved publication scope as a value object: chosen.

## Locked Decisions

- **LD1 guard lives in the lower layer.** `commitPushOpenPr` never pushes without an `approvedPublication` scope and an `approvedFiles` manifest in the request; absent either, it commits locally and returns `committed` with warning `no approved publication scope; committed locally only, nothing pushed`. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'export async function commitPushOpenPr' -> 91:export async function commitPushOpenPr(
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'approvedFiles\?: ApprovedFile' -> 41:  approvedFiles?: ApprovedFile[];
- **LD2 single-parent exact base.** The commit to publish must be an object of type `commit` whose raw headers (`git --no-replace-objects cat-file commit <sha>`) carry exactly one `parent`, equal to the approved base SHA.
- **LD3 exact path set.** `git --no-replace-objects diff-tree --no-commit-id -r --no-renames --no-ext-diff --no-textconv --ignore-submodules=none --name-only -z <baseSha> <sha> --` must equal, as a set, the approved files mapped to repository-relative paths (`rev-parse --show-prefix` prefix + approved path). Output over 256 KiB, more than 64 paths, a missing NUL terminator, an empty or duplicate record, a missing path or an extra path refuses.
- **LD4 immutable SHA, create-only.** The only push is `git --no-replace-objects push --porcelain --no-follow-tags --recurse-submodules=no --force-with-lease=refs/heads/<branch>: origin <sha>:refs/heads/<branch>`. No `-u`, no branch-name push, no tag or submodule push. Replaces:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "'push', '-u', 'origin'" -> 287:  const pushed = await git(['push', '-u', 'origin', req.branch], cwd);
- **LD5 remote proof after consent.** Before push: `git ls-remote --refs origin refs/heads/<base> refs/heads/<branch>` must return exactly one line whose ref name is exactly `refs/heads/<base>` (full-string equality, never a suffix match), equal to the approved base SHA, and no line whose ref name is exactly `refs/heads/<branch>`. Before the PR: the exact base line still equal and the exact branch line equal to the pushed SHA. `ls-remote` patterns match by tail, so lines whose ref name is not exactly one of the two requested names (for example `refs/heads/x/refs/heads/main`) are discarded after the full-name comparison and never count as the base or the branch. A malformed line, two lines with the same exact name, or output over 4 KiB refuses.
- **LD6 destination verified twice.** Before the `ls-remote` read and again before the push (and again before the PR), `remote get-url origin` must equal the approved fetch URL and `inspectPushBinding` must return the approved push URL. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/githubPushBinding.ts | grep -nE 'export async function inspectPushBinding' -> 18:export async function inspectPushBinding(
- **LD7 no egress before consent.** The scope reader runs only local commands: `remote get-url`, `remote get-url --push --all`, `check-ref-format`, `--no-replace-objects rev-parse --verify --quiet` of `refs/remotes/origin/<base>`, `HEAD` and `refs/heads/<branch>`. No `fetch`, `ls-remote` or `push` before `confirm` resolves.
- **LD8 consent names what leaves the machine.** The prompt adds: repository (`host/owner/repo`), base ref and full base SHA with the words "local tracking ref, verified against the remote after you approve; FailSafe does not fetch", the new branch, "pushes only the new commit, create-only", and per file its state, mode and 12-hex raw blob prefix (or `deleted`). When publication is not possible, the prompt says `Publication refused: <reason>. Yes commits locally only; nothing is pushed.` Reasons: tracking ref missing or not a full name; HEAD is not the base (local history not on the base, or unborn); target branch exists locally; destination unverifiable; invalid base or branch name; base equals branch.
- **LD9 no checkout fallback.** `checkout -b <branch>` failure is a `noop` refusal before staging; the `checkout <branch>` fallback is removed. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "checkout', req.branch" -> 144:    const switched = await git(['checkout', req.branch], cwd);
- **LD10 refusal preserves work.** After the commit, any refusal returns `committed` (before push) or `pushed` (after push) with a warning and the bound `commitSha`. No reset, unstage, branch deletion or remote deletion.
- **LD11 scope is a value.** `PublicationScope` is an immutable record created before consent and passed unchanged to `commitPushOpenPr`; `commitPushOpenPr` re-validates every field (full 40/64-hex names, `check-ref-format`, `base !== branch`, `scope.branch === req.branch`, `scope.baseRef === req.base`) because a direct caller can construct one.
- **LD12 no spec delta.** This repository holds contracted integration behavior in `docs/architecture/integrations/governed-commit-pr.md` (checked by FX1003); no `qor/specs` corpus exists (`ls qor` -> `references`). Matches the #682 and #703 seals (`spec_fold: no deltas declared`).
- **LD13 the red baseline cannot reach production.** Only files under `FailSafe/extension/src/test/**` may define or read `FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest` or `baselineGuard`. `governedCommit.ts` imports `publishApprovedCommit` and `governedCommitFlow.ts` imports `readPublicationScope` with static `import { ... } from './governedCommitPublication'` statements; no production module selects a guard implementation, uses a dynamic `import()` or `require` for it, or reads `process.env` in `governedCommitPublication.ts`. Enforced by `publicationBaselineIsolation.test.cjs` (Phase 1).
- **LD14 (iteration 4) the pre-consent manifest never enters a submodule.** The `git status` in `snapshotExactSelection` gains `--ignore-submodules=all`, the same flag `statusPaths` already passes, so the superproject starts no child process inside any submodule before consent. The argv becomes exactly `[...guard, 'status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--', ...selectors]`. No `-c` setting is added (the F2/F8 exact-value allowlist is unchanged except for this one status prefix). Fail-closed outcomes: a gitlink in the selection is excluded, never hashed or staged; a selection containing no other changed file refuses (directory: `directory selection has no verifiable changed files`; exact file inside a submodule: `selected file manifest is incomplete or duplicated`). Evidence (grep on 215f8dd9):
  - git show 215f8dd9:FailSafe/extension/src/extension/governedCommitSelection.ts | grep -nE "'status', '--porcelain=v1'" -> 132:    ...guard, 'status', '--porcelain=v1', '-z', '--untracked-files=all', '--',
  - git show 215f8dd9:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "ignore-submodules=all" -> 318:  const res = await git([...guard, 'status', '--porcelain=v1', '-z', '--ignore-submodules=all', '--', '.'], cwd);
  - git show 215f8dd9:FailSafe/extension/src/test/shared/preConsentAllowlist.ts | grep -nE "'status'" -> 29:  ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--'],
  - git show 215f8dd9:docs/architecture/integrations/governed-commit-pr.md | grep -c "filter drivers configured only in that submodule are not blanked" -> 1 (the residual this LD closes, already disclosed at line 136)

## Phase 1: Publication guard module and real-Git guard tests

### Affected Files

- `FailSafe/extension/src/test/shared/publicationGitFixture.ts` - NEW. Isolated Git env (`GIT_CONFIG_NOSYSTEM=1`, empty `GIT_CONFIG_GLOBAL` file created in `suiteSetup`, removed in `suiteTeardown`, `GIT_TERMINAL_PROMPT=0`, fixed author/committer); disposable worktree plus local bare remote; `runner` (real Git); `githubShimRunner` that rewrites only the stdout of `remote get-url` and `remote get-url --push --all` from the bare-remote path to `https://github.com/acme/repo.git` (declared seam: `bindGitRemote` refuses file URLs; all object and ref traffic stays real); helpers `commitFile`, `remoteTree`, `remoteRefs`, `remoteTags`, `baselineGuard` (the red baseline defined below). At most 150 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.guard.realGit.test.ts` - NEW. Cases L0, G1-G8. At most 250 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.remote.realGit.test.ts` - NEW. Cases G9-G16. At most 250 lines.
- `FailSafe/extension/src/extension/governedCommitPublication.ts` - NEW (at most 250 lines, every function at most 40 lines, nesting at most 3).
- `FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs` - NEW (`test:node`, at most 120 lines). LD13 check, described under Unit Tests.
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

`governedCommitPublication.guard.realGit.test.ts` (L0, G1-G8) and `governedCommitPublication.remote.realGit.test.ts` (G9-G16): real Git, local bare remote, no network. Each case asserts the guard's return value and the bare remote's resulting refs and trees:

- L0 leak reproduction: a fresh branch from a HEAD carrying an unpublished commit; the OLD sequence `push -u origin <branch>` publishes `outside-approval.txt` (remote tree contains it). Then the same fixture through `verifyPublishableCommit` returns `ok: false` naming the parent.
- G1 unpublished ancestor: refuses; no remote branch created.
- G2 extra path: a single-parent commit on the base that adds an unapproved file refuses with `unapproved path`.
- G3 branch tip movement: after the check, local `refs/heads/<branch>` is moved to another commit; `pushCreateOnly` publishes the approved SHA and the remote branch equals it, not the moved tip.
- G4 existing remote branch: `verifyRemoteRefs(..., null)` refuses; remote branch unchanged.
- G5 concurrent branch creation: the branch is created on the remote, pointing at the base SHA (an ancestor of the approved commit), between `verifyRemoteRefs` and `pushCreateOnly`; push refuses (stale info); the remote branch keeps the base SHA.
- G6 remote base drift: remote base advanced after scope creation; `verifyRemoteRefs` refuses.
- G7 post-push drift: base advanced or branch moved after push; `verifyRemoteRefs(..., sha)` refuses.
- G8 followTags: `push.followTags=true` and an annotated tag on the commit; `pushCreateOnly` returns `ok: true`, the remote branch equals the approved SHA, and the remote has 0 tags.
- G9 nested workspace: workspace `docs/`; approved `a.md` maps to `docs/a.md`; accepted; remote base-relative diff is exactly `docs/a.md`.
- G10 invalid or duplicate approvals: duplicate path, empty path and a path absent from the commit each refuse.
- G11 replacement refs: `refs/replace/<sha>` replacement whose parent equals the base; refuses (the real parent is read).
- G12 mirror config: `remote.origin.mirror=true`; push fails closed; nothing published.
- G13 concurrent same-SHA creation: the remote branch already equals the approved SHA when pushing; no overwrite; the result does not claim exclusive creation (the remote branch equals the SHA; `verifyRemoteRefs(..., null)` refused it beforehand).
- G14 clean-base positive control: accepted; remote branch equals the SHA; base-relative diff equals the approved set.
- G15 destination changed: `remote.origin.pushurl` changed after scope creation; `verifyDestination` refuses before any `ls-remote` or push (via the shim runner's call log).
- G16 full ref names (audit N3): the remote holds a decoy `refs/heads/x/refs/heads/main` at another SHA. (a) With the exact `refs/heads/main` deleted in the bare repository itself (`git -C <bare> update-ref -d refs/heads/main`; a push deletion is refused by `receive.denyDeleteCurrent`, audit #980 N1), `verifyRemoteRefs(..., null)` refuses (the decoy is not the base). (b) With both present, it accepts and compares only the exact `refs/heads/main` line. (c) A decoy `refs/heads/x/refs/heads/<branch>` does not count as an existing branch: `verifyRemoteRefs(..., null)` accepts.

**Red baseline (D4).** The test files are written and run before the module exists, against `baselineGuard` in `publicationGitFixture.ts`, which implements the five exports as follows:

- `validScopeShape`, `verifyPublishableCommit`, `verifyRemoteRefs`, `verifyDestination`: return `{ ok: true }` and run no Git command (no check exists at 1ce100c4).
- `pushCreateOnly`: the 1ce100c4 push, `git push -u origin <scope.branch>` (the branch name, not the SHA), returning `{ ok: true }` on exit 0, else `{ ok: false }`.

Both guard suites obtain the five functions from `guardUnderTest()` in the fixture, which returns `baselineGuard` when `process.env.FAILSAFE_PUBLICATION_BASELINE === '1'` and the real module otherwise. The same test bodies therefore run against the baseline and against the module, unchanged. The guard suites, the fixture and the module import nothing from `vscode`, so they run under plain Mocha.

The baseline run is restricted to plain Mocha in one process, where a process-local variable demonstrably applies; it is never run through `vscode-test`, and no user, system or registry environment is changed. From `FailSafe/extension`, after `npm run compile`, in Git Bash (the `VAR=value command` prefix sets the variable for that one process only):

- baseline: `FAILSAFE_PUBLICATION_BASELINE=1 npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitPublication.guard.realGit.test.js out/test/extension/governedCommitPublication.remote.realGit.test.js` (expected: exit non-zero, failures exactly the red rows below);
- module, same runner: `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitPublication.guard.realGit.test.js out/test/extension/governedCommitPublication.remote.realGit.test.js` (expected: exit 0);
- `npm test` runs the same suites in the extension host against the module only.

Each guard suite starts with a selector check: without the variable, `guardUnderTest().pushCreateOnly` is the module's exported `pushCreateOnly` (`assert.strictEqual`), so a fixture that silently returned the baseline would fail the normal run; with the variable, the check asserts the baseline was selected, so the baseline run cannot be vacuous. Expected results, measured or derived from the probes in the research brief F2 and this iteration's scratch probe (Git 2.55.0.windows.3):

| Case | Baseline | Module | Why the baseline result |
|---|---|---|---|
| L0 | red | green | old sequence leaks (characterization part passes on both); `verifyPublishableCommit` baseline returns ok, test demands refusal |
| G1 | red | green | baseline accepts an unpublished ancestor |
| G2 | red | green | baseline accepts the extra path |
| G3 | red | green | baseline pushes the branch name, so the remote gets the moved tip, not the approved SHA |
| G4 | red | green | baseline `verifyRemoteRefs` accepts an existing remote branch |
| G5 | red | green | baseline branch push fast-forwards the competing base-SHA branch (probe: remote branch overwritten to the approved SHA) |
| G6 | red | green | baseline accepts a moved base |
| G7 | red | green | baseline accepts post-push drift |
| G8 | red | green | baseline push with `push.followTags=true` publishes the annotated tag (probe: tag present); branch-equals-SHA part passes on both |
| G9 | green | green | positive control (nested workspace accepted, exact path) |
| G10 | red | green | baseline accepts duplicate, empty and absent paths |
| G11 | red | green | baseline accepts the replacement parent |
| G12 | green | green | characterization: Git itself refuses `--mirror` with any refspec (probe rc 128), so the old push also fails closed; kept to pin that the new push stays fail-closed |
| G13 | red | green | baseline `verifyRemoteRefs(..., null)` accepts the pre-existing same-SHA branch; remote-equals-SHA part passes on both |
| G14 | green | green | positive control |
| G15 | red | green | baseline `verifyDestination` accepts a changed push URL |
| G16 | red | green | (a) baseline accepts with no exact base; (b) and (c) pass on both |

The implement report records the observed baseline and module result per case; any case whose observed baseline differs from this table is reported as a deviation, not re-labelled.

`publicationBaselineIsolation.test.cjs` (`node:test`, run by `npm run test:node`) exports `scanBaselineNames(srcRoot, bundlePath)` and asserts:

- I1 source: no file under `FailSafe/extension/src` outside `src/test/` contains `FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest` or `baselineGuard` (zero hits listed by path:line).
- I2 bundle: `dist/extension/main.js` exists (a missing bundle fails, it does not skip, as `src/test/scripts/bundleDeps.test.cjs` does) and contains none of the three names.
- I3 static wiring: `governedCommit.ts` and `governedCommitFlow.ts` each contain a static `from './governedCommitPublication'` import naming `publishApprovedCommit` and `readPublicationScope` respectively; neither contains `import(` or `require(` naming `governedCommitPublication`; `governedCommitPublication.ts` contains no `process.env`.
- I4 red proof, source: copies `src/extension/governedCommit.ts` into a temp tree `<tmp>/src/extension/` (with an empty `<tmp>/src/test/`), appends `// guardUnderTest`, and asserts `scanBaselineNames` reports exactly that file; the same copy placed under `<tmp>/src/test/` reports nothing.
- I5 red proof, bundle: copies `dist/extension/main.js` to a temp file, appends `FAILSAFE_PUBLICATION_BASELINE`, and asserts the scan reports it.
- I6 red proof, wiring: a temp copy of `governedCommitFlow.ts` with the static import replaced by `require('./governedCommitPublication')` fails I3.

Temp trees are created with `fs.mkdtempSync` and removed in `after`. The real tree is never modified.

## Phase 2: Integration into commitPushOpenPr and the consent flow

### Affected Files

Test files (sizes measured at 1ce100c4 with `wc -l`; "no growth" means the file is not longer than that count after Phase 2):

- `FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts` - NEW. F1-F8 below. At most 250 lines.
- `FailSafe/extension/src/test/shared/preConsentAllowlist.ts` - NEW. `preConsentViolations(log)` and the recording runner used by F2 and F8. At most 120 lines.
- `FailSafe/extension/src/test/shared/governedCommitApprovalFixture.ts` (60) - answers the new Git commands from fixture state: `check-ref-format`, `rev-parse` of `refs/remotes/origin/main`, `HEAD`, `refs/heads/<branch>`, `cat-file -t|commit`, `diff-tree`, `ls-remote`, the LD4 push; builds a default `approvedPublication` scope so the mock suites below do not grow. At most 150 lines.
- `FailSafe/extension/src/test/extension/governedCommit.test.ts` (285, over 250) - push assertions move to the LD4 argv; the `push failed` and redaction cases keep their intent. No growth (at most 285).
- `FailSafe/extension/src/test/extension/governedCommitLink.test.ts` (455, over 250) - fakes take the fixture scope; the link offer still receives the bound SHA. No growth (at most 455).
- `FailSafe/extension/src/test/integrations/github-checks/github-token-egress.test.ts` (425, over 250) - PR egress cases take the fixture scope and the LD5 fakes. No growth (at most 425).
- `FailSafe/extension/src/test/integrations/credentials/credentialConsumers.test.ts` (351, over 250) - flow fakes answer the new local commands through the fixture. No growth (at most 351).
- `FailSafe/extension/src/test/extension/governedCommitSelection.test.ts` (428, over 250) - its direct `commitPushOpenPr` and `runGovernedCommitFlow` calls (lines 33-424) commit locally with no origin; under LD1 they keep their results (`committed` or `noop`); prompt assertions are unanchored substrings that LD8 keeps; any call that expects `pushed` or `pr` takes the fixture scope. Intent unchanged. No growth (at most 428).
- `FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts` (174) - D5 at line 170 asserts an end-anchored regex `Exact changed files to commit \(2\):\n • a\.md\n • b\.md$`. LD8 renders each file as `path (XY, mode, blob <12 hex>)` and appends the scope label, so the assertion changes to: the prompt contains `Exact changed files to commit (2):`, then exactly two file lines in order, ` • a.md (??, 100644, blob <first 12 hex of git hash-object --no-filters a.md>)` and the same for `b.md`, and no third file line. The test keeps its intent (a file-only selection names exactly its files before consent) and its commit assertion. At most 250 lines.
- `FailSafe/extension/src/test/extension/governedCommitPreEgress.security.test.ts` (247) - updated to the fixture scope only; the direct-caller case lives in F6, not here. At most 250 lines.
- `FailSafe/extension/src/test/extension/githubPushBinding.security.test.ts` (193) - the `requireExactRemoteApproval` / `approvedRemoteUrl` / `approvedPushUrl` cases (lines 103-104, 129-130) move to `approvedPublication`. At most 250 lines.
- `FailSafe/extension/src/test/extension/governedCommitFlow.test.ts` (247) - prompt text assertions for LD8; B311 cases keep their caps. At most 250 lines.
- `FailSafe/extension/src/test/extension-arch/delivery-assessment.extensionHost.test.ts` - no change expected (no origin, commit stays local); listed because it runs `runGovernedCommitFlow` with the production runner (339 lines; unchanged).
- Exception policy: if keeping a listed over-250 file at its count is impossible without dropping an assertion, the growth is named per file, with line counts, in the implement report as an exception for audit; no silent growth.
- Every added or changed test body is at most 40 lines; `suite()` registration callbacks are measured and disclosed, as in #703.

Contract files whose FX1003 anchors Phase 2 moves (updated in the same commit as the move so FX1003 never sees a dangling anchor):

- `docs/architecture/integrations/github-checks.md` - line 12 cites `FailSafe/extension/src/extension/governedCommit.ts:309` (`const pr = await createPullRequest(`); it moves to the `createPullRequest` call in `governedCommitPublication.ts` with the new `path:line`; the sentence keeps its meaning (used only by the governed commit flow).
- `docs/architecture/INTEGRATION_PORTFOLIO.md` - line 197 cites `governedCommit.ts:293` (`!deps.token.trim()`); it moves to the no-token check in `governedCommitPublication.ts`; meaning unchanged (no token means push only, no PR).
- `docs/architecture/integrations/governed-commit-pr.md` - line 35 and every other anchor into the moved lines of `governedCommit.ts` (Phase 3 rewrites the prose; Phase 2 keeps the anchors resolving).

Source files:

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
- `runGovernedCommitFlow` (47-92, 46 lines at 1ce100c4) goes to at most 40 lines: the post-consent manifest recheck moves to `recheckSelection(deps, selection, changedPaths)` and the link offer to `offerLink(deps, result, action, changedPaths)`, each at most 15 lines; the added scope read is one statement and the branch hoist replaces the existing `branch` line.
- File at most 215 lines.

### Unit Tests

`governedCommitPublication.flow.realGit.test.ts` (real Git through `runGovernedCommitFlow` and `commitPushOpenPr`, shim runner, fake `post`, no network):

- F1 end-to-end positive: prompt names `github.com/acme/repo`, `main`, the full base SHA, the branch, each file with blob prefix; Yes yields step `pr`; the fake `post` body has `head` = branch and `base` = `main`; remote branch equals `commitSha`.
- F2 no egress before consent, allowlist: every Git argv recorded before `confirm` resolves is checked by `preConsentViolations(log)` (`src/test/shared/preConsentAllowlist.ts`), and any violation fails the test. The recording runner keeps argv and stdout. The matcher derives the driver set D from the stdout of the same run's `config -z --name-only --get-regexp ^filter\.` (NUL-separated `filter.<driver>.<key>` names). It strips only these leading global options: `--no-optional-locks`, `--no-replace-objects`, and `-c` pairs whose value is exactly one of `core.fsmonitor=false`, `filter.<d>.clean=`, `filter.<d>.process=`, `filter.<d>.required=false` with `<d>` in D. Any other `-c` before consent (another key, another value such as `core.fsmonitor=<program>` or `filter.<d>.clean=<command>`, or a driver not in D) is a violation. After stripping, the remaining argv must start with one of these exact prefixes:
  - discovery and snapshot (existing, `governedCommitSelection.ts`): `config -z --name-only --get-regexp ^filter\.`; `rev-parse --is-inside-work-tree`; `rev-parse --show-prefix`; `status --porcelain=v1 -z --untracked-files=all --`; `ls-files -z -- :(literal)`; `ls-files --stage -z -- :(literal)`; `hash-object --no-filters --`;
  - LD7 scope reader: `remote get-url origin`; `remote get-url --push --all origin`; `check-ref-format refs/heads/`; `rev-parse --verify --quiet refs/remotes/origin/`; `rev-parse --verify --quiet HEAD`; `rev-parse --verify --quiet refs/heads/`.
  The test also asserts each allowlisted prefix that the run should use was seen (so an empty log cannot pass). On No, the full call log additionally contains no `fetch`, `ls-remote`, `push`, `remote show`, `remote update` or `remote set-head` (denylist kept), and the bare remote's refs are unchanged.
- F3 local history not on base: HEAD carries an unpublished commit; prompt says `Publication refused` and `commits locally only`; Yes yields `committed` with the bound SHA; remote has no new branch.
- F4 missing tracking ref: no `refs/remotes/origin/main`; prompt refuses publication; no `fetch` is attempted; commit stays local.
- F5 existing local branch: `refs/heads/<branch>` exists; prompt refuses publication; after Yes, `commitPushOpenPr` refuses at checkout with `noop`, index and HEAD unchanged.
- F6 direct-caller bypass: `commitPushOpenPr` with `approvedFiles` but no `approvedPublication`, and with a forged scope whose `baseSha` differs from the commit parent; both yield `committed`, no push in the call log.
- F8 allowlist matcher catches program-running options (V2 regression proof): `preConsentViolations` returns a violation for each synthetic pre-consent log: (a) `-c core.fsmonitor=/tmp/x status --porcelain=v1 -z --untracked-files=all --`; (b) `-c filter.evil.clean=/tmp/x status ...` where the run's config output names driver `evil`; (c) `-c filter.other.clean= status ...` where `other` is not in the run's config output; (d) `-c core.hooksPath=/tmp ls-files -z -- :(literal)a.md`; (e) `remote show origin`. It returns none for the recorded F2 log. F8 is red against the iteration-2 matcher (key-only stripping accepts (a), (b) and (d)).
- F7 original leak through the product: the L0 fixture driven through `commitPushOpenPr` with a scope naming the remote base; result `committed` naming the parent; the remote has no branch and no `outside-approval.txt`.

Mock-suite updates keep each test's original assertion intent; no security check is relaxed to obtain green.

## Phase 3: Contract, inventory, reconciliation and qualification

### Affected Files

- `docs/architecture/integrations/governed-commit-pr.md` - line 35 and the push/egress paragraphs describe LD4-LD8 with `path:line` source anchors into `governedCommitPublication.ts`; residuals (limitations above, including the ref-decoy refusal and the program-running transport configuration) stated.
- `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current` - merge resolution only (rules below).
- `docs/FEATURE_INDEX.md` - FX885 row: publication scope, new tests and residuals.
- `docs/GOVERNANCE_INDEX.md` - Last Reviewed line at seal.
- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` - re-chained branch-local entries after the merge.
- `.failsafe/governance/evidence/issue-723/LEDGER-RECHAIN.md` and `.failsafe/governance/evidence/issue-723/branch-local/*.appended` - NEW, re-chain record.

### Changes

1. After audit PASS, in the implement phase, before source edits: `git merge origin/main` into the branch (two-parent merge, no rebase or squash). Research F4 measured a clean merge at 1ce100c4 only; this cycle's own records conflict. Measured at the iteration-2 base (head d0e1501e against origin/main ad94b9dd, `git merge-tree --write-tree --name-only`): CONFLICT in `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`; no source, test or contract file conflicts. Resolution rule per file (the implementer re-measures at the actual merge and applies the same rules to any later record conflict; a conflict in any source, test or contract file stops the merge for a plan amendment):
   - `docs/META_LEDGER.md`: take origin/main's file, then re-append this cycle's branch-local entries (#976 onward: research, plan, audits) after main's last entry, changing only number, Previous Hash and Chain Hash, as in `a1922f6b` and `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`.
   - `docs/SHADOW_GENOME.md`: take origin/main's file, then re-append Failure Entries #337 onward after main's last Failure Entry, changing only the number and cited ledger numbers.
   - `docs/GOVERNANCE_INDEX.md`: union, nothing dropped. Keep every `**Last Reviewed**` line from both sides, newest date first (this cycle's 2026-12-03 lines above main's 2026-12-02 lines); keep main's body changes and this branch's Tier 3 `research-brief` row; update ledger numbers cited in this cycle's lines to their re-chained numbers.
   - `.qor/session/current`: take the branch value (`2026-12-03T1651-b6fe26`, the active unsealed session); main's value names the sealed #682 session, whose gates stay in `.qor/gates/`.
   - `.agent/staging/AUDIT_REPORT.md` (a rolling copy of the latest audit): take the branch version (this cycle's latest audit); main's #682 copy is preserved in main's history and in `.failsafe/governance/evidence/issue-682/AUDIT-PLAN-iter2.md`.
   If `origin/main` moves again before the push, repeat as round 2 in the same `LEDGER-RECHAIN.md`.
2. Implement Phases 1-2 test-first; update the contract and FX885.
3. Local validation gate (CI Commands below) on this host, all green, before any push. Record exact counts.
4. Confirm `origin/fix/719-preconsent-discovery` is still `1ce100c4a361563c0fb66004eaa1434bf3dd02c6` (or re-merge), then one push: `git push origin HEAD:fix/719-preconsent-discovery` from the local branch `pr723/fix-719-publication-scope` (fast-forward; no force).
5. Exact-head CI on the pushed SHA, inspected per job; re-run a failed workflow at most once, then reproduce locally. PR stays draft.
6. Request `@codex review` on the PR; answer every thread with evidence or a fix (a fix means a new local gate run and one push).
7. `/qor-substantiate` seal by an independent Judge.
8. Closure, evidence-backed, only after merge: #715 closes only if O1-O3 are met, citing the merged SHA, the L0/G1-G16/F1-F8/I1-I6 test names and the CI job; otherwise a status comment and #715 stays open. #476 stays open with a comment that the publication-scope and repository identity slices merged and the verified SHIELD publisher remains unwired. #719 is a closed, superseded pull request; it gets a pointer comment only.

### Unit Tests

- `FailSafe/extension/src/test/docs/integration-contracts.test.cjs` - FX1003 verifies every new `path:line` anchor in `governed-commit-pr.md` resolves to the cited source text.

## Phase 4 (iteration 4): submodule-inert pre-consent manifest (Codex P1 4791182643)

Phases 1-3 are implemented and sealed (#1063-#1065). Phase 4 is the only work this iteration authorizes. It runs on the local branch `pr723/fix-719-publication-scope` from 215f8dd9; no merge of main is required (no source, test or contract conflict is expected; any conflict stops for a plan amendment, Phase 3 rules apply to records).

### Finding verification (performed by this plan, not assumed)

Host Git `git version 2.55.0.windows.3` (the reviewer used 2.43). Disposable fixture: a source repository with `a.txt` and a committed `.gitattributes` `* filter=evil`; a superproject that adds it as submodule `sub` with a command-scoped `-c protocol.file.allow=always`; the clean driver `filter.evil.clean` (appends to a marker file, then `cat`) written only to the submodule's own config `super/.git/modules/sub/config`. The superproject's `config -z --name-only --get-regexp ^filter\.` exits 1 with empty output, so `preConsentGitOptions` returns only `--no-optional-locks -c core.fsmonitor=false` and blanks nothing. Before each probe `sub/a.txt` is touched (same content, newer mtime), so any status inside the submodule must re-read the file through its clean filter. Script and redacted output: `.failsafe/governance/evidence/issue-723/plan-iter4/submodule-filter-repro.sh` and `submodule-filter-repro.log`.

| Probe | Marker | Result |
|---|---|---|
| A: the 215f8dd9 argv, selector `:(literal)sub/` | created (filter ran twice) | rc 0, empty output |
| B: same, selector `:(literal)./` (directory containing the submodule) | created | rc 0 |
| C: same, selector `:(literal)sub/a.txt` (path inside the submodule) | none | rc 0, empty (pathspec does not match the gitlink) |
| D, E: A and B with `--ignore-submodules=all` | none | rc 0 |
| F: A with `--ignore-submodules=dirty` | none | rc 0 (moved gitlink still reported) |
| G: A with `--ignore-submodules=untracked` | created | insufficient |
| H: D plus `-c submodule.recurse=true -c status.submoduleSummary=true -c diff.submodule=diff` | none | the flag holds against these settings |
| I: E plus `-c submodule.sub.ignore=none` | none | the command-line flag outranks per-submodule config and `.gitmodules` |
| R: A without the flag but `-c diff.ignoreSubmodules=all` | none | status honors it, but it is redundant with the flag and would widen the `-c` allowlist |
| S: submodule HEAD moved (gitlink changed), 215f8dd9 argv | created | ` M sub`; the existing refusal comes after the program ran |
| T: S with `--ignore-submodules=all` | none | gitlink not reported (excluded) |
| U: untracked nested repository (not a submodule) with its own clean driver | none | ` ?? nested/`, later refused as not a regular file |

`GIT_TRACE=1` on A shows `run_command: cd sub; unset GIT_PREFIX; GIT_DIR=.git git status --porcelain=2` followed by `run_command` of the driver; with `--ignore-submodules=all` no child command is started at all. Command-line `-c` settings travel to that child through `GIT_CONFIG_PARAMETERS`, which is why `core.fsmonitor=false` and the blanked superproject drivers already held there; only driver names defined solely in the submodule escaped.

Unit-level red proof: `.failsafe/governance/evidence/issue-723/plan-iter4/snapshot-unit-probe.cjs` calls the compiled `snapshotExactSelection` (out/ built from source unchanged since 9afcac2f, identical at 215f8dd9; 0 occurrences of `ignore-submodules`) on a superproject with submodule `vendor/sub`, its local driver, and a new `vendor/new.txt` (`snapshot-unit-probe.log`): `vendor` and `vendor/` return `ok: true` listing only `vendor/new.txt` with the marker created; `vendor/sub` returns `ok: true` with no files and the marker created; `vendor/sub/a.txt` creates no marker. With a moved gitlink, `sub` and `sub/` refuse `status includes a file outside the selection` after the marker was created. **Verdict: the finding is confirmed on Git 2.55**; the contract had already disclosed it as a residual (LD14 evidence).

### Sweep of every Git invocation before consent

Pre-consent callers: `runGovernedCommitFlow` (via `prepareDirectorySelection` / `prepareExactFileSelection`, `readPublicationScope`) and the offer path in `bootstrapServers.ts` (`statusPaths`). `describeAffectedArchitecture` runs no Git (its header: "Nothing here runs git").

| # | Invocation (site at 215f8dd9) | Submodule path? | Disposition |
|---|---|---|---|
| 1 | `config -z --name-only --get-regexp ^filter\.` (`preConsentGitOptions`, selection:46) | reads superproject config files only; starts nothing (probe Q) | keep |
| 2 | `-c core.fsmonitor=false ls-files -z -- :(literal)<p>` (`requiresExactSelection`, selection:99; only for a missing path) | index read; no refresh, no filter, no child; `submodule.recurse` does not apply to ls-files (git-config docs; probes J, L) | keep |
| 3 | `rev-parse --is-inside-work-tree` (selection:119) | no pathspec, no child (probe M) | keep |
| 4 | `rev-parse --show-prefix` (selection:121) | same (probe N) | keep |
| 5 | `[guard] status --porcelain=v1 -z --untracked-files=all -- <selectors>` (selection:131-134) | **enters an initialized submodule matched by a selector and runs its own filters (probes A, B, S)** | **fix: LD14 `--ignore-submodules=all`** |
| 6 | `hash-object --no-filters -- <path>` (selection:200) | reached only after `lstat` proves a regular file inside the workspace; a gitlink is a directory and is refused first (selection:186); a file inside a submodule is never listed by the superproject status (probe C); `--no-filters` runs no driver (probe O; on a gitlink directory rc 128, probe P) | keep |
| 7 | `ls-files --stage -z -- :(literal)<path>` (selection:215, win32 mode) | index read of a path already proven a regular file (probe K shows a gitlink reads as mode 160000 without a child; the mode regex refuses 160000 anyway) | keep |
| 8 | `[guard] rev-parse --show-prefix` and `[guard] status --porcelain=v1 -z --ignore-submodules=all -- .` (`statusPaths`, governedCommit:315, 318) | already submodule-inert | keep; Phase 4 aligns #5 with it |
| 9 | `remote get-url origin` (publication:173) | config read | keep |
| 10 | `remote get-url --push --all origin` (`inspectPushBinding`, githubPushBinding:28) | config read | keep |
| 11 | `check-ref-format refs/heads/<name>` x2 (publication:159) | string check | keep |
| 12 | `--no-replace-objects rev-parse --verify --quiet` of `refs/remotes/origin/<base>`, `HEAD`, `refs/heads/<branch>` (publication:151, 185) | ref reads | keep |
| - | `hash-object --path=`, `diff` (any form), `status.submoduleSummary`, `diff.submodule=diff` | no `--path` hash and no `diff` runs before consent (`hash-object --path` is post-consent at governedCommit:215; the diffs at governedCommit:114, 134, 159 and publication:87 are post-consent); `status.submoduleSummary` only affects long-format status and is suppressed by `--ignore-submodules=all` (probe H) | ruled out |
| - | `-c submodule.recurse=false`, `-c diff.ignoreSubmodules=all` | status does not consult `submodule.recurse` (git-config docs list; probe H with it set to true); `diff.ignoreSubmodules` is outranked by the command-line flag (probe I); adding either would widen the F2 exact-value `-c` allowlist for no effect | rejected |
| - | `--ignore-submodules=dirty` instead of `all` | prevents the child (probe F) but still resolves submodule refs in-process to report moved gitlinks; `all` touches nothing in the submodule and matches `statusPaths` | rejected |

Post-consent commands (`commitPushOpenPr`, `recheckSelection`) are outside this boundary; `recheckSelection` reuses `snapshotExactSelection` and inherits LD14.

### Affected Files

- `FailSafe/extension/src/extension/governedCommitSelection.ts` (238 lines) - line 132 gains `'--ignore-submodules=all',` before `'--'`; the comment above the call (lines 127-128) names submodules. Line count at most 240; no function grows past 40 lines (`snapshotExactSelection` is a pre-existing long function: measured and disclosed in the implement report, growth at most 1 line).
- `FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts` (175) - new helper `addSubmoduleWithLocalFilter` (at most 20 lines) and tests D6, D7 below. At most 250 lines; each test body at most 40 lines.
- `FailSafe/extension/src/test/shared/preConsentAllowlist.ts` (83) - the status prefix becomes `['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--']`; header comment notes it. At most 120 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts` (161) - F8's `status` constant takes the new argv (so cases (a)-(c) still fail on the `-c` value, not on the prefix) and adds case (f). At most 250 lines.
- `docs/architecture/integrations/governed-commit-pr.md` - line 136: the residual "the directory manifest snapshot can still inspect a submodule ... not blanked" is replaced by a statement that the snapshot also passes `--ignore-submodules=all`, anchored `FailSafe/extension/src/extension/governedCommitSelection.ts:<line>` (`'--ignore-submodules=all'`) with the line measured after the edit; "submodule changes are not offered" stays. The existing anchor `governedCommitSelection.ts:43-58` is unaffected (no line above 131 moves). Line 98's #723 paragraph gains one residual clause matching the new limitation.
- `docs/FEATURE_INDEX.md` - FX885 row: append that the pre-consent manifest never enters a submodule (`governedCommitDiscovery.test.ts` D6-D7).
- Records at implement and seal (IMPLEMENTATION addendum, gates, ledger, GOVERNANCE_INDEX) as in Phases 1-3.

No new dependency, no `.github/workflows/**` change, no new `no-bare-git` or `no-bare-exec` allowlist entry (the module spells no new `-c`).

### Unit Tests (red first)

Fixture helper `addSubmoduleWithLocalFilter(root, repo, marker)` in `governedCommitDiscovery.test.ts`: creates `root/subsrc` (committed `a.txt` and `.gitattributes` `a.txt filter=mark`, same `user.*`, `commit.gpgsign=false`, `core.autocrlf=false` as the suite's setup); runs `git -c protocol.file.allow=always submodule add -q <subsrc with forward slashes> vendor/sub` in `repo` (command-scoped only: no user, global or system config is written, and the setting is never part of a pre-consent argv) and commits; commits one change inside the submodule (moving the gitlink) before any driver exists; then writes `filter.mark.clean = <markerCommand> clean` with `git -C vendor/sub config` (the submodule's own config) and touches `vendor/sub/a.txt` with a newer mtime. Returns a `dirty()` function that re-touches it.

- **D6 (directory containing a submodule)**: precondition, non-vacuous: the superproject's `config --name-only --get-regexp ^filter\.mark\.` exits 1 (the driver exists only in the submodule), and the 215f8dd9 argv run directly (`--no-optional-locks -c core.fsmonitor=false status --porcelain=v1 -z --untracked-files=all -- :(literal)vendor/`) creates the marker and reports ` M vendor/sub`. Then, marker removed and `dirty()`: with a new `vendor/new.txt`, `snapshotExactSelection(defaultGitRunner, repo, ['vendor'])` and `[... 'vendor/']` each return `ok: true` with exactly one file `vendor/new.txt` (state `??`); the marker does not exist after either call; `.git/index` sha256 unchanged.
- **D7 (selection of the submodule itself, through the flow)**: after `dirty()`, `runGovernedCommitFlow('organize', ['vendor/sub'], ...)` with a recording `confirm` returns `noop` with warning matching `no verifiable changed files`, `confirm` is never called, the marker does not exist, and HEAD and the submodule gitlink in the index are unchanged. Then `runGovernedCommitFlow('organize', ['vendor'], ...)` answered No: the prompt lists exactly one file line ` • vendor/new.txt (??, 100644, blob <12 hex>)` and no `vendor/sub` line; the marker does not exist.
- **F8 (f)** in `governedCommitPublication.flow.realGit.test.ts`: a pre-consent `status --porcelain=v1 -z --untracked-files=all -- :(literal)a/` without `--ignore-submodules=all` (no `-c`) is a violation; cases (a)-(e) unchanged in intent and use the new status argv.
- **F2** unchanged in text; it now requires the new status prefix to be seen and every status to carry the flag.

Red-first protocol (implement phase, recorded per case in the implement report; deviations reported, not relabelled). From `FailSafe/extension`, after writing the tests and the allowlist change but before the source edit, `npm run compile`, then in Git Bash:

`npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js`

| Case | 215f8dd9 source | After LD14 | Why |
|---|---|---|---|
| D6 | red | green | precondition passes; the marker is created by `snapshotExactSelection` (measured by the unit probe), and with the moved gitlink the result is the refusal `selected path is a symlink or not a regular file` instead of the one-file manifest |
| D7 | red | green | the marker is created during the pre-consent snapshot, and the warning is `status includes a file outside the selection` (the moved gitlink ` M vendor/sub` against selector `vendor/sub/`), not `no verifiable changed files` |
| F2 | red | green | the unchanged source's status lacks the flag, so the updated allowlist reports it |
| F8 | green | green | matcher-only; (f) is red against the 215f8dd9 allowlist (old prefix accepts it), shown by running F8 with the old prefix restored in a scratch copy, not in the tree |
| D1-D5, F1, F3-F7 | green | green | unchanged behavior |

Then the source edit, the same command (exit 0), then the full CI Commands below. The D6 precondition proves the fixture executes the driver on every host that runs the suite, so a host where Git never enters the submodule fails the precondition instead of passing vacuously.

Windows and Git Bash constraints: Git 2.38+ refuses local `file` transport for submodules by default; the fixture passes `-c protocol.file.allow=always` on the `submodule add` command only (it reaches the clone child through `GIT_CONFIG_PARAMETERS`). Paths given to Git use forward slashes. The marker program is `markerCommand` (node via its absolute `process.execPath`), already used by D1, so no `sh` script is needed. The suite is plain-Mocha compatible (no `vscode` import) and also runs under `npm test`.

### Publication boundary (repository is public)

Measured with `qor.scripts.publication_boundary_lint.collect_findings` on `git archive` trees, structural scope: added files 0 findings; each modified file keeps its 215f8dd9 count; repository total 729 at 215f8dd9, and any change is justified per finding. No absolute local path, user name or owner identifier in committed text, logs or commit messages (evidence logs use `<work>` placeholders). Ledger text ASCII only.

## Boundary regressions each test must catch (audit #980 advisory)

| L3 boundary | Regression | Test that fails under it |
|---|---|---|
| no egress before consent | a pre-consent `fetch`, `ls-remote`, `push`, `remote show`, `remote set-head`, or any command off the allowlist | F2 (allowlist), F8 (e) |
| no program before consent | a `-c core.fsmonitor=<program>`, `-c filter.<d>.clean=<command>`, unnamed driver or other `-c` key before consent | F8 (a)-(d), F2 |
| guard always active in production | production selects `baselineGuard`, reads the baseline variable, or loads the guard dynamically | I1-I3 (proved red by I4-I6); the selector check in each guard suite |
| guard always active for direct callers | `commitPushOpenPr` pushes without `approvedPublication`, or with a forged scope | F6, F7 |
| create-only | push overwrites or fast-forwards an existing remote branch | G4, G5, G13 |
| immutable SHA | push sends a branch name (moved tip) or tags | G3, G8 |
| exact base | unpublished ancestor, replacement parent, moved base, decoy ref accepted as base | G1, G6, G11, G16 |
| exact paths | extra, missing or duplicate path accepted | G2, G10 |
| destination | changed push URL reaches `ls-remote` or push | G15 |
| no program before consent, submodules (iteration 4) | the pre-consent status loses `--ignore-submodules=all` (or uses `untracked`), letting an initialized submodule's own clean filter run | D6, D7 (marker), F2 and F8 (f) (allowlist) |

## Section 4 Razor declarations

| Unit | At 1ce100c4 | Target | Kind |
|---|---|---|---|
| `governedCommitPublication.ts` | new | file at most 250, functions at most 40, nesting at most 3 | new |
| `governedCommit.ts` | 407 | at most 365 | pre-existing, disclosed reduction |
| `commitPushOpenPr` | 227 | at most 185, no new logic | pre-existing, disclosed reduction |
| `runGovernedCommitFlow` | 46 | at most 40 | brought within limit |
| `governedCommitFlow.ts` | 208 | at most 215 | within limit |
| new test files, `publicationGitFixture.ts`, `preConsentAllowlist.ts`, `publicationBaselineIsolation.test.cjs` | new | at most 250 (fixture at most 150; allowlist helper and isolation check at most 120) | new |
| `governedCommitLink.test.ts`, `github-token-egress.test.ts`, `governedCommitSelection.test.ts`, `credentialConsumers.test.ts`, `governedCommit.test.ts` | 455, 425, 428, 351, 285 | no growth | pre-existing, disclosed |
| (iteration 4) `governedCommitSelection.ts` | 238 at 215f8dd9 | at most 240; `snapshotExactSelection` grows at most 1 line (pre-existing length measured and disclosed) | within file limit |
| (iteration 4) `governedCommitDiscovery.test.ts`, `governedCommitPublication.flow.realGit.test.ts`, `preConsentAllowlist.ts` | 175, 161, 83 at 215f8dd9 | at most 250, 250, 120 | within limit |

## Audit note dispositions (iteration 1)

- **N1**: answered in the design dialogue record: the 2026-12-03 directive is the owner's chat instruction to this session and does not answer O1, O2 or O3.
- **N2**: no change; closure stays conditional (Phase 3 step 8).
- **N3**: adopted. LD5 compares full ref names; decoys are discarded; G16 tests it; the decoy-refusal residual is in the limitations and the contract.
- **N4** (case-insensitive loose refs on NTFS): accepted as fail-closed. The pre-consent `refs/heads/<branch>` probe matching a case variant only refuses publication; packed variants are not matched, but the branch name is FailSafe-generated (`<prefix>/<action>-<14 digits>`) and the push is by SHA to a create-only remote ref, so no publication widening. No change.
- **N5**: adopted as disclosure. The program-running transport settings are named in the limitations and in the contract text (Phase 3); no code change, they are same-principal configuration.
- **N6** (grafts change `bindCommit`'s `git log --format=%P`): accepted. Publication relies on LD2's raw `--no-replace-objects cat-file commit` parent, which a graft does not change (audit P3); `bindCommit` remains a local provenance check. No change.
- **N7-N9**: no action required.

## Audit note dispositions (iteration 2)

- **V1**: LD13 and `publicationBaselineIsolation.test.cjs` (I1-I6) added; each guard suite starts with a selector check.
- **V2**: F2 strips only the four exact blanking values for drivers named by the same run's config output; F8 proves the matcher rejects program-running `-c` values.
- **N1**: G16(a) deletes the base with `git -C <bare> update-ref -d refs/heads/main`.
- **N2**: the baseline run is plain Mocha with a one-process `VAR=value` prefix (commands named in Phase 1); never `vscode-test`; no environment change outside that process.
- **N3-N5**: no action required.

## Review dispositions (iteration 4)

- **Codex P1 4791182643** (215f8dd9, `governedCommitSelection.ts:133`): confirmed on Git 2.55.0.windows.3 (Phase 4 verification); answered by LD14 and Phase 4. The reviewer's suggested flag is adopted as `--ignore-submodules=all`; the reviewer's regression is D6-D7, plus the allowlist pin F2/F8 (f).

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.guard.realGit.test.ts | an unpublished ancestor, extra path, existing or concurrently created remote branch or moved remote base refuses publication; the push sends the approved SHA (not a moved tip) and no tags |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.remote.realGit.test.ts | a replacement parent, invalid approvals, changed destination or missing exact base (decoy refs ignored) refuses; a clean single-parent commit on the remote base, including from a nested workspace, is accepted with exactly the approved paths |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts | the prompt names repository, base ref and SHA, branch and per-file blob; every Git command before Yes is on the pre-consent allowlist, with only the exact blanking -c values for drivers the run named; local history off the base or a direct call without a scope commits locally and pushes nothing |
| FX885 | MODIFIED | FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs | no production source file or the built bundle names the red-baseline switch, and the production modules import the guard statically; inserting the name into a temp copy of a production file or the bundle makes the scan report it |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts | (iteration 4) a selected directory containing an initialized submodule, or the submodule itself, never runs that submodule's own clean filter before consent; the gitlink is excluded and a submodule-only selection refuses |
| FX1008 | n/a-justified | FailSafe/extension/src/test/extension/governedCommitLink.test.ts | the bound commit (parent, tree, message, tip) is still offered for linking after committed, pushed and pr |

## Definition of Done

### Deliverable: publication guard

- **D1**: a governed commit publishes only one new commit whose sole parent is the approved remote base and whose base-relative paths equal the approved files, by SHA, to a branch that did not exist.
- **D2**: `governedCommitPublication.ts` exports as specified; at most 250 lines, functions at most 40 lines, nesting at most 3; `commitPushOpenPr` cannot push without `approvedPublication` and `approvedFiles`.
- **D3**: `governed-commit-pr.md` anchors pass FX1003; FX885 updated; audit, implement and seal ledger entries chained after the re-chained cycle entries.
- **D4**: L0 and G1-G16 pass against the module; against `baselineGuard` the observed results match the red baseline table (red: L0, G1-G8, G10, G11, G13, G15, G16; green: G9, G12, G14), recorded per case in the implement report.

### Deliverable: consent and no-bypass integration

- **D1**: the operator sees repository, base ref and SHA, branch and per-file content identity before Yes; nothing leaves the machine before Yes.
- **D2**: `GovernedCommitRequest.approvedPublication`; deps without the three remote-approval fields; `checkout -b` without fallback; Razor targets met (`governedCommit.ts` at most 365 lines, `commitPushOpenPr` at most 185, `runGovernedCommitFlow` at most 40, `governedCommitFlow.ts` at most 215).
- **D3**: no new `no-bare-git` or `no-bare-exec` allowlist entries; `publicationBaselineIsolation.test.cjs` I1-I3 pass on the built bundle and I4-I6 show red on the temp copies.
- **D4**: F1-F8 pass (F2 by allowlist with exact blanking values, F8 rejecting program-running options); updated mock suites pass with their original intent; the test-file size commitments hold (new files at most 250 lines, listed over-250 files no longer than at 1ce100c4, or a named exception).

### Deliverable: reconciliation and qualification

- **D1**: the branch contains current `origin/main` with a valid ledger chain.
- **D2**: two-parent merge commit; no force push; one push.
- **D3**: `LEDGER-RECHAIN.md` table (number, old and new Previous and Chain Hash, unchanged Content Hash); verify-ledger post-anchor clean; ledger-fork rc 0.
- **D4**: the local gate counts and the exact-head CI job ids recorded in the seal report.

### Deliverable: submodule-inert pre-consent manifest (iteration 4)

- **D1**: before consent, no Git command started by FailSafe enters a submodule; a submodule-local filter driver never runs; the contract states it and drops the residual.
- **D2**: `snapshotExactSelection` status argv is exactly the LD14 argv; no new `-c`, dependency or workflow change; `preConsentAllowlist.ts` status prefix requires the flag.
- **D3**: plan-iter4 gate, ledger PLAN entry chained from #1065, audit, implement and seal entries after it; FX885 row and `governed-commit-pr.md` updated with FX1003-resolving anchors; publication boundary as stated in Phase 4.
- **D4**: D6, D7, F2 red on the 215f8dd9 source and green after LD14; F8 (f) red against the old allowlist; D1-D5, F1-F8 and the full CI Commands green; observed results per case in the implement report.

## CI Commands

Run from `FailSafe/extension` unless noted:

- `npm ci` - clean dependency install
- `npm run compile` - TypeScript build
- `npm run build:package` - bundle `dist/extension/main.js` (read by `test:node` bundle checks, including I2)
- `npm run lint` - ESLint, 0 errors
- `npm run test:node` - node suites, including `no-bare-git` and `no-bare-exec`
- `node --test src/test/docs/integration-contracts.test.cjs` - FX1003 contract anchors
- `npm run test:citation-parity` - plan citation structure
- `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js` - (iteration 4) red-first and green run of D6, D7, F2, F8 under plain Mocha
- `npm test` - extension-host Mocha, including the new real-Git suites
- `npm run test:ui` - Playwright
- `npm run governance:ledger-fork` - duplicate entry numbers and Previous Hash forks
- `qor-logic verify-ledger --post-anchor --boundary 382` (repository root) - chain verification
- `qor-logic governance-health --profile skill-entry` (repository root) - governance artifact health
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` (repository root) - pre-push gate
