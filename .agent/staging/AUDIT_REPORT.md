# AUDIT REPORT

**Tribunal Date**: 2026-11-30T18:53:09Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 14, sha256 86d9a4f65a910fbfb07d2ae8a863e0ed61de9483dd3cb847187e45017c247a7a)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter14.json` (`iteration` 14, `source_revision` dc5ebe28, `supersedes_plan_sha256` d5bf61d8... = iteration 13). The working-tree `plan.json` is the iteration-14 gate (uncommitted).
**Baseline**: protected `main@938ed119`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `dc5ebe28`.
**Session**: `2026-11-29T1625-7fd869`, passed explicitly everywhere; `session_id()` was not called and `.qor/session/current` was unchanged throughout.
**Prior**: iteration 13 VETO V59-V60 (Entry #1033, `AUDIT-PR1-PLAN-iter13.md`, SG #371).
**Owner decisions**: 1-15 are not reopened.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score`: `option_b_required: true` (high-citation-surface); this dispatch is the Option B review. Codex plugin unavailable, so solo; `codex-plugin` shortfall emitted (ff7e5ef4...).

---

## VERDICT: VETO

---

### Executive Summary

V59 and V60 are closed. The measured Smart App Control fact is true: the Judge re-traced the helpers and re-queried the host. But iteration 14 also adds a sentence on designating the LD21 VM. That sentence lets the evidence run in another project's existing VM, which the `offline-hyperv-qual-vm` skill forbids. The same LD21 says the VM is FailSafe-owned, created by the skill and has its OS installed by the owner, so the sentence also contradicts LD21. And it does not protect the other project's VM state (V64).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact (explicit session) | found, valid |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` false |
| 0.5 escalation | `check` None; `check_session_total` None. The owner declined the session-total escalation on 2026-11-30 (override 925402bb..., docs/PROCESS_SHADOW_GENOME.md). Noted, not re-escalated. |
| 0.6 lints | test, enumeration, text-consistency, delivery-branch, signature-widening, data-round-trip, feature-TDD and gate-schema-freeze clean. `plan_grep_lint` 16 WARN (same set as iteration 13). `ci_coverage_lint` 1 pre-existing WARN (semgrep). |
| Prompt injection | rc 0; 4 pre-existing `<script` code-span WARNs in META_LEDGER |
| Version applicability | SKIP (no pyproject.toml; same as #1033) |

### Diff scope

`diff pr1-plan-iter13.md <plan>` touches only these lines: the iteration number, the header citation of the program plan, the V56 disposition, the new iteration-13 history block, decision 15's label, LD21 and the real-artifact checks line. No test, Razor, workflow, source or dependency decision changed. The Security, OWASP, Ghost UI, Razor, Dependency, Macro, Orphan, Test Functionality and Feature Test results carried by #1027 still apply.

### V59 verification (measured)

- `package-target.cjs:92` spawns `npx.cmd @vscode/vsce package`. vsce runs `vscode:prepublish` -> `build:package` (`package.json:817-818`) -> `bundle.cjs:1` `require("esbuild")`. `node_modules/@esbuild/win32-x64/esbuild.exe` is **NotSigned**.
- `validate-vsix.cjs:136-147` uses `unzip` when `canRun("unzip")` succeeds, otherwise `tar`. On this host's PATH, `unzip` resolves to Git's `usr\bin\unzip.exe` (NotSigned), so the plan's description is accurate.
- `VerifiedAndReputablePolicyState` = 1. Code Integrity Operational log, read only: 423 events with IDs 3033/3076/3077 since 2026-11-24, **0** naming esbuild or unzip. SEAL-PR1 "Local real artifact at HEAD" records that the host build and validation passed. The claim "measured under enforcement, let them run" therefore holds.
- The rule that a host block leaves D4 unmet is consistent with D4, which requires the VSIX "built and validated on the development host", and with decision 14. V59 is closed (see N96 and N97).

### V60 verification

The real-artifact checks line now gives a host for each step: the development host builds, validates, makes the reproduction build and runs the linux-x64 path, and the LD21 VM runs the probe after the sha256 check and `test:node`. This matches LD21, D4 and the CI Commands, and nothing contradicts it. V60 is closed (see N98).

### Notes N82-N90 dispositions

- N85: Node 22 by pinned URL and sha256; the host has Node v24.19.0, confirmed. The guest runs `npm run compile` before `test:node`.
- N86: the first build's VSIX is staged.
- N88: the header cites program plan iteration 9, sha 6e5fca44..., equal to Entry #1034.
- N84: decision 15 is now labelled a restatement.

All of these are verified.

---

## Grounds

### V64 - specification-drift: LD21's VM-designation sentence contradicts the offline-hyperv-qual-vm skill and LD21 itself, and does not protect another project's VM state

LD21 (line 171) adds: "an existing project's VM is used only from a checkpoint the owner names, with its own checkpoints left intact." Problems:

1. **The skill forbids it.** Under "Ownership and scope" the skill says: "Never list, start, sign in to, stage into or clean up another project's VM". Its scope line also excludes "VMs owned by another project". The sentence permits all of those actions on a VM that stays another project's VM. LD21 itself says the VM is operated "per the `offline-hyperv-qual-vm` skill".
2. **It contradicts LD21.** The same LD21 requires a "FailSafe-owned" VM "created and operated per the skill", where "the owner installs the OS". A reused VM was not created by `New-OfflineQualVm.ps1`, did not get a fresh-OS install, and may carry a network adapter, a GPU partition adapter, or pre-staged interpreters and tools. Pre-staged tools would undermine the trusted-Python and air-gap premises. The VM card records name, checkpoint, edition, licence and Code Integrity state, but no inventory of what is already installed and no adapter check.
3. **It is not safe for the other project.** Applying a named checkpoint discards that VM's current state. Signing in, staging files and running the suite add state. "Its own checkpoints left intact" protects neither.

No VM has been designated yet. The owner only offered VMs.

**Required next action:** Governor: amend LD21 so the evidence VM is FailSafe-owned before first use. It must be either a new VM per the skill, or a VM the owner explicitly reassigns to FailSafe or copies for FailSafe from a checkpoint the owner names. In every case the other project's VM is never started, reverted, signed into, staged into or checkpointed. For a VM that was not freshly created, state which of the skill's creation conditions are verified and recorded on the VM card: Gen 2, zero adapters, no GPU partition, Secure Boot, an inventory of installed toolchains, licence state, and a baseline checkpoint before staging. Make the "owner installs the OS" clause consistent with that. Then re-run `/qor-audit`.

---

## Notes (non-blocking)

- **N96** The parenthetical "(no Code Integrity event 3077 for either; the host build and validation passed, `SEAL-PR1.md`)" and line 103 attribute the measurement to SEAL-PR1. SEAL-PR1 records only that the build and validation passed and the policy state. The absence of 3077 events was measured by the iteration-13 audit (V59) and re-measured here. The fact is true, but the citation is incomplete.
- **N97** The `tar` fallback is not Microsoft's on this host. `tar` resolves first to Git's `usr\bin\tar.exe`, which is NotSigned. The iteration-13 report called it Microsoft-signed, which is wrong for this PATH. The plan does not claim it is signed.
- **N98** LD21 records the host's own probe **and** `test:node` results. The CI Commands list only the host probe. The gate's `ci_commands` build line names no host. These are minor label gaps.
- **N99** The host `npm ci` under Node 22, done for the staged `node_modules`, is also a host step under Smart App Control. LD21's block rule and Code Integrity event window cover only build and validation.
- **N100** `plan_grep_lint`: the same 16 WARNs as iteration 13; the new citations were verified in #1033.

## Documentation Drift

Non-VETO advisory. `render_drift_section` on the iteration-14 gate reports: "Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md." This is expected until the LD20 entries land, and the seal blocks on it.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. `/qor-implement` is not authorized for iteration 14. The Governor amends LD21 for V64 and re-runs `/qor-audit` as iteration 15. The Judge did not edit any plan, glossary, workflow or source file, and made no commit, push or dispatch.
