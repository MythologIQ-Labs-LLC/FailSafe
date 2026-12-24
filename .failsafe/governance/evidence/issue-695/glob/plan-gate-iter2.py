"""Write the plan gate for plan-695-glob-bundled-minimatch.md from the plan file's own fields.

Iteration 2 copy of plan-gate.py (only originating_remediation and provenance_note differ).

Usage (repository root, env QOR_SKILL_ACTIVE=plan QOR_MODEL_FAMILY=claude):
  python plan-gate.py <iteration> <supersedes_sha256|-> <session_id>
"""
import hashlib
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

P = ".failsafe/governance/plans/plan-695-glob-bundled-minimatch.md"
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
questions = [f"{m.group(1).strip()} ({m.group(2).strip()})"
             for m in re.finditer(r"^- \*\*(Q\d [^*]+)\*\* \(([^)]+)\)", section("Open Questions"), re.M)]
ci = bullets(section("CI Commands"))
touches = [dict(zip(("entry_id", "operation", "test_path", "test_descriptor"), m.groups()))
           for m in re.finditer(r"^- `([^`]+)` - (NEW|MODIFIED|n/a-justified) - `([^`]+)` - (.+)$",
                                section("Feature Inventory Touches"), re.M)]
assert phases and questions and ci and len(touches) == 1
payload = {
    "ts": shadow_process.now_iso(), "plan_path": P, "phases": phases,
    "open_questions": questions,
    "doc_tier": re.search(r"\*\*doc_tier\*\*: (\w+)", header).group(1), "terms": [],
    "change_class": re.search(r"\*\*change_class\*\*: (\w+)", header).group(1),
    "originating_remediation": "FailSafe #695 glob lane: glob 14.0.6 inlines minimatch 11.0.5 into dist/extension/main.js, inside global GHSA-cf2h (high), GHSA-c859, GHSA-hqmv and maintainer-only GHSA-49wm, plus six further maintainer-only advisories on glob, nonrecursive-glob-match, brace-expansion and path-scurry; npm audit reads only the lock (11.0.10 on main 63bbd5cf) and cannot see inlined code; owner authorizations 12 and 13; iteration 2 answers GATE TRIBUNAL VETO #1172 (V1 coverage-gap, V2 specification-drift, V3 coverage-gap)",
    "boundaries": {"limitations": bound("limitations"), "non_goals": bound("non_goals"), "exclusions": bound("exclusions")},
    "feature_inventory_touches": touches, "ci_commands": ci, "iteration": it,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(raw).hexdigest(),
    "provenance_note": "iteration 2 on branch head 8e2836d5 (FailSafe/ = main ca910543; main now 63bbd5cf); evidence .failsafe/governance/evidence/issue-695/glob/PLAN-EVIDENCE-iter2.md; Q1 and Q2 decided by owner authorization 13 (no cooling exception; Phase 2 not before 2026-12-31T17:46:32Z; override for audit and seal gates only); this plan gate human_oversight absent",
}
if sup != "-":
    payload["supersedes_plan_sha256"] = sup
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m, skill="plan"), payload["plan_sha256"])
