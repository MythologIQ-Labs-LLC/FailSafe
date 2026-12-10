"""Write the plan-723 iteration-14 audit gate from the independent Judge's PASS (audit #1195).

human_oversight is override under the owner's sixth authorization, which names the
"#723 plan iteration 14 ... audit gate" at 28ad20d7 / #1193 (OWNER-OVERRIDE-AUTHORIZATION-6.md,
received 2026-12-10T19:44:01Z), and its extension to the audit and seal gates at
ff66cca3 / #1194 (OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md, received 2026-12-10T20:44:35Z).
The gate records the Judge's PASS; no human reviewed it.
"""
import hashlib
import os

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-6.md"
EXT = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
R = ".failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter14.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "audit")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
plan_hash = "3be39ff47e78f532ecc4ecc0d91a00d2d406442134be0e7ec79247417833ee81"
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
payload = {
    "ts": shadow_process.now_iso(),
    "target": P,
    "verdict": "PASS",
    "report_path": R,
    "report_sha256": sha(R),
    "risk_grade": "L3",
    "findings_categories": [],
    "veto_grounds": [],
    "closed_prior_grounds": [
        "#474 C4 regression from the stopped iteration-13 implement closed: the github-checks recorder returns to publishAdvisory after withProgress (option A); conformance 9 passing; npm test failures only the two baseline tar failures",
        "Step 0.3 abort at 28ad20d7 (draft-iteration lint on 'pre-audit' in plan:3) closed by ff66cca3; plan_iteration_status_lint rc 0",
    ],
    "owner_checks": {
        "1_runtime_coverage": "no material deficiency: C4 detects deletion, misplacement into reportAdvisory, wrong id, wrong mapper, early return, commenting out; undetected only conditional/throw edits; health values runtime-tested in integration-health.test.ts; iteration 13 had no orchestrator runtime test either",
        "2_tar_baseline": "both failures reproduce identically at 9c70ad92 (vendorVoiceSource.test.js:71:25, packageVoicePack.test.js:94:29; Node 24.19.0, GNU tar on PATH); tests and exercised scripts untouched in the PR range; compiled tests byte-identical",
    },
    "measured": {
        "plain_mocha_governed_commit_13": "127 passing, 1 pending",
        "plain_mocha_github_checks_plus_snapshot": "160 passing",
        "vscode_test_host_7": "51 passing",
        "conformance_474": "9 passing",
        "npm_test_default": "6463 passing, 35 pending, 2 failing (tar, baseline-reproduced); census 621/621; architecture-index 19 passing",
        "x1": "T1 160, T2 17, T3 85, T4 17, 0 differences",
        "x2_difference_set_sha256": "1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e",
        "razor_full_range_table_sha256": "3761810e1217cedb86ba25bf75a5b8e3afb565952659806d847a2211f3090a2b",
        "inventory_candidate_sha256": "262bb1cf4d010de81019c227c9512ac2b2afed0ff4cf0ba4dd93fe71c2dd8e80",
        "fx1003": "91/91",
    },
    "non_blocking_notes": ["N1-N6 (see report)"],
    "candidate_patch_sha256": "ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c",
    "candidate_patch_id": "c9114339f64fd376d61be5a0ec28b71311404603",
    "delta_patch_id": "33451023e10d1b06dd222cf0992a911f8312da8b",
    "target_content_hash": plan_hash,
    "target_revision": "ff66cca3",
    "ledger_entry": 1195,
    "human_oversight_note": "override authorized by the repository owner for this gate (OWNER-OVERRIDE-AUTHORIZATION-6.md, received 2026-12-10T19:44:01Z, '#723 plan iteration 14 audit gate'; extended to ff66cca3 / #1194 by OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md, received 2026-12-10T20:44:35Z); this gate records the independent AI adversarial Judge's PASS (#1195); no human reviewed this gate; the authorization is not an audit PASS; not a standing policy",
    "owner_authorization": [
        {"path": AUTH, "sha256": sha(AUTH)},
        {"path": EXT, "sha256": sha(EXT)},
    ],
}
text = open(P, "rb").read().replace(b"\r\n", b"\n")
assert hashlib.sha256(text).hexdigest() == plan_hash, "plan changed since ff66cca3"
assert payload["owner_authorization"][0]["sha256"].startswith("19662e26")
assert payload["owner_authorization"][1]["sha256"].startswith("d45bf8d1")
m = ai_provenance.build_manifest("audit", model_family="claude", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
