"""Write the substantiate gate for plan-528-b224-stale-lock-recovery.md (iteration 4) on the tree merged with
main a5cbf1a9, SESSION SEAL #1210.

human_oversight is OVERRIDE under owner authorization 11 (committed copy OWNER-OVERRIDE-AUTHORIZATION-11.md in
this folder; original <TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-11.md, same sha256), which covers the #528 B224
audit and substantiation/seal gates. The reviewer is a fresh-context independent AI Judge (Claude); no human
reviewed this gate. The override does not override technical findings, independent review, VETO decisions,
required tests, evidence requirements, release controls or merge authorization. The record is
SUBSTANTIATE-merge-a5cbf1a9.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-528-b224/substantiate-merge-a5cbf1a9-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0233-5953d6"
PLAN = ".failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md"
PLAN_SHA = "c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d"
REPORT = ".failsafe/governance/evidence/issue-528-b224/SUBSTANTIATE-merge-a5cbf1a9.md"
AUTH = ".failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md"
AUTH_SHA = "df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c"
CONTENT = "7ee56b74ad0e65b3a3f1367e99a99bf5359282bdd63495f9df7948f03ef7b347"
PREVIOUS = "320de0e1459edef86c4765d5638bb98ec7a2790a08a7f94fad89a85f8293aa57"
CHAIN = "73a4d8051918723432713caad743c6106d0a960cef62c73826fc5781664b2b1d"
HEAD = "de98b6b3c4a077798e3dd4be9d4e4a976b0f961a"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE-merge-a5cbf1a9.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-23T00:30:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1210,
    "entry_id": "b8dd47c636fe",
    "reality_check": {
        "missing": [],
        "unplanned": [],
        "matches": 10,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "merge_commit": "537c921a7360146a785f943622c7510219d0486f",
    "base": "a5cbf1a9fb0c62af72258e4a431efc675ed02742",
    "pre_merge_head": "11f432cf668941c5c7b41bef9bf78431425b3c0f",
    "implementation_commits": ["6e5cdae9", "002957a3", "537c921a", "de98b6b3"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2, RV.2.1",
    "toolchain": "system Node v24.19.0, npm 11.17.0; CPython 3.11.9; qor-logic 0.176.1 (frozen)",
    "rechain": "main a5cbf1a9 META_LEDGER and SHADOW_GENOME are byte prefixes; lane #1153-#1161 -> #1200-#1208 (27 changed lines: headers, Previous, Chain), SG #421-#423 -> #426-#428 (6 lines); #1150-#1209 recompute; verify-ledger post-anchor clean (boundary 382)",
    "test_summary": {
        "plan_mocha": "30 passing, 0 failing",
        "regression_set": "131 passing, 1 pending, 1 failing (RiskStore T19 (b), open #528 item)",
        "p10_model": "rc 0",
        "test_node": "1634 tests, 1622 pass, 0 fail, 12 skipped",
        "npm_test": "ran once (VS Code updater untouched): 6360 passing, 29 pending, 3 failing (RiskStore T19 (b) #528; vendorVoiceSource and packageVoicePack #707 tar tests with Git GNU tar on PATH, 12 passing alone with Windows tar, sources identical to main); architecture-index 21 passing; not attributable to this lane; not passed",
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
