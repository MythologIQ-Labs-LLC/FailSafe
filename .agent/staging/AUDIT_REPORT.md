# AUDIT REPORT

**Tribunal Date**: 2026-11-30T18:40:00Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 12, sha256 6c58ca2b5be712850815197dcf722aaadeee108ba828ab88dde6f7f24e178a9e)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter12.json`, which is JSON-identical to the working-tree `plan.json`. The gate records `iteration` 12, `source_revision` 9e94a7bb (HEAD), `doc_tier` standard and `supersedes_plan_sha256` c1a5893e... (iteration 11). The preserved copy `pr1-plan-iter11.md` is byte-identical to the plan at 6354d9a2 and hashes to c1a5893e.
**Baseline**: protected `main@938ed119`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `9e94a7bb`.
**Session**: `2026-11-29T1625-7fd869` (see N72).
**Prior**: iteration 11 PASS (Entry #1027), implemented (Entry #1028); substantiation VETO S1-S3 (Entry #1030, `SEAL-PR1.md`, SG #368). Program plan iteration 8 VETO V52-V55 (Entry #1031, SG #369).
**Owner decisions under audit**: 14 (local Windows evidence on an offline Hyper-V qualification VM) and 15 (doc_tier standard, three glossary entries, system-tier gap reported as drift). Neither is reopened. The audit checks whether the plan implements them correctly and safely.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface); this dispatch is the Option B review. Codex plugin unavailable: solo mode, `codex-plugin` shortfall emitted (bfabddd0...).
**Tooling**: qor-logic 0.176.1 (`python -m qor...`), `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.

---

## VERDICT: VETO

---

### Executive Summary

The tier change and the glossary approach work mechanically. The Judge re-ran seal Step 4.7 on the unmodified iteration-12 gate, with the candidate entries appended to a temporary glossary copy. `standard` passes. Without the entries it fails on S2, and `system` fails on S1 with or without them. The system-tier facts are true, and LD21 follows the offline-VM skill on air gap, credentials, hash staging and no guest fetch. LD21 also says "Until the VM exists, D4 is not met."

Three grounds remain:

- **V56.** LD21 builds the win32-x64 VSIX on the development host and stages it into the VM. Owner decision 14, as the plan records it, puts the build and validation on the VM. D4, the real-artifact checks and the CI Commands never say where the build, validation and reproduction build run, and LD21's evidence list has no build or validation output.
- **V57.** LD20 cites consumers and a "home" that do not contain the terms. The `referenced_by` lists it promises are false in the current tree.
- **V58.** The plan says the system-tier gap "is reported as drift", but nothing in the plan does the reporting. Its record of decision 15 also extends the decision to "each later per-PR plan".

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact (session passed explicitly) | found, valid |
| 0.3 `plan_iteration_status_lint` | rc 0 |
| 0.4 unchanged-plan | `should_skip` false |
| 0.5 escalation | `check` None, `check_session_total` None |
| 0.6 lints | `plan_test_lint` clean; `plan_grep_lint` 14 WARN, all at line 126 (unchanged since iteration 11 PASS); `ci_coverage_lint` 1 pre-existing WARN (semgrep); delivery-branch, enumeration, text-consistency, feature-TDD, signature-widening and data-round-trip clean; workspace fragility WARN (55 branches) |
| Prompt injection | rc 0; 4 WARN `<script` code spans in META_LEDGER (pre-existing) |
| Runtime contract walk | WARN only (pre-existing) |
| Version applicability | SKIP (no pyproject.toml; as at #1030) |

### Diff scope (f)

`diff pr1-plan-iter11.md <plan>` touches only: `doc_tier`, `iteration`, the three term homes, the boundaries limitation, the iteration-12 history block, decisions 14-15, LD17 (a), LD20, LD21, the glossary Affected File, D3, D4 and the CI Commands. The gate diff matches: `doc_tier`, homes, two limitations, three CI Commands, plus iteration and hash fields. No test, Razor, workflow or source decision changed, so the iteration-11 passes carry forward. The plan's sentence "Iteration 12 changes only ..." leaves out the boundaries limitation and the decision list (N80).

### Step 4.7 simulation (a), re-run by the Judge

Script: `<scratchpad>/judge463-pr1-iter12/jsim.py`. It loads `plan-iter12.json` unmodified, redirects `doc_integrity.resolve_glossary_path` to a copy under the gitignored `.failsafe/judge-sim/`, and deletes that directory afterwards (verified absent). At seal, `plan_slug` is derived from the plan filename stem, so the orphan check passes through `introduced_in_plan` even without `referenced_by`.

| Tier | Candidate entries | Result |
|---|---|---|
| standard (gate) | appended | **PASS**; strict drift and cross-doc findings `[]` |
| standard (gate) | absent | FAIL: "Declared term 'embedded governance runtime' has no entry" (S2) |
| system | appended | FAIL: "multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md" (S1) |
| system | absent | FAIL: same S1 error |

Caveat: when the temporary glossary path is absolute, `doc_integrity_strict` scans the real `qor/references/glossary.md` as an ordinary file and fails falsely (`SemanticLedgerContinuity` drift). The Judge's first run hit this. A relative path reproduces seal behavior. The Governor's `sim_docint.py` uses a relative path, so its PASS is faithful.

### System-tier claims (b)

- `governance_paths.resolve_architecture_authority('.')` raises `GovernancePathError: multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md`. `check_topology` wraps it as the S1 text. Verified.
- `docs/architecture.md`, `docs/lifecycle.md`, `docs/operations.md` and `docs/policies.md` are absent from disk and from `git ls-files`. Verified.
- `layout_paths._TIER_REQUIREMENTS["standard"]` is README.md plus the glossary. `run_all_checks_from_plan` requires `terms` at standard and runs the strict drift and cross-doc checks at every non-legacy tier. Verified.

### Honesty of the reclassification (c)

The change is not gate evasion in itself. `standard` is stricter than the `minimal` tier earlier seals used: it enforces the declared terms, homes, orphans and the strict drift and cross-doc scans. `system` is unreachable here for reasons that predate PR-1. The decision is the owner's. It stays honest only if the gap is actually reported somewhere (V58).

### LD21 against the offline-VM skill (d)

Consistent: Gen 2, no network adapter, an air-gap check on every connection, the owner installs the OS and saves the DPAPI credential, hash staging on both sides, a `git bundle` of the exact head, no guest network fetch, guest Code Integrity state in the evidence, a new evidence directory hashed on copy-out, and the development host's result kept as decision-8 evidence. "Until the VM exists, D4 is not met" is present. No FailSafe VM exists. Creating one needs the owner (Hyper-V rights, OS install, credential). Gaps against D4 are in V56. Feasibility notes are N75 and N76.

### LD17 (a), D4 and CI Commands (e)

LD17 (a), LD21, D4 and the probe CI command agree that the probe and `test:node` run on the VM. They do not agree on where the build and validation run (V56).

### Security / OWASP / Ghost UI / Razor / Dependency / Macro / Orphan / Test Functionality / Feature Test

No change from iteration 11 (PASS #1027). The amendment adds no code, test, dependency, UI or workflow. The new glossary Affected File is consumed by seal Step 4.7. The VM introduces no secret handling by the agent: the credential is owner-held DPAPI. OWASP A05 does not apply.

---

## Grounds

### V56 - specification-drift: LD21 contradicts recorded decision 14 on where the build and validation run; D4 has no host or evidence for its validation clause

- Decision 14 (plan line 123) says "the win32-x64 build, validation and 13-step probe at the exact head, and `npm run test:node`" run on the VM.
- LD21 (line 158) stages "the win32-x64 VSIX built on the host at that head" and says "The VM rebuilds nothing".
- D4 ("the real win32-x64 VSIX built at the exact head validates"), the real-artifact checks (line 233, including "a second build reproduces the manifest digest") and the CI Commands line `package-target.cjs win32-x64 --with-runtime ...; validate-vsix.cjs ...` name no host.
- LD21's evidence list holds the probe lines, the JSON summary, the `test:node` totals and the CI state. It has no build output, validation output, or record tying the VSIX sha256 to the head.

So a seal could not tell which host D4's build and validation clause was met on. The plan contradicts its own record of the owner's decision.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`. Choose one:
- (a) Build and validate on the VM: run `buildRuntime` offline from a lock-verified `cacheDir` staged by hash, check that the manifest equals the lock, and run `validate-vsix --require-runtime`.
- (b) Record the owner's confirmation that a host build plus VM validation satisfies decision 14.

Then add the build and validation output, the VSIX sha256 and the head to LD21's evidence. Annotate the CI Commands, line 233 and D4 with the host for each step.

### V57 - infrastructure-mismatch: LD20's consumers and home are false in the current tree

`grep -c` at HEAD:

- `docs/ARCHITECTURE_PLAN.md` has 0 occurrences of "embedded governance runtime" and 0 of "runtime lock". Step 6 says "embedded Qor-logic 0.176.1 runtime" and the path `runtime-lock.json`, which the `\b`-anchored term regex does not match.
- `docs/FEATURE_INDEX.md` has 0 occurrences of "embedded governance runtime" and 0 of "runtime integrity manifest".
- Only `THIRD_PARTY_NOTICES.md` (1 occurrence) and `runtime-manifest.cjs` actually use a term.

LD20 still states each term is "referenced by" those files, and calls `ARCHITECTURE_PLAN.md` the home "whose step 6 PR-1 wrote". The glossary doctrine defines `referenced_by` as the term's consumers.

Step 4.7 does not catch this for PR-1, because `introduced_in_plan` matches the plan slug. A later seal will catch it. `check_orphans` then accepts these entries only through `referenced_by`, so the fabricated lists become load-bearing (NR-002).

**Required next action:** Governor: amend LD20 (and the Affected Files) so that each cited consumer and home actually uses the term. Either PR-1 adds the term to `ARCHITECTURE_PLAN.md` step 6 and `FEATURE_INDEX.md` FX1013, declared as Affected Files, or LD20 cites only files that already use it. Every entry must keep at least one true consumer. Re-run `/qor-audit`.

### V58 - specification-drift: "reported as drift" has no deliverable, and decision 15 is recorded wider than decided

- Lines 89 and 124 say the system-tier gap "is reported as drift ... for a separate governance change". No D-item, Affected File, issue, seal-record section or `GOVERNANCE_INDEX` entry carries that report, so nothing at seal can verify it. The repository rule is to report disagreements as drift and not reconcile them silently. An unanchored promise is the silent path.
- Decision 15 as recorded applies `doc_tier: standard` to "PR-1 (and each later per-PR plan)". The decision as the dispatch reports it covers PR-1. Recording it wider pre-authorizes later tier choices without audit.

**Required next action:** Governor: amend the plan. Name where and how the drift is reported (for example a GitHub issue or a Documentation Drift section of the seal record) and add it to D3. Either restrict decision 15 to PR-1 or quote the owner's words that cover later plans. Re-run `/qor-audit`.

---

## Notes (non-blocking)

- **N72** Step 0 `qor_audit_runtime.session_id()` -> `session.get_or_create()` treated the marker as stale and rewrote `.qor/session/current` to a new id (`2026-11-30T1810-9d9b9c`). The Judge restored it at once with `git checkout -- .qor/session/current` (back to `2026-11-29T1625-7fd869`, tracked content). No gate was written under the rotated id. Every later call passed the session explicitly. Future dispatches should pass the session id rather than call `session_id()`.
- **N73** Reported by the Judge's simulation above: standard plus the entries passes. The S1/S2 analysis in the plan's history is accurate.
- **N74** "No PR in this repository can satisfy it" (line 89) overstates. A governance PR could register one authority and add the three documents. The plan's own phrase "a separate governance change" is the accurate form.
- **N75** LD21 relies on "per the skill" for the evaluation-licence grace, the `fresh-os` and `toolchains` checkpoints, and the VM card's licence record. That reliance is acceptable. These steps will matter for a long `test:node` batch.
- **N76** The host runs Node v24.19.0, `.nvmrc` pins 20.18.1, and CI and the VM use 22. The `node_modules` staged from the host contain native modules (`keytar`, `better-sqlite3`), so the host `npm ci` should run under Node 22. `test:node` may also need `npm run compile` in the guest, and any test that needs the network will fail air-gapped.
- **N77** In the candidate glossary text, "verified against its runtime integrity manifest before use" describes PR-2 consumption. `MANIFEST.json` carries target, python, qorLogic, signed and files, not "lock metadata". LD20 promises definitions of only what PR-1 ships.
- **N78** `plan-iter12.json` and the working-tree `plan.json` are under ignored `.qor/` and uncommitted. Force-add them with the gate records, as earlier iterations did.
- **N79** Pre-audit lint WARNs are pre-existing (see table). The risk-score Option B requirement is satisfied by this dispatch.
- **N80** The "changes only" sentence omits the boundaries limitation and decisions 14-15. The content of those changes is in scope and correct apart from V58.
- **N81** Another agent is editing the program plan (`plan-v610-463-embedded-governance.md`, modified in the working tree). The Judge did not touch it.

## Documentation Drift

Non-VETO advisory. `render_drift_section` on the iteration-12 gate:

- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

This is expected until the LD20 entries land. The seal blocks on it.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. `/qor-implement` is not authorized for the iteration-12 changes. The Governor amends the plan for V56-V58 and re-runs `/qor-audit` as iteration 13. The Judge edited no plan, glossary, workflow or source, and made no commit, push or dispatch.
