"""Write the audit gate for plan-502-shadow-genome-ledger-ref.md iteration 1 (independent Judge).

Usage (repository root of the fix/502-shadow-genome-ledger-ref worktree):
    python audit-iter1-gate.py <human_oversight> <owner_authorization_path> <session_id>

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
REPORT = ".failsafe/governance/evidence/issue-502/shadow/AUDIT-PLAN-iter1.md"
PLAN_SHA = "1f0c8e77a5b50df5006cd083561bc538af0d5d324cd7532d4c48ac73084a93cc"

oversight_arg, auth_path, sid = sys.argv[1], sys.argv[2], sys.argv[3]
oversight = ai_provenance.HumanOversight(oversight_arg)
plan_sha = hashlib.sha256(Path(PLAN).read_bytes()).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")
auth = Path(auth_path)
auth_sha = hashlib.sha256(auth.read_bytes()).hexdigest()

payload = {
    "ts": shadow_process.now_iso(),
    "target": PLAN,
    "verdict": "VETO",
    "risk_grade": "L2",
    "report_path": REPORT,
    "target_content_hash": plan_sha,
    "findings_categories": ["specification-drift", "test-failure", "coverage-gap"],
    "violations": [
        {"id": "V1", "category": "specification-drift", "summary": "1.3.0 down recreates the soa_ledger FK and its INSERT fails with foreign keys on (no such table: main.soa_ledger); rollback limitation and rollback test false; D4 unattainable"},
        {"id": "V1b", "category": "test-failure", "summary": "Phase 1 rollback test cannot pass after Phase 2; existing FX331 rollback-to-0.0.0 test masks the failed down"},
        {"id": "V2", "category": "coverage-gap", "summary": "LedgerManager.appendEntry stub returns id 0 and VerdictEngine.ts:313 assigns it; LD3 refuses 0 as invalid so every archive is refused in ledger stub mode; producer not enumerated, untested"},
        {"id": "V3", "category": "specification-drift", "summary": "LD4 turns a concurrent first initialization (stale pending, SQLITE_BUSY_SNAPSHOT or UNIQUE schema_version) into session-long initialization-error on a healthy file; undisclosed"},
    ],
    "reviews_remediate_gate": None,
    "reviewer": "independent fresh-context AI Judge (Option B); authored none of the reviewed work",
    "human_oversight_note": (
        f"{oversight.value} recorded under owner authorization 7 for this gate only "
        "(scope: audit and substantiation gates of the two #502 plans, where permitted by the frozen contract); "
        "independent AI adversarial Judge review; no human reviewed this gate; the verdict is the Judge's and is not changed by the override; not a standing policy"
    ),
    "owner_authorization": {"path": auth_path, "sha256": auth_sha},
}
m = ai_provenance.build_manifest("audit", human_oversight=oversight)
path = gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=sid, ai_provenance=m, skill="audit")
print(sid, path, plan_sha, auth_sha)
