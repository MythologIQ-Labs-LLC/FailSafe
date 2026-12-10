"""Write the plan-723 iteration-7 audit gate from the Judge's reported payload (audit #1150).

human_oversight is override: frozen qor-logic 0.176.1 refuses absent for audit; no human
reviewed this gate (see OVERSIGHT-CORRECTION.md, ledger #1151).
"""
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-09T2337-54a5f8"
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
    "human_oversight_note": "override: frozen qor-logic 0.176.1 refuses absent for audit; independent AI Judge review, no human reviewed it; owner directed proceeding on 2026-12-09 (Option B)",
}
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m))
