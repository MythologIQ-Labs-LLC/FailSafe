# AUDIT REPORT

**Tribunal Date**: 2026-12-22T23:56:41Z
**Target**: `.failsafe/governance/plans/plan-757-editor-save-wording.md` (iteration 2, sha256 57032b50d384171f18a0707ab5937d228e54b8d7e87773158917f22487135f27)
**Candidate**: `c9d07a2f02e83f61d2c6e67f778f98407b2e4081` (the correction, not pushed), read at HEAD `970d5022`
**Baseline**: `527fb159` for the correction. PR #757 itself (`63bbd5cf..ad117c35`) was audited in iteration 1.
**Session**: `2026-12-22T2349-85362c`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under qor-logic 0.176.1. It wrote none of the plan, texts, tests or records. No person reviewed this audit. Solo mode: no external reviewer was used.
**Human oversight**: the owner's answer "AI audits are enough" (`.failsafe/governance/evidence/issue-759/OWNER-AUTHORIZATION-AI-AUDITS.md`) names four changes: #757, the commit hook fix, the editor freeze fix and the Logic connection. It covers the late audit of #757. It does NOT name this correction, which is a new change with its own pull request. Read strictly, it does not cover it. The audit gate for the correction should not say "override" on that answer alone. Either the owner confirms that the answer extends to it, or the gate says "absent". The plan does not mention this gap.
**Records**: no gate, ledger entry, Shadow Genome entry or commit was written by this audit.

---

## VERDICT: VETO

---

### Summary

The correction is mostly right. Every row of the first audit's list is fixed or named as left, no behaviour changed, and both changed tests fail on the old text. The agent block, the size-limit, quarantine and strict-mode statements it rewrote are true, and none of them hides real protection.

It fails for the same reason as iteration 1. Three sentences that the correction itself wrote are false, and one text with the old promise still ships and contradicts the new changelog line. The plan also has two false statements. All of it is text, and each fix is one line.

### Answers to B1 to B3 of iteration 1

- **B1 (size limits checked at save time): ANSWERED.** `docs/wiki/SHIELD-Lifecycle-Workflow.md:67` and `:125` are corrected and true. The save listener measures nothing. Sentinel, after the save, counts decision keywords (CMP001) and matches one single-line nesting pattern; it does not count lines. A 900-line function and a 4-deep nest gave no finding.
- **B2 (D1 and the changelog untrue): PARTLY ANSWERED.** `docs/wiki/Sentinel-Enforcement-Engine.md:116` is correct now. `FailSafe/extension/README.md:176` lost the old claim and gained a new false one (V2). The first unreleased changelog line is now true as far as I could find. The second one, new here, is not (V3).
- **B3 (the plan wrong about itself): PARTLY ANSWERED.** LD1, LD2, the default-mode and commit-hook changes and the inventory are corrected. The precedent statement and the list of files left are still wrong (V5).

### Checks run

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | all OK |
| `check_prior_artifact` for the session | found, valid (`plan-iter2.json`); identical to `plan.json`; plan sha256 matches |
| `plan_iteration_status_lint` | rc 0 |
| plan_test, enumeration, text_consistency, delivery_branch, signature_widening, data_round_trip, feature_tdd, gate_schema_freeze lints | rc 0, no findings |
| `plan_grep_lint` | rc 0, but 0 citations checked: the plan has none |
| `ci_coverage_lint` | WARN `oss-sast.yml::semgrep`, unrelated |
| `plan_live_progress_lint`, `publication_boundary_lint` | findings across the repository; not compared with the baseline |
| `sg_closure_lint` | could not run here: it needs a doctrine file that is not in this repository |
| `audit_risk_score` / `runtime_contract_walk` / `prompt_injection_canaries` | not required / 0 findings / rc 0, WARN only (code spans in META_LEDGER) |
| `verify-ledger --post-anchor --boundary 382` | clean; #1215 to #1217 verified; hashes recomputed by hand agree |
| Records | content hashes of #1215 to #1217 equal the files they name; `AUDIT_REPORT.md` and `AUDIT-PLAN-iter1.md` equal the first Judge's report |
| `tsc -p ./` | clean |
| ESLint on the changed .ts files | no output |
| Structure comparison, string literals removed | the 3 changed source files are identical; `package.json` differs in one description |
| Changed suites plus mode card, chat and status bar, new text | 49 passing |
| The same tests on the old text (`527fb159` sources) | 47 passing, 2 failing: exactly the new lessons test and the changed injector test |
| `test/education` suites | 202 passing |
| GovernanceRouter, AssistModeEvaluator suites | 12 and 3 passing |
| `node --test src/test/docs/*.test.cjs` | 145 passing |

Probe `/tmp/judge/p505/probe.cjs`: compiled router, engine, evaluation router and policy evaluator. The adapter is a wrapper around the real policy evaluator.

| Editor save | Enforce | Assist | Observe |
|---|---|---|---|
| no intent, L2 file | denied | denied | denied |
| no intent, L1 file | denied | allowed | allowed |
| new intent, not approved (PULSE) | denied | allowed | allowed |
| VETO intent | denied | allowed | allowed |
| approved intent, file out of scope | denied | allowed | allowed |
| approved intent, file in scope | allowed | allowed | allowed |

Probe `/tmp/judge/p505/commit.cjs`: the commit check in Enforce mode with an active, NOT approved intent of risk L3 answers `{"allow":true}`.

### Passes

- Security, OWASP, Dependency, Ghost UI, Live progress, Filter-stage, Orphan, Macro architecture, Prompt injection: clear or not applicable (text only).
- Razor: no limit newly crossed.
- Test Functionality: PASS. Both tests call the unit and check its output. The injector test replaced a weak check (the word "EnforcementEngine") with a stronger one.
- Feature Test Coverage: PASS, four rows with behaviour descriptions.
- Behaviour change: none. The agent block is an instruction that agents read, as LD5 says.
- Infrastructure Alignment and plan consistency: FAIL (V1 to V5).

### Binding findings

**V1. The new troubleshooting step is false for most denials.** `docs/wiki/Troubleshooting-and-FAQ.md:78` (and `:77`). Severity: medium. BLOCKS. Category: `infrastructure-mismatch`.

New text: "Check your governance mode ... Switching it does not stop this message". That is true only when no intent is active and the file is L2 or L3. For an unapproved intent, a VETO intent, a file out of scope, or an L1 file with no intent, only Enforce mode denies, and switching to Observe or Assist does stop the message (table above). The product's own message for the unapproved case says the opposite: "or switch governance mode (failsafe.setGovernanceMode)" (`Axiom3Enforcer.ts:48`).

Step 1 is also incomplete. In Enforce mode a new intent starts as PULSE, so creating one that covers the file does not end the denial. It must be approved with `FailSafe: Approve or Veto the Active Intent`. A user who follows steps 1 to 3 in the default mode still gets the message and is told that the mode does not matter.

**V2. The rewritten README sentence is false.** `FailSafe/extension/README.md:176`. Ships. Severity: low to medium. BLOCKS. Category: `infrastructure-mismatch`.

New text: "the dialog for a denied write offers `Set Governance Mode`". The dialog for a denied save offers `Create Intent`, `View Active Intent` and `Show Logs` (`GovernanceRouter.ts`, `showBlockade`), and the same README shows those three buttons under "Safety Alert". `Set Governance Mode` is on the FailSafe menu message "No Active Intent" (`commands.ts:638-641`). That was the "writes-blocked dialog" of v6.0.0.

**V3. The README still says strict mode blocks.** `FailSafe/extension/README.md:428`. Ships. Severity: medium. BLOCKS. Category: `specification-drift`.

"`failsafe.qorelogic.strictMode` | `false` | Block on all warnings". This is the same false promise that the correction removed from `package.json:706` and the wiki table. After the correction, the README and the setting contradict each other in one package. The new changelog line (line 12, both copies) says that the README no longer promises protection that is not there and that strict mode changes nothing yet. The first audit did not list this row, so D1 is true word for word, but LD3 ("Where a text says that something blocks, it now says where, or that it does not") is not met. `git grep strictMode` finds it.

**V4. The new L3 sentence claims too much.** `FailSafe/extension/src/education/glossary-content.ts:71-73`, repeated in `docs/governance-mode-transitions.md:9` ("L3-classified operations there require approval"). The first ships. Severity: low to medium. BLOCKS. Category: `infrastructure-mismatch`.

New text: "L3 actions need your explicit approval before they run, wherever FailSafe controls the action." FailSafe controls commits through the optional hook, and the commit check looks only for an active intent: it passed an unapproved L3 intent in the probe. The Enforcement Engine has no L3 step in any mode. L3 approval exists for particular operations, such as architecture index proposals. The older wording "on supported paths" was vague; "wherever" makes it a promise, and it is untrue.

**V5. Two plan statements are false.** Severity: low. BLOCKS as plan text. Category: `specification-drift`.

- a. Limitations: "three such files in this repository are left as they are (`AGENTS.md`, `codex.md`, `.github/copilot-instructions.md`)", where "such" means files an earlier release wrote. There is a fourth tracked file with the sentence, `CLAUDE.md:3`, which the plan does not name. `AGENTS.md` and `CLAUDE.md` carry no FailSafe markers and are not paths the injector writes, so governing the agent again will not correct them. `docs/BACKLOG.md:622` repeats the error for `AGENTS.md`.
- b. "No earlier ledger entry audits a change that was already on main." Entry #587 records an "Independent adversarial audit PASS" of PR #387. It was committed (`30face8f`, 05:57Z) after the merge (`2f181c77`, 05:39Z), and its finding F1 is about the commit as it landed: "the commit is already on main". Whether that audit began before the merge is not recorded, but the flat statement does not hold, and #587 is nearer than the four entries cited.

### Is every row of the first audit's list fixed or named?

Yes. All rows judged WRONG, INCOMPLETE, MISLEADING, UNQUALIFIED or stale are changed in `c9d07a2f`. The agent files, the changelog lines of published versions and the unnamed "supported paths" are named under limitations. V1, V2 and V4 are faults in the replacements, not missed rows.

### Second search: other texts that promise a block, gate or check

I searched README, docs, wiki, settings, source strings and UI files for prevent, stop, deny, refuse, gate, guard, protect, isolate, intercept, before it happens, must, mandatory, every and all, and read the hits.

| Text | Judgment | Fix before the release? |
|---|---|---|
| `FailSafe/extension/README.md:428` strict mode "Block on all warnings" | WRONG, ships | YES (V3) |
| `FailSafe/extension/src/education/glossary-content.ts:49-58` "checkpoint an AI action passes through before it happens"; "in-the-moment control" | WRONG for an agent's own write, ships, shown in the Learn tab; no limit at any level. The same overstatement as B256 | YES |
| `FailSafe/extension/src/education/glossary-content.ts:75-81` L3 "triggers an approval gate" (intermediate, advanced) | UNQUALIFIED, ships; only the first level was corrected | YES, with V4 |
| `FailSafe/extension/README.md:180` "GovernanceRouter verdict faults now block instead of silently allowing" | WRONG, ships: its only production caller is the save listener. Lines 174 to 176 of the same section were corrected | YES |
| `docs/wiki/Security-Model.md:12` "Secret exposure: Pattern detection + blocking" | WRONG: Sentinel finds patterns after the write and blocks nothing; the commit check does not scan | YES (public wiki) |
| `docs/wiki/Home.md:44` "Evaluates actions at the editor boundary ... Code cannot be persuaded" | MISLEADING; the page states the save limit above it | Better, not required |
| `docs/wiki/Risk-Grading-and-Policies.md` L3 "Human (Overseer) approval required" | UNQUALIFIED | Better, not required |
| `FailSafe/extension/src/shared/components/InfoHint.ts:70,72` quarantined agents are "isolated ... until reviewed" | WRONG, in the package, but I found no caller that opens the panels showing it | Not required; file it |
| `docs/FEATURE_INDEX.md:85` (FX043) strict mode: "EnforcementEngine consumes it" | WRONG, internal; contradicts LD4 | Not required; fix with V3 |
| `CLAUDE.md:3`, `AGENTS.md:18`, `codex.md:3`, `.github/copilot-instructions.md:3` | WRONG, not shipped; the owner's files | Owner's choice; name all four |
| `docs/archive/qorelogic-zo/templates/ZO.md.tpl:4` | Archive | No |

Checked and correct: root `README.md`, `FailSafe/README.md`, README lines 29, 35, 111, 175, 215, 279 and 288-290, `PROCESS_GUIDE.md`, `COMPONENT_HELP.md` (its BLOCK row is advice), settings, mode picker, mode card, status bar, chat, VETO dialog, governance lessons, Sentinel glossary entry, `Architecture-Overview.md`, `Getting-Started.md`, `Contributing-Guide.md`, and the architecture view's own statement that it cannot block other writers.

### Does any new sentence understate real protection? No.

The agent block keeps "unless they pass through one of FailSafe's own gates". The ACP proxy, commit check and confirmed Console actions are covered by that or by "supported paths".

### Non-binding findings

- **N1.** The agent block says FailSafe "audits file changes after they are made". Sentinel does so only while it runs and only for watched file types. Low.
- **N2.** `docs/SHADOW_GENOME.md` #429, remediation: "corrects every text the audit listed and adds tests for the two that ship in source". Some rows were left on purpose, and three source files changed, all three tested. Low; an append-only record, so correct it in the next entry.
- **N3.** `docs/wiki/Governance-Modes.md`, Assist: "saves proceed with auto-generated intent". With no intent and an L2 file, the denial is reported before any intent is created. Older than this change. Low.
- **N4.** The plan does not say that the owner's answer leaves the correction out. Low; see Human oversight.
- **N5.** V1, V2 and V4 are the pattern that Shadow Genome #429 warns about: a replacement sentence not checked against the code. LD4 cites code for four facts; none of the three false sentences rests on one of them.
- Ledger #1215 to #1217: apart from the plan text they point to, I found no false statement.

### Conditions before merge

1. Fix V1 to V4, and the rows marked YES in the table.
2. Correct the plan (V5), including `CLAUDE.md` and Entry #587, and say what the owner's answer covers.
3. Check each replacement sentence against a named function before the next audit.
4. Re-run `/qor-audit` (iteration 3) on the new candidate.
5. Green hosted Full Test Suite on the final head.
6. The owner's word, or `human_oversight: absent`, for the correction.

### What was not run

- `npm test` in a real VS Code, Playwright, Windows and macOS runs, a VSIX build, `npm run test:node` in full.
- An installed-host save; the finding rests on the code and the probe.
- The hosted checks: the candidate is not pushed.
- `workspace_fragility_check`, `prose_test_lint` and the cycle-count check. This is the second audit of the plan, so three VETOs in a row are not possible yet.
- The text list comes from searches and reading; a phrasing nobody looked for can still remain.

### Disposition

VETO. Categories: `infrastructure-mismatch`, `specification-drift`. PR #757 stays merged and nothing needs a revert. The correction must not be merged as it is: it would replace old false sentences with new ones in the package and the wiki. Next: Governor amends the texts and the plan, then `/qor-audit` iteration 3. A Shadow Genome entry is due with the VETO record; this audit did not write it.
