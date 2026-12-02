# IMPLEMENTATION: #463 PR-1 embedded Qor-logic runtime (plan-v610-463-pr1-embedded-runtime.md iteration 10)

**Plan**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md`, sha256 `e30281d445abb2aff15f28ec7d7f343dd0b85fd86702d949784a5e308c2296a3`, PASS Entry #1025 (`AUDIT-PR1-PLAN-iter10.md`), session `2026-11-29T1625-7fd869`, intent lock captured before any source change.
**Host**: Windows 11 (win32-x64), Node v24.19.0 (host), CPython 3.11.9 (host, for qor-logic tooling only). Local paths and the user name are redacted below.

## Measurements behind the data files

- **Import closure** (derive-stdlib-allowlist.py under the pinned CPython 3.11.18 win32-x64 interpreter with the pinned wheels): 516 modules, 0 failures, with `ssl`, `_ssl`, `_hashlib` and the OpenSSL DLLs removed; `hashlib`, `hmac`, `secrets` work on the built-in hashes. 101 standard-library names: 91 `.py` or packages common to all families, 9 Windows extension modules, `fcntl` built into the POSIX interpreters.
- **Archives**: the pinned POSIX archives build every extension module into `bin/python3.11` except `_crypt`, `_dbm`, `_tkinter` (none needed); the Windows archive has no symlinks; POSIX symlinks (`bin/python`, `bin/python3`, ...) are not selected.
- **Lock digests** (all 8 targets, computed on this host and reproduced byte-identically by a second and third independent build):
  - win32-x64 `dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad` (22.7 MB raw, 7.9 MB deflated)
  - win32-arm64 `5a047117f2290b2a028de6647148a807afbeef7abab2eb0164cb5a50a7c6cfc1` (22.9 / 7.8)
  - linux-x64 `773bc8821633632961f08e0d62801e5ff6e814a863197f0a06a3f124b8e810ad` (39.3 / 13.6)
  - linux-arm64 `8c1bbbf835961a3f5c2f56e8edd4925e496c578f569d1a12c457db6a5e8039b1` (39.8 / 13.8)
  - alpine-x64 `da7ae3b3422c11c00146e7f765ff630c5b9a42093002fda707193840ece322cb` (38.2 / 13.3)
  - alpine-arm64 `5eb5b76cdc0e15486363f9ffb4100befa3e005ffcedf7303debb7790fb4d5ae1` (39.0 / 13.4)
  - darwin-x64 `a402a5bc34062c38e8460206da3b0fd60b4e13654599b12f80849c9d861e1e3b` (32.9 / 12.1)
  - darwin-arm64 `68ea057e65d295b52bb9fdeaf24dd2dee28a6a40da53ba0b3e9c547e50b0f1eb` (32.5 / 12.1)
- **Distlib stubs**: `t64.exe` 108032 bytes, `t64-arm.exe` 182784 bytes (lengths and sha256 in the lock).

## Real-artifact checks (exact working tree of this commit)

- `node scripts/package-target.cjs win32-x64 --with-runtime --out <tmp>/failsafe-win32-x64.vsix` (offline from the digest-verified cache; the fixture-drift check against the real pinned wheel ran): runtime manifest `dda0dcc4...`, VSIX 1524 files, 16251388 bytes (15.5 MB), under the 24 MiB budget.
- `node scripts/validate-vsix.cjs <tmp>/failsafe-win32-x64.vsix --require-runtime`: PASS.
- A second `--with-runtime` package reproduced manifest `dda0dcc4...`.
- `node scripts/release-artifacts.cjs runtime-release-block <dir with that VSIX>`: `[FAIL] embedded-runtime-release-integration-pending: failsafe-win32-x64.vsix contains the embedded runtime`, exit 1 (owner decision 9, as designed).
- Per-PR path unchanged: `node scripts/package-target.cjs win32-x64 --out <tmp>/plain.vsix` (no runtime, 7831274 bytes) and `node scripts/validate-vsix.cjs <tmp>/plain.vsix`: PASS.
- `node scripts/embedded-runtime/probe-runtime.cjs <tmp>/failsafe-win32-x64.vsix` (LD14/LD17 evidence), exit 0:

```
[PASS] step 1 import
[PASS] step 2 submodule-walk
[PASS] step 3 version
[PASS] step 4 list
[PASS] step 5 install-receipt
[PASS] step 6 governance-health
[PASS] step 7 verify-ledger
[PASS] step 8 respawn-lint
[PASS] step 11 launcher-argv
[PASS] step 12 launcher-isolation
[PASS] step 13 launcher-shape
[PASS] step 9 planted-package
[PASS] step 10 tree-unchanged
{"target":"win32-x64","manifestSha256":"dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad","steps":[{"id":1,"ok":true},{"id":2,"ok":true},{"id":3,"ok":true},{"id":4,"ok":true},{"id":5,"ok":true},{"id":6,"ok":true},{"id":7,"ok":true},{"id":8,"ok":true},{"id":11,"ok":true},{"id":12,"ok":true},{"id":13,"ok":true},{"id":9,"ok":true},{"id":10,"ok":true}],"coldStartMs":599}
```

## Tests

- `npm run test:node`: 1280 tests, 1269 pass, 0 fail, 11 skipped (the pre-existing skips), 0 cancelled.
- PR-1 suites: `embeddedRuntimeBuild.test.cjs` 9/9, `validateVsixRuntime.test.cjs` 5/5, `releaseRuntimeGates.test.cjs` 3/3, `probeRuntime.test.cjs` 20/20, `releaseWorkflow.test.cjs` + `releaseArtifacts.test.cjs` 67/67 (including the two new workflow assertions).
- `npm test` (vscode-test): 6232 passing, 0 failing, 34 pending (default configuration, census 591/591) and 19 passing (architecture-index configuration, census 5/5), run under PowerShell where `tar` is Windows bsdtar. A first run from Git Bash failed only the two Voice Pack #707 tar tests (`vendorVoiceSource`, `packageVoicePack`) because GNU tar 1.35 on that PATH reads `C:\...` as a remote host; PR-1 touches none of those files.
- `npm run lint`: 0 errors (138 pre-existing warnings, none in touched files); `npx eslint` on the two touched `.ts` tests: clean.
- `npm run test:runner-coverage`: PASS (781 test files, all claimed).
- actionlint 1.7.12 (pinned scratch binary) on `release.yml` and `native-vsix-qualification.yml`: 0 findings.

## Razor (LD12), AST probe

Every new or changed script and test is at most 250 lines; largest effective function 31 lines (`embeddedRuntimeBuild.test.cjs`); nesting at most 3; no nested ternary (two comparator ternaries found in `runtime-manifest.cjs` and `sbom.cjs` were replaced by a `byText` helper; digests unchanged). `validate-vsix.cjs` (298 -> 300): one require and one call line. `release-artifacts.cjs` unchanged (249).

## Deviations and additions (for the substantiating Judge)

1. NEW `src/test/scripts/embeddedRuntimeFixtures.cjs`: a shared fixture helper (tar.gz, wheels, lock) used by four test files; not a test file, not in Affected Files.
2. `validate-vsix.cjs` prints no separate PASS line for the runtime checks (the +3 line budget); a failure prints `Embedded runtime (#463): <problems>`.
3. Probe step order: steps 1-8, 11, 12, 13, 9, then 10 last (9 must follow every spawn; 10 must be last); ids match LD14.
4. The Windows family file list ships `python3.dll` and both `vcruntime140*.dll` with `python311.dll`; OpenSSL is excluded (measured above).
5. `.vscodeignore` also excludes `.runtime-cache/**`.

## Committed blob sha256 (LF content as committed)

```
9438770f8b0ea362acdd2f5a2f48e1a06a67fd000d95b55ee8f16ed7a818d1b8  .agent/staging/AUDIT_REPORT.md
11e617afaf82721d94a3f52fb04cf1b699d6ddcc148447efc99a89d8b20be67c  .gitattributes
3bb34b90d1bd8f79ae884d346c8ca031d4002c307b297fa163be022ecad38a16  .github/workflows/native-vsix-qualification.yml
80018246c5489b4a45a6d3d8e025e24f1b2c0a8140d63bae91824511e8ecf007  .github/workflows/release.yml
61804fb26e57d79e147d8663231a1de8625179a4209225cee24684070bd81255  .gitignore
8d67e6b1b3f0963c6b9fe4483291224fb59a43363ac1f4823c7d17113c5a7de5  FailSafe/extension/.vscodeignore
6b49d4b925c038299da7c7401761361b0ab46291285a7228e2c93a4a483dec00  FailSafe/extension/THIRD_PARTY_NOTICES.md
f01ff4e8d79aaaffb2cf075d9d818e2d35998d2cddeeac0fefd7574d35dfef8b  FailSafe/extension/scripts/embedded-runtime/build-runtime.cjs
cd6e45e128d8544f356df6a29f72cc7d35279bf3c523035b925479d6facd7f77  FailSafe/extension/scripts/embedded-runtime/derive-stdlib-allowlist.py
c7a0424c25eee73ca99492fd9c1d156f9f3860857933bffccc9d55a4e27ed063  FailSafe/extension/scripts/embedded-runtime/fixtures/META_LEDGER.altered.md
723d2aaa10a9c083019fd7d826e90662385ea40a990239f0d46a4b89f9bd2601  FailSafe/extension/scripts/embedded-runtime/fixtures/plan.md
79d8556dbb3e6c87cc3bace5de921538baa2a81329811c3438716ca2122fd25f  FailSafe/extension/scripts/embedded-runtime/guardrail-paths.cjs
b18ac93a3216ae32e42737d7b3ba5cb78b2a0786dd340649e19b5d61648b8930  FailSafe/extension/scripts/embedded-runtime/launchers.cjs
955c59f011c39ccfcde9c9efa7104882eb4a150307e9d193cba159d1b16de613  FailSafe/extension/scripts/embedded-runtime/license-reconcile.cjs
06490739da15e53a8b0da2e983040d74e13d8666010bea6a959c243c0222fcad  FailSafe/extension/scripts/embedded-runtime/probe-runtime.cjs
0b0ce7a51fa98c2b8f13664bb9aca2f82ef83675681fa6e98ec87a477797d99d  FailSafe/extension/scripts/embedded-runtime/probe-steps.cjs
062b802e0b13e9f8b9ba47b7f06e268ce81867d38a9fe18288b942b6e0c91263  FailSafe/extension/scripts/embedded-runtime/runtime-lock.json
ac30ab520cf726637b6de7bc2e93947d511bb97efff8249f6b1544db6043d6df  FailSafe/extension/scripts/embedded-runtime/runtime-manifest.cjs
b821ac6409e46cf27f715865c19abfe167d710bdae0e26023847b274aa4de33a  FailSafe/extension/scripts/embedded-runtime/sbom.cjs
8ccf67527549a7c2640219929c19268a5aefb0e66c06b734949d5695cd0e56cc  FailSafe/extension/scripts/embedded-runtime/stdlib-allowlist.json
0590a32a9a0a2aaaba2f69de7de5925a7789f7a5f7ab5fe0d4a4654158740874  FailSafe/extension/scripts/embedded-runtime/validate-runtime.cjs
096f269faaccff1e9d12881a9db894ebf24182c69156c1a5a25d0ceb81356e19  FailSafe/extension/scripts/embedded-runtime/zip-read.cjs
b425a9cf4a7161d0acff9d6caac8af1ab1d4e624615cff2555abf9008b4481da  FailSafe/extension/scripts/package-all-targets.cjs
db727d0287593a3f7c7c31c9337ca58a541a961e10b21e931d5971989438d525  FailSafe/extension/scripts/package-target.cjs
17318b1912a0ff5f635932db40bdcdd808546d279b975122069aa3dc89e8b1d3  FailSafe/extension/scripts/release-artifacts-cli.cjs
1c968db3da5cb237e867e9ee48d4921e5474833c7a33f3fbc79ca36e86f3f53b  FailSafe/extension/scripts/release-runtime-gates.cjs
cad8a82564c4b58d93756e18437cf7411437616175b0e0f520f207a27c3f6366  FailSafe/extension/scripts/validate-vsix.cjs
f552c95648d12e4de7e1f487aa675cd081d6a6e3d49e1ad95306262641697ddc  FailSafe/extension/src/test/fixtures/qor-logic-0.176.1/SOURCE.json
516d1e21a6f914a7d5e350e30fa667f69ec1e045f7dd99427961aee24abf3fad  FailSafe/extension/src/test/fixtures/qor-logic-0.176.1/qor_logic-0.176.1.dist-info/METADATA
2f0606688e82669630169d7f35bf8dcdfc1e7f80607b1c1c605cac926ec9ec99  FailSafe/extension/src/test/fixtures/qor-logic-0.176.1/qor_logic-0.176.1.dist-info/RECORD
61532836a2b3111b7ec23519c09df7c41180c27165fb872a6d8913b566b88ad1  FailSafe/extension/src/test/fixtures/qor-logic-0.176.1/qor_logic-0.176.1.dist-info/WHEEL
13302812315282df9ba60a9537fa02f4bae304f1d1ae2d41b953d67e740c51a4  FailSafe/extension/src/test/fixtures/qor-logic-0.176.1/qor_logic-0.176.1.dist-info/licenses/LICENSE
20bdd2c4c7c6c69673878e62b9a4c5adf43664b14e5e1bdbfc8fa014e1af860d  FailSafe/extension/src/test/scripts/embeddedRuntimeBuild.test.cjs
9a083b948f80faef9e2799b45400b814a90c8bd3a92489dc9f228475695cd812  FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs
df52de0541cafc8ecd79c0183d6030f8135caf162a9c3e0baacd78e9d872c81b  FailSafe/extension/src/test/scripts/packageAllTargets.test.ts
6ccdbc5d0cfc1699a9066b6d2e6da7d50c0643d50fbc22a131a516f3cb8d179c  FailSafe/extension/src/test/scripts/packageAllTargetsRuntime.test.ts
8d9e54f3b47a21d6b11bb7bd735fb87892b49c23df63b04aa08504d45c178301  FailSafe/extension/src/test/scripts/probeRuntime.test.cjs
ca72b032f8b2f044692492ededbe3752d16d026422fac18202fbe4c62397d071  FailSafe/extension/src/test/scripts/releaseRuntimeGates.test.cjs
c42c8eb5bd265c3d8538c04b64876486a24aaeb6a6ceda9a3686610c8e2cdedd  FailSafe/extension/src/test/scripts/releaseWorkflow.test.cjs
a8c9fb1d5e71ccaeee479ea3ca1c8e833e320cd24f39a6ad6efcac38313ca612  FailSafe/extension/src/test/scripts/validateVsixRuntime.test.cjs
91ab4eacd1460a0930178e8d2ae3226e63f88f9eb6eeb5d0b26436df0abbd680  docs/ARCHITECTURE_PLAN.md
e69b40062372c9b6f97892fb293f88e2591433dd6f686055253a8371c1b3c0f6  docs/FEATURE_INDEX.md
a709bba6ead14a8b8132dac0ea87cfa3fba3ab69842cc93c309cb31e0dbfdba7  docs/RELEASE_RECOVERY.md
```
