# IMPLEMENTATION: plan-723 iteration 7, Phase 6 (owner execute bit)

**Session**: `2026-12-09T2337-54a5f8`
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 7, sha256 b58ddd635dbc3f005ce09bae8afb6a49ad069fbded480c2797cd9747dd856153)
**Audit**: GATE TRIBUNAL #1150 PASS (L3), gate `.qor/gates/2026-12-09T2337-54a5f8/audit.json` (commit 3bf51170; human_oversight override under OWNER-OVERRIDE-AUTHORIZATION.md, no human reviewed it)
**Intent lock**: `.qor/intent-lock/2026-12-09T2337-54a5f8.json` (commit ad5264eb, head 3bf51170)
**Branch**: local `work/723-execbit`, not pushed

## History of this phase on the branch

The phase was first applied in 94ffa2db..e93f0053 on top of an audit gate written with `override` before the owner authorized it. Those six commits were reverted (d1a6069f..414a2177); the reverts stand. After the owner's authorization the audit gate was written again (3bf51170), and the four work commits were re-applied by `git cherry-pick -x` in their original order. Every re-applied blob is identical to the original:

| Path | Blob at the re-applied head 8ad30e41 | Original |
|---|---|---|
| `FailSafe/extension/src/extension/governedCommitSelectionFiles.ts` | `62232cab2198b6f4bb19f2ec2649bf5972f51c76` | b5b0576d / e93f0053 (also the staging a1105538 blob) |
| `FailSafe/extension/src/test/extension/governedCommitManifestMode.realGit.test.ts` | `fe4f292490e0cc3a341fca7167abe37290da5159` | e9955ac0 / e93f0053 |
| `docs/FEATURE_INDEX.md` | `49ebc545a89b46414e6851add2649918dfda4e66` | e93f0053 |
| `docs/architecture/integrations/governed-commit-pr.md` | `f1ffe4208baa1f5b1d9f08427f8a43650c629c40` | e93f0053 |

## Commits

| Commit | Content |
|---|---|
| d5493aeb | cherry-pick -x of 4023f132 (via ea4a7b2f): M5, POSIX real-Git owner-execute-bit flow test, unchanged |
| 1ea3e790 | M6: injected permission bits 0645, 0654, 0655, 0744, 0700 through `fs.lstatSync` on the shared module; approved modes 100644 x3, 100755 x2 |
| ed258038 | cherry-pick -x of a1105538 (via b5b0576d): `info.mode & 0o111` -> `info.mode & 0o100` in `resolveApprovedMode` |
| 8ad30e41 | contract line 137 names the owner execute bit; FX885 cites M1-M6; red and green logs under `implement-iter7/` |

## Red first (protocol step 1)

At 1ea3e790 the production source is byte-equal to 0c335c92 (`git diff --quiet 0c335c92 HEAD -- FailSafe/extension/src/extension`). Native win32, Git 2.55.0.windows.3, Node 22.24.0, `npm run compile` then `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js`: M1-M4 pass, M5 pending (win32), M6 fails at `645` (approved `100755`, expected `100644`), exit 1. Same outcome as the committed log `implement-iter7/red-mocha.txt`, captured at e9955ac0 (identical blobs).

## Green (protocol step 2)

At ed258038 and 8ad30e41: M1-M4 and M6 pass, M5 pending. The governed-commit suites (manifest mode, selection, discovery, publication flow, guard and remote) under plain Mocha: 64 passing, 1 pending (M5), 0 failing. Log `implement-iter7/green-mocha.txt` was captured at b5b0576d (identical blobs).

M5 has no native run on this host (Node cannot set or report group/other execute bits on Windows). Its red/green evidence is the owner's Linux runs (PR #723 comments 7418875365, 7489203802); the exact-head Linux CI run is its native proof in this repository.

## Full CI Commands (protocol step 3), Node 22.24.0 win-x64

Node 22.24.0 is the official portable zip; its SHA-256 matches the release's SHASUMS256.txt (signature not checked). `npm ci` rc 0 under it.

| Command | Result at the e93f0053 tree (identical to 8ad30e41 for FailSafe/ and docs/) | Baseline 0c335c92, same toolchain |
|---|---|---|
| `npm run compile`, `npm run bundle` | rc 0 | rc 0 |
| `npm run lint` | 0 errors, 148 warnings | not run (no lint-relevant change beyond M6) |
| `npm run test:node` | 1476 tests, 1457 pass, 4 fail, 15 skipped | 1476 tests, 1457 pass, 4 fail, 15 skipped |
| `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 | n/a |
| `npm run test:citation-parity` | rc 0 | n/a |

The four test:node failures are identical on the baseline and are not caused by this change:
- `containmentMatrix.read.test.cjs` and `containmentMatrix.write.test.cjs`: the test process exits 0xC0000409 before reporting any test under Node 22.24.0 on Windows; the read file passes under Node 24.19.0 (47 pass, 7 skipped). Root cause not established; environment-specific (Node version on Windows).
- T13 (g) and LD20 (planted interpreter): the host's pip and pip3 shims fail with "Permission denied"; same failure seen in earlier qualification on Node 24.

Not run here: `npm test` (extension host) and `npm run test:ui`. The production change is one expression, and its suites run under plain Mocha above.

## Section 4 Razor

`governedCommitSelectionFiles.ts` stays at 155 lines (no function grows). `governedCommitManifestMode.realGit.test.ts` is 189 lines (limit 200 in the plan); M5 and M6 bodies are under 40 lines.

## Scope

No other production, dependency, workflow or allowlist change. Receipt candidate d5dccdf4 stays excluded; the exclusion is not rejection, implementation or resolution (owner item O4). Staging 87c18f73, 3b2eb15d and their docs commits are not taken. Judge note N1 from audit #1150 (comments at `governedCommitSelectionFiles.ts:56` and `:131` still say "observed bit") is not applied: the plan restricts production to the one expression.
