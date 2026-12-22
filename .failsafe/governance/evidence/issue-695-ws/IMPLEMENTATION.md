# IMPLEMENTATION - ws 8.23.4 lockfile update (#695)

**Plan**: `.failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md` (iteration 3, sha256 fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2)
**Audit**: `.failsafe/governance/evidence/issue-695-ws/AUDIT-PLAN-iter3.md` (copy at `.agent/staging/AUDIT_REPORT.md`, content hash dbab8ee4b38e8b41e85715f4ae9ad36906fb6e1b853814ff27699696bd57f291), GATE TRIBUNAL PASS L2, ledger #1162, chain d8bf6609f3a28b9193e0b3b950203867f2017da89cc3e8e4cadccdecef953eb1
**Session**: `2026-12-22T0245-195c06`
**Branch**: `fix/minimatch-11.0.8-lockfile`; implement pass started at HEAD `76e7d708df33989deb72ffe8085b248fa075679b`. The branch name still says 11.0.8; the head locks minimatch 11.0.10 and, after Phase 1, ws 8.23.4.
**Implementer**: AI Specialist (claude). No human reviewed this record.
**Toolchain (qualification host)**: Windows 11 Pro 10.0.26300; `node --version` v24.19.0; `npm --version` 11.17.0 (system Node). CI runs Node 22; Node 22 behaviour is not claimed here.

## Gate entry

| Check | Command | Result |
|---|---|---|
| Governance health | `qor-logic governance-health --profile skill-entry` (qor-logic 0.176.1) | rc 0, 8 of 8 OK |
| Prior gate | `gate_chain.check_prior_artifact("implement", session_id=...)` | found, valid, 0 errors |
| Verdict reconcile | `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0245-195c06/audit.json` | 0 findings, rc 0 |
| Intent lock | `qor-logic reliability intent_lock capture --session 2026-12-22T0245-195c06 --plan .failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md --audit .agent/staging/AUDIT_REPORT.md` | `LOCKED: 2026-12-22T0245-195c06`, rc 0; plan hash fcbf2d84..., audit hash dbab8ee4..., head 76e7d708, captured 2026-12-22T03:30:11Z |
| Fragility (WARN-only) | `qor-logic scripts workspace_fragility_check --repo-root .` | fragility high, action `branch_only`; this pass stays inside the plan's one lock entry |

Deviation: `governance_helpers.current_phase_plan_path()` raises `InterdictionError: Not on a phase branch: 'fix/minimatch-11.0.8-lockfile'`, so the plan path was passed explicitly. It is the target recorded in `audit.json`.

## Pre-change observations (red, on HEAD 76e7d708, before the lock edit)

Recorded at 2026-12-22T03:30:52Z, before any change to `FailSafe/extension/package-lock.json`.

| Observation | Command (from `FailSafe/extension`) | Result |
|---|---|---|
| Locked ws | `grep -n -A4 '"node_modules/ws": {' package-lock.json` | line 9116, `"version": "8.21.0"`, integrity `sha512-Vsp28b7D...CH+g==` |
| Lock and manifest blobs | `git hash-object package-lock.json package.json` | lock `c3deba54a289d5b15d82b3377fa31cc1a78d3db3`; `package.json` `58dbcd373e02a414c2bd15554ef13f10a0d736a9` |
| Production audit | `npm audit --omit=dev --json` | **rc 1 (fails)**: 1 high, the `ws` record, range `8.0.0 - 8.22.2`, via GHSA-37g9-w4hg-h9qr. Report sha256 855e36f62015a09a0e59a17bce3827d33826a6ed362df9762c8a43ef2194c5b1 |
| Full audit | `npm audit --json` | rc 1; 22 records (8 high, 14 moderate) including `ws`. Report sha256 399718791dcc3db05852daf9b21f346580c06c23b09c7110182a6298221c4677 |
| Head bundle | scratch `git archive 76e7d708 FailSafe/extension`, `npm ci --ignore-scripts`, `node scripts/bundle.cjs` | `dist/extension/main.js` 6005388 bytes, sha256 2908666ce244f7a86d3e9d442e6dab445ee82a900caf2b9f5ab75abbb641a4c8; `grep -c maxPendingAutoPongs` -> **0** (the 8.23.x ws code is absent) |

## Phase 1: lock ws 8.23.4

### Step 1: advisory recheck (Q2 stop condition), 2026-12-22T03:30Z

- Global database, `gh api "advisories?ecosystem=npm&affects=ws"`: 8 advisories. The 8.x ranges all end below 8.23.4: GHSA-37g9-w4hg-h9qr (< 8.23.0), GHSA-96hv-2xvq-fx4p (< 8.21.0), GHSA-58qx-3vcg-4xpx (< 8.20.1), GHSA-3h5v-q93c-6h6q (< 8.17.1); GHSA-6fc8, GHSA-5v72, GHSA-6663 and GHSA-2mhh have no 8.x range.
- `websockets/ws` repository advisories, `gh api repos/websockets/ws/security-advisories`: 9, all `published`. Highest 8.x bounds: GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (< 8.23.4, patched 8.23.4, published 2026-12-18); GHSA-w7p6-25gg-jppr and GHSA-rx28-c24h-x234 (< 8.23.2); GHSA-37g9 (< 8.23.0); GHSA-96hv (< 8.21.0); GHSA-58qx (< 8.20.1); GHSA-3h5v (< 8.17.1); GHSA-6fc8 (7.x and below).
- Dependabot, open alerts for `ws`: one, #197 (GHSA-37g9-w4hg-h9qr, `>= 8.0.0, < 8.23.0`, `FailSafe/extension/package-lock.json`).
- Result: **no advisory range includes 8.23.4**. The Q2 stop condition did not fire.

### Step 2: registry integrity

- `npm view ws@8.23.4 dist.integrity` -> `sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==`, equal to the plan's value. `dist-tags.latest` 8.23.4; published 2026-12-18T17:26:21.695Z; no later 8.x release.

### Step 3: origin/main (deviation, disclosed)

- `git fetch origin`: origin/main is `12666aee1b56a3500bb7e522634a91546420b132` (merge of #753, the #502 package-target binding), not the plan baseline `d06c666b`. Merge base of HEAD and origin/main is still `d06c666b`.
- origin/main's lock blob is `1a4727fc`, the same as d06c666b's, so the moved main carries no lock change and the Q4 lock re-merge case does not arise. Its `FailSafe/` changes are seven `scripts/` and `src/test/scripts/` files of #502 (package-target binding); none touches ws, the lock or `package.json`.
- `git merge-tree --write-tree HEAD origin/main` reports content conflicts in `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md`, `docs/SHADOW_GENOME.md`, `docs/PROCESS_SHADOW_GENOME.md`, `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`: both sides carry branch-local ledger entries numbered from #1155. Resolving them re-chains the ledger, which the plan's D3 assigns to merge time ("branch-local numbering, re-chained at merge"), and it would move this implement entry off the audited chain (#1163 must follow #1162, chain d8bf6609...).
- Decision: **not merged in this pass**. The literal Step 3 text ("if origin/main moved, merge it first") was not executed; the reasons are above. The lock edit and its blob (3393021f, computed against the d06c666b lock, which is byte-identical to origin/main's) are unaffected. The merge of main, with the ledger re-chain and a rerun of Phase 1 checks 3 to 5 and Phase 2 per Q4, remains open for the Judge or the merge step.
