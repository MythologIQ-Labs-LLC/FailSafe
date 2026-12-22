"""Write the audit gate for plan-695-ws-8-23-2-lockfile.md, plan iteration 2 (VETO).

The report AUDIT-PLAN-iter2.md is the independent AI Judge's. The frozen writer names the file
audit-iter<N>.json (the next free N in the session) and refreshes audit.json. human_oversight
override is recorded under owner authorization 8, extended to this combined bounded update by
owner authorization 9 section 1; no human reviewed the gate and the override does not change the
technical verdict.

Usage (repository root, QOR_SKILL_ACTIVE=audit, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-695-ws/audit-plan-iter2-gate.py <human_oversight> <auth8_path> <auth9_path>
"""
import hashlib
import os
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process, verdict_reconcile

SID = "2026-12-22T0245-195c06"
PLAN = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
PLAN_SHA = "4a95777c426091c2cb1c02be4f757ab44ecc4b081cb1d87a3e63a58f9411f49e"
REPORT = ".failsafe/governance/evidence/issue-695-ws/AUDIT-PLAN-iter2.md"
REPORT_SHA = "416d1388dcf47a2fe986dacb97dc15ea4d489fa67c57fbe7e565cf2a150b609a"
STAGED = ".agent/staging/AUDIT_REPORT.md"
AUTH = {"8": "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855",
        "9": "710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437"}
ALLOWED = {"pass": ai_provenance.HumanOversight.PASS,
           "veto": ai_provenance.HumanOversight.VETO,
           "override": ai_provenance.HumanOversight.OVERRIDE}


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def check_path(path: str, expected: str, label: str) -> None:
    if os.path.isabs(path) or ".." in path.replace("\\", "/").split("/"):
        sys.exit(f"refused: {label} path must be repository-relative")
    if lf_sha(path) != expected:
        sys.exit(f"refused: {label} record hash differs")


def check_inputs(value: str, auth8: str, auth9: str) -> None:
    if value not in ALLOWED:
        sys.exit(f"refused: human_oversight {value!r} not in {sorted(ALLOWED)}")
    check_path(auth8, AUTH["8"], "owner authorization 8")
    check_path(auth9, AUTH["9"], "owner authorization 9")
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(REPORT) != REPORT_SHA or lf_sha(STAGED) != REPORT_SHA:
        sys.exit("refused: report or staged AUDIT_REPORT.md is not the Judge's report")


def main() -> None:
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    value, auth8, auth9 = sys.argv[1], sys.argv[2], sys.argv[3]
    check_inputs(value, auth8, auth9)
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "verdict": "VETO",
        "report_path": STAGED, "risk_grade": "L2",
        "findings_categories": ["coverage-gap"],
        "violations": [{"id": "V1", "category": "coverage-gap",
                        "location": "plan Phase 2 step 3, Unit Tests, P5, D4, Feature Inventory Touches (FX458)",
                        "description": "relevant Console/WebSocket test set incomplete: WebSocketDuplicateHost.test.ts, "
                                       "the FX458 WebSocketManager suite in IdeActivityTracker.test.ts and "
                                       "src/test/ui/websocket-origin.spec.ts are neither gated nor excluded with a reason"}],
        "target_content_hash": PLAN_SHA, "reviews_remediate_gate": None,
        "plan_iteration": 2,
        "evidence_report": {"path": REPORT, "sha256": REPORT_SHA},
        "human_oversight_authorization": [
            {"path": auth8.replace("\\", "/"), "sha256": AUTH["8"]},
            {"path": auth9.replace("\\", "/"), "sha256": AUTH["9"]}],
        "auditor": "fresh-context independent AI Judge (qor-judge); authored none of the reviewed work; "
                   "no human reviewed this audit",
        "human_oversight_note": (
            "override authorized by the repository owner under owner authorization 8 (sha256 " + AUTH["8"] + "), "
            "extended by owner authorization 9 section 1 (sha256 " + AUTH["9"] + ") to the combined bounded ws and "
            "minimatch update's independent audit and seal gates; no human reviewed this gate; the verdict is the "
            "independent AI Judge's VETO and is not changed by the override; it authorizes nothing beyond this gate "
            "(no merge, push, publication, tag or version change) and is not a standing policy"),
        "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    }
    manifest = ai_provenance.build_manifest("audit", human_oversight=ALLOWED[value])
    out = gate_chain.write_gate_artifact(
        phase="audit", payload=payload, session_id=SID, ai_provenance=manifest, skill="audit")
    findings = verdict_reconcile.reconcile(Path(REPORT), Path(out), plan_digest=PLAN_SHA)
    print(SID, out, PLAN_SHA, value, "reconcile findings", [f.code for f in findings])


if __name__ == "__main__":
    main()
