"""Write the audit gate for plan-502-shadow-genome-ledger-ref.md iteration 3 (independent Judge).

Usage (repository root of the fix/502-shadow-genome-ledger-ref worktree):
    python audit-iter3-gate.py <human_oversight> <owner_authorization_path> <session_id>

human_oversight must be one the frozen runtime accepts for the audit phase
(pass, veto or override); it records the operator decision at this gate, not the
verdict. The verdict is fixed by the report. With override, the owner
authorization record is bound by path and sha256 and the gate states that no
human reviewed it.
"""
import hashlib
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

PLAN = ".failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md"
REPORT = ".failsafe/governance/evidence/issue-502/shadow/AUDIT-PLAN-iter3.md"
PLAN_SHA = "88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271"
AUTH_SHA = "41705dbd99c38ff5dde0ffb712b613d2bf91601b9f444a9a311a264f6ea93819"

oversight_arg, auth_path, sid = sys.argv[1], sys.argv[2], sys.argv[3]
oversight = ai_provenance.HumanOversight(oversight_arg)
plan_sha = hashlib.sha256(Path(PLAN).read_bytes()).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")
auth = Path(auth_path)
auth_sha = hashlib.sha256(auth.read_bytes()).hexdigest()
if auth_sha != AUTH_SHA:
    raise SystemExit(f"authorization sha256 {auth_sha} is not the verified {AUTH_SHA}")

payload = {
    "ts": shadow_process.now_iso(),
    "target": PLAN,
    "verdict": "PASS",
    "risk_grade": "L2",
    "report_path": REPORT,
    "target_content_hash": plan_sha,
    "findings_categories": [],
    "violations": [],
    "closed_grounds": [
        {"id": "G1", "from": "#1156", "summary": "LD8 now enumerates SentinelDaemon.auditFile (MANUAL_AUDIT) and every non-test caller and webview route; Judge's own repository-wide git grep at 9c70ad92 found no further route into archiveFailure; no host-reachable route carries a persona-valid DID; P8 re-run and Judge probe J1 (real VerdictArbiter heuristic stack) archive 0 rows"},
        {"id": "A1", "from": "#1156", "summary": "Feature Inventory Touches maps shadow-genome-activation.extensionHost.test.ts to FX331; plan-gate.py assertion 3 -> 4 matches the plan's true row count"},
    ],
    "advisories": [
        {"id": "AD1", "summary": "make 'repeated initialization is idempotent' assert the exact 1.0.0-1.3.0 version list and no FK so it is red on behaviour (D4)"},
        {"id": "AD2", "summary": "re-run Judge probe J1 at the implementation head"},
    ],
    "reviews_remediate_gate": None,
    "reviewer": "independent fresh-context AI Judge (Option B); authored none of the reviewed work and did not audit iterations 1 or 2",
    "human_oversight_note": (
        f"{oversight.value} recorded under owner authorization 7 for this gate only "
        "(scope: audit and substantiation gates of the two #502 plans, where permitted by the frozen contract); "
        "independent AI adversarial Judge review; no human reviewed this gate; the verdict is the Judge's and is not changed by the override; the override does not authorize implementation, merge or release; not a standing policy"
    ),
    "owner_authorization": {"path": auth_path, "sha256": auth_sha},
}
m = ai_provenance.build_manifest("audit", human_oversight=oversight)
path = gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=sid, ai_provenance=m, skill="audit")
print(sid, path, plan_sha, auth_sha)
