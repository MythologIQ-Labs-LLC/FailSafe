# Plan: lock the production ws at 8.23.2 (lockfile only) on the minimatch 11.0.10 branch

**change_class**: governance
**doc_tier**: minimal
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Current Version**: v6.0.13 (`FailSafe/extension/package.json` version 6.0.13, newest tag v6.0.13)
**Target Version**: unchanged; the release version stays undecided
**Change Type**: hotfix (dependency lock only)
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc` (origin/main unchanged on 2026-12-22)
**Candidate**: `fix/minimatch-11.0.8-lockfile` at `eec938efe1bbd941adaa8e06f3b73673b48dec2f`, the sealed minimatch 11.0.10 update (SESSION SEAL #1157, chain `140ea4df`); local only
**Branch**: `fix/minimatch-11.0.8-lockfile` (name not changed; after Phase 1 it holds both lock changes)
**Owner decision**: authorization 9 (`.failsafe/governance/evidence/issue-695-ws/OWNER-AUTHORIZATION-9.md`, sha256 `710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437`) section 1: ws alongside minimatch 11.0.10, lockfile only; prefer ws 8.23.2 if compatible, policy-eligible and sufficient for the current advisory; verify advisories and cooling periods before admission; `npm audit --omit=dev` must pass; keep ranges; no unrelated lock churn; clean install, compile, bundle, regression and Console/WebSocket tests. Authorization 8's human_oversight override terms extend to this combined update for its audit and seal gates; this plan gate is human_oversight absent.
**originating_remediation**: Dependabot alert #197 (GHSA-37g9-w4hg-h9qr, high) on `node_modules/ws` 8.21.0; program issue #695
**Evidence**: `.failsafe/governance/evidence/issue-695-ws/PLAN-EVIDENCE.md`

**boundaries**:
- limitations: the change moves the one locked ws copy, which esbuild inlines into `dist/extension/main.js`, so it changes shipped JavaScript (LD6); ws 8.23.2 clears GHSA-37g9 and the maintainer advisories GHSA-rx28 and GHSA-w7p6 but stays inside the maintainer advisories GHSA-8862 and GHSA-25qv, fixed only in 8.23.4 (Q1); the admission is time-gated by the 14-day cooling rule (LD4); local qualification runs on system Node v24.19.0 / npm 11.17.0 while CI runs Node 22 (#592); packaging is checked for the host target win32-x64 only
- non_goals: ws 8.23.3 or 8.23.4 (Q1); minimatch, already sealed at #1157; @vscode/vsce 4.1.1 (#750); the Node 22 `.nvmrc` change (#592); #502 package-target binding; every other npm audit record; the earlier minimatch records' absolute-path findings (N6 of #1157); the release version
- exclusions: any change to `FailSafe/extension/package.json`, including `overrides`; any source, test or script change under `FailSafe/`; any change under `.github/workflows/`; authoring a `Dependency admission override` line (owner-only, Q2); rebase, force-push or history rewrite; push, PR or merge; edits to the frozen qor-logic 0.176.1 runtime or other worktrees

## Open Questions

- **Q1 8.23.2 is not the newest fix** (disclosed, non-blocking for this item; owner decision): 8.23.2 resolves the current advisory, GHSA-37g9, and two maintainer advisories published 2026-12-09 (GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr). The ws maintainers published two more high advisories on 2026-12-18 (GHSA-8862-65x6-997w, `permessage-deflate` only; GHSA-25qv-j4h4-x525), fixed only in 8.23.4. None of the four is in the global advisory database, Dependabot or npm audit yet (E2). 8.23.4 was published 2026-12-18T17:26:21Z: it fails the 7-day rule until 2026-12-25T17:26:21Z and the 14-day rule until 2027-01-01T17:26:21Z. Moving to 8.23.4 is a separate owner decision (wait, or an owner admission override); this plan does not do it.
- **Q2 which cooling rule governs** (disclosed, non-blocking): `docs/security/SUPPLY_CHAIN_BASELINE.md` documents >= 7 days for new direct dependencies and major bumps; the in-repository admission lint and upstream qor-logic default to 14 days. Neither literally covers a lock-only minor bump, and the lint does not see this change (`bumps []`). The plan applies both, so the stricter 14-day rule gates Phase 1 (LD4). The owner may declare the 7-day rule authoritative, or enter a `**Dependency admission override**: ws@8.23.2; ...` line in `docs/META_LEDGER.md`; an agent does not author that line.
- **Q3 npm audit may move before seal** (disclosed, stop condition): if npm's advisory feed adds GHSA-8862 or GHSA-25qv before seal, `npm audit --omit=dev` will report ws 8.23.2 and the owner's "must pass" condition fails. The implementer then stops and reports; it does not switch to 8.23.4 or add an `audit-level` exception.
- **Q4 extension-host tests** (disclosed, non-blocking): `npm test` (VS Code host) could not run on this host in the minimatch cycle. The Console/WebSocket suites also run under plain mocha from `out/` (E8); Phase 2 runs them that way in every case, and runs `npm test` when the host allows it.
- **Q5 second-lander re-merge** (disclosed, non-blocking): if #750 or another lock change reaches main first, this branch merges the new main (merge commit) and reruns Phase 1 checks 3 to 5 and Phase 2. A three-way merge of the prototype with #750's merged lock is conflict-free today (LD8).

## Locked decisions and evidence

- **LD1 (copies)**: one ws entry, `node_modules/ws` 8.21.0, production. Requirers: the root `dependencies` `^8.21.0` and dev `jsdom` 27.0.1 `^8.18.3`. No `ws` key in `overrides` (E1).
  - `git show eec938ef:FailSafe/extension/package.json | grep -nE '"ws": "\^8\.21\.0"'` -> 887:    "ws": "^8.21.0",
  - `git show eec938ef:FailSafe/extension/package-lock.json | grep -nE '"node_modules/ws": \{'` -> 9116:    "node_modules/ws": {
- **LD2 (advisories)**: alert #197 GHSA-37g9 (high, >= 8.0.0 < 8.23.0) is the only ws alert and the only npm audit ws record. Maintainer advisories GHSA-rx28 and GHSA-w7p6 (< 8.23.2) and GHSA-8862 and GHSA-25qv (< 8.23.4) are published in `websockets/ws` but return 404 from the global database (E2).
- **LD3 (target)**: ws 8.23.2: engines `node >=10.0.0`, no dependencies, the same optional peers, no install script, integrity `sha512-k8Zc7Hsq...Q9V7g==` checked with `npm pack`. It satisfies `^8.21.0` and `^8.18.3`, so no `package.json` or override change (E4).
- **LD4 (admission)**: by the repository's `evaluateBumps` with `DEFAULT_THRESHOLD_DAYS = 14`, ws@8.23.2 is `violation` (age 12) on 2026-12-22 and `clean` from 2026-12-23T20:45:29.909Z; under 7 days it is `clean` now (E3). Phase 1 runs only when `lock-tools/cooling.cjs` reports `8.23.2 ... 14d:clean`, or when an owner-entered admission override for `ws@8.23.2` is in `docs/META_LEDGER.md`. 8.23.1 is clean under both today but stays inside GHSA-rx28 and GHSA-w7p6, so it is not chosen; the owner preferred 8.23.2.
  - `git show eec938ef:FailSafe/extension/src/qorlogic/substrate/dependency-admission-core.ts | grep -nE 'export const DEFAULT_THRESHOLD_DAYS = 14;'` -> 172:export const DEFAULT_THRESHOLD_DAYS = 14;
  - `git show eec938ef:docs/security/SUPPLY_CHAIN_BASELINE.md | grep -nE 'Dependency cooling-period policy'` -> 25 (">= 7 days" for new direct dependencies and major bumps)
- **LD5 (lock method)**: npm has no command that moves a dependency to one named version without editing `package.json` (`npm update ws` takes `latest`, 8.23.4). The update rewrites the three fields of the one entry with `lock-tools/setws.cjs`, as the minimatch cycle did with `setmm.cjs`; `npm install --package-lock-only --ignore-scripts` then proves npm accepts the lock unchanged, and `npm ci` checks the integrity (E5).
- **LD6 (shipped code)**: `WebSocketManager.ts` imports ws; `bundle.cjs` externalizes only `vscode` and `better-sqlite3`, so ws is inlined into `dist/extension/main.js`, and `.vscodeignore` drops `node_modules/**`. Prototype bundles differ from the head's in `dist/extension/main.js` only, and inside it only in six ws module sections; `maxPendingAutoPongs` (the GHSA-37g9 fix) appears 5 times after and 0 before (E7).
  - `git show eec938ef:FailSafe/extension/src/roadmap/services/WebSocketManager.ts | grep -nE '^import \{ WebSocketServer'` -> 1:import { WebSocketServer, WebSocket, type VerifyClientCallbackAsync } from "ws";
  - `git show eec938ef:FailSafe/extension/scripts/bundle.cjs | grep -nE 'external: \["vscode", "better-sqlite3"\]'` -> 107:    external: ["vscode", "better-sqlite3"],
- **LD7 (exposure, reasoned)**: the Console server binds `127.0.0.1`, completes an upgrade only after `consoleWebSocketRefusal` passes, and uses ws defaults (`perMessageDeflate: false`), so GHSA-8862 needs a configuration the extension does not use; GHSA-25qv does not. Not measured; stated so the remaining exposure is not overstated or understated.
  - `git show eec938ef:FailSafe/extension/src/roadmap/ConsoleServer.ts | grep -nE 'const HOST = "127\.0\.0\.1";'` -> 47:const HOST = "127.0.0.1";
- **LD8 (#750)**: #750's merged lock does not touch `node_modules/ws`; a three-way merge with the prototype is conflict-free and keeps ws 8.23.2, minimatch 11.0.10 and vsce 4.1.1 (E9).
- **LD9 (publication hygiene)**: every record of this cycle names paths relative to the repository root. Scratch locations are described by role ("a scratch copy"), never by absolute path; Phase 3 runs `publication_boundary_lint` on each new record and requires 0 findings.

## Phase 1: Admit and lock ws 8.23.2

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/package-lock.json` entry `node_modules/ws` | MODIFIED (version, resolved, integrity only) | `git show eec938ef:FailSafe/extension/package-lock.json \| grep -n '"node_modules/ws": {'` -> 9116 | MODIFIED-VERIFIED |
| `.failsafe/governance/evidence/issue-695-ws/lock-tools/setws.cjs` | NEW (committed with this plan) | `git log -- .failsafe/governance/evidence/issue-695-ws/lock-tools/setws.cjs` returns empty before this commit | NEW-VERIFIED |
| `.failsafe/governance/evidence/issue-695-ws/lock-tools/cooling.cjs` | NEW (committed with this plan) | `git log -- .failsafe/governance/evidence/issue-695-ws/lock-tools/cooling.cjs` returns empty before this commit | NEW-VERIFIED |
| `.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs` | EXISTING-USE (REUSE) | `git log --oneline -1 -- .failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs` non-empty | EXISTING-VERIFIED |

### Changes

Run from `FailSafe/extension`, after the independent audit PASS:

1. Admission: `npx tsc -p ./`, then `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/cooling.cjs out/qorlogic/substrate/dependency-admission-core.js <ws-time.json> package.json package.json`, where `<ws-time.json>` is a fresh `npm view ws time --json`. Proceed only on `ws@8.23.2 ... 14d:clean` (from 2026-12-23T20:45:29.909Z) or an owner-entered override (Q2). Record the output.
2. Advisory recheck: re-read alert #197 and the four maintainer advisories with `gh api`; if any new ws advisory covers 8.23.2 and appears in npm audit, stop (Q3).
3. `git fetch origin`; if origin/main moved, merge it first (merge commit, Q5).
4. `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/setws.cjs package-lock.json package-lock.json`; `npm install --package-lock-only --ignore-scripts` leaves the lock byte-identical.
5. `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <head lock> package-lock.json` reports removed 0, added 0, changed 1 (`node_modules/ws 8.21.0 -> 8.23.2 version,resolved,integrity`), top-level diffs none; against main d06c666b, changed 2 (minimatch and ws). With main at d06c666b the lock blob is `10094b32ac6f77251d760c6d853c7f7969e4a125`; `package.json` blob stays `58dbcd373e02a414c2bd15554ef13f10a0d736a9`.
6. One commit, `build(deps): lock ws 8.23.2 for the Console WebSocket server (lockfile only)`, with the co-author line.

### Unit Tests

- None new. Existing Console/WebSocket suites run in Phase 2.

## Phase 2: Qualification

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/test/roadmap/WebSocketManager.test.ts` | EXISTING-USE (run) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/WebSocketManager.test.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/roadmap/WebSocketOriginPolicy.test.ts` | EXISTING-USE (run) | `git log --oneline -1 -- FailSafe/extension/src/test/roadmap/WebSocketOriginPolicy.test.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/src/test/extension/lifecycle-console-server.test.ts`, `src/test/roadmap/connection.test.ts`, `src/test/roadmap/install-skills-modal-origin.test.ts`, `src/test/scripts/serveConsoleServerUI.test.ts` | EXISTING-USE (run) | `git log --oneline -1 -- FailSafe/extension/src/test/scripts/serveConsoleServerUI.test.ts` non-empty | EXISTING-VERIFIED |
| `FailSafe/extension/scripts/bundle.cjs`, `scripts/package-target.cjs`, `scripts/validate-vsix.cjs` | EXISTING-USE (REUSE) | `git log --oneline -1 -- FailSafe/extension/scripts/validate-vsix.cjs` non-empty | EXISTING-VERIFIED |
| `.failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs` | NEW (committed with this plan) | `git log -- .failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs` returns empty before this commit | NEW-VERIFIED |
| `WebSocketManager.ts` symbol `new WebSocketServer({ server, verifyClient })` | EXISTING-USE (runtime under test) | `grep -n 'new WebSocketServer({ server, verifyClient })' FailSafe/extension/src/roadmap/services/WebSocketManager.ts` -> 24 | FITNESS-VERIFIED |

### Changes

From `FailSafe/extension` on the Phase 1 head; record each command, exit code, count and hash in `IMPLEMENTATION.md`, with `node --version` and `npm --version`:

1. `npm ci`; `npm ls ws --all` shows `ws@8.23.2` at the root and deduped under `jsdom`; the lock is byte-identical after `npm ci`.
2. `npm run compile`; `npm run lint`; `node --test src/test/scripts/dependencyFloor.test.cjs`; `npm run test:node`. A failure is compared with the head eec938ef on the same host before it is called pre-existing.
3. Console/WebSocket: `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs out/test/roadmap/WebSocketManager.test.js out/test/roadmap/WebSocketOriginPolicy.test.js out/test/extension/lifecycle-console-server.test.js out/test/roadmap/connection.test.js out/test/roadmap/install-skills-modal-origin.test.js out/test/scripts/serveConsoleServerUI.test.js` passes 49 of 49 (22 + 17 + 3 + 7, E8). `npm test` runs when the VS Code host allows it (Q4).
4. `npm audit --omit=dev --json` exits 0 with 0 records; `npm audit --json` loses only the `ws` record against the head (22 -> 21 today). Both from the head lock (before) and the Phase 1 lock (after).
5. `node scripts/bundle.cjs` in a scratch archive of the head and of the Phase 1 head: only `dist/extension/main.js` differs; `node ../../.failsafe/governance/evidence/issue-695-ws/lock-tools/sectiondiff.cjs <head main.js> <new main.js>` lists only `node_modules/ws/...` sections; `maxPendingAutoPongs` is present after.
6. `node scripts/package-target.cjs --host --out <scratch>/failsafe-ws-host.vsix`; `node scripts/validate-vsix.cjs <scratch>/failsafe-ws-host.vsix`; the VSIX has no `node_modules/ws` entry and its `extension/dist/extension/main.js` equals the step 5 build.

### Unit Tests

- None new. The six existing suites of step 3 cover the WebSocket server lifecycle, origin and host refusal, broadcast and client reconnection against the real ws library.

## Phase 3: Records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `.failsafe/governance/evidence/issue-695-ws/IMPLEMENTATION.md` | NEW | `ls .failsafe/governance/evidence/issue-695-ws/IMPLEMENTATION.md` returns no such file | NEW-VERIFIED |
| `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` | MODIFIED (IMPLEMENT entry, one index line) | `git log --oneline -1 -- docs/META_LEDGER.md` non-empty | MODIFIED-VERIFIED |

### Changes

1. `IMPLEMENTATION.md` holds the Phase 1 admission output and the Phase 2 results; repository-relative paths only (LD9).
2. `qor-logic scripts publication_boundary_lint` over each new record of this cycle reports 0 findings.
3. IMPLEMENT ledger entry (ASCII, CRLF) and one GOVERNANCE_INDEX line.

### Unit Tests

- None.

## Definition of Done

### Deliverable: production ws 8.23.2 on the minimatch branch, lock only

| Row | Claim | Proof |
|---|---|---|
| P1 | ws 8.23.2 was admitted under the 14-day rule or an owner override | Phase 1 check 1 |
| P2 | The diff from the head is the `node_modules/ws` version, resolved and integrity, nothing else under `FailSafe/` | Phase 1 check 5 |
| P3 | npm accepts the lock unchanged and installs 8.23.2 with a matching integrity | Phase 1 check 4, Phase 2 step 1 |
| P4 | `npm audit --omit=dev` passes; the full audit loses only the ws record | Phase 2 step 4 |
| P5 | Compile, lint, floors, test:node and the 49 Console/WebSocket tests match the head on the same host | Phase 2 steps 2 and 3 |
| P6 | The shipped bundle changes only in ws module sections and carries the GHSA-37g9 fix; the host VSIX validates | Phase 2 steps 5 and 6 |

**Not claimed**: remediation of GHSA-8862 or GHSA-25qv (Q1); Node 22 behaviour (CI runs it); targets other than win32-x64; closure of alert #197 before merge.

- **D1**: one lock commit on the branch after the plan, audit and admission; no `package.json` change.
- **D2**: `FailSafe/extension/package-lock.json` `node_modules/ws` = 8.23.2 with integrity `sha512-k8Zc7Hsq...Q9V7g==`; lock blob `10094b32` while main is d06c666b.
- **D3**: PLAN, GATE TRIBUNAL, IMPLEMENT and SESSION SEAL ledger entries (branch-local numbering, re-chained at merge); evidence under `.failsafe/governance/evidence/issue-695-ws/`; one GOVERNANCE_INDEX line per phase.
- **D4**: the six suites of Phase 2 step 3 pass 49 of 49 against ws 8.23.2, `npm audit --omit=dev` reports 0, and `sectiondiff.cjs` lists only ws sections with `maxPendingAutoPongs` present in the bundle.

## Feature Inventory Touches

- FX458 WebSocketManager - n/a-justified: no source change; the inlined ws library under it changes. Test path `src/test/roadmap/WebSocketOriginPolicy.test.ts`; descriptor: a handshake that fails the loopback, Host or Origin check is refused with 403 and never joins the broadcast set, and an accepted client receives broadcasts, against ws 8.23.2.

## CI Commands

- `npm ci` - clean install from the lock (in `FailSafe/extension`)
- `npm install --package-lock-only --ignore-scripts` - npm accepts the lock unchanged
- `npm ls ws --all` - installed ws copies
- `npm run compile` - TypeScript build
- `npm run lint` - lint
- `node --test src/test/scripts/dependencyFloor.test.cjs` - dependency floors
- `npm run test:node` - node --test suites
- `npx mocha --exit --ui tdd --timeout 15000 --require src/test/testHomeGuard.cjs out/test/roadmap/WebSocketManager.test.js out/test/roadmap/WebSocketOriginPolicy.test.js out/test/extension/lifecycle-console-server.test.js out/test/roadmap/connection.test.js out/test/roadmap/install-skills-modal-origin.test.js out/test/scripts/serveConsoleServerUI.test.js` - Console/WebSocket suites against the installed ws
- `npm audit --omit=dev --json` - production advisories (must report 0)
- `npm audit --json` - full advisory records, before and after
- `node scripts/bundle.cjs` - reference bundle for the section diff
- `node scripts/package-target.cjs --host --out <scratch>/failsafe-ws-host.vsix` - host package
- `node scripts/validate-vsix.cjs <scratch>/failsafe-ws-host.vsix` - package, README and native SQLite validation
- `node ../../.failsafe/governance/evidence/minimatch-11.0.10/lock-tools/lockdiff.cjs <head-lock> package-lock.json` - entry-level lock diff
- `git diff --stat origin/main HEAD` - branch diff from main
