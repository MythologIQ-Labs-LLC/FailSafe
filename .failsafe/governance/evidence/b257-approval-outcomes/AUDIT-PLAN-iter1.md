# AUDIT REPORT: approvals-b257, plan iteration 1

**Tribunal Date**: 2026-12-23T01:46Z (UTC)
**Target**: `.failsafe/governance/plans/plan-approvals-b257.md`
**Target sha256**: `19566eaf0c7f4a22aa1079beab608a850f3ec87a695e88cafd426ac6c28a659b`
**Baseline**: main@fad6546e (same tree as 1aa2466f)
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent that wrote none of the plan; no person reviewed this audit
**Human oversight**: none in this audit. The owner has not read it. Merge and release stay with the owner's rules.

## VERDICT: VETO

## Summary

The faults are real, and the core (claim by id, ledger row as the point of no return, one read of the intent history) holds under attack. Two binding findings stop the plan. LD4 gives the transparency entry of a decision the same `id` as the entry of its request, and the Console audit stream drops the second entry with a known id, so the decision or the request disappears from the stream. LD8(a) tells the owner that the Console refuses a decision after the deadline; it does not. Both fixes are small.

## Checks run (own copy at 1aa2466f, prototype and drafts applied, compiled clean)

- Reproductions on today's code and on the prototype: same results as the author's logs. Case 3 failed in a bare output folder for a missing script and matched once the folder was complete.
- 16 new tests against today's compiled code: 16 fail. Against the prototype: all pass (163 passing in the changed areas).
- Neighbour suites on the prototype: 193 passing, 2 failing (L3ApprovalPanel.authentication). The same 2 fail on today's code: the vscode stub has no showErrorMessage.
- Four mutants of the service (no open check in the prune, no settle on expiry, no settled filter on reload, no release): each is caught by a new test.
- jsdom run of the real TransparencyRenderer fed by the real EventSubscriptionManager, live and from history (F1).
- decide-l3 route run with a dialog that outlasts the deadline (F2).
- Ledger write that throws after the row; save that never settles; ledger that never settles; reload after a failed save; evidence attached mid-decision.
- eslint on the changed sources: no output. Plan lints: no findings (iteration status rc 0).
- Limits: processL3Decision 29 lines, subscribeToQorLogicEvents 43 (41 today, see N7), L3ApprovalService.ts 309 (311 today), IntentService.ts 517 (518 today). No nested ternaries.

## Findings: binding

**F1 (high, blocks). The decision vanishes from the Console audit stream.**
`subscribeToQorLogicEvents` logs and broadcasts `governance.l3Queued` with `id` = request id. LD4 makes `governance.l3Decided` carry the same `id`. `eventKey` in `ui/modules/transparency-records.js` returns the id alone, and `TransparencyRenderer.onEvent` drops an entry whose key it already holds. Run result for one queued and rejected request:
- today: live 2 rows, history 2 rows
- prototype: live 1 row (only l3Queued; the REJECTED row is gone), history 1 row (only l3Decided; the request row is gone)
The JSONL log still holds both. This is a regression that the plan introduces, on the surface that shows decisions, and no planned test sees it.
Smallest fix: key on type and id in `eventKey` (use `payload.type`, which is the same live and from history), and add that file to Phase 2. Tried in the copy: both rows show in both modes, 37 transparency tests pass. Add a renderer test: queued then decided for one request leaves two rows, live and from history.

**F2 (medium, blocks; text only). LD8(a) misstates the late-approval gap to the owner.**
The plan says of an approval after the deadline: "the Console refuses it, the VS Code panel does not". The decide-l3 route reads the queue once, before the dialog, and the prune runs at most every 5 s. With a dialog that outlasted the deadline the route answered 200 and wrote L3_APPROVED about 335 ms late (same today). The owner would decide on a wrong fact.
Smallest fix: say that both accept a late decision when no prune ran after the deadline; the Console refuses only when its read before the dialog, or another read while it is open, expired the request.

## Findings: non-binding

- **N1 (medium).** LD5 is titled "The Console agrees", but the audit stream still classes REJECTED and EXPIRED as `pass` (`recordLevel`), so the Issues filter hides them; `verdictLevel` in `governance.js` is similar. Fix `recordLevel` with F1, or list it as a leftover.
- **N2 (medium).** LD3 says the event is sent exactly once. If the queue save never settles, no event and no checkpoint follow, and the trust update, which ran before the save until now, is lost too. Send the event before waiting for the save and trust writes, or narrow the claim and the limitation.
- **N3 (low).** UNKNOWN is "never an approval" in LD4, yet the Overview shows it green and the pass rate counts it. No current sender reaches it. Add UNKNOWN to both, or say so.
- **N4 (low).** The Console test pins "2 of 4 passed" with ESCALATE as one of the passes, which the plan itself lists as wrong. Leave ESCALATE out of that test. Until that leftover is fixed, a rejected request reads as 1 of 2 passed.
- **N5 (low).** A ledger call that throws after its row is stored still allows a second, opposite row (run). LedgerManager does nothing after the commit that can throw today, so this is remote; add it to the limitations.
- **N6 (low).** 404 for "already being decided" reads as absent; 409 would be true. The plan states the 404.
- **N7 (low).** subscribeToQorLogicEvents goes from 41 to 43 lines, over the 40 limit it already broke. Move the l3Decided handler out.
- **N8 (low).** After Phase 3 no production code calls `verifyChainIntegrity`. Edge and review writes still check first and append later under a separate lock; the plan does not claim otherwise, but should say it.

## Answers to the attack questions

- No recorded decision, two, or the wrong one: closed inside one extension host for overlapping decisions, reload, expiry during a decision, and a failed ledger, trust or queue write. Open and disclosed: a second extension host, and a reload after a failed save (run: both rows). Open and not disclosed: N5.
- Claim never released: every settled ledger promise releases or settles it. `appendEntry` is synchronous under its promise, so it cannot hang; if it did, the request would neither expire nor be decidable until a reload.
- New checkpoint types: the store takes any text, the hash chain verifies across old and new rows, older versions read them, the release database check counts only snapshot.created, and `contracts/checkpoint.json` has no producer. No break found.
- Old rows: left as they are, disclosed, and their payload holds the real decision.
- Intent history: all three double reads are closed; no other reader checks one read and returns another.

## Owner decisions the plan takes by itself (name them in LD8 or ask)

1. A decision in progress beats a deadline that passes meanwhile.
2. The first of two opposite clicks stands, also when the later one is a rejection.
3. A failed trust or queue save after a recorded decision goes to the log only; the operator is told of success, and the trust change is not retried.
4. The pass rate changes meaning: an operator's rejection and an unattended expiry now lower it.

## Conditions for the implementation (after a PASS)

- F1 and F2 fixed in the plan and audited again.
- Ledger entries, gates and BACKLOG numbers at integration.
- Phase 3 as its own commit; full suite green on the pull request.

## Not run

Full test suite; an installed VSIX; a real VS Code Memento; the real SQLite ledger (native module not built here, read only); a second window; Windows. Slack and Teams mapping read only.

## Disposition

Return to the author: amend the plan for F1 and F2, then a new audit iteration. Nothing was changed in the lane worktree or the author's folder, and nothing was pushed or posted.
