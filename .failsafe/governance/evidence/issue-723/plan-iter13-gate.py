"""Write the plan gate for plan-723 iteration 13 (answers audit #1190 VETO V1, D6 only) in session 2026-12-10T0824-811214.

The iteration-12 plan gate payload of this session is the template. Candidate patch unchanged. human_oversight absent (accurate).
"""
import hashlib
import json
import os
import re
import subprocess

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
PRIOR = ".qor/gates/2026-12-10T0824-811214/plan.json"
P = ".failsafe/governance/plans/plan-723-publication-scope.md"
E = ".failsafe/governance/evidence/issue-723/"
os.environ.setdefault("QOR_SKILL_ACTIVE", "plan")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


text = open(P, "rb").read().replace(b"\r\n", b"\n")
plan = text.decode("utf-8")
prior = json.load(open(PRIOR, encoding="utf-8"))
payload = {k: v for k, v in prior.items() if k not in ("phase", "session_id", "ai_provenance")}
payload.update({
    "ts": shadow_process.now_iso(),
    "phases": [m.group(1).strip() for m in re.finditer(r"^## Phase \d+(?: \([^)]*\))?: (.+)$", plan, re.M)],
    "owner_items": [
        "O1 held: single-parent publication policy accepted with boundaries (ledger #1186)",
        "O2 open: owner GO, installed Windows VS Code/Dev Container acceptance (step 4 PENDING), #705 credential separation",
        "O3 held: least-privilege consent A2 + B-B + C1 + D1 (ledger #1186)",
        "O4 held: d5dccdf4 excluded from #723 release scope (not rejection, implementation or resolution)",
    ],
    "iteration": 13,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "answers_audit": "#1190 VETO V1 (D6: no specific override authorization or iteration named; each override gate must cite an owner authorization whose verbatim text names that gate, else human_oversight recorded truthfully; ledger sequence corrected); notes N1, N3 as wording corrections; candidate patch unchanged",
    "e2e_token_authorization": {"path": E + "OWNER-E2E-TOKEN-AUTHORIZATION.md", "sha256": sha(E + "OWNER-E2E-TOKEN-AUTHORIZATION.md")},
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "candidate_patch_sha256": "90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c",
    "candidate_patch_location": ".failsafe/local/723-iter11/candidate.patch (ignored; not committed)",
    "candidate_patch_id": "e940afa14248e537851049ab4e21dc889cb6dc70",
    "x2_difference_set_sha256": "1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e",
    "evidence_scripts_sha256": {n: sha(E + n) for n in ("razor11-measure.cjs", "razor11-equivalence.cjs", "razor11-test-inventory.cjs")},
    "architecture_plan_sha256": sha("docs/ARCHITECTURE_PLAN.md"),
})
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
