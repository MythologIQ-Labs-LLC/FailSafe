# AUDIT REPORT - lane theme-601, plan iteration 1

**Tribunal Date**: 2026-12-23T01:46Z (UTC)
**Target**: `.failsafe/governance/plans/plan-theme-601.md`
**Target sha256**: a22651f9e0195991af61e8fd311d1b2cf94d8dd196abf1e0e863ede97386eb94
**Proposed patch sha256**: 197b62e623dbc1d499729ec4434864910b50a493d9c9629e7ea37340afdf7416
**Baseline**: main@fad6546e (same tree as 1aa2466f, checked: empty diff)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent; it wrote none of the plan. No person reviewed this report.
**Human oversight**: none in this step; the owner keeps the release decision.

## VERDICT: VETO

## Summary

The theme fault is real and the proposed rule fixes its cause. No event order was found in which a
user's saved choice is lost. The veto is about the settings text. The Configuration Reference
corrects three names, but a user who then sets two of them still gets nothing, because FailSafe
writes a sentinel.yaml at activation that overrides them, and the page does not say so. The plan's
closed list of five settings without effect misses two in the same tables. One sentence about what
a user notices is untrue, and three claims about the theme rule are too strong.
All four are text corrections. The theme code can stay as it is.

## Checks run (own copy, /tmp/judge/theme-601)

- Today: the 4 new theme tests fail, 13 pass; the 6 new doc and message tests fail.
- With the patch: 17 of 17 theme tests, 151 of 151 in src/test/docs, race.mjs 0 wrong.
- attack.mjs: 11 further event orders, on today's module and on the proposed one.
- auth.cjs: two changes against the real ConsoleThemeAuthority.
- dead-settings.cjs (author's): ragEnabled has no effect, confirmed.
- more-dead.cjs: sentinel.enabled=false and feedback.outputDir with the compiled code.
- seeded.cjs: ConfigManager before and after ensureDirectoryStructure.
- Mutations of the wiki test: wrong name, wrong group, CRLF, cell spacing.
- Every changed sentence read against the code. Right: ragEnabled (four places), the three Genesis
  settings, sseEnabled, sarif.enabled, autoInstallGit, emitGovernanceSidecar, console.theme,
  the education rows, indexPath, the four defaults, the seeded mode and model, the start-up message.
- plan_iteration_status_lint, plan_test_lint, plan_enumeration_lint, plan_grep_lint and
  plan_feature_tdd_lint: no finding.
- Limits: theme-sync.js 203 lines, theme-sync.test.ts 241, the new tests 82 and 32. Functions,
  nesting and ternaries are within the limits. main.ts stays at 506 lines (it was over before).

## Binding findings

### B1 (medium) The corrected settings still do nothing in an activated workspace, and the page does not say so

ConfigManager.getConfig reads `sentinel.yaml ?? VS Code setting`. bootstrapQorLogic.ts:55 calls
ensureDirectoryStructure before the ledger is opened, and that seeds sentinel.yaml with ledgerPath,
strictMode, l3SLA, sentinel mode and localModel, the Genesis values and outputDir. Run with
l3SLA 999, a custom ledgerPath, mode llm-assisted and model mymodel:

    before seeding: 999, x/my.db, llm-assisted, mymodel
    after seeding:  120, .failsafe/ledger/soa_ledger.db, hybrid, phi3:mini

The extension README says that the file overrides settings. The Configuration Reference does not.
Phase 2 exists so that a setting copied from that page works, so this is the point of the change.
Smallest fix: one sentence in Configuration-Reference.md under "VS Code Settings": FailSafe creates
`.failsafe/config/sentinel.yaml` at activation, a value in it overrides the VS Code setting of the
same name, and it starts with mode hybrid and model phi3:mini. Exempt ollamaEndpoint, which has its
own rule in its row. The l3SLA examples in Risk-Grading-and-Policies.md and
Troubleshooting-and-FAQ.md have the same gap: fix them or name them as a leftover.

### B2 (medium) LD6 is not complete

LD4 says every registered name was compared with the source, and LD6 and the boundaries speak of
"the five settings". Two more rows of the edited tables promise an effect the code does not have:

- `sentinel.enabled` ("Enable Sentinel monitoring daemon"): no code reads the value to decide
  whether to start. bootstrapSentinel.ts:75 starts the daemon always. Run with false: the daemon is
  running and watching. A change of the setting only writes or removes `.claude/hooks/disabled`
  (bootstrapStartupChecks.ts).
- `feedback.outputDir` ("Directory for session feedback reports"): FailSafe creates that folder,
  but FeedbackManager.ts:56 always writes to `.failsafe/feedback`.

Marking the neighbours "Has no effect" makes these two rows read as checked.
Smallest fix: correct both rows in the wiki and in the README to what the code does, add both to
LD6, to the boundary on package.json and to the backlog entry, and correct FX037 and FX046 in
docs/FEATURE_INDEX.md, which name SentinelDaemon and FeedbackManager as consumers. No code change.

### B3 (low, blocks because the plan gives it as the changelog text) The note on the old browser theme is untrue

"When the first read of a page is outdated, an old browser theme is moved at the next page load
instead." Normally the read is outdated because somebody has just chosen a theme. The choice is then
explicit, and the next load removes the old copy without moving it (attack F: no request, aurora
stays, old copy gone). That is the right behaviour; the sentence is wrong.
Smallest fix: "... is dealt with at the next page load: removed if a theme has been chosen since,
moved otherwise."

### B4 (low, blocks as a claim) LD3, D1 and the limitations claim more than the rule gives

- LD3 says LD2 has no case in which the new host's answer is refused. It has one: a read is sent, a
  last broadcast of the old host arrives, the new host answers the read. Today aurora is shown, with
  the change crimson stays until the re-read after the reconnect (attack A, A2). It heals itself.
- D1 says a page "never" replaces what the new host has said with an earlier request's answer.
  ConsoleThemeRoute answers with the requested theme and the current revision. If two tabs' writes
  land together, the page gets crimson at revision 1 after aurora at revision 1 and accepts it
  (attack D, reproduced with the real authority). This is today's behaviour and is on the host side,
  which the plan excludes, but D1 may not deny it.
Smallest fix: drop "LD2 has no such case", limit D1 to two different hosts, and add both cases to
the limitations. No code change is asked for.

## Non-binding findings

- N1 (low) The wiki test sees a wrong name only if its second part is a registered group.
  `failsafe.qorLogic.ledgerPath` or `failsafe.qor.l3SLA` in any page but the reference passes. Today's
  fault was caught only because `qorlogic.pythonPath`, which is deprecated, still exists. Compare
  groups without case and add `qor`, or rename the test to what it checks. Otherwise it is strict
  without being brittle: CRLF and cell spacing pass, a wrong name or default fails.
- N2 (low) LD7 says the message also shows "when Sentinel is off". No setting turns it off (B2);
  say "also when Sentinel failed to start".
- N3 (low) An old browser theme can still be moved over a choice made in another tab between the
  read and the post (attack G). As today, and needs a host-side check. Name it as a leftover.
- N4 (low) The changelog, backlog and index lines are not in the patch, so they were not checked.
  Put the exact lines in the next iteration.

## Attack results on the user's own choice

A post pending across a restart that fails reports a network error and changes nothing. A choice the
old host saved late shows the new host's theme first, then the saved choice, as soon as the new host
sees the setting change; it is not lost. A broadcast before the first read, a failing read, a
reconnect to the same host and an early request answered with a newer revision all end on the right
theme. No check, refusal or key rule is weakened: a 401 still forgets the key.

## Conditions for the implementation

- Ledger entries, backlog numbers and the session seal at integration, as the plan states.
- The hosted Full Test Suite green on the final head.
- A new audit covers the changed sentences only, plus N4's lines.

## Not run

The full test suite, the browser tests, an installed VS Code, Windows. How a browser retries a
request on a dropped connection was reasoned about, not tested.

## Disposition

VETO. Return to the author for text corrections B1 to B4. Phase 1's code and tests need no change.
