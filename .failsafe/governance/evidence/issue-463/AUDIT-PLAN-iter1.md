# AUDIT REPORT

**Tribunal Date**: 2026-11-26T07:47:17Z
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 1, sha256 d0b16b1f47d4d3e840afeba0d44dc79cd81b1bb6f82a7800b1bfae367bfd8fc8)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-26T0731-e7a823/plan-iter1.json`. The plan was not edited after the gate was written.
**Baseline**: protected `main@cabef6167267f4b78dc0181ff93f8088cf7ee012`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`. The only working-tree change is `.qor/session/current`.
**Session**: `2026-11-26T0731-e7a823`
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (flag high-citation-surface). This independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo and a `codex-plugin` capability shortfall was emitted.
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11.9); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`; gh CLI and the PyPI JSON API, read-only metadata only. No archive was downloaded.

---

## VERDICT: VETO

---

### Executive Summary

The plan is carefully evidenced in most places. Every LD1 digest, every PyPI availability claim and every `git show cabef616` citation reproduces. Ten defects still block implementation.

Two of them are proven by experiment against the frozen 0.176.1 package:

- The frozen wheel contains a path that the VSIX guardrail rejects. The plan's own build rule would therefore refuse every target (V1).
- The frozen CLI re-spawns its interpreter without `-I -B`. A workspace can then hijack `qor-logic scripts`, and the embedded runtime writes bytecode into its own integrity-checked tree (V2).

The other defects:

- The `.cmd` launcher allows command injection (V3).
- The hosted Qortara adapter is routed through a transport that is stdio-only (V4).
- Callers of the deleted modules are uncovered, and test:node cannot pass in PR-2 (V5).
- The Feature Inventory rows are mis-keyed (V6).
- The plan conflicts with #463 binding gates 1 and 4 (V7).
- License reconciliation is incomplete, and the SBOM the grant requires is missing (V8).
- The allowlist derivation and the gating of untested targets are unsound (V9).
- Two touched files already exceed the Razor limit (V10).

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan-iter1.json` found, valid |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | should_skip false (first audit) |
| 0.5 cycle-count / session-total escalation | none |
| 0.6 lints | `plan_test_lint`, `plan_text_consistency_lint --check` (owner-requested), `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `runtime_contract_walk` rc 0, no findings. `plan_enumeration_lint` 1 WARN (the quoted "exactly 9" at plan:69; a lint artifact, not a defect). `plan_grep_lint` 8 WARNs: 6 "does not reproduce" are false positives, and the 2 out-of-tree citations were verified by hand (N1). `ci_coverage_lint` 1 WARN (oss-sast semgrep pip install, unrelated). |
| 0.7 spec-delta | plan declares no spec delta; `spec_lint --delta` reports delta-no-sections, inapplicable |
| `governance_helpers.current_phase_plan_path` | raises InterdictionError (branch `feat/...` is not a phase branch); the plan path was passed explicitly, as directed |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside META_LEDGER code spans (historical). The plan has no hit. |
| Version applicability | `version_applicability.validate` cannot run (no `pyproject.toml`; prerequisite absent). Manual check: target v6.1.0 > current tag v6.0.13 and package.json 6.0.13. Applicable. |

### Empirical verification performed by the Judge

- **LD1 archives**: `gh api repos/astral-sh/python-build-standalone/releases/tags/20261124`. All 8 `cpython-3.11.18+20261124-<triple>-install_only_stripped.tar.gz` asset `digest` and `size` values equal the plan, byte for byte.
- **LD1 wheels**: PyPI JSON. rpds-py 2026.9.1 has cp311 wheels for macOS x64/arm64, manylinux x86_64/aarch64, musllinux x86_64/aarch64, win_amd64 and win_arm64, so 8/8. PyYAML 6.0.3 has cp311 wheels for 7 targets and none for win_arm64; an sdist exists. The pure wheels for jsonschema 4.26.0, referencing 0.37.0, attrs 26.1.0, jsonschema-specifications 2025.9.1, typing-extensions 4.16.0 and qor_logic 0.176.1 exist. The qor wheel sha256 prefix `dd6eec66ce54b3f1` matches.
- **Grep citations**: all 12 `git show cabef616:<path> | grep -n` citations in LD1, LD2, LD7, LD9, LD10 and LD14 were re-executed. Each reproduces the quoted line and number; the lint WARNs are caused by `...` abbreviations and multi-line quotes. One factual error was found inside a citation's scope (V1(a)).
- **Import closure**: a scratch `pkgutil.walk_packages` script was run under `py -3 -I -B`. It imports 515 modules with 0 failures (the plan says 516), and the encodings loaded are only `encodings`, `encodings.aliases`, `encodings.cp1252` and `encodings.utf_8`. `runpy` is not in the closure, but `qor-logic --version` run in-process loads it (V9).
- **Isolation experiment (V2)**: in a temp dir containing a planted `qor/__init__.py` and `qor/scripts/plan_text_consistency_lint.py`, `py -3 -I -B -m qor.cli scripts plan_text_consistency_lint --check x.md` printed `HIJACKED-PARENT-OR-CHILD` and `HIJACKED child module ran`, rc 0.
- **Launcher experiment (V3)**: a `.cmd` file containing `echo ARGS: %*`, invoked through Python `subprocess.run([launcher, 'x"&echo INJECTED3&"y'])`, executed `echo INJECTED3`. Node `spawnSync` of a `.cmd` without a shell returns EINVAL.

### Grounds

**V1 (infrastructure-mismatch): the LD9 guardrail mirror is wrong, and the frozen wheel itself violates it.**
Evidence:
- (a) The workflow has six patterns, not four. `git show cabef616:.github/workflows/vsix-proprietary-guardrails.yml` lines 56-63 define `PROHIBITED_PATTERNS=("proprietary/" "internal/" "private/" ".env" ".vsce-token" ".ovsx-token")`, each applied with `grep -i`. LD9 (plan:58) and T1.4 (plan:107) say "the workflow's four `grep -i` patterns exactly".
- (b) Under `grep -i` basic regex, `.env` matches any character followed by `env`. The frozen wheel ships `qor/scripts/configure_pypi_environment.py` (RECORD line 816, sha256 `GUBl9HsU...`), whose `_env` matches. So the VSIX path `extension/runtime/Lib/site-packages/qor/scripts/configure_pypi_environment.py` matches.
- (c) LD6 extracts wheels wholesale and LD8 keeps the wheel "byte-for-byte", so this path is not an allowlist decision. LD9's remedy ("any allowlisted module whose path would match is a build failure surfaced to the owner") does not reach it.
- (d) A scan of all 3450 host stdlib, qor and dependency files against the six patterns finds this file as the only hit outside the stdlib directories already excluded.

Result: a correct mirror makes `buildRuntime` refuse every target with `embedded-runtime-prohibited-path`, and an incorrect mirror lets the guardrails workflow fail the VSIX. The plan offers no conforming path, because a workflow edit is a non-goal and omitting a wheel file contradicts LD8.
Required correction: restate LD9 and T1.4 with all six patterns. Record an owner decision that resolves the `configure_pypi_environment.py` collision before implementation, for example an owner-approved omission of this release helper from the embedded copy under the #463 grant, with the frozen-package constraint reconciled in text, or an owner-approved workflow change. Add a T1.4 row that runs the real 0.176.1 wheel's path list through the rule.

**V2 (security-l3, OWASP A03/A04): child interpreters lose `-I -B`, so the trusted-path model and integrity verification fail in practice.**
Evidence:
- The frozen `qor/cli.py:286` runs `subprocess.run([sys.executable, "-m", target, *args.args])` for every `qor-logic scripts` and `qor-logic reliability` call. `qor/scripts/collect_shadow_genomes.py:36-37`, `reachability_probe.py:72` and `runtime_contract_walk.py:110` re-spawn `sys.executable` the same way. The child carries none of the parent's flags.
- The Judge's experiment shows the child imports workspace code from the cwd while the parent runs `-I -B`.
- The child also writes `__pycache__` into `runtime/.../site-packages/qor/...` (CPython default without `-B` or `PYTHONDONTWRITEBYTECODE`). LD5 and T2.2 make any extra file under `runtime/` fail as `embedded-runtime-corrupt`, so the first `qor-logic scripts ...` run through the LD11 launcher, the plan's supported entry point, would make the next activation reject the runtime.

LD7 (plan:56) states "every Qor-logic spawn uses the embedded interpreter with `-I -B`". That is false for grandchildren, and the plan has no control or test for them.
Required correction: specify an isolation mechanism that children inherit without modifying the frozen package, applied in the launchers and in every FailSafe spawn. One example is an environment that sets `PYTHONSAFEPATH=1`, `PYTHONNOUSERSITE=1` and `PYTHONDONTWRITEBYTECODE=1` and removes `PYTHONPATH`, `PYTHONHOME`, `PYTHONSTARTUP` and the other `PYTHON*` inputs. Add behavior tests: a `qor-logic scripts <module>` run from a cwd containing a planted `qor/` package executes the embedded module, and the runtime tree's manifest verifies unchanged after that run.

**V3 (owasp-violation A03): the Windows `.cmd` launcher on PATH is a command-injection surface.**
Evidence: LD11 (plan:60) generates `qor-logic.cmd` and `qor-python.cmd`, and Phase 3 prepends them to PATH. `cmd.exe` re-parses `%*`. The Judge's experiment executed an injected `echo INJECTED3` when the launcher was called through Python list-form `subprocess.run` with the argument `x"&echo INJECTED3&"y`. This is the BatBadBut class (CVE-2024-27980 in Node, which is why Node returns EINVAL without a shell). Agent hosts pass model-generated arguments such as paths and messages. T1.6 (plan:109) asserts that arguments containing spaces and `&`/`;` are forwarded "unchanged". That claim cannot hold for arguments containing a quote and is not tested for them.
Required correction: choose a Windows launcher form whose argument handling does not pass through `cmd.exe` metacharacter parsing, or reject unsafe argument shapes fail-closed before re-parsing and state the residual limitation. Extend T1.6 with the quote-and-ampersand injection case, asserting that no second command executes.

**V4 (infrastructure-mismatch): the hosted Qortara adapter cannot use "the existing `McpClientHost`".**
Evidence: `FailSafe/extension/src/integrations/mcp/McpClientHost.ts:2` ("generic substrate for MCP-over-stdio client wrappers"), `:31` (`import { StdioClientTransport }`), `:81` and `:91` (the transport type is `StdioClientTransport`). The hosted Qortara evaluator is a remote service (#668 "Source and service facts"). Phase 4 (plan:178) routes it through `McpClientHost` and lists no transport change, no new network egress site and no credential header path.

`src/test/docs/integration-contracts.test.cjs` scans every non-test source for network sites and requires each hit to be owned by a contract. The `governance-provider.md` contract appears only in Phase 5's Affected Files (PR-4, plan:203), while PR-3's D3 (plan:245) claims it.
Required correction: name the real remote transport and the files it touches, add the new egress site and its contract to Phase 4's Affected Files in PR-3, and state how the SecretStorage credential reaches the transport.

**V5 (infrastructure-mismatch): callers of the deleted modules are uncovered, and PR-2 cannot reach test:node 0 failures.**
Evidence: `grep -rlE "PythonInterpreterResolver|QorLogicPackageInstaller|frozenWheel|qorDependencyPreflight|qorPackageEnsure" src` hits files that Phase 2 (plan:118-132) does not list:
- `src/qorlogic/qorHostInstallOutput.ts:8`, which imports types from `./QorLogicPackageInstaller`. FX370 calls this "unchanged" (plan:268).
- `src/qorlogic/hostLayouts.ts:78`.
- the tests `qorFrozenConsumerIntegration.test.ts:10-13`, `substrate/ModelPinningLintModule.test.ts:5-21`, `substrate/SecretScannerModule.test.ts:8-21`, `qorHostInstallOutput.test.ts:3`, `QorLogicSkillIngestor.test.ts`, `shadow-genome-client.test.ts` and `substrate/QorScriptInvoker.test.ts`.

`src/test/docs/integration-contracts.test.cjs` (test:node) also fails:
- line 67 names `${SRC}/qorlogic/QorLogicPackageInstaller.ts` as a required scan hit.
- it resolves every `path:L` citation in the working tree, and `docs/architecture/integrations/qor-logic-consumer.md:11,20,31,35,38,39,46,56,63,76` cites `frozenWheel.ts`, `frozenWheelInstall.ts`, `QorLogicPackageInstaller.ts` and `qorPackageEnsure.ts` by line.

That document is updated only in Phase 5 (PR-4), yet PR-2's D4 (plan:239) requires `npm run test:node` 0 failures.
Required correction: list every caller above in Phase 2's Affected Files with its disposition. Move the `qor-logic-consumer.md` update and the `integration-contracts.test.cjs` `NAMED_HITS` change into PR-2.

**V6 (feature-test-undeclared): Feature Inventory rows are keyed to the wrong features.**
Evidence: `docs/FEATURE_INDEX.md` defines:
- FX361 "Synthesized provenance for ingested skills" (:484); the plan row (plan:264) says "interpreter auto-detection replaced... corrupt tree rejected".
- FX362 "QorLogic skill ingestion via PyPI" (:485); the plan row says "existing receipts classified".
- FX363 "Python interpreter auto-detection" (:486); the plan row says "version status exact 0.176.1".
- FX369 "claude scaffold (.claude/skills/)" (:492) and FX370 "codex scaffold" (:493); the plan rows call them n/a, describing receipt verification and install-output parsing.

The claude and codex scaffolds run through the changed ingestor, so marking them n/a is wrong. FX361 provenance is an explicit Phase 2 phase (`provenance`) and has no declared test.
Required correction: re-key each row to its FEATURE_INDEX feature and give each a behavioral descriptor. For each scaffold host: the embedded runtime installs, and the receipt verifies. For provenance: provenance is synthesized after the embedded install. For FX362 and FX363: the PyPI ingestion and auto-detection features become MODIFIED or REMOVED with justification.

**V7 (specification-drift): the plan contradicts #463 binding gates 1 and 4 and gives owner decision 3 no mechanism.**
Evidence: #463 "Required design and gates" 1 requires separate frozen, minimum supported/readable, and last-tested versions, and gate 4 requires existing installs to be classified "below, equal, above, unknown" relative to the frozen target. LD16 (plan:72) removes `MIN_QOR_LOGIC_VERSION`, and LD15 (plan:71) classifies only `matches-embedded-0.176.1 | differs | unverifiable`. Owner decision 3 (plan:35) says external installs "are reported", but no affected file or test says how an external system qor-logic install is detected or what version is reported once the resolver is deleted. Q5 checks receipts only. No owner decision recorded in the plan supersedes gate 1 or gate 4.
Required correction: either keep a minimum readable version, for example for existing `.qor/` artifacts and receipts, and map LD15 to below/equal/above/unknown with `unknown` stated where receipts carry no version, or record the owner's explicit supersession of those gates. Specify and test how an external install is detected and reported without executing it.

**V8 (specification-drift): license reconciliation is incomplete, and the SBOM the grant requires is absent.**
Evidence:
- The 0.176.1 `METADATA` keeps `Classifier: License :: Other/Proprietary License` (line 13) next to `License: BSL-1.1` (line 6). LD8 (plan:57) replaces only "its upstream license field", and T1.5 (plan:108) asserts only that field, so the shipped metadata would still declare the package proprietary.
- The owner grant (#463 issuecomment-7175659083) says "verify rights and generate the SBOM/NOTICE before shipment". The plan has a NOTICE file but no SBOM deliverable, affected file or check.

Required correction: extend LD8 and T1.5 to every license-bearing METADATA field (the classifier, plus `License-File` coverage of the preserved upstream text), and add an SBOM deliverable for the runtime contents with a check that it lists every bundled component in the manifest.

**V9 (coverage-gap): the allowlist derivation is unsound off the derivation host, and untested targets can ship with no fallback.**
Evidence:
- LD3 (plan:52) derives a single module list from one Windows host closure, with only interpreter files varying per platform family. The Judge's closure on this host loads only the `cp1252` and `utf_8` codecs, so a locale such as cp932 or latin-1 needs other `encodings.*` modules. It includes `_winapi`, `msvcrt` and `nt`, cannot exercise the POSIX lazy imports (`posixpath.py:246,260` `import pwd`; `pathlib.py:1020,1031` `pwd`/`grp`), and omits `runpy`, which every `-m` spawn requires.
- The limitations (plan:23) claim mitigation by "the full-suite and conformance probes in Phases 1 and 5". Phase 1's probe (plan:99) is three commands, `import`, `--version` and `list --available`. No full suite exists in Phase 1, and the commands FailSafe actually spawns (`install`, `scripts <module>`, `verify-ledger`, `governance-health`, `policy`) are never run on the trimmed tree.
- Owner decision 3 removes every external fallback, while Q9 (plan:217) lets seven targets ship as `untested`.
- Executable bits come from the build host's filesystem (vsce `zip.addFile(f.localPath, ..., { mode: f.mode })` with an undefined mode, so yazl takes stat), but LD10 (plan:59) checks only size and sha256, not entry modes. LD6's claim that one host builds all 8 targets is therefore unsafe on Windows hosts.

Required correction:
- Derive or verify the module set per platform family on that family.
- Name the codec policy.
- Make the Phase 1 probe run the CLI commands FailSafe invokes on each built target that a runner can execute.
- Have LD10 assert POSIX entry modes against `MANIFEST.json` `mode`.
- State whether a target whose Q9 row is `untested` may be published, as a release gate the owner decides.

**V10 (razor-overage): touched files already exceed the binding 250-line limit, and no decomposition is declared.**
Evidence: `docs/ARCHITECTURE_PLAN.md:107` ("250 physical lines per touched file"). `wc -l`: `scripts/validate-vsix.cjs` 298, which LD10 grows by four check families; `src/extension/main.ts` 508, touched in Phases 2 and 3. Prior audits record touched-file sizes (for example issue-722 AUDIT-PLAN-iter4, Razor row).
Required correction: put the LD10 checks in a new module under `scripts/embedded-runtime/` and the activation wiring in a new module, with only call-site lines in the oversize files, or record the touched-file disposition explicitly.

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual; tool prerequisite absent) |
| Security (L3) | VETO: V2 |
| OWASP Top 10 | VETO: V2 (A03/A04), V3 (A03). A08: no unsafe deserialization proposed |
| Ghost UI | PASS. The Console tile and the settings show real routed decisions and runtime states; no placeholder UI |
| Section 4 Razor | VETO: V10 |
| Self-application (`originating_remediation` set) | The #463 and #668 disciplines applied to the plan: V7 (#463 gates 1 and 4), V8 (grant SBOM). #668 replacement-before-retirement and no BLOCK-to-ALLOW are honored (LD12, T4.2-T4.4; no skill retired) |
| Test Functionality | Every T1-T5 description invokes its unit and asserts on output. PASS apart from V3 (T1.6 claim) and V9 (probe breadth) |
| Feature Test Coverage | VETO: V6 |
| Dependency | `yauzl` exact-version devDependency justified (zip reading; lock has 3.4.0 transitively). Python dependencies are pinned and digest-verified. PASS |
| Macro-Level Architecture | Provider boundary, router and adapters are separated; the lock is the single source of truth. No violation beyond V4 and V5 |
| Infrastructure Alignment | VETO: V1, V4, V5 |
| Filter-Stage Ordering | `buildRuntime` order (digest verify, allowlist extract, wheels, license, launchers, prohibited-path, manifest) is a valid topological order. The router checks route existence, enabled state and capability before evaluate. PASS |
| Orphan Detection | All new files attach to package-target, validate-vsix, main.ts activation or the router. The maintainer tool `derive-stdlib-allowlist.py` is declared as not part of the build. PASS |
| Execution-Continuity | not declared, inapplicable |

### Required actions (Governor: amend plan text, then re-run /qor-audit as iteration 2)

1. V1: correct the LD9 pattern count; obtain and record an owner decision on `configure_pypi_environment.py`; add a real-wheel T1.4 row.
2. V2: add inherited interpreter isolation for child processes and the no-bytecode guarantee, each with a behavior test.
3. V3: specify a Windows launcher without the `cmd.exe` re-parse (or a fail-closed argument policy), and add the injection test.
4. V4: name the remote transport, the egress site and the contract in PR-3.
5. V5: list every caller and its disposition, and move the contract doc and contract test updates into PR-2.
6. V6: re-key the Feature Inventory rows.
7. V7: resolve the conflict with #463 gates 1 and 4, or record the owner's supersession; specify external-install detection.
8. V8: complete metadata reconciliation and add the SBOM deliverable.
9. V9: specify per-family allowlist verification, the codec policy, a broader probe, mode validation and the owner release gate for untested targets.
10. V10: declare the extraction for `validate-vsix.cjs` and `main.ts`.

### Non-blocking notes

- N1 `plan_grep_lint`: 6 "does not reproduce" WARNs are false positives (abbreviated or multi-line quotes). The 2 "no grep-evidence" citations are true: `node_modules/@vscode/vsce/package.json:69` holds `"yauzl": "^3.2.1",` in the main checkout (no node_modules in the worktree), and installed `qor/install.py:42-45` writes `{"files": installed}`.
- N2 Windows signing (user-level rule): the runtime ships `python.exe`, `python311.dll` and `.pyd` files that are not FailSafe-signed. The rule exempts VS Code extensions, but the treatment of inner binaries is unstated, and signing would change bytes after the lock. The plan should record the owner's disposition.
- N3 `failsafe.governance.routes` and `failsafe.governance.qortara.enabled` should be declared machine or application scope, so a workspace `.vscode/settings.json` cannot reroute governance (that would fail closed to UNAVAILABLE, but it is still denial-of-service).
- N4 Under the Extension Development Host, `extensionPath` is inside the opened repository workspace, so the unchanged trusted-path rule (LD7) rejects the embedded interpreter. The developer workflow should be stated.
- N5 #463 gate 7 requires VS Code and Cursor extension-host manual evidence before "alignment complete". Q2 names Claude Code and Copilot Agent Host only.
- N6 LD2 measured binaries for Windows only. The POSIX archives are 4-6 MB larger, and POSIX VSIX sizes are not estimated (the 24 MiB build assertion fails closed).
- N7 "gate validation" (plan:177) has no `qor-logic` subcommand (`qor-logic --help` lists none). The module it maps to is unnamed.
- N8 The no-bare-exec R2 rewrite (plan:122) should say how "embedded python argv" is recognized textually when `baseArgs` is spread, and that the non-Qor `R2_ALLOW` sites keep their current rule.
- N9 `.vscodeignore` negation in vsce is OR-based (`negate.some(...)`), so `!runtime/**` does re-include runtime files that match `**/*.map` or `**/*.test.js`. The design is feasible.

## Documentation Drift

- Topology: tier 'system' requires a registered architecture authority; there are multiple registered authorities (ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md).
- Glossary: declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

Governor: amend the plan text for V1-V10 (V1, V7 and V9 need recorded owner decisions), then re-run `/qor-audit` as iteration 2. `/qor-implement` is not authorized.
