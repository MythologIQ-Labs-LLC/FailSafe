# AUDIT REPORT

**Tribunal Date**: 2026-11-29T18:10:46Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 10, sha256 e30281d445abb2aff15f28ec7d7f343dd0b85fd86702d949784a5e308c2296a3)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter10.json`. That file is byte-identical to `plan.json`, with `iteration` 10, `source_revision` 2e03ee72 and `supersedes_plan_sha256` 1b275fe6... (iteration 9). The plan was committed at 99c18e92 and not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `99c18e92`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter9.md` (VETO V44 and V45, notes N41-N43; ledger #1024; SG #366). Iteration 9 is preserved at `pr1-plan-iter9.md`, and I diffed it against iteration 10, by line and by word.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. `should_run_adversarial_mode()` is false and `.qorlogic/config.json` declares no `external_reviewer`, so the mode is solo. A `codex-plugin` capability shortfall was emitted (event `53dbb52d...`).
**Tooling**:
- qor-logic 0.176.1, installed and unmodified (host CPython 3.11).
- `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`.
- Host Node v24.19.0 on win32.
- Scratch work is in scratchpad `judge463-pr1-iter10`:
  - `lints.log` and `step1.log` hold the Step 0, lint, Step 1, drift and advisory outputs.
  - `wheel/` holds `qor_logic-0.176.1-py3-none-any.whl`, downloaded from PyPI (sha256 `dd6eec66...0e31`, equal to LD1).
  - `tools/winmodes.cjs` and `winmodes.log` hold the win32 mode measurement.

---

## VERDICT: PASS

---

### Executive Summary

Iteration 10 answers the two iteration-9 grounds and three notes.

**V44**
- `probeRuntime({ source, target, stub, spawn, host, stat })` takes the host platform (default `process.platform`) and an injected `stat` (default `fs.statSync`).
- T1.15 passes `host` explicitly in every case, so the host-mismatch case (`host: 'win32'`, POSIX-target directory) runs the same on win32 and on the Linux `test:node` host.
- Step 13 reads POSIX launcher modes from zip external attributes for a VSIX source, and from `stat` for a directory source on a POSIX host.
- Directory sources for POSIX targets are refused when `host` is `win32`.

**V45**
- `checkFixtureDrift` compares exactly the files listed in `SOURCE.json` `members` with the wheel.
- It requires the directory to hold exactly those files plus `SOURCE.json`.
- It never treats `SOURCE.json` as a wheel member.
- T1.17 adds a passing case whose directory carries `SOURCE.json`, and a failing case with an unlisted extra file.

**Notes N41-N43**
- N41: LD4 lists the stub `{ length, sha256 }` per Windows architecture.
- N42: the CLI reads `target` from `TargetPlatform` and requires `--target` for a directory.
- N43: the steps move to NEW `probe-steps.cjs`, which is added to LD16 and Affected Files.

I checked the new seams against the real files and by experiment, and found no defect that mandates rejection. Nothing earlier regressed. Five non-blocking notes are recorded (N44-N48).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Merkle validation at session start | `verify-ledger --post-anchor --boundary 382` clean before any write (head #1024) |
| Step 0 prior artifact | `plan.json` found and valid; byte-identical to `plan-iter10.json`; `plan_sha256` equals the target sha |
| Plan path | passed explicitly (argv-only) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false (hash e30281d4...) |
| 0.5 cycle-count / session-total | both None: escalation suppressed by the owner's recorded override (PSG `6d4bb3c2...`, owner decision 11). Not re-litigated. |
| 0.6 lints | identical to iteration 9 (below) |
| 0.7 spec-delta | `delta-no-sections` (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` on the four files: rc 0, no plan hit. The 4 WARNs are historical META_LEDGER code spans. |
| Version applicability | checked by hand. The latest tag `v6.0.13` and `package.json` 6.0.13 agree, and this is a feature change toward v6.1.0. |

Step 0.6 lint results:
- **No findings.** `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint`.
- **No unjustified schema or unenforced entry.** `gate_schema_freeze_lint` reports 0 unjustified, and `sg_closure_lint` (with an explicit `--doctrine` path) reports 40 entries, 0 without an enforcer.
- **Carried WARNs (N1).** `plan_grep_lint` reports 12 WARNs, the same set as iteration 9 after the line numbers are stripped (`diff` empty).
- **Unrelated WARN.** `ci_coverage_lint` reports 1 WARN (oss-sast semgrep).
- **Pre-existing, repository-wide.** `workspace_fragility_check` is high, `plan_live_progress_lint` reports 19 findings in existing UI templates, and `publication_boundary_lint` reports 600 findings, 0 in the plan.

### Empirical verification performed by the Judge

#### Diff against iteration 9

The changes are confined to:
- the iteration line and the iteration-9 history block;
- LD4 (the per-architecture stub `{ length, sha256 }`);
- LD14 (step 13's two mode sources, the `host` and `stat` seams, the explicit-host refusal, the CLI target source and the `probe-steps.cjs` split);
- LD16 (adds `probe-steps.cjs`);
- the Affected Files rows for `probe-runtime.cjs` and `probe-steps.cjs`;
- the Changes `checkFixtureDrift` sentence;
- T1.17;
- T1.15 (13).

The word diff shows nothing else. The owner decisions, LD1-LD3, LD5-LD13, LD15, LD17, LD18, D1-D4, the Feature Inventory and the CI Commands are byte-unchanged. The old phrase "never from the host filesystem" is removed, and it now applies only to the VSIX branch.

#### Question 1: the `probeRuntime({ source, target, stub, spawn, host, stat })` seam

- **The host seam.** `host` defaults to `process.platform`. The CLI takes no host option, so only tests set it. That is the "declared host seam that the CLI never sets" that iteration-9 correction 1 asked for.
- **Linux feasibility.** Every T1.15 case can be produced on `ubuntu-24.04`, where `test:node` runs (`package.json:828` `test:all` includes `npm run test:node`; `pr-full-test.yml:29` `runs-on: ubuntu-24.04`, :48 `npm run test:all`):
  - The host-mismatch case uses `host: 'win32'`.
  - The stub cases use a fake `{ length, sha256 }`.
  - The VSIX-mode cases use zip attributes, which do not depend on the host (iteration-9 measurement).
  - The directory-mode case uses an injected `stat`.
  - Steps 1-12 use the injected `spawn`.
- **Win32 behavior (measured, `winmodes.log`).** Node on win32 reports a file chmod-ed `0755` as `0666`, which normalizes to `0644`. A file chmod-ed `0644` also reads `0666`. So on this host the injected `stat` is the only way step 13 can see `0755` for a directory source. The plan declares that seam (see N44 for what the test proves).

#### Question 2: step 13's mode sources

- **VSIX source.** Step 13 reads modes from zip external attributes via `zip-read.cjs`. On the real packaging path this source is sound:
  - vsce 3.9.2 passes `mode: f.mode` to yazl (`out/package.js:1371-1372`), and `f.mode` is unset for ordinary files.
  - yazl then takes the mode from `fs.stat` (`yazl/index.js:34`: `if (options.mode == null) entry.setFileAttributesMode(stats.mode);`).
  - `setFileAttributesMode` stores `mode << 16` in the external attributes (`:438`).
  - The `chmodSync` that LD5 applies on the POSIX packaging host is therefore what step 13 reads, consistent with LD6.
- **Directory source on a POSIX host.** Step 13 reads `stat`, and `fs.statSync` follows symlinks. Step 10 (`verifyTree`) still runs last and refuses links, so a symlinked launcher cannot pass the probe.
- **Directory source with `host: 'win32'`.** Refused with `embedded-runtime-probe-host-mismatch`.
- **Real probe paths.** The real qualification probe always gets a VSIX:
  - `native-vsix-qualification.yml:130-132` checks out only `FailSafe/extension/scripts` (sparse), and :136-140 download `qualification-vsix-targets`.
  - The local run on win32 is a `win32-x64` VSIX.
  - The directory branch has no production caller in PR-1.

#### Question 3: the explicit-host mismatch case

T1.15 passes `host: 'win32'` with a POSIX-target directory, and the refusal is keyed to `host`, not to the process platform. The case therefore produces the same outcome on win32 and on Linux, and V44 part 1 is closed. The plan does not say whether the extraction chmod and step 10's `checkModes` ("on POSIX") follow `host` or `process.platform` (N45). Under either reading every declared T1.15 assertion is producible on both hosts:
- the directory-mode case asserts only that step 13 fails;
- the well-behaved fixture can be a Windows-target fixture or a POSIX-target VSIX with `host: 'win32'`.

#### Question 4: `checkFixtureDrift` and the `SOURCE.json` `members` rule

- **The pinned wheel's dist-info.** Downloaded from PyPI, sha256 `dd6eec66...`, equal to LD1 and `FROZEN_QOR_WHEEL_SHA256`. Its dist-info has six members: `licenses/LICENSE` (656 B), `METADATA` (30441), `WHEEL` (91), `entry_points.txt` (67), `top_level.txt` (4) and `RECORD` (86364), out of 813 members in total.
- **The comparison is finite and exact.** A `members` map over those six paths, plus `SOURCE.json` as the one allowed non-member, gives the comparison a finite, exact set. `SOURCE.json` is excluded by name, so the iteration-9 defect (every real build refusing) is gone.
- **T1.17 proves the exclusion.** The passing case's directory carries `SOURCE.json`, and the unlisted-extra-file case proves the "exactly" rule.
- **The real build has the fixtures.** The `package-all` job runs on a full checkout (`native-vsix-qualification.yml:35`, no sparse option), so `package-target.cjs --with-runtime` finds the committed fixtures there and locally. `.vscodeignore:2` `src/**` keeps them out of the VSIX.
- **Completeness.** The `members` rule does not by itself assert that the list covers every dist-info member. T1.5, which reconciles the committed `RECORD` and requires every dist-info row to hash to a present file, does fail on an incomplete fixture. No defect.

#### Question 5: the CLI target source

- **VSIX.** The CLI reads `TargetPlatform` from the VSIX's `extension.vsixmanifest`, the same source that `validate-vsix.cjs:233` (`/TargetPlatform="([a-z0-9-]+)"/`) and `release-artifacts.cjs:48-54` already use. The 8 vsce target names equal the plan's target names.
- **Directory.** A directory requires `--target`. A wrong `--target` fails closed:
  - a POSIX target with `host: 'win32'` refuses;
  - a mismatched launcher name or format fails steps 1-13.
- There is no cross-check against `MANIFEST.json` `target` (N47).

#### Question 6: the `probe-steps.cjs` split

- **Registration.** `probe-steps.cjs` is NEW in Affected Files and listed in LD16. So T1.14's `require`-graph walk covers it, and it can require only built-ins and other LD16 scripts (`zip-read.cjs`, `runtime-manifest.cjs`, the JSON lock), all under `scripts/`. Those reach the sparse qualification legs.
- **Size.** LD12's 250-line cap applies to both files, and the implement record must show the measured sizes. Thirteen steps, at about 15 effective lines each, fit.

#### Citations re-verified

- `package.json:828` (`test:all` includes `test:node`) and `:843` (`test:node`).
- `pr-full-test.yml:29` and :48.
- `native-vsix-qualification.yml:29` (`runs-on: ubuntu-24.04`), :35 (full checkout), :76 (`verify-set`), :132 (sparse checkout) and :144/:154 (the smoke invocations the probe step follows).
- `validate-vsix.cjs:233`.
- `release-artifacts.cjs:48-54`.
- vsce 3.9.2 `out/package.js:1371-1372`.
- `yazl/index.js:34` and :438.
- The qor wheel sha256 `dd6eec66ce54...0e31`.

### Grounds

None.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V44 | CLOSED | The `host` seam (default `process.platform`, never set by the CLI) makes the mismatch case producible on Linux. Step 13 has a declared mode source for both source kinds (zip attributes for a VSIX, `stat` for a directory on a POSIX host), and the directory is refused when `host` is `win32`. |
| V45 | CLOSED | The comparison set is exactly `SOURCE.json` `members`, and `SOURCE.json` is excluded by name and is the one allowed extra. T1.17's passing directory carries `SOURCE.json`. Every real build can pass. |
| V42 | CLOSED (through V44) | stub prefix, fake-stub seam, zip-attribute modes, explicit host |
| V43 | CLOSED, no regression | the `fixtureCheck` seam is unchanged |
| V36-V41 | CLOSED (moot; owner decision 11) | no reference to the runner returns |
| V1-V35 | CLOSED, no regression | the LD text they rest on is byte-unchanged; the LD4 change is additive |
| iter-9 N41 | CLOSED | LD4 lists the per-architecture stub `{ length, sha256 }`, which the sparse legs read from the lock |
| iter-9 N42 | CLOSED | `TargetPlatform` for a VSIX, `--target` required for a directory (cross-check residue: N47) |
| iter-9 N43 | CLOSED | `probe-steps.cjs` is split out, in LD16 and Affected Files, under the 250-line cap |
| iter-8 N36-N40 | CLOSED / accepted, no regression | unchanged |
| N38r | carried | the iteration-6 history bullets are unchanged history |
| N1, N9, N10, N12, N14, N15, N17, N18, iter-5 N28 residue | carried | not blocking |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets. The release block, signed rule, checkout drift, manifest drift, fixture drift and host mismatch all fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`/`.bat`, injection canaries. A04: fail-closed. A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | PASS on the declared text (LD12; `probe-steps.cjs` split) |
| Self-application (`originating_remediation`: #463 split) | PASS |
| Test Functionality | PASS. Every T1.x case invokes the unit and asserts a named reason (N44 on one one-sided case). |
| Feature Test Coverage | PASS (Feature Inventory unchanged) |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS. The orchestrator and CLI are separated from the step implementations. |
| Infrastructure Alignment | PASS (citations above re-verified) |
| Plan-internal consistency | PASS (N45, N46 and N48 are wording) |
| Filter-Stage Ordering | PASS. The fixture check runs after input digests and before extraction, and step 10 runs last. |
| Orphan Detection | PASS. `probe-steps.cjs` is reached from `probe-runtime.cjs`, and `checkFixtureDrift` from `buildRuntime` through `package-target.cjs --with-runtime`. |
| Execution-Continuity | does not apply |

### Non-blocking notes (for the implement record)

- **N44.** The T1.15 directory-mode case is one-sided.
  - With `host: 'linux'` and an injected `stat` of `0644`, it fails step 13. On win32, an implementation that ignored the injected `stat` and called `fs.statSync` would fail it too, because `0755` reads back as `0666` and normalizes to `0644` (measured). No case passes step 13 through the directory branch with `stat` reporting `0755`.
  - The branch has no production caller in PR-1, and LD10 checks VSIX modes independently, so this is not blocking.
  - The implementer should add the passing counterpart, so the seam is proven on win32.
- **N45.** The plan does not say whether LD14's extraction chmod and step 10's `checkModes` ("on POSIX") key on `host` or `process.platform`.
  - With a `host` keying, a `host: 'linux'` case on win32 also fails step 10, so "each runs identically on win32 and Linux" holds only for the asserted step.
  - The implement record should state the keying and choose the well-behaved fixture to match.
- **N46.** T1.15's lead-in reports every case as `embedded-runtime-probe-failed:<step>`, while the host-mismatch case (listed under (13)) reports `embedded-runtime-probe-host-mismatch`. The implementation should state whether the refusal stops before any step runs or also marks step 13 `ok: false`.
- **N47.** The CLI does not cross-check `TargetPlatform` or `--target` against `runtime/MANIFEST.json` `target`. Its behavior is unspecified when a VSIX has no `TargetPlatform`, or when `--target` is also given for a VSIX. Both fail closed in practice.
- **N48.** The V44 history bullet writes the signature without `stat`, which LD14 includes. This is cosmetic.
- **N1, N9, N10, N12, N14, N15, N17, N18, N38r** (carried).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor\references\glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

`/qor-implement` is authorized for PR-1 at plan sha256 e30281d4..., session `2026-11-29T1625-7fd869`. The protected edits to `release.yml` and `native-vsix-qualification.yml` still need owner GO at merge. The implement record should address N44-N47.
