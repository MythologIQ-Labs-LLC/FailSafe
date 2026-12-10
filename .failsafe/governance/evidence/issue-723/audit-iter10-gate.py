"""Write the plan-723 iteration-10 audit gate from the independent Judge's PASS (audit #1183).

human_oversight is override under the owner's second authorization, which names this gate
(OWNER-OVERRIDE-AUTHORIZATION-2.md, received 2026-12-10T05:32:30Z). No human reviewed the gate.
"""
import hashlib
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0440-c9c1ea"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-2.md"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "audit")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
payload = {
    "ts": shadow_process.now_iso(),
    "target": P,
    "verdict": "PASS",
    "report_path": ".failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter10.md",
    "risk_grade": "L3",
    "findings_categories": [],
    "non_blocking_notes": ["N1 specification-drift (two verifyManifest lines unlisted)", "N2 residual completeness", "N3 measurement wording", "N4 test scope at implement"],
    "target_content_hash": hashlib.sha256(open(P, "rb").read().replace(b"\r\n", b"\n")).hexdigest(),
    "ledger_entry": 1183,
    "human_oversight_note": "override authorized by the repository owner for this gate (OWNER-OVERRIDE-AUTHORIZATION-2.md, received 2026-12-10T05:32:30Z; #723 iteration-10 audit); independent AI adversarial Judge review (PASS #1183); no human reviewed this gate; not a standing policy",
    "owner_authorization": {"path": AUTH, "sha256": hashlib.sha256(open(AUTH, "rb").read()).hexdigest()},
}
assert payload["target_content_hash"] == "d42f08c02c4a0e7eca21616d81d698ad2c6cac4a5b7e688a58b85efda0be489e"
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m))
