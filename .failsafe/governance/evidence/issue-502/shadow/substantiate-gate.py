"""Write the substantiate gate for plan-502-shadow-genome-ledger-ref.md (iteration 3), SESSION SEAL #1160.

human_oversight is OVERRIDE under owner authorization 7 (OWNER-OVERRIDE-AUTHORIZATION-7.md in this folder),
which covers the #502 audit and substantiation gates. The reviewer is a fresh-context independent AI Judge
(Claude); no human reviewed this gate. The override does not override technical findings, failed tests,
release controls or merge authorization. The record is SUBSTANTIATE.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-502/shadow/substantiate-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0013-6a76de"
PLAN = ".failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md"
PLAN_SHA = "88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271"
REPORT = ".failsafe/governance/evidence/issue-502/shadow/SUBSTANTIATE.md"
AUTH = ".failsafe/governance/evidence/issue-502/shadow/OWNER-OVERRIDE-AUTHORIZATION-7.md"
AUTH_SHA = "41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819"
CONTENT = "778289560aecf825802c6eee85729d1f5388e1b476faba51f6467a27fee67efd"
PREVIOUS = "9679a6ccc1bee8625dfc50922d3d5fdf59d7197f323d318912a885ee26f4c642"
CHAIN = "633b9c88cace9a9081ff1610ad1899b5e9895af70a1b67725c7604d4c2abbaa9"
HEAD = "9a36d10402a22dc424afe3707356963c65de463c"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-22T02:28:56Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1160,
    "entry_id": "f3bfd60e27c7",
    "reality_check": {"missing": [], "unplanned": [], "matches": 11},
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": "d06c666b (main, merged at b0aa1c34 per plan Q1); plan baseline 9c70ad9281997b853aa7f2d074ee887a7f0f8b53",
    "implementation_commits": ["b0aa1c34", "bbe5fd57", "0570bba5", "9a36d104"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.2.1",
    "test_summary": {
        "red": "bbe5fd57 in a removed Judge scratch worktree: 16 tests, 1 pass (guard), 15 fail on behaviour, 0 module errors",
        "phase1_head": "17/17 (16 Phase 1 plus checksum guard)",
        "focused": "85 passing, 0 failing (seven CI-Commands files)",
        "ad1": "idempotency test red at cycle 1 on the 1.0.0-1.3.0 version list; green at head with no FK on every cycle",
        "j1": "byte-identical to the audit Judge output; 0 rows",
        "bundle_probe": "schema 1.3.0; 4 of 4 archives ok across two sessions",
        "reachable_vscode_suites_direct_mocha": "23 files, 276 passing, 0 failing",
        "test_node": "1610 tests, 1597 pass, 1 fail (T7 gh probe timeout, host timing; 3/3 isolated passes), 12 skipped",
        "lint": "0 errors, 148 warnings",
        "runner_coverage": "PASS, 807 files",
        "npm_test": "NOT RUN: VS Code updater mutex held by a host installer (Code is currently being updated); unmet; activation test never observed; admission condition A1",
    },
    "deviation_rulings": {
        "fixture_writable_schema": "accepted: sound and within the plan (Judge probe equal to FK-off reference; defect present on restored file)",
        "intent_lock_plan_path_from_plan_json": "accepted",
        "path_redaction": "accepted (one redacted gh candidate-path line disclosed)",
        "system_state_left_for_seal": "accepted; updated by this seal",
    },
    "open_admission_conditions": [
        "A1 hosted Full Test Suite (test:all) or local npm test on the exact head, with both #502 Shadow Genome activation tests observed passing",
        "A2 re-chain of branch-local #1153-#1160 after whichever #502 unit merges first (plan Q1)",
        "A3 CI Node 22 vs local Node 24.19.0 / npm 11.17.0",
        "A4 native platform qualification; #502 stays open",
    ],
    "version_bump": "not performed (hotfix; plan exclusions forbid bump, tag, CHANGELOG stamp)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": {"path": AUTH, "sha256": AUTH_SHA},
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorization 7) for the #502 audit and substantiation gates; it does not "
        "override technical findings, independent review, VETO decisions, failed tests, release controls "
        "or merge authorization"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
