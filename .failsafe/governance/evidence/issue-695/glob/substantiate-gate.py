"""Write the substantiate gate for plan-695-glob-bundled-minimatch.md (iteration 2), SESSION SEAL #1302.

human_oversight is OVERRIDE under owner authorization 13 (committed record OWNER-OVERRIDE-AUTHORIZATION-13.md in
this folder; source <TEMP>/OWNER-AUTHORIZATION-13.md sha256 94ae39ea...c527a4), which covers the independent
audit and independent seal gates of this glob upgrade. The reviewer is a fresh-context independent AI Judge
(Claude); no human reviewed this gate. The override does not override any technical finding, test, evidence
requirement, release control or merge authorization. The record is SUBSTANTIATE.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-695/glob/substantiate-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T1444-1f6723"
PLAN = ".failsafe/governance/plans/plan-695-glob-bundled-minimatch.md"
PLAN_SHA = "3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d"
REPORT = ".failsafe/governance/evidence/issue-695/glob/SUBSTANTIATE.md"
CONTENT = "c8da853e8465c93e96f7370246e3d4e96340c94c1204897ea563c6dc277a47b0"
PREVIOUS = "37c7a5b8bd8ef85a1b93f55cf2f7f05dbd8b8f3a6f5ad4422df52588aca91458"
CHAIN = "a7ec3bea4c9140d4bd1af3f4bcd05da7f035bc3b934e2ebb2b7c02a370c7a215"
HEAD = "1aa584bd"

if hashlib.sha256(Path(PLAN).read_bytes().replace(b"\r\n", b"\n")).hexdigest() != PLAN_SHA:
    raise SystemExit("plan changed")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-23T21:48:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1302,
    "entry_id": "7edc5218dd46",
    "reality_check": {
        "missing": [],
        "unplanned": [
            "docs/PROCESS_SHADOW_GENOME.md FX922 surface-lint WARN event 7f261a92 (tool output; pre-existing WARN)",
            "Dependency admission override line in IMPLEMENT #1301 (plan forbade it; superseded by owner authorization 15 for glob 15.0.7)",
        ],
        "matches": 5,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "merge_commit": "71690759",
    "base": "0debfad1ed09ce88f1a4d0a4382cddf5126223a8",
    "implementation_commits": ["3dba0542", "0185fe2f", "71690759", "8a235a70", "1aa584bd"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.2.1",
    "bundle": {
        "main_js_sha256": "8bfd35139eb0def7e8b91faefce8de704d7cb440512da745830f9052268d7c42",
        "glob": "15.0.7 (dist/esm/index.min.js e3493811...29b3a8)",
        "inlined_minimatch_source_equals": ["11.0.14", "11.0.15", "11.0.16", "11.0.17"],
        "advisories_covering_head_bundle": [],
        "advisories_covering_main_bundle": [
            "GHSA-cf2h-pxjq-68xw", "GHSA-c859-jr93-m5j4", "GHSA-hqmv-qgp3-jx75", "GHSA-49wm-jrhm-7jr8",
            "GHSA-ph72-6qx5-m2gq", "GHSA-c2rc-mfgr-7g6v", "GHSA-hp5p-9wvv-f553", "GHSA-5r2g-5pfx-4x5m",
            "GHSA-6jwq-xf8q-xcwh", "GHSA-86h8-372j-hxmj",
        ],
    },
    "deviation_rulings": {
        "phase2_before_cooling_date": "accepted: owner authorization 15 supersedes the plan's owner-derived Q1/Phase 2/D3/exclusion clauses for glob 15.0.7; override line conforms to doctrine step 1; no plan amendment required",
        "section_diff_base": "accepted",
        "npm_audit_hono_low": "accepted (pre-existing on main)",
        "citation_labels_o1_o2": "non-material",
    },
    "test_summary": {
        "focused": "globInlinedMatcher + globBundle 13/13; glob-parity PARITY",
        "lint": "0 errors, 145 warnings",
        "runner_coverage": "PASS 842",
        "test_node": "1692 tests, 1680 pass, 0 fail, 12 skipped (GNU tar on PATH)",
        "npm_test": "ran once: 6588 passing, 33 pending, 1 failing (RiskStore T19 (b), #528, not disabled); architecture-index 21 passing",
    },
    "open_admission_conditions": [
        "#695 stays open: released v6.0.13 ships glob 14.0.6 with minimatch 11.0.5 inside GHSA-cf2h",
        "dep-admit-override PR label and CODEOWNERS approval at PR time; 30-day follow-up due 2027-01-22",
        "hosted Full Test Suite on the exact pushed head",
        "#528 RiskStore T19 (b) open; not disabled",
    ],
    "version_bump": "not performed (hotfix)",
    "tag": "none",
    "sealed": True,
    "owner_authorizations": {
        "13": {"path": ".failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-13.md",
               "source_sha256": "94ae39ea1113ce98fc551700b83df034f98830a2b66b483a460cfaf920c527a4"},
        "15": {"path": ".failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-15.md",
               "source_sha256": "643ac9043e2c99013bc48a20f67f2c6ce3168705e08632b69682e0f4fd341e47"},
    },
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by the "
        "repository owner (authorization 13) for the independent audit and seal gates of the #695 glob upgrade; it "
        "overrides no technical finding, test, evidence requirement, release control or merge authorization"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
