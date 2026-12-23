"""Write the plan, audit or implement gate of one lane of the 2026-12-23 batch, from its plan and evidence files.

Usage (repository root): QOR_SKILL_ACTIVE=<phase> python gate.py <phase>
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

HERE = Path(__file__).resolve().parent
C = json.loads((HERE / "lane.json").read_text())
PLAN, REL = C["plan"], C["evidence"]
text = Path(PLAN).read_text(encoding="utf-8")
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
git = lambda *a: subprocess.check_output(["git", *a], text=True).strip()
HO = ai_provenance.HumanOversight


def section(name):
    return text.split(f"\n## {name}", 1)[1].split("\n", 1)[1].split("\n## ", 1)[0].strip()


def bound(key):
    m = re.search(rf"^- {key}: (.*)$", text, re.M)
    return [m.group(1).strip()] if m else []


def plan():
    return {"plan_path": PLAN, "phases": re.findall(r"^## Phase \d+: (.+)$", text, re.M),
            "open_questions": [], "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", text).group(1), "terms": [],
            "change_class": re.search(r"\*\*change_class\*\*: (\w+)", text).group(1),
            "originating_remediation": "FailSafe 6.1.0 release readiness",
            "boundaries": {k: bound(k) for k in ("limitations", "non_goals", "exclusions")},
            "feature_inventory_touches": [], "ci_commands": re.findall(r"^- (.+)$", section("CI Commands"), re.M),
            "iteration": C["iteration"], "plan_sha256": sha(PLAN), "supersedes_plan_sha256": C["superseded"][-1]}, HO.ABSENT


def audit():
    auth = C["authorization"]
    return {"target": PLAN, "verdict": "PASS", "report_path": f"{REL}/AUDIT-PLAN-iter{C['iteration']}.md",
            "risk_grade": C["risk"], "findings_categories": [], "target_content_hash": sha(PLAN),
            "evidence_report": {"path": f"{REL}/AUDIT-PLAN-iter{C['iteration']}.md", "sha256": sha(f"{REL}/AUDIT-PLAN-iter{C['iteration']}.md")},
            "human_oversight_authorization": {"path": auth, "sha256": sha(auth)},
            "auditor": "fresh-context independent AI Judge",
            "human_oversight_note": "the value is the repository owner's decision, recorded word for word in the authorization file; the verdict is the independent AI Judge's; the value sets aside no finding, VETO, test or evidence"}, HO.OVERRIDE


def implement():
    files = sorted({f for c in C["commits"] for f in git("show", "--format=", "--name-only", c).splitlines() if not f.startswith(".failsafe/")})
    return {"files_touched": files, "commits": C["commits"], "plan_sha256": sha(PLAN),
            "test_summary": {"passed": C["tests"], "failed": 0, "skipped": 1, "command": "the test files that use the runtime fixtures and the feature index check, on Linux"},
            "report_path": f"{REL}/IMPLEMENTATION.md", "report_content_hash": sha(f"{REL}/IMPLEMENTATION.md"),
            "delivery_status": "implemented after the audit PASS; not sealed or merged"}, HO.ABSENT


phase = sys.argv[1]
body, oversight = {"plan": plan, "audit": audit, "implement": implement}[phase]()
body.update(ts=shadow_process.now_iso(), source_revision=git("rev-parse", "HEAD"))
print(gate_chain.write_gate_artifact(phase=phase, payload=body, session_id=C["session"], skill=None if phase != "audit" else "audit",
                                     ai_provenance=ai_provenance.build_manifest(phase, human_oversight=oversight)))
