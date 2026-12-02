"""Write the plan gate for the #682 MCP admission plan from the plan file's own fields.

Usage: python pr2-plan-gate.py <iteration> <supersedes_sha256|-> [session_id]
With no session_id a new session is rotated (first iteration only).
"""
import hashlib, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, session

P = ".failsafe/governance/plans/plan-v610-682-mcp-admission.md"
it, sup = int(sys.argv[1]), sys.argv[2]
sid = sys.argv[3] if len(sys.argv) > 3 else session.rotate()
text = open(P, encoding="utf-8").read()
h = hashlib.sha256(open(P, "rb").read()).hexdigest()
header = text.split("## Iteration history", 1)[0]
terms = [{"term": t, "home": hm} for t, hm in re.findall(r"^- term: (.+)\n  home: (.+)$", header, re.M)]
def split_top(t):
    out, depth, cur = [], 0, ""
    for ch in t:
        depth += ch in "(["; depth -= ch in ")]"
        if ch == ";" and depth == 0:
            out.append(cur); cur = ""
        else:
            cur += ch
    return [x.strip() for x in out + [cur] if x.strip() and x.strip() != "none"]
bound = lambda key: split_top(re.search(rf"^- {key}: (.*)$", header, re.M).group(1))
phases = [m.group(1).strip() for m in re.finditer(r"^## Phase \d+: (.+)$", text, re.M)]
fi_sec = text.split("## Feature Inventory Touches", 1)[1].split("\n## ", 1)[0]
fit = []
for row in re.findall(r"^\| (.+) \|$", fi_sec, re.M):
    cells = [c.strip() for c in row.split(" | ")]
    if len(cells) == 4 and cells[0] not in ("entry_id",) and not set(cells[0]) <= set("-"):
        fit.append({"entry_id": cells[0], "operation": cells[1], "test_path": cells[2].strip("`"), "test_descriptor": cells[3]})
ci_sec = text.split("## CI Commands", 1)[1].split("\n## ", 1)[0]
ci = [m.group(1).strip() for m in re.finditer(r"^- (.+)$", ci_sec, re.M)]
assert terms and phases and fit and ci
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
payload = {"ts": shadow_process.now_iso(), "plan_path": P, "phases": phases, "open_questions": [],
           "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", header).group(1), "terms": terms,
           "change_class": "feature", "originating_remediation": "FailSafe #682 shared MCP admission correction (program plan LD25/LD26; split from the #668 pilot)",
           "boundaries": {"limitations": bound("limitations"), "non_goals": bound("non_goals"), "exclusions": bound("exclusions")},
           "feature_inventory_touches": fit, "ci_commands": ci, "iteration": it, "source_revision": rev, "plan_sha256": h}
if sup != "-":
    payload["supersedes_plan_sha256"] = sup
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m), h, len(fit), len(ci))
