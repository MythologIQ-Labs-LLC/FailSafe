"""Write the audit gate for plan-592-node22-toolchain.md, iteration 1 (verdict PASS, L2).

The independent Judge's report fixes the verdict, the risk grade and the findings
(.failsafe/governance/evidence/issue-592/AUDIT-PLAN-iter1.md). The human_oversight value
and the owner authorization record are arguments. The frozen runtime refuses `absent` for
the audit phase, and this script never chooses a value itself. Do not run it until the
owner has decided.

Usage (repository root, env QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-592/audit-iter1-gate.py <pass|veto|override> <authorization-record-path|->

`override` requires an authorization record path, and the script records its sha256.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0110-5220fd"
PLAN = ".failsafe/governance/plans/plan-592-node22-toolchain.md"
REPORT = ".failsafe/governance/evidence/issue-592/AUDIT-PLAN-iter1.md"
PLAN_SHA = "e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201"

if len(sys.argv) != 3:
    raise SystemExit(__doc__)
oversight_arg, auth_arg = sys.argv[1], sys.argv[2]
oversight = ai_provenance.HumanOversight(oversight_arg)
if oversight is ai_provenance.HumanOversight.ABSENT:
    raise SystemExit("the audit phase needs an owner decision; `absent` is refused")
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
    "risk_grade": "L2",
    "findings_categories": [],
    "violations": [],
    "target_content_hash": PLAN_SHA,
    "iteration": 1,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "reviewer": "fresh-context independent AI Judge (Claude); did not author the plan",
    "human_oversight_note": (
        "independent AI adversarial Judge review; no human reviewed this gate. "
        f"human_oversight value {oversight.value!r} supplied by the caller"
        + (", authorized by the repository owner as recorded in owner_authorization; it does not "
           "override technical findings, independent review, VETO decisions, failed tests, release "
           "controls or merge authorization" if oversight is ai_provenance.HumanOversight.OVERRIDE else "")
    ),
}
if auth_arg != "-":
    payload["owner_authorization"] = {
        "path": auth_arg,
        "sha256": hashlib.sha256(Path(auth_arg).read_bytes()).hexdigest(),
    }
m = ai_provenance.build_manifest("audit", human_oversight=oversight)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
