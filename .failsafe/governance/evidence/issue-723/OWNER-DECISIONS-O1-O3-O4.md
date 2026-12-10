# OWNER DECISIONS: #723 release holds O1, O3 and O4

**Date**: 2026-12-10
**Provenance**: the repository owner's message in the operator's Claude Code session, received 2026-12-10, relayed verbatim to this agent by the session coordinator. It is not a signed or GitHub-hosted record. The decisions answer the owner decision brief prepared 2026-12-10 (kept outside the repository, in the operator's exports folder). Citations below are checked at df5c8021, the sealed and pushed head (seal #1185).
**Scope**: O1, O3 and O4 are decided. O2 stays open: final merge authorization waits for installed-host acceptance and the OD-A credential. These decisions are not merge authorization.

## Verbatim owner text

- O1: "Accept single-parent publication as the default policy, subject to the documented security invariants and limitations in the owner decision brief. Do not introduce automatic merge-commit publication or additional publication strategies within this release scope. Record the decision and its precise boundaries."
- O3: "Accept the documented least-privilege consent default for #715. Consent must remain explicit, purpose-bound and limited to the authorized operation. It must not implicitly authorize unrelated discovery, credential access, disclosure, persistence or publication. If the recommended option in the decision brief differs materially from these boundaries, surface the discrepancy before recording acceptance."
- O4: "Keep d5dccdf4 excluded from the current release scope. Record this as a release-scope disposition, not a claim that the candidate is rejected, implemented or resolved. Do not reopen this decision unless a binding release requirement or demonstrated security defect establishes its necessity."
- O2 stays open. Final merge authorization waits for installed-host acceptance and the OD-A credential.

## O1: accepted. Single-parent publication is the default policy

**Policy (plan LD2):** the commit to publish must be a `commit` object whose raw headers (`git --no-replace-objects cat-file commit <sha>`) carry exactly one `parent`, equal to the approved base SHA.

**The only case that publishes.** All of the following must hold:
- HEAD equals the local tracking ref `refs/remotes/origin/main`. The production caller passes no base, so the base is `main`.
- FailSafe makes exactly one new commit on a fresh branch `fix/<action>-<timestamp>`, and the commit's paths equal the approved files.
- The fetch URL of `origin` and its single effective push URL name the same GitHub repository.
- After consent, `ls-remote` shows the base unchanged and the branch absent.

Then the commit SHA is pushed create-only: no tags, no submodules, no `-u`, with a lease. A PR follows only if a token is configured, and only after the remote is verified again.

**Security invariants (LD1-LD10), all binding:**
- no push without an approved scope and manifest;
- the exact base-relative path set;
- the immutable SHA, pushed create-only;
- the remote base equals the approved SHA and the branch is absent, compared by full ref name;
- the destination is checked twice;
- no fetch, `ls-remote` or push before consent;
- no checkout fallback, and no reuse of an existing branch;
- no silent unstage, reset or delete of operator data.

**Refused, never widened.** In each of these cases the commit stays local or nothing is committed:
- local history not on `origin/main` (multi-commit history, another branch, an unborn HEAD);
- a missing tracking ref (no fetch is made);
- the remote base moved;
- the target branch exists locally or on the remote;
- an extra, missing, duplicate or empty approval;
- replacement refs, a mirror remote or a changed push URL;
- decoy refs;
- a direct API caller with no scope;
- a multi-parent commit;
- a repository whose default branch is not `main`.

**Disclosed limitations, accepted with the policy:**
- **Base timing:** the base can move between `ls-remote` and the push, and there is no atomicity across Git and the GitHub API.
- **No sandbox:** hooks, credential helpers, `core.sshCommand`, `remote.<n>.vcs`, receivepack and uploadpack are not contained. The policy narrows what FailSafe publishes; it is not a sandbox.
- **No exclusive creation:** a concurrent creator of the same branch at the same SHA makes Git report up to date, so exclusive creation is not claimed (see O4).
- **Local base claim:** the base SHA shown before consent is a local claim, verified against the remote only after consent.
- **No content review:** consent covers the exact selection, not a review of content.
- **Blocking by decoys:** decoy refs can push the `ls-remote` output past its cap. The result is refusal, never wider publication.
- **Branch left checked out:** a staged-index refusal after consent leaves the new branch checked out with the files staged (LD10).
- **Manual publishing:** multi-commit work, existing branches and repositories whose default branch is not `main` must be published manually.

**Boundaries:** within this release scope there is no automatic merge-commit publication, no wider-history publication (plan approach (b), rejected at `plan:49`) and no other publication strategy. Changing any of these needs a new owner decision. Accepting O1 does not waive O2, exact-head CI or merge admission.

## O3: accepted. The least-privilege consent default for #715 is A2 + B-B + C1 + D1

**Comparison with the owner's boundaries** (checked at df5c8021 before this was recorded):

| Axis | Default | Implemented as | Fits the boundaries? |
|---|---|---|---|
| A2, fail-closed staged-index ownership | Any pre-existing staged entry refuses before checkout; the index is preserved | `governedCommitStaging.ts` (initial and post-switch index checks) | yes: nothing staged by others is taken |
| B-B, exact-file manifest | Only the files listed at consent, bound by state, mode and raw blob id; rechecked after Yes and verified after staging | `governedCommitFlow.ts:73`; `verifyManifest` in `governedCommitStaging.ts` | yes: purpose-bound to the named files |
| C1, exact-selection consent | "Approve this named file set", never presented as a content review | the prompt lists names, state, mode and blob prefix | yes: explicit; claims no review |
| D1, single-parent exact base | Only the approved delta on `main` | LD2 (O1) | yes: publication is limited to the stated scope |

**What one Yes authorizes.** The modal (`bootstrapServers.ts:70`, `showWarningMessage(..., { modal: true }, "Yes", "No")`) asks "Commit, push & open a PR for them?" (`governedCommitFlow.ts:67`). After that question it states:
- the push destination, the repository, the base SHA (marked as a local claim) and the new branch, pushed create-only (`governedCommitPublication.ts:164-169`);
- the authenticated PR API origin, shown only when a token is configured;
- the exact file manifest.

So one Yes covers the commit, the create-only push and, when a token is configured and its endpoint is shown, the PR, and the prompt says so.

**What a Yes does not enable:**
- **Discovery** before consent is read-only and runs no hooks (#719 pre-consent discovery). After consent, the only reads are the manifest recheck, the staged-index verification and the `ls-remote` checks of the stated remote.
- **Credentials** are used only for the push to the stated destination (Git's own credential handling, a disclosed limitation) and for the PR API at the endpoint the token is paired with (`governedCommitPrStep`).
- **Disclosure** is the approved commit and a fixed PR title and body.
- **Persistence:** a decline is recorded in the audit ledger. Linking the commit to an intent is a separate modal confirmation and records nothing unless approved (`governedCommitLinker`, `offerCommittedUnderLink`).
- **Publication** beyond D1 is refused (O1).

**Result:** I found no material discrepancy, so O3 is recorded as accepted. Two wording notes are surfaced for the owner. They are not discrepancies in authority, because the prompt never authorizes more than it states:
1. **Refused publication:** when publication is refused before consent, the headline still asks "Commit, push & open a PR for them?". The appended text then says "Publication refused: <reason>. Yes commits locally only; nothing is pushed." (`governedCommitPublication.ts:148`). Yes then does less than the headline names. This is the brief's open UX question 11.
2. **No token:** with no token configured, the headline still says "open a PR", but no PR API is listed and none is called. The branch is pushed, and the result says to open the PR manually (`governedCommitPublication.ts:238`).

**Still to do for #715:** #715 closes at merge only if O2 is also met. #715 checklist item 1 asks for the decision in the integration contract. It is recorded in `docs/architecture/integrations/governed-commit-pr.md` in the same commit as this file. C2 (diff preview with per-file content acknowledgment) remains an optional later enhancement and is not part of this default.

## O4: release-scope disposition for d5dccdf4

Receipt candidate `d5dccdf4a862627564faa056a42c146067267899` (PR #723 comment 7491073538, present only in an owner archive) stays **excluded from the current release scope**.

This is a release-scope disposition only. It is not a claim that the candidate is rejected, implemented or resolved; it remains a separate open candidate. The residual it addresses (same-SHA concurrent creation reported as `pushed`; LD4's exit-0 rule) stays disclosed (plan G13, the limitations above).

The decision is not to be reopened unless a binding release requirement or a demonstrated security defect establishes its necessity. The brief found no binding requirement.

## Open after these decisions

- O2: (a) owner merge GO; (b) installed Windows VS Code and Dev Container acceptance on the final candidate; (c) the gate the records call "#705 credential separation", which the owner directive now names as the OD-A credential.
- Neither the PR nor any issue is closed or merged by this record.
