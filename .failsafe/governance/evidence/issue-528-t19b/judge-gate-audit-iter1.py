"""Write the audit gate of iteration 1 of the #528 T19 (b) lane (independent AI Judge, VETO).

Usage (repository root): QOR_SKILL_ACTIVE=audit QOR_MODEL_FAMILY=claude python judge-gate-audit-iter1.py
Hashes are of files with line endings normalized to LF (ledger_hash.content_hash).
"""
import json, subprocess
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process
from qor.scripts.ledger_hash import content_hash

HERE = Path(__file__).resolve().parent
C = json.loads((HERE / "lane.json").read_text(encoding="utf-8"))
REL, PLAN = C["evidence"], C["plan"]
REPORT = f"{REL}/AUDIT-PLAN-iter1.md"
AUTH = C["override_authorization"]
git = lambda *a: subprocess.check_output(["git", *a], text=True).strip()

payload = {
    "ts": shadow_process.now_iso(), "target": PLAN, "verdict": "VETO", "report_path": REPORT,
    "risk_grade": C["risk"], "findings_categories": ["specification-drift", "coverage-gap"],
    "target_content_hash": content_hash(Path(PLAN)),
    "evidence_report": {"path": REPORT, "sha256": content_hash(Path(REPORT))},
    "human_oversight_authorization": {"path": AUTH, "sha256": content_hash(Path(AUTH))},
    "auditor": "fresh-context independent AI Judge",
    "human_oversight_note": "override means no human reviewed this gate; it overrides no technical finding, test, evidence requirement, release control or merge authorization",
    "source_revision": git("rev-parse", "HEAD"),
}
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=C["session"],
                                     ai_provenance=ai_provenance.build_manifest(
                                         "audit", human_oversight=ai_provenance.HumanOversight.OVERRIDE)))
