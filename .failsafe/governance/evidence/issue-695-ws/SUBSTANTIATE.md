# SUBSTANTIATE report: plan-695 ws 8.23.4 lockfile update (iteration 3), with the minimatch 11.0.10 lock change, on the merged tree

**Session**: `2026-12-22T0245-195c06`
**Plan**: `.failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md` iteration 3, sha256 `fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2` (recomputed). GATE TRIBUNAL PASS ledger #1170 (branch-local #1162); IMPLEMENT #1171 (branch-local #1163); merge IMPLEMENT #1172 (chain `52469334f20fb2dcb69c347f02d9955759df0401e18d75e6452700403c8f75d5`).
**Also covered**: the minimatch 11.0.10 lock change (`plan-minimatch-11-0-10-lockfile.md`, sha256 `8b54fe92`), sealed earlier at #1165 (branch-local #1157) against main `d06c666b`. That seal does not carry over to the merged tree, so this seal re-verifies the minimatch change on it.
**Pre-seal head**: `4491c83b819808fe861f78216d68a3ef1da7103b` on `fix/minimatch-11.0.8-lockfile`; merge commit `666332ef`.
**Pinned base**: main `12666aee1b56a3500bb7e522634a91546420b132` (`git ls-remote origin refs/heads/main` returned it at the start of this seal).
**Risk Grade**: L2
**Judge**: the Qor-logic Judge, a fresh-context independent AI reviewer (Claude). It authored none of this lane's plan, audit, lock change, merge or implementation records and checked them against primary evidence, not against the implementer's evidence files.
**Human oversight**: override. Owner authorizations 8 (`.failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`), 9 (`OWNER-AUTHORIZATION-9.md` in this folder, `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437`) and 10 (`OWNER-AUTHORIZATION-10.md` in this folder, `09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698`). All three hashes were recomputed and match. Override means no human reviewed this gate. It softens no finding. It authorizes no push, merge, publication, tag or version change.

## Verdict: PASS (Reality = Promise; npm test not run, admission condition A1)

## 1. Scope of the change (primary evidence)

| Check | Result |
|---|---|
| `git diff --name-only 12666aee HEAD`, excluding `.agent/`, `.failsafe/`, `.qor/` and `docs/` | exactly `FailSafe/extension/package-lock.json` |
| Lock diff against main | 6 insertions, 6 deletions: `node_modules/minimatch` 11.0.5 -> 11.0.10 and `node_modules/ws` 8.21.0 -> 8.23.4, with version, resolved and integrity changed for each |
| `lockdiff.cjs` (minimatch-11.0.10 lock-tools), main lock -> HEAD lock | removed 0, added 0, changed 2 (the two entries above), top-level diffs `[]` |
| Blobs | lock `3393021f7b57b18570419eb6acf38df91f9ef3ea`; `package.json` `58dbcd373e02a414c2bd15554ef13f10a0d736a9` (equal to main's) |
| `.github/`, `FailSafe/` source, `package.json`, overrides, `.nvmrc` | unchanged |

## 2. Ledger re-chain (LEDGER-RECHAIN.md), recomputed independently

I used my own script. It does not reuse `rechain695.py`.

- **Byte prefixes**: `git show 12666aee:docs/META_LEDGER.md` (3071913 bytes) is a byte prefix of the HEAD blob (3115636). The same holds for `docs/SHADOW_GENOME.md` (413928 of 416151). The d06c666b blobs are byte prefixes of both main and the pre-merge head `0c961460`. The work-tree files are CRLF throughout and equal the HEAD blobs after LF normalization. Both appended tails are ASCII.
- **Preserved tails**: `branch-local/META_LEDGER.md.appended` (sha256 `afdc6651...`) and `branch-local/SHADOW_GENOME.md.appended` (`216b7465...`) equal the `0c961460` tails beyond the `d06c666b` prefix, byte for byte.
- **Chain recompute**: I recomputed every entry from main's #1160 (chain `cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c`) through #1172 with `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1). For each entry, `chain_hash(content, previous)` equals the recorded chain, and each Previous Hash equals the chain of the entry before it. The tail is #1172 `52469334...`, and no entry is numbered above #1172.
- **Content hashes**: these equal the LF-normalized sha256 of the cited files for #1160, #1161-#1165 (the minimatch plan, both audits, the IMPLEMENTATION and SUBSTANTIATE reports), #1168 `AUDIT-PLAN-iter2.md`, #1169 the plan `fcbf2d84`, #1170 `AUDIT-PLAN-iter3.md` `dbab8ee4`, #1171 `IMPLEMENTATION.md` `77590388` and #1172 `IMPLEMENTATION-merge-12666aee.md` `34044a43`. The #1166 and #1167 content hashes (`8c123ec0`, `4a95777c`) equal the preserved `plan-iter1.md` and `plan-iter2.md`.
- **Masked diff**: I masked every `#N` and every 64-hex value. The re-appended #1161-#1171 then equal the branch tail line for line (same line count). Unmasked, they differ in exactly 33 lines: 11 headers, 11 Previous Hash lines and 11 Chain Hash lines. The Shadow Genome tail also equals the branch tail when masked. Unmasked, it differs in exactly 2 lines: header #421 -> #423 and the one citation `Entry #1160` -> `Entry #1168`.
- `qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)`, rc 0.

## 3. Ruling: GOVERNANCE_INDEX and SYSTEM_STATE numbering

The lane's earlier Last Reviewed lines and SYSTEM_STATE sections keep their branch-local numbers (the #748 practice). The #502 unit B practice would have renumbered them. **Ruling: accepted.** Reasons:

- These are status documents, not hash-chained records.
- Keeping the lines verbatim rewrites no historical statement. Renumbering could falsify a line that described the pre-merge state.
- The MERGE AND RE-CHAIN line states that the lines below keep branch-local numbers and points to the mapping table in `LEDGER-RECHAIN.md`.
- The new SYSTEM_STATE text writes "branch-local #1157 (now #1165)" and "branch-local #1163, now #1171". The older section headings say "branch-local".
- Neither precedent is on main (#748 and #502 unit B are on unmerged branches), so neither binds.
- Residual risk: a reader could take "#1157" or "#1163" in a pre-merge line for main's entry of the same number. This seal's index line and SYSTEM_STATE text use only current numbers and give the mapping again.

## 4. Gate state

| Check | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | rc 0, 8 of 8 OK |
| `qor-logic reliability intent_lock verify --session 2026-12-22T0245-195c06` | `VERIFIED`, rc 0. The lock binds plan `fcbf2d84` and audit `dbab8ee4` at `76e7d708`, which is an ancestor of HEAD. `.agent/staging/AUDIT_REPORT.md` has LF sha256 `dbab8ee4` and reads `VERDICT: PASS` |
| `python -m qor.scripts.verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0245-195c06/audit.json` | 0 findings, rc 0 |
| `gate_chain.check_prior_artifact("substantiate", ...)` | found True, valid True, errors [] (`implement.json` equals `implement-iter2.json`; human_oversight absent) |
| `current_phase_plan_path()` | refuses (`Not on a phase branch`). The explicit plan path is accepted because it equals the plan the intent lock binds |
| `qor-logic scripts substantiate_gates` | crashes in this consumer layout (`qor/skills/.../SKILL.md` not found), as at #1160. Rows run individually |
| skill_admission / gate_skill_matrix | ADMITTED / 32 skills, 0 broken |
| procedural_fidelity, dod_check, merge_velocity_check | rc 0; `[]`; `healthy`, merge_ok |
| skill_size_budget_lint | WARN only (`qor-substantiate/SKILL.md` 37.0 KB) |
| data_api_acl_lint | SKIP: no SQL migrations (disclosed skip) |
| install_drift_check | OK: the local claude install matches the repository source |
| doc_integrity strict (tier minimal) / documentation currency | PASS / no warnings |
| feature_index_verify (snapshot `2026-12-22T0127-bae2c3`) | total 823, verified 783, unverified 0, n/a 40; rc 0. Surface lint: WARN FX922 missing surface tag; event `ab0af5fe...` appended to `docs/PROCESS_SHADOW_GENOME.md` |
| ssdf_tagger | `--change-class governance` is refused by argparse (allowed: feature, breaking, hotfix). Run as `hotfix` (the plan's Change Type) against `12666aee`: `PS.2.1, RV.1.1, RV.1.2, RV.2.1` |
| Version (Step 2.5 / 7.5 / 7.6 / 9.5.5) | change_class governance: version not applicable. No bump, CHANGELOG stamp or tag; the plan forbids them. `package.json` 6.0.13 equals tag v6.0.13 |

## 5. Qualification re-run by this Judge on HEAD `4491c83b`

Host: Windows 11 Pro 10.0.26300, Node v24.19.0, npm 11.17.0, Python 3.11.9, Qor-logic 0.176.1. All commands ran from `FailSafe/extension`. Logs are in the Judge's session scratch area (not committed); sha256 values are given for comparison.

| Step | Command | Result |
|---|---|---|
| Clean install | `npm ci` | rc 0; added 674 packages, audited 675. Lock sha256 `2693ca7a...` before and after. better-sqlite3 opens `:memory:` (ABI 137) |
| Copy census | `npm ls ws --all` | `ws@8.23.4` at the root; under `jsdom@27.0.1`, `ws@8.23.4 deduped` |
| Compile | `npm run compile` | rc 0 |
| Lint | `npm run lint` | rc 0; 0 errors, 148 warnings |
| Dependency floors | `node --test src/test/scripts/dependencyFloor.test.cjs` | 7 tests, 7 pass |
| Node suites | `npm run test:node` | **rc 0; 1627 tests, 110 suites, 1615 pass, 0 fail, 0 cancelled, 12 skipped** (129 s). Log `d904926f...` |
| LD10 mocha (gating) | the plan's `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs` over the ten `out/test/...` files, verbatim | **rc 0; 85 passing, 0 failing**. Includes `a trusted Host followed by another Host gets 403 before the connection callback` and the `WebSocketManager (FX458)` suite. Log `19e680cd...`. Census of node, chrome and Code processes: identical before and after |
| LD10 Playwright (gating) | `npx playwright test src/test/ui/websocket-origin.spec.ts src/test/ui/ws-broadcasts.spec.ts --workers=1 --reporter=list` | **rc 0; 19 passed** (websocket-origin 3, ws-broadcasts 16). Browser: the cached chromium_headless_shell-1208; the `ms-playwright` cache listing was the same before and after, and nothing was installed. Log `2fbc5df1...`. One transient `node.exe` seen right after the run had already exited when inspected; the census then matched the pre-run census. No process was killed |
| Production audit | `npm audit --omit=dev --json` | **rc 0, total 0**. Report sha256 `1bab3aa6...`, byte-equal to the implementer's |
| Full audit | `npm audit --json` | rc 1; 21 records (7 high, 14 moderate), none for `ws`. The `minimatch` record (`7.0.0 - 11.0.7`, GHSA-g3hv and GHSA-c859) names only the four dev nested copies (9.0.9 x3, 10.2.5). Report sha256 `f5b8ffe6...`, byte-equal to the implementer's |
| Bundle | `git archive` of HEAD and of main `12666aee` into scratch, `npm ci --ignore-scripts`, `node scripts/bundle.cjs` | Of 151 `dist/` files, only `dist/extension/main.js` differs: main `2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8` -> HEAD `6360d78166b81ee169e968fec9c2dc3b0d3f57691b2dd051ab438935cb74c824`. `dist/acp-proxy.js` is `af22740b` on both |
| Section diff | `sectiondiff.cjs` main -> HEAD `main.js` | `sections 1031 1031 differing 6`, all in `node_modules/ws/lib/`: buffer-util, permessage-deflate, receiver, sender, websocket, websocket-server. No minimatch or glob section differs. `maxPendingAutoPongs` goes from absent to present (5 lines, 7 occurrences; the implementer's "5" counts lines) |
| Extension host | `npm test` (one attempt, 2026-12-22T04:00:10Z) | rc 1, **NOT RUN**. Pretest completed. VS Code then refused to launch twice: `checkInnoSetupMutex: vscode-updating still held after 31148ms, giving up` / `Code is currently being updated`. The updater was not touched. No extension-host result is claimed. `git status` clean afterwards |
| VSIX packaging | not re-run by this Judge | The plan's step 7 host-VSIX result rests on `IMPLEMENTATION-merge-12666aee.md`. The VSIX `main.js` it records (`6360d781`) equals the bundle reproduced above |

## 6. Advisory and registry re-check (plan Q2 stop condition)

- `npm view ws@8.23.4 dist.integrity` returns `sha512-fCvBW950...DeDv3DMw==`. A fresh `npm pack ws@8.23.4` tarball hashes (sha512) to the same value, which also equals the lock entry. `dist-tags.latest` is `8.23.4`, published 2026-12-18T17:26:21.695Z, with no later release.
- Global advisory database (`gh api advisories?ecosystem=npm&affects=ws`): 8 advisories. Every 8.x range ends at or below `< 8.23.0`.
- `websockets/ws` repository advisories: 9 published. The newest, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (2026-12-18), are `>= 8.0.0 < 8.23.4`. GHSA-rx28 and GHSA-w7p6 are `< 8.23.2`. **No range includes 8.23.4. The Q2 stop condition did not fire.**
- Dependabot `ws` alerts: #197 GHSA-37g9 is open on the lock (it closes only after merge to main); #68 and #57 are fixed.
- Cooling: ws 8.23.4 is 3 days old and is admitted only under authorization 10's one-time seven-day exception (LD4), which covers ws 8.23.4 alone.

## 7. minimatch 11.0.10 on the merged tree (re-verified; the #1165 seal does not carry over)

- Lock entry `node_modules/minimatch` 11.0.10. Its integrity `sha512-L3/cjhQ5...WQs9Tw==` equals `npm view minimatch@11.0.10 dist.integrity`. The installed `node_modules/minimatch/package.json` is 11.0.10. The only production requirer is `node_modules/glob` (`^11.0.5`).
- The dev copies are unchanged: 3.1.5 x5, 9.0.9 x3, 10.2.5 x1. Dependabot #196 and #183 stay open on them; #193 and #192 are still open on main's lock and are expected to close only after merge.
- **Shipped code is NOT remediated.** I ran `inlined.cjs` on glob 14.0.6's `dist/esm/index.min.js.map`. Its inlined minimatch source equals the source of a freshly packed minimatch 11.0.5 (`EQUAL`) and differs from the installed 11.0.10. The bundle diff above shows no minimatch section change: the minimatch lock change ships no byte.
- **Open owner decision (not resolved here)**: the `isaacs/minimatch` repository advisories GHSA-2mvf-44v5-7m6v (low, `>= 11.0.6, <= 11.0.10`), GHSA-49wm-jrhm-7jr8 (low, `>= 11.0.3, <= 11.0.11`) and GHSA-x3pc-7mcg-p4r2 (medium, `>= 11.0.8, < 11.0.14`) are still published. Each still returns 404 from the global advisory database, so neither npm audit nor Dependabot reports them. They cover the locked 11.0.10 copy (2mvf, 49wm, x3pc). The shipped inlined 11.0.5 is inside GHSA-49wm's range. No other minimatch repository advisory has been published since the plan; npm `latest` is 11.0.21. Authorization 10 keeps 11.0.10 "unless current advisory evidence requires reconsideration". Whether it does is the owner's decision, and the owner has not yet made it. This seal claims no minimatch advisory remediation in shipped code.

## 8. Reality vs Promise

| Plan row | Status |
|---|---|
| P1 admission under authorization 10; no advisory covers 8.23.4 | EXISTS (section 6; the #1167 override field is in the chained ledger text) |
| P2 the diff touches only ws version, resolved and integrity under `FailSafe/` (against main: also the sealed minimatch entry) | EXISTS (section 1) |
| P3 npm accepts the lock; installs 8.23.4 with matching integrity | EXISTS (`npm ci` leaves the lock byte-identical; integrity matches registry and tarball) |
| P4 `npm audit --omit=dev` passes; the full audit has no ws record | EXISTS (0; 21, no ws) |
| P5 compile, lint, floors, test:node; LD10 85/85 and 19/19; no process left behind | EXISTS (section 5) |
| P6 the bundle changes only in ws sections; host VSIX validates | EXISTS for the bundle (reproduced); the VSIX rests on the implementer's record (not re-run) |
| D1-D4 | EXISTS. D2's "blob 3393021f while main is d06c666b" also holds on main 12666aee (main's lock blob equals d06c666b's) |
| MISSING | none |
| UNPLANNED (warning) | `docs/PROCESS_SHADOW_GENOME.md.lock`: an empty (0-byte) runtime lock sidecar, added by merge commit `666332ef`. It is not on main, it is not listed in `LEDGER-RECHAIN.md`, and nothing reads it. It is removed from the index by this seal commit. Governance tooling and `.qor` records in the evidence folder are not on the build path |

Section 4 Razor: no source change, so not applicable. No new tests, so the presence-only gate is not engaged. Runtime-principal gate: no DB path. Console.log and Visual Silence: no source change.

## 9. Open admission conditions

- **A1**: `npm test` (extension host) was not run; the VS Code update mutex was held. Satisfied by a hosted Full Test Suite pass on the exact head, or a local `npm test` once the mutex clears.
- **A2**: minimatch maintainer advisories GHSA-2mvf, GHSA-49wm and GHSA-x3pc remain an open owner decision. Shipped code keeps glob 14.0.6's inlined minimatch 11.0.5, which is inside GHSA-49wm. Nothing here is remediated in shipped code.
- **A3**: Dependabot alert closure (#197 ws; #193 and #192 minimatch) can be observed only after merge. #196 and #183 stay open on dev copies.
- **A4**: Node 22 behaviour is covered by CI only (local Node v24.19.0).
- **A5**: if another lock change reaches main first, re-merge, re-chain and re-seal.
- The other 59 Playwright specs and targets other than win32-x64 are not claimed.

Not pushed, merged, released or tagged. No version bump.
