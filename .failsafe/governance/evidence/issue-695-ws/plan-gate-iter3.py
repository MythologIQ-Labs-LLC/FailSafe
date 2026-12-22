"""Write the plan gate for plan-695-ws-8-23-2-lockfile.md from the plan file's own fields.

Usage (repository root): python plan-gate.py <iteration> <supersedes_sha256|-> <session_id>
Iteration 3 copy of plan-gate-iter2.py (iterations 1 and 2 kept unchanged); only originating_remediation differs.
"""
import hashlib
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

P = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
it, sup, sid = int(sys.argv[1]), sys.argv[2], sys.argv[3]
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
assert phases and questions and ci
payload = {
    "ts": shadow_process.now_iso(), "plan_path": P, "phases": phases,
    "open_questions": [f"{q} (disclosed, see plan)" for q in questions],
    "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", header).group(1), "terms": [],
    "change_class": re.search(r"\*\*change_class\*\*: (\w+)", header).group(1),
    "originating_remediation": "Dependabot alert #197 (GHSA-37g9-w4hg-h9qr, high) on node_modules/ws 8.21.0 and ws maintainer advisories GHSA-rx28, GHSA-w7p6, GHSA-8862, GHSA-25qv; lock ws 8.23.4 alongside minimatch 11.0.10 (owner authorizations 9 and 10; program #695); iteration 3 answers GATE TRIBUNAL VETO #1160 V1 coverage-gap",
    "boundaries": {"limitations": bound("limitations"), "non_goals": bound("non_goals"), "exclusions": bound("exclusions")},
    "feature_inventory_touches": [], "ci_commands": ci, "iteration": it,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(raw).hexdigest(),
}
if sup != "-":
    payload["supersedes_plan_sha256"] = sup
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m), payload["plan_sha256"])
