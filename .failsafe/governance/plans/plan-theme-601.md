# Plan: a late theme answer from the old extension host is ignored, setting names in the docs match package.json, and the start-up message promises nothing

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L2
**Baseline**: `main@fad6546e`
**Branch**: `fix/theme-601`

This plan is written before the change. No product, test or document file is changed until it has a PASS.

**boundaries**:
- limitations: the theme fault was reproduced by running today's page module in Node with test doubles for the document and the requests, not in an installed VS Code or a browser. Four orders of events are not fixed. (1) A read is sent, a last broadcast of the old host arrives, and the new host answers the read: that answer is refused and the earlier theme stays until the page reconnects and reads again; today's code shows the new theme at once here. (2) A broadcast of the old host that arrives after an answer from the new one is applied until the next re-read, as today. (3) Within one host, `ConsoleThemeRoute` answers a change with the requested theme and the current revision, so two changes that land together can leave a page on the wrong one, as today. (4) An old browser theme can still be moved over a choice made in another tab between the read and the request that moves it, as today; that needs a check on the host. The descriptions in `package.json` still promise an effect for the settings of LD6, because this lane does not edit that file; the new test compares names, defaults and the seeded mode and model, not descriptions. `FailSafe/extension/docs/v5/QORLOGIC_SKILL_INGESTION.md` describes the retired v5 install, `pythonPath` included, and is not rewritten here
- non_goals: closing #601; making any setting of LD6 work; changing what the seeded `sentinel.yaml` holds; the stale theme key after a restart; the reduced-motion lead in the issue (#242)
- exclusions: package.json, workflows, versions, any new dependency; the host side (`ConsoleThemeAuthority.ts`, `ConsoleThemeRoute.ts`)

## Open Questions

None that blocks the change. For the owner, after it: whether each setting of LD6 is made to work or removed, whether the seeded `sentinel.yaml` should leave out the values that override user settings (LD8), and FX041, which becomes `partial`: by the publish policy recorded in `docs/FEATURE_INDEX.md` such a row needs a fix or a justification before a release.

## Locked Decisions

- **LD1 The theme fault, reproduced.** `isCurrent` compares revisions only within one epoch (one host process) and accepts any other epoch. After a restart, a re-read or a change that the old host answered late replaces the theme the new host has broadcast: aurora goes back to crimson. The same happens when the late answer is the page's first. Two related faults: `refreshTheme` hands an outdated state to its caller, so `migrateLegacyTheme` can post an old browser theme over a choice the user has just made; and `requestTheme` reports the late theme, so the Console marks a chip that the page does not show. `/tmp/lanes/theme-601/race.mjs`: 6 of 8 cases wrong today, 0 of 8 with the change.
- **LD2 The rule.** Within one epoch the revision decides, as today. Between two epochs the order on this page decides: a request counts from when it was sent, a broadcast from when it arrived, and the later one wins. A state without an epoch or revision is accepted, as today.
- **LD3 Not the candidate in the issue.** The comment of 2026-12-04 on #601 found the fault and proposed to remember the epoch seen when a request starts. Credit for the finding, the cases and the null result go to it. Its rule refuses the new host's answer when two reads are open across the restart and the old host answers first (case 5), which is right today. LD2 handles that case; the one order in which it refuses the new host's answer is limitation (1), and it heals at the re-read after the reconnect.
- **LD4 Setting names.** Every `failsafe.*` setting name in both READMEs, the wiki, the bundled help, `docs/INTEGRATIONS.md` and the integration READMEs was compared with `contributes.configuration`, and every registered name with the source. Lists: `/tmp/lanes/theme-601/settings-check.out`, `settings-use.out`. Three names are read but not registered: `architecture.contributors`, `architecture.maxComplexity` and `license.key`. No document names them and they are left alone.
- **LD5 Mismatches fixed.** Names: `qorlogic.ledgerPath`, `.strictMode` and `.l3SLA` (registered and read as `qorelogic.*`; `qorlogic.pythonPath` is right). Defaults: `apiKeyEnvVar` in the wiki and the README (`QOR_API_KEY`), `autoInstallGit` in the wiki (`false`), `sentinel.localModel` in the README (`llama3.2:1b`). Missing: five settings in the page that called itself complete (the wiki home page called it that too), and `integrations.sarif.enabled`, whose README says that the integration has no settings while the command refuses to run without it.
- **LD6 Settings that do not do what their name says.** All 67 settings in `package.json` were traced again to the code that uses them. Nothing acts on `sentinel.ragEnabled`, `genesis.livingGraph`, `genesis.cortexOmnibar`, `genesis.theme` or `integrations.openDesign.sseEnabled` (B266); `strictMode` and the external runtime settings were already described so. `sentinel.enabled` does not stop the daemon: `bootstrapSentinel.ts` always starts it, and a change of the setting only creates or removes `.claude/hooks/disabled`. `feedback.outputDir` does not move feedback: `FeedbackManager` always writes to `.failsafe/feedback`. The seven Continue, Aider and `agentCli` settings start no agent, because both run commands stop before reading them (`AGENT_OS_CONTAINMENT_AVAILABLE` is false, #475); a key written in plain text in `continue.apiKey` still triggers the offer to move it. The main README says that the run commands are off, their own README did not. Runs: `dead-settings.cjs` for `ragEnabled`, the audit's `more-dead.cjs` for `enabled` and `outputDir`.
- **LD7 Start-up message.** "FailSafe is now protecting your workspace" becomes "FailSafe has started". It is shown at the end of `activate`, whatever the mode and also when Sentinel failed to start, and editor saves are observed, not prevented (#505, `plan-757-editor-save-wording.md` LD4). The new text claims only what that line of code shows.
- **LD8 The workspace file overrides the settings.** At activation FailSafe writes `.failsafe/config/sentinel.yaml` if it is missing, and `ConfigManager.getConfig` prefers its values. Run with the compiled code (`iter2/settings-effect.cjs`): user settings for mode, model, endpoint, ledger path and L3 time are all replaced after activation; `governance.mode` and `overseerId` are not, because the file does not hold them. This includes `ollamaEndpoint`, which the audit wanted exempt: a remote host in user settings becomes `http://localhost:11434`. With the line removed from the file the setting counts again; deleting the file does not help, because the next activation writes it anew. The documents say this once, and the examples in three wiki pages now show the file instead of a VS Code setting that would be ignored.
- **LD9 Other descriptions corrected in the same pass.** `l3SLA` is the time after which a waiting request expires. `llm-assisted` asks the model for every file and `hybrid` only for a finding above low severity; two wiki pages said that `llm-assisted` takes flagged events only, and both are corrected (`iter2/modes.cjs`). `localModel` also serves Brainstorm. `overseerId` is what an L3 decision records. `openhands.version` counts only when the export names none.

## Changes since iteration 2

The audit of iteration 2 (VETO) named two small faults. Three files of the patch differ from iteration 2: the setting name test, the troubleshooting page and `docs/INTEGRATIONS.md`. The theme code and everything else is the same.

- **F1** The test read `ConfigManager.ts` with a pattern that needs LF line endings. It now accepts CRLF too. Run on a normal checkout and on one with `core.autocrlf=true`: the two new suites pass 7 of 7 and `src/test/docs` 152 of 152 on both. The old pattern fails on the second. A changed mode in the seeded file or in the README still makes the test fail on both.
- **F2** The answer to "Does FailSafe slow down my editor?" now says that LLM-assisted mode asks the model about every file Sentinel checks, and hybrid mode only for files with a finding above low severity.
- **N1** `docs/INTEGRATIONS.md` says that `sseEnabled` has no effect. **N2** LD6 no longer says that the seven agent settings change nothing.
- **N3** Not taken. The Configuration Reference and Getting-Started name `.failsafe/config/failsafe.json`, a file that no source file creates. This is old and outside this change; it needs a backlog line at integration.

## Changes since iteration 1

- **B1** LD8; one paragraph in the Configuration Reference and in the README, the endpoint row in both, and the examples in Risk-Grading-and-Policies, Troubleshooting-and-FAQ and Sentinel-Enforcement-Engine. A new test ties the paragraph to the seeded values.
- **B2** LD6 is a new, complete reading; both rows are corrected in the wiki and the README, FX037 and FX046 in the index, and the backlog entry lists every setting. The troubleshooting page no longer sends the reader to `sentinel.enabled`.
- **B3** The sentence on the old browser theme is the one the audit gave, here and in the changelog.
- **B4** LD3, D1 and the limitations name both cases. The theme code and its tests are unchanged.
- **N1** The test compares groups without case and knows `qor`; `failsafe.qorLogic.ledgerPath` and `failsafe.qor.l3SLA` added to another wiki page make it fail. **N2** LD7. **N3** limitation (4). **N4** All document lines are in the patch.

## Phase 1: theme order (#601)

### Affected Files

- `FailSafe/extension/src/roadmap/ui/modules/theme-sync.js` - `isCurrent`, `resetThemeRevision`, `handleThemeMessage`, `refreshTheme`, `requestTheme`; about 20 lines more, 203 in all
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - four tests and one helper, 241 lines in all

### Changes

`seen` also holds `order`. `nextOrder()` counts up; `refreshTheme` and `requestTheme` take a number before the request, `handleThemeMessage` when the message arrives. `isCurrent(state, order)` refuses a lower revision of the same epoch, or a lower order of another epoch. `refreshTheme` returns null for a refused state. `requestTheme` returns `{ ok: true, theme }` with the theme the page now shows. The callers (`command-center.js`, `connection.js`, `roadmap.js`, `state.js`, `settings.js`, the SRE template) need no change.

A user notices: after a restart of the extension host a late answer of the old host no longer puts an open Console, Monitor or SRE page back to the earlier theme. When the first read of a page is outdated, an old browser theme is dealt with at the next page load: removed if a theme has been chosen since, moved otherwise.

### Unit Tests

- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - a late answer of the old host to a re-read, after a broadcast of the new one, changes nothing and gives null, with and without an earlier broadcast of the old host. Fails today.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - a change confirmed late by the old host leaves the theme and reports the one shown. Fails today.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - of two reads around a restart the later one wins in both orders of answers. Fails today for one order, and with the candidate of LD3 for the other.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - an outdated first read sends no request that moves an old browser theme over a new choice. Fails today.
- `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` - the 13 existing tests, among them the accepted restart, pass unchanged.

## Phase 2: setting names and the start-up message

### Affected Files

- `docs/wiki/Configuration-Reference.md` - three names, two defaults, the `sentinel.yaml` paragraph and the reload note, "Complete" removed, a pointer to the integration READMEs, five rows (`console.theme`, `education.enabled`, `education.proficiency`, `architecture.indexPath`, `tracker.emitGovernanceSidecar`), LD6 for six rows, the `autoInstallGit` row, LD9
- `docs/wiki/Home.md` - "Complete" removed from the link to that page
- `docs/wiki/Sentinel-Enforcement-Engine.md` - what each mode does, the example as `sentinel.yaml`, `ragEnabled` has no effect
- `docs/wiki/Ledger-Checkpoints-and-Integrity.md` - `ragEnabled` has no effect
- `docs/wiki/Risk-Grading-and-Policies.md`, `docs/wiki/Troubleshooting-and-FAQ.md` - the `l3SLA` example as `sentinel.yaml`; in the second also the `sentinel.enabled` check removed and the answer on editor speed (LD9)
- `docs/INTEGRATIONS.md` - `sseEnabled` has no effect
- `FailSafe/extension/README.md` - two defaults, LD6 for six rows, LD9 for two, the endpoint row, the `sentinel.yaml` paragraph, and the claim row on `ragEnabled` set to false
- `FailSafe/extension/src/integrations/open-design/README.md` - `sseEnabled` has no effect
- `FailSafe/extension/src/integrations/sarif/README.md` - the setting it needs
- `FailSafe/extension/src/integrations/agent-cli/README.md` - both run commands are disabled, so the settings start nothing
- `FailSafe/extension/src/integrations/agent-observe/README.md` - when `openhands.version` counts
- `FailSafe/extension/src/extension/main.ts` - one string; no line added
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - new, 94 lines
- `FailSafe/extension/src/test/docs/startup-message.test.cjs` - new, 32 lines
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - three lines under Unreleased, Fixed
- `docs/BACKLOG.md` - three entries, B-NEW1 (`ragEnabled`), B-NEW2 (the other settings of LD6 and their `package.json` descriptions) and B-NEW3 (the seeded file, LD8). The numbers are given at integration, here and in the three index rows that name them
- `docs/FEATURE_INDEX.md` - the rows below, FX037, FX045 and FX046, and the coverage counts (782 verified, 3 partial, 842 in all, counted from the table). The dated release reconciliation at the top is left as measured then

### Changes

Every change of both phases, with the changelog, backlog and index lines, is in `/tmp/lanes/theme-601/iter3/full.patch`, which applies with `git apply --index` on fad6546e. Without `--index` the two new test files need `git add -f`, because `.gitignore` ignores every folder named `docs`.

### Unit Tests

- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - every setting a user document names is registered, also when its group is written in another case or as `qor`. Fails today with the three names.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - the Configuration Reference lists exactly the registered settings outside the integrations. Fails today: three wrong, eight missing.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - every integration setting has a row in an integration README. Fails today for SARIF.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - the defaults in the reference and the README are the registered ones. Fails today with four.
- `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` - the reference and the README say that `sentinel.yaml` overrides the settings and name the mode and model that `ConfigManager.ts` writes into a new one, also in a checkout with CRLF line endings. Fails today.
- `FailSafe/extension/src/test/docs/startup-message.test.cjs` - no shipped source or README says that FailSafe protects the workspace, and the only information message in `main.ts` is "FailSafe has started". Both fail today. It reads the source, because the extension cannot be activated outside VS Code.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX041 | MODIFIED | `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` | the setting is documented with its registered default; status goes from verified to partial, because the store is tested and the setting has no effect |
| FX979 | MODIFIED | `FailSafe/extension/src/test/docs/doc-setting-names.test.cjs` | every setting a user document names is registered, as every command title is |
| FX037, FX045, FX046 | MODIFIED | none, stay n/a | the note says what the setting does |
| FX881 | MODIFIED | `FailSafe/extension/src/test/roadmap/theme-sync.test.ts` | after a restart, a late answer from the old host does not change the theme of a page |

## Definition of Done

### Deliverable: theme order

- **D1**: after a restart, a page does not replace what the new host has said with the old host's answer to a request sent before that. Broadcasts and two changes within one host are the limitations (1) to (3).
- **D2**: `theme-sync.js` keeps its exported names; `refreshTheme` can now also resolve null for an outdated state, `requestTheme` reports the theme shown.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries at integration. The session seal is a separate step and must exist before any release.
- **D4**: the 17 theme tests pass, the four new ones fail on today's module, and the hosted Full Test Suite is green on the final head.

### Deliverable: names and message

- **D1**: a setting copied from a FailSafe document is one FailSafe registers, with its real default; the reference says which settings the workspace file overrides and which have no effect; the start-up message promises no protection.
- **D2**: documents and one string; no setting is added, removed or renamed.
- **D3**: as above.
- **D4**: the two new suites and the existing suites in `src/test/docs` pass.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/roadmap/theme-sync.test.js` - the theme tests
- `cd FailSafe/extension && node --test src/test/docs/doc-setting-names.test.cjs src/test/docs/startup-message.test.cjs` - names, defaults and the message
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
