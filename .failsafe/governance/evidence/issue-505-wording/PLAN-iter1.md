# Plan: FailSafe's texts no longer say that Enforce mode blocks editor saves (PR #757, #505)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `main@63bbd5cf` (#756)
**Candidate**: `82e25416`, merged to main as `ad117c35` on 2026-12-22

**RETROSPECTIVE, AFTER THE MERGE**: PR #757 was written and merged with no plan and no `/qor-audit`. That breaks the AGENTS.md rule "Never implement without a PASS verdict from /qor-audit", which has no exception for text. This plan records what was done so that it can be audited before the next release. The owner was asked on 2026-12-22 and accepted an independent AI audit for it. Earlier late records: Entries #597 and #927, and the entry before #591 that covers six pull requests merged without their own seal. If this audit ends in a VETO, main needs a corrective change before 6.1.0; nothing here can undo the merge.

**boundaries**:
- limitations: the texts were found by search, so one phrased in a way nobody searched for can remain; two wiki lines were in fact missed and are corrected in PR #759; tests check wording in the lessons, the mode card, the status bar and the chat participant, and not in the README, the wiki, the menu, the mode picker or the VETO dialog
- non_goals: changing what FailSafe enforces; making editor saves block (the owner ruled that they are observed only, #505)
- exclusions: any new dependency; any change under `.github/`; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 The fault.** The status bar, menu, chat commands, mode picker, settings text, VETO dialog, lessons, README and wiki said that Enforce mode blocks file writes or saves. FailSafe sees an editor save after it has happened and reports it. A user could rely on protection that is not there.
- **LD2 The wording.** Every such text now carries the sentence "Editor saves are observed, not prevented by FailSafe." or says the same, and speaks of policy gates "on supported paths".
- **LD3 No behaviour change.** Only strings, one paragraph in the mode card, documents and tests changed.

## Phase 1: texts and tests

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

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX058 | MODIFIED | `FailSafe/extension/src/test/genesis/FailSafeChatParticipant.test.ts` | with no active intent, /status says that editor saves are observed and does not say that writes are blocked |

## Definition of Done

### Deliverable: the texts

- **D1**: no text that ships with FailSafe says that Enforce mode blocks an editor save.
- **D2**: strings only; no interface changes.
- **D3**: this plan, a GATE TRIBUNAL and an IMPLEMENT entry in the ledger before any release. The session seal is a separate step.
- **D4**: the four suites above pass; the hosted Full Test Suite was green on `82e25416` before the merge.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - ESLint
- `cd FailSafe/extension && npm test` - the VS Code host suites, which hold the four tests above
