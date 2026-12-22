"""Write the audit gate for plan-695-glob-bundled-minimatch.md, iteration 2 (verdict PASS).

The verdict and findings are fixed by the independent Judge's report
(.failsafe/governance/evidence/issue-695/glob/AUDIT-PLAN-iter2.md). The human_oversight value
and the owner authorization record are arguments; this script never chooses a value on its own.

Usage (repository root, frozen qor-logic 0.176.1, env QOR_MODEL_FAMILY=claude):
  python audit-iter2-gate.py <pass|veto|override> <authorization-record-path|->

With `override`, an authorization record path is required; its sha256 is recorded.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T1444-1f6723"
PLAN = ".failsafe/governance/plans/plan-695-glob-bundled-minimatch.md"
REPORT = ".failsafe/governance/evidence/issue-695/glob/AUDIT-PLAN-iter2.md"
PLAN_SHA = "3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d"

oversight_arg, auth_arg = sys.argv[1], sys.argv[2]
oversight = ai_provenance.HumanOversight(oversight_arg)
if oversight is ai_provenance.HumanOversight.OVERRIDE and auth_arg == "-":
    raise SystemExit("override requires the owner authorization record path")

plan_sha = hashlib.sha256(Path(PLAN).read_bytes()).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")

payload = {
    "ts": shadow_process.now_iso(),
    "target": PLAN,
    "verdict": "PASS",
    "report_path": REPORT,
    "report_sha256": hashlib.sha256(Path(REPORT).read_bytes()).hexdigest(),
    "risk_grade": "L3",
    "findings_categories": [],
    "violations": [],
    "closes": ["V1 coverage-gap", "V2 specification-drift", "V3 coverage-gap"],
    "observations": [
        "O1 Phase 2 lock row labels d06c666b as 63bbd5cf's file; 63bbd5cf's lock was last changed at 240c9e43",
        "O2 Phase 3 META_LEDGER citation 8e2836d5 is now ab7effb1 (the plan commit)",
        "O3 inlined balanced-match equals 4.0.2-4.0.4; record all equal versions in the VERIFIED_GLOB row",
    ],
    "phase2_not_before": "2026-12-31T17:46:32Z",
    "target_content_hash": PLAN_SHA,
    "iteration": 2,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "reviewer": "fresh-context independent AI Judge (Claude); did not author the plan or the iteration 1 audit",
    "human_oversight_note": (
        "independent AI adversarial Judge review; no human reviewed this gate. "
        f"human_oversight value {oversight.value!r} supplied by the caller"
        + (", authorized by the repository owner (authorization 13) for the independent audit and seal gates "
           "of the #695 glob upgrade where repository governance permits; it preserves independent technical "
           "review and all vetoes; this PASS is a purely technical verdict"
           if oversight is ai_provenance.HumanOversight.OVERRIDE else "")
    ),
}
if auth_arg != "-":
    payload["owner_authorization"] = {
        "path": auth_arg,
        "sha256": hashlib.sha256(Path(auth_arg).read_bytes()).hexdigest(),
    }
m = ai_provenance.build_manifest("audit", human_oversight=oversight)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
