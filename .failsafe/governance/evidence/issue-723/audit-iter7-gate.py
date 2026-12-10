"""Write the plan-723 iteration-7 audit gate from the independent Judge's PASS payload (audit #1150).

human_oversight is override under the owner's authorization for this gate only
(OWNER-OVERRIDE-AUTHORIZATION.md, received 2026-12-10T00:47:29Z). No human reviewed the
gate. Supersedes the gate committed in 94ffa2db without authorization (reverted in 414a2177).
"""
import hashlib
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-09T2337-54a5f8"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "audit")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
payload = {
    "ts": shadow_process.now_iso(),
    "target": ".failsafe/governance/plans/plan-723-publication-scope.md",
    "verdict": "PASS",
    "report_path": ".agent/staging/AUDIT_REPORT.md",
    "risk_grade": "L3",
    "findings_categories": [],
    "target_content_hash": "b58ddd635dbc3f005ce09bae8afb6a49ad069fbded480c2797cd9747dd856153",
    "ledger_entry": 1150,
    "human_oversight_note": "override authorized by the repository owner for this gate only (OWNER-OVERRIDE-AUTHORIZATION.md, received 2026-12-10T00:47:29Z); independent AI adversarial Judge review (PASS #1150); no human reviewed this gate; not a standing policy",
    "owner_authorization": {"path": AUTH, "sha256": hashlib.sha256(open(AUTH, "rb").read()).hexdigest()},
}
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m))
