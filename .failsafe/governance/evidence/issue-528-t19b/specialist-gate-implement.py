"""Write the implement gate of the #528 T19 (b) lane (AI Specialist; human_oversight absent).

Usage (repository root): QOR_SKILL_ACTIVE=implement QOR_MODEL_FAMILY=claude python specialist-gate-implement.py
Hashes are of files with line endings normalized to LF (ledger_hash.content_hash).
"""
import json, subprocess
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process
from qor.scripts.ledger_hash import content_hash

HERE = Path(__file__).resolve().parent
C = json.loads((HERE / "lane.json").read_text(encoding="utf-8"))
REL, PLAN = C["evidence"], C["plan"]
REPORT = f"{REL}/IMPLEMENTATION.md"
COMMITS = ["c2fae477", "796c8ad5", "a47339ea"]
git = lambda *a: subprocess.check_output(["git", *a], text=True).strip()

files = sorted({f for c in COMMITS for f in git("show", "--format=", "--name-only", c).splitlines()
                if not f.startswith(".failsafe/")})
payload = {
    "ts": shadow_process.now_iso(), "files_touched": files, "commits": COMMITS,
    "plan_sha256": content_hash(Path(PLAN)),
    "test_summary": {"passed": 42, "failed": 0, "skipped": 0,
                     "command": "mocha riskDocument.copy.test.js (U1-U7, 7) and RiskStore.test.js (35) on Windows with symlink privilege"},
    "red_evidence": {"path": f"{REL}/red-U1-U7-T19b-baseline.txt", "sha256": content_hash(Path(f"{REL}/red-U1-U7-T19b-baseline.txt"))},
    "green_evidence": {"path": f"{REL}/green-U1-U7-RiskStore.txt", "sha256": content_hash(Path(f"{REL}/green-U1-U7-RiskStore.txt"))},
    "report_path": REPORT, "report_content_hash": content_hash(Path(REPORT)),
    "delivery_status": "implemented after the audit PASS; not sealed, pushed or merged",
    "source_revision": git("rev-parse", "HEAD"),
}
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=C["session"],
                                     ai_provenance=ai_provenance.build_manifest(
                                         "implement", human_oversight=ai_provenance.HumanOversight.ABSENT)))
