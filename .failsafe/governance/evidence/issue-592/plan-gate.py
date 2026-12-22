"""Write the plan gate for plan-592-node22-toolchain.md from the plan file's own fields.

Usage (repository root, env QOR_SKILL_ACTIVE=plan QOR_MODEL_FAMILY=claude):
  python plan-gate.py <iteration> <supersedes_sha256|-> <session_id|rotate>

`rotate` starts a new session with frozen session.rotate() and prints its id.
"""
import hashlib
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, session, shadow_process

P = ".failsafe/governance/plans/plan-592-node22-toolchain.md"
it, sup, sid = int(sys.argv[1]), sys.argv[2], sys.argv[3]
if sid == "rotate":
    sid = session.rotate()
raw = open(P, "rb").read()
text = raw.decode("utf-8")
header = text.split("## Open Questions", 1)[0]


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


phases = [m.group(1).strip() for m in re.finditer(r"^## Phase \d+: (.+)$", text, re.M)]
questions = [m.group(1).strip() for m in re.finditer(r"^- \*\*(Q\d [^*]+)\*\*", section("Open Questions"), re.M)]
ci = bullets(section("CI Commands"))
touches = [dict(zip(("entry_id", "operation", "test_path", "test_descriptor"), m.groups()))
           for m in re.finditer(r"^- `([^`]+)` - (NEW|MODIFIED|n/a-justified) - `([^`]+)` - (.+)$",
                                section("Feature Inventory Touches"), re.M)]
assert phases and questions and ci and len(touches) == 1
payload = {
    "ts": shadow_process.now_iso(), "plan_path": P, "phases": phases,
    "open_questions": [f"{q} (disclosed, non-blocking)" for q in questions],
    "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", header).group(1), "terms": [],
    "change_class": re.search(r"\*\*change_class\*\*: (\w+)", header).group(1),
    "originating_remediation": "FailSafe #592: both .nvmrc files pin Node 20.18.1 while every workflow installs Node 22 and better-sqlite3 13 needs Node >=22; nothing in the packaging path refuses an older Node",
    "boundaries": {"limitations": bound("limitations"), "non_goals": bound("non_goals"), "exclusions": bound("exclusions")},
    "feature_inventory_touches": touches, "ci_commands": ci, "iteration": it,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(raw).hexdigest(),
    "provenance_note": "fresh native cycle on main d06c666b; the 2026-12-04 issue candidate (guard text, major-22 policy) is design input only, not carried as evidence",
}
if sup != "-":
    payload["supersedes_plan_sha256"] = sup
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m, skill="plan"), payload["plan_sha256"])
