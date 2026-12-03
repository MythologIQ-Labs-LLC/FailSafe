# AUDIT REPORT

**Tribunal Date**: 2026-11-29T07:59:23Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 2, sha256 c0a9750bccc367fb65a91ea7f30a44a7a0f2027ead86b1eddbb111dce5bab53b)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter2.json` and in `plan.json`, which is byte-identical to it. The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `4974478a`, clean tree.
**Session**: `2026-11-26T0731-e7a823`
**Prior audit**: `AUDIT-PLAN-iter1.md` (VETO V1-V10, notes N1-N9; ledger Entry #1010 after the re-chain, Shadow Genome #352)
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (flag high-citation-surface). This independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted.
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11.9); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. gh CLI and the PyPI JSON API were used read-only, for metadata only. The scratch work is in scratchpad `judge463-iter2`. Downloaded or planted Python was run with `-I`.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 2 closes all ten iteration-1 grounds. I reproduced the guardrail scan, the isolation experiment and the launcher experiment. I also extended the launcher experiment to an install path that contains a space. Every new pin and every `git show 938ed119` citation reproduces.

Four defects still block implementation:

- The embedded `policy-evaluate` capability returns ALLOW for every request, proven by experiment (V11).
- Owner decisions 8 and 7 have no implementation on the only publishing path (V12).
- The POSIX launcher puts an un-isolated `python3.11` on every VS Code terminal PATH. LD11 says that never happens (V13).
- The Feature Inventory omits verified features whose implementation or tests the plan deletes or rewrites. The seal would fail on them (V14).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found, valid |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | should_skip false (plan changed since the iteration-1 audit) |
| 0.5 cycle-count / session-total escalation | none |
| 0.6 lints | rc 0 with no findings: `plan_test_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint`. `sg_closure_lint` (run with the installed doctrine path): 40 entries, 0 without an enforcer. `plan_enumeration_lint`: 1 WARN, the quoted test text "exactly 9" (a lint artifact). `plan_grep_lint`: 16 WARNs, see N1. `ci_coverage_lint`: 1 WARN (oss-sast semgrep pip install, unrelated). `workspace_fragility_check`: high (pre-existing ledger history and branch count, LD17). `plan_live_progress_lint` and `publication_boundary_lint`: repository-wide pre-existing findings; none is in a file this plan creates. |
| 0.7 spec-delta | the plan declares no spec delta; `spec_lint --delta` reports delta-no-sections, inapplicable |
| `runtime_contract_walk` | 8 WARN: the cited `qor.*` modules live in the frozen wheel, not this repository (expected) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside META_LEDGER code spans (historical). The plan has no hit. |
| Version applicability | manual check (no `pyproject.toml`): target v6.1.0 is above the current v6.0.13. Applicable. |

### Empirical verification performed by the Judge

- **Grep citations (N1)**: I re-ran every `git show 938ed119:<path> | grep -n` citation in LD1, LD2, LD6, LD7, LD9, LD10, LD11 and LD14, plus `integration-contracts.test.cjs:67`. Each one reproduces the quoted line and number, including the six guardrail patterns at `vsix-proprietary-guardrails.yml:57-62`. The 9 "does not reproduce" WARNs are false positives. The 7 "no grep-evidence" WARNs name upstream wheel files (verified below), `hostLayouts.ts:5` (its text matches) and `docs/ARCHITECTURE_PLAN.md:107` (its text matches).
- **Frozen wheel**: the bytes in scratch `dl-qor-logic-0.176.1` hash to `dd6eec66...0e31`. A scan of all 813 entry paths against the six patterns under `grep -i` semantics finds exactly one hit, `qor/scripts/configure_pypi_environment.py` (`.env`). The file is 100 lines, and its RECORD row is `sha256=GUBl9HsU...`. No other text file in the wheel names it. No wheel path trips the existing hygiene rule (`/.failsafe/`, `.findings.json`, `build/Release/obj`, `.node`). Upstream citations reproduce: `qor/cli.py:286`, `collect_shadow_genomes.py:36-37`, `reachability_probe.py:72`, `runtime_contract_walk.py:110` and `install.py:42-45`. No spawn in the package replaces the environment (`env=`), so the LD7 environment is inherited by every child.
- **V2 reproduction**: in a temp cwd with a planted `qor/__init__.py` and `qor/scripts/plan_text_consistency_lint.py`, each writing a sentinel, I ran `python -I -B -m qor.cli scripts plan_text_consistency_lint --check x.md` with `PYTHONPATH` and a mixed-case `PythonStartup` set. Both sentinels appeared. Under the LD7 environment (every `PYTHON*` variable removed, then the four values set), neither sentinel appeared, and rc was 0.
- **V3 reproduction and extension**: I built a launcher from `distlib-0.4.4` `t64.exe` (sha256 `81a618f2...`, equal to LD1), the shebang `#!<launcher_dir>\..\py.exe -I -B` and a zip `__main__`. Run through list-form `subprocess.run`, it received `['a b', 'x"&echo INJECTED3&"y', '%PATH%']` verbatim with `sys.flags.isolated=1` and `dont_write_bytecode=1`. The result was the same from an install directory whose path contains a space. `t64-arm.exe` hashes to `ebc4c06b...` and the distlib wheel to `cf09d55b...`; both equal LD1 and the PyPI JSON digest.
- **CLI contracts**: `qor-logic install`, `list --available`, `governance-health`, `verify-ledger` and `policy` exist in 0.176.1. `governance-health` exits 1 on non-OK findings. Bare `qor-logic policy` prints help and exits **0**. `qor-logic policy check <request>` exits 2 on a DENY (V11).
- **Callers (V5)**: `git grep -lE "PythonInterpreterResolver|QorLogicPackageInstaller|frozenWheel|qorDependencyPreflight|qorPackageEnsure" 938ed119 -- FailSafe/extension/src FailSafe/extension/scripts` returns 30 files. Phase 2 lists every one with a disposition.
- **Workflows**: in `native-vsix-qualification.yml:145-154`, the alpine leg runs `docker run` from the host runner, not as a container job. An `ubuntu-24.04-arm` mirror is therefore feasible. `release.yml:61,121` packages all 8 targets with `package-all-targets.cjs` on `ubuntu-24.04`. It has no signing step and does not consult qualification results (V12).

### Grounds

**V11 (security-l3, OWASP A04 fail-open): the embedded `policy-evaluate` capability returns ALLOW for every request.**
Evidence:
- LD12 (plan:93) maps `policy-evaluate` to `qor-logic policy`. Phase 4 `embeddedQorProvider.ts` (plan:238) maps capabilities to "`qor-logic governance-health`, `verify-ledger`, `policy`" with "exit 0 -> `ALLOW`".
- In the frozen CLI (`qor/cli.py:360-365`), `policy` without the `check` subcommand runs `subparsers["policy"].print_help()` and `return 0`. Measured: bare `qor-logic policy` exits 0.
- The real evaluator is `qor-logic policy check <request.json>` (`qor/cli_policy.py:55-96`). It returns 0 only for ALLOW and 2 otherwise. Measured: a request for an unmatched action printed `"decision": "DENY"` and exited 2.
- The plan defines no request contract: `evaluate(req)` has no request schema, and nothing says which FailSafe event builds the request JSON or where the file is written and cleaned up.
- LD18 probes only `qor-logic policy --help` (exit 0). No unit or real-runtime test exercises `policy-evaluate` with a denying request. The only real-runtime decision test is the ledger case (plan:258).

As specified, every policy evaluation routed to the default embedded provider yields ALLOW. No test would detect it. This is the fail-open shape LD12 forbids.
Required correction:
- Map `policy-evaluate` to `qor-logic policy check <request>`.
- Define the request schema and how FailSafe builds and writes it (temp-file location and permissions).
- Map exit 2 to `BLOCK`, and a missing request or parse error to `ERROR`.
- Add a unit test and a real-runtime test showing that a denying request yields `BLOCK` and a permitted request yields `ALLOW`. Alternatively, remove `policy-evaluate` from the closed capability set.

**V12 (infrastructure-mismatch): owner decision 8 (and the decision-7 gate) has no implementation on the publishing path.**
Evidence:
- LD20 (plan:112) adds `--sign-command` to `package-target.cjs`, "release only", running `signtool sign ... /dlib ... /dmdf ...`. The signing standard requires the Windows SDK SignTool and the `Azure.CodeSigning.Dlib.dll` client (Myth-Tech-Forge `docs/WINDOWS_CODE_SIGNING_STANDARD.md`, Prerequisites 1-2 and the SignTool command). Both are Windows-only.
- The only workflow that publishes, `release.yml`, builds every target on `ubuntu-24.04` (`release.yml:61`) through `node scripts/package-all-targets.cjs --out dist-vsix` (`release.yml:121`). It then publishes those bytes. LD6 restates that "the release and qualification packaging jobs run on `ubuntu-24.04`".
- `release.yml` is not in any Affected Files list. Nothing passes `--sign-command`. Nothing would accept an owner-signed Windows VSIX into publication, because the release job rebuilds from source.
- No check fails closed. Once PR-1 merges, a `v*` tag publishes Windows VSIXs whose `python.exe`, `python311.dll`, `.pyd` files and launchers are unsigned (`signed: false`). `validate-vsix.cjs --signed` is never invoked on that path.
- Decision 7 ("No target is published unless its Q9 row is `verified` at the release head") is enforced only by prose and `QUALIFICATION.md`. `release.yml` neither reads qualification results nor runs the probe.

"The v6.1.0 release stays blocked" therefore rests on no mechanism. Under the plan as written there is no compliant way to release.
Required correction:
- Name the release-path change that implements decision 8: the job and host that sign, how the signed Windows VSIXs become the published bytes, and a fail-closed `validate-vsix --signed` (plus `signtool verify /pa`) gate for win32 targets before any publish step. This is a protected-workflow edit, listed in Affected Files with owner GO at merge.
- Add a fail-closed release refusal for unsigned Windows runtimes and for a release head without a passing 8-leg probe run. Alternatively, state the owner-approved interim control explicitly and add a release-blocking check that implements it.

**V13 (specification-drift): the POSIX launcher layout puts an un-isolated `python3.11` on every VS Code terminal PATH.**
Evidence:
- LD11 POSIX (plan:90) has the launchers in `runtime/bin/` run `exec "$root/bin/python3.11"`, with `$root` the runtime root. LD6 places site-packages at `lib/python3.11/site-packages` under the same root, which is the python-build-standalone `install_only` layout. LD10 requires the interpreter to be executable. So the interpreter `runtime/bin/python3.11` sits in the same directory as `qor-logic` and `qor-python`.
- LD11 (plan:92) and Phase 3 prepend `runtime/bin` to PATH through `environmentVariableCollection` and state "It never installs a `python` name".
- On Linux and macOS, every integrated terminal therefore resolves `python3.11` to the trimmed interpreter. It shadows the user's own `python3.11` (Homebrew, deadsnakes, pyenv shims). It runs without `-I -B` or the LD7 environment, and lacks `ssl`, `sqlite3`, `venv`, `ensurepip` and `pip` (LD3 exclusions). So `python3.11 -m venv` or `python3.11 -m pip` in a VS Code terminal breaks, and the plan does not say so.
- T3.1 (plan:225) checks only the PATH prefix and the absence of `PYTHON*` variables. It cannot detect the exposed interpreter.

Windows is unaffected, because the interpreter sits one directory above the launchers.
Required correction: put only the launchers in the PATH-contributed directory on POSIX (for example a separate `runtime/launchers/` directory, or a manifest-listed `bin` that holds only `qor-logic` and `qor-python`), or record this as a limitation with the owner's acceptance. Add a T3 case asserting that the PATH-contributed directory contains no `python*` file on any target.

**V14 (feature-test-undeclared): the Feature Inventory omits verified features whose implementation or declared tests the plan deletes or rewrites.**
Evidence: `doctrine-feature-inventory.md` requires every feature touched by the plan to be declared. At seal, `feature_index_verify` fails when a feature outside the plan's touches regresses from `verified`. The re-keying of FX003, FX033, FX360-FX363, FX369 and FX370 is correct, but the following verified rows are touched and undeclared:
- **FX944** (`docs/FEATURE_INDEX.md:695`) names `src/qorlogic/QorLogicPackageInstaller.ts` (`testedAgainst`/`matchesTested`, `unknownVersionStatus`) as an implementation and `src/test/qorlogic/QorLogicPackageInstaller.test.ts (FX944 x2)` as tests. Phase 2 deletes both. The plan never says where the installer-status `testedAgainst` behavior goes.
- **FX993** (:738) is defined as "user-level pythonPath, -P on every python -m/-c". Its implementation list includes `PythonInterpreterResolver.ts` and `QorLogicPackageInstaller.ts`, and its tests are `pythonSafePath.test.cjs` and `pythonResolution.adversarial.test.cjs`. The plan replaces `-P` with `-I -B`, retires the setting, deletes both modules and rewrites both tests.
- **FX1000** (:745) cites `pythonResolution.adversarial.test.cjs` (T13 POSIX attacker-writable PATH folder, LD23 (ii)), which is rewritten.
- **FX165** (:243) is "Tickers / bootstrap banner"; Phase 2 replaces that banner with the readiness panel.
- **FX710** (:899) is `QorScriptInvoker`. Its declared cases (forwarding `py.args`, `py.ok=false` -> `spawn-error`) change with the `EmbeddedRuntime` parameter.
- **FX863** (:1180) is `shadow-genome-client`, whose `RunCommand` is injected from `PythonInterpreterResolver`.
- **FX004**, **FX234** and **FX374** (:38, :334, :497) are tested by the updated `installSkillsHandler.test.ts`. **FX1006** (:751) covers the consent text that Phase 2 rewrites in `installAuthorization.ts`.

Required correction: add a row for each touched feature, `MODIFIED` with a behavioral descriptor and a test path that survives the deletions, or `n/a-justified` with the reason. FX944 and FX993 need a stated new home for the behavior.

### Iteration-1 ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1 | CLOSED | LD9 and T1.4 state all six patterns. Owner decision 6 and LD8a omit the single colliding file. My wheel scan confirms exactly one hit, 100 lines, and no other file that names it. |
| V2 | CLOSED | LD7 `isolatedPythonEnv` is applied to every spawn and inside the launchers. My reproduction shows the planted parent and child are blocked under it. No upstream spawn replaces `env`. T1.10 and T2.7 assert the tree verifies afterwards. |
| V3 | CLOSED | `.cmd` is dropped for the pinned distlib PE stubs. I reproduced verbatim argv for the quote-and-ampersand and `%PATH%` cases, including from a path that contains a space, with `-I -B` honored. |
| V4 | CLOSED | The hosted adapter is a non-goal. The native route uses the stdio `McpClientHost` with the `.exe` check (`McpClientHost.ts:47`). No new egress site is added. |
| V5 | CLOSED | The caller list equals the `git grep` at `938ed119` (30 files). The `qor-logic-consumer.md` rewrite and the `NAMED_HITS` change move into PR-2. |
| V6 | CLOSED (mis-keying) | The rows match FEATURE_INDEX :37, :75, :483-486, :492-493. Completeness is a new ground, V14. |
| V7 | CLOSED | LD16 keeps three versions. LD15 classifies below, equal, above or unknown by reading files, never executing them. Backup and restore are covered by T2.6 and T2.8. |
| V8 | CLOSED | LD8 covers `License`, the classifier and both `License-File` lines. The LD19 SBOM is checked against the manifest (T1.11). See N5. |
| V9 | CLOSED (allowlist, codec, probe, modes) | Per-family verification on each target's runner, the whole `encodings` package, the broad LD18 probe, and the LD10 mode check. The alpine-arm64 leg is feasible. The owner gate exists in prose only, which is V12. |
| V10 | CLOSED (named files) | LD21 covers `validate-vsix.cjs`, `main.ts` and `bootstrapServers.ts`; see N6 for the files it leaves unnamed. |
| N2 | addressed | Owner decision 8 and LD20. Release-path soundness is V12. |
| N3-N9 | addressed | Machine-scope settings; development-mode runtime directory; Cursor in Q2; per-target size; `gate-validate` dropped; R2 `embeddedArgv` rule; exact runtime set in LD10. The N7 follow-on is V11. |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual; the tool's prerequisite is absent) |
| Security (L3) | VETO: V11 |
| OWASP Top 10 | VETO: V11 (A04 fail-open). A03: launchers and spawns use list-form argv with no shell (V3 closed). A08: no unsafe deserialization. |
| Ghost UI | PASS. The readiness panel reads the hub payload, and the Console tile shows the routed decision. The LD20 tooling with no release consumer is recorded under V12. |
| Section 4 Razor | PASS with N6. Oversize files receive call-site edits only, by the LD21 rule. |
| Self-application (`originating_remediation` set) | The #463 and #668 disciplines were applied. #668 "no BLOCK-to-ALLOW" is violated in substance by V11, because a capability that cannot return non-ALLOW defeats the rule. The #463 gates (1, 3, 4, 7) are honored. |
| Test Functionality | Every described test invokes its unit and asserts on output. V11 and V13 are coverage gaps for untested behavior. See N2. |
| Feature Test Coverage | VETO: V14 |
| Dependency | `yauzl` exact-version devDependency justified. Python inputs and distlib stubs are pinned, and I re-verified the digests. PASS |
| Macro-Level Architecture | Provider boundary, router, adapters and lock as the single source of truth are sound. PASS |
| Infrastructure Alignment | VETO: V12. The LD15 helper functions cited (`verifyHostInstallReceipt`, the `qor/dist/variants/<host>/` layout) exist. |
| Filter-Stage Ordering | The `buildRuntime` order (digest, allowlist, extract minus LD8a, license, launchers, prohibited-path, SBOM, manifest, budget) is a valid topological order. PASS |
| Orphan Detection | Every new file attaches to package-target, validate-vsix, activation, the router or test:node (`run-node-tests.cjs` discovers every `*.test.cjs` under `src/test`). PASS |
| Execution-Continuity | not declared, inapplicable |

### Required actions (Governor: amend plan text, then re-run /qor-audit as iteration 3)

1. V11: bind `policy-evaluate` to `policy check <request>` with a defined request contract and exit mapping, plus DENY/ALLOW tests, or drop the capability.
2. V12: specify the release-path signing job and its fail-closed signed and qualified gates (protected workflow, owner GO), or record and implement an owner-approved interim control.
3. V13: keep `python3.11` out of the PATH-contributed directory on POSIX, or record the owner-accepted limitation; add the T3 assertion.
4. V14: declare FX944, FX993, FX1000, FX165, FX710, FX863, FX004, FX234, FX374 and FX1006 in Feature Inventory Touches with behavioral descriptors or justified n/a.

### Non-blocking notes

- N1 `plan_grep_lint`: all 9 "does not reproduce" WARNs are false positives; each cited line holds the quoted text at `938ed119`. The 7 "no grep-evidence" citations were verified by hand: the upstream wheel files from the pinned wheel, and the two in-repo lines by direct read.
- N2 T1.6, T1.10 and T2.7 need a real built runtime inside test:node. The plan does not say whether a missing runtime fails, builds (with network access) or skips. A silent skip would make these behavioral tests vacuous in CI.
- N3 T1.4 lists `envelope.py` "at path start" as non-matching. The workflow evaluates `extension/runtime/...` paths, where any runtime file whose name begins `env` matches `.env`. `guardrail-paths.cjs` must evaluate the VSIX path form.
- N4 LD20 validates signed PE files against "the lock's unsigned digest", but the lock holds only the per-target manifest sha256. The validator must reconstruct the unsigned manifest from stripped files and compare its hash. State it.
- N5 PEP 639: when `License-Expression` is present, tools "MUST NOT add" license classifiers. LD8 adds `License :: OSI Approved :: Apache Software License`. This is harmless for importlib.metadata, but it is non-conforming metadata.
- N6 LD21 names three oversize files. Other touched files over 250 lines are `HubSnapshotService.ts` (303), `consumer/consumer-adapter.ts` (286), `qor-conformance-probe.cjs` (342, gains `--embedded`), and the tests `QorLogicSkillIngestor.test.ts` (520), `pythonResolution.adversarial.test.cjs` (389, "rewritten"), `installSkillsHandler.test.ts` (282), `qorConformanceProbe.test.cjs` (255) and `integration-contracts.test.cjs` (1875). The LD21 rule binds them; any new module needed to hold the net delta to +3 must be declared at implement.
- N7 Upstream `verify-ledger` exited 0 on a ledger whose hash fields are not 64-hex (no parseable entries). The `ledger-verify` capability inherits that behavior; the fixtures should be real chains.

## Documentation Drift

- Topology: tier 'system' requires a registered architecture authority; there are multiple registered authorities (ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md).
- Glossary: declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V11-V14 (V12 and V13 may need owner decisions), then re-run `/qor-audit` as iteration 3. `/qor-implement` is not authorized.
