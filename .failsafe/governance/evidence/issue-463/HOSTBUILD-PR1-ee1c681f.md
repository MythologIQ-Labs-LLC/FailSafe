# HOST BUILD - #463 PR-1 at ee1c681f (LD22 (3))

**Head**: `ee1c681f2931aae6a498510fc5f8e844f8fa9946` (code identical to `39042745`: `git diff --name-only 39042745 ee1c681f` lists only `docs/ARCHITECTURE_PLAN.md`, `qor/references/glossary.md` and governance records)
**Source**: `git archive ee1c681f` into a scratch directory reached through a short `subst` drive path; `npm ci` there under Node v22.23.5 (`node-v22.23.5-win-x64.zip`, sha256 4a191082e9706866830379d577d2cc8a50c776fcd9436a8d061b063ed0d9a0e3, equal to the release `SHASUMS256.txt`): 674 packages, `better-sqlite3` and `keytar` install scripts both `{ code: 0 }`
**Host**: the development machine, Windows 11, Smart App Control enforcing (`VerifiedAndReputablePolicyState` = 1)
**Window (UTC)**: 2026-12-02T01:18:07.0198602Z to 2026-12-02T01:29:14.2884805Z, covering `npm ci`, both builds and both validations

| Step | Result |
|---|---|
| `package-target.cjs win32-x64 --with-runtime` build 1 | `[PASS] Embedded runtime win32-x64: manifest dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad` |
| `validate-vsix.cjs --require-runtime` on build 1 | `[PASS] VSIX validated` (1) |
| `package-target.cjs win32-x64 --with-runtime` build 2 | `[PASS] Embedded runtime win32-x64: manifest dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad` |
| `validate-vsix.cjs --require-runtime` on build 2 | `[PASS] VSIX validated` (1) |
| Manifest digest equal to the lock's win32-x64 entry | yes, both builds |
| VSIX sha256 build 1 / build 2 | a6d64d3c0ddd3d4092e7cc62ce7dfd4ee8306d3eb47b5ac9fd19dcac0ceb763a / 1b4bbf21df6eeb0179e94216b7d6474ed6033acb75f7db5c92ab71408ee060e7 (bytes differ by vsce zip timestamps; reproducibility is the manifest digest, per the plan) |
| Code Integrity 3033/3076/3077 events in the window | 0 |

An earlier pair of builds at the same head under Node v22.16.0 gave the same manifest digest; they are superseded by these. Not shown here: the 13-step probe (run 46471074706, hosted Windows legs) and `test:node` (run 46471074112 and the sealed-head runs, LD22).