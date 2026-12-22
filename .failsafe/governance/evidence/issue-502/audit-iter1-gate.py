"""Write the audit gate for plan-502-package-target-binding.md, iteration 1 (verdict VETO).

The verdict and findings are fixed by the independent Judge's report
(.failsafe/governance/evidence/issue-502/AUDIT-PLAN-iter1.md). The human_oversight value
and the owner authorization record are arguments; the frozen runtime refuses `absent` for
the audit phase, and this script never chooses a value on its own.

Usage (repository root):
  python audit-iter1-gate.py <pass|veto|override> <authorization-record-path|->

With `override`, an authorization record path is required; its sha256 is recorded.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0013-f1f9ba"
PLAN = ".failsafe/governance/plans/plan-502-package-target-binding.md"
REPORT = ".failsafe/governance/evidence/issue-502/AUDIT-PLAN-iter1.md"
PLAN_SHA = "c7869c3a0c5e2f1654631d4f976fda9b3212e2425cd49ea0835ef171908d591e"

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
    "verdict": "VETO",
    "report_path": REPORT,
    "report_sha256": hashlib.sha256(Path(REPORT).read_bytes()).hexdigest(),
    "risk_grade": "L3",
    "findings_categories": ["razor-overage", "specification-drift", "coverage-gap"],
    "violations": [
        {"id": "V1", "category": "razor-overage",
         "summary": "LD4 grows over-limit validate-vsix.cjs 304->307 and its over-40 main(); ARCHITECTURE_PLAN.md:107 and the owner's Option 2 interpretation forbid an increased violation"},
        {"id": "V2", "category": "specification-drift",
         "summary": "LD3 manifestTarget states no <Identity> cardinality rule; a second <Identity> can bind a target consumers read as universal; no test"},
        {"id": "V3", "category": "coverage-gap",
         "summary": "no real package-target.cjs (vsce) output is required to pass the new --expected-target path before seal (Q2)"},
    ],
    "target_content_hash": PLAN_SHA,
    "iteration": 1,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "reviewer": "fresh-context independent AI Judge (Claude); did not author the plan",
    "human_oversight_note": (
        "independent AI adversarial Judge review; no human reviewed this gate. "
        f"human_oversight value {oversight.value!r} supplied by the caller"
        + (", authorized by the repository owner for the #502 audit and substantiation gates "
           "where permitted by the frozen governance contract; it does not override technical "
           "findings or the VETO" if oversight is ai_provenance.HumanOversight.OVERRIDE else "")
    ),
}
if auth_arg != "-":
    payload["owner_authorization"] = {
        "path": auth_arg,
        "sha256": hashlib.sha256(Path(auth_arg).read_bytes()).hexdigest(),
    }
m = ai_provenance.build_manifest("audit", human_oversight=oversight)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
