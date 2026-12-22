# AUDIT REPORT

**Tribunal Date**: 2026-12-22T22:41:00Z
**Target**: `.failsafe/governance/plans/plan-757-editor-save-wording.md` (iteration 1, sha256 75b99aca7f3df23597c6a2ea760e03f895eafdd4181b38ceb3ccc676084edc4f)
**Candidate**: `82e25416bbcc481d3577a3348ea66487cf81cb29`, merged as `ad117c35ef9b43b6291ffdee85f29adac5688a38` (PR #757)
**Also read**: HEAD `e7a13a00`, for what is still wrong today
**Baseline**: `63bbd5cf` (#756)
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, texts, code or tests. No person reviewed this audit. Solo mode: no external reviewer was used.
**Timing**: LATE. The change was already merged to main. This is not a pre-implementation verdict and nothing is backdated.
**Records**: no gate artifact, ledger entry, Shadow Genome entry or commit was written by this audit.

---

## VERDICT: VETO

---

### Summary

The main claim of #757 is true: FailSafe only observes editor saves. The change alters text only, its tests are real, and no assertion was weakened. Every sentence it put into the product's own screens is acceptable.

It fails on three points, all in text:

1. One sentence that #757 itself wrote is false. It says FailSafe evaluates the Section 4 Razor when a file is saved and reports denials. No code does that. It is the same kind of fault the PR set out to remove.
2. The plan's D1 and the unreleased CHANGELOG line are not true today. The wiki still says "Block in Enforce mode", and the README still speaks of a "writes-blocked dialog".
3. The plan makes false or misleading statements about what it corrected, what it missed and its precedents.

Main needs a small text correction before the next release. Nothing needs to be reverted.

### Is it true that editor saves are only observed? Yes.

- `src/extension/bootstrapGovernance.ts:118-142` is the only save listener that evaluates policy. Both its `.then` and its `.catch` return `[]` to `event.waitUntil`, so a denial never becomes even a rejection. It only logs and warns.
- `src/extension/main.ts:438` is the other `onWillSave` listener. It records the edit for run capture.
- `bootstrapGovernance.ts:201` (`onDidSave`) records provenance after the save.
- `GovernanceRouter.handleFileOperation` returns true or false and has one production caller, the listener above. `EnforcementEngine` only returns a verdict.
- `src/sentinel/VerdictRouter.ts` (end of `route`): enforcement for BLOCK is a "(Future)" comment. Sentinel blocks nothing either.
- Real gates exist elsewhere, so "supported paths" is fair: the ACP proxy withholds `fs/write_text_file` and terminals (`AcpProxyClientHandler.ts:93`), skill install, backup and restore ask `writeAuthorization.ts`, and there is the optional commit check.

No new sentence understates real protection.

### Checks run

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | OK |
| Step 0 gate artifact | none exists; stated condition of this audit |
| `plan_iteration_status_lint` | rc 0 |
| plan_test, enumeration, text_consistency, delivery_branch, signature_widening, feature_tdd lints | rc 0, no findings |
| `plan_grep_lint` | rc 0, but 0 citations checked: the plan has none |
| `ci_coverage_lint` | WARN `oss-sast.yml::semgrep`, unrelated |
| `audit_risk_score` | option_b_required false; this audit is independent anyway |
| `prompt_injection_canaries` | rc 0; WARN only, code spans in META_LEDGER |
| `runtime_contract_walk` | 0 findings |
| `tsc -p ./` at `63bbd5cf` and `ad117c35` | both clean |
| ESLint on the changed .ts files | 0 errors, 1 warning on an untouched line |
| Structure comparison, string literals removed | all 8 changed source files identical, except the one new paragraph in the mode card, which is itself inside a template string. `package.json`: one string |
| The four changed suites at `ad117c35`, vscode stand-in | 12, 7, 13 and 12 passing |
| New tests against the old source | 5 fail, one per claim (lessons, card, /status, /intent, status bar). The tests are real |
| Related suites: FirstRunModePicker, glossary (3), intentDecisionCommand, operatorConfirmation (2), GovernanceRouter, EnforceModeEvaluator, AxiomEnforcers | all pass |
| Hosted Full Test Suite on `82e25416` (read from GitHub) | success, finished 19:26:25Z, merged 19:28:55Z. The plan's D4 is true |

Probe, `/tmp/judge/w757/probe.cjs`: compiled router, engine, evaluation router and policy evaluator. The GovernanceAdapter was replaced by a wrapper that calls the real policy evaluator; the adapter itself has no mode check.

| Save | Result |
|---|---|
| Enforce, approved intent, a 902-line function nested 5 deep | allowed, no message |
| Enforce, approved intent, `src/auth/login.ts` (L3), no L3 approval | allowed, no message |
| Enforce, no intent, L2 file | denied and reported, not prevented |
| Observe, no intent, L2 file | the same "policy denied editor save" error |
| Assist, no intent, L2 file | the same "policy denied editor save" error |

### Passes

- Prompt injection, Security, OWASP, Dependency, Orphan, Filter-stage, Live progress: clear or not applicable (text only).
- Ghost UI: clear. The card's new paragraph is static text.
- Razor: no limit is newly crossed. `commands.ts` (710), `operatorConfirmation.ts` (855) and `FailSafeChatParticipant.test.ts` (267 -> 270) were already over 250 lines.
- Macro architecture: clear.
- Test Functionality: PASS. The old assertions required the false words ("writes blocked", "BLOCKED"); their replacements require the new sentence and refuse the old one. None is weaker.
- Feature Test Coverage: the FX058 row is good, but the list is incomplete (N3).
- Infrastructure Alignment and plan consistency: FAIL (B1, B2, B3).

### Binding findings

**B1. #757 wrote a false claim of protection.** `docs/wiki/SHIELD-Lifecycle-Workflow.md:67`. Severity: medium. BLOCKS. Category: `infrastructure-mismatch`.

New text: "Evaluate Section 4 Razor at editor-save time; report policy denials". Nothing in the save path measures function length, file length or nesting. Enforce mode runs axioms 1, 3 and 2: intent, status, scope. The policy evaluator grades risk by path. The probe saved a gross violation and FailSafe said nothing.

The same page still says at line 125: "Section 4 Razor applied at save-time | EnforcementEngine checks complexity". That is false too, three lines below a row that #757 edited.

At HEAD the repository contradicts itself: `docs/wiki/Contributing-Guide.md:91`, corrected in #759, says "FailSafe does not check them when a file is saved."

**B2. D1 and the CHANGELOG line are not true.** Severity: medium. BLOCKS. Category: `specification-drift`.

D1: "no text that ships with FailSafe says that Enforce mode blocks an editor save". CHANGELOG `[Unreleased]`, line 11 in both copies: "README and wiki no longer say that Enforce mode blocks editor saves". Still there at HEAD:

- `docs/wiki/Sentinel-Enforcement-Engine.md:116`: "**BLOCK** | Critical issue found | Block in Enforce mode, record to Shadow Genome". Sentinel judges file changes after they are on disk and blocks none.
- `FailSafe/extension/README.md:176`: "the writes-blocked dialog offers `Set Governance Mode`". This file is in the VSIX. #757 renamed that dialog and edited the two lines above, but left this one.

The CHANGELOG line would be published with the next release as a false statement.

**B3. The plan is wrong about its own change.** Severity: low to medium. BLOCKS as plan text. Category: `specification-drift`.

- a. LD1 says the settings text said that Enforce mode blocks saves. It did not. At `63bbd5cf`, `package.json:718` read "a denied editor save is reported, not prevented". The README mode table (line 279) was also already truthful.
- b. LD2 says "Every such text now carries the sentence ... or says the same". Not so: B2, and the advanced level of the Enforcement Engine glossary entry, `glossary-content-2.ts:125-127` ("Advice->barrier"), while the other two levels got the sentence.
- c. The limitation says two wiki lines "were in fact missed". More were: B1, B2 and the list below.
- d. The plan does not declare two other changes in the diff: the wiki's default mode, Observe to Enforce, and the commit-hook line in Governance-Modes.
- e. The precedents do not cover this case. See the next section.

### Is a late audit after the merge an honest use of the precedents?

The late audit is honest: the plan says at the top that it was written after the merge, names the broken rule and says nothing can undo the merge. The citations are weaker than they look:

- #597: the plan and audit came after the code, but PR #432 was still open. It is an audit before merge.
- #927: the same. PR #640 was unmerged and the entry sets merge obligations.
- The entry before #591 is #590. It covers seven PRs, six of them without a seal. It says it "does NOT record an independent adversarial audit" and "deliberately does not claim to be a substitute for one". It discloses a gap; it does not close one by a late audit.

So these are precedents for auditing late, not for auditing after the merge. The nearest record is #601, a retrospective SEAL after merge and release. The plan should say that no cited entry audits a change already on main. The plan's sentence that the owner accepted an AI audit for #757 could not be checked: nothing in the clone records it.

### Remaining wrong or misleading texts at HEAD

Wrong means the code contradicts it. "Ships" means it is inside the VSIX.

| Text | Judgment |
|---|---|
| `docs/wiki/SHIELD-Lifecycle-Workflow.md:67` "Evaluate Section 4 Razor at editor-save time; report policy denials" | WRONG, written by #757 (B1) |
| `docs/wiki/SHIELD-Lifecycle-Workflow.md:125` "Section 4 Razor applied at save-time; EnforcementEngine checks complexity" | WRONG (B1) |
| `docs/wiki/Sentinel-Enforcement-Engine.md:116` "Block in Enforce mode" | WRONG (B2) |
| `FailSafe/extension/README.md:176` "the writes-blocked dialog" | WRONG, ships (B2) |
| `docs/wiki/Governance-Modes.md:80` "L3 mandatory approval: Human must approve all L3 changes" (Enforce Mode section) | WRONG for saves: the probe saved an L3 file without approval and without a message |
| `docs/wiki/Governance-Modes.md:10` Assist, column Blocking: "On warnings" | WRONG: Assist never blocks. Same table as an edited row |
| `FailSafe/extension/src/qorelogic/AgentConfigInjector.ts:63` "All writes are subject to EnforcementEngine (FailSafe Extension)." | WRONG, ships, and is written into users' agent files. An agent's own disk write never reaches the engine. Same line in `AGENTS.md:18`, `codex.md:3`, `.github/copilot-instructions.md:3` |
| `FailSafe/extension/src/education/glossary-content-2.ts:125-127` advanced level, "Advice->barrier" | INCOMPLETE, ships: no save limit at this level |
| `FailSafe/extension/src/education/glossary-content.ts:71` "L3 actions need your explicit approval before they run" | MISLEADING, ships: not true of saves |
| `FailSafe/extension/README.md:214` and `docs/wiki/QoreLogic-Governance-Layer.md:3` "enforces safety policies at the editor boundary" | MISLEADING (README ships): the editor save is where it does not enforce |
| `FailSafe/extension/README.md:288` heading "Save-Time Governance Gate" | MISLEADING heading, ships; the paragraph below is correct |
| `FailSafe/extension/docs/PROCESS_GUIDE.md:46` "Strict policy gating (default)" | UNQUALIFIED, ships; no save limit anywhere in the guide |
| `docs/wiki/Troubleshooting-and-FAQ.md:80` "For L3 blocks, check the L3 approval queue" | MISLEADING, inside the section #757 rewrote |
| `docs/governance-mode-transitions.md:9` "verdicts gate actions; L3-classified operations require approval" | UNQUALIFIED, internal doc |
| `FailSafe/extension/CHANGELOG.md:462, 482, 1402` and the root copy | WRONG as facts, but history of published versions; line 305 already corrects them. Leave |

Related, not about Enforce blocking a save:

- `docs/wiki/Configuration-Reference.md:13` gives the default mode as `"observe"`. WRONG: it is `enforce`. #757 corrected this fact on two other pages.
- `FailSafe/extension/package.json:706` and `docs/wiki/Configuration-Reference.md:31`, strict mode "block on all warnings". WRONG: the setting is read into the config and no code uses it.
- `docs/wiki/Sentinel-Enforcement-Engine.md:118` "block all actions" and `docs/wiki/Trust-Engine-and-Agents.md:111` "All pending actions are blocked", for quarantine. No blocking was found; the code lowers weight and shows the state.
- `docs/FEATURE_INDEX.md:406` (FX299) still says "null -> Idle+BLOCKED tooltip". `docs/VS_CODE_AGENTS_WINDOW.md:147` still says the chat reply claims all writes are blocked. Both are stale since #757.

Checked and correct: status bar, menu, chat, mode picker, mode card, VETO dialog, settings text, beginner and intermediate lessons and glossary, all three governance-mode lessons, `GovernanceRouter` messages, root `README.md`, `FailSafe/README.md`, `COMPONENT_HELP.md`, `Architecture-Overview.md:144`, ACP README, `CommitCheckRoute.ts:60`, the commit-hook line in Governance-Modes.

### Non-binding findings

- **N1.** `docs/wiki/Security-Model.md:54`, new text "Observe records, Assist warns". Low. In Observe and Assist, a save of an L2 file with no intent also raises the "policy denied editor save" error, because the policy adapter does not look at the mode. For the same reason `Troubleshooting-and-FAQ.md` step 2 (switch mode) does not stop the message. The behaviour is older than #757.
- **N2.** "L3 approvals on supported paths" (README, settings, menu, wiki) names no path, and Enforce mode adds no L3 approval of its own. L3 approvals exist elsewhere, for example for architecture index proposals. Low; vague, not false.
- **N3.** The plan's Feature Inventory lists only FX058. FX299, FX591 and FX594 have changed tests too. Low.
- **N4.** The plan's limitation on tests omits two more untested texts: the settings description and the glossary entry. Low.

### What was not run

- `npm test` in a real VS Code. `commands-dispatch`, `commands-state` and `create-intent-enforce` need it; they fail to start with the stand-in at the baseline too. The hosted run covers them.
- Playwright, Windows and macOS runs, a VSIX build.
- An installed-host save. #505's installed-host cases (autosave, format on save, multi-root, remote) stay open; the finding rests on the code.
- `sg_closure_lint`, `gate_schema_freeze_lint`, `publication_boundary_lint`, `workspace_fragility_check`, `prose_test_lint`, the cycle-count and session checks: no session or gate exists for this plan, or they are repository-wide.
- The text list comes from searches and reading; a phrasing nobody searched for can remain.

### Disposition

VETO. The merge stands and needs no revert. Before the next release:

1. Correct `SHIELD-Lifecycle-Workflow.md:67` and `:125` (B1).
2. Correct `Sentinel-Enforcement-Engine.md:116` and `README.md:176`, so that D1 and the CHANGELOG line become true (B2).
3. Write plan iteration 2 with LD1, LD2, the limitation, the undeclared wiki changes and the precedents corrected (B3). State which rows of the list above are fixed and which are left.
4. Re-run `/qor-audit` on the corrective change before it is merged.

Category list for the gate: `infrastructure-mismatch`, `specification-drift`. A Shadow Genome entry is due with the VETO record; this audit did not write it.
