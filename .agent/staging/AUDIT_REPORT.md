# AUDIT REPORT

**Tribunal Date**: 2026-11-30T19:00:00Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 15, sha256 b8f24b09b37809ab37d77d716091db89cd7bf2dd7e69bd3e241f7027605c94c0)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter15.json` (`iteration` 15, `source_revision` 01f41638, `supersedes_plan_sha256` 86d9a4f6... = iteration 14). The working-tree `plan.json` is byte-identical to `plan-iter15.json` (uncommitted).
**Baseline**: protected `main@938ed119`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `01f41638`.
**Session**: `2026-11-29T1625-7fd869`, passed explicitly everywhere. `session_id()` was not called, and `.qor/session/current` stayed unchanged throughout.
**Prior**: iteration 14 VETO V64 (Entry #1035, `AUDIT-PR1-PLAN-iter14.md`, SG #373).
**Owner decisions**: 1-16 are not reopened.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` returned `option_b_required: true` (high-citation-surface), and this dispatch is the Option B review. The Codex plugin is unavailable, so the audit is solo. A `codex-plugin` shortfall was emitted (76802954...).

---

## VERDICT: VETO

---

### Executive Summary

Owner decision 16 is recorded word for word, and most of the new LD21 clone text implements it faithfully. Hyper-V was inspected read-only and agrees with the plan: `ggcore-qual` has zero adapters, no GPU partition, Secure Boot on, and a `toolchains` checkpoint dated 2026-11-23 whose parent is `fresh-os`. Three defects remain:

- LD21 still contains the exact sentence V64 cited (V65).
- The plan reassigns decision 16's credential step from the agent to the owner. It does so in an annotation directly under the owner's quoted words, which say otherwise (V66).
- The clone procedure as written does not produce a VM named `failsafe-qual` in a FailSafe folder. Until a rename that the plan never specifies, it leaves two VMs named `ggcore-qual` (V67).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact (explicit session) | found, valid |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` false |
| 0.5 escalation | `check` None; `check_session_total` None. Owner override 925402bb (2026-11-30) declined the session-total escalation. Noted, not re-escalated. |
| 0.6 lints | test, enumeration, text-consistency, delivery-branch, signature-widening, data-round-trip, feature-TDD and gate-schema-freeze are clean. `plan_grep_lint` gives 16 WARN (same set as iteration 14). `ci_coverage_lint` gives 1 pre-existing WARN (semgrep). |
| Prompt injection | rc 0; the pre-existing `<script` code-span WARNs in META_LEDGER |
| Version applicability | SKIP (no pyproject.toml; same as #1035) |

### Diff scope

`diff pr1-plan-iter14.md <plan>` touches only these lines:

- the iteration number
- the V56 disposition (N96 citation)
- the new iteration-14 history block (V64 and the notes)
- decision 16 (new)
- LD21
- the CI Commands `test:node` line (N98)

No test, Razor, workflow, source or dependency decision changed. The gate's `phases`, `terms`, `boundaries`, `feature_inventory_touches` and `ci_commands` are unchanged from `plan-iter14.json`; only the hash, iteration, timestamp and provenance fields differ. The Security, OWASP, Ghost UI, Razor, Dependency, Macro, Orphan, Test Functionality and Feature Test results carried by #1027 still apply.

### Hyper-V verification (read-only: Get-VM, Get-VMSnapshot, adapter, firmware and disk queries; no VM was started, stopped, exported, imported, checkpointed or connected)

- **The source VM** `ggcore-qual` is Running, Gen 2, Standard checkpoints, Secure Boot On, 0 network adapters and 0 GPU partition adapters. It has two disks: OS and data.
- **The `toolchains` checkpoint** (2026-11-23 14:40, parent `fresh-os` 13:49) references the OS and data differencing disks that sit below the running VM's current differencing disks. The export reads the base disks plus those checkpoint disks (about 35 GiB of OS and a few GiB of data). It does not read the running VM's current 151 GiB data differencing disk. Hyper-V supports exporting a checkpoint while the VM runs, and the checkpoint's disks are already read-only parents. The plan's "only reads" claim is therefore consistent with the disk layout, but it carries no upstream citation (see V67).
- **Import-VM -Copy -GenerateNewId** registers an independent VM with a new VMId and copies of the files. The export of a checkpoint carries that point-in-time state without the source's checkpoint tree. However, `Import-VM` has no name parameter: the imported VM keeps the exported name, `ggcore-qual`. Without `-VirtualMachinePath`, `-VhdDestinationPath`, `-SnapshotFilePath` and `-SmartPagingFilePath`, `-Copy` places the files in the host's default Hyper-V locations, not "a new FailSafe folder" (V67).
- **Credentials**: a DPAPI credential file for the source VM exists in the operator's credential directory. A byte copy of that file to a `failsafe-qual` file decrypts for the same Windows user on the same host, and the copy can be made without decrypting it.
- **Air gap**: the plan keeps zero adapters, requires removing any imported adapter with the VM off, and requires `Connect-QualVm.ps1` on every connection. This is consistent with the skill.
- **Licence**: the plan records `slmgr /dli` with expiry, and an uncovered run leaves D4 unmet. This is consistent with the skill.

### N96-N99 dispositions

- **N96**: the citation was added to LD21 and to the V56 disposition. The V59 disposition (history) still cites only SEAL-PR1. Accepted as history.
- **N97**: the plan makes no signature claim for `tar`. Verified.
- **N98**: the plan's CI Commands now include the host's `test:node`. The gate's `ci_commands` were not updated: they still say "npm run test:node on the LD21 VM" (N101).
- **N99**: the Code Integrity window and the block rule now include the host's Node 22 `npm ci`. Verified.
- **N100**: no change. Verified.

---

## Grounds

### V65 - specification-drift: LD21 still contains the sentence V64 cited, and it contradicts decision 16

LD21 still says: "The VM is the one the owner designates for FailSafe (offered 2026-11-30: ...); its name, checkpoint, edition, licence state and Code Integrity state are recorded on a FailSafe VM card before use, **and an existing project's VM is used only from a checkpoint the owner names, with its own checkpoints left intact.**" This is the V64 text, unchanged. It still permits using another project's VM in place, which the skill forbids ("Never list, start, sign in to, stage into or clean up another project's VM"). It also contradicts the new LD21 text earlier in the same paragraph (`failsafe-qual` is a copy; `ggcore-qual` is never started or staged into). The V64 disposition claims closure that the plan text does not deliver.

**Required next action:** Governor: delete or replace that sentence so that LD21 names `failsafe-qual` (decision 16) as the only evidence VM and keeps one VM-card requirement. Then re-run `/qor-audit`.

### V66 - specification-drift: the plan reassigns decision 16's credential step against the owner's quoted words

Decision 16 quotes the owner: "**You** copy its saved credential to a failsafe-qual credential file". The plan's annotation directly below says "The credential copy is the owner's own step". LD21 says "the owner saves a separate DPAPI credential file for `failsafe-qual`". "Saves" suggests a fresh `Get-Credential` entry, which is a different act from copying the file. The owner's words do not conflict with the skill: copying the DPAPI-encrypted file byte for byte does not choose, type or read the password, and the agent already loads such files through `Connect-QualVm.ps1`. Moving the step to the owner rewrites an owner decision without the owner's consent (the V56 pattern).

**Required next action:** Governor: restate LD21 and the decision-16 annotation as the owner worded them. The agent byte-copies the source VM's DPAPI credential file to a `failsafe-qual` file, records equal sha256 values for both files, never decrypts or prints it outside `Connect-QualVm.ps1`, and leaves the source file unchanged. Alternatively, record a new owner answer that reassigns the step. Then re-run `/qor-audit`.

### V67 - infrastructure-mismatch: the clone procedure does not produce the VM it names, and the "only reads" claim is uncited

The plan names only `Export-VMSnapshot` and `Import-VM -Copy -GenerateNewId` "into a new FailSafe folder":

1. `Import-VM` cannot set a name, so the import creates a second VM named `ggcore-qual`. No `Rename-VM` step is given, and nothing says to address the clone by VMId. Until a rename happens, any by-name operation (`-VMName ggcore-qual`, `Connect-QualVm.ps1`, adapter removal, checkpoint) also matches the running source VM. That breaks the "untouched" guarantee LD21 makes.
2. Without explicit destination paths, `-Copy` writes to the host defaults, not a FailSafe folder.
3. "The export only reads that checkpoint" is a behavioral-semantics claim with no citation (Infrastructure Alignment, SG-006/SG-010).

**Required next action:** Governor: in LD21, give the import's explicit destination parameters (a FailSafe folder) and capture the returned VM object. Rename the clone to `failsafe-qual` by VMId before any other operation, and confirm that the name is unique before every by-name use. State where the export folder lives and when it is deleted. Cite Microsoft's documentation for `Export-VMSnapshot` and `Import-VM` (including the live export of a checkpoint), or the measured disk layout, for the read-only claim. Then re-run `/qor-audit`.

---

## Notes (non-blocking)

- **N101**: the gate `plan-iter15.json` `ci_commands` were not updated for N98. It still lists "npm run test:node on the LD21 VM" with no host run, and the build line names no host.
- **N102**: the clone carries `ggcore-qual`'s data disk as of `toolchains` (another project's staged content). The VM card's inventory should cover the data disk as well as the OS toolchains.
- **N103**: `Export-VMSnapshot` addresses another project's VM. The skill does not list export among the forbidden acts, and decision 16 authorizes it explicitly. Noted, not a ground.
- **N104**: `fresh-os` dates from 2026-11-23. Under Server evaluation media, the offline activation grace may be nearly spent once the guest clock syncs. The skill's rearm path (rearm after a checkpoint) is not mentioned, and LD21's "D4 not met" rule covers the outcome.
- **N105**: `plan_grep_lint` gives the same 16 WARNs as iteration 14.

## Documentation Drift

Non-VETO advisory. `render_drift_section` on the iteration-15 gate reports: "Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md." This is expected until the LD20 entries land, and the seal blocks on it.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. `/qor-implement` is not authorized for iteration 15. The Governor amends LD21 and the decision-16 annotation for V65-V67, then re-runs `/qor-audit` as iteration 16. The Judge did not edit any plan, glossary, workflow or source file, and made no commit, push or dispatch.
