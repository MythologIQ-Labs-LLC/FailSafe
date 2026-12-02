# IMPLEMENTATION - #463 PR-1 plan iteration 11 (owner decision 12, LD19)

**Session**: `2026-11-29T1625-7fd869`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` iteration 11, sha256 c1a5893efc32fd1e921c1a4a93467562a5112b5288bd469ff9dafe8397034db2
**Audit**: PASS L3, Entry #1027, `AUDIT-PR1-PLAN-iter11.md`; `verdict_reconcile` 0 findings; intent lock captured for the session
**Implementation commit**: `84eb4d64` (on `b2ea0b6e`, audit records; `1f7e5c44`, plan)

## Changes

- `.github/workflows/native-vsix-qualification.yml` (protected; owner GO at merge):
  - `on.workflow_dispatch.inputs.qualification_only`: `type: boolean`, `required: false`, `default: false`. The `push` trigger on `release/v*-rc*`, concurrency, permissions, jobs, matrix and every other step are unchanged.
  - "Rehearse the release guard published lookups" gains `if: ${{ github.event_name != 'workflow_dispatch' || !inputs.qualification_only }}`.
  - New step "Record the qualification-only scope" with the complement `if: ${{ github.event_name == 'workflow_dispatch' && inputs.qualification_only }}`. It writes only a `::notice::` line and a job-summary line: the published lookups were skipped, the run qualifies the target VSIXs only, it is not release evidence, and its rehearsal artifact is not the published build of this version (audit note N50).
  - The header comment states the input and that `release.yml` never reads this workflow's runs or artifacts.
- `FailSafe/extension/src/test/scripts/releaseWorkflow.test.cjs`: T1.25 added. The rehearsal test no longer asserts that the published lookup is unconditional; it still asserts no `continue-on-error` and the full `--checks`.
- `docs/RELEASE_RECOVERY.md:101`: one sentence naming the input; such a run is not release evidence.
- `docs/FEATURE_INDEX.md` FX974: T1.25 behavior appended; no count change.

`release.yml`, the release scripts, the LD15 release block, the smoke/probe job and the version (6.0.13) are unchanged.

## TDD

- Red: with T1.25 added and the workflow unchanged, `node --test src/test/scripts/releaseWorkflow.test.cjs` failed (`TypeError: Cannot read properties of null (reading 'inputs')`: `on.workflow_dispatch` had no inputs).
- Green: after the workflow edit, 13 tests, 13 pass, 0 fail.
- T1.25 evaluates each LD19 condition over push (`inputs` empty), dispatch with `false` and dispatch with `true`: lookup run/run/skip, scope step skip/skip/run. It pins both expression strings, so a switch to the string form `github.event.inputs.qualification_only` (which would skip on every default dispatch) fails it. The two steps are the only conditional `package-all` steps; the `smoke` job and `release.yml` do not mention the input; `release.yml`'s `already-published` guard is unconditional with no `--checks`.

## Validation (local, at `84eb4d64`)

- actionlint 1.7.12 (owner-approved pinned, checksum-verified scratchpad binary) on `native-vsix-qualification.yml` and `release.yml`: no findings, exit 0. It type-checks `inputs.qualification_only` as the declared boolean (audit note N52).
- `npm run lint`: 0 errors (138 warnings, existing).
- `npm run test:node` (PowerShell): 1281 tests, 1268 pass, 2 fail, 11 skipped. Both failures are one host-policy cause, not this change:
  - `pythonResolution.adversarial.test.cjs` T13 (g) asserts `pipAvailable === true`; `AdapterService` runs `pip3 --version` and `pip --version`, and this host now refuses both: `Program 'pip3.exe' failed to run: An Application Control policy has blocked this file`.
  - The LD20 wrapper that runs that suite fails because the suite did.
  - Windows Smart App Control is enforcing on this host (`HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy` `VerifiedAndReputablePolicyState = 1`). Code Integrity events 3077 record enforced blocks of unsigned binaries: the host interpreter's `Scripts\pip.exe`, `pip3.exe` and `qor-logic.exe` (distlib launchers), and unrelated projects' build executables. The same suite passed (0 failures) on 2026-11-29 at `77978fc2`.
- Embedded runtime on this host: re-running `probe-runtime.cjs` on the win32-x64 VSIX built on 2026-11-29 (manifest `dda0dcc4...`, the one that passed 13/13 then) now fails steps 1-8, 11 and 12 with exit `0xC0E90002` (Code Integrity policy violation); Code Integrity events 3077 name the extracted runtime's `python311.dll` and `launchers\qor-logic.exe`. Steps 9, 10 and 13 pass. The pinned python-build-standalone binaries and the distlib launchers are unsigned. GitHub-hosted runners do not enforce Smart App Control, so the 8 qualification legs are unaffected; the finding belongs to owner decision 8 (sign the Windows runtime PE files at release, release-integration plan), which must cover every runtime PE file, including `python.exe`, `python311.dll`, `python3.dll`, the `.pyd` extensions and both launchers (signing a launcher must keep the appended zip readable, LD11).

## Outstanding

One owner-authorized `native-vsix-qualification.yml` dispatch at the pushed head with `qualification_only=true`; then the independent seal, exact-head CI and owner GO. This record is not a seal, merge or release.
