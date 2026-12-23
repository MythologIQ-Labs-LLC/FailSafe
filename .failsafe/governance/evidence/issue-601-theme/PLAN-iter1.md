# Plan: a late theme answer from the old extension host is ignored, setting names in the docs match package.json, and the start-up message promises nothing

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `main@fad6546e`
**Branch**: `fix/theme-601`

This plan is written before the change. No product, test or document file is changed until it has a PASS.

**boundaries**:
- limitations: the theme fault was reproduced by running today's page module in Node with test doubles for the document and the requests, not in an installed VS Code or a browser; a broadcast that the old host sent and the page receives after an answer from the new host is still applied, until the page reconnects and reads the theme again; the setting descriptions in `package.json` still promise an effect for the five settings of LD6, because this lane does not edit that file; the new test compares names and defaults, not descriptions
- non_goals: closing #601; making `ragEnabled` or the Genesis settings work; the stale theme key after a restart; the reduced-motion lead in the issue (#242)
- exclusions: package.json, workflows, versions, any new dependency; the host side (`ConsoleThemeAuthority.ts`, `ConsoleThemeRoute.ts`)

## Open Questions

None that blocks the change.

## Locked Decisions

- **LD1 The theme fault, reproduced.** `isCurrent` compares revisions only within one epoch (one host process) and accepts any other epoch. After a restart, a re-read or a change that the old host answered late replaces the theme the new host has broadcast: aurora goes back to crimson. The same happens when the late answer is the page's first. Two related faults: `refreshTheme` hands an outdated state to its caller, so `migrateLegacyTheme` can post an old browser theme over a choice the user has just made; and `requestTheme` reports the late theme, so the Console marks a chip that the page does not show. `/tmp/lanes/theme-601/race.mjs`: 6 of 8 cases wrong today, 0 of 8 with the change.
- **LD2 The rule.** Within one epoch the revision decides, as today. Between two epochs the order on this page decides: a request counts from when it was sent, a broadcast from when it arrived, and the later one wins. A state without an epoch or revision is accepted, as today.
- **LD3 Not the candidate in the issue.** The comment of 2026-12-04 on #601 found the fault and proposed to remember the epoch seen when a request starts. Credit for the finding, the cases and the null result go to it. Its rule refuses the new host's answer when two reads are open across the restart and the old host answers first (case 5), which is right today. LD2 has no such case.
- **LD4 Setting names.** Every `failsafe.*` setting name in both READMEs, the wiki, the bundled help, `docs/INTEGRATIONS.md` and the integration READMEs was compared with `contributes.configuration`, and every registered name with the source. Lists: `/tmp/lanes/theme-601/settings-check.out`, `settings-use.out`. Three names are read but not registered: `architecture.contributors`, `architecture.maxComplexity` and `license.key`. No document names them and they are left alone.
- **LD5 Mismatches fixed.** Names: `qorlogic.ledgerPath`, `.strictMode` and `.l3SLA` (registered and read as `qorelogic.*`; `qorlogic.pythonPath` is right). Defaults: `apiKeyEnvVar` in the wiki and the README (`QOR_API_KEY`), `autoInstallGit` in the wiki (`false`), `sentinel.localModel` in the README (`llama3.2:1b`). Missing: five settings in the page that calls itself complete, and `integrations.sarif.enabled`, whose README says that the integration has no settings while the command refuses to run without it.
- **LD6 Settings without effect.** `sentinel.ragEnabled`, `genesis.livingGraph`, `genesis.cortexOmnibar`, `genesis.theme` and `integrations.openDesign.sseEnabled` (B266) are registered, and nothing acts on them. Shown for `ragEnabled` with the compiled code: with `false` in the setting or in `sentinel.yaml` the store is still opened, because `ConfigManager.getConfig` does not carry the value (`/tmp/lanes/theme-601/dead-settings.cjs`). The documents say so, in the words already used for `strictMode`.
- **LD7 Start-up message.** "FailSafe is now protecting your workspace" becomes "FailSafe has started". It is shown at the end of `activate`, whatever the mode and also when Sentinel is off, and editor saves are observed, not prevented (#505, `plan-757-editor-save-wording.md` LD4). The new text claims only what that line of code shows.

## Phase 1: theme order (#601)

### Affected Files

- `FailSafe/extension/src/roadmap/ui/modules/theme-sync.js` - `isCurrent`, `resetThemeRevision`, `handleThemeMessage`, `refreshTheme`, `requestTheme`; about 20 lines more, 203 in all
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - four tests and one helper, 241 lines in all

### Changes

`seen` also holds `order`. `nextOrder()` counts up; `refreshTheme` and `requestTheme` take a number before the request, `handleThemeMessage` when the message arrives. `isCurrent(state, order)` refuses a lower revision of the same epoch, or a lower order of another epoch. `refreshTheme` returns null for a refused state. `requestTheme` returns `{ ok: true, theme }` with the theme the page now shows. The callers (`command-center.js`, `connection.js`, `roadmap.js`, `state.js`, `settings.js`, the SRE template) need no change.

A user notices: after a restart of the extension host an open Console, Monitor or SRE page no longer jumps back to the earlier theme. When the first read of a page is outdated, an old browser theme is moved at the next page load instead.

### Unit Tests

- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - a late answer of the old host to a re-read, after a broadcast of the new one, changes nothing and gives null, with and without an earlier broadcast of the old host. Fails today.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - a change confirmed late by the old host leaves the theme and reports the one shown. Fails today.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - of two reads around a restart the later one wins in both orders of answers. Fails today for one order, and with the candidate of LD3 for the other.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - an outdated first read sends no request that moves an old browser theme over a new choice. Fails today.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - the 13 existing tests, among them the accepted restart, pass unchanged.

## Phase 2: setting names and the start-up message

### Affected Files

- `docs/wiki/Configuration-Reference.md` - three names, two defaults, the `autoInstallGit` text, "Complete" removed from the first sentence, a pointer to the integration READMEs, five rows (`console.theme`, `education.enabled`, `education.proficiency`, `architecture.indexPath`, `tracker.emitGovernanceSidecar`), LD6 for four rows
- `FailSafe/extension/README.md` - two defaults, LD6 for four rows, the seeded model `phi3:mini` named beside the seeded mode, and the claim row on `ragEnabled` set to false
- `docs/wiki/Sentinel-Enforcement-Engine.md`, `docs/wiki/Ledger-Checkpoints-and-Integrity.md` - `ragEnabled` has no effect
- `FailSafe/extension/src/integrations/open-design/README.md` - `sseEnabled` has no effect
- `FailSafe/extension/src/integrations/sarif/README.md` - the setting it needs
- `FailSafe/extension/src/extension/main.ts` - one string; no line added
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - new, 82 lines
- `FailSafe/extension/src/test/docs/startup-message.test.cjs` - new, 32 lines
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - three lines under Unreleased, Fixed
- `docs/BACKLOG.md` - two entries, numbers given at integration: `ragEnabled: false` does not stop the store; the three Genesis settings have no effect and the package.json descriptions of all five still promise one
- `docs/FEATURE_INDEX.md` - the rows below, and the totals at the top

### Changes

The exact texts are in `/tmp/lanes/theme-601/proposed.patch`, except the changelog, backlog and index lines, which say what this plan says. They were checked against `ConfigManager.ts` (`getConfig`, `ensureConfigFiles`), `gitBootstrap.ts` and `bootstrapCore.ts` (user settings only, asks before `git init`), `tracker-sidecar-command.ts` (read once at activation), `sarif-command.ts`, `bootstrapOpenDesignMcp.ts` and `SentinelDaemon.ts` (`initializeRagStore`).

### Unit Tests

- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - every setting a user document names is registered. Fails today with the three names.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - the Configuration Reference lists exactly the registered settings outside the integrations. Fails today: three wrong, eight missing.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - every integration setting has a row in an integration README. Fails today for SARIF.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - the defaults in the reference and the README are the registered ones. Fails today with four.
- `FailSafe/extension/src/test/docs/startup-message.test.cjs` - no shipped source or README says that FailSafe protects the workspace, and the only information message in `main.ts` is "FailSafe has started". Both fail today. It reads the source, because the extension cannot be activated outside VS Code.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX041 | MODIFIED | `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` | the setting is documented with its registered default; status goes to partial, because the store is tested and the setting has no effect |
| FX979 | MODIFIED | `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` | every setting a user document names is registered, as every command title is |
| FX881 | MODIFIED | `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` | after a restart, a late answer from the old host does not change the theme of a page |

## Definition of Done

### Deliverable: theme order

- **D1**: a page never replaces what the new host has said with an answer to a request it sent before that.
- **D2**: `theme-sync.js` keeps its exported names; `refreshTheme` can now also resolve null for an outdated state, `requestTheme` reports the theme shown.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries at integration. The session seal is a separate step and must exist before any release.
- **D4**: the 17 theme tests pass, the four new ones fail on today's module, and the hosted Full Test Suite is green on the final head.

### Deliverable: names and message

- **D1**: a setting copied from a FailSafe document is one FailSafe registers, with its real default, and the start-up message promises no protection.
- **D2**: documents and one string; no setting is added, removed or renamed.
- **D3**: as above.
- **D4**: the two new suites and the existing suites in `src/test/docs` pass.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/roadmap/theme-sync.test.js` - the theme tests
- `cd FailSafe/extension && node --test src/test/docs/doc-setting-names.test.cjs src/test/docs/startup-message.test.cjs` - names, defaults and the message
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
