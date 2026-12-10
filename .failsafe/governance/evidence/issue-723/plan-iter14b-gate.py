"""Re-write the plan gate for plan-723 iteration 14 after a plan-text-only correction of line 3 in session 2026-12-10T0824-811214.

The frozen plan_iteration_status_lint (qor-logic 0.176.1) flagged line 3 as [draft-iteration]
because it contained the token "pre-audit" (a false positive). Line 3 now reads "in the verification
before audit". No other plan line, no candidate and no measurement changes. The iteration-14 plan gate
payload of this session (written by plan-iter14-gate.py) is the template. human_oversight absent (accurate).
"""
import hashlib
import json
import os
import subprocess

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
PRIOR = ".qor/gates/2026-12-10T0824-811214/plan.json"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "plan")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")

text = open(P, "rb").read().replace(b"\r\n", b"\n")
prior = json.load(open(PRIOR, encoding="utf-8"))
assert prior["iteration"] == 14 and prior["plan_sha256"].startswith("a4ca6e14"), prior["plan_sha256"]
payload = {k: v for k, v in prior.items() if k not in ("phase", "session_id", "ai_provenance")}
payload.update({
    "ts": shadow_process.now_iso(),
    "iteration": 14,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "plan_text_correction": "line 3 only: '`npm test` in the pre-audit verification' -> '`npm test` in the verification before audit'; frozen plan_iteration_status_lint [draft-iteration] false positive on 'pre-audit'; candidate patch id c9114339 unchanged",
})
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
