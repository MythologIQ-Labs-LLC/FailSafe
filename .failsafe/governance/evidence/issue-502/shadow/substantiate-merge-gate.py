"""Write the substantiate gate for plan-502-shadow-genome-ledger-ref.md (iteration 3), re-seal #1170
after the merge of main 12666aee (plan Q1, admission condition A2).

human_oversight is OVERRIDE under owner authorization 7 (OWNER-OVERRIDE-AUTHORIZATION-7.md in this folder),
which covers the #502 audit and substantiation gates. The reviewer is a fresh-context independent AI Judge
(Claude); no human reviewed this gate. The override does not override technical findings, failed tests,
release controls or merge authorization. The record is SUBSTANTIATE-merge.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-502/shadow/substantiate-merge-gate.py
"""
import hashlib
import shutil
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0013-6a76de"
PLAN = ".failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md"
PLAN_SHA = "88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271"
REPORT = ".failsafe/governance/evidence/issue-502/shadow/SUBSTANTIATE-merge.md"
AUTH = ".failsafe/governance/evidence/issue-502/shadow/OWNER-OVERRIDE-AUTHORIZATION-7.md"
AUTH_SHA = "41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819"
CONTENT = "50361d23634217b05600ef02729a6b1fb55240f472d6941068ae271e47ac43e3"
PREVIOUS = "880fc2e03f175009ea2a9fcd7b30aec03edc453fdb0cbc85a64c14f344ec4afe"
CHAIN = "2093c4846435fa656baf0a4dbab7f8e443f729f4f54f1d953181f0b2eaac8fc3"
HEAD = "e30fcfc156afbb93ddbf3b831b14373cabf6ca5f"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE-merge.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-22T03:27:37Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1170,
    "entry_id": "5da43125ebcf",
    "reality_check": {"missing": [], "unplanned": [], "matches": 11},
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": "12666aee1b56a3500bb7e522634a91546420b132 (main, #753 unit A; merged at 3d1a2fbd per plan Q1)",
    "implementation_commits": ["3d1a2fbd", "fcb80e80", "e30fcfc1"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2, RV.2.1",
    "test_summary": {
        "red": "Judge-reproduced from bbe5fd57 in scratch: 16 tests, 1 pass (guard), 15 fail on behaviour, 0 module errors",
        "phase1_head": "17/17",
        "focused": "85 passing, 0 failing (seven CI-Commands files)",
        "bundle_probe": "schema 1.3.0; 4 of 4 archives ok; byte-identical to implement record",
        "test_node": "1627 tests, 1615 pass, 0 fail, 12 skipped",
        "lint": "0 errors, 148 warnings",
        "runner_coverage": "PASS, 809 files",
        "npm_test": "NOT COMPLETED: VS Code updater mutex held (Code is currently being updated), both configurations; not a pass; admission condition A1",
    },
    "rulings": {
        "bare_1154_in_failure_entry_424": "accepted, non-blocking: precedent leaves bare #N; it means unit B iteration 1 VETO, now #1162 (collides with main's unit A #1154); recorded in #1170",
        "merge_file_count_erratum": "#1169 says 11 merged FailSafe files; true count 7; byte-identity claim holds",
        "publication_boundary": "rc 1 repo-wide (main 725, head 807); delta is own-repo issue refs and the disclosed redacted path line; no identity leak",
        "secret_scanner": "1 synthetic fixture credential in the audit Judge's J1 probe; not a secret",
    },
    "owner_reported_unverified": [
        "previous #754 hosted CI at 703c69d0 passed including both #502 Shadow Genome activation tests",
        "Quinn verified archive write and restart persistence with the migration against the historical failing fixture",
    ],
    "open_admission_conditions": [
        "A1 hosted Full Test Suite (test:all) or local npm test on the exact pushed head, with both #502 Shadow Genome activation tests observed passing",
        "A3 CI Node 22 vs local Node 24.19.0 / npm 11.17.0",
        "A4 native platform and installed-host qualification; #502 stays open",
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
out = gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate")
gates = Path(out).parent
shutil.copyfile(gates / "substantiate.json", gates / "substantiate-iter2.json")
shutil.copyfile(gates / "substantiate.provenance", gates / "substantiate-iter2.provenance")
print(out)
