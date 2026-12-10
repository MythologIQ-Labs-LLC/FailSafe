"""Write the plan gate for plan-723 iteration 10 (answers audit #1181 VETO V1-V3) in session 2026-12-10T0440-c9c1ea.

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
    "iteration": 10,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "answers_audit": "#1181 VETO V1 (both label locations), V2 (D2 restated), V3 (E2 pinned: razor8-equivalence.py committed, normalized moved-code diff SHA-256 ef2edcef70495a48fea24d2ef414a606d576b5e986528fb2982dc6cb0fe6819c), notes (E2 scope residual, #1179 timestamp ordering)",
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "equivalence_script_sha256": hashlib.sha256(open(".failsafe/governance/evidence/issue-723/razor8-equivalence.py", "rb").read()).hexdigest(),
})
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
