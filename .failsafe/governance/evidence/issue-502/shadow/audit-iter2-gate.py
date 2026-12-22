"""Write the audit gate for plan-502-shadow-genome-ledger-ref.md iteration 2 (independent Judge).

Usage (repository root of the fix/502-shadow-genome-ledger-ref worktree):
    python audit-iter2-gate.py <human_oversight> <owner_authorization_path> <session_id>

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
REPORT = ".failsafe/governance/evidence/issue-502/shadow/AUDIT-PLAN-iter2.md"
PLAN_SHA = "387ae223e247fc49da110f81bee24ec4291f8f9b7213d7b9127d33106aafa85e"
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
    "verdict": "VETO",
    "risk_grade": "L2",
    "report_path": REPORT,
    "target_content_hash": plan_sha,
    "findings_categories": ["specification-drift", "coverage-gap"],
    "violations": [
        {"id": "G1", "category": "specification-drift", "summary": "LD8 claims to enumerate every archive path reachable from the activated extension but omits SentinelDaemon.auditFile (MANUAL_AUDIT, calls processSingleEvent directly) and its non-test callers commands.ts:290, FailSafeChatParticipant.ts:118, FailSafeServer.ts:73 (MCP), GenesisManager.ts:206, CheckpointReconciler.ts:118; conclusion (no persona-valid DID reachable) still holds because the payload carries only path and VerdictEngine assigns did:myth:system:watcher"},
        {"id": "G1b", "category": "coverage-gap", "summary": "LD8 grep list (validateClaim(, archiveFailedVerdict(, evaluateEvent() cannot find processSingleEvent callers; the evidence required by #1154 Q2 is incomplete"},
    ],
    "reviews_remediate_gate": None,
    "reviewer": "independent fresh-context AI Judge (Option B); authored none of the reviewed work and did not audit iteration 1",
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
