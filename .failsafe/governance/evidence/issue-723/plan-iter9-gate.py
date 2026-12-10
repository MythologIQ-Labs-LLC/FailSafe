"""Write the plan gate for plan-723 iteration 9 (answers audit #1179 VETO V1-V2) in session 2026-12-10T0440-c9c1ea.

The iteration-8 plan gate payload is the template. human_oversight absent (accurate).
"""
import hashlib
import json
import os
import re
import subprocess

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0440-c9c1ea"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "plan")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
text = open(P, "rb").read().replace(b"\r\n", b"\n")
plan = text.decode("utf-8")
prior = json.load(open(f".qor/gates/{SID}/plan.json", encoding="utf-8"))
payload = {k: v for k, v in prior.items() if k not in ("phase", "session_id", "ai_provenance")}
payload.update({
    "ts": shadow_process.now_iso(),
    "phases": [m.group(1).strip() for m in re.finditer(r"^## Phase \d+(?: \([^)]*\))?: (.+)$", plan, re.M)],
    "iteration": 9,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "answers_audit": "#1179 VETO V1 (equivalence proof E1-E3, residual) and V2 (baseline per finding), note N1",
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "razor_baseline_correction": "file finding introduced by this PR (main 209 lines); commitPushOpenPr pre-existing on main (58 lines) and grown to 171",
})
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
