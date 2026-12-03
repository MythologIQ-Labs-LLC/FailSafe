# Plan: embedded Qor-logic 0.176.1 governance runtime and governance-provider interface (v6.1.0)

**change_class**: feature
**doc_tier**: system
**iteration**: 1
**Risk Grade**: L3 (ships executable interpreter code in every VSIX, replaces the process-spawn trust path, adds an optional remote provider with credentials)
**Baseline**: protected `main@cabef6167267f4b78dc0181ff93f8088cf7ee012`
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
- limitations: runtime integrity is verified against a lock compiled into the extension bundle, so a same-user process able to rewrite both the bundle and the runtime is out of scope (the VSIX itself is not FailSafe-signed; Marketplace signing is the outer control); verification happens once per activation before first use, so a same-user write between verification and a spawn (TOCTOU) is not detected; the trimmed standard library is derived from Qor-logic 0.176.1's import closure, and a code path that imports an omitted module fails with `ModuleNotFoundError` (mitigated by the full-suite and conformance probes in Phases 1 and 5, not eliminated); `git` stays a prerequisite (Qor-logic scripts invoke `git`; `gh` and `node` only for optional scripts); the PATH launcher reaches only shells that VS Code's `EnvironmentVariableCollection` governs (integrated terminals and hosts that use them), not agent hosts that spawn their own processes; Qor-logic skill bodies still say `python -c "from qor..."` in places, and that literal works only where a system Python with qor-logic exists, the `qor-logic` launcher and `qor-python` launcher are the supported entry points; only `win32-x64` can be executed on this development host, the other seven targets are qualified on their own runners (Phase 5) and stay `untested` in the support matrix until then; the hosted Qortara adapter reaches only read-only evaluators already served (`qortara_capabilities`, `qortara_policy_evaluate`, `qortara_gate_validate`, `qortara_chain_verify`), not local status; startup compiles `.py` sources in memory every run (`-B`), cold-start time is measured, not optimized
- non_goals: modifying Qor-logic upstream sources, releases, tags or checksums; editing the frozen wheel's code or skill/agent bodies; changing the `.github/workflows/**` files (the guardrail is satisfied by construction, LD9); bundling Qortara Logic code; retiring, hiding or renaming any `qor-*` skill (#668 replacement-before-retirement rule); the Agent Failsafe adapter and Bicameral Python paths (`AdapterService.ts`, `integrations/bicameral/install-handler.ts`), which are not Qor-logic; raising the 30 MiB VSIX ceiling; the native `qortara_status` pilot (PR #682 owns it and plugs into the Phase 4 interface under its own audit)
- exclusions: none

## Open Questions

None blocking. Two facts are verified empirically inside Phase 1 with fail-closed outcomes rather than assumed: (a) the musl CPython builds load compiled extension modules (`rpds` `.so`) on Alpine; (b) cold start of `qor-logic --version` under `-I -B` stays under 5 s on win32-x64. If (a) fails for a target, that target's package build fails (`embedded-runtime-probe-failed`) and the release cannot produce 8 targets; that is reported, not worked around.

## Owner decisions (2026-11-26, this planning dialogue)

1. Runtime: trimmed python-build-standalone CPython bundled per target (not a full runtime with a raised ceiling, not a download-on-first-use pack).
2. Delivery: this one audited program plan, delivered as sequential PRs, each with its own `/qor-implement` and independent `/qor-substantiate`: PR-1 = Phase 1 (+ license reconciliation); PR-2 = Phases 2-3; PR-3 = Phase 4; PR-4 = Phase 5.
3. Legacy: the embedded runtime is authoritative. `failsafe.qorlogic.pythonPath` is deprecated and ignored for governance; external installs are reported, never used or removed; the wheel picker and all pip paths are removed; existing receipts and `.qor/`/`.failsafe/` history are preserved; skills are reinstalled only with consent.
4. Qortara: interface plus a gated hosted read-only adapter; #682's native pilot plugs into the same interface.
5. Licensing (recorded owner grant, #463 issuecomment-7175659083, 2026-11-25T21:52:57Z, author Knapp-Kevin): Qor-logic 0.176.1 implementation and assets are incorporated, modifiable and redistributable under Apache-2.0 within FailSafe; reconcile license metadata and notices including the stale "QorLogic 0.13.0" Licensed Work reference; preserve original upstream releases, tags, checksums and historical licensing records; preserve third-party licenses; Qortara Logic remains separately licensed.

## Locked decisions and evidence

- **LD1 (pinned inputs)**: python-build-standalone release `20261124`, CPython `3.11.18`, `install_only_stripped` archives, digests from the GitHub release API (`gh api repos/astral-sh/python-build-standalone/releases/tags/20261124`):
  - win32-x64 `x86_64-pc-windows-msvc` `ae1f5a86e700982f23eefec97fd71622a5719b5b7b952c0a43bad94c63a47825` (25491206 B)
  - win32-arm64 `aarch64-pc-windows-msvc` `8419f693602c25f4d268a8881c80703154bed3cf25af2ba8e11062c060258733` (24520363 B)
  - linux-x64 `x86_64-unknown-linux-gnu` `d873f435e58d396a18858d4f52a335f1abe8cea385cb9d411ec511f958249d54` (30820690 B)
  - linux-arm64 `aarch64-unknown-linux-gnu` `564634e82b57d0b7bb98172594614a693a716bf2c5b33a66a2716c19ffb0233e` (31173550 B)
  - alpine-x64 `x86_64-unknown-linux-musl` `f02ac421d90d5168d956d058c4cf22ea4dab8c727f8387099bff488af1cc39b7` (29663072 B)
  - alpine-arm64 `aarch64-unknown-linux-musl` `c93c170dc626ca9be0b04f9796d06c64c73e26625b74d41da2631240a4c401f4` (29930103 B)
  - darwin-x64 `x86_64-apple-darwin` `3dd4e8c5fb66e8fa9bfcf5cb79d1c199d95aa04e93f9eedcc341e9622812165f` (26932389 B)
  - darwin-arm64 `aarch64-apple-darwin` `e9840948169972436f80241773458cdb95923a639f652c01bdc3f1066e45f113` (27017942 B)
  Python packages, versions as installed with qor-logic 0.176.1 on this host (`importlib.metadata.version`): `qor_logic-0.176.1-py3-none-any.whl` sha256 `dd6eec66ce54b3f13f19b6af2cd802b02dde1787142b2f81a27a7ba8ee5c0e31` (equal to `git show cabef616:FailSafe/extension/src/qorlogic/frozenWheel.ts | grep -n FROZEN_QOR_WHEEL_SHA256` -> `12:export const FROZEN_QOR_WHEEL_SHA256 = 'dd6eec66...0e31'`, and to the release `SHA256SUMS` verified 2026-11-25), `jsonschema 4.26.0`, `referencing 0.37.0`, `rpds-py 2026.9.1`, `attrs 26.1.0`, `jsonschema-specifications 2025.9.1`, `typing_extensions 4.16.0`, `PyYAML 6.0.3`. Per-target wheel digests are copied into the runtime lock from PyPI's JSON API `digests.sha256` and re-verified against the downloaded bytes; PyPI cp311 wheels exist for rpds-py on all 8 platforms and for PyYAML on 7 (no `win_arm64`); win32-arm64 uses PyYAML's pure-Python `yaml` package taken from the PyYAML 6.0.3 sdist (`lib/yaml/`, sdist digest pinned), which PyYAML supports when the C extension is absent.
- **LD2 (size)**: measured on this host (CPython 3.11.9, importing every `qor` submodule via `pkgutil.walk_packages`, 516 modules, 0 failures; scratch script `qorclosure.py`): closure files = stdlib .py 4.13 MB + interpreter/extension binaries 8.28 MB + third-party 2.05 MB + `qor` package 6.19 MB = 20.6 MB uncompressed, 7.64 MB deflate-9. An AST scan of every import statement in `qor` (`qorlazy.py`) names 116 modules whose top level set adds no third-party package beyond the above; unresolvable names are `coverage` (optional), `fcntl` (POSIX-only, present on POSIX builds) and `doc_integrity_strict` (script-relative). The current VSIX is about 7.0 MB (`dist-vsix/targets.json`). Budget: per-target VSIX at most 24 MiB, asserted at build, leaving 6 MiB to the unchanged ceiling (`git show cabef616:FailSafe/extension/scripts/validate-vsix.cjs | grep -n 'assertVsixUnderCeiling('` -> `256:  assertVsixUnderCeiling(vsixPath, 30 * 1024 * 1024);`).
- **LD3 (allowlist, declarative)**: the trimmed standard library is a committed data file, `FailSafe/extension/scripts/embedded-runtime/stdlib-allowlist.json`: package-relative module names plus the interpreter files per platform family (`windows`, `linux-gnu`, `linux-musl`, `darwin`). It is generated once by `scripts/embedded-runtime/derive-stdlib-allowlist.py` (import closure + AST scan, LD2) and reviewed as data; the build never derives it. Excluded by construction: `ensurepip`, `pip`, `venv`, `idlelib`, `tkinter`, `turtledemo`, `test`, `lib2to3`, `pydoc_data`, `readline`, `curses`, `sqlite3`, `ssl`/`_ssl` and OpenSSL libraries unless the closure contains them.
- **LD4 (runtime lock)**: `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` holds LD1's archive names and digests, the wheel digests per target, the allowlist's sha256, and, per target, the expected sha256 of the produced runtime integrity manifest. It is a value: the build reads it and refuses on any mismatch; the extension bundle imports it (esbuild JSON import into `dist/extension/main.js`), so the expected manifest digest travels with the code that checks it.
- **LD5 (runtime integrity manifest)**: each built runtime carries `runtime/MANIFEST.json` = sorted `[{path, size, sha256, mode}]` for every file under `runtime/` except itself, plus `target`, `python`, `qorLogic`. No timestamps. Its sha256 must equal the lock's entry for the target; two independent builds of the same target from the same lock must produce byte-identical manifests (reproducibility, T1.3).
- **LD6 (install without executing the target interpreter)**: wheels are installed by extraction into `runtime/<site-packages>` (`Lib/site-packages` on Windows, `lib/python3.11/site-packages` elsewhere) with their `*.dist-info`, no entry-point scripts, no `pip`, no bytecode; the `qor-logic` entry point is replaced by launchers (LD11). Tar is read with the build host's `tar` (bsdtar on Windows 10+, GNU or bsdtar elsewhere); zip with `yauzl` (today only a transitive dependency: `node_modules/@vscode/vsce/package.json:69 "yauzl": "^3.2.1"`), added as an exact-version direct devDependency in `FailSafe/extension/package.json` and `package-lock.json` (Phase 1 Affected Files), never relied on through hoisting. This lets one host build all 8 targets.
- **LD7 (interpreter invocation)**: every Qor-logic spawn uses the embedded interpreter with `-I -B` (`-I` implies `-E -s -P`: ignore `PYTHON*` variables and user site, never prepend the script or cwd directory; `-B`: never write bytecode into the extension directory). This replaces today's `-P` (`git show cabef616:FailSafe/extension/src/qorlogic/substrate/QorScriptInvoker.ts | grep -n "'-P', '-m'"` -> `64:    const args = [...py.args, '-P', '-m', ...`). The trusted-path rule (`shared/exec/trustedExecutable.ts`) applies unchanged: the interpreter lives under the extension's install directory, outside any workspace folder.
- **LD8 (license reconciliation)**: the wheel stays the pinned input byte-for-byte. In the built runtime only, `qor_logic-0.176.1.dist-info/licenses/LICENSE` (upstream BSL-1.1 text naming "QorLogic 0.13.0", Change Date 2030-04-16, Change License Apache-2.0) is preserved verbatim as `licenses/LICENSE.upstream-0.176.1-BSL-1.1.txt`, `licenses/LICENSE` becomes FailSafe's Apache-2.0 text, `METADATA` gains `License-Expression: Apache-2.0` in place of its upstream license field, and `RECORD` is rewritten for exactly those changed files. A new `FailSafe/extension/THIRD_PARTY_NOTICES.md` states: the owner grant (link, date), that the "QorLogic 0.13.0" Licensed Work name in the historical record is a stale reference that the grant supersedes for the embedded copy, the upstream release/tag/checksums left unchanged, CPython PSF-2.0, python-build-standalone's bundled-library licenses (copied from each archive's license files that survive the allowlist), and the MIT/PSF licenses of jsonschema, referencing, rpds-py, attrs, jsonschema-specifications, typing_extensions and PyYAML. Qortara Logic is named as separately licensed and not bundled.
- **LD9 (guardrail compatibility by construction)**: `git show cabef616:.github/workflows/vsix-proprietary-guardrails.yml | grep -nE '"(proprietary/|internal/|private/|\.env)"'` -> `57: "proprietary/"`, `58: "internal/"`, `59: "private/"`, `60: ".env"`, applied with `grep -i` to every VSIX path; `.vscodeignore` drops `**/internal/**`, `**/private/**`, `**/proprietary/**` (`git show cabef616:FailSafe/extension/.vscodeignore | grep -n 'internal'` -> `74:**/internal/**`). The build refuses (`embedded-runtime-prohibited-path`) if any runtime path matches those four patterns as the workflow evaluates them (`grep -i` basic regex, so `.` matches any character). The allowlist therefore excludes `pip/_internal`, `venv`, `ensurepip`; any allowlisted module whose path would match is a build failure surfaced to the owner, not a workflow edit.
- **LD10 (VSIX validation)**: `scripts/validate-vsix.cjs` gains, per target: `runtime/MANIFEST.json` present and its sha256 equals the lock; every archive entry under `extension/runtime/` is listed in the manifest with matching size and sha256 and nothing extra; every PE/ELF/Mach-O file under `runtime/` matches the target's format and architecture (reusing `native-targets.cjs` header parsing; `git show cabef616:FailSafe/extension/scripts/native-targets.cjs | grep -n '"alpine-arm64"'` -> `21:  "alpine-arm64": { prebuild: "linuxmusl-arm64", format: "ELF", arch: "arm64" },`); the LD9 path rule; and the LD2 24 MiB budget in addition to the existing 30 MiB ceiling. The existing exactly-one-`.node` rule is unchanged (runtime binaries are `.pyd`/`.so`/`.dll`/`.dylib`/executables, not `.node`).
- **LD11 (launchers)**: `runtime/bin/` holds `qor-logic` and `qor-python` launchers (`.cmd` on Windows, POSIX `sh` elsewhere) that exec the embedded interpreter with `-I -B` (`-m qor.cli "$@"` and `"$@"` respectively). FailSafe prepends only `runtime/bin` to `PATH` through `context.environmentVariableCollection` when the runtime verifies, and removes it when verification fails or the extension deactivates. It never installs a `python` name.
- **LD12 (provider boundary)**: governance decisions from providers are inputs to FailSafe's existing gates; no provider result raises a decision that Sentinel, SHIELD, G4 or owner approval would block. Decision values are a closed enum `ALLOW | BLOCK | VETO | UNAVAILABLE | TIMEOUT | ERROR`. A capability route names exactly one provider. When the routed provider returns anything but `ALLOW`, the result is that value; FailSafe never consults another provider for the same request (no BLOCK-to-ALLOW, timeout-to-ALLOW or unavailable-to-ALLOW path).
- **LD13 (Qortara activation)**: off by default (`failsafe.governance.qortara.enabled: false`); enabling requires the connect command, explicit egress consent text naming the endpoint and the data sent, and stores the credential only in `context.secrets` (SecretStorage). Revoke deletes the secret and resets every Qortara route to embedded with a visible notice. Until the owner records the Qortara distribution/entitlement decision required by #668 gate 1, the adapter's `capabilities()` returns `[]` and the connect command reports `qortara-entitlement-unrecorded`; this is a code constant flipped only by a later governed change.
- **LD14 (existing install surfaces)**: today's surfaces that Phases 2-3 replace, cited at `cabef616`:
  - interpreter resolution: `git show cabef616:FailSafe/extension/src/qorlogic/PythonInterpreterResolver.ts | grep -n 'globalValue'` -> `110:    const userPath = this.config.inspect<string>(SETTING_KEY)?.globalValue;`
  - wheel picker: `git show cabef616:FailSafe/extension/src/extension/installSkillsHandler.ts | grep -n 'openLabel'` -> `53:        openLabel: "Select Qor-logic 0.176.1 verified wheel",`
  - setting: `git show cabef616:FailSafe/extension/package.json | grep -n 'qorlogic.pythonPath'` -> `406:        "failsafe.qorlogic.pythonPath": {`
  - skill install spawn: `git show cabef616:FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts | grep -n "'qor.cli', 'install'"` -> `178:      '-P', '-m', 'qor.cli', 'install',`
  - versions: `git show cabef616:FailSafe/extension/src/qorlogic/hostLayouts.ts | grep -nE '^export const (MIN|FROZEN|TESTED)'` -> `80: MIN_QOR_LOGIC_VERSION = "0.31.1"`, `83: FROZEN_QOR_LOGIC_VERSION = "0.176.1"`, `103: TESTED_AGAINST_QOR_LOGIC_VERSION = "0.169.0"`
  - spawn-site inventory: `git show cabef616:FailSafe/extension/src/test/shared/exec/no-bare-exec.test.cjs | grep -n 'exactly 9'` -> `132:  assert.equal(r2g, 9, 'exactly 9 python sites carry -P');`
  - receipt shape (upstream, `qor/install.py:42-45` in the installed 0.176.1): `{"files": installed}`, no version field.
- **LD15 (legacy receipt classification)**: an existing host receipt is classified by comparing each listed file's sha256 to the embedded 0.176.1 variant file for that host (`qor/dist/variants/<host>/`): `matches-embedded-0.176.1`, `differs` (another version or local edits), `unverifiable` (receipt fails `verifyHostInstallReceipt`). Nothing is rewritten without the existing consent modal; `differs` shows the reinstall action, never an automatic overwrite.
- **LD16 (versions)**: `TESTED_AGAINST_QOR_LOGIC_VERSION` advances to `0.176.1` only in Phase 5 and only with a linked passing conformance probe run against the embedded runtime (#463 acceptance 4). `MIN_QOR_LOGIC_VERSION` is removed with the external path (the embedded version is exact).
- **LD17 (workspace fragility)**: `workspace_fragility_check` at plan time reports `high` (333 historical ledger-chain findings, 53 active branches, 3 dirty gate artifacts in the main checkout), pre-existing; the program is isolated on its own branch and worktree and delivered in four PRs.

## Phase 1: reproducible trimmed runtime, packaging, validation, license (PR-1)

### Affected Files

- `FailSafe/extension/src/test/scripts/embeddedRuntimeBuild.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/test/scripts/validateVsixRuntime.test.cjs` - NEW (test:node)
- `FailSafe/extension/scripts/embedded-runtime/runtime-lock.json` - NEW, LD4
- `FailSafe/extension/scripts/embedded-runtime/stdlib-allowlist.json` - NEW, LD3
- `FailSafe/extension/scripts/embedded-runtime/derive-stdlib-allowlist.py` - NEW, maintainer tool (not run by the build)
- `FailSafe/extension/scripts/embedded-runtime/build-runtime.cjs` - NEW: `buildRuntime({target, lock, allowlist, cacheDir, outDir}) -> {manifestSha256, bytes}`
- `FailSafe/extension/scripts/embedded-runtime/runtime-manifest.cjs` - NEW: `createManifest(dir, meta)`, `verifyTree(dir, manifest)` (shared by build, validate and tests)
- `FailSafe/extension/scripts/embedded-runtime/license-reconcile.cjs` - NEW, LD8
- `FailSafe/extension/scripts/package-target.cjs` - build the target's runtime into `runtime/` before `vsce`, re-include `!runtime/**` in the temporary ignore file
- `FailSafe/extension/scripts/package-all-targets.cjs` - record per-target runtime manifest sha256 in `targets.json`
- `FailSafe/extension/scripts/validate-vsix.cjs` - LD10 checks
- `FailSafe/extension/.vscodeignore` - `runtime/**` excluded by default (only package-target re-includes it); stale comment at :37-42 corrected
- `FailSafe/extension/THIRD_PARTY_NOTICES.md` - NEW, LD8; added to the VSIX required entries
- `.gitignore` - `FailSafe/extension/runtime/` and the download cache
- `FailSafe/extension/package.json`, `FailSafe/extension/package-lock.json` - `yauzl` exact-version devDependency (LD6)

### Changes

`build-runtime.cjs` steps, each failing closed with a named reason: read lock; fetch the archive and wheels into `cacheDir` only if absent (HTTPS from the lock's URLs), then verify sha256 of every input before use (`embedded-runtime-input-digest`); extract from the archive only allowlisted members (`embedded-runtime-allowlist-miss` if an allowlisted member is absent); extract wheels into site-packages (LD6); apply LD8; write launchers (LD11); refuse LD9 path matches; write `MANIFEST.json` (LD5) and compare its sha256 to the lock (`embedded-runtime-manifest-drift`). Output sizes are reported. The first implementation run fills the lock's manifest digests and allowlist sha; the lock is then committed and every later build must reproduce it.

Runtime probe (`embedded-runtime-probe-failed` on failure), executed for the host target and for every target whose runner is available: `runtime/<python> -I -B -c "import qor.cli, jsonschema, yaml, rpds; print('ok')"`, then `qor-logic --version` = `0.176.1` via the launcher, `qor-logic list --available` non-empty, and the cold-start time recorded.

### Unit Tests

- `embeddedRuntimeBuild.test.cjs`:
  - T1.1 a lock entry whose archive digest differs from the cached bytes makes `buildRuntime` reject with `embedded-runtime-input-digest` and leaves `outDir` absent (fixture archive, no network)
  - T1.2 an allowlist naming a member absent from the fixture archive rejects with `embedded-runtime-allowlist-miss`
  - T1.3 two builds of the same fixture target produce byte-identical `MANIFEST.json`; changing one extracted byte changes the manifest sha and the build rejects with `embedded-runtime-manifest-drift`
  - T1.4 a fixture archive containing `Lib/venv/x.py` or `pip/_internal/y.py` (allowlisted on purpose) rejects with `embedded-runtime-prohibited-path`; the rule reproduces the workflow's four `grep -i` patterns exactly (table of 8 matching and 8 non-matching paths)
  - T1.5 `license-reconcile` on the real 0.176.1 dist-info: the upstream BSL text is byte-identical at `LICENSE.upstream-0.176.1-BSL-1.1.txt`, `LICENSE` equals FailSafe's Apache-2.0 text, `METADATA` license field is `Apache-2.0`, and every `RECORD` row's hash matches its file
  - T1.6 launchers: the generated `qor-logic.cmd` / `qor-logic` pass `-I -B -m qor.cli` and forward arguments containing spaces and `&`/`;` unchanged (executed on the host family; argument echo fixture)
- `validateVsixRuntime.test.cjs` (fixture VSIX zips built in a temp dir):
  - T1.7 a VSIX whose `runtime/` has an extra file, a missing file or a changed byte relative to `MANIFEST.json` fails validation naming the path
  - T1.8 a `runtime/` ELF arm64 binary inside a `linux-x64` VSIX fails with the header mismatch; the matching architecture passes
  - T1.9 a VSIX over 24 MiB fails the budget while under 30 MiB; a manifest whose sha differs from the lock fails
- Real-artifact checks (CI Commands): `package-target.cjs win32-x64` then `validate-vsix.cjs` on the real VSIX; the runtime probe on win32-x64.

## Phase 2: embedded discovery and verification replaces external provisioning (PR-2)

### Affected Files

- `FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/test/qorlogic/legacyReceiptClassify.test.cjs` - NEW (test:node)
- `FailSafe/extension/src/test/shared/exec/no-bare-exec.test.cjs` - the R2 rule becomes "every embedded python argv carries `-I`", with the new inventory count recorded from the implemented tree
- `FailSafe/extension/src/qorlogic/embeddedRuntime.ts` - NEW: `resolveEmbeddedRuntime(extensionPath, platform, arch, lock) -> Promise<EmbeddedRuntime>`; `EmbeddedRuntime = { command, baseArgs: ['-I','-B'], python: '3.11.18', qorLogic: '0.176.1', binDir }`; rejects with `embedded-runtime-missing | embedded-runtime-target-mismatch | embedded-runtime-corrupt:<path>`; verification uses `runtime-manifest` logic ported to TypeScript (`verifyTree`), result memoized per activation
- `FailSafe/extension/src/qorlogic/legacyReceipts.ts` - NEW, LD15
- `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts`, `substrate/QorScriptInvoker.ts`, `qorCliRun.ts`, `shadow-genome-client.ts` - take an `EmbeddedRuntime` instead of `PythonInterpreterResolver`
- `FailSafe/extension/src/extension/bootstrapServers.ts`, `substrate-command.ts`, `main.ts` - wire `resolveEmbeddedRuntime`; the B223 config-key defect disappears with the resolver
- `FailSafe/extension/src/extension/installSkillsHandler.ts`, `bootstrapWorkspace.ts`, `bootstrapAssembleReport.ts` - remove the wheel dialog and pip phases; phases become `runtime-verify -> qorlogic-install -> provenance -> refresh`
- `FailSafe/extension/src/qorlogic/qorLogicInstallRecord.ts`, `consumer/*`, `roadmap/services/WorkspaceArtifactBuilder.ts`, `HubSnapshotService.ts` - version status from `EmbeddedRuntime` (exact), plus LD15 classification
- `FailSafe/extension/src/roadmap/routes/installAuthorization.ts` - consent text describes the embedded runtime (the stale "installs or upgrades the qor-logic Python package" text is removed)
- `FailSafe/extension/src/roadmap/ui/modules/install-skills-card.js`, `install-skills-modal.js`, `install-skills-progress.js`, `settings.js` - phase labels and status text; runtime state `verified | corrupt | missing`
- DELETE: `PythonInterpreterResolver.ts`, `QorLogicPackageInstaller.ts`, `frozenWheel.ts`, `frozenWheelInstall.ts`, `qorDependencyPreflight.ts`, `qorPackageEnsure.ts` and their extension-host suites; their behavior tests are replaced by `embeddedRuntime.test.cjs`. `src/qorlogic/` trusted-path tests (`pythonResolution.adversarial`, `pythonSafePath`, `.junctionOrder.source`, `.tempHygiene`) are rewritten against the embedded path or removed with the resolver, each disposition listed in the implement record
- `FailSafe/extension/package.json` - `failsafe.qorlogic.pythonPath` gains `markdownDeprecationMessage`; command titles lose "install qor-logic"

### Changes

At activation FailSafe resolves and verifies the embedded runtime once; every Qor-logic spawn takes the verified `EmbeddedRuntime`. A set `failsafe.qorlogic.pythonPath` produces one information message per machine ("ignored for governance; FailSafe uses its embedded Qor-logic 0.176.1") and is otherwise unused. No code path spawns a user Python for Qor-logic. A corrupt or missing runtime yields an explicit Console and command error naming the first failing path and the reinstall action ("reinstall the FailSafe extension"); no fallback interpreter.

### Unit Tests

- `embeddedRuntime.test.cjs` (temp runtime trees built with `runtime-manifest.cjs`):
  - T2.1 a valid tree resolves to `baseArgs ['-I','-B']`, versions `3.11.18` / `0.176.1`, `binDir` inside the tree
  - T2.2 a changed byte, an extra file under `runtime/`, a deleted file and a symlink/junction replacing a file each reject with `embedded-runtime-corrupt:<that path>`
  - T2.3 a manifest whose `target` differs from `platform-arch` rejects with `embedded-runtime-target-mismatch`; an absent `runtime/` rejects with `embedded-runtime-missing`
  - T2.4 `QorScriptInvoker` and the ingestor, given a fake `run`, receive argv `[<embedded python>, '-I', '-B', '-m', ...]` and never a bare `python`, `python3` or `py` (asserted on the recorded argv)
  - T2.5 with `failsafe.qorlogic.pythonPath` set to an existing interpreter, the recorded argv still names the embedded interpreter
- `legacyReceiptClassify.test.cjs`:
  - T2.6 a receipt whose hashes equal the embedded variant files -> `matches-embedded-0.176.1`; one changed hash -> `differs`; a receipt failing receipt verification -> `unverifiable`; classification writes nothing (directory hash before = after)
- Extension-host: the existing `installSkillsHandler` and `bootstrapSkillOutcome` suites updated to the new phases; a test that the wheel dialog API is never called.

## Phase 3: bundled skills through native host mechanisms (PR-2)

### Affected Files

- `FailSafe/extension/src/test/qorlogic/runtimePathContribution.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/qorlogic/runtimePathContribution.ts` - NEW: `applyRuntimePath(collection, runtime | undefined)`; prepends `runtime.binDir` with the platform delimiter, or clears the entry
- `FailSafe/extension/src/extension/main.ts` - call it after verification and on deactivate
- `FailSafe/extension/src/qorlogic/QorLogicSkillIngestor.ts` - unchanged host set (claude, codex, kilo-code, gemini; repo scope) now through the embedded runtime

### Changes

Skills and agents reach hosts through the existing consented `qor.cli install` path (receipts written by Qor-logic, verified by `verifyHostInstallReceipt`), now executed by the embedded interpreter, so a machine without Python can install them. Shells under VS Code's environment collection get `qor-logic` and `qor-python` on PATH. The support matrix (Phase 5) records per host whether it reads the installed skills and whether its shell sees the launcher.

### Unit Tests

- `runtimePathContribution.test.cjs`:
  - T3.1 a verified runtime prepends exactly `binDir` + delimiter to `PATH` (fake collection records `prepend('PATH', ...)`) and never contributes a variable named `PYTHON*`
  - T3.2 `undefined` runtime clears the PATH entry; applying twice does not duplicate it

## Phase 4: governance-provider interface and gated Qortara adapter (PR-3)

### Affected Files

- `FailSafe/extension/src/test/governance/providerRouting.test.cjs` - NEW (test:node), tests first
- `FailSafe/extension/src/test/governance/qortaraAdapter.test.cjs` - NEW (test:node)
- `FailSafe/extension/src/governance/provider/types.ts` - NEW: `Decision` enum (LD12), `CapabilityId` closed set (`governance-health`, `ledger-verify`, `policy-evaluate`, `gate-validate`), `GovernanceProvider { id, capabilities(): CapabilityId[], evaluate(req): Promise<ProviderResult> }`, `ProviderResult { decision, providerId, detail, evidenceRef? }`, `normalizeDecision(x): Decision` (unknown -> `ERROR`)
- `FailSafe/extension/src/governance/provider/router.ts` - NEW: `route(routes, providers, req) -> ProviderResult`; routes are data `{ [CapabilityId]: providerId }`, default all `embedded-qor`
- `FailSafe/extension/src/governance/provider/embeddedQorProvider.ts` - NEW: maps capabilities to `qor-logic governance-health`, `verify-ledger`, `policy`, gate validation through the embedded runtime; non-zero exit -> `BLOCK` with stdout/stderr detail, spawn failure -> `ERROR`, timeout -> `TIMEOUT`
- `FailSafe/extension/src/governance/provider/qortaraHostedProvider.ts` - NEW: read-only hosted evaluators through the existing `McpClientHost`; LD13 entitlement constant; timeout -> `TIMEOUT`, transport failure -> `UNAVAILABLE`
- `FailSafe/extension/src/governance/provider/qortaraCredentials.ts` - NEW: `connect`, `revoke` over `context.secrets`
- `FailSafe/extension/package.json` - settings `failsafe.governance.qortara.enabled` (default false), `failsafe.governance.routes` (object, default empty = embedded); commands `failsafe.governance.qortara.connect`, `failsafe.governance.qortara.revoke`
- Console consumer: the governance-health status tile reads `route(...)` for `governance-health` and shows provider id and decision

### Unit Tests

- `providerRouting.test.cjs`:
  - T4.1 forward and inverse coverage of the closed sets: every `Decision` value round-trips through `normalizeDecision`; every value `normalizeDecision` can return is in `Decision`; unknown strings -> `ERROR`
  - T4.2 for each non-ALLOW decision from the routed Qortara fake (`BLOCK`, `VETO`, `UNAVAILABLE`, `TIMEOUT`, `ERROR`, and a thrown exception) the router returns that decision (exception -> `ERROR`) and the embedded fake's `evaluate` call count is 0
  - T4.3 a route naming a provider that is absent or disabled returns `UNAVAILABLE`, not the embedded result
  - T4.4 a route for a capability not in the routed provider's `capabilities()` returns `UNAVAILABLE`
- `qortaraAdapter.test.cjs`:
  - T4.5 with the LD13 entitlement constant unset, `capabilities()` is `[]` and connect rejects `qortara-entitlement-unrecorded` without touching secrets
  - T4.6 with a test-only entitlement override, connect stores the credential only through the fake SecretStorage (never in settings or files: settings fake and temp dir unchanged), and revoke deletes it and resets routes to embedded
  - T4.7 a transport timeout maps to `TIMEOUT`, a refused connection to `UNAVAILABLE`, a well-formed `BLOCK` payload to `BLOCK`
- `embeddedQorProvider` against the real embedded runtime on win32-x64: a damaged fixture ledger -> `BLOCK`; an intact fixture -> `ALLOW` (positive and negative decision, CI Commands)

## Phase 5: installed qualification, conformance, documentation (PR-4)

### Affected Files

- `FailSafe/extension/scripts/qor-conformance-probe.cjs` - runs against the embedded runtime (`--embedded <runtime dir>`) in addition to `QOR_LOGIC_CLI_PYTHON`
- `FailSafe/extension/src/qorlogic/hostLayouts.ts` - `TESTED_AGAINST_QOR_LOGIC_VERSION = "0.176.1"` only with the passing probe linked (LD16); `MIN_QOR_LOGIC_VERSION` removed
- `.failsafe/governance/evidence/issue-463/` - qualification records
- Docs: `docs/architecture/integrations/qor-logic-consumer.md` (embedded contract and term homes), `docs/architecture/integrations/governance-provider.md` (NEW contract, registered in `ARCHITECTURE_INDEX.md` and `docs/GOVERNANCE_INDEX.md`), `docs/FEATURE_INDEX.md` (FX003, FX033, FX360-FX363, FX369-FX370 modified; new rows for the embedded runtime, runtime verification, provider routing, Qortara connect/revoke), `FailSafe/extension/README.md` (:24, :140, :191, settings table, Requirements: no Python), root `README.md`, `docs/wiki/Getting-Started.md`, `Skills-System.md`, `Troubleshooting-and-FAQ.md`, `Configuration-Reference.md`, `Security-Model.md`, `docs/SUBSTRATE_MODULES.md`, `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md`, `package.json` description (Marketplace)

### Changes

Qualification matrix recorded in `.failsafe/governance/evidence/issue-463/QUALIFICATION.md`, one row per case, with `verified | blocked | untested` and the evidence path:

- Q1 clean offline install on a Windows machine with no Python and no qor-logic: install the win32-x64 VSIX with networking disabled; runtime verifies; `failsafe.bootstrap` installs claude/codex skills; `qor-logic --version` in an integrated terminal prints `0.176.1`
- Q2 skill discovery in Claude Code and VS Code Copilot Agent Host 1.146 on that machine (skills listed); a real governed workflow (`/qor-status` via the launcher) runs
- Q3 positive and negative decisions: intact ledger `ALLOW`, damaged ledger `BLOCK`, through the Console tile
- Q4 corrupted resources: one byte changed in an installed runtime file -> `embedded-runtime-corrupt:<path>` shown, no spawn
- Q5 legacy conflict: machine with system Python + qor-logic 0.176.1 and `pythonPath` set -> embedded used (process list shows the embedded interpreter), deprecation notice once, receipts classified, nothing removed
- Q6 upgrade from v6.0.13 VSIX and rollback to v6.0.13: receipts and `.qor/`/`.failsafe/` history unchanged (directory hashes before/after)
- Q7 remote hosts: Remote-SSH/WSL/Dev Container install picks the remote target's VSIX runtime (or records `untested`)
- Q8 Qortara connect/revoke with entitlement unrecorded -> refusal; after the owner's decision (if recorded) a hosted read-only `ALLOW` and `BLOCK`
- Q9 the other seven targets: runtime probe on their runners via the existing `native-vsix-qualification.yml` dispatch (owner-approved dispatch only; CLAUDE.md budget rule) or recorded `untested`
- Q10 conformance probe (`qor-conformance-probe.cjs --embedded`) positive and falsifying fixtures pass at 0.176.1 (#463 acceptance 3-4)

### Unit Tests

- `src/test/scripts/qorConformanceProbe.test.cjs` - T5.1 `--embedded` with a runtime whose `qor-logic --version` prints `0.176.0` fails the probe naming the version; the real runtime passes
- `src/test/docs/integration-contracts.test.cjs` - the new `governance-provider` contract's cited lines resolve (existing citation test, extended by the new row)

## Definition of Done

### Deliverable: embedded runtime (Phase 1)

- **D1**: every target VSIX contains a trimmed CPython 3.11.18 + Qor-logic 0.176.1 runtime reproducible from the committed lock, under 24 MiB, licensed and noticed per LD8.
- **D2**: `build-runtime.cjs`, `runtime-manifest.cjs`, `license-reconcile.cjs`, lock and allowlist as named; `validate-vsix.cjs` LD10 checks.
- **D3**: ledger implement and seal entries for PR-1; `THIRD_PARTY_NOTICES.md`; plan-cited evidence under `.failsafe/governance/evidence/issue-463/`.
- **D4**: T1.1-T1.9 pass; real win32-x64 VSIX validates; runtime probe on win32-x64 prints `ok` and `0.176.1`; second build reproduces the manifest digest.

### Deliverable: embedded discovery and host exposure (Phases 2-3)

- **D1**: no Qor-logic code path spawns a user Python or pip; corrupt/missing runtime fails closed with the path named; legacy installs reported, untouched.
- **D2**: `embeddedRuntime.ts`, `legacyReceipts.ts`, `runtimePathContribution.ts`; deleted modules as listed; settings deprecation.
- **D3**: ledger entries for PR-2; implement record lists each deleted test's disposition.
- **D4**: T2.1-T2.6, T3.1-T3.2 pass; extension-host suites pass; `npm run test:node` 0 failures.

### Deliverable: provider interface (Phase 4)

- **D1**: one routing contract; embedded default offline; Qortara opt-in, SecretStorage-only, no non-ALLOW-to-ALLOW path.
- **D2**: `src/governance/provider/*` as named; settings and commands.
- **D3**: ledger entries for PR-3; `governance-provider.md` contract.
- **D4**: T4.1-T4.7 pass; embedded provider real `ALLOW`/`BLOCK` on win32-x64.

### Deliverable: qualification and documentation (Phase 5)

- **D1**: #463 acceptance evidence: frozen target documented and validated, mismatched installs visible and remediable, positive and falsifying conformance fixtures, last-tested version advanced only with a linked passing probe.
- **D2**: `TESTED_AGAINST_QOR_LOGIC_VERSION` per LD16; docs as listed.
- **D3**: ledger entries for PR-4; FEATURE_INDEX, ARCHITECTURE_INDEX, GOVERNANCE_INDEX updated.
- **D4**: Q1-Q10 rows recorded with evidence or explicit `untested`/`blocked`; T5.1 passes.

**Not claimed**: that agent hosts which do not use VS Code's environment collection see the launcher; that skill text using bare `python -c` works without a system Python; that the seven non-host targets work before their Q9 rows are verified; protection against a same-user attacker who rewrites the extension bundle; Qortara hosted use before the owner records the entitlement decision; any Qor skill retirement.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX003 | MODIFIED | `src/test/extension/installSkillsHandler.test.ts` | `failsafe.bootstrap` installs skills through the embedded runtime without a wheel dialog |
| FX033 | MODIFIED | `src/test/qorlogic/embeddedRuntime.test.cjs` | a set `failsafe.qorlogic.pythonPath` does not change the spawned interpreter (T2.5) |
| FX360 | MODIFIED | `src/test/qorlogic/embeddedRuntime.test.cjs` | skill ingestion argv uses the embedded interpreter with `-I -B` (T2.4) |
| FX361 | MODIFIED | `src/test/qorlogic/embeddedRuntime.test.cjs` | interpreter auto-detection replaced by embedded verification; corrupt tree rejected (T2.2) |
| FX362 | MODIFIED | `src/test/qorlogic/legacyReceiptClassify.test.cjs` | existing receipts classified without writes (T2.6) |
| FX363 | MODIFIED | `src/test/qorlogic/embeddedRuntime.test.cjs` | version status exact 0.176.1 from the verified runtime (T2.1) |
| FX369 | n/a-justified | `src/test/qorlogic/qorHostReceiptVerify.test.ts` | receipt verification unchanged, reused by LD15 |
| FX370 | n/a-justified | `src/test/qorlogic/qorHostInstallOutput.test.ts` | install output parsing unchanged |
| NEW (embedded runtime build) | NEW | `src/test/scripts/embeddedRuntimeBuild.test.cjs` | digest, allowlist, reproducibility, prohibited-path and license rules (T1.1-T1.6) |
| NEW (VSIX runtime validation) | NEW | `src/test/scripts/validateVsixRuntime.test.cjs` | manifest, architecture and budget rules (T1.7-T1.9) |
| NEW (runtime PATH launcher) | NEW | `src/test/qorlogic/runtimePathContribution.test.cjs` | PATH prepend and clear (T3.1-T3.2) |
| NEW (governance provider routing) | NEW | `src/test/governance/providerRouting.test.cjs` | no non-ALLOW result is replaced by another provider (T4.2-T4.4) |
| NEW (Qortara connect/revoke) | NEW | `src/test/governance/qortaraAdapter.test.cjs` | entitlement refusal, SecretStorage-only credential, revoke resets routes (T4.5-T4.7) |

FEATURE_INDEX row numbers for NEW entries are assigned at implementation.

## CI Commands

- `npm run compile && npm run bundle` (in `FailSafe/extension`) - TypeScript and bundle including the imported runtime lock
- `npm run test:node` - test:node suites including T1-T5 `.test.cjs`
- `node scripts/package-target.cjs win32-x64 --out <tmp>/failsafe-win32-x64.vsix` then `node scripts/validate-vsix.cjs <tmp>/failsafe-win32-x64.vsix win32-x64` - real VSIX with runtime, LD10 checks
- `runtime/python.exe -I -B -c "import qor.cli, jsonschema, yaml, rpds; print('ok')"` and `runtime/bin/qor-logic.cmd --version` - runtime probe on the host target
- `npm test` (extension host) - updated install and bootstrap suites (Phase 2)
- `node scripts/qor-conformance-probe.cjs --embedded runtime` - conformance at 0.176.1 (Phase 5)
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-v610-463-embedded-governance.md`
