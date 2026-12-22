"""Write the substantiate gate for plan-502-package-target-binding.md (iteration 3), SESSION SEAL #1160.

human_oversight is OVERRIDE under owner authorization 7 (OWNER-OVERRIDE-AUTHORIZATION-7.md), which
covers the #502 audit and substantiation gates. The reviewer is a fresh-context independent AI Judge
(Claude); no human reviewed this gate. The override does not override technical findings, failed
tests, release controls or merge authorization. The record is SUBSTANTIATE.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-502/substantiate-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0013-f1f9ba"
PLAN = ".failsafe/governance/plans/plan-502-package-target-binding.md"
PLAN_SHA = "43064f2624df582bee84ada35988d203eeaf47f980333f26c0336de53e154f0a"
REPORT = ".failsafe/governance/evidence/issue-502/SUBSTANTIATE.md"
AUTH = ".failsafe/governance/evidence/issue-502/OWNER-OVERRIDE-AUTHORIZATION-7.md"
AUTH_SHA = "41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819"
CONTENT = "d1a8f651d616c54869d17f8af3ebb344fa955c901a72243adba1f01cb6cd1c4c"
PREVIOUS = "c984daf00c7800b35b2d8ccffd3027724c16219cb4c351e071f9225631da4517"
CHAIN = "cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c"
HEAD = "9232858988f7099913a65852c84c51f2b3be0149"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-22T01:55:59Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1160,
    "entry_id": "ae1945c088b9",
    "reality_check": {
        "missing": [],
        "unplanned": ["docs/ARCHITECTURE_PLAN.md build path item 6 sentence (accurate; warning)"],
        "matches": 10,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": "9c70ad9281997b853aa7f2d074ee887a7f0f8b53",
    "implementation_commits": ["9fca4b28", "5e5f20fd", "92328589"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.2.1",
    "test_summary": {
        "focused": "17/17 at head; red at 9fca4b28: 12 fail on behaviour, 5 guards pass",
        "harness": "6/6 at head; 1 pass 5 fail at 9fca4b28",
        "test_node": "1627 tests, 1614 pass, 1 fail (T7 real gh probe timeout, host timing; passes on re-run), 12 skipped",
        "direct_mocha_affected_vscode_suites": "19 passing (packageAllTargets, packageAllTargetsRuntime, validateVsixSize)",
        "npm_test": "NOT RUN: VS Code updater mutex held by a host installer (Code is currently being updated); unmet, admission condition A1",
        "ld8": "VSIX hashes and runtime pins match; cross-target validation refused both ways; live-swap exit 0",
    },
    "open_admission_conditions": [
        "A1 npm test or hosted Full Test Suite (test:all) on the exact head",
        "A2 merge-result CI with main d06c666b dependency bumps",
        "A3 eight-target packaging and installed-host SQLite not claimed; #502 stays open",
        "A4 CI Node 22 vs local Node 24.19.0",
    ],
    "version_bump": "not performed (hotfix; plan non_goals forbid bump, tag, CHANGELOG stamp)",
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
