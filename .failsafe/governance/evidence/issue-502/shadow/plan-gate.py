"""Write the plan gate for plan-502-shadow-genome-ledger-ref.md from the plan file's own fields.

Adapted from .failsafe/governance/evidence/issue-701/plan-gate.py.
Usage (repository root, env QOR_SKILL_ACTIVE=plan QOR_MODEL_FAMILY=claude):
    python plan-gate.py <iteration> <supersedes_sha256|-> <session_id>
"""
import hashlib
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

P = ".failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md"
it, sup, sid = int(sys.argv[1]), sys.argv[2], sys.argv[3]
raw = open(P, "rb").read()
text = raw.decode("utf-8")
header = text.split("## Iteration history", 1)[0]


def section(name: str) -> str:
    return text.split(f"## {name}", 1)[1].split("\n## ", 1)[0]


def bullets(body: str) -> list[str]:
    return [m.group(1).strip() for m in re.finditer(r"^- (.+)$", body, re.M)]


def bound(key: str) -> list[str]:
    line = re.search(rf"^- {key}: (.*)$", header, re.M).group(1)
    out, depth, cur = [], 0, ""
    for ch in line:
        depth += ch in "(["
        depth -= ch in ")]"
        if ch == ";" and depth == 0:
            out.append(cur)
            cur = ""
        else:
            cur += ch
    return [x.strip() for x in out + [cur] if x.strip()]


def touches() -> list[dict]:
    rows = re.finditer(r"^- (FX\d+) \((NEW|MODIFIED)\): `([^`]+)` - (.+)$", section("Feature Inventory Touches"), re.M)
    return [{"entry_id": a, "operation": b, "test_path": c, "test_descriptor": d.strip()} for a, b, c, d in (m.groups() for m in rows)]


phases = [m.group(1).strip() for m in re.finditer(r"^## Phase \d+: (.+)$", text, re.M)]
questions = [m.group(1).strip() for m in re.finditer(r"^- \*\*(Q\d [^*]+)\*\*", section("Open Questions"), re.M)]
ci = bullets(section("CI Commands"))
fit = touches()
assert phases and questions and ci and len(fit) == 4
payload = {
    "ts": shadow_process.now_iso(), "plan_path": P, "phases": phases,
    "open_questions": [f"{q} (disclosed, non-blocking)" for q in questions],
    "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", header).group(1), "terms": [],
    "change_class": re.search(r"\*\*change_class\*\*: (\w+)", header).group(1),
    "originating_remediation": "FailSafe #502 unit B: ShadowGenomeManager.archiveFailure always throws SqliteError no such table: main.soa_ledger (cross-database foreign key)",
    "boundaries": {"limitations": bound("limitations"), "non_goals": bound("non_goals"), "exclusions": bound("exclusions")},
    "feature_inventory_touches": fit, "ci_commands": ci, "iteration": it,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(raw).hexdigest(),
    "provenance_note": "fresh cycle on main 9c70ad92 (main now 0b33a832, glob-only change, no cited file differs); iteration 3 answers VETO #1156 (iteration 2 answered #1154)",
}
if sup != "-":
    payload["supersedes_plan_sha256"] = sup
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m, skill="plan"), payload["plan_sha256"])
