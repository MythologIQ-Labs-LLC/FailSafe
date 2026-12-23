# AUDIT REPORT

**Tribunal Date**: 2026-12-23T00:12:25Z
**Target**: `.failsafe/governance/plans/plan-757-editor-save-wording.md` (iteration 3, sha256 cbaa290f192271e56fd5340e8829cfad4cea15cd315e55117bfbc4f675ac828f)
**Candidate**: `667dcee7cf47eb9b8c50a47bb88986af5b1b62a9` (with `c9d07a2f`; not pushed), read at HEAD `98de0b62`, which adds only records
**Baseline**: `527fb159` for the correction. PR #757 itself (`63bbd5cf..ad117c35`) was audited in iteration 1.
**Session**: `2026-12-22T2349-85362c`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, texts, tests or records. No person reviewed this audit. Solo mode: no external reviewer was used.
**Human oversight**: the owner's answer "AI audits are enough" (`.failsafe/governance/evidence/issue-759/OWNER-AUTHORIZATION-AI-AUDITS.md`) names four changes and does not name this correction. The plan says so. The owner's yes to this correction is a condition before any push or merge; without it an audit gate must say `human_oversight: absent`.
**Records**: no gate, ledger entry, Shadow Genome entry or commit was written by this audit.

---

## VERDICT: VETO

---

### Summary

V1 to V5 are answered, every row the second audit wanted fixed before the release is changed, no behaviour changed, both changed tests fail on the old text, and the precedents, hashes and file lists are right.

One new sentence is false. The rewritten "governance interceptor" lesson, which ships in the Learn tab, now says: "Everything else is found and reviewed after the fact." FailSafe does not find everything else. It audits a fixed list of file types while Sentinel runs. An agent's shell command, or its write to `.env`, `deploy.sh`, a Dockerfile, a `.tf`, `.sql`, `.php` or `.html` file, is never found (deletions apart). This was not in the text before or in iteration 2; iteration 3 wrote it. It is the fault that #505, Shadow Genome #429 and #430 describe: a sentence promising protection that no code gives. The fix is one or two lines of text.

### Answers to V1 to V5 of iteration 2

- **V1 (troubleshooting step): ANSWERED.** `docs/wiki/Troubleshooting-and-FAQ.md:77-79` now puts approval in step 1 and limits the Observe/Assist case. The probe agrees for every policy denial. The word "only" is too strong when an evaluation fails (N1).
- **V2 (README dialog): ANSWERED.** `FailSafe/extension/README.md:176`: `failsafe.showMenu` offers `Create Intent` and `Set Governance Mode` when no intent is active (`commands.ts`).
- **V3 (README strict mode): ANSWERED.** `README.md:428` says reserved. `strictMode` is assigned in `ConfigManager.ts:69`, `VscodeConfigProvider.ts:56` and `FileConfigProvider.ts:21` and read by no check.
- **V4 (L3 approval "wherever FailSafe controls the action"): ANSWERED.** Glossary and `governance-mode-transitions.md:9` now describe a queue. `VerdictEngine.determineDecision` returns ESCALATE for every L3 file and `VerdictRouter.route` queues it.
- **V5 (plan statements): ANSWERED.** All four agent files are named, with the right reason for each pair. #587 is described correctly: merge `2f181c77` 05:39:24Z, record `30face8f` 05:57:33Z, 18 minutes.

"Fix before the release" rows: README:180, `Security-Model.md:12` and the two risk-tier levels are fixed. The interceptor row is changed and its old claim is gone, but the replacement has finding W1. The optional rows (`Home.md:44`, `Risk-Grading-and-Policies.md`, InfoHint, FX043) are fixed.

### Changed sentences and the code behind them

| Text | Code | Judgment |
|---|---|---|
| CHANGELOG:12, both copies | see the rows below | TRUE except "three glossary entries no longer promise a protection that is not there" (W1) |
| README:176 menu offers `Set Governance Mode` | `commands.ts`, `failsafe.showMenu` | TRUE |
| README:180 verdict faults reported as a denial | `GovernanceRouter.ts`, both catch blocks, `showBlockade` | TRUE (probe) |
| README:215, `QoreLogic-Governance-Layer.md:3`, `Home.md:44` applied where FailSafe controls the action | `AcpProxyGovernor.ts`, `CommitCheckRoute.ts`; save listener in `bootstrapGovernance.ts` | TRUE |
| README:288 heading "Save-Time Policy Check" | save listener | TRUE |
| README:428, `package.json:706`, `Configuration-Reference.md:31`, FX043 strict mode | no reader of `strictMode` | TRUE |
| `Configuration-Reference.md:13` default `enforce` | `package.json`; `EnforcementEngine.getGovernanceModeState` | TRUE |
| `PROCESS_GUIDE.md:46`, `governance-mode-transitions.md:9` | as above; `VerdictRouter.ts`, `ArchitectureIndexProposal.ts` | TRUE |
| Enforcement Engine, advanced | `evaluateEnforceMode`, ACP proxy | TRUE |
| Interceptor: "An agent that writes files on its own does not pass it" | interceptor callers are the MCP and ACP adapters | TRUE |
| Interceptor, intermediate: "Everything else is found and reviewed after the fact" | `SentinelWatchPolicy.shouldWatch`, `SentinelDaemon.start/stop` | FALSE (W1) |
| Interceptor, advanced: "Other writes: after the fact" | the same | Too wide (W1) |
| Risk tiers, three levels: findings queue for a decision; L3 = queued | `VerdictEngine.determineDecision`, `VerdictRouter.route`, `L3ApprovalService.queueL3Approval` | TRUE |
| Agent block, `AgentConfigInjector.ts:63` | `SentinelDaemon`; save listener; ACP proxy; commit check | TRUE while Sentinel runs and for watched types; the plan names that limit |
| InfoHint quarantined, QUARANTINE | `TrustEngine.quarantineAgent`, `TrustCalculator.ts:38`; no code refuses on `isQuarantined` | TRUE |
| `Governance-Modes.md:10` Assist "Never; warns" | `AssistModeEvaluator.ts` always ALLOW; commit check allows outside Enforce; ACP proxy blocks only in Enforce | TRUE |
| `Governance-Modes.md:62` auto-intent for saves the check allows | adapter check runs before `evaluateAssistMode` | TRUE (probe) |
| `Governance-Modes.md:80`, `Risk-Grading-and-Policies.md:58` | L3 queue; save listener | TRUE |
| `SHIELD-Lifecycle-Workflow.md:67,125` size limits | nothing in the save path measures size | TRUE |
| `Security-Model.md:12` secrets reported, not blocked | `heuristics.ts` secret patterns; `SecretScannerModule` is warn-only | TRUE for watched types (N3) |
| `Security-Model.md:54` denial reported in every mode | `showBlockade`; probe | TRUE |
| `Sentinel-Enforcement-Engine.md:116,118`, `Trust-Engine-and-Agents.md:111` | `VerdictEngine` archives non-PASS verdicts; `TrustCalculator` 0.1 | TRUE |
| `Troubleshooting-and-FAQ.md:75-79` | `PolicyEvaluator`, `Axiom1/2/3Enforcer`; command title in `package.json:239` | TRUE for policy denials (N1) |
| `VS_CODE_AGENTS_WINDOW.md`, `INTEGRATION_PORTFOLIO.md`, `agent-config-injection.md`, FX299, B256 | #757 diff; injector | TRUE |

**Does any changed sentence understate real protection?** No. The commit check, the ACP proxy, confirmed Console actions and queued L3 items are kept as "actions that go through FailSafe", "FailSafe's own gates" or "supported paths".

### Binding finding

**W1. The new interceptor lesson promises that everything else is found.** `FailSafe/extension/src/education/glossary-content.ts:56-57`; the same claim, shorter, at `:61` ("Other writes: after the fact"). Ships; shown in the Learn tab. Severity: low to medium. BLOCKS. Category: `infrastructure-mismatch`.

`SentinelWatchPolicy` watches 16 extensions and drops the rest. Probe on the compiled class, FILE_MODIFIED:

| Watched | Not watched |
|---|---|
| `src/a.ts`, `package.json`, `.github/workflows/ci.yml` | `.env`, `deploy.sh`, `Dockerfile`, `infra/main.tf`, `db/schema.sql`, `app/index.php`, `web/page.html`, `lib/x.rb`, `App.vue`, `x.kt`, most of `.failsafe/` |

`build/`, `dist/`, `out/` and `.git/` are ignored too. Commands and network actions are not files and are not found at all. After a panic stop (`failsafe.panicStop`, `failsafe.resumeMonitoring`) nothing is found.

It is new, not old loose wording. The plan names the limit (while Sentinel runs, watched types) for the agent block only, not for this lesson, so it is not a stated residual. Three records become untrue with it:

- both changelogs, line 12: the glossary entries "no longer promise a protection that is not there";
- the plan, Iteration history, 2: "This iteration checks each replaced sentence against the code named in LD4". LD4 names no code for finding other writes after the fact;
- ledger #1219: "Each replaced sentence was read against the code the plan names" (append-only; correct it in the next entry).

The changed test cannot see this: it checks only that the editor-save sentence is present.

### Non-binding findings

- **N1.** `Troubleshooting-and-FAQ.md:78` and LD4 say "only for a medium-risk or high-risk file with no active intent" in Observe and Assist. An evaluation failure gives the same message in every mode ("Governance routing failed", "Governance verdict generation failed"; probe). README:180, changed in the same commit, says as much. The message names the failure, so harm is small. Low.
- **N2.** LD4 omits a third way into the approval queue: saving a file whose path has auth, password, crypto or secret routes to tier 3, and `L3ApprovalService.processEvaluationDecision` queues it. LD4 does not say "only", and no shipped text is false because of it. Low.
- **N3.** `Security-Model.md:12`: `.env` files are not watched, so the pattern check never sees them. The commit hook does not either. Worth a word. Low.
- **N4.** Ledger #1219 says every text the second audit listed is corrected "except the four agent files". The archived `docs/archive/qorelogic-zo/templates/ZO.md.tpl:4` was listed (as "Archive ... No") and is unchanged. Low.
- **N5.** Shadow Genome #430 says the three replaced sentences were true for the case the first audit described. The README dialog sentence was true in no case. The lesson drawn is right. Low.
- **N6.** The plan limitation still says the texts were found "by the first audit's reading"; the second audit found several. Low.
- **N7.** The agent block has a milder form of W1 ("audits file changes after they are made"). Accepted by the second audit and named in the plan; "file changes it watches" would settle it. Low.
- **N8.** Older, not judged as grounds: README:237, `QoreLogic-Governance-Layer.md:33` and `Risk-Grading-and-Policies.md:11` say L3 needs human approval without saying that nothing is held back; `SHIELD-Lifecycle-Workflow.md:124` says L3ApprovalService enforces a mandatory audit; `main.ts` says "FailSafe is now protecting your workspace".

### Plan, ledger and Shadow Genome

- Plan statements found false: the "checks each replaced sentence" line, as shown in W1. LD4's "only" is inexact (N1). Everything else checked holds: LD1 to LD3, LD5, both file lists against `git diff`, the test descriptions, the four-file limitation, and the precedents (#587; #597 for open PR #432; #927 for open PR #640; #590, seven merges, "does NOT record an independent adversarial audit"; #601, seal after merge and v6.0.4).
- Ledger #1215 to #1219: chain hashes recomputed (SHA256 of content hash, "|", previous hash) and equal; content hashes equal the files. #1215 to #1218: no false statement found. #1219: W1 and N4.
- Shadow Genome #429: its known inaccuracy is corrected in #1219, as the second audit asked. #430: N5. Its own rule, "for each changed sentence, write down the code that makes it true", was not met by the W1 sentence.

### Checks run

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | all shown rows OK |
| Gates | `plan-iter3.json` equals `plan.json`; plan sha256 and source revision match; human_oversight absent. HMAC tag not recomputed |
| plan_iteration_status, plan_test, enumeration, text_consistency, delivery_branch, signature_widening, data_round_trip, feature_tdd, gate_schema_freeze lints | rc 0, no findings |
| `plan_grep_lint` | rc 0, 0 citations checked |
| `ci_coverage_lint` | WARN `oss-sast.yml::semgrep`, unrelated |
| `sg_closure_lint` | could not run: doctrine file not in this repository |
| `audit_risk_score` / `runtime_contract_walk` / canaries on the plan | not required / 0 findings / rc 0 |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `tsc -p ./`, `copy-ui-js.cjs`, ESLint on the six changed .ts files | clean |
| Structure comparison `527fb159` to `667dcee7`, strings removed | 4 source files identical; `package.json` differs in one description |
| Lessons, mode card, injector, chat, status bar suites, new text | 49 passing |
| The same tests on the old sources | 47 passing, 2 failing: the new lessons test and the changed injector test |
| `test/education` suites | 202 passing |
| GovernanceRouter, AssistModeEvaluator, CommitGuard, CommitCheckRoute suites | 50 passing |
| `node --test src/test/docs/*.test.cjs` | 145 passing |
| `run-node-tests.cjs` (all node suites) | 1634 tests: 1518 pass, 112 skipped, 4 fail (no built bundle here, 3; no PowerShell, 1). The same 4 fail at `527fb159` |
| `cycle_count_escalator` check and session total | no escalation, but no audit gate is written for a VETO in this session, so the tool cannot see the two earlier ones |
| Save probe, 6 cases in 3 modes | same table as iteration 2; matches the new texts |
| Commit check, Enforce, unapproved L3 intent | `{"allow":true}` |
| Fault, watch-policy and L3 probes (`/tmp/judge/p505c`) | N1, W1, V4 |

### Passes

Security, OWASP, Dependency, Ghost UI, Razor, Orphan, Macro architecture, Prompt injection: clear or not applicable (text only). Test Functionality and Feature Test Coverage: PASS. Behaviour change: none. Infrastructure Alignment: FAIL (W1).

### Conditions before merge

1. Correct W1 at both levels so the lesson does not say that everything else, or every other write, is found.
2. Make the plan's iteration-history line true, and name in LD4 the code for after-the-fact review and its limits. Record the correction of #1219 in the next entry.
3. Run `/qor-audit` again on the new candidate; the delta is small.
4. The owner's explicit yes to this correction, which the recorded answer does not name.
5. Green hosted Full Test Suite on the final head, and a session seal before any release.

N1 to N7 can go into the same edit but are not required.

### What was not run

- `npm test` in a real VS Code, Playwright, Windows or macOS runs, a VSIX build, an installed-host save.
- Hosted checks: the candidate is not pushed.
- `plan_live_progress_lint`, `publication_boundary_lint`, `workspace_fragility_check` and `prose_test_lint`.
- Canaries on the whole ledger. The second search for other promises was by pattern over README, wiki, extension docs, settings and source strings; a phrasing nobody looked for can remain.

### Disposition

VETO. Category: `infrastructure-mismatch`. This is the third VETO in a row on this plan, each for a different sentence and the same cause, and the tool that counts VETOs cannot see them (no audit gate was written). The audit skill sends three VETOs in a row with the same signature to `/qor-remediate`; the first two were `infrastructure-mismatch, specification-drift`, this one is `infrastructure-mismatch`. Decide that openly before iteration 4. PR #757 stays merged; nothing needs a revert. The rest of the correction is sound and need not be reopened. A Shadow Genome entry is due with the VETO record; this audit did not write it.
