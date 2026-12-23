# SUBSTANTIATE report (merge, round 2): plan-695 ws 8.23.4 lockfile update (iteration 3) with the minimatch 11.0.10 lock change, on the tree merged with main df785c35

**Session**: `2026-12-22T0245-195c06`
**Plan**: `.failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md` iteration 3, sha256 `fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2` (verified; GATE TRIBUNAL PASS #1188, IMPLEMENT #1189, merge IMPLEMENT #1190 (round 1), merge IMPLEMENT #1192 (round 2))
**Pre-seal head**: `8e0ef4b1611958a5346bc878272404e740ab9c91` on branch `fix/minimatch-11.0.8-lockfile`; merge commit `be306431c8f52edd989cb09f7be03037d97adcca` (parents `84ebab54`, `df785c35`)
**Pinned base**: main `df785c35847bd9d5db3cbdd978fb09722068a414` (`git ls-remote origin refs/heads/main` at seal time; `origin/main` resolves to the same commit)
**Judge**: the Qor-logic Judge, a fresh-context independent AI reviewer (model family claude, Qor-logic 0.176.1). It authored none of this lane's plans, audits, lock changes, merges, re-chain records or implementation records, and it verified from primary evidence (git objects, the ledger bytes, registry queries and its own test runs), not from the implementer's tables. No human reviewed this seal.
**Human oversight**: override, under owner authorizations 8 (`.failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`), 9 (`OWNER-AUTHORIZATION-9.md` in this folder, sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437`) and 10 (`OWNER-AUTHORIZATION-10.md` in this folder, sha256 `09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698`); all three hashes verified against the committed files and the coordinator's copies. Owner authorization 12 (verbatim text held by the coordinator, sha256 `e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8`, verified; not committed) is noted for its #756 directive. Override means no human reviewed this gate. It softens no finding, waives no test, and authorizes no push, merge, release, publication, tag or version change.

## Verdict: PASS (Reality = Promise; npm test NOT RUN, admission condition A1)

## Shipped minimatch is NOT remediated

Owner authorization 12: "#756: Retain minimatch 11.0.10 provisionally. Address the bundled glob/minimatch advisory exposure separately within #695. Do not claim the shipped copy has been remediated." This seal follows it:

- The lockfile entry `node_modules/minimatch` is 11.0.10 (retained provisionally, not as a final advisory decision).
- The extension does not ship that copy. The shipped bundle takes glob from `node_modules/glob/dist/esm/index.min.js` (glob 14.0.6, production), a pre-minified file that imports only Node built-ins and carries its own inlined minimatch (11.0.5 per the iteration 3 audit's byte comparison; this Judge confirmed the structure, no `minimatch` import in the file and minimatch option names inside it, but did not repeat the byte comparison). The main.js section diff below shows no glob or minimatch section changed. The shipped minimatch is therefore unchanged by this lane and NOT remediated. `npm audit --json` (full) still lists `glob` and `minimatch` records.
- The bundled glob/minimatch exposure is tracked separately in the #695 glob lane. Nothing in this report, the gate or the ledger entry claims otherwise.

## 1. Scope (primary evidence)

- `git diff --name-status df785c35 HEAD` outside `.agent/`, `.failsafe/`, `.qor/` and `docs/` is exactly `M FailSafe/extension/package-lock.json`. No `FailSafe/` source, `.github/`, `package.json`, version, tag or credential path changed.
- The lock diff is two hunks of three lines each: `node_modules/minimatch` 11.0.5 -> 11.0.10 and `node_modules/ws` 8.21.0 -> 8.23.4 (version, resolved, integrity). Lock blob `3393021f7b57b18570419eb6acf38df91f9ef3ea`; `package.json` blob `58dbcd373e02a414c2bd15554ef13f10a0d736a9`, equal to main's.
- `git diff --stat be306431 df785c35 -- FailSafe .github`: one file (the lock), so main's #502 unit B sources and tests and #748 workflow pins came through the merge unchanged.
- No `.lock` file is tracked (`git ls-files '*.lock'` empty; none added against main). The working tree holds an ignored, untracked `docs/PROCESS_SHADOW_GENOME.md.lock` runtime sidecar; it is not staged or committed.

## 2. Ledger re-chain round 2, recomputed independently

Checked with a script of this Judge's own (scratchpad, not committed) over `git show` blobs (LF) and the CRLF working tree:

| Check | Result |
|---|---|
| Main `df785c35` META_LEDGER (3144070 bytes) is a byte prefix of HEAD's | yes |
| Main `df785c35` SHADOW_GENOME (418588 bytes) is a byte prefix of HEAD's | yes |
| Working tree equals HEAD blob after CRLF -> LF; no bare LF | yes, both files |
| `12666aee` (merge base) is a byte prefix of `84ebab54` and of `df785c35` | yes, both files |
| `branch-local-r2/META_LEDGER.md.appended` and `SHADOW_GENOME.md.appended` equal the `84ebab54` tails after the `12666aee` prefix | yes (sha256 prefixes f0b99aa6, 11fad2ae) |
| Old branch tails link: first Previous = `12666aee` tail seal `cd60bfca`, `chain_hash(content, previous) == chain` for #1161-#1173 | 13 of 13 |
| New chain from main #1178 seal `6932a9a2bf5bc2f5fee4b60fff84717f834351194822748fc54e4b5e83c4c714` through #1192, each Previous equal to the prior Chain and `chain_hash(content, previous) == chain` | 14 of 14 (#1179-#1192); #1191 `a2f3bdb5`, #1192 `d19527db824e9c1c463f52a71dbfd0d7aec1b085d4bd592c331ccd9d80d97e3b` |
| Masked diff (old tail vs new tail, `#N` and 64-hex masked) | META_LEDGER 39 changed lines, 0 mismatches after masking; SHADOW_GENOME 2 changed lines, 0 mismatches; both tails ASCII |
| Shadow Genome citation remap | header `## Failure Entry #423` -> `#425`; `ledger Entry #1168, branch-local` -> `ledger Entry #1186, branch-local`; HEAD #1186 is the iteration 2 GATE TRIBUNAL VETO (correct target); main's #423-#424 unchanged |
| Content hashes spot-checked | #1187 = plan `fcbf2d84`; #1188 = `.agent/staging/AUDIT_REPORT.md` `dbab8ee4`; #1192 = `IMPLEMENTATION-merge-df785c35.md` `7c4add84` |
| `qor-logic verify-ledger --post-anchor --boundary 382` | `post-anchor clean (boundary=#382)`, rc 0 (pre-boundary residuals reported as DISCLOSED_PRE_ANCHOR, as before) |

## 3. Conflict resolutions (merge be306431)

`git merge-tree --write-tree --name-only 84ebab54 df785c35` lists exactly seven conflicted governance paths. Checked against the three revisions:

- `docs/GOVERNANCE_INDEX.md`: merged = base lines 1-2 + one round-2 line + the lane's 14 new lines + main's 21 new lines + the rest of the base file. Exact.
- `docs/SYSTEM_STATE.md`: against the base, merged changes only line 3 (Last Updated) and inserts 109 lines at line 13; the last 102 are the lane's 40 inserted lines followed by main's 62, verbatim; the first 7 are the round-2 section. Main's Last Updated text appears verbatim inside the new line 3 as "Previously on main".
- `docs/PROCESS_SHADOW_GENOME.md`: merged = main's file + the lane's two lines after the base, byte-equal.
- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`: section 2.
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`: lane bytes at `be306431` and HEAD (`2026-12-22T0245-195c06`).

## 4. Gate state

| Gate | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8 of 8 OK |
| `qor-logic reliability intent_lock verify --session 2026-12-22T0245-195c06` | `VERIFIED`, rc 0 |
| `gate_chain.check_prior_artifact("substantiate", ...)` | found True, valid True (`implement-iter3.json`) |
| `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0245-195c06/audit.json --plan-digest fcbf2d84...` | 0 findings, rc 0; AUDIT_REPORT verdict PASS |
| `qor-logic scripts substantiate_gates` | crashes in this consumer layout (`FileNotFoundError` for `qor/skills/governance/qor-substantiate/SKILL.md`); rows run individually below (same as #1191) |
| skill_admission / gate_skill_matrix / session_id_lint | ADMITTED / 32 skills, 0 broken / rc 0 |
| procedural_fidelity / dod_check | rc 0 / rc 0 |
| merge_velocity_check (7 days) | rc 0, `strained` (12 PRs merged in window); not `exceeded` |
| skill_size_budget_lint | WARN only (qor-substantiate SKILL.md 37.0 KB), rc 0 |
| data_api_acl_lint | SKIP: no SQL migrations (disclosed) |
| install_drift_check | OK |
| doc_integrity strict (plan tier `minimal`) | PASS; documentation currency: no warnings |
| feature_index_verify (snapshot this session) | total 823, verified 783, unverified 0, n/a 40, rc 0; surface-lint FX922 WARN, event `507bc601` appended to `docs/PROCESS_SHADOW_GENOME.md` by the gate |
| ssdf_tagger | refuses `governance`; run as `hotfix` (plan Change Type): `PS.2.1, RV.1.1, RV.1.2, RV.2.1` |
| secret_scanner (staged), seal_entry_check, governance-index enforce, gate_chain_completeness, publication_boundary_lint, seal_trailer_check | run at seal time; results in the ledger entry and the commit |

Version: `change_class: governance`; no version bump, CHANGELOG stamp or tag (plan forbids them; none is authorized).

## 5. Qualification re-run by this Judge on HEAD `8e0ef4b1`

Host: Windows 11 Pro 10.0.26300; Node v24.19.0; npm 11.17.0; Python 3.11.9; Qor-logic 0.176.1. Commands from `FailSafe/extension`. Logs in the session scratchpad (`<TEMP>/sub756/`, not committed).

| Step | Result |
|---|---|
| `npm ci` | rc 0; lock sha256 `2693ca7a...` before and after; `git status` clean |
| `npm install --package-lock-only --ignore-scripts` (scratch copy of `package.json` and the lock) | rc 0; lock byte-identical |
| `npm ls ws --all` | root `ws@8.23.4`; `jsdom@27.0.1` -> `ws@8.23.4 deduped` |
| `npm run compile` | rc 0 |
| `npm run lint` | rc 0; 0 errors, 148 warnings |
| `node --test src/test/scripts/dependencyFloor.test.cjs` | 7 of 7 pass |
| `npm run test:node` | Three full runs. Run 1 (before the seal records existed): rc 0; 1627 tests, 1615 pass, 0 fail, 0 cancelled, 12 skipped. Run 2 (seal records staged): rc 1; 1614 pass, 1 FAIL, 12 skipped. The failure was `pythonResolution.tempHygiene.test.cjs` LD20, which reruns `pythonResolution.adversarial.test.cjs` and saw T13 (h) fail: it probes the real `winget.exe` Store alias in the per-user WindowsApps folder and expects output `v1.`; the assertion "admitted by the alias rule, rejected by the probe" failed. The VS Code installer was running on the host at the time. `pythonResolution.adversarial.test.cjs` then passed 11 of 11 three times standalone, and `pythonResolution.tempHygiene.test.cjs` passed 1 of 1. Run 3 (same staged tree): rc 0; 1627 tests, 1615 pass, 0 fail, 12 skipped. The failing test exercises the Python resolver against a host executable, not ws, minimatch or any governance record; the Judge records it as an intermittent host-dependent failure, not as a pass, and did not investigate its cause further. |
| LD10 mocha, the ten suites, `--exit` | rc 0; 85 passing, 0 failing |
| Playwright `websocket-origin.spec.ts` + `ws-broadcasts.spec.ts`, `--workers=1` | rc 0; 19 passed, on the cached per-user `chromium_headless_shell-1208`; nothing installed, no setting changed; no node or headless-shell process left |
| `npm audit --omit=dev --json` | rc 0; 0 records |
| `npm audit --json` | 21 records; no `ws`; `glob` (9.0.0 - 14.0.5) and `minimatch` (7.0.0 - 11.0.7) records remain |
| Bundle: `git archive` of main `df785c35` and of HEAD, `npm ci` and `node scripts/bundle.cjs` in each | both rc 0; 151 dist files each; only `dist/extension/main.js` differs: `5fc773b2eba0b8da...` (main) -> `4564c3f86ba82617...` (HEAD); the worktree build made by `npm test`'s pretest has the same `4564c3f8` |
| `sectiondiff.cjs` main -> HEAD main.js | 1033 sections each; 6 differ, all `node_modules/ws/lib` (buffer-util, permessage-deflate, receiver, sender, websocket, websocket-server); no glob or minimatch section; `maxPendingAutoPongs` present after (5), absent before |
| Host VSIX package and validate (plan Phase 2 step 7) | not re-run by this Judge (implementer record) |
| `npm test` | NOT RUN. One attempt: `vscode-test` reported "Code is currently being updated" (`checkInnoSetupMutex: vscode-updating` held) and exited 1 before any test ran. The VS Code updater and its lock were not touched; no process was killed. Admission condition A1 stays open. |

## 6. Advisory and registry re-check (plan Q2 stop condition)

- Global database (`gh api advisories?ecosystem=npm&affects=ws`): 8 advisories; the highest 8.x bound is `< 8.23.0` (GHSA-37g9-w4hg-h9qr). None includes 8.23.4.
- `websockets/ws` repository advisories: 9 published; the highest 8.x bounds are `< 8.23.4` (GHSA-8862-65x6-997w, GHSA-25qv-j4h4-x525, both 2026-12-18). Exclusive bounds: 8.23.4 is the fixed version, not inside any range.
- Dependabot alert #197: open, GHSA-37g9-w4hg-h9qr, `>= 8.0.0, < 8.23.0`; closes only after merge.
- `npm view ws dist-tags.latest` = 8.23.4. `npm view` and `npm pack` integrity for ws 8.23.4 = `sha512-fCvBW950...DeDv3DMw==`, and for minimatch 11.0.10 = `sha512-L3/cjhQ5...0/WQs9Tw==`; both equal the lock.
- Q2 stop condition: not fired. ws 8.23.4 stands only under owner authorization 10's one-time seven-day cooling exception.

## 7. Reality vs Promise

| Plan item | Status |
|---|---|
| D1 lock-only change, no `package.json` change | EXISTS (section 1) |
| D2 ws 8.23.4 with the planned integrity; lock blob `3393021f` | EXISTS |
| D3 PLAN, GATE TRIBUNAL, IMPLEMENT and SESSION SEAL entries, evidence folder, index lines | EXISTS; this entry is the SESSION SEAL for the round-2 merged tree |
| D4 85/85 mocha, 19/19 Playwright, audit --omit=dev 0, ws-only section diff | EXISTS (section 5) |
| P1-P6 | met, except P5's npm test (not run, A1) and P6's VSIX (implementer record only) |
| MISSING | none |
| UNPLANNED | governance tooling and records in the evidence folder and `.qor/` only (no build-path file); the FX922 surface-lint event line in `docs/PROCESS_SHADOW_GENOME.md` |

Section 4 Razor: no source code changed; not applicable. Security stubs, ghost paths, console.log: no source change, none introduced.

## 8. Open items (not resolved by this seal)

- A1 `npm test`, or the hosted Full Test Suite, on the exact pushed head.
- A2 the bundled glob/minimatch advisory exposure: shipped minimatch NOT remediated; owner authorization 12 routes it to the #695 glob lane. minimatch 11.0.10 is retained provisionally.
- A3 alert closure (#197 ws; #193 and #192 minimatch) observable only after merge; #196 and #183 stay (dev copies).
- A4 Node 22 behaviour by CI only.
- Disclosed: one intermittent `test:node` failure (T13 (h), winget Store-alias probe, inside LD20) in one of three full runs on this host; the other two runs and three standalone runs passed. Not attributed to this lane; worth a separate look if it recurs.
- A5 if main moves again before merge: re-merge, re-chain, re-seal (owner authorization 12 serializes final ledger integration).
- Owner merge GO on the new head. This seal does not push, merge, release, publish or tag.
