# Owner authorization 15 (#695 glob lane: dependency-admission cooling override for glob 15.0.7)

Recorded: 2026-12-23 by the AI Specialist implementing Phases 2-3 of `plan-695-glob-bundled-minimatch` (agent clock; the owner message was received on 2026-12-23 in the coordinating Claude Code session)
Source: owner chat message in the coordinating Claude Code session (repository owner, MythologIQ Labs), saved by the coordinating session as `<TEMP>/OWNER-AUTHORIZATION-15.md`
Source file sha256 (verified by the Specialist before recording): `643ac9043e2c99013bc48a20f67f2c6ce3168705e08632b69682e0f4fd341e47`

## Scope as recorded here

- A dependency-admission cooling override for **glob 15.0.7 only** (published 2026-12-17T17:46:31.444Z). It replaces owner authorization 13's "No cooling exception" for that one package and version. It is not used for any other package; the other lock entries the LD2 command moves (minimatch 11.0.15, @isaacs/nonrecursive-glob-match 1.1.4, brace-expansion 5.1.6, path-scurry 4.1.2) are transitive and are not linted by the 14-day admission check (plan Q1).
- It is recorded through the documented `**Dependency admission override**:` META_LEDGER line inside the IMPLEMENT entry (frozen qor-logic 0.176.1 `qor/scripts/_dep_admit_common.py` `parse_override_entries`; doctrine `qor/references/doctrine-dependency-admission.md`, Emergency override procedure; FailSafe's port `dependency-admission-core.ts` `parseOverrideEntries`). The 30-day re-evaluation (`dep_admit_override_tracker`, `DEFAULT_FOLLOW_UP_DAYS = 30`) applies.
- `docs/security/SUPPLY_CHAIN_BASELINE.md` section 2 (line 25, ">= 7 days", documented policy) has no override mechanism of its own; this authorization covers it for glob 15.0.7 too, and the record says so.
- Unchanged: the independent audit and seal, every technical VETO, and checking the shipped minimatch version and how each advisory is resolved before calling the work done. No authority to merge, release, tag or publish. The plan text (iteration 2, sealed by PASS #1174 branch-local, now #1300) is not edited; where it says "not before 2026-12-31T17:46:32Z", "there is no override path" and "No `**Dependency admission override**` line is written", this authorization supersedes it for glob 15.0.7, and the IMPLEMENT record lists that as a deviation for the seal to judge.
- The override authorizes skipping the wait, not ignoring a finding: the supply-chain due diligence that the cooling period would otherwise provide was done first (IMPLEMENT.md, Phase 2 section).

## Source file (verbatim)

# Owner authorization 15 (2026-12-23)

Verbatim owner message, in reply to the coordinator's statement that #695's glob 15.0.7 update cannot start before 2026-12-31T17:46:32Z (the 14-day dependency-admission cooling period, which owner authorization 13 had said not to bypass: "No cooling exception"):

> why can't 695 dependency update go before 12-31?  If that's our governance, override it.
> 750, harden the tools

## Scope as recorded by the coordinator

1. #695: the owner authorizes a dependency-admission cooling override for glob 15.0.7 only (published 2026-12-17T17:46:31Z; npm reports SLSA v1 provenance). It is recorded through the documented `**Dependency admission override**:` ledger line (qor-logic `_dep_admit_common.parse_override_entries`), and the 30-day re-evaluation (`dep_admit_override_tracker`) applies. This supersedes "No cooling exception" from authorization 13, for this package and version only.
   - Unchanged: the independent audit and seal, the technical VETOs, and checking the shipped minimatch version and how each advisory is resolved before calling the work done. No authority to merge, release, tag or publish is granted.
2. #750: the owner chooses "harden the tools again" from the three options offered (harden the tools, redefine OCB-A1 so the tools act only as a screen, or park). This follows the iteration-9 independent-audit VETO (ledger #1173 on the #750 lane), in which the hardening tools missed the Judge's injected defects J1, J2, J7 and K3b. No orchestration override, and the technical veto stays in force.
