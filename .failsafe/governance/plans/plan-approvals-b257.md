# Plan: one recorded outcome, the true one, for every L3 request

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L3
**Baseline**: `main@fad6546e`
**Branch**: `fix/approvals-b257`

This plan is written before the change. No product code or test is changed until it has a PASS.
Reproduction: `/tmp/lanes/approvals-b257/`; the complete change with tests and documents: `iter3/full.patch` there (not in the repository).

**boundaries**:
- limitations: the guard lives in one extension host. If the host stops, or the saved queue cannot be written again, between the ledger row and the saved queue, the request can come back after a reload and be decided a second time. The same holds for a ledger call that throws after its row is stored; nothing in LedgerManager does that today. Expiry still writes no ledger row (the disclosed blind spot in `AuditResolutionProjector.ts`); it leaves a checkpoint only. Intent edge, review and decision writes still check the history first and append later under a separate lock. No installed VSIX and no real VS Code Memento was run; the test store copies values as the Memento does. No real Slack, Teams, Bicameral or Open Design service was contacted; the network post and the Bicameral program were stand-ins
- non_goals: changing the SLA or who may decide; a ledger event for expiry; rewriting, relabelling or repairing old rows; keying the intent history
- exclusions: any version, dependency or workflow change; `docs/META_LEDGER.md` and gates (integration step)

## Changes since iteration 2

- F1 (trust): a decision on a request of an actor that is not a persona DID makes no trust change (LD9). Three tests run on the real LedgerManager and TrustEngine; the stub rig now uses a persona DID, as does the one existing test that checks trust updates.
- F2 (texts): LD1 says which runs used a stub and which the real trust engine, and starts with the commonest fault. The new effect towards outside services was read and run (LD10) and is choice 5 for the owner. Both changelogs, the backlog and the architecture index are corrected. One audit statement did not hold in a run: Bicameral receives nothing, because its mediator is never built (B259).
- N1, N3: rare now; unchanged. N2: stated in a comment. N4: for integration, name this lane as the fix in `ledger-473`.

Iteration 2 closed the findings of iteration 1: the Audit Log key (LD5), the late approval (LD8 a), checkpoint names, levels, 409 and 500.

## Open Questions

None that block. LD8 lists what is left as it is. "For the owner to confirm" lists four behaviours that the fix had to settle and one new effect.

## Locked Decisions

- **LD1 The faults (run on today's compiled code).** (0) With the real ledger and trust engine: every decision on a request of FailSafe's own actors fails after its ledger row is written, with "Persona assignment rejected: Invalid DID format". These actors are the file watcher, `system` or an intent id (tier 3 evaluations), Open Design, the architecture index, and Bicameral if it were wired (B259); no product code was found that queues a request with a persona DID. The request stays queued and shows the decision, no event is sent, a retry writes one more row, also the opposite one, "approve all" answers `ok:false` for each, and at the deadline the decided request is announced as EXPIRED. The other cases first ran with a stub trust engine that accepts any actor. `processL3Decision` finds a queue position, waits for the ledger and the trust score, then removes whatever is at that position. (1a) Approving A and B together drops undecided C; needs a persona actor, for the others fault 0 stops the call first and A and B stay. (1b) Approving and rejecting D together writes L3_APPROVED and L3_REJECTED for every actor; with a persona actor it also sends both events and drops undecided E. A double click in the VS Code panel does the same with two approvals. (1c) A deadline that passes while an approval is written gives EXPIRED and APPROVED. (2a) After a failed ledger write the undecided request shows as APPROVED. (2b, 2c) If the trust or the queue write fails after the ledger row, the call reports a failure and the opposite decision can be recorded too. (2d) If the queue cannot be saved on expiry, every refresh announces EXPIRED again.
- **LD2 Claim by id.** A decision reserves the request's id before its first wait. A second decision is refused with `L3 request is already being decided: <id>`; the first one stands. The id is used, not the position or the object, because every Console snapshot replaces the queue with a stored copy (`refreshFromWorkspace`). The decide-l3 route answers this refusal with 409; its 404 stays for an id that is not queued and for a failed ledger write, as today.
- **LD3 The ledger row is the point of no return.** Before it, a failure releases the claim and the request stays QUEUED. After it, the request leaves the queue at once, the trust and queue saves are started together, and the event is sent once without waiting for them, so a save that fails or never ends hides neither the decision nor the other save. A failed save still fails the call, as today, but the message now says that the decision is recorded and stands, and which save failed (500 on the route, 404 today). A deadline is ignored while a claim is open. Settled ids stay out of a reloaded queue. A failed save after an expiry is logged.
- **LD4 B257.** The checkpoint follows the decision: APPROVED `override.approved` PASS; REJECTED `override.rejected` REJECTED; EXPIRED `override.expired` EXPIRED; anything else `override.undecided` UNDECIDED, never an approval (no current sender reaches it). UNDECIDED and not UNKNOWN, because the server-start checkpoint already uses UNKNOWN. The three new types join the registry, because an unregistered type is dropped without a message. The transparency entry gets the request's id and grade, which are missing today because they are read one level too high.
- **LD5 The Console views.** Audit Log: a request and its decision now carry the same id, and the renderer drops a second entry with a known id, so the key of L3 entries becomes type, decision and id. All other entries keep their key: with type and id for every entry, one Sentinel verdict sent raw and enriched shows twice (run: 1 row today, 1 here, 2 with that key). REJECTED counts as Block and EXPIRED as Warn, so Issues shows both. Overview: REJECTED red, EXPIRED and UNDECIDED amber, instead of green. The Operations pass rate is not changed (see below).
- **LD6 Existing rows are never rewritten.** Old `override.approved` PASS checkpoints for a rejection or expiry stay byte for byte: they are hash chained, and editing one would break the chain check. Their stored payload already holds the real `decision`, so a reader can tell them apart. They keep their old label in the Console until newer rows push them out. The SOA ledger was never wrong about this: a rejection is L3_REJECTED there. Where the old race wrote two decisions for one request, both rows stay, and the existing readers take the later one, as today.
- **LD7 Intent history (third fault): included, because it is small.** `IntentService` checks the chain on one read and returns a second read at three places. One new method returns the entries it checked. It is a separate commit.
- **LD8 Left as it is, for the owner.** (a) An approval after the deadline is accepted, by the Console as well as the VS Code panel, when nothing expired the request first. Expiry happens only when the queue is read, at most every 5 seconds. The Console refuses only when its own read before the dialog, or another read while the dialog is open, expired the request. Run with a dialog that outlasts the deadline: 200 and L3_APPROVED about 0.3 s late, today and with this change. (b) With the ledger in stub mode a decision takes effect with no ledger row. (c) Whether expiry should write a ledger row.
- **LD9 No trust change where there is no trust score.** `updateTrustForDecision` returns at once when the actor is not a persona DID (`canHoldTrust`, on the existing `extractPersonaFromDID`). TrustEngine has refused every such id since it was written, so no score is lost. VerdictEngine skips only ids with `:system:`; that would leave `system`, Open Design and the architecture index failing. A persona's trust change, and the report when it fails, stay.
- **LD10 What the decision event now reaches.** Its listeners are the Console (checkpoint, live rows, hub refresh), Slack, Teams, Open Design and, if it were built, Bicameral. For FailSafe's own requests a decision never got that far before. What leaves the machine, and when, is choice 5.

### For the owner to confirm

1 to 4 are no new policy: each is today's behaviour, reduced to one true recorded decision. 5 is a new effect outside FailSafe; please read it before the merge.

1. A decision that is being written wins over a deadline that passes meanwhile. Today it is recorded too, with EXPIRED beside it. Alternative: the deadline wins and the decision is refused.
2. The first of two opposite decisions stands, also when the later one is a rejection. Today both are recorded. Alternative: a later rejection overrides an approval still being written.
3. When a real save fails after the decision is recorded (the queue, or the trust score of a persona), the call fails as it does today, now saying that the decision stands; the trust change is not retried, as today. This does not concern FailSafe's own requests, which have no trust score. Alternative: report success and log the failure, or retry.
4. The Operations pass rate keeps its rule (everything but VIOLATION passes), so rejections and expiries still count as passed, as today. Alternative: stop counting them; the rate would drop.
5. **Decisions on FailSafe's own requests are now announced; before, they failed first.** (read in the code, and run on both builds: `iter3/outside.cjs`)
   - **Slack and Teams: yes, new messages.** One message per decided request, so "approve all" on ten requests sends ten. Only when `failsafe.integrations.slack.enabled` or `.teams.enabled` is on (default off) and the user has stored a webhook in Secure Storage; without either, nothing is sent. A workspace's settings file can turn the switch on, but cannot supply the webhook. Sent: "L3 decision: APPROVED" or "REJECTED", the request's path (relative; outside the workspace only the file name), the time and a link to the local Console. Not sent: the summary, the flags, the request's content, who decided. The channel already gets the queued notice with the same path today, and an EXPIRED notice at the deadline, which no longer follows a decision.
   - **Open Design: nothing is sent.** Its client refuses the write before any connection. A request exists only when the user has registered Open Design. New is one local ledger row at once: `create_artifact.failed` after an approval, `create_artifact.declined` after a rejection. Today `declined` is written at the deadline for both.
   - **Bicameral: nothing is sent**, today or with this change, also with Bicameral installed and auto-connect on: the start-up code never builds the mediator that would queue such requests and pass on the decision (B259; Bicameral work is frozen, #692). If B259 is fixed later, a decision will call `bicameral.ratify` on the user's local Bicameral program with the decision id and `ratify` or `reject`, only while it is connected.
   - Alternative: no notice for FailSafe's own requests. They are nearly all requests, so the "L3 decided" notice would then almost only ever say EXPIRED.

## Phase 1: one outcome per request

### Affected Files

- `FailSafe/extension/src/qorelogic/L3DecisionOutcome.ts` - new, 73 lines: claims by id, the error that carries 409 or 500, `canHoldTrust` (LD9), and `applyDecision` moved here
- `FailSafe/extension/src/qorelogic/L3ApprovalService.ts` - LD2, LD3 and LD9; 311 to 305 lines
- `FailSafe/extension/src/roadmap/routes/ActionsRoute.ts` - the decide-l3 catch uses that status; stays 299 lines
- `FailSafe/extension/src/test/qorelogic/L3ApprovalService.oneOutcome.test.ts` - new
- `FailSafe/extension/src/test/qorelogic/L3ApprovalService.test.ts` - the fixture's actor becomes a persona DID, because the trust test needs one; no check changes
- `docs/architecture/integrations/slack.md`, `docs/architecture/integrations/teams.md`, `docs/architecture/INTEGRATION_PORTFOLIO.md` - line citations of `L3ApprovalService.ts` only (125 to 131, 156 to 165); FX1003 fails without this

### Changes

- `processL3Decision`: find the request by id, claim it, write the ledger row (release and rethrow on failure), then mark the request, settle the id, remove it by id, start both saves, send the event, wait for the saves and report a failed one.
- `updateTrustForDecision`: return when the actor cannot hold a trust score.
- `pruneExpired`: skip claimed ids; settle expired ones. `refreshFromWorkspace`: leave settled ids out. `getQueue`: a failed save is logged, not an unhandled rejection.
- No signature, event payload or ledger payload changes. The panel and the batch route show the new messages through their existing error paths.

### Unit Tests

In `L3ApprovalService.oneOutcome.test.ts`; all fourteen fail on today's code and pass with the patch.
- A and B approved together: C alone is left. Catches removal by position.
- approve/reject, reject/approve and approve/approve for D, with a queue reload in between: one row, one event, one trust change, E left. Catches a mark kept on the object. (3 tests)
- deadline passes during the ledger write: only APPROVED; G left.
- ledger write fails: still QUEUED, no event; can be decided again, and can expire. Catches a claim that is never released.
- trust or save fails after the row: the call fails and says that the decision stands; after a reload the opposite decision finds nothing; one row, one event. (2 tests)
- a queue save that never ends: the event and the trust change still happen. Catches an event sent after the saves.
- the real route: 409 while another decision is written, 500 naming the recorded decision after a failed trust save.
- save fails on expiry, three reloads: one EXPIRED.
- real LedgerManager and TrustEngine, APPROVED and REJECTED, for each of the five fixed ids in LD1: the call succeeds; one row, one event, queue empty after a reload, the opposite decision "not found", `getTrustScore` undefined, no TRUST_UPDATE row; a persona decided next still gets its trust change. Catches a missing skip, a skip of every actor and a skip of `:system:` only. (2 tests)
- the same through the real routes: decide-l3 answers 200, "approve all" gives `ok:true` for each.

## Phase 2: true checkpoints (B257)

### Affected Files

- `FailSafe/extension/src/roadmap/services/EventSubscriptionManager.ts` - LD4; 192 to 206 lines; the l3Decided handler moves to its own method, so `subscribeToQorLogicEvents` goes from 41 to 26 lines
- `FailSafe/extension/src/roadmap/services/ConsoleServerSupport.ts` - three registry entries
- `FailSafe/extension/src/roadmap/ui/modules/transparency-records.js` - LD5: `eventKey` and `recordLevel`
- `FailSafe/extension/src/roadmap/ui/modules/overview.js` - three colours
- `FailSafe/extension/src/test/roadmap/l3OutcomeCheckpoints.test.ts` - new
- `docs/architecture/MANAGED_ARCHITECTURE_INDEX.md` - the three "Disclosed side effects" bullets on the trust update, which never worked, and the PASS checkpoint
- `docs/FEATURE_INDEX.md` - rows FX249, FX288, FX448, FX809, FX921
- `docs/BACKLOG.md` - B257 done; the failing trust step, the race and the history read filed as done; the leftovers below filed open (placeholder B-NEW, numbers at integration)
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - Unreleased, Fixed

### Unit Tests

In `l3OutcomeCheckpoints.test.ts`; all nine fail on today's code.
- each decision gives its type, verdict and `sealed`, the type is registered, and the transparency entry has the request id. (4 tests; the APPROVED one fails today only on the id)
- an old mislabelled row is unchanged after a new rejection, and the whole chain verifies.
- the real subscriptions into the real Audit Log renderer: the request and its REJECTED, EXPIRED or APPROVED decision are two rows, live and from history; reading history after the live entries adds none; Issues shows the rejection and the expiry. (3 tests; the APPROVED one fails today on the extra row). Without the new key all three fail.
- Overview: only PASS is green among PASS, REJECTED, EXPIRED and UNDECIDED.

## Phase 3: one read of the intent history

### Affected Files

- `FailSafe/extension/src/governance/IntentHistoryLog.ts` - `readChecked()`; `verifyChainIntegrity` keeps its result and shares the check; afterwards only tests call it
- `FailSafe/extension/src/governance/IntentService.ts` - `readHistory`, `findCreatedByExternalRef`, `verifiedEntries` use it; 518 to 517 lines
- `FailSafe/extension/src/test/governance/IntentService.provenance.test.ts` - one test

### Unit Tests

- a line added right after the first read is not returned by the external-reference lookup, the whole history, one intent or its edges, and the next lookup reports `invalid`. Fails today: the forged line comes back as valid.

## What a user notices

- Approving or rejecting a request that FailSafe itself raised works: no error, the request leaves the list, "approve all" succeeds, and nothing is announced as expired afterwards. Until now each such decision showed an error and the request stayed.
- With Slack or Teams notices set up, the channel gets the decision for each of these requests (choice 5).
- Undecided requests no longer vanish, and decided ones no longer linger, when two decisions overlap.
- A second click on the same request shows "Failed to process decision: Error: L3 request is already being decided", next to the message for the first.
- A real failure to save a persona's trust score or the queue after a recorded decision still shows as an error, which now says that the decision stands. The VS Code panel does not redraw after an error, as today, so the decided request stays on screen until the next update; clicking it again says "not found".
- Checkpoints, the Overview stream and the Audit Log show rejected and expired requests as such, and Issues lists them.

## Leftovers, filed and not fixed here

- Reload after a decision was recorded but the queue was not saved (see limitations); ledger rows carry no request id that would show it.
- `queueL3Approval`: if its ledger write fails, the request stays queued without an L3_QUEUED row and the caller, told of a failure, may queue it again.
- The Operations pass rate and the Overview colours still treat BLOCK, ESCALATE and other verdicts as passed.
- The Protocol Audit Log on the Governance tab (`governance.js`, `verdictLevel`) reads fields that live events do not carry, so every row there looks passed, Sentinel blocks included, and an L3 decision row does not name the decision.
- Intent edge, review and decision writes: check first, append later under a separate lock (see limitations).
- Slack and Teams notices show a green check for every L3 outcome; the text names the decision.

## Feature Inventory Touches

- FX249 (approval queue), FX448 (event subscriptions), FX288 (intent history), FX809 (decide-l3 route), FX921 (Audit Log levels): existing rows gain the new tests; status stays verified.

## Definition of Done

### Deliverable: one recorded outcome per L3 request

- **D1**: each L3 request in a running window, whoever raised it, ends with exactly one of approved, rejected or expired, and every record of it says which.
- **D2**: `L3DecisionOutcome.ts`, the changed service, checkpoint mapping, Console views and one-read history as listed; one caller changes (the decide-l3 status).
- **D3**: independent plan audit PASS, implementation and seal entries at integration; B257 closed with its evidence.
- **D4**: the 24 new tests pass and fail without the change; the suites below pass; lint is clean; the full suite is green on the pull request.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile and copy the Console modules
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/qorelogic/L3ApprovalService*.test.js out/test/roadmap/l3OutcomeCheckpoints.test.js out/test/roadmap/EventSubscriptionManager.test.js out/test/roadmap/transparency*.test.js out/test/extension/actions-route.test.js out/test/governance/IntentService*.test.js out/test/governance/IntentHistoryLog.test.js` - the changed areas
- `cd FailSafe/extension && node --test src/test/docs/integration-contracts.test.cjs src/test/docs/architecture-index.test.cjs` - the cited lines and the index
- `cd FailSafe/extension && npm run lint` - lint
