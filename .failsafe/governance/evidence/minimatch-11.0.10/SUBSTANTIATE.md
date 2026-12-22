# SUBSTANTIATION REPORT: plan-minimatch-11-0-10-lockfile (iteration 1)

**Timestamp**: 2026-12-22T02:21:00Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent AI subagent (Claude). It authored none of the plan, audit, lock change or implementation records. No human reviewed this gate.
**Session**: `2026-12-22T0127-bae2c3`
**Target**: branch `fix/minimatch-11.0.8-lockfile`, isolated local worktree (never pushed, no PR). The branch name says 11.0.8; the head locks 11.0.10.
**Pre-seal head**: `2c8b8a7f0cbebc14631fd7a3b7e0039f4cf49e46`
**Base**: protected main `d06c666b10ce622ed25868aa3f9b84aa025233fc`. `git ls-remote origin refs/heads/main` still returns d06c666b at seal time, so plan Q3 (second-lander re-merge) is not triggered.
**Plan**: `.failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md` iteration 1, sha256 `8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae` (recomputed)
**Authority chain**: #1153 PLAN; #1154 GATE TRIBUNAL PASS L2 (`AUDIT-PLAN-iter1.md`); #1155 format-only reissue (`AUDIT-PLAN-iter1-r1.md`, sha256 6b2c4279, byte-identical to `.agent/staging/AUDIT_REPORT.md`); #1156 IMPLEMENT (`IMPLEMENTATION.md`)
**Risk Grade**: L2
**change_class**: governance (plan header; Change Type hotfix, dependency lock only). Not release-class: no version bump, CHANGELOG stamp or tag.
**Oversight**: `human_oversight: override`, under owner authorization 8 (`OWNER-OVERRIDE-AUTHORIZATION-8.md`, sha256 `0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855`, recomputed; its text matches the owner's message verbatim). Scope: the independent audit and substantiation/seal gates of #748, #750, #592 and this minimatch update. It does not override technical findings, independent review, VETO decisions, required tests or evidence requirements. This is an AI review. No human reviewed this gate.
**Qualification toolchain (exact)**: Windows 11 Pro 10.0.26300; Node `v24.19.0`; npm `11.17.0` (system); npm `10.9.4` via `npx -y npm@10.9.4` for one lock-acceptance check; CPython 3.11.9; qor-logic 0.176.1 (frozen, not modified); QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; Git Bash. CI runs Node 22. Node 22 runtime behaviour is not claimed here.

## VERDICT: PASS (SESSION SEAL, Entry #1157), with one unmet local check

Reality = Promise for P1-P4, P6, D1 and D2. P5 is met for compile, lint and dependency floors. test:node had two host-timing failures that do not reproduce and cannot reach the changed entry (see Tests). `npm test` (extension host) could not run on this host, and it is not claimed. A hosted "Full Test Suite (test:all)" run on the exact head is a mandatory admission condition (A1).

**This change does NOT remediate the shipped extension.** glob 14.0.6's `dist/esm/index.min.js` and `dist/commonjs/index.min.js` inline minimatch source, and neither references the `minimatch` package. The Judge confirmed with `lock-tools/inlined.cjs` against freshly packed tarballs that the inlined `src/index.ts` is EQUAL to minimatch 11.0.5 and differs from 11.0.10. The shipped `dist/` is byte-identical to main. Its exposure to GHSA-cf2h, GHSA-hqmv and GHSA-c859 is unchanged. Remediating the shipped code needs glob 14.0.8 or later, which is plan Q1 and an owner decision.

## Reality vs Promise

| Promise | Reality (reproduced by the Judge) |
|---|---|
| Intent lock | `intent_lock verify --session 2026-12-22T0127-bae2c3` -> `VERIFIED`, rc 0. The lock's plan_hash 8b54fe92 and audit_hash 6b2c4279 equal the recomputed files |
| P1 merge, no rebase | `8a883710` has parents `dc37cc28` and `d06c666b`. Seven commits since d06c666b, none a rebase or fixup |
| P2 one lock entry | Lock blob `c3deba54a289d5b15d82b3377fa31cc1a78d3db3` at HEAD. `git diff d06c666b HEAD -- FailSafe/` is exactly the `version`, `resolved` and `integrity` lines of `node_modules/minimatch`, 11.0.5 -> 11.0.10. `package.json` blob `58dbcd37` at base and head, so no `overrides` change. Nothing under `.github/` or either `.nvmrc` changed |
| P3 npm accepts the lock | npm 11.17.0 `npm install --package-lock-only --ignore-scripts`: lock sha256 `9a657f6c...125a` before and after (work tree, CRLF). npm 10.9.4 on a scratch LF copy: "up to date", sha256 `b2a3356d...bcc0` before and after, blob c3deba54. Registry `dist.integrity` of minimatch@11.0.10 equals the locked `sha512-L3/cjhQ5...WQs9Tw==`; engines `20 \|\| >=22` |
| P3 install | `npm ci` rc 0, lock unchanged, `node_modules/minimatch` 11.0.10. `npm ls minimatch --all`: one 11.0.10 (under glob 14.0.6); dev 9.0.9 x3 (+2 deduped), 10.2.5 x1 (+1 deduped), 3.1.5 x5 (+1 deduped), as LD1 states. npm 11.17.0 printed `allow-scripts` warnings for four packages. better-sqlite3 loaded in the test runs |
| P4 advisories | See npm audit below |
| P5 | compile rc 0; lint rc 0, 0 errors, 148 warnings; dependencyFloor 7/7; test:node, see Tests |
| P6 shipped bytes | Host VSIX built and validated. All 143 `extension/dist/` files are byte-equal to a reference `dist/` the Judge built itself from `git archive d06c666b` with `npm ci --ignore-scripts` (minimatch 11.0.5) and `node scripts/bundle.cjs` |
| D1 | One merge commit (8a883710) and one lock commit (63f345e2), after the plan records commit 97a69434 |
| D2 | PLAN #1153, GATE #1154 and #1155, IMPLEMENT #1156, and this SESSION SEAL #1157. Evidence lives under `evidence/minimatch-11.0.10/`, with one GOVERNANCE_INDEX line per phase |

**UNPLANNED (warning, non-blocking)**: governance tooling in the evidence folder (`lock-tools/*.cjs`, `*-gate.py`, `entry-*-spec.json`) and the `.qor/` gate, snapshot and intent-lock files. All are records. None is on the build path. No unplanned file exists under `FailSafe/`.

## npm audit (scratch copies of package.json and the lock; before = d06c666b, after = HEAD)

| Mode | Before | After |
|---|---|---|
| full | 22 (9 high, 13 moderate). `minimatch` high on 5 nodes incl. `node_modules/minimatch`, via GHSA-g3hv, GHSA-cf2h, GHSA-c859, GHSA-hqmv | 22 (8 high, 14 moderate). `minimatch` moderate on the 4 dev nested copies (typescript-estree, test-cli, vsce, mocha), via GHSA-g3hv, GHSA-c859 |
| --omit=dev | 2 high (minimatch `node_modules/minimatch` via GHSA-cf2h, GHSA-c859, GHSA-hqmv; ws) | 1 high (ws). No minimatch record |

Every non-minimatch record is byte-identical before and after, in both modes. No after-report cites GHSA-cf2h, GHSA-hqmv or GHSA-3924. Control: `npm audit --omit=dev` on the 11.0.8 candidate lock (2910872b) does report GHSA-3924-r96c-gp9w, so its absence after the change is a real clearance, not a database gap.

## GitHub alerts (read-only, `gh api`)

| Alert | State now | Advisory, range, scope | Expected after merge |
|---|---|---|---|
| #193 | open | GHSA-cf2h high, `>= 11.0.0, <= 11.0.6`, runtime | closes: 11.0.10 is outside the range, and no other 11.x copy exists |
| #192 | open | GHSA-hqmv medium, `>= 11.0.3, <= 11.0.7`, runtime | closes |
| #196 | open | GHSA-c859 medium, `>= 7.4.0, <= 11.0.7`, runtime | stays open on the dev 9.0.9 and 10.2.5 copies |
| #183 | open | GHSA-g3hv medium, `>= 7.0.0, < 11.0.1`, development | stays open on the dev copies |
| GHSA-3924-r96c-gp9w | no alert on main | low, `>= 11.0.6, <= 11.0.9`, fixed 11.0.10 | cleared; the lock never ships 11.0.8 |

These are expectations. Alert closure can be observed only after merge (A3).

## Section 4 Razor, stubs and tests added

No source, test, script or workflow file changed, so no function or file was added or grown. There are no new tests, so the presence-only gate has nothing to evaluate. No `console.log` or stub was introduced. The runtime-principal gate does not apply (no data path). Q2 (no new floor test) was accepted at audit and stands.

## Tests

Raw logs stay in local scratch. Their sha256 prefixes are listed here.

| Run | Result | Log sha256 prefix |
|---|---|---|
| `node --test src/test/scripts/dependencyFloor.test.cjs` | tests 7, pass 7, fail 0 | - |
| `npm run test:node` (head) | rc 1. tests 1610, suites 110, pass 1596, fail 2, cancelled 0, skipped 12 | `c9ac891d1fed447d` |
| `node --test src/test/scripts/g4TokenTime.test.cjs` (standalone re-run) | tests 14, pass 14, fail 0 | - |
| `node --test src/test/shared/exec/trustedExecutable.adversarial.test.cjs` (standalone re-run) | tests 9, pass 9, fail 0 | - |
| `npm test` (one attempt) | NOT RUN: host-blocked (see below) | `44f73ab7e8db1721` |

**test:node failures (host timing, not this change)**:
1. `a token stays valid after its TSA signer expires...` (`g4TokenTime.test.cjs`). The test gives a local TSA signer an 8000 ms validity window. Under load the checkpoint finished after the signer had expired, so `openssl ts -verify` refused it (`certificate has expired`). The test took 29.2 s.
2. `T7: resolvePrNumber(ws) never runs the planted gh`. The real `gh.exe` probe exceeded `PROBE_TIMEOUT_MS` (`probe failed earlier`), which is the host-timing failure recorded in the #502 precedent seal #1160.

Why these are unrelated:
- Both files pass in full when run standalone.
- The implementer's full run at the same head had 0 failures.
- Neither test, nor any module it loads, imports `glob` or `minimatch`.
- More fundamentally, the changed lock entry is never loaded at runtime. glob 14.0.6's `index.min.js` files contain no reference to the `minimatch` package, and the only requirer of `node_modules/minimatch` is glob.
- The Judge did not run a full main test:node comparison, so these failures are not called pre-existing. They are recorded as non-reproducing host-timing failures.

**npm test (unmet local check)**: one attempt. The `pretest` build (compile, bundle, voice pack) completed. VS Code 1.122.1 then refused to start twice: `checkInnoSetupMutex: vscode-updating still held after 31335ms, giving up` / `Error: Code is currently being updated. Please wait for the update to complete before launching.` The mutex is held by a VS Code installer (`CodeSetup-stable-5333c1dd...`, PIDs 42456 and 40816, started 18:54 local time) that is not part of this work. The Judge did not touch it.

## Ruling: sealing with an open admission condition

Sealing is legitimate here.
- The skill requires the test audit, the presence-only gate and the gate ladder. All of them were completed. It does not require a full extension-host run before the seal.
- The extension-host suite runs `out/` compiled from unchanged source and loads glob, whose shipped code does not load the changed package. The packaged `dist/` is byte-identical to main. The risk that this change alters an extension-host result is therefore bounded to nil by construction.
- That bound is not a substitute for the run. `npm test` is recorded as unmet and not passed. A hosted "Full Test Suite (test:all)" pass at the exact head is admission condition A1, following seals #1150 and #1160.

## Declared deviation (Judge ruling)

**Intent-lock plan path passed explicitly**: ACCEPTED. `governance_helpers.current_phase_plan_path()` raises `InterdictionError: Not on a phase branch: 'fix/minimatch-11.0.8-lockfile'`; the Judge reproduced this. The explicit path equals `audit.json` `target` and `plan.json` `plan_path`. The lock's `plan_hash` equals the recomputed plan sha256, and `intent_lock verify` returns VERIFIED. The deviation therefore weakens no binding: the lock still pins the exact plan and audit bytes. The same explicit path was used for `dod_check` here.

## Ledger and records

- Every entry from #1000 to #1156 was recomputed with the frozen `chain_hash`. Every Previous Hash links, and every Chain Hash recomputes. The tail before this seal is `0aa3ea5aaeb13b52dcea8ee5d4618ff0067dd8e4e0b87a69f1d2e7621e21538c`.
- Content hashes were recomputed (LF): #1153 = plan, #1154 = `AUDIT-PLAN-iter1.md`, #1155 = `AUDIT-PLAN-iter1-r1.md`, #1156 = `IMPLEMENTATION.md`. All four match.
- The ledger diff from d06c666b is append-only (79 added lines, 0 removed), and the appended text is ASCII.
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean. The full `ledger_hash verify` reports only the disclosed pre-anchor residuals.
- `verdict_reconcile` on the staged report against `audit.json`: 0 findings.

## Validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `intent_lock verify`; `skill_admission qor-substantiate`; `gate_skill_matrix` | VERIFIED; ADMITTED; 32 skills, 156 handoffs, 0 broken |
| `qor-logic scripts substantiate_gates` | crashes reading `qor/skills/governance/qor-substantiate/SKILL.md` (Qor-logic source layout absent in this consumer, as at #984 and #1160). The ladder rows were run individually |
| `secret_scanner --files <all added or modified since d06c666b>` | rc 0 (consumer allowlist, 1 token) |
| `procedural_fidelity --session 2026-12-22T0127-bae2c3` | rc 0 |
| `dod_check --plan <plan>` | rc 0; WARN `deliverable-missing-tier` (D3, D4 absent; the plan defines D1 and D2 only) |
| `merge_velocity_check --window-days 7` | rc 0 |
| `skill_size_budget_lint` | rc 0 (WARN: installed substantiate skill 37.0 KB, below the 40 KB abort) |
| `data_api_acl_lint` | `SKIP: no SQL migrations found` (the gate's own disclosed path; module present) |
| `install_drift_check --host claude --scope auto` | local claude install matches repo source |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS (tier minimal) |
| `check_documentation_currency(implement, plan)` | no warnings |
| `feature_index_verify --snapshot 2026-12-09T2210-f2fdcc` | total 823, verified 783, unverified 0, n/a 40; rc 0 |
| `feature_index_verify --surface-lint` | WARN only: FX922 missing surface tag (pre-existing). Its degradation event is appended to `docs/PROCESS_SHADOW_GENOME.md` and committed with this seal |
| `npm run governance:ledger-fork` | rc 0 |
| `governance-index` (read-only validate) | rc 0, no drift |
| BACKLOG | no open Security or Development Blockers; no minimatch entry |
| Step 2.5 version | highest tag `v6.0.13`; `package.json` 6.0.13; plan target unchanged; governance class is version-not-applicable |
| Step 7.4 `ssdf_tagger --change-class hotfix --base-ref d06c666b` | `**SSDF Practices**: PS.2.1, RV.2.1` (the tagger refuses `governance`; hotfix is the plan's Change Type) |
| Step 7.5 / 7.6 / 9.5.5 | SKIP: governance class, and owner authorization 8 forbids a version change or tag |
| Step 7.7 `seal_entry_check` | rc 1, identical on main's ledger; substituted (N7). Re-run after the final append; result in the seal commit message |
| Step 7.8 `gate_chain_completeness` | rc 0 (0 sessions inspected); the four gate files were confirmed by hand |
| Step 4.7.5 `governance-index --advance-last-reviewed 2026-12-22 --enforce` | rc 0, no unregistered or tier3-unarchived drift. The evidence folder needs no registry row |
| Step 4.6.14 `publication_boundary_lint` | see Publication boundary |
| Step 7.7.5 `seal_artifacts`; Step 8.5 `dist_compile`; Step 7.9 spec fold | not applicable: no numeric phase (non-release, exempt from `--check`), no `qor/skills` in this consumer, no spec deltas |

## Publication boundary (Step 4.6.14)

Scope structural (no identity overlay present).
- Repository-wide: 726 findings, rc 1. These are pre-existing in class: main already fails this gate.
- Modified files keep their base counts: `META_LEDGER.md` 28/28, `SYSTEM_STATE.md` 4/4, `package-lock.json` 163/163.
- This seal's own files add 0 findings.
- Three earlier records of this cycle each carry one `absolute local path` finding, all naming the local worktree directory: the plan (line 13), `IMPLEMENTATION.md` (line 6) and the intent-lock plan snapshot. They are hash-bound by the intent lock and by ledger #1153 and #1156, so this seal does not edit them. They are disclosed as N6. They hold no credential or personal identifier. Scrubbing them needs a re-planned record, which is an owner decision before merge.

## Open admission conditions (not claimed by this seal)

- **A1 Extension-host suite**: `npm test` was not run (host updater mutex). A hosted "Full Test Suite (test:all)" run must pass on the exact head before merge. A local `npm test` on a host where the mutex is not held would also satisfy this.
- **A2 Shipped code not remediated**: the shipped bundle keeps glob 14.0.6's inlined minimatch 11.0.5 (Q1). A glob 14.0.8+ update is an owner decision, outside this item.
- **A3 Alert closure**: #193 and #192 are expected to close, and #196 and #183 to stay open, only after merge. This must be observed post-merge.
- **A4 Node 22**: local qualification used Node v24.19.0 / npm 11.17.0. npm 10.9.4 accepts the lock byte-identically, but Node 22 runtime is exercised only by CI. The `.nvmrc` files still read 20.18.1; moving them to 22 is #592's scope, not this item's.
- **A5 Second lander**: if #750, #592, #502 or any other lock change reaches main first, this branch re-merges main and re-runs the Phase 1 and Phase 2 checks before merge (plan Q3), and the seal is refreshed.

## Non-blocking disclosures

- **N1**: two test:node host-timing failures (above), both passing standalone.
- **N2**: `substantiate_gates` crashes in this consumer layout. The ladder rows were run individually.
- **N3**: the branch name still says 11.0.8.
- **N4**: the substantiate gate's `ai_provenance.human_oversight` is `override`, per owner authorization 8. It records no human review, and it overrides no technical finding, test or evidence requirement. The plan and implement gates are `absent`. The audit gates are `override`.
- **N5**: dod_check WARN for absent D3 and D4 tiers (the plan defines two deliverable rows).
- **N6**: three publication-boundary `absolute local path` findings in hash-bound records of this cycle (plan, `IMPLEMENTATION.md`, intent-lock plan snapshot). See Publication boundary.
- **N7**: `seal_entry_check` exits 1 (`no parseable latest entry`; the plan filename is not phase-tagged). It exits 1 identically on main d06c666b's ledger, as at #1160. It is substituted by the Judge's recomputation of every entry from #1000 through #1157 and by `governance:ledger-fork` rc 0. `gate_chain_completeness` exits 0 having inspected 0 sessions, so the four gate files (plan, audit, implement, substantiate) were confirmed present by hand.

## Disposition

Sealed at Entry #1157 (branch-local). Not pushed, merged, released or tagged. No version bump.
