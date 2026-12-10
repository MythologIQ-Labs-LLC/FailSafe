"""Write the plan gate for plan-723 iteration 14 (answers the #474 C4 regression found by the stopped iteration-13 implement) in session 2026-12-10T0824-811214.

The iteration-13 plan gate payload of this session is the template. New candidate patch (option A delta). human_oversight absent (accurate).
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
    "iteration": 14,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "answers_audit": "none: iteration 14 answers an implement finding, not an audit (audit #1192 PASS on iteration 13)",
    "answers_finding": "stopped iteration-13 implement (red c20792b5, green b32c621d; no implement gate or ledger entry): npm test default config failed the unchanged #474 C4 conformance check (capability-conformance.test.ts:83, github-checks-command.ts recorder after the withProgress anchor). Option A: the recorder returns to the publishAdvisory orchestrator; conformance row unchanged. Plan-text corrections: red-step prediction, npm test in pre-audit verification, D6 ledger sequence (PLAN #1193 from GATE #1192), intent lock re-capture, g4RepoIntegrity observation",
    "stopped_implement_commits": ["c20792b5 (red)", "b32c621d (green, iteration-13 candidate, patch id e940afa14248e537851049ab4e21dc889cb6dc70)"],
    "delta_patch_sha256": "4282c8f471f99f695d4529540ff08677e55e19bff7235d04adc65bc4027ff7db",
    "delta_patch_id": "33451023e10d1b06dd222cf0992a911f8312da8b",
    "delta_patch_location": ".failsafe/local/723-iter14/delta-from-b32c621d.patch (ignored; not committed)",
    "e2e_token_authorization": {"path": E + "OWNER-E2E-TOKEN-AUTHORIZATION.md", "sha256": sha(E + "OWNER-E2E-TOKEN-AUTHORIZATION.md")},
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "candidate_patch_sha256": "ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c",
    "supersedes_candidate_patch_sha256": "90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c",
    "candidate_patch_location": ".failsafe/local/723-iter14/candidate.patch (ignored; not committed)",
    "candidate_patch_id": "c9114339f64fd376d61be5a0ec28b71311404603",
    "supersedes_candidate_patch_id": "e940afa14248e537851049ab4e21dc889cb6dc70",
    "x2_difference_set_sha256": "1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e",
    "evidence_scripts_sha256": {n: sha(E + n) for n in ("razor11-measure.cjs", "razor11-equivalence.cjs", "razor11-test-inventory.cjs")},
    "architecture_plan_sha256": sha("docs/ARCHITECTURE_PLAN.md"),
})
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
