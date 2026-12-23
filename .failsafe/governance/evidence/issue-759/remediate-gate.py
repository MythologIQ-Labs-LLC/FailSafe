"""Record the repeated VETO pattern of plan-759 and write the remediate gate (one use, repository root)."""
import hashlib
import sys

from qor.scripts import ai_provenance, gate_chain, remediate_mark_addressed, shadow_process

SID, REPORT = sys.argv[1], ".failsafe/governance/evidence/issue-759/REMEDIATE-759.md"
event = {
    "ts": shadow_process.now_iso(), "skill": "qor-plan", "session_id": SID,
    "event_type": "repeated_veto_pattern", "severity": 3,
    "details": {
        "signature": "each answer to a finding was checked on its own case and not on the neighbouring states of the same state and action space",
        "plan": ".failsafe/governance/plans/plan-759-commit-hook-original-checks.md",
        "veto_ledger_entries": ["1195", "1197", "1199"], "shadow_genome_entries": "#426-#428",
        "recorded_by_hand": "no audit gates exist, so the automatic escalator sees no cycles"},
    "addressed": False, "issue_url": None, "addressed_ts": None, "addressed_reason": None, "source_entry_id": None,
}
event_id = shadow_process.append_event(event, attribution="LOCAL")
result = remediate_mark_addressed.mark_addressed_pending([event_id], session_id=SID)
payload = {
    "ts": shadow_process.now_iso(), "events_addressed": [event_id], "addressed_event_ids": [event_id],
    "pattern": "repeated-veto-pattern", "proposal_kind": "doctrine", "skill": "qor-plan",
    "closure_enforcer": "/qor-audit Step 3", "report_path": REPORT,
    "report_content_hash": hashlib.sha256(open(REPORT, "rb").read()).hexdigest(),
    "proposed_changes": [{
        "target": "plan-759 iteration 4 and its audit",
        "change": "one table of states and actions in CommitGuard.states.test.ts; the auditor checks it for a missing state or action first",
        "rationale": "two of three VETOs came from the answer to the one before"}],
    "proposal_text": open(REPORT, encoding="ascii").read(),
}
manifest = ai_provenance.build_manifest("remediate", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(event_id, result, gate_chain.write_gate_artifact(phase="remediate", payload=payload, session_id=SID, ai_provenance=manifest))
