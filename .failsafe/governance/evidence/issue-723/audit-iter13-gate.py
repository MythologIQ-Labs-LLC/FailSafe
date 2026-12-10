"""Write the plan-723 iteration-13 audit gate from the independent Judge's PASS (audit #1192).

human_oversight is override under the owner's fifth authorization, which names
"#723 plan iteration 13 ... Iteration 13 audit gate" (OWNER-OVERRIDE-AUTHORIZATION-5.md,
received 2026-12-10T18:16:14Z). The gate records the Judge's PASS; no human reviewed it.
"""
import hashlib
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-5.md"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
R = ".failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter13.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "audit")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
plan_hash = "93060e20259851e46e61863db45102e16fc185098059470389e426e34ed26cf8"
payload = {
    "ts": shadow_process.now_iso(),
    "target": P,
    "verdict": "PASS",
    "report_path": R,
    "report_sha256": hashlib.sha256(open(R, "rb").read()).hexdigest(),
    "risk_grade": "L3",
    "findings_categories": [],
    "veto_grounds": [],
    "closed_prior_grounds": [
        "#1190 V1 closed: D6 names no specific authorization; override only with an owner record naming the gate by phase and plan iteration, cited by path and sha256; otherwise truthful (frozen runtime refuses absent for audit/substantiate, verified in ai_provenance.py); ledger sequence PLAN #1191 from GATE #1190",
    ],
    "measured": {
        "plain_mocha_governed_commit_13": "127 passing, 1 pending",
        "plain_mocha_github_checks_plus_snapshot": "160 passing",
        "vscode_test_host_7": "51 passing",
        "x1": "T1 160, T2 17, T3 85, T4 17, 0 differences",
        "x2_difference_set_sha256": "1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e",
        "razor_full_range_table_sha256": "1ddf41915db0176e9cfde64cc1215bc6f00d972a819f10988a73a78886471b11",
        "razor_full_range_files": 62,
    },
    "non_blocking_notes": ["N1-N5 (see report)"],
    "candidate_patch_sha256": "90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c",
    "candidate_patch_id": "e940afa14248e537851049ab4e21dc889cb6dc70",
    "target_content_hash": plan_hash,
    "target_revision": "9b134c2b",
    "ledger_entry": 1192,
    "human_oversight_note": "override authorized by the repository owner for this gate (OWNER-OVERRIDE-AUTHORIZATION-5.md, received 2026-12-10T18:16:14Z; '#723 plan iteration 13 audit gate'); this gate records the independent AI adversarial Judge's PASS (#1192); no human reviewed this gate; the authorization is not an audit PASS; not a standing policy",
    "owner_authorization": {"path": AUTH, "sha256": hashlib.sha256(open(AUTH, "rb").read()).hexdigest()},
}
text = open(P, "rb").read().replace(b"\r\n", b"\n")
assert hashlib.sha256(text).hexdigest() == plan_hash, "plan changed since iteration 13"
assert payload["owner_authorization"]["sha256"].startswith("5b0bd396")
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
