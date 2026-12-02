# AUDIT REPORT

**Tribunal Date**: 2026-12-02T01:59:54Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 21, sha256 aad04b9907a056cb074af966803d92be36f3f3d734df2cd54551fc606b7cfbdf)
**Plan binding**: plan committed at `964bea88`; gate `.qor/gates/2026-11-29T1625-7fd869/plan-iter21.json` byte-identical to `plan.json`, `plan_sha256` equal to the file, `supersedes_plan_sha256` equal to iteration 20 (`pr1-plan-iter20.md` hashes to 965d20d8..., equal to the plan at `4ef33b03`).
**Session**: `2026-11-29T1625-7fd869`, passed explicitly. `session_id()` was not called; `.qor/session/current` unchanged.
**Prior**: iteration 20 PASS (Entry #1045, `AUDIT-PR1-PLAN-iter20.md`).
**Owner decisions**: 1-19 not reopened.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, fresh-context subagent that did not write the plan. `audit_risk_score`: `option_b_required: true` (high-citation-surface); this dispatch is the Option B review. Codex is not installed on this host: solo audit, `codex-plugin` shortfall emitted (17ef5341...). The owner's GitHub Codex PR reviewer is to be requested on PR #740 at the final head.
**Step 0.5**: `check` None; `check_session_total` fired (session-total, count 4); owner override 925402bb declines it; not re-escalated.
**Lints**: governance-health no non-OK finding; `plan_iteration_status_lint` 0; prompt-injection canaries exit 0 (four pre-existing `<script` code-span WARNs in META_LEDGER, none in the plan); `plan_text_consistency_lint` 0.

---

## VERDICT: VETO

---

### Executive Summary

The diff against iteration 20 is what the history paragraph says, except that it leaves one normative line unchanged (V82). The reused CI evidence checks out under independent verification. Its sufficiency argument has a gap, though. LD22 treats "no change under `FailSafe/`, `.github/` or `tools/`" as proof that `test:node` at `39042745` still holds at the candidate. But `test:node` contains suites that read tracked governance documents, and LD22 explicitly allows those documents to change (V81). Both grounds are plan-text and can be fixed without the VM, credentials or new infrastructure.

### Independent verification (claims re-derived, not taken from the plan)

- **Code identity**: `39042745` is an ancestor of HEAD; `git diff --name-only 39042745 HEAD` lists 140 paths across 34 commits. Outside `.failsafe/`, `.qor/`, `.agent/` and the four governance docs, the only paths are `docs/ARCHITECTURE_PLAN.md` and `qor/references/glossary.md`. There are 0 paths under `FailSafe/`, `.github/` or `tools/`, and `runtime-lock.json` is unchanged. `ee1c681f` is also code-identical to `39042745`.
- **Run 46471074706**: `Native VSIX Platform Qualification`, `workflow_dispatch`, head `39042745af3e...`, success, 9 of 9 jobs. The full log has 104 `[PASS] step` probe lines, which is 8 legs x 13, with 0 `[FAIL]`. win32-x64 and win32-arm64 each show 13/13. The eight `Embedded runtime <target>: manifest <sha256>` lines equal the lock's eight `manifestSha256` values exactly; win32-x64 is `dda0dcc4...`.
- **Run 46471074112**: `PR Full Test`, `pull_request`, head `39042745af3e...`, success. It ran `test:all` (lint, runner-coverage, citation-parity, vscode-test 6251 passing, `test:node`, UI). `test:node` gave `# tests 1281`, `# pass 1246`, `# fail 0`, `# skipped 35`. The UI suite reported 264 passed. T1.22 and T1.24 passed in vscode-test, and `ok 756 - T1.25 ...` passed in `test:node`.
- **LD21**: marked superseded. No D4 clause, Real-artifact line or CI Command depends on the VM or a credential, apart from V82. Decision 19's text matches the owner's directive as quoted.
- **Gate `ci_commands`**: 11 entries, equal one-for-one to the plan's CI Commands section.
- **Unchanged**: no workflow, source or lock changes, so the release block (`release.yml`), signing (decision 8, release-integration plan), offline behaviour and the runtime manifest identity are all untouched. The commit `964bea88` touches only the plan, `pr1-plan-iter20.md` and the gate-writer script.

### Grounds

**V81 (coverage-gap; Plan-text)**: D4 says "`npm run test:node` passes with 0 failures ... met by the LD22 evidence at code identical to the candidate (run 46471074112)". LD22 defines code identity so that it lets `docs/ARCHITECTURE_PLAN.md`, `qor/references/glossary.md`, `.failsafe/`, `.agent/`, `docs/PROCESS_SHADOW_GENOME.md` and `docs/GOVERNANCE_INDEX.md` change. `test:node`, however, includes repository-content suites that read those files:

- `src/test/docs/pro-retirement.test.cjs` scans every `git ls-files` path. `.agent/`, `docs/ARCHITECTURE_PLAN.md`, `docs/PROCESS_SHADOW_GENOME.md` and the glossary are not exempt from its historical list; `ARCHITECTURE_PLAN.md` is only line-scoped. It ran in 46471074112 as `ok 38`.
- The governance-index census and FX939 suites read `docs/GOVERNANCE_INDEX.md` (`ok 122`, `ok 123`).

Those inputs have changed since `39042745` and will keep changing through the seal. So run 46471074112 does not establish `test:node` at the candidate. The plan also leaves the gap open: it labels the development host's `test:node` "the Smart App Control result ... not as D4 failures", and it describes the exact-head CI run only as confirming "the same code".

**Remediation**: Governor amends D4 (and LD22) so that `test:node` at the sealed head is bound. Either option works:
- (a) the exact-head `pr-full-test.yml` `test:all` success, before the seal, or
- (b) the development host's `test:node` at the sealed head, with no failure other than the two named Smart App Control cases (`pythonResolution.adversarial` T13 (g) and its LD20 wrapper).

Both runs are already in the CI Commands. This needs no new environment.

**V82 (specification-drift; Plan-text)**: the plan's own `**boundaries**` limitations (line 19, unchanged from iteration 20) still say "the local real-runtime evidence on Windows comes from the offline qualification VM, because the development host enforces Smart App Control (LD21)". This contradicts LD22, decision 19 and the gate's `boundaries.limitations`, which now names reuse under LD22. The history paragraph's list of restated sections omits the boundaries.

**Remediation**: Governor restates that limitation to cite LD22 and the reused runs. The plan header and the gate must then agree.

### Notes

- **N146**: D4's last clause and the CI Commands still require the owner-dispatched qualification run "at the PR head". Run 46471074706 is at `39042745`, not at the head. State whether LD22's code identity satisfies this clause, so the seal does not demand a new dispatch.
- **N147**: LD22 (3) cites a development-host build at `ee1c681f` under Node v22.23.5 (two builds, `dda0dcc4...`, no 3033/3076/3077). The only record the Judge found is the plan's own iteration-17 history line; no evidence file or ledger entry holds it. The seal's head build under the CI Commands will supply the record. Cite it, or drop "under Node v22.23.5".
- **N148**: exact-artifact qualification. The Windows probe ran on VSIXs that run 46471074706 built at `39042745`, not on the development-host VSIX. The two match by runtime manifest digest (`dda0dcc4...`, the lock), not by VSIX sha256. The probe tests the runtime, which the digest binds, so this is consistent. Release-time exact-artifact qualification stays in the release-integration plan and the release block, which are unchanged.
- **N149**: the reused `test:node` ran on ubuntu, where 35 cases skip, including the win32-only ones. Decision 19 accepts this. The development host's Windows run at code-identical `ee1c681f`-era heads (1268 pass, 2 SAC failures, `SEAL-PR1.md`) is the only Windows `test:node` record.

### Required next action

Governor: amend the plan text for V81 and V82, then re-run `/qor-audit` as iteration 22.
