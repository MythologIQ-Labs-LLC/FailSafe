"""Write the substantiate gate for plan-528-b224-stale-lock-recovery.md (iteration 4) on the tree merged with
main 8397e792, SESSION SEAL #1227.

human_oversight is OVERRIDE under owner authorization 11 (committed copy OWNER-OVERRIDE-AUTHORIZATION-11.md in
this folder; original <TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-11.md, same sha256), which covers the #528 B224
audit and substantiation/seal gates. The reviewer is a fresh-context independent AI Judge (Claude); no human
reviewed this gate. The override does not override technical findings, independent review, VETO decisions,
required tests, evidence requirements, release controls or merge authorization. The record is
SUBSTANTIATE-merge-8397e792.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-528-b224/substantiate-merge-8397e792-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0233-5953d6"
PLAN = ".failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md"
PLAN_SHA = "c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d"
REPORT = ".failsafe/governance/evidence/issue-528-b224/SUBSTANTIATE-merge-8397e792.md"
AUTH = ".failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md"
AUTH_SHA = "df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c"
CONTENT = "2c275eee98df22c25482fb34a9c23cee98585be6ec4e8888e3c9bd09b0af7e8c"
PREVIOUS = "c97948f97514e226d814b9cdb0c2ab2f827ece2ae664376877d633628f249e0b"
CHAIN = "1c754d814115b461034543d479b25105a6da647785cf9f901f9491f4605104ec"
HEAD = "e327a6d30dc76fa608041a97b9c991ee53f8547b"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE-merge-8397e792.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-23T01:45:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1227,
    "entry_id": "a3917c0aa36f",
    "reality_check": {
        "missing": [],
        "unplanned": [],
        "matches": 10,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "merge_commit": "0d22051ea9218df3577803e01ad2b7d103f40118",
    "base": "8397e7926637f6800d1024e035fb5bf9597921b7",
    "pre_merge_head": "17359ac2d108a0307a753f8b5cf517ec19220763",
    "implementation_commits": ["6e5cdae9", "002957a3", "537c921a", "de98b6b3", "0d22051e", "e327a6d3"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2, RV.2.1",
    "toolchain": "system Node v24.19.0, npm 11.17.0; CPython 3.11.9; qor-logic 0.176.1 (frozen)",
    "rechain": "main 8397e792 META_LEDGER (tail #1214) and SHADOW_GENOME (tail #428) are byte prefixes; lane #1200-#1210 -> #1215-#1225 (33 changed lines: headers, Previous, Chain), SG #426-#428 -> #429-#431 (6 lines); #1100-#1226 recompute (127 entries, 0 bad); verify-ledger post-anchor clean (boundary 382)",
    "test_summary": {
        "plan_mocha": "30 passing, 0 failing",
        "regression_set": "131 passing, 1 pending, 1 failing (RiskStore T19 (b), open #528 item)",
        "p10_model": "rc 0, byte-identical to impl-merge-8397e792/model-p10-rerun.json",
        "test_node": "Git Bash (GNU tar): 1634 tests, 1622 pass, 0 fail, 12 skipped; PowerShell (Windows tar): 6 fail, all verifyVoiceReleaseCandidate.test.cjs host-tar CR listing, sources identical to main",
        "npm_test": "ran once from PowerShell (VS Code updater untouched): 6426 passing, 31 pending, 1 failing (RiskStore T19 (b) #528), census 609/609; architecture-index 21 passing; not attributable to this lane; not passed",
    },
    "open_admission_conditions": [
        "Q1 Linux: hosted Linux job log for the new tests and RiskStore T21 (e) on the pushed head, and the owner Linux re-run",
        "exact-head hosted CI on the pushed head",
        "#528 RiskStore T19 (b) open; not disabled",
        "D3 #528 comment not posted by this Judge",
    ],
    "version_bump": "not performed (hotfix; plan exclusions forbid bump, tag, release)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": {
        "path": AUTH,
        "original_path": "<TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-11.md",
        "sha256": AUTH_SHA,
    },
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorization 11) for the #528 B224 audit and substantiation/seal gates; it does "
        "not override technical findings, independent review, VETO decisions, required tests, evidence "
        "requirements, release controls or merge authorization"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
