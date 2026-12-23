"""Write the plan gate of the #528 T19 (b) lane from its plan file.

Usage (repository root): QOR_SKILL_ACTIVE=plan QOR_MODEL_FAMILY=claude python gate.py plan
Hashes are of the plan with line endings normalized to LF (ledger_hash.content_hash).
"""
import json, re, subprocess, sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process
from qor.scripts.ledger_hash import content_hash

HERE = Path(__file__).resolve().parent
C = json.loads((HERE / "lane.json").read_text(encoding="utf-8"))
PLAN = C["plan"]
text = Path(PLAN).read_text(encoding="utf-8")
git = lambda *a: subprocess.check_output(["git", *a], text=True).strip()


def section(name):
    return text.split(f"\n## {name}", 1)[1].split("\n", 1)[1].split("\n## ", 1)[0].strip()


def bound(key):
    m = re.search(rf"^- {key}: (.*)$", text, re.M)
    return [m.group(1).strip()] if m else []


def plan():
    return {"plan_path": PLAN, "phases": re.findall(r"^## Phase \d+: (.+)$", text, re.M),
            "open_questions": [], "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", text).group(1), "terms": [],
            "change_class": re.search(r"\*\*change_class\*\*: (\w+)", text).group(1),
            "originating_remediation": "#528 RiskStore T19 (b) fails on Windows",
            "boundaries": {k: bound(k) for k in ("limitations", "non_goals", "exclusions")},
            "feature_inventory_touches": [{"entry_id": "FX972", "operation": "MODIFIED",
                                           "test_path": "src/test/shared/risk-store/riskDocument.copy.test.ts",
                                           "test_descriptor": "a dangling link at the drawn backup name leaves its target uncreated and the copy lands at the next draw"}],
            "ci_commands": re.findall(r"^- `([^`]+)`", section("CI Commands"), re.M),
            "iteration": C["iteration"], "plan_sha256": content_hash(Path(PLAN)),
            **({"supersedes_plan_sha256": C["superseded"][-1]} if C.get("superseded") else {})}, ai_provenance.HumanOversight.ABSENT


phase = sys.argv[1]
body, oversight = {"plan": plan}[phase]()
body.update(ts=shadow_process.now_iso(), source_revision=git("rev-parse", "HEAD"))
print(gate_chain.write_gate_artifact(phase=phase, payload=body, session_id=C["session"],
                                     ai_provenance=ai_provenance.build_manifest(phase, human_oversight=oversight)))
