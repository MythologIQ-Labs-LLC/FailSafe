# Plan: embedded Qor-logic 0.176.1 governance runtime and governance-provider interface (v6.1.0)

**change_class**: feature
**doc_tier**: system
**iteration**: 2
**Risk Grade**: L3 (ships executable interpreter code in every VSIX, replaces the process-spawn trust path, adds an optional native provider route)
**Baseline**: protected `main@938ed119` (merged into the branch at `2a2588d5`; the files this plan cites are unchanged between `cabef616` and `938ed119`, `git diff --stat cabef616 938ed119` touches only G4 record files)
**Branch**: `feat/463-embedded-governance` (worktree `.failsafe/worktrees/v610emb`)
**Issues**: #463 (frozen Qor-logic 0.176.1 with real conformance evidence), #668 (Qortara succession rules), #679 (v6.1.0 charter); coordinates with draft PR #682 (native `qortara_status` pilot plan)
**terms**:
- term: embedded governance runtime
  home: docs/architecture/integrations/qor-logic-consumer.md
- term: runtime lock
  home: docs/architecture/integrations/qor-logic-consumer.md
- term: runtime integrity manifest
  home: docs/architecture/integrations/qor-logic-consumer.md
- term: governance provider
  home: docs/architecture/integrations/governance-provider.md
- term: capability route
  home: docs/architecture/integrations/governance-provider.md

**boundaries**:
- limitations: runtime integrity is verified against `runtime/MANIFEST.json` inside the same VSIX, so a same-user process able to rewrite both the runtime and its manifest (or the extension bundle) is out of scope (Marketplace VSIX signing is the outer control); verification happens once per activation before first use, so a same-user write between verification and a spawn (TOCTOU) is not detected; the trimmed standard library is a reviewed allowlist verified on every target's own runner (LD3, LD18), and a code path no probe exercises that imports an omitted module still fails with `ModuleNotFoundError`; `git` stays a prerequisite (Qor-logic scripts invoke `git`; `gh` and `node` only for optional scripts); the PATH launcher reaches only shells that VS Code's `EnvironmentVariableCollection` governs, not agent hosts that spawn their own processes; Qor-logic skill bodies still say `python -c "from qor..."` in places, and that literal works only where a system Python with qor-logic exists, the `qor-logic` and `qor-python` launchers are the supported entry points; the Windows launcher stub accepts at most 64 KiB of data after its embedded zip (measured, LD11), so a release signature larger than that is a release failure, not a runtime fallback; release signing of Windows runtime PE files needs an owner-chosen signing identity (LD20) and this program does not create one; cold start compiles `.py` sources in memory every run (no bytecode, LD7), measured, not optimized
- non_goals: modifying Qor-logic upstream sources, releases, tags or checksums; editing the frozen wheel's code or skill/agent bodies (the one owner-approved omission, LD9, removes a file, it edits none); bundling Qortara Logic code; a hosted (network) Qortara adapter, which needs a new remote transport, egress contract and credential path and is left to a later governed change (LD13); retiring, hiding or renaming any `qor-*` skill (#668 replacement-before-retirement rule); the Agent Failsafe adapter and Bicameral Python paths (`AdapterService.ts`, `integrations/bicameral/install-handler.ts`), which are not Qor-logic; raising the 30 MiB VSIX ceiling; the native `qortara_status` pilot itself (PR #682 owns it and registers through the Phase 4 interface under its own audit); initiating a release, tag or publication; creating signing identities, secrets or federated credentials
- exclusions: none

## Iteration history

Iteration 1 (sha256 d0b16b1f47d4d3e840afeba0d44dc79cd81b1bb6f82a7800b1bfae367bfd8fc8, preserved at `.failsafe/governance/evidence/issue-463/plan-iter1.md`) received an independent L3 VETO, recorded as branch-local Entry #1001 and re-chained to Entry #1010 at the merge of `938ed119` (`.failsafe/governance/evidence/issue-463/LEDGER-RECHAIN.md`; Shadow Genome #349 -> #352), report `AUDIT-PLAN-iter1.md`. Disposition:

- **V1** (guardrail has six patterns; frozen wheel ships `qor/scripts/configure_pypi_environment.py`, which matches `.env`) -> LD9 restated with all six patterns; owner decision 6 omits that one release helper from the embedded copy, LD8a records it in `RECORD`, NOTICE and SBOM; T1.4 runs the real 0.176.1 wheel path list.
- **V2** (child interpreters lose `-I -B`) -> LD7 adds an inherited isolation environment applied to every FailSafe spawn and inside the launchers; T1.10 and T2.7 reproduce the auditor's planted-`qor/` experiment and assert the runtime tree is unchanged afterwards.
- **V3** (`.cmd` launcher injection) -> LD11 drops `.cmd`: Windows launchers are PE stubs (distlib `t64.exe`/`t64-arm.exe`) whose arguments never pass through `cmd.exe`; T1.6 includes the quote-and-ampersand case.
- **V4** (hosted adapter through a stdio-only host) -> the hosted adapter is removed from this program (non-goal); Phase 4's Qortara route uses only the native local stdio server through the existing `McpClientHost` (#668 "native direct MCP adapter plausible"), so no new egress site or credential path exists.
- **V5** (uncovered callers of deleted modules; contract test in the wrong PR) -> Phase 2 lists every caller with its disposition; `qor-logic-consumer.md` and `integration-contracts.test.cjs` move into PR-2.
- **V6** (mis-keyed Feature Inventory rows) -> rows re-keyed to `docs/FEATURE_INDEX.md:37,75,483-486,492-493`.
- **V7** (#463 gates 1 and 4) -> LD16 keeps three versions (frozen, minimum readable, last-tested); LD15 classifies `below | equal | above | unknown` and detects external installs by reading files, never executing them; consented reinstall keeps a restorable backup.
- **V8** (classifier still proprietary; no SBOM) -> LD8 rewrites every license-bearing METADATA field; LD19 adds a CycloneDX SBOM checked against the manifest.
- **V9** (one-host allowlist; narrow probe; modes; untested targets) -> LD3 codec policy and per-family verification; LD18 probe runs the commands FailSafe invokes on each target's own runner, including an added `alpine-arm64` leg; LD10 checks POSIX modes; owner decision 7 makes 8/8 verified targets a release gate.
- **V10** (oversize touched files) -> LD21 records each touched file's size and the extraction that keeps oversize files to call-site edits.
- **Notes**: N2 -> owner decision 8 and LD20; N3 -> LD13 settings are `machine` scope; N4 -> LD7 development-mode rule; N5 -> Q2 adds Cursor; N6 -> per-target size recorded, 24 MiB asserted per target; N7 -> capability set drops `gate-validate`; N8 -> LD7 R2 rule; N9 -> `.vscodeignore` negation confirmed, LD10 still checks the runtime set exactly.

## Open Questions

None blocking. Three facts are verified empirically inside Phase 1 with fail-closed outcomes rather than assumed: (a) the musl CPython builds load compiled extension modules (`rpds` `.so`) on Alpine (`embedded-runtime-probe-failed` otherwise, and that target cannot ship); (b) cold start of `qor-logic --version` stays under 5 s on win32-x64; (c) the distlib launcher stub runs on win32-arm64 (`t64-arm.exe`). Any failure is reported, not worked around.

## Owner decisions

From the 2026-11-26 planning dialogue:

1. Runtime: trimmed python-build-standalone CPython bundled per target (not a full runtime with a raised ceiling, not a download-on-first-use pack).
2. Delivery: this one audited program plan, delivered as sequential PRs, each with its own `/qor-implement` and independent `/qor-substantiate`: PR-1 = Phase 1; PR-2 = Phases 2-3; PR-3 = Phase 4 (after #682's McpClientHost admission corrections merge); PR-4 = Phase 5.
3. Legacy: the embedded runtime is authoritative. `failsafe.qorlogic.pythonPath` is deprecated and ignored for governance; external installs are detected and reported, never executed, used or removed; the wheel picker and all pip paths are removed; existing receipts and `.qor/`/`.failsafe/` history are preserved; skills are reinstalled only with consent.
4. Qortara: interface plus a gated adapter; #682's native pilot plugs into the same interface. When explicitly activated, a qualified Qortara route supersedes the embedded provider for that capability, with no fallback after denial, timeout or revocation (owner directive, 2026-11-29).
5. Licensing (recorded owner grant, #463 issuecomment-7175659083, 2026-11-25T21:52:57Z): Qor-logic 0.176.1 implementation and assets are incorporated, modifiable and redistributable under Apache-2.0 within FailSafe; reconcile license metadata and notices including the stale "QorLogic 0.13.0" Licensed Work reference; preserve original upstream releases, tags, checksums and historical licensing records; preserve third-party licenses; generate the SBOM/NOTICE before shipment; Qortara Logic remains separately licensed.

From the 2026-11-26 audit-response dialogue (recorded in this session; restated in the 2026-11-29 owner directive):

6. Omit `qor/scripts/configure_pypi_environment.py` (an upstream PyPI-environment release helper, referenced by no other module in the package) from the embedded copy, under the decision-5 grant. The guardrail workflow is not changed.
7. All 8 VSIX targets must be qualified, with an actual runtime probe in `native-vsix-qualification.yml` (owner-approved change to that protected workflow, including the missing `alpine-arm64` leg). No target is published unless its Q9 row is `verified` at the release head.
8. Windows runtime PE files are signed at release (Azure Artifact Signing, Myth-Tech-Forge `docs/WINDOWS_CODE_SIGNING_STANDARD.md`). The lock pins the unsigned inputs; the post-sign manifests are recorded as release evidence.

## Locked decisions and evidence

- **LD1 (pinned inputs)**: python-build-standalone release `20261124`, CPython `3.11.18`, `install_only_stripped` archives, digests from the GitHub release API (`gh api repos/astral-sh/python-build-standalone/releases/tags/20261124`; re-verified byte for byte by the iteration-1 audit):
  - win32-x64 `x86_64-pc-windows-msvc` `ae1f5a86e700982f23eefec97fd71622a5719b5b7b952c0a43bad94c63a47825` (25491206 B)
  - win32-arm64 `aarch64-pc-windows-msvc` `8419f693602c25f4d268a8881c80703154bed3cf25af2ba8e11062c060258733` (24520363 B)
  - linux-x64 `x86_64-unknown-linux-gnu` `d873f435e58d396a18858d4f52a335f1abe8cea385cb9d411ec511f958249d54` (30820690 B)
  - linux-arm64 `aarch64-unknown-linux-gnu` `564634e82b57d0b7bb98172594614a693a716bf2c5b33a66a2716c19ffb0233e` (31173550 B)
  - alpine-x64 `x86_64-unknown-linux-musl` `f02ac421d90d5168d956d058c4cf22ea4dab8c727f8387099bff488af1cc39b7` (29663072 B)
  - alpine-arm64 `aarch64-unknown-linux-musl` `c93c170dc626ca9be0b04f9796d06c64c73e26625b74d41da2631240a4c401f4` (29930103 B)
  - darwin-x64 `x86_64-apple-darwin` `3dd4e8c5fb66e8fa9bfcf5cb79d1c199d95aa04e93f9eedcc341e9622812165f` (26932389 B)
  - darwin-arm64 `aarch64-apple-darwin` `e9840948169972436f80241773458cdb95923a639f652c01bdc3f1066e45f113` (27017942 B)
  Python packages: `qor_logic-0.176.1-py3-none-any.whl` sha256 `dd6eec66ce54b3f13f19b6af2cd802b02dde1787142b2f81a27a7ba8ee5c0e31` (equal to `git show 938ed119:FailSafe/extension/src/qorlogic/frozenWheel.ts | grep -n FROZEN_QOR_WHEEL_SHA256` -> `12:export const FROZEN_QOR_WHEEL_SHA256 = 'dd6eec66...0e31'`), `jsonschema 4.26.0`, `referencing 0.37.0`, `rpds-py 2026.9.1`, `attrs 26.1.0`, `jsonschema-specifications 2025.9.1`, `typing_extensions 4.16.0`, `PyYAML 6.0.3`. Per-target wheel digests are copied into the runtime lock from PyPI's JSON API `digests.sha256` and re-verified against the downloaded bytes; rpds-py has cp311 wheels on all 8 platforms, PyYAML on 7 (no `win_arm64`); win32-arm64 uses PyYAML's pure-Python `yaml` package from the PyYAML 6.0.3 sdist (`lib/yaml/`, sdist digest pinned). Windows launcher stubs: `distlib-0.4.4-py2.py3-none-any.whl` from PyPI (sha256 `cf09d55b1e85a89576b036aeb71550bfd68320f3f21761ca329eadadad918638`), members `distlib/t64.exe` (sha256 `81a618f21cb87db9076134e70388b6e9cb7c2106739011b6a51772d22cae06b7`) and `distlib/t64-arm.exe` (sha256 `ebc4c06b7d95e74e315419ee7e88e1d0f71e9e9477538c00a93a9ff8c66a6cfc`), measured from that wheel and equal to the distlib 0.4.4 copy vendored by pip on this host.
- **LD2 (size)**: measured on this host (CPython 3.11.9, every `qor` submodule imported via `pkgutil.walk_packages`, 515 modules, 0 failures): stdlib .py 4.13 MB + interpreter/extension binaries 8.28 MB (Windows) + third-party 2.05 MB + `qor` 6.19 MB = 20.6 MB uncompressed, 7.64 MB deflate-9. The full `encodings` package (LD3) adds about 1.6 MB uncompressed. POSIX archives are 4-6 MB larger than Windows ones, so each target's runtime size and VSIX size are measured and recorded in `targets.json` by the build, not estimated. Budget: per-target VSIX at most 24 MiB, asserted at build for every target, leaving 6 MiB to the unchanged ceiling (`git show 938ed119:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'assertVsixUnderCeiling('` -> `256:  assertVsixUnderCeiling(vsixPath, 30 * 1024 * 1024);`). A target over budget fails its build (`embedded-runtime-over-budget`).
- **LD3 (allowlist and codec policy)**: the trimmed standard library is a committed data file, `FailSafe/extension/scripts/embedded-runtime/stdlib-allowlist.json`: module names common to all families plus a per-family section (`windows`, `linux-gnu`, `linux-musl`, `darwin`) for interpreter files and platform modules (`_winapi`, `msvcrt`, `nt` on Windows; `posix`, `pwd`, `grp`, `fcntl`, `termios` where the archive ships them as files on POSIX). Always included: the whole `encodings` package (codec policy: every codec CPython ships, so any locale or `encoding=` argument resolves), `runpy`, `site`, `sitecustomize` absent. It is generated by `scripts/embedded-runtime/derive-stdlib-allowlist.py` (import closure + AST scan, LD2) and reviewed as data; the build never derives it. Per-family correctness is verified, not assumed: the LD18 probe imports every `qor` submodule and runs the FailSafe-invoked commands under the trimmed runtime on each target's own runner, and a `ModuleNotFoundError` there fails qualification for that target. Excluded by construction: `ensurepip`, `pip`, `venv`, `idlelib`, `tkinter`, `turtledemo`, `test`, `lib2to3`, `pydoc_data`, `readline`, `curses`, `sqlite3`, `ssl`/`_ssl` and OpenSSL libraries unless the closure contains them.
- **LD4 (runtime lock)**: `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` holds LD1's archive names, URLs and digests, the wheel and sdist digests per target, the distlib wheel digest and stub digests, the allowlist's sha256, and, per target, the expected sha256 of the produced (unsigned) runtime integrity manifest. The build reads it and refuses on any mismatch.
- **LD5 (runtime integrity manifest)**: each built runtime carries `runtime/MANIFEST.json` = sorted `[{path, size, sha256, mode}]` for every file under `runtime/` except itself, plus `target`, `python`, `qorLogic`, `signed` (false from the build; true only after LD20). No timestamps. Unsigned, its sha256 must equal the lock's entry for the target; two independent builds of the same target from the same lock must produce byte-identical manifests (T1.3). `mode` is taken from the archive member (tar header) or `0644`/`0755` for files the build writes, never from the build host's filesystem.
- **LD6 (install without executing the target interpreter)**: wheels are installed by extraction into `runtime/<site-packages>` (`Lib/site-packages` on Windows, `lib/python3.11/site-packages` elsewhere) with their `*.dist-info`, no entry-point scripts, no `pip`, no bytecode; the `qor-logic` entry point is replaced by launchers (LD11). Tar is read with the build host's `tar`; zip with `yauzl`, added as an exact-version direct devDependency (today only transitive through vsce). Windows targets can be built on any host. POSIX targets are packaged only on a POSIX host, because vsce takes each file's mode from the local filesystem; building a POSIX target VSIX on win32 refuses with `embedded-runtime-host-mode-unsupported` (the release and qualification packaging jobs run on `ubuntu-24.04`, `git show 938ed119:.github/workflows/native-vsix-qualification.yml | grep -n 'runs-on: ubuntu-24.04'` -> `29:    runs-on: ubuntu-24.04`).
- **LD7 (interpreter invocation and inherited isolation)**: every Qor-logic spawn uses the embedded interpreter with `-I -B` and the isolation environment `isolatedPythonEnv(base)`: a copy of `base` with every variable whose name starts with `PYTHON` (case-insensitive on Windows) removed, then `PYTHONSAFEPATH=1`, `PYTHONNOUSERSITE=1`, `PYTHONDONTWRITEBYTECODE=1`, `PYTHONIOENCODING=utf-8` set. The flags protect the first interpreter; the environment protects every child, because the frozen CLI re-spawns `sys.executable -m <module>` without flags (`qor/cli.py:286`, and `collect_shadow_genomes.py:36-37`, `reachability_probe.py:72`, `runtime_contract_walk.py:110` in the installed 0.176.1) and those children read the environment. Evidence (this host, CPython 3.11.9, scratch `v2probe`): with a planted `qor/__init__.py` and `qor/scripts/plan_text_consistency_lint.py` in the cwd, `py -3 -I -B -m qor.cli scripts plan_text_consistency_lint --check x.md` printed the planted module's text; the same command under the isolation environment printed nothing from the planted package and returned 0. The launchers (LD11) apply the same environment. This replaces today's `-P` (`git show 938ed119:FailSafe/extension/src/qorlogic/substrate/QorScriptInvoker.ts | grep -n "'-P', '-m'"` -> `64:    const args = [...py.args, '-P', '-m', ...`). One helper, `embeddedArgv(runtime, tail)` in `src/qorlogic/embeddedRuntime.ts`, is the only place that writes the literal `'-I', '-B'`; `no-bare-exec.test.cjs` R2 treats a `-m`/`-c` literal as guarded only when it appears inside an `embeddedArgv(` call, the helper's own body is checked by a self-test, and the non-Qor `R2_ALLOW` sites keep their current count rule (`git show 938ed119:FailSafe/extension/src/test/shared/exec/no-bare-exec.test.cjs | grep -n 'const R2_ALLOW'` -> `57:const R2_ALLOW = {`). The trusted-path rule (`shared/exec/trustedExecutable.ts`) applies unchanged: the interpreter lives under the extension's install directory, outside any workspace folder. Development mode (N4): under the Extension Development Host the extension directory is inside the opened repository, so the trusted-path rule refuses it; when `context.extensionMode` is `Development` or `Test`, and only then, `FAILSAFE_EMBEDDED_RUNTIME_DIR` may name a runtime built outside every workspace folder, verified by the same manifest rule; production mode ignores the variable.
- **LD8 (license reconciliation)**: the wheel stays the pinned input byte-for-byte. In the built runtime only:
  - `qor_logic-0.176.1.dist-info/licenses/LICENSE` (upstream BSL-1.1 text naming "QorLogic 0.13.0", Change Date 2030-04-16, Change License Apache-2.0) is preserved verbatim as `licenses/LICENSE.upstream-0.176.1-BSL-1.1.txt`; `licenses/LICENSE` becomes FailSafe's Apache-2.0 text.
  - `METADATA` (Metadata-Version 2.4): `License: BSL-1.1` is replaced by `License-Expression: Apache-2.0`; `Classifier: License :: Other/Proprietary License` is replaced by `Classifier: License :: OSI Approved :: Apache Software License`; `License-File: LICENSE` stays and `License-File: LICENSE.upstream-0.176.1-BSL-1.1.txt` is added, so both texts are declared. No other line changes.
  - `RECORD` is rewritten for exactly the changed, added and omitted files (LD8a).
  - A new `FailSafe/extension/THIRD_PARTY_NOTICES.md` states the owner grant (link, date), that the "QorLogic 0.13.0" Licensed Work name in the historical record is a stale reference the grant supersedes for the embedded copy, the upstream release/tag/checksums left unchanged, the LD8a omission, CPython PSF-2.0, python-build-standalone's bundled-library licenses (copied from each archive's license files that survive the allowlist), distlib (PSF-2.0, launcher stubs), and the licenses of jsonschema, referencing, rpds-py, attrs, jsonschema-specifications, typing_extensions and PyYAML. Qortara Logic is named as separately licensed and not bundled.
- **LD8a (owner-approved omission)**: `qor/scripts/configure_pypi_environment.py` (upstream RECORD row with sha256 `GUBl9HsU...`, 100 lines, a `gh api` wrapper that configures the upstream repository's `pypi` environment) is not extracted into the embedded copy (owner decision 6). A search of the installed 0.176.1 package finds no other file that names it. Its RECORD row is removed; THIRD_PARTY_NOTICES and the SBOM name the omission and the reason (VSIX guardrail pattern `.env`, LD9). The frozen wheel, its digest and upstream records are unchanged.
- **LD9 (guardrail compatibility by construction)**: `git show 938ed119:.github/workflows/vsix-proprietary-guardrails.yml | grep -n 'PROHIBITED_PATTERNS='` -> `56:          PROHIBITED_PATTERNS=(`, followed by six patterns `"proprietary/" "internal/" "private/" ".env" ".vsce-token" ".ovsx-token"` (lines 57-62), each applied with `grep -i` (basic regex, `.` matches any character) to every VSIX path. The build refuses (`embedded-runtime-prohibited-path`) if any runtime path matches any of the six as the workflow evaluates them. Measured (iteration-1 audit): across the host stdlib, `qor` and dependency files, the only match outside stdlib directories already excluded is `configure_pypi_environment.py` (LD8a). The allowlist therefore excludes `pip/_internal`, `venv`, `ensurepip`; any future allowlisted path that matches is a build failure surfaced to the owner.
- **LD10 (VSIX validation)**: the per-target runtime checks live in a new module `scripts/embedded-runtime/validate-runtime.cjs` (`validateRuntimeEntries(zipEntries, target, lock)`), called from `scripts/validate-vsix.cjs` (LD21): `runtime/MANIFEST.json` present; unsigned, its sha256 equals the lock; every archive entry under `extension/runtime/` is listed in the manifest with matching size and sha256, and nothing extra (so `.vscodeignore` negation cannot re-include or drop a file unnoticed, N9); for POSIX targets every entry's Unix mode (zip external attributes) equals the manifest `mode`, and the interpreter and `bin/qor-logic`/`bin/qor-python` are executable; every PE/ELF/Mach-O file under `runtime/` matches the target's format and architecture (reusing `native-targets.cjs` header parsing; `git show 938ed119:FailSafe/extension/scripts/native-targets.cjs | grep -n '"alpine-arm64"'` -> `21:  "alpine-arm64": { prebuild: "linuxmusl-arm64", format: "ELF", arch: "arm64" },`); the LD9 path rule; `runtime/SBOM.cdx.json` (LD19) present and consistent with the manifest; and the LD2 24 MiB budget in addition to the existing 30 MiB ceiling. The existing exactly-one-`.node` rule is unchanged. The signed-tree mode is LD20.
- **LD11 (launchers)**: `runtime/bin/` holds `qor-logic` and `qor-python`.
  - POSIX: `sh` scripts that unset every `PYTHON*` variable present, export the LD7 values, and `exec "$root/bin/python3.11" -I -B -m qor.cli "$@"` (resp. `"$@"`), with `$root` computed from the script's own path. `"$@"` forwards arguments without re-parsing.
  - Windows: no `.cmd` or `.bat` (a batch launcher is re-parsed by `cmd.exe` before it runs, so no batch content can prevent injection; iteration-1 audit V3; `McpClientHost` already refuses non-`.exe` launch targets, `git show 938ed119:FailSafe/extension/src/integrations/mcp/McpClientHost.ts | grep -n "not an .exe"` -> `47:  if (process.platform === 'win32' && path.extname(command).toLowerCase() !== '.exe') refuse('not an .exe');`). `qor-logic.exe` and `qor-python.exe` are the pinned distlib stub for the target architecture, followed by the shebang `#!<launcher_dir>\..\python.exe -I -B` and a zip holding `__main__.py`, which applies the LD7 environment to `os.environ` (for children) and runs `qor.cli` (resp. the given script or `-c`/`-m` arguments) with `runpy`. The stub starts the interpreter with `CreateProcessW` and passes the original command-line tail through, so no shell parses it. Evidence (this host, scratch `v3probe`, distlib 0.4.4 `t64.exe`): a stub with shebang `#!<launcher_dir>\..\py.exe` started the interpreter one directory up, and `subprocess.run([launcher, 'a b', 'x"&echo INJECTED3&"y'])` printed `ARGV ['a b', 'x"&echo INJECTED3&"y']` with no second command; a shebang without the `<launcher_dir>` placeholder failed (relative to cwd, so it is never used). Appended bytes after the zip: 0, 8 and 4096 trailing bytes still ran; 70000 did not (Python's zip reader searches the last 64 KiB plus the end record). A release signature therefore must stay under 64 KiB (LD20).
  - FailSafe prepends only `runtime/bin` to `PATH` through `context.environmentVariableCollection` when the runtime verifies, and removes it when verification fails or the extension deactivates. It never installs a `python` name and never contributes a `PYTHON*` variable.
- **LD12 (provider boundary)**: governance decisions from providers are inputs to FailSafe's existing gates; no provider result raises a decision that Sentinel, SHIELD, G4 or owner approval would block. Decision values are a closed enum `ALLOW | BLOCK | VETO | UNAVAILABLE | TIMEOUT | ERROR`. A capability route names exactly one provider. When the routed provider returns anything but `ALLOW`, the result is that value; FailSafe never consults another provider for the same request (no BLOCK-to-ALLOW, timeout-to-ALLOW, unavailable-to-ALLOW or revoked-to-ALLOW path). Capabilities: closed set `governance-health` (`qor-logic governance-health`), `ledger-verify` (`qor-logic verify-ledger`), `policy-evaluate` (`qor-logic policy`); `gate-validate` is dropped (no `qor-logic` subcommand, N7).
- **LD13 (Qortara activation, native only)**: off by default. The Qortara provider talks only to a locally installed native Qortara stdio server through the existing `McpClientHost` (stdio, absolute `.exe` on Windows, trusted-path checked). Settings `failsafe.governance.qortara.enabled` (boolean, default false), `failsafe.governance.qortara.serverPath` (string) and `failsafe.governance.routes` (object, default empty = embedded) are declared `"scope": "machine"`, so a workspace `.vscode/settings.json` cannot activate, point or reroute governance (N3). Activation requires the `failsafe.governance.qortara.activate` command, which shows the server path, the routes that will move and the read-only arguments, and records the operator's consent; `failsafe.governance.qortara.revoke` resets every Qortara route to embedded with a visible notice and closes the client. After revocation, a request already routed to Qortara returns `UNAVAILABLE`; it is not re-run on the embedded provider. Until the owner records the Qortara distribution/entitlement decision required by #668 gate 1, the provider's `capabilities()` returns `[]` and activation reports `qortara-entitlement-unrecorded`; this is a code constant flipped only by a later governed change. No credential is stored, because the native server is local; a hosted adapter is a non-goal.
- **LD14 (existing install surfaces)**: today's surfaces that Phases 2-3 replace, cited at `938ed119`:
  - interpreter resolution: `git show 938ed119:FailSafe/extension/src/qorlogic/PythonInterpreterResolver.ts | grep -n 'globalValue'` -> `110:    const userPath = this.config.inspect<string>(SETTING_KEY)?.globalValue;`
  - wheel picker: `git show 938ed119:FailSafe/extension/src/extension/installSkillsHandler.ts | grep -n 'openLabel'` -> `53:        openLabel: "Select Qor-logic 0.176.1 verified wheel",`
  - setting: `git show 938ed119:FailSafe/extension/package.json | grep -n 'qorlogic.pythonPath'` -> `406:        "failsafe.qorlogic.pythonPath": {`
  - skill install spawn: `git show 938ed119:FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts | grep -n "'qor.cli', 'install'"` -> `178:      '-P', '-m', 'qor.cli', 'install',`
  - versions: `git show 938ed119:FailSafe/extension/src/qorlogic/hostLayouts.ts | grep -nE '^export const (MIN|FROZEN|TESTED)'` -> `80: MIN_QOR_LOGIC_VERSION = "0.31.1"`, `83: FROZEN_QOR_LOGIC_VERSION = "0.176.1"`, `103: TESTED_AGAINST_QOR_LOGIC_VERSION = "0.169.0"`
  - spawn-site inventory: `git show 938ed119:FailSafe/extension/src/test/shared/exec/no-bare-exec.test.cjs | grep -n 'exactly 9'` -> `132:  assert.equal(r2g, 9, 'exactly 9 python sites carry -P');`
  - install banner: `git show 938ed119:FailSafe/extension/src/roadmap/ui/modules/tickers.js | grep -n 'not installed'` -> `40:      '<span style="color:var(--text-muted);font-size:0.78rem">Qor-Logic skills not installed.</span>' +`; its input `git show 938ed119:FailSafe/extension/src/roadmap/services/hub-payload-assembler.ts | grep -n 'skillsInstalled'` -> `102:    skillsInstalled: artifacts.qorLogicInstall.anyInstalled,`
  - receipt shape (upstream, `qor/install.py:42-45` in the installed 0.176.1): `{"files": installed}`, no version field.
- **LD15 (existing installs: below, equal, above, unknown)**: classification never executes anything and writes nothing.
  - External install detection: for each directory on `PATH` and the directory of a set `failsafe.qorlogic.pythonPath`, FailSafe looks for a `qor-logic`/`qor-logic.exe` entry point and reads the sibling site-packages (`../Lib/site-packages` on Windows, `../lib/python3.*/site-packages` elsewhere) for `qor_logic-<version>.dist-info`. Found -> `external: { path, version }`; a launcher without a readable dist-info -> `external: { path, version: unknown }`.
  - Host receipts: each listed file's sha256 is compared with the embedded 0.176.1 variant files for that host (`qor/dist/variants/<host>/`) -> `equal`; otherwise with the detected external package's variant files (read from its site-packages) -> `below` or `above` by that package's version relative to 0.176.1; otherwise `unknown` (another version, local edits, or no readable source); a receipt that fails `verifyHostInstallReceipt` -> `unknown` with reason `receipt-unverifiable`.
  - Each non-`equal` state shows an explicit diagnostic naming the version (or `unknown`) and a consented reinstall action. Before a consented reinstall overwrites any file, FailSafe copies every receipt-listed file to `.failsafe/backups/qor-skills/<host>/<UTC timestamp>/` with a `backup.json` (paths, sha256); `failsafe.qorlogic.restoreSkills` restores the newest backup for a host after a second consent and verifies the restored hashes. No silent downgrade, overwrite or host skill rewrite (#463 gate 4).
- **LD16 (versions, #463 gate 1)**: three distinct values. `FROZEN_QOR_LOGIC_VERSION = "0.176.1"` (the embedded target). `MIN_QOR_LOGIC_VERSION = "0.31.1"` stays, redefined as the minimum readable version: the oldest Qor-logic whose host layouts, receipts and `.qor/` artifacts the embedded runtime reads (`hostLayouts.ts:5` already calls it "the historical layout/read floor"); an external install below it is reported `below` with reason `below-readable-floor`. `TESTED_AGAINST_QOR_LOGIC_VERSION` advances to `0.176.1` only in Phase 5 and only with a linked passing conformance probe run against the embedded runtime (#463 acceptance 4).
- **LD17 (workspace fragility)**: `workspace_fragility_check` reported `high` at iteration 1 (historical ledger-chain findings, many active branches), pre-existing; the program is isolated on its own branch and worktree and delivered in four PRs.
- **LD18 (runtime probe)**: `scripts/embedded-runtime/probe-runtime.cjs <runtime dir | vsix>` (extracts the runtime from a VSIX into a temp dir when given one) runs, under the LD7 environment and with a temp cwd containing a planted `qor/` package: (1) `python -I -B -c "import qor.cli, jsonschema, yaml, rpds"`; (2) every `qor` submodule imported through `pkgutil.walk_packages` with 0 failures; (3) through the launcher: `qor-logic --version` = `0.176.1`, `qor-logic list --available` non-empty, `qor-logic install --host claude --scope repo --target <temp>` produces a receipt that `verifyHostInstallReceipt` accepts, `qor-logic governance-health`, `qor-logic verify-ledger` on an intact and a damaged fixture ledger (exit 0 and non-zero), `qor-logic policy --help`, and `qor-logic scripts plan_text_consistency_lint --check <fixture>` (a child re-spawn); (4) no output from the planted package; (5) the runtime tree verifies against `MANIFEST.json` after all of the above (no `__pycache__`, no other new file); (6) cold-start time of `--version` recorded. Any failure -> `embedded-runtime-probe-failed:<step>`. It runs locally for the host target and in `native-vsix-qualification.yml` on each target's own runner (owner decision 7).
- **LD19 (SBOM)**: the build writes `runtime/SBOM.cdx.json` (CycloneDX 1.5 JSON, deterministic: sorted, no timestamps or random serial): one component per input (CPython 3.11.18 from python-build-standalone 20261124 with its archive digest and PSF-2.0; each wheel/sdist with `pkg:pypi` purl, version, digest and license; the distlib stub with its digest; `qor-logic 0.176.1` with license `Apache-2.0` per the grant and a property recording the upstream BSL-1.1 text and the LD8a omission), and for each component the list of runtime paths it contributed. Check (build and LD10): every manifest path except `MANIFEST.json` and `SBOM.cdx.json` belongs to exactly one component, and every component path is in the manifest.
- **LD20 (release signing of Windows runtime PE files, owner decision 8)**: `package-target.cjs` gains `--sign-command <template>` (release only; absent in PR, CI and qualification builds). For win32 targets, after `buildRuntime` and before the manifest is final, it runs the template once per PE file that does not already carry a valid vendor signature (the python-build-standalone `python.exe`, `python311.dll`, `python3.dll`, `.pyd` files and the two launchers; Microsoft-signed `vcruntime140*.dll` are kept as shipped and their existing signature is reported), then rewrites `MANIFEST.json` with `signed: true` and the signed digests. `validate-vsix.cjs --signed` (via `validate-runtime.cjs`) accepts a signed tree only if each changed file is a PE whose Authenticode-stripped bytes (certificate table removed, security directory entry and checksum zeroed, trailing alignment padding removed) equal the lock's unsigned digest, every other file is unchanged, and each launcher's data after its zip is under 64 KiB (LD11); on Windows it also requires `signtool verify /pa` with signer `MythologIQ Labs, LLC`. The template follows the Myth-Tech-Forge standard (`signtool sign /fd SHA256 /tr http://timestamp.acs.microsoft.com /td SHA256 /dlib ... /dmdf ...`). The signing identity for FailSafe CI (a federated credential for this repository's release environment) or local owner signing is the owner's choice; this program creates no identity, secret or role, and the v6.1.0 release stays blocked until signed and verified Windows VSIXs exist.
- **LD21 (Razor dispositions)**: `docs/ARCHITECTURE_PLAN.md:107` (250 physical lines per touched file, 40 effective lines per function, nesting 3, no nested ternaries). Touched files already over 250 lines at `938ed119` receive only call-site edits with a net line delta of at most +3, and new logic lives in new modules: `scripts/validate-vsix.cjs` (298) -> one `validateRuntimeEntries` call and its import; `src/extension/main.ts` (508) -> activation wiring in NEW `src/extension/embeddedRuntimeActivation.ts`, `main.ts` keeps one call in activate and one in deactivate; `src/extension/bootstrapServers.ts` (561) -> the resolver construction lines replaced by the `EmbeddedRuntime` parameter, net delta <= 0. Files near the limit stay under it: `QorLogicSkillIngestor.ts` (248; argv moves to `embeddedArgv`, net delta <= 0), `installSkillsHandler.ts` (240; wheel dialog removed). Every new file is at most 250 lines; the implement record lists measured sizes and function metrics for every touched file.

## Phase 1: reproducible trimmed runtime, launchers, packaging, validation, license, SBOM, target probe (PR-1)

### Affected Files

- `FailSafe/extension/src/test/scripts/embeddedRuntimeBuild.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/test/scripts/validateVsixRuntime.test.cjs` - NEW (test:node)
- `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` - NEW, LD4
- `FailSafe/extension/scripts/embedded-runtime/stdlib-allowlist.json` - NEW, LD3
- `FailSafe/extension/scripts/embedded-runtime/derive-stdlib-allowlist.py` - NEW, maintainer tool (not run by the build)
- `FailSafe/extension/scripts/embedded-runtime/build-runtime.cjs` - NEW: `buildRuntime({target, lock, allowlist, cacheDir, outDir}) -> {manifestSha256, bytes}`
- `FailSafe/extension/scripts/embedded-runtime/runtime-manifest.cjs` - NEW: `createManifest(dir, meta)`, `verifyTree(dir, manifest)`
- `FailSafe/extension/scripts/embedded-runtime/license-reconcile.cjs` - NEW, LD8/LD8a
- `FailSafe/extension/scripts/embedded-runtime/launchers.cjs` - NEW, LD11 (POSIX scripts, Windows stub + shebang + zip)
- `FailSafe/extension/scripts/embedded-runtime/sbom.cjs` - NEW, LD19
- `FailSafe/extension/scripts/embedded-runtime/guardrail-paths.cjs` - NEW, LD9 six-pattern rule
- `FailSafe/extension/scripts/embedded-runtime/validate-runtime.cjs` - NEW, LD10
- `FailSafe/extension/scripts/embedded-runtime/probe-runtime.cjs` - NEW, LD18
- `FailSafe/extension/scripts/package-target.cjs` - build the target's runtime into `runtime/` before `vsce`, re-include `!runtime/**` in the temporary ignore file, LD6 host-mode refusal
- `FailSafe/extension/scripts/package-all-targets.cjs` - record per-target runtime manifest sha256, runtime bytes and VSIX bytes in `targets.json`
- `FailSafe/extension/scripts/validate-vsix.cjs` - one `validateRuntimeEntries` call (LD21)
- `FailSafe/extension/.vscodeignore` - `runtime/**` excluded by default (only package-target re-includes it); stale comment at :37-42 corrected
- `FailSafe/extension/THIRD_PARTY_NOTICES.md` - NEW, LD8; added to the VSIX required entries
- `.gitignore` - `FailSafe/extension/runtime/` and the download cache
- `FailSafe/extension/package.json`, `FailSafe/extension/package-lock.json` - `yauzl` exact-version devDependency (LD6)
- `.github/workflows/native-vsix-qualification.yml` - protected; owner decision 7: add the `alpine-arm64` leg (`ubuntu-24.04-arm` with the `node:22-alpine` container, mirroring the `alpine-x64` leg) and a `probe-runtime.cjs` step after the existing sqlite smoke in every leg; no trigger, concurrency, timeout or draft-skip change; owner GO at merge

### Changes

`build-runtime.cjs` steps, each failing closed with a named reason: read lock; fetch archive, wheels, sdist and distlib wheel into `cacheDir` only if absent (HTTPS from the lock's URLs), then verify sha256 of every input before use (`embedded-runtime-input-digest`); extract only allowlisted archive members (`embedded-runtime-allowlist-miss` if one is absent); extract wheels into site-packages (LD6) except the LD8a file; apply LD8; write launchers (LD11); refuse LD9 path matches; write the SBOM (LD19); write `MANIFEST.json` (LD5) and compare its sha256 to the lock (`embedded-runtime-manifest-drift`); enforce the LD2 budget after packaging. The first implementation run fills the lock's manifest digests and allowlist sha on the hosts that can build each target (win32 targets here; POSIX targets on a Linux host, LD6), the lock is committed, and every later build must reproduce it.

### Unit Tests

- `embeddedRuntimeBuild.test.cjs`:
  - T1.1 a lock entry whose archive digest differs from the cached bytes makes `buildRuntime` reject with `embedded-runtime-input-digest` and leaves `outDir` absent (fixture archive, no network)
  - T1.2 an allowlist naming a member absent from the fixture archive rejects with `embedded-runtime-allowlist-miss`
  - T1.3 two builds of the same fixture target produce byte-identical `MANIFEST.json` and `SBOM.cdx.json`; changing one extracted byte changes the manifest sha and the build rejects with `embedded-runtime-manifest-drift`
  - T1.4 guardrail rule: a table of paths covering each of the six patterns (matching: `a/proprietary/x`, `Lib/venv/x.py`, `pip/_internal/y.py`, `x/private/y`, `qor/scripts/configure_pypi_environment.py`, `x.vsce-token`, `x.ovsx-token`, `A/INTERNAL/b`; non-matching: `envelope.py` at path start, `Lib/os.py`, `qor/scripts/plan_text_consistency_lint.py`, `privatekey.txt`, `internals.py`, `tokens/vsce.txt`, `licenses/LICENSE`, `bin/qor-logic`) matches exactly as `grep -i` with those patterns would; a fixture archive with an allowlisted `Lib/venv/x.py` rejects with `embedded-runtime-prohibited-path`; the real 0.176.1 wheel's RECORD path list has exactly one match (`configure_pypi_environment.py`), and the built tree from it has none
  - T1.5 `license-reconcile` on the real 0.176.1 dist-info: the upstream BSL text is byte-identical at `LICENSE.upstream-0.176.1-BSL-1.1.txt`; `LICENSE` equals FailSafe's Apache-2.0 text; `METADATA` has `License-Expression: Apache-2.0`, the Apache classifier, no `License: BSL-1.1`, no `Other/Proprietary` classifier, both `License-File` lines, and every other line unchanged; every `RECORD` row's hash matches its file, no row names the LD8a file, and every file in the dist-info has a row
  - T1.6 launchers, executed on the host family: the launcher runs `qor.cli` under `-I -B` with the LD7 environment (asserted by a fixture `__main__` that prints `sys.flags.isolated`, `sys.flags.dont_write_bytecode` and the `PYTHON*` environment); the arguments `a b`, `x"&echo INJECTED3&"y`, `;rm -rf x`, `$(id)` and `%PATH%` arrive unchanged in `sys.argv` and no second process runs (a sentinel file the injected command would create stays absent); on Windows the launcher is a PE whose first bytes equal the pinned stub and no `.cmd`/`.bat` exists under `runtime/`
  - T1.10 isolation: in a temp cwd with a planted `qor/__init__.py` and `qor/scripts/plan_text_consistency_lint.py` that write a sentinel, `qor-logic scripts plan_text_consistency_lint --check <fixture>` through the launcher and through `embeddedArgv` + `isolatedPythonEnv` runs the embedded module (its real output) and the sentinel is absent; afterwards `verifyTree` on the runtime passes (no `__pycache__`)
  - T1.11 SBOM: every manifest path belongs to exactly one component; removing a path from a component or adding an unlisted file fails the check
- `validateVsixRuntime.test.cjs` (fixture VSIX zips built in a temp dir):
  - T1.7 a VSIX whose `runtime/` has an extra file, a missing file or a changed byte relative to `MANIFEST.json` fails validation naming the path
  - T1.8 a `runtime/` ELF arm64 binary inside a `linux-x64` VSIX fails with the header mismatch; the matching architecture passes; a POSIX-target entry whose zip mode lacks the executable bit for `bin/qor-logic` fails naming the path
  - T1.9 a VSIX over 24 MiB fails the budget while under 30 MiB; an unsigned manifest whose sha differs from the lock fails
- Real-artifact checks (CI Commands): `package-target.cjs win32-x64` then `validate-vsix.cjs` on the real VSIX; `probe-runtime.cjs` on that VSIX; a second build reproduces the manifest digest. POSIX targets: built and probed on their own runners by the qualification workflow (owner-dispatched).

## Phase 2: embedded discovery and verification replaces external provisioning (PR-2)

### Affected Files

- `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/test/qorlogic/legacyInstallClassify.test.cjs` - NEW (test:node)
- `FailSafe/extension/src/test/shared/exec/no-bare-exec.test.cjs` - R2 rule per LD7 (`embeddedArgv` guard, self-test of the helper body), inventory count recorded from the implemented tree
- `FailSafe/extension/src/qorlogic/embeddedRuntime.ts` - NEW: `resolveEmbeddedRuntime(extensionPath, platform, arch, mode) -> Promise<EmbeddedRuntime>`; `EmbeddedRuntime = { command, python: '3.11.18', qorLogic: '0.176.1', binDir, root }`; `embeddedArgv(runtime, tail)`; `isolatedPythonEnv(base)`; rejects with `embedded-runtime-missing | embedded-runtime-target-mismatch | embedded-runtime-corrupt:<path>`; verification ports `runtime-manifest` `verifyTree` (rejects symlinks/junctions), memoized per activation
- `FailSafe/extension/src/qorlogic/legacyInstalls.ts` - NEW, LD15 detection and classification
- `FailSafe/extension/src/qorlogic/skillBackups.ts` - NEW, LD15 backup and restore
- `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts` - NEW, activation wiring (LD21)
- Callers of the deleted modules, with dispositions (from `grep -rlE "PythonInterpreterResolver|QorLogicPackageInstaller|frozenWheel|qorDependencyPreflight|qorPackageEnsure" src scripts` at `938ed119`):
  - `src/extension/bootstrapServers.ts`, `bootstrapWorkspace.ts`, `main.ts`, `substrate-command.ts` - take `EmbeddedRuntime` from `embeddedRuntimeActivation.ts`; wheel and pip phases removed; the B223 config-key defect disappears with the resolver
  - `src/qorlogic/QorLogicSkillIngestor.ts`, `qorCliRun.ts`, `shadow-genome-client.ts`, `substrate/QorScriptInvoker.ts` - take `EmbeddedRuntime`, argv via `embeddedArgv`, env via `isolatedPythonEnv`
  - `src/qorlogic/hostLayouts.ts` - LD16 doc comments (minimum readable meaning); constants unchanged in PR-2
  - `src/qorlogic/qorHostInstallOutput.ts` - its type imports `InstallerRunResult`, `OutputChannelLike` move from `QorLogicPackageInstaller` into NEW `src/qorlogic/qorRunTypes.ts`; behavior unchanged
  - tests `src/test/qorlogic/QorLogicSkillIngestor.test.ts`, `shadow-genome-client.test.ts`, `substrate/QorScriptInvoker.test.ts`, `substrate/ModelPinningLintModule.test.ts`, `substrate/SecretScannerModule.test.ts`, `qorHostInstallOutput.test.ts`, `qorFrozenConsumerIntegration.test.ts` - updated to construct a fake `EmbeddedRuntime` (same assertions on behavior; argv assertions change from `-P` to `-I -B`)
  - DELETE `src/qorlogic/PythonInterpreterResolver.ts`, `QorLogicPackageInstaller.ts`, `frozenWheel.ts`, `frozenWheelInstall.ts`, `qorDependencyPreflight.ts`, `qorPackageEnsure.ts` with their suites `PythonInterpreterResolver.test.ts`, `QorLogicPackageInstaller.test.ts`, `frozenWheel.test.ts`, `qorDependencyPreflight.test.ts`, `qorPackageEnsure.test.ts`; `pythonResolution.adversarial.test.cjs` and `pythonSafePath.test.cjs` are rewritten against `embeddedRuntime.ts` (trusted path, junction order, temp hygiene now apply to the embedded root), each disposition listed in the implement record
- `src/test/docs/integration-contracts.test.cjs` - `NAMED_HITS` (`git show 938ed119:FailSafe/extension/src/test/docs/integration-contracts.test.cjs | grep -n 'QorLogicPackageInstaller'` -> `67:    \`${SRC}/qorlogic/QorLogicPackageInstaller.ts\`, \`${SRC}/shared/gitBootstrap.ts\`,`) drops the deleted file; the network scan still owns every remaining hit
- `docs/architecture/integrations/qor-logic-consumer.md` - rewritten in PR-2 to the embedded contract (term homes for embedded governance runtime, runtime lock, runtime integrity manifest); every `path:L` citation resolves in the PR-2 tree (the contract test resolves them)
- `src/qorlogic/qorLogicInstallRecord.ts`, `consumer/*`, `roadmap/services/WorkspaceArtifactBuilder.ts`, `HubSnapshotService.ts`, `roadmap/services/hub-payload-assembler.ts` - readiness from `EmbeddedRuntime` plus LD15
- `src/roadmap/ui/modules/tickers.js` - the "Qor-Logic skills not installed" banner becomes a governance readiness panel (Phase 2 Changes)
- `src/roadmap/routes/installAuthorization.ts` - consent text describes the embedded runtime and the backup (the stale "installs or upgrades the qor-logic Python package" text is removed)
- `src/roadmap/ui/modules/install-skills-card.js`, `install-skills-modal.js`, `install-skills-progress.js`, `settings.js` - phase labels and status text; runtime state `verified | corrupt | missing`
- `FailSafe/extension/package.json` - `failsafe.qorlogic.pythonPath` gains `markdownDeprecationMessage`; command `failsafe.qorlogic.restoreSkills`; command titles lose "install qor-logic"
- `docs/FEATURE_INDEX.md` - rows in the Feature Inventory below

### Changes

At activation FailSafe resolves and verifies the embedded runtime once; every Qor-logic spawn takes the verified `EmbeddedRuntime`, `embeddedArgv` and `isolatedPythonEnv`. A set `failsafe.qorlogic.pythonPath` produces one information message per machine ("ignored for governance; FailSafe uses its embedded Qor-logic 0.176.1") and is otherwise used only as an LD15 detection hint (read, never executed). No code path spawns a user Python or pip for Qor-logic. A corrupt or missing runtime yields an explicit Console and command error naming the first failing path and the reinstall action ("reinstall the FailSafe extension"); no fallback interpreter.

Governance readiness panel (replaces the install banner; shown until every line is ready): runtime `verified 0.176.1` / `corrupt: <path>` / `missing`; per selected host, skills `installed (equal)` / `below <v>` / `above <v>` / `unknown` / `not installed`, with the consented install, reinstall or restore action; workspace governance `initialized` / `not initialized` with the existing `/qor-bootstrap` hint; an external install, when detected, as an information line with its version. Every value comes from the hub payload (`hub-payload-assembler.ts`), never from a constant.

### Unit Tests

- `embeddedRuntime.test.cjs` (temp runtime trees built with `runtime-manifest.cjs`):
  - T2.1 a valid tree resolves with versions `3.11.18` / `0.176.1` and `binDir` inside the tree; `embeddedArgv(rt, ['-m','x'])` = `[rt.command, '-I', '-B', '-m', 'x']`
  - T2.2 a changed byte, an extra file under `runtime/` (including a `__pycache__/x.pyc`), a deleted file and a symlink/junction replacing a file each reject with `embedded-runtime-corrupt:<that path>`
  - T2.3 a manifest whose `target` differs from `platform-arch` rejects with `embedded-runtime-target-mismatch`; an absent `runtime/` rejects with `embedded-runtime-missing`; in production mode `FAILSAFE_EMBEDDED_RUNTIME_DIR` is ignored, in development mode it is honored only for a directory outside every workspace folder
  - T2.4 `QorScriptInvoker`, `qorCliRun`, `shadow-genome-client` and the ingestor, given a fake `run`, receive argv `[<embedded python>, '-I', '-B', '-m', ...]` and an env with no `PYTHONPATH`/`PYTHONHOME`/`PYTHONSTARTUP` and with `PYTHONSAFEPATH=1`, `PYTHONNOUSERSITE=1`, `PYTHONDONTWRITEBYTECODE=1`, even when the base env sets `PYTHONPATH` and `PythonStartup` (mixed case); never a bare `python`, `python3` or `py`
  - T2.5 with `failsafe.qorlogic.pythonPath` set to an existing interpreter, the recorded argv still names the embedded interpreter and the setting's interpreter is never spawned (spawn recorder)
  - T2.7 on the host target with the real runtime: the T1.10 planted-package run through `QorScriptInvoker` leaves the sentinel absent and the tree verifying
- `legacyInstallClassify.test.cjs` (fixture site-packages and receipts in temp dirs; a spawn recorder asserts zero spawns):
  - T2.6 receipts whose hashes equal the embedded variant files -> `equal`; equal to a fixture external 0.169.0 package's variant files -> `below 0.169.0`; to a fixture 0.180.0 package -> `above 0.180.0`; no match -> `unknown`; a receipt failing verification -> `unknown` / `receipt-unverifiable`; an external launcher without dist-info -> `external.version = unknown`; a 0.30.0 external -> `below` / `below-readable-floor`; classification writes nothing (directory hash before = after)
  - T2.8 a consented reinstall first writes `.failsafe/backups/qor-skills/<host>/<ts>/` whose `backup.json` hashes equal the overwritten files; restore after consent reproduces the original bytes; restore without consent writes nothing
- Extension-host: the existing `installSkillsHandler` and `bootstrapSkillOutcome` suites updated to the new phases; a test that `showOpenDialog` is never called; `QorLogicSkillIngestor.test.ts` claude and codex scaffold cases through a fake embedded runtime write receipts that `verifyHostInstallReceipt` accepts and synthesize provenance after install.
- `src/test/roadmap/governanceReadiness.test.cjs` - NEW (test:node): `updateBootstrapBanner` given payloads for each runtime/skills/workspace state renders the matching text and action, never "Qor-Logic skills not installed" when the payload reports `equal`, and hides when all are ready (jsdom-free string assertions on the produced HTML, as other `roadmap/ui` node tests do).

## Phase 3: bundled skills through native host mechanisms (PR-2)

### Affected Files

- `FailSafe/extension/src/test/qorlogic/runtimePathContribution.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/qorlogic/runtimePathContribution.ts` - NEW: `applyRuntimePath(collection, runtime | undefined)`; prepends `runtime.binDir` with the platform delimiter, or clears the entry
- `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts` - calls it after verification and on deactivate

### Changes

Skills and agents reach hosts through the existing consented `qor.cli install` path (receipts written by Qor-logic, verified by `verifyHostInstallReceipt`), executed by the embedded interpreter, so a machine without Python can install them. Shells under VS Code's environment collection get `qor-logic` and `qor-python` on PATH. The host set is unchanged (claude, codex, kilo-code, gemini; repo scope).

### Unit Tests

- `runtimePathContribution.test.cjs`:
  - T3.1 a verified runtime prepends exactly `binDir` + delimiter to `PATH` (fake collection records `prepend('PATH', ...)`) and never contributes a variable named `PYTHON*`
  - T3.2 `undefined` runtime clears the PATH entry; applying twice does not duplicate it

## Phase 4: governance-provider interface and gated native Qortara route (PR-3)

Starts after #682's `McpClientHost` admission and transport corrections merge (owner decision 2), so the Qortara route uses the qualified client.

### Affected Files

- `FailSafe/extension/src/test/governance/providerRouting.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/test/governance/qortaraNativeProvider.test.cjs` - NEW (test:node)
- `FailSafe/extension/src/governance/provider/types.ts` - NEW: `Decision` enum (LD12), `CapabilityId` closed set (`governance-health`, `ledger-verify`, `policy-evaluate`), `GovernanceProvider { id, capabilities(): CapabilityId[], evaluate(req): Promise<ProviderResult> }`, `ProviderResult { decision, providerId, detail, evidenceRef? }`, `normalizeDecision(x): Decision` (unknown -> `ERROR`)
- `FailSafe/extension/src/governance/provider/router.ts` - NEW: `route(routes, providers, req) -> ProviderResult`; routes are data `{ [CapabilityId]: providerId }`, default all `embedded-qor`
- `FailSafe/extension/src/governance/provider/embeddedQorProvider.ts` - NEW: maps capabilities to `qor-logic governance-health`, `verify-ledger`, `policy` through `embeddedArgv`; exit 0 -> `ALLOW`, non-zero -> `BLOCK` with stdout/stderr detail, spawn failure -> `ERROR`, timeout -> `TIMEOUT`
- `FailSafe/extension/src/governance/provider/qortaraNativeProvider.ts` - NEW: read-only calls to the native Qortara stdio server through `McpClientHost` (command = `failsafe.governance.qortara.serverPath`, args `--read-only` and the explicit project root); LD13 entitlement constant; admission or call timeout -> `TIMEOUT`, launch refusal or disconnect -> `UNAVAILABLE`, revoked -> `UNAVAILABLE`
- `FailSafe/extension/src/governance/provider/qortaraActivation.ts` - NEW: `activate`, `revoke` (consent record in `context.globalState`, routes reset on revoke)
- `FailSafe/extension/package.json` - machine-scope settings and the two commands (LD13)
- `docs/architecture/integrations/governance-provider.md` - NEW contract (term homes for governance provider and capability route), registered in `ARCHITECTURE_INDEX.md` and `docs/GOVERNANCE_INDEX.md`; the integration contract test owns the new `McpClientHost` consumer
- `src/test/docs/integration-contracts.test.cjs` - the new contract's cited lines resolve (existing citation test, new row)
- Console consumer: the governance-health status tile reads `route(...)` for `governance-health` and shows provider id and decision

### Unit Tests

- `providerRouting.test.cjs`:
  - T4.1 forward and inverse coverage of the closed sets: every `Decision` value round-trips through `normalizeDecision`; every value `normalizeDecision` can return is in `Decision`; unknown strings -> `ERROR`
  - T4.2 for each non-ALLOW decision from the routed Qortara fake (`BLOCK`, `VETO`, `UNAVAILABLE`, `TIMEOUT`, `ERROR`, and a thrown exception) the router returns that decision (exception -> `ERROR`) and the embedded fake's `evaluate` call count is 0
  - T4.3 a route naming a provider that is absent, disabled or revoked returns `UNAVAILABLE`, not the embedded result
  - T4.4 a route for a capability not in the routed provider's `capabilities()` returns `UNAVAILABLE`
  - T4.8 routes read from a workspace-scope settings fake are ignored (only machine-scope values route)
- `qortaraNativeProvider.test.cjs`:
  - T4.5 with the LD13 entitlement constant unset, `capabilities()` is `[]` and activation rejects `qortara-entitlement-unrecorded` without changing settings or global state
  - T4.6 with a test-only entitlement override and a fake `McpClientHost`, activation records consent and routes, revoke resets routes to embedded and closes the client; a request in flight at revoke returns `UNAVAILABLE` and the embedded fake is not called
  - T4.7 an admission timeout maps to `TIMEOUT`, a launch refusal (`not an .exe`) or disconnect to `UNAVAILABLE`, a well-formed `BLOCK` payload to `BLOCK`
- `embeddedQorProvider` against the real embedded runtime on win32-x64: a damaged fixture ledger -> `BLOCK`; an intact fixture -> `ALLOW` (CI Commands)

## Phase 5: installed qualification, conformance, release signing support, documentation (PR-4)

### Affected Files

- `FailSafe/extension/scripts/qor-conformance-probe.cjs` - runs against the embedded runtime (`--embedded <runtime dir>`) in addition to `QOR_LOGIC_CLI_PYTHON`
- `FailSafe/extension/src/qorlogic/hostLayouts.ts` - `TESTED_AGAINST_QOR_LOGIC_VERSION = "0.176.1"` only with the passing probe linked (LD16)
- `FailSafe/extension/scripts/embedded-runtime/authenticode-strip.cjs` - NEW, LD20 strip and overlay-size check
- `FailSafe/extension/scripts/package-target.cjs` - `--sign-command` (LD20, release only)
- `FailSafe/extension/scripts/embedded-runtime/validate-runtime.cjs` - `--signed` mode (LD20)
- `FailSafe/extension/src/test/scripts/runtimeSigning.test.cjs` - NEW (test:node)
- `.failsafe/governance/evidence/issue-463/` - qualification records (local paths, user names and private identifiers redacted before commit)
- Docs: `docs/FEATURE_INDEX.md` (NEW rows), `FailSafe/extension/README.md` (:24, :140, :191, settings table, Requirements: no Python), root `README.md`, `docs/wiki/Getting-Started.md`, `Skills-System.md`, `Troubleshooting-and-FAQ.md`, `Configuration-Reference.md`, `Security-Model.md`, `docs/SUBSTRATE_MODULES.md`, `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` (v6.1.0 entry, including the carried #660 entry), `package.json` description (Marketplace)

### Changes

Qualification matrix recorded in `.failsafe/governance/evidence/issue-463/QUALIFICATION.md`, one row per case, with `verified | blocked | untested` and the evidence path:

- Q1 clean offline install on a Windows machine with no Python and no qor-logic (the offline Hyper-V qualification VM): install the win32-x64 VSIX with networking disabled; runtime verifies; the readiness panel shows `verified 0.176.1`; `failsafe.bootstrap` installs claude/codex skills; `qor-logic --version` in an integrated terminal prints `0.176.1`
- Q2 skill discovery in Claude Code, VS Code Copilot Agent Host and Cursor on that machine (skills listed); a real governed workflow (`/qor-status` via the launcher) runs; Cursor manual evidence is the owner's (#463 gate 7)
- Q3 positive and negative decisions: intact ledger `ALLOW`, damaged ledger `BLOCK`, through the Console tile
- Q4 corrupted resources: one byte changed in an installed runtime file -> `embedded-runtime-corrupt:<path>` shown, no spawn
- Q5 legacy conflict: machine with system Python + qor-logic 0.176.1 and `pythonPath` set -> embedded used (process list shows the embedded interpreter), deprecation notice once, external install reported with its version, receipts classified, nothing removed
- Q6 upgrade from the v6.0.13 VSIX and rollback to v6.0.13: receipts and `.qor/`/`.failsafe/` history unchanged (directory hashes before/after); after rollback v6.0.13 still finds its external install (or reports it missing, as before)
- Q7 remote hosts: Remote-SSH/WSL/Dev Container install picks the remote target's VSIX runtime, or the row records `untested`
- Q8 Qortara activation with entitlement unrecorded -> refusal; after the owner's decision (if recorded) a native read-only `ALLOW` and `BLOCK`, and revoke with no fallback
- Q9 all 8 targets: `probe-runtime.cjs` on their own runners via the owner-dispatched `native-vsix-qualification.yml` at the exact head; owner decision 7 makes 8/8 `verified` a release gate
- Q10 conformance probe (`qor-conformance-probe.cjs --embedded`) positive and falsifying fixtures pass at 0.176.1 (#463 acceptance 3-4)
- Q11 signing rehearsal (owner): the owner's chosen identity signs a win32-x64 runtime, `validate-vsix --signed` passes, `signtool verify /pa` names `MythologIQ Labs, LLC`, and the signed launchers run; until then the row is `blocked: signing identity` and v6.1.0 is not releasable

### Unit Tests

- `src/test/scripts/qorConformanceProbe.test.cjs` - T5.1 `--embedded` with a runtime whose `qor-logic --version` prints `0.176.0` fails the probe naming the version; the real runtime passes
- `runtimeSigning.test.cjs`:
  - T5.2 a fixture PE with a synthetic certificate table appended and its security directory and checksum set strips back to the original bytes; a PE with one changed byte before the table does not; a launcher whose trailing data exceeds 64 KiB fails
  - T5.3 `validate-runtime --signed` accepts a fixture tree whose only changes are such PE files and rejects one where a `.py` file also changed

## Definition of Done

### Deliverable: embedded runtime (Phase 1)

- **D1**: every target VSIX contains a trimmed CPython 3.11.18 + Qor-logic 0.176.1 runtime reproducible from the committed lock, under 24 MiB, licensed, noticed and SBOM-described per LD8, LD8a and LD19.
- **D2**: the `scripts/embedded-runtime/*` modules, lock and allowlist as named; `validate-vsix.cjs` call site; qualification workflow leg and probe step (owner GO).
- **D3**: ledger implement and seal entries for PR-1; `THIRD_PARTY_NOTICES.md`; plan-cited evidence under `.failsafe/governance/evidence/issue-463/`.
- **D4**: T1.1-T1.11 pass; real win32-x64 VSIX validates; `probe-runtime.cjs` passes on win32-x64; a second build reproduces the manifest digest; the owner-dispatched qualification run shows the probe on all 8 legs.

### Deliverable: embedded discovery and host exposure (Phases 2-3)

- **D1**: no Qor-logic code path spawns a user Python or pip; corrupt/missing runtime fails closed with the path named; external installs detected without execution and reported; consented reinstall with backup and restore; readiness panel replaces the install banner.
- **D2**: `embeddedRuntime.ts`, `legacyInstalls.ts`, `skillBackups.ts`, `embeddedRuntimeActivation.ts`, `qorRunTypes.ts`, `runtimePathContribution.ts`; deleted modules as listed; settings deprecation; `qor-logic-consumer.md` and the contract test updated.
- **D3**: ledger entries for PR-2; implement record lists each deleted or rewritten test's disposition and the LD21 measurements.
- **D4**: T2.1-T2.8, T3.1-T3.2 and the readiness test pass; extension-host suites pass; `npm run test:node` 0 failures.

### Deliverable: provider interface (Phase 4)

- **D1**: one routing contract; embedded default offline; native Qortara route opt-in, machine-scoped, entitlement-gated, no non-ALLOW-to-ALLOW path, no fallback after revocation.
- **D2**: `src/governance/provider/*` as named; settings and commands.
- **D3**: ledger entries for PR-3; `governance-provider.md` contract.
- **D4**: T4.1-T4.8 pass; embedded provider real `ALLOW`/`BLOCK` on win32-x64.

### Deliverable: qualification, signing support and documentation (Phase 5)

- **D1**: #463 acceptance evidence: frozen target documented and validated, mismatched installs visible and remediable, positive and falsifying conformance fixtures, last-tested version advanced only with a linked passing probe.
- **D2**: `TESTED_AGAINST_QOR_LOGIC_VERSION` per LD16; LD20 tooling; docs as listed.
- **D3**: ledger entries for PR-4; FEATURE_INDEX, ARCHITECTURE_INDEX, GOVERNANCE_INDEX updated.
- **D4**: Q1-Q11 rows recorded with evidence or explicit `untested`/`blocked`; T5.1-T5.3 pass.

**Not claimed**: that agent hosts which do not use VS Code's environment collection see the launcher; that skill text using bare `python -c` works without a system Python; that any target is releasable before its Q9 row is `verified`; that Windows VSIXs are signed before Q11 is `verified`; protection against a same-user attacker who rewrites the extension bundle or the runtime and its manifest; native Qortara use before the owner records the entitlement decision; a hosted Qortara adapter; any Qor skill retirement; a release.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX003 | MODIFIED | `src/test/extension/installSkillsHandler.test.ts` | `failsafe.bootstrap` installs skills through the embedded runtime and never opens a wheel dialog |
| FX033 | MODIFIED | `src/test/qorlogic/embeddedRuntime.test.cjs` | a set `failsafe.qorlogic.pythonPath` is deprecated: the spawned interpreter stays embedded and the setting's interpreter is never spawned (T2.5) |
| FX360 | MODIFIED | `src/test/qorlogic/QorLogicSkillIngestor.test.ts` | SOURCE.yml ingestion reads skills installed by the embedded runtime (argv `-I -B`, T2.4) |
| FX361 | MODIFIED | `src/test/qorlogic/QorLogicSkillIngestor.test.ts` | provenance is synthesized after the embedded install phase |
| FX362 | MODIFIED | `src/test/qorlogic/legacyInstallClassify.test.cjs` | PyPI ingestion retired; the FEATURE_INDEX row is marked retired, not deleted (owner decision 3); existing PyPI installs are detected and classified below/equal/above/unknown without execution (T2.6), replaced by the NEW embedded install row |
| FX363 | MODIFIED | `src/test/qorlogic/embeddedRuntime.test.cjs` | interpreter auto-detection retired (row marked retired, not deleted) with the resolver; replaced by embedded runtime verification (T2.1-T2.3) |
| FX369 | MODIFIED | `src/test/qorlogic/QorLogicSkillIngestor.test.ts` | claude scaffold installed through the embedded runtime writes a receipt that verifies |
| FX370 | MODIFIED | `src/test/qorlogic/QorLogicSkillIngestor.test.ts` | codex scaffold installed through the embedded runtime writes a receipt that verifies |
| NEW (embedded runtime build) | NEW | `src/test/scripts/embeddedRuntimeBuild.test.cjs` | digest, allowlist, reproducibility, six-pattern guardrail, license, launcher injection and isolation, SBOM (T1.1-T1.6, T1.10-T1.11) |
| NEW (VSIX runtime validation) | NEW | `src/test/scripts/validateVsixRuntime.test.cjs` | manifest, architecture, mode and budget rules (T1.7-T1.9) |
| NEW (embedded install and readiness) | NEW | `src/test/roadmap/governanceReadiness.test.cjs` | readiness panel shows runtime, skills and workspace states from the payload |
| NEW (skill backup and restore) | NEW | `src/test/qorlogic/legacyInstallClassify.test.cjs` | consented reinstall writes a restorable backup (T2.8) |
| NEW (runtime PATH launcher) | NEW | `src/test/qorlogic/runtimePathContribution.test.cjs` | PATH prepend and clear (T3.1-T3.2) |
| NEW (governance provider routing) | NEW | `src/test/governance/providerRouting.test.cjs` | no non-ALLOW result is replaced by another provider; workspace settings cannot route (T4.2-T4.4, T4.8) |
| NEW (Qortara activate/revoke) | NEW | `src/test/governance/qortaraNativeProvider.test.cjs` | entitlement refusal, consent, revoke resets routes with no fallback (T4.5-T4.7) |
| NEW (runtime release signing) | NEW | `src/test/scripts/runtimeSigning.test.cjs` | signed PE strips back to the locked unsigned bytes; launcher overlay bound (T5.2-T5.3) |

FEATURE_INDEX row numbers for NEW entries are assigned at implementation.

## CI Commands

- `npm run compile && npm run bundle` (in `FailSafe/extension`) - TypeScript and bundle
- `npm run test:node` - test:node suites including the T1-T5 `.test.cjs`
- `node scripts/package-target.cjs win32-x64 --out <tmp>/failsafe-win32-x64.vsix` then `node scripts/validate-vsix.cjs <tmp>/failsafe-win32-x64.vsix win32-x64` - real VSIX with runtime, LD10 checks
- `node scripts/embedded-runtime/probe-runtime.cjs <tmp>/failsafe-win32-x64.vsix` - LD18 probe on the host target
- `npm test` (extension host) - updated install and bootstrap suites (Phase 2)
- `node scripts/qor-conformance-probe.cjs --embedded runtime` - conformance at 0.176.1 (Phase 5)
- `native-vsix-qualification.yml` - owner-dispatched only, at the exact head of PR-1 and PR-4 (Q9)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-v610-463-embedded-governance.md`
