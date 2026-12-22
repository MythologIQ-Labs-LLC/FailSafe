"""Write the substantiate gate for plan-minimatch-11-0-10-lockfile.md (iteration 1), SESSION SEAL #1157.

human_oversight is OVERRIDE under owner authorization 8 (OWNER-OVERRIDE-AUTHORIZATION-8.md), which
covers this item's independent audit and substantiation/seal gates. The reviewer is a fresh-context
independent AI Judge (Claude); no human reviewed this gate. The override does not override technical
findings, independent review, VETO decisions, required tests or evidence requirements. The record is
SUBSTANTIATE.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/minimatch-11.0.10/substantiate-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0127-bae2c3"
PLAN = ".failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md"
PLAN_SHA = "8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae"
REPORT = ".failsafe/governance/evidence/minimatch-11.0.10/SUBSTANTIATE.md"
AUTH = ".failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md"
AUTH_SHA = "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"
CONTENT = "b21e7680ff972b344a320bdc0a326706fb9e10332a340b192324ee108d90c849"
PREVIOUS = "0aa3ea5aaeb13b52dcea8ee5d4618ff0067dd8e4e0b87a69f1d2e7621e21538c"
CHAIN = "140ea4df5fb0a9eaa64102c58427b807739dd1c547e7f56c93f2a7bed7598347"
HEAD = "2c8b8a7f0cbebc14631fd7a3b7e0039f4cf49e46"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-22T02:21:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1157,
    "entry_id": "a8222163cdf2",
    "reality_check": {
        "missing": [],
        "unplanned": ["evidence-folder governance tooling and .qor records (no build-path file)"],
        "matches": 10,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": "d06c666b10ce622ed25868aa3f9b84aa025233fc",
    "implementation_commits": ["8a883710", "63f345e2", "2c8b8a7f"],
    "plan_sha256": PLAN_SHA,
    "lock_blob": "c3deba54a289d5b15d82b3377fa31cc1a78d3db3",
    "ssdf_practices": "PS.2.1, RV.2.1",
    "toolchain": {"os": "Windows 11 Pro 10.0.26300", "node": "v24.19.0", "npm": "11.17.0",
                  "npm_lock_check": "10.9.4", "python": "3.11.9", "qor_logic": "0.176.1"},
    "test_summary": {
        "dependency_floor": "7/7",
        "test_node": "1610 tests, 1596 pass, 2 fail (g4 TSA signer window and T7 gh probe timeout, host timing; "
                     "both files pass standalone 14/14 and 9/9; neither loads glob or minimatch), 12 skipped",
        "npm_test": "NOT RUN: VS Code updater mutex held by a host installer (Code is currently being updated); "
                    "unmet, admission condition A1",
        "vsix": "host VSIX validates; 143/143 dist files byte-equal to a main reference bundle",
        "npm_audit_omit_dev": "2 -> 1 (ws); no minimatch record",
    },
    "shipped_remediation": "NOT remediated: glob 14.0.6 inlines minimatch 11.0.5 source (Q1, owner decision)",
    "open_admission_conditions": [
        "A1 hosted Full Test Suite (test:all) pass on the exact head",
        "A2 shipped code keeps inlined minimatch 11.0.5 (glob 14.0.8+ is an owner decision)",
        "A3 alert closure (#193, #192 close; #196, #183 stay) observed only after merge",
        "A4 Node 22 by CI only; .nvmrc stays 20.18.1 (#592 scope)",
        "A5 re-merge and re-seal if another lock change lands on main first",
    ],
    "version_bump": "not performed (governance class; owner authorization 8 forbids version change and tag)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": {"path": AUTH, "sha256": AUTH_SHA},
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorization 8) for this item's audit and substantiation/seal gates; it does "
        "not override technical findings, independent review, VETO decisions, required tests or evidence "
        "requirements"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
