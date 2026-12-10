"""Write the plan gate for plan-723 iteration 8 (Section 4 Razor of governedCommit.ts) in a fresh session.

Usage (repository root): python .failsafe/governance/evidence/issue-723/plan-iter8-gate.py <session_id>
The iteration-7 plan gate payload is the template; only the fields this iteration changes are replaced.
human_oversight absent (accurate: no human reviewed the plan).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = sys.argv[1]
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
PRIOR = ".qor/gates/2026-12-09T2337-54a5f8/plan.json"
os.environ.setdefault("QOR_SKILL_ACTIVE", "plan")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
text = open(P, "rb").read().replace(b"\r\n", b"\n")
plan = text.decode("utf-8")
prior = json.load(open(PRIOR, encoding="utf-8"))
payload = {k: v for k, v in prior.items() if k not in ("phase", "session_id", "ai_provenance", "excluded_candidates", "carried_commits")}
payload.update({
    "ts": shadow_process.now_iso(),
    "phases": [m.group(1).strip() for m in re.finditer(r"^## Phase \d+(?: \([^)]*\))?: (.+)$", plan, re.M)],
    "iteration": 8,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "main_revision": "9c70ad92",
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "answers_audit": "none (post-seal amendment after #1177); answers Codex P1 4794400635 on 0c335c92",
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "excluded_candidates": prior.get("excluded_candidates", []),
    "carried_commits": ["87c18f73 (governedCommitStaging extraction)", "3838517d (contract anchors and FX885)"],
    "owner_equivalence_evidence": "PR #723 review reply 4813335993 (69 actual-Git scenario pairs, 18/18 tests)",
    "razor_baseline_correction": "iteration-1 Razor rows measured against 1ce100c4 (PR branch); against main 9c70ad92 governedCommit.ts 209 lines, commitPushOpenPr 58",
})
payload["boundaries"]["exclusions"] = prior["boundaries"]["exclusions"] + [
    "iteration 8 takes 87c18f73 and 3838517d; 3b2eb15d, 1c3909cc, 504d9ecc remain not taken"]
payload["ci_commands"] = prior["ci_commands"]
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(SID, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
