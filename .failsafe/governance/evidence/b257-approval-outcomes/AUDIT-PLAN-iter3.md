# AUDIT REPORT: approvals-b257, plan iteration 3

**Tribunal Date**: 2026-12-23T02:50Z (UTC)
**Target**: `.failsafe/governance/plans/plan-approvals-b257.md` (sha256 `4b3ddc2f30b3c3667058def303812bf5e3782025ad9ab83ed05bffc0d67ea104`)
**Patch**: `/tmp/lanes/approvals-b257/iter3/full.patch` (sha256 `8b3c678c0db6bd076a6a3c46bd47fe3efc5ae42aa4e9181c91fe762aa0b38ba5`)
**Baseline**: main@fad6546e
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent that wrote none of the plan or the patch; no person reviewed this audit
**Human oversight**: none in this audit. Merge and release stay with the owner's rules.
**Scope**: the difference from iter2/full.patch, the two binding findings of iteration 2, and the texts. What did not change since iteration 2 was not audited again.

## VERDICT: PASS

## Summary

Both binding findings of iteration 2 are closed at their cause. A decision on a request of FailSafe's own actors now succeeds, writes one row, sends one event, leaves the queue and changes no trust score; a persona's trust change and the report of a real save failure stay. The texts now describe the product as it runs with the real trust engine. The claim about outside services holds: a decision now posts to Slack or Teams, only with the switch on and a webhook in Secure Storage; nothing goes to Open Design or Bicameral. Four small findings, none blocks.

## The question about outside services

Listeners of `qorelogic.l3Decided` were enumerated in the product code: Console (`EventSubscriptionManager`), `SlackNotifier`, `TeamsNotifier`, `OpenDesignL3Executor`, `DriftToL3Mediator`. The two catch-all listeners (`AgentTimelineService`, `AgentRunRecorder`) ignore this event and are local.

- **Slack, Teams: yes, new posts, behind both conditions.** The only construction is `main.ts`, with `notifierConfig`. Run with the product's own `IntegrationCredentials`, `notifierConfig` and `SlackNotifier` (only the secret store, settings and network post were stand-ins), all eight combinations of switch, stored webhook and a plain-text webhook in workspace settings:
  - switch off: no post, whatever is stored
  - switch on, nothing stored: no post, also when the workspace settings hold a plain-text webhook
  - switch on, webhook stored: one post, to the stored address
  - switch on, webhook stored and a workspace plain-text webhook: no post (refused)
  The post held the decision, the path label, the time and the local Console link; not the summary, the flags, the decider or an outside folder name. Teams uses the same gate and the same path label (read; its delivery was run through the author's rig). Both switches default to false in `package.json`. A workspace settings file can turn the switch on but cannot supply an address, as the plan says.
- **Open Design: nothing sent.** `executeApprovedCreateArtifact` throws before any connection. Run: no call, no program start; one local `failed` row after an approval, one `declined` row after a rejection.
- **Bicameral: nothing sent by a decision.** `wireMediators` runs once, before the asynchronous client wiring, finds no client and returns. Run through the product's `wireBicameralIntegration` with auto-connect on: client built, mediator not built, no listener. This is B259. Iteration 2 said that Bicameral is reached; that came from a mediator built by hand and does not hold for the product.

## Checks run (own copies under /tmp/judge/approvals-b257/i3)

- Patch applies cleanly to fad6546e, 21 files, all named in the plan. `git diff --check` clean. tsc clean on both builds. eslint on the changed TypeScript files: 0 errors, 1 warning that main has too.
- The 24 new tests: all fail on today's product code, all pass with the patch.
- Neighbour suites: 501 pass, 0 fail (with the two missing message functions added to the vscode stub). Document contract tests: 123 pass.
- LD1 cases 1a, 1b and the retry with the real ledger and trust engine, for the watcher and a persona, on both builds (ld1.cjs): as LD1 states them.
- Ten kinds of actor id (attack.cjs): `system`, watcher, a UUID, `vscode-user`, an empty id, a persona id in capitals, scrivener and judge personas: decided without an error. An overseer DID is still refused and reported; the code comment says so and nothing queues one.
- Author's outside.cjs run on my builds: output identical to the author's on both.
- Two own mutants of the new step (skip by the prefix `did:myth:`; skip when no score exists yet): 3 and 2 tests fail. The author's four mutants cover the other wrong skips.
- Plan lints: all exit 0.
- Every changed sentence in the changelogs (both identical), backlog, feature index, architecture index and integration documents read against the code.

## Earlier findings

- **F1 (every ordinary decision on FailSafe's own items fails)**: closed. Same attack: today two errors, two opposite rows, no event, item stays; with the patch 200, one row, one event, item gone, the opposite decision "not found", batch `ok:true` for each. Tests use the real LedgerManager and TrustEngine through the real routes.
- **F2 (texts from a stub; new effect not stated)**: closed. LD1 starts with the commonest fault and says which runs used a stub. The fault and the notices are in "What a user notices", both changelogs and the backlog. Owner choice 3 is limited to real save failures, and choice 5 puts the new notices to the owner with an alternative.
- N1 to N4: as the plan says.

## Findings: binding

None.

## Findings: non-binding

- N1 (low, text). LD9 says TrustEngine "has refused every such id since it was written". Not quite: commit 836d6e65 (2026-01-22, midday) stored any id; the refusal came the same night in aac519bb. Every release tag from v1.0.7 on has it. If a database still holds such a row, today a decision moves its score and with the patch it does not (run: 0.40 to 0.35 today, unchanged with the patch). No harm: such ids are not meant to hold trust. Smallest fix: say "since 2026-01-22 (aac519bb)" in the implementation record.
- N2 (low, text). "Bicameral: nothing is sent" is true of decisions. Queueing a tier 3 request already asks a connected Bicameral for a preflight on the file (`PreflightToL3Mediator`), unchanged by this patch. Half a sentence would avoid a wrong reading.
- N3 (low, existing). `docs/wiki/Trust-Engine-and-Agents.md` and `QoreLogic-Governance-Layer.md` say that an approved L3 action raises trust by 5%. That is true only for a persona actor, and no product code was found that queues a request with one. Wrong before this patch too; worth a backlog line.
- N4 (low). An Open Design approval writes a `failed` row only while its client is registered in this window; after it was removed or switched off, no row is written. The changelog's "the local ledger records that it failed" holds for the normal case.

## Conditions for the implementation

- Apply exactly this patch, apart from `B-NEW` numbers and merging changelog, index and backlog lines with other lanes.
- The owner reads "For the owner to confirm", choice 5 above all, before the merge. If the owner takes an alternative, that is a new change and needs its own audit.
- Ledger entries, gates and backlog numbers at integration. Phase 3 as its own commit. Full suite green on the pull request.
- Name this lane as the fix in `ledger-473` (N4 of iteration 2).

## Not run

Full test suite; an installed VSIX; a real VS Code window, Secret Storage, Memento or panel; a real Slack, Teams, Bicameral or Open Design service; Playwright; Windows; two extension hosts. "No producer uses a persona DID" and the list of listeners come from reading and searching the product code.

## Disposition

PASS of iteration 3 for exactly the plan and patch with the sha256 values above. Nothing was changed in the lane worktree or the author's folder, and nothing was pushed or posted.
