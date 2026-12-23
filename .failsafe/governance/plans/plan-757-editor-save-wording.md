# Plan: FailSafe's texts say what it really does with an editor save (#505, PR #757 and its correction)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 4
**Risk Grade**: L2
**Baseline**: `main@63bbd5cf` for PR #757; `527fb159` (PR #759 and the MCP schema fix on `main@a5cbf1a9`) for the correction
**Candidate**: PR #757, `82e25416`, merged as `ad117c35` on 2026-12-22; the correction, `6615d23e` (with `c9d07a2f` and `667dcee7`), not pushed

**RETROSPECTIVE, AFTER A MERGE**: PR #757 was written and merged with no plan and no `/qor-audit`. That breaks the AGENTS.md rule "Never implement without a PASS verdict from /qor-audit", which has no exception for text. The correction was written before this iteration was audited too, but it is not pushed and must not merge before a PASS. The nearest earlier entry is #587: an independent audit of PR #387 that was recorded 18 minutes after its merge. #597 and #927 are audits after the code of pull requests that were still open, #590 records seven merges and says it is no audit, and #601 is a seal after the merge and the release. The owner accepted an independent AI audit for #757 on 2026-12-22: `.failsafe/governance/evidence/issue-759/OWNER-AUTHORIZATION-AI-AUDITS.md`. That answer names four changes and not this correction, so the correction must not be pushed or merged before the owner has said yes to it.

**boundaries**:
- limitations: the texts were found by search and by the reading of three audits, so one phrased in a way nobody looked for can remain; no test covers the README, the wiki, the process guide, the settings descriptions, the menu, the mode picker or the VETO dialog; agent files that an earlier release wrote, `codex.md` and `.github/copilot-instructions.md` here among them, keep the old sentence until the agent is governed again; `AGENTS.md` and `CLAUDE.md` in this repository hold it too, are not written by the injector, and are left because they are the owner's instructions to agents; the block says that FailSafe audits changes to the file types it watches, which holds while Sentinel runs; one archived template (`docs/archive/qorelogic-zo/templates/ZO.md.tpl`) keeps the old sentence; changelog lines of published versions are left; "L3 approvals on supported paths" still names no path; no installed VS Code was used
- non_goals: changing what FailSafe enforces; making editor saves block (the owner ruled that they are observed only, #505); making quarantine or strict mode do anything
- exclusions: any new dependency; any change under `.github/`; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 The fault.** The status bar, menu, chat commands, mode picker, mode card, VETO dialog, lessons, README and wiki said that Enforce mode blocks file writes or saves. FailSafe sees an editor save after VS Code has decided on it and reports a denial. A user could rely on protection that is not there. The settings description and the README's mode table were already right.
- **LD2 What #757 did.** It corrected those texts, and in two wiki pages also the default mode (Enforce, not Observe) and the line on the commit hook. It left some texts wrong and wrote one new false one: that function and file size limits are evaluated when a file is saved.
- **LD3 What the correction does.** It corrects every text the two audits listed as wrong, misleading, unqualified or stale, except the kinds named under limitations. Where a text says that something blocks, it now says where, or that it does not.
- **LD4 Facts the texts rest on.** The save listener always lets the save through (`bootstrapGovernance.ts`). Assist mode returns ALLOW in every branch (`AssistModeEvaluator.ts`). Quarantine sets a flag and the influence weight 0.1 (`TrustCalculator.ts`), and no code refuses an action because of it. `qorelogic.strictMode` is read into the configuration and no check reads it. Nothing in the save path measures a function or a file. In Enforce mode a save is denied without an active intent, with one that is not approved, and for a file out of its scope; in Observe and Assist mode for a medium-risk or high-risk file without an active intent (the second audit's table), and in every mode when the evaluation itself fails. The dialog for a denied save offers Create Intent, View Active Intent and Show Logs (`GovernanceRouter.ts`); `Set Governance Mode` is on the FailSafe menu (`commands.ts`). Approvals are queued for findings that Sentinel escalates (`VerdictRouter.ts`), for saves of some high-risk paths (`L3ApprovalService.processEvaluationDecision`) and for some proposals, such as an architecture index entry; queueing does not hold the file back; the Enforcement Engine and the commit check have no approval step for high-risk files.
- **LD5 No behaviour change.** Strings, one paragraph in the mode card, documents and tests only. The block written into agent files is such a string: it is an instruction agents read, and it now promises less.
- **LD6 What iteration 4 changes, and the code for each.**
  - Interceptor term, intermediate and advanced: the claim that every other write is found is gone. "An action that goes around FailSafe is not checked here": the interceptor's callers are the MCP and ACP adapters.
  - Agent block: "changes to the file types it watches": `SentinelWatchPolicy.shouldWatch`.
  - Security model page, secrets: the same, and `.env` is not in its list.
  - Troubleshooting step 2: "still show this message" in place of "only": the second audit's table and the catch blocks in `GovernanceRouter.ts`.
  - Four high-risk lines (README, governance layer, risk grading and lifecycle pages): "queued for a human; a saved file is not held back": `L3ApprovalService.queueL3Approval` and the save listener.

## Phase 1: PR #757, merged

### Affected Files

- `FailSafe/extension/src/education/glossary-content-2.ts`, `FailSafe/extension/src/education/lessons.ts` - lessons and glossary
- `FailSafe/extension/src/extension/commands.ts`, `FailSafe/extension/src/extension/operatorConfirmation.ts` - menu and VETO dialog
- `FailSafe/extension/src/genesis/chat/FailSafeChatParticipant.ts` - `/intent` and `/status`
- `FailSafe/extension/src/governance/FirstRunModePicker.ts`, `FailSafe/extension/src/governance/GovernanceStatusBar.ts` - picker and status bar
- `FailSafe/extension/src/roadmap/ui/modules/governance-mode-card.js`, `FailSafe/extension/package.json` - settings card and setting description
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md`, `FailSafe/extension/README.md` and six pages under `docs/wiki/`

### Changes

LD2.

### Unit Tests

- `FailSafe/extension/src/test/education/lessons.test.ts` - every level of the governance-mode lesson says that editor saves are observed
- `FailSafe/extension/src/test/education/governance-mode-card.test.ts` - the card shows the sentence
- `FailSafe/extension/src/test/genesis/FailSafeChatParticipant.test.ts` - `/status` and `/intent` say it and no longer say that writes are blocked
- `FailSafe/extension/src/test/governance/GovernanceStatusBar.test.ts` - the tooltip says it and no longer says BLOCKED

## Phase 2: the correction

### Affected Files

- `FailSafe/extension/src/qorelogic/AgentConfigInjector.ts` - the block written into agent files (B256)
- `FailSafe/extension/src/education/glossary-content.ts`, `FailSafe/extension/src/education/glossary-content-2.ts` - governance interceptor, risk tiers, Enforcement Engine
- `FailSafe/extension/src/shared/components/InfoHint.ts` - what quarantine means
- `FailSafe/extension/package.json` - the description of `qorelogic.strictMode`
- `FailSafe/extension/README.md`, `FailSafe/extension/docs/PROCESS_GUIDE.md`, `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md`
- `docs/wiki/Configuration-Reference.md`, `docs/wiki/Governance-Modes.md`, `docs/wiki/Home.md`, `docs/wiki/QoreLogic-Governance-Layer.md`, `docs/wiki/Risk-Grading-and-Policies.md`, `docs/wiki/SHIELD-Lifecycle-Workflow.md`, `docs/wiki/Security-Model.md`, `docs/wiki/Sentinel-Enforcement-Engine.md`, `docs/wiki/Troubleshooting-and-FAQ.md`, `docs/wiki/Trust-Engine-and-Agents.md`
- `docs/governance-mode-transitions.md`, `docs/VS_CODE_AGENTS_WINDOW.md`, `docs/FEATURE_INDEX.md` (FX043, FX299), `docs/BACKLOG.md` (B256), `docs/architecture/INTEGRATION_PORTFOLIO.md`, `docs/architecture/integrations/agent-config-injection.md`

### Changes

LD3.

### Unit Tests

- `FailSafe/extension/src/test/education/lessons.test.ts` - every level of the Enforcement Engine, risk tiers and governance interceptor terms says that editor saves are observed; fails on the text before
- `FailSafe/extension/src/test/qorelogic/AgentConfigInjector.test.ts` - the block says that writes by editors, agents and other tools are observed, and no longer that all writes are subject to the engine; fails on the text before
- `FailSafe/extension/src/test/docs/doc-command-titles.test.cjs`, `FailSafe/extension/src/test/docs/integration-contracts.test.cjs` - existing suites; every command a page names exists, and the contract's quotes match the source

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX058 | MODIFIED | `FailSafe/extension/src/test/genesis/FailSafeChatParticipant.test.ts` | with no active intent, /status says that editor saves are observed and does not say that writes are blocked |
| FX299 | MODIFIED | `FailSafe/extension/src/test/governance/GovernanceStatusBar.test.ts` | with no active intent, the tooltip says that editor saves are observed and does not say BLOCKED |
| FX591 | MODIFIED | `FailSafe/extension/src/test/education/lessons.test.ts` | the governance-mode lesson and the three terms about blocking and approval say at every level that editor saves are observed |
| FX594 | MODIFIED | `FailSafe/extension/src/test/education/governance-mode-card.test.ts` | the mode card shows that editor saves are observed |

## Definition of Done

### Deliverable: the texts

- **D1**: no text found by the audits still says that FailSafe blocks or measures an editor save or an agent's own write, that a high-risk file is held back for approval, that quarantine blocks actions, or that strict mode blocks on warnings, except the kinds named under limitations.
- **D2**: strings only; no interface changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries in the ledger. The session seal is a separate step and must exist before any release.
- **D4**: the suites above pass, and the hosted Full Test Suite is green on the final head before the merge.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - ESLint
- `cd FailSafe/extension && npm test` - the VS Code host suites
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites

## Iteration history

- **1** (sha256 75b99aca, `PLAN-iter1.md`): VETO. #757 wrote a new false claim about size limits and left others; the plan was wrong about the settings text, the texts it had reached and its precedents. This iteration adds Phase 2 and corrects the plan.
- **2** (sha256 57032b50, `PLAN-iter2.md`): VETO. Three of the new sentences were not exact, the README still promised something of strict mode, and the plan was wrong about the files left and the precedents. This iteration checks each replaced sentence against the code named in LD4 and also corrects the texts the audit marked as optional.
- **3** (sha256 cbaa290f, `PLAN-iter3.md`): VETO. One new sentence said that every other write is found afterwards, which holds only for the file types Sentinel watches and while it runs; the statement above that each replaced sentence was checked against LD4 was therefore not true. After `/qor-remediate` (`REMEDIATE-505.md`) this iteration removes the sentence and changes only the lines LD6 names.
