"""Write the plan-723 iteration-12 audit gate from the independent Judge's VETO (audit #1190).

human_oversight is override under the owner's fourth authorization, which names
"#723 iteration-12 audit gate" (OWNER-OVERRIDE-AUTHORIZATION-4.md, received 2026-12-10T17:09:29Z).
The gate records the Judge's VETO; no human reviewed it.
"""
import hashlib
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-4.md"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
R = ".failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter12.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "audit")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
plan_hash = "6c09d5fb98e7ad5b77d379e43a45435a078a909d232d4648c08a79b8e8be15ed"
payload = {
    "ts": shadow_process.now_iso(),
    "target": P,
    "verdict": "VETO",
    "report_path": R,
    "report_sha256": hashlib.sha256(open(R, "rb").read()).hexdigest(),
    "risk_grade": "L3",
    "findings_categories": ["specification-drift"],
    "veto_grounds": [
        "V1 specification drift / governance provenance: D6 (plan:1067) directs the iteration-12 audit and substantiate gates to cite OWNER-OVERRIDE-AUTHORIZATION-3.md, which by its own text covers only the vetoed iteration-11 gates; D6 ledger sequence stale (PLAN #1187 from #1186, actual #1189 from #1188)",
    ],
    "closed_prior_grounds": [
        "#1188 V1 closed: 13 plain-Mocha files listed; re-run 127 passing, 1 pending",
        "#1188 V2 closed: OWNER-E2E-TOKEN-AUTHORIZATION.md (2ef061a4) cited; bootstrapServers.ts range change is the single modal line",
        "#1188 V3 closed: docs/ARCHITECTURE_PLAN.md:107 closing sentence equals the owner's verbatim line",
    ],
    "measured": {
        "plain_mocha_governed_commit_13": "127 passing, 1 pending",
        "plain_mocha_github_checks_plus_snapshot": "160 passing",
        "vscode_test_host_7": "51 passing",
        "x1": "T1 160, T2 17, T3 85, T4 17, 0 differences",
        "x2_difference_set_sha256": "1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e",
        "inventory": "426/426, diff exactly T5",
        "razor_full_range_files": 62,
    },
    "non_blocking_notes": ["N1-N6 (see report)"],
    "candidate_patch_sha256": "90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c",
    "candidate_patch_id": "e940afa14248e537851049ab4e21dc889cb6dc70",
    "target_content_hash": plan_hash,
    "target_revision": "a0d9af01",
    "ledger_entry": 1190,
    "human_oversight_note": "override authorized by the repository owner for this gate (OWNER-OVERRIDE-AUTHORIZATION-4.md, received 2026-12-10T17:09:29Z; '#723 iteration-12 audit gate'); this gate records the independent AI adversarial Judge's VETO (#1190); no human reviewed this gate; not a standing policy; technical VETOs remain binding",
    "owner_authorization": {"path": AUTH, "sha256": hashlib.sha256(open(AUTH, "rb").read()).hexdigest()},
}
text = open(P, "rb").read().replace(b"\r\n", b"\n")
assert hashlib.sha256(text).hexdigest() == plan_hash, "plan changed since iteration 12"
assert payload["owner_authorization"]["sha256"].startswith("1d95dd2b")
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
