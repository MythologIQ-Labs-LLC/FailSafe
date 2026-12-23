"""Write the plan gate for plan-mcp-ignore-server-schemas.md from the plan file's own fields.

Usage (repository root): python plan-gate.py <iteration> <supersedes_sha256|-> <session_id>
"""
import hashlib
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

P = ".failsafe/governance/plans/plan-mcp-ignore-server-schemas.md"
it, sup, sid = int(sys.argv[1]), sys.argv[2], sys.argv[3]
raw = open(P, "rb").read()
text = raw.decode("ascii").replace("\r\n", "\n")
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
    return [x.strip() for x in out + [cur] if x.strip() and x.strip() != "none"]


phases = [m.group(1).strip() for m in re.finditer(r"^## Phase \d+: (.+)$", text, re.M)]
assert section("Open Questions").strip() == "None."
ci = bullets(section("CI Commands"))
assert phases and ci
cells = [[c.strip() for c in m.group(0).strip("|").split("|")] for m in re.finditer(r"^\| FX\d+ .*\|$", text, re.M)]
touches = [{"entry_id": c[0], "operation": c[1], "test_path": c[2].strip("`"), "test_descriptor": c[3]} for c in cells]
payload = {
    "ts": shadow_process.now_iso(), "plan_path": P, "phases": phases,
    "open_questions": [],
    "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", header).group(1), "terms": [],
    "change_class": re.search(r"\*\*change_class\*\*: (\w+)", header).group(1),
    "originating_remediation": "FailSafe review of 2026-12-22 (editor freeze from a server schema)",
    "boundaries": {"limitations": bound("limitations"), "non_goals": bound("non_goals"), "exclusions": bound("exclusions")},
    "feature_inventory_touches": touches, "ci_commands": ci, "iteration": it,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(raw).hexdigest(),
}
if sup != "-":
    payload["supersedes_plan_sha256"] = sup
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m), payload["plan_sha256"])
