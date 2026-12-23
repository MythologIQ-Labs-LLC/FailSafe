# AUDIT REPORT: approvals-b257, plan iteration 2

**Tribunal Date**: 2026-12-23T02:35Z (UTC)
**Target**: `.failsafe/governance/plans/plan-approvals-b257.md` (sha256 `1fe6e6cfda2176c576815d2357bcabdf5bb468e45a735fc247030a77211b4570`)
**Patch**: `/tmp/lanes/approvals-b257/iter2/full.patch` (sha256 `2b19cd890bfcecfb8de0f71ec148d6dedbe5c8107831e2aa8fb4f740198ac188`)
**Baseline**: main@fad6546e
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent that wrote none of the plan or the patch; no person reviewed this audit
**Human oversight**: none in this audit. Merge and release stay with the owner's rules.

## VERDICT: VETO

## Summary

Both binding findings of iteration 1 are closed at their cause, and the claim, the ledger row as point of no return, the checkpoints and the one-read history hold. One new fact stops the plan. All reproductions and all service tests use a stub trust engine. With the real one, a decision on a request from any of FailSafe's own actors (file watcher, `system`, Open Design, Bicameral, architecture index) always fails the trust step. The patch ends the worst of that (item stuck, second row), but it does not know it: every ordinary decision on those items now answers "recorded and stands, but this was not saved" with 500, a sentence of LD1 is untrue for the real product, the owner is asked choice 3 as if it were a rare fault, and decisions start to reach Bicameral for the first time without a word about it. The fix is small.

## The extra question: actors without a persona DID

Does the patch end "row written, then updateTrust throws, item stays queued, retry writes a second row"? **Yes for the item and the row; no for the failure. Not tested with the real trust engine.**
Run with real SQLite ledger, real TrustEngine, real EventBus, real decide-l3 and batch routes, real DriftToL3Mediator and OpenDesignL3Executor (their clients stubbed):

| | today | patch |
|---|---|---|
| approve one item (watcher, `did:failsafe:agent:mcp`, `bicameral-mcp`) | 404 "Persona assignment rejected: Invalid DID format" | 500 "the decision APPROVED is recorded and stands, but this was not saved: trust score: Error: Persona assignment rejected: Invalid DID format" |
| item | stays queued, shown as APPROVED | leaves the queue, also after a reload |
| opposite decision afterwards | second row, L3_REJECTED | "not found", one row |
| `qorelogic.l3Decided` | never sent | sent once |
| Bicameral `ratify` call; Open Design executor | never reached | reached |
| `l3.decided` broadcast | no | no |
| batch approve | `ok:false` for each item | `ok:false` for each item, although each is decided |

Same for `system`, `vscode-user` and `did:failsafe:agent:architecture-index` (watcher.cjs on both builds). Only `did:myth:(scrivener|sentinel|judge|overseer):<hex>` actors decide without an error, and I found no producer in the product code that queues an L3 request with one (VerdictEngine falls back to `did:myth:system:watcher`; no code outside its own claim path supplies an agentDid; the other queue callers use the fixed ids above or an intent id).

## Checks run (own copies under /tmp/judge/approvals-b257/i2)

- Patch applies cleanly to fad6546e and touches only files the plan names. tsc clean on both builds. eslint: 0 errors, 1 warning that main has too. `git diff --check` clean. File sizes as the plan states.
- 21 new tests: all fail on today's product code, all pass with the patch. Neighbour suites: 506 pass, 2 fail (L3ApprovalPanel.authentication; the same 2 fail on today's code because the vscode stub has no showErrorMessage). Document contract tests: 123 pass.
- Five own mutants (no claim, prune ignores claims, unknown outcome as approved, second history read, trust error swallowed): each caught.
- LD1 cases 1a and 1b with the real ledger and trust engine, per actor (real1.cjs); end to end (e2e.cjs); late approval (late.cjs); event keys (sent.cjs).
- Plan lints: all exit 0.
- The changed documents read sentence by sentence against the code.

## Earlier findings

- F1 (decision vanishes from the audit stream): closed. Request and decision show as two rows, live, from history, and with both; without the new key three tests fail. Sentinel raw and enriched entries still share one key, as LD5 says.
- F2 (late approval misstated): closed. Run again: 200 and L3_APPROVED about 0.33 s after the deadline on both builds; the new LD8(a) says so.
- N1 to N8: done or stated, as the plan says.

## Findings: binding

**F1 (high, blocks). An ordinary decision on FailSafe's own L3 items is reported as a failure, and neither the plan nor a test knows it.**
Evidence: the table above. `updateTrustForDecision` calls `updateTrust` for every actor; `registerOrGetAgent` refuses every id that is not a persona DID. No outage is needed. For the default source of L3 items the operator gets an error on every correct decision, the VS Code panel keeps the decided item on screen, the Console shows an error banner, and "approve all" returns `ok:false` for all. An error that always appears also hides the real save failures that LD3 wants to report. The iteration's own rig (`trustEngine` stub, actor `did:t:a`, itself not a valid persona DID) cannot see it.
Smallest fix: in `updateTrustForDecision`, make no trust change for an actor that cannot hold a trust record (`extractPersonaFromDID(agentDid)` is null). VerdictEngine already skips `:system:` actors in the same way. Nothing is lost: no trust was ever stored for them. Real trust failures for persona actors stay reported. Tried in the copy: 200, item gone, one row, one event, batch `ok:true`. Four of the new tests then need a persona DID in their rig instead of `did:t:a`. Add one test with the real LedgerManager and TrustEngine (`ledgerTestKit` exists): decide a watcher item, APPROVED and REJECTED; one row, one event, queue empty, a second decision "not found", no error, `getTrustScore` still undefined.
If the author keeps the error instead, the plan, both changelogs and owner choice 3 must say that it appears on every decision for these actors, the test is still needed, and the owner must be asked with that fact.

**F2 (medium, blocks; text). The plan describes today's product from a stub, and leaves out a new effect.**
- LD1 says the faults were "all run on today's compiled code" and "The APPROVED event starts the Open Design call although D was also rejected." Open Design requests always carry `did:failsafe:agent:mcp`. Run with the real trust engine: two rows, no event at all, both calls fail, D and E stay queued. So that call never starts today. For the same actors, 1a does not drop C: A and B stay queued as APPROVED. The dropped third request needs persona actors.
- The commonest real fault is missing from LD1, "What a user notices", both changelogs and the backlog: every decision on these actors' items failed after its row was written, the item stayed, and each retry wrote another row.
- New effect, stated nowhere: for these items the decision event is now sent, so an approved or rejected Bicameral drift item sends `ratify` or `reject` to Bicameral, the Open Design executor runs (it records `create_artifact.failed` or `.declined`; its client always refuses the write), and Slack or Teams get the decision notice. This is the designed behaviour, but it is off-machine or in another tool and did not happen before. The owner should read it before the merge.
Smallest fix: correct these LD1 sentences and say that the first runs used a stub trust engine; add the fault and the new effect to LD1, "What a user notices" and both changelogs (one sentence each), and a done row to the backlog; reword owner choice 3 to real save failures.

## Findings: non-binding

- N1 (low). The VS Code panel: after a failed save it does not redraw (plan says so). With F1 fixed this becomes rare; without it, it is every decision.
- N2 (low). A persona DID of kind `overseer` passes `extractPersonaFromDID` and is still refused at registration; no producer uses one. A comment is enough.
- N3 (low). For a decision whose trust save fails, the route sends no `l3.decided` broadcast; the hub refresh from the event covers it.
- N4 (low). The `ledger-473` lane reports the same fault as "existing, outside this lane"; name this lane as its fix at integration so that no second item is filed.

## Conditions for the implementation (after a PASS)

- F1 and F2 fixed in the plan and the patch, then audited again. That audit can be limited to the difference: the trust step, the tests and the texts.
- Ledger entries, gates and backlog numbers at integration (stated condition, not a finding).
- Phase 3 as its own commit; full suite green on the pull request.

## Not run

Full test suite; an installed VSIX; a real VS Code window, Memento or panel; a real Bicameral or Open Design server; Playwright; Windows; two extension hosts. "No producer uses a persona DID" is from reading and searching the product code, not from field data.

## Disposition

VETO of iteration 2. Return to the author. Nothing was changed in the lane worktree or the author's folder, and nothing was pushed or posted.
