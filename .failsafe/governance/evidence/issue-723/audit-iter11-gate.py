"""Write the plan-723 iteration-11 audit gate from the independent Judge's VETO (audit #1188).

human_oversight is override under the owner's third authorization, which names
"#723 iteration-11 audit gate" (OWNER-OVERRIDE-AUTHORIZATION-3.md, received 2026-12-10T07:48:50Z).
The gate records the Judge's VETO; no human reviewed it.
"""
import hashlib
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-3.md"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
R = ".failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter11.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "audit")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
plan_hash = "3746d0b93e81563fb9d6491574691ff43c56a777791e5ac1a433e3ef6c878291"
payload = {
    "ts": shadow_process.now_iso(),
    "target": P,
    "verdict": "VETO",
    "report_path": R,
    "report_sha256": hashlib.sha256(open(R, "rb").read()).hexdigest(),
    "risk_grade": "L3",
    "findings_categories": ["test-failure", "coverage-gap", "specification-drift"],  # V2 (Judge: governance provenance of the E2E coverage token) maps to the schema value coverage-gap
    "veto_grounds": [
        "V1 test adequacy: plain-Mocha CI glob governedCommit*.test.js includes host-only suites (Link, IndexGuard, Scope)",
        "V2 governance provenance: no cited owner record for the bootstrapServers.ts no-e2e token",
        "V3 specification drift: amendment closing sentence is not the owner's verbatim line; minimality claim incorrect",
    ],
    "non_blocking_notes": ["N1-N10 (see report)"],
    "target_content_hash": plan_hash,
    "target_revision": "553e4b55",
    "ledger_entry": 1188,
    "human_oversight_note": "override authorized by the repository owner for this gate (OWNER-OVERRIDE-AUTHORIZATION-3.md, received 2026-12-10T07:48:50Z; '#723 iteration-11 audit gate'); this gate records the independent AI adversarial Judge's VETO (#1188); no human reviewed this gate; not a standing policy; the authorization does not extend to iteration 12",
    "owner_authorization": {"path": AUTH, "sha256": hashlib.sha256(open(AUTH, "rb").read()).hexdigest()},
}
text = open(P, "rb").read().replace(b"\r\n", b"\n")
assert hashlib.sha256(text).hexdigest() == plan_hash, "plan changed since iteration 11"
assert payload["owner_authorization"]["sha256"].startswith("c1178dcc")
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m))
