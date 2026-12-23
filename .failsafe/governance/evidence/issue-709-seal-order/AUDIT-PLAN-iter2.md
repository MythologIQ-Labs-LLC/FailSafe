# AUDIT REPORT - plan-seal-709 (iteration 2)

**Tribunal Date**: 2026-12-23T04:52Z (UTC)
**Target**: `.failsafe/governance/plans/plan-seal-709.md`, sha256 `e714c9b602f0f4d1e921b023c227819acadd7c792fb34827d1869e8948f24cfd`
**Patch**: `/tmp/lanes/seal-709/iter2/full.patch`, sha256 `e06c992790b18d134f30b1120658e4badb5ad654bcf7551ae699e31864e240ba`
**Baseline**: `9736a2cc78548b2631885e54a22f2f2eb68f2b15`
**Risk Grade**: L2 (release tooling and release procedure; `scripts/` is not in the installed extension)
**Auditor**: a fresh-context AI subagent that wrote none of the plan, the patch or the first audit; no person reviewed it
**Human oversight**: none in this audit; the owner has not seen this report

## VERDICT: PASS

## Summary

The three binding findings of iteration 1 are closed at their cause. I followed the nine written steps myself for 6.0.13 to 6.1.0, without the author's scripts.
They lead from start to a tag on the right commit, and FailSafe's own checks pass on S and on M.
One corner is still open: after a direct push to main, a later records-only merge passes the check. It needs the break-glass path, and what is tagged is the sealed extension plus governance records.
I found nothing that blocks. The notes below are gaps in wording and one small hardening.

## Checks run (own clones under /tmp/judge/seal-709-i2/, own copy of qor-logic, no key, no push outside that folder, tags only there)

- Hashes match. The patch applies cleanly on the baseline and touches only the eight files that the plan names. Line counts are as stated (74, 187, 176).
- `tsc` clean. `releaseSeal`, `releaseGate`, `releaseGateVersions`: 23 pass, 0 fail. Mocha `release-gate.test.js`: 11 pass. Documentation and governance tests on the patched baseline: 202 pass.
- `npx eslint`: the test file has 6 warnings (require statements), no error. ESLint cannot parse the two `scripts/*.cjs` files, because the project configuration covers only `src`.
- Red proof: with today's `release-gate.cjs` and an empty library file all seven tests fail, started outside and inside the repository. All fourteen deliberate faults are caught (author's mutation list, run on my copy).
- Plan lints (iteration status, test, enumeration, grep, feature TDD): exit 0.
- Replay of real history: v6.0.13 M `26c1161a` passes; its S, R and H and both v6.0.12 tag commits are refused. The field wording was adapted, as the plan says.

### The nine steps, followed literally

- 1: the tool answers 6.1.0, exit 0; asked again on S it answers 6.2.0.
- 2: one changed line in `package.json`, two in `package-lock.json`.
- 3: I raised every row of the table. Then I left each document old in turn: for every row with a check, the named check notices it (index date by reading only). The three documents under "nothing", left old together, are noticed by no check, as the table says.
- 4: Step 4.7.5 exit 0. The plan is not in `git status`; `git add -f` is needed, as written. On S: preflight pass, currency 0 errors and 0 warnings, 223 tests pass.
- 5: the frozen `ssdf_tagger` refuses `governance`. The #699 tool, run at the commit before R with all its pins, gives the line (`PS.2.1`), exit 0; it refuses an invalid session id. `check-ledger-anchor.cjs` exit 0. `--sealed` refuses S and R.
- 6: K not made (owner's key).
- 7: M is refused before it is on `origin/main`. "main moved after S" was walked too: merge, step 3 checks (223 pass), new seal, new M passes.
- 8 and 9: a fresh full clone without `npm install`: `--sealed` passes and writes nothing; `--tag`, started from another folder, tags M. A second `--tag` fails and changes nothing. A CRLF checkout passes too.
- The checks of step 3 also pass on M (223).

### The earlier findings

- **V1 closed.** Case A (records-only merge after M) and case B (main merged into the sealed branch) are refused by `--sealed` or `--tag`. M itself still passes after main has moved on.
- **V2 closed.** The table is complete for what the checks see, and the checks are part of step 3.
- **V3 closed.** Step 4.7.5 repeated on a later day is refused, and the text says why. Step 7.4 names the #699 tool.
- N1 to N7 are taken over as the plan says.

### Claims about the frozen steps

Run on my copy: `seal_entry_check` finds no entry it can read; Step 7.8 checks 0 sessions; `seal_stage` fails on a new gate folder; `seal_artifacts --check` stops at `.claude/agents`; `dist_compile` changes the installed package; there is no `ci.yml`. All as written.

## Binding findings

None.

## Non-binding findings

- **N1 (low): a direct push to main, then a records-only pull request.** R is pushed straight to main (break-glass) and a governance-only branch is merged afterwards, for example the ledger record due within 24 hours. `--sealed` then prints "[PASS] HEAD is the merge commit of the sealed release", which is false, and `--tag` would tag that merge. The tree is the sealed extension plus governance records. The sentence "`--tag` refuses it" holds only for the pushed commit itself. Smallest fix: also refuse when the sealed commit is an ancestor of `HEAD^1` (checked: true in this corner, false for the real M), with one test; or name it under "What `--sealed` does not see".
- **N2: the checks of step 3 need a compiled extension.** In a clone without `out/`, three governance test files fail with only "test failed" in the summary. Add "after `npm ci` and `npm run compile`".
- **N3: step 1 does not say `git fetch --tags origin`.** The tool trusts the local tags. The README of the tool says it; one mention in step 1 would do.
- **N4: step 7 does not mention the ledger.** When main moved, `docs/META_LEDGER.md` conflicts, and the release entries have to be appended again after main's. This repository does that often; half a sentence helps a newcomer.
- **N5: the list of what frozen steps change after S leaves out `.qor/intent-lock/`.** `seal_stage` force-adds the session's intent-lock files. Committed at R they are not governance paths, and `--sealed` refuses. The rule "governance paths only" covers it.
- **N6: "All other steps stay" includes two that cannot pass here,** as in every earlier seal: `substantiate_gates` (looks for the skill source) and `publication_boundary_lint` (840 older findings). `current_phase_plan_path` also refuses a `release/` branch, so the plan path is given by hand. Not caused by this plan.
- **N7: "the full list was rehearsed ... on four different UTC days"** means simulated clocks, and the gate files and the audit were not real. The plan says so; the document should say "simulated".
- **N8: `.agents/skills/qor-substantiate`** has its own tag prompt right after the seal and other step numbers. The new line in `AGENTS.md` covers it; the document names only `/qor-repo-release` copies.

## Conditions for the implementation

1. Exactly this patch is applied, apart from backlog numbers and merging changelog, index and backlog lines with other lanes. Taking up a note changes the patch and needs a new look at that change.
2. Ledger entries (PLAN, GATE TRIBUNAL, IMPLEMENT) are written at integration.
3. PR #764 is merged first, as the plan says.

## Not run

Hosted CI, the full test suite, a package build, PowerShell scripts, Windows itself (CRLF checkout only), the G4 checkpoint and its release verification, the rule suite, the gate files of a real session. `validate-vsix.cjs --source-only` stops on S at "approved public key missing", as the plan says (#732).

## Disposition

PASS, iteration 2. The patch may go to implementation unchanged. Nothing was implemented, sealed, posted, pushed or tagged in a shared repository.
