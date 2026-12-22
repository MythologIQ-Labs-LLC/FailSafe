"""Write the audit gate for plan-528-b224-stale-lock-recovery.md, iteration 4 (verdict PASS, L2).

Re-run under owner authorization 14 by a fresh-context independent AI Judge. The verdict,
the risk grade and the findings come from that Judge's report
(.failsafe/governance/evidence/issue-528-b224/AUDIT-PLAN-iter4.md). The human_oversight
value and the owner authorization record are passed as arguments. The frozen runtime
refuses `absent` for the audit phase, and this script never picks a value itself.

Usage (from the repository root, with env QOR_SKILL_ACTIVE=audit and QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-528-b224/audit-iter4-gate.py <pass|veto|override> <authorization-record-path|->

`override` requires an authorization record path; the script records that file's sha256.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0233-5953d6"
PLAN = ".failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md"
REPORT = ".failsafe/governance/evidence/issue-528-b224/AUDIT-PLAN-iter4.md"
PLAN_SHA = "c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d"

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
    "iteration": 4,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "reviewer": "fresh-context independent AI Judge (Claude), re-run under owner authorization 14; did not author the plan",
    "human_oversight_note": (
        "independent adversarial review by an AI Judge; no human reviewed this gate, and the verdict is the AI Judge's. "
        f"The caller supplied the human_oversight value {oversight.value!r}"
        + ("; 'override' means no human reviewed this gate. The repository owner authorized it (authorization 11, "
           "recorded in owner_authorization) for the #528 B224 audit and seal gates only. It authorizes nothing beyond "
           "this gate's attribution and does not override technical findings, the verdict, tests or evidence requirements. "
           "Owner authorization 14 ordered this re-run, with sanitized host paths and no change to outcomes"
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
