# QUALIFICATION - #463 PR-1, native-vsix-qualification.yml run 46471074706

**Run**: https://github.com/MythologIQ-Labs-LLC/FailSafe/actions/runs/46471074706
**Event**: `workflow_dispatch` with `qualification_only=true` (owner decision 12; the one dispatch the owner authorized after iteration 11 audit PASS #1027 and implementation #1028)
**Head**: `39042745af3eada7ae08c7a6eca033d8dac95756` (tree `e572b199d29424d1a966ed0bd5d72e818642aaa2`); before dispatch, `git ls-remote` showed the remote branch head equal to the local head
**Conclusion**: success, 9 of 9 jobs (2026-11-30, 17:14 to about 17:35 UTC)
**Scope**: target qualification only. This run is not release evidence (its own notice says so) and its rehearsal artifact is not the published 6.0.13 build.

## Package and validate the target VSIX set (ubuntu-24.04)

- Package and validate every target (release path): every target reproduced the lock digest, and every VSIX validated with `--require-runtime`.

  | Target | Manifest sha256 | Runtime size |
  |---|---|---|
  | win32-x64 | dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad | 22.7 MB |
  | win32-arm64 | 98ecea0e42a89cf5c0a4db55a79d9ad80287105329e48a2fed788d09caee458e | 22.8 MB |
  | linux-x64 | 773bc8821633632961f08e0d62801e5ff6e814a863197f0a06a3f124b8e810ad | 39.3 MB |
  | linux-arm64 | 8c1bbbf835961a3f5c2f56e8edd4925e496c578f569d1a12c457db6a5e8039b1 | 39.8 MB |
  | alpine-x64 | da7ae3b3422c11c00146e7f765ff630c5b9a42093002fda707193840ece322cb | 38.2 MB |
  | alpine-arm64 | 5eb5b76cdc0e15486363f9ffb4100befa3e005ffcedf7303debb7790fb4d5ae1 | 39.0 MB |
  | darwin-x64 | a402a5bc34062c38e8460206da3b0fd60b4e13654599b12f80849c9d861e1e3b | 32.9 MB |
  | darwin-arm64 | 68ea057e65d295b52bb9fdeaf24dd2dee28a6a40da53ba0b3e9c547e50b0f1eb | 32.5 MB |

  Runtime size is as the packager logs it (uncompressed tree); every VSIX passed the size and budget checks of `validate-vsix.cjs`. `[PASS] 8 target VSIXs`.
- Steps that passed: assert the complete target set (8 targets, `sha256sum -c`), rehearse the release artifact steps, rehearse the release guard history lookup, resolve the pinned publish tools and upload the rehearsal artifact.
- Rehearse the release guard published lookups: **skipped**, as LD19 specifies for `qualification_only=true`.
- Record the qualification-only scope: success, `##[notice]qualification_only: the release guard published lookups were skipped. This run qualifies the target VSIXs only. It is not release evidence, and its rehearsal artifact is not the published build of this version.`

## Native legs: packaged SQLite load and the 13-step embedded-runtime probe

| Leg | Runner | SQLite load | Probe | Cold start (ms) |
|---|---|---|---|---|
| linux-x64 | ubuntu-latest | success | 13/13 PASS | 421 |
| linux-arm64 | ubuntu-24.04-arm | success | 13/13 PASS | 371 |
| alpine-x64 | ubuntu-latest, node:22-alpine | success | 13/13 PASS | 572 |
| alpine-arm64 | ubuntu-24.04-arm, node:22-alpine | success | 13/13 PASS | 538 |
| win32-x64 | windows-latest | success | 13/13 PASS | 702 |
| win32-arm64 | windows-11-arm | success | 13/13 PASS | 655 |
| darwin-x64 | macos-15-intel | success | 13/13 PASS | 1204 |
| darwin-arm64 | macos-15 | success | 13/13 PASS | 279 |

Each leg logged, in order: `[PASS] step 1 import`, `2 submodule-walk`, `3 version`, `4 list`, `5 install-receipt`, `6 governance-health`, `7 verify-ledger`, `8 respawn-lint`, `11 launcher-argv`, `12 launcher-isolation`, `13 launcher-shape`, `9 planted-package`, `10 tree-unchanged`, with no `[FAIL]` line. This closes the plan's fail-closed empirical checks: musl `rpds` loads on both Alpine legs, and the distlib arm64 stub runs on win32-arm64.

## Not shown by this run

Release eligibility (by design); signing; behavior on Windows hosts that enforce Smart App Control (hosted runners do not; see `IMPLEMENTATION-PR1-iter11.md`).
