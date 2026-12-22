"""Write the audit gate for plan-502-package-target-binding.md, iteration 2 (verdict VETO).

The verdict and findings are fixed by the independent Judge's report
(.failsafe/governance/evidence/issue-502/AUDIT-PLAN-iter2.md). The human_oversight value
and the owner authorization record are arguments; the frozen runtime refuses `absent` for
the audit phase, and this script never chooses a value on its own.

Usage (repository root):
  python audit-iter2-gate.py <pass|veto|override> <authorization-record-path|->

With `override`, an authorization record path is required; its sha256 is recorded.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0013-f1f9ba"
PLAN = ".failsafe/governance/plans/plan-502-package-target-binding.md"
REPORT = ".failsafe/governance/evidence/issue-502/AUDIT-PLAN-iter2.md"
PLAN_SHA = "c9968365c6784f68d284dac35be791a7cb1cec3c5e60f7c4981b8e73bd3ff92d"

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
    "findings_categories": ["infrastructure-mismatch", "specification-drift"],
    "violations": [
        {"id": "V1", "category": "infrastructure-mismatch",
         "summary": "D4, Phase 2 and CI Commands require the committed repro harness to pass 6/6 at the head, but its fixed SCRIPTS list omits the NEW vsix-target-binding.cjs that validate-vsix.cjs requires (Cannot find module); the needed harness edit is undeclared"},
        {"id": "V2", "category": "specification-drift",
         "summary": "LD8 permits a no-runtime branch and D4 then still requires live-swap.cjs exit 0, but step 3 fixes the real createDefaults() whose validateOne always passes --require-runtime, so that branch is contradictory or unattainable"},
    ],
    "target_content_hash": PLAN_SHA,
    "iteration": 2,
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
