"""Write the substantiate gate of the #528 T19 (b) lane after the merge of main 93b1ee9b, SESSION SEAL #1310.

human_oversight is OVERRIDE under owner override authorization 18 (committed copy
OWNER-OVERRIDE-AUTHORIZATION-18.md in this folder; the original in <TEMP> has the same sha256), which
covers the audit and seal gates of this lane. The reviewer is a fresh-context independent AI Judge
(Claude); no human reviewed this gate. The override overrides no technical finding, test, evidence
requirement, release control or merge authorization. The record is SUBSTANTIATE-merge-93b1ee9b.md in this
folder. Adapted from judge-gate-substantiate.py (#1302); only the inputs, results and texts changed.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-528-t19b/judge-gate-substantiate-merge-93b1ee9b.py <ts> <content> <chain> <entry_id>
"""
import hashlib
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-23T2214-6ed85b"
REL = ".failsafe/governance/evidence/issue-528-t19b"
PLAN = ".failsafe/governance/plans/plan-528-t19b-dangling-symlink.md"
PLAN_SHA = "2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787"
REPORT = f"{REL}/SUBSTANTIATE-merge-93b1ee9b.md"
AUTH = f"{REL}/OWNER-OVERRIDE-AUTHORIZATION-18.md"
AUTH_SHA = "5160f3132ecb80710113f1d08c8c17abe711fd1dd86a4d37d8b2674a48066450"
PREVIOUS = "4cb3214d092e0854ef3723d909d7ca7c54ea774001137cab9966901bb31e29fc"
HEAD = "b84b9e54ac2b4f2d6135c525bc1c8c5154b096bc"
TS, CONTENT, CHAIN, ENTRY_ID = sys.argv[1:5]

if ledger_hash.content_hash(Path(PLAN)) != PLAN_SHA:
    raise SystemExit("plan digest changed")
if hashlib.sha256(Path(AUTH).read_bytes()).hexdigest() != AUTH_SHA:
    raise SystemExit("authorization digest changed")
if ledger_hash.content_hash(Path(REPORT)) != CONTENT:
    raise SystemExit("SUBSTANTIATE-merge-93b1ee9b.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": TS,
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1310,
    "entry_id": ENTRY_ID,
    "reality_check": {"missing": [], "unplanned": [], "matches": 4},
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": "93b1ee9b9f9c7594832cb42ccf082894bd39b9af",
    "merge": "26895604692ba89232c0b120a5eaed5a0435bcc6",
    "supersedes_seal_for_this_tree": 1308,
    "implementation_commits": ["c2fae477", "796c8ad5", "a47339ea"],
    "plan_sha256": PLAN_SHA,
    "npm_test": ("6593 passing, 33 pending, 3 failing: B257 L3 audit-stream rows, pre-existing on main 93b1ee9b "
                 "when the local date differs from the UTC date (judge-l3-tz-main-93b1ee9b.txt); not from this "
                 "lane; not claimed as passing"),
    "ssdf_practices": "PS.2.1, RV.2.1",
    "version_bump": "not performed (hotfix; plan exclusions forbid bump, tag and release)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": {"path": AUTH, "original_path": "<TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-18.md",
                            "sha256": AUTH_SHA},
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override under owner "
        "override authorization 18 for the audit and seal gates of this lane; it overrides no technical "
        "finding, test, evidence requirement, release control or merge authorization"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
