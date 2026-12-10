"""Write the plan gate for plan-723 iteration 7 (owner execute bit) in a fresh session.

Usage (repository root): python .failsafe/governance/evidence/issue-723/plan-iter7-gate.py <session_id>
The iteration-6 plan gate payload is the template; only the fields this iteration changes are replaced.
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
PRIOR = ".qor/gates/2026-12-03T1651-b6fe26/plan-iter6.json"
os.environ.setdefault("QOR_SKILL_ACTIVE", "plan")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
text = open(P, "rb").read().replace(b"\r\n", b"\n")
plan = text.decode("utf-8")
prior = json.load(open(PRIOR, encoding="utf-8"))
payload = {k: v for k, v in prior.items() if k not in ("phase", "session_id", "ai_provenance")}
payload.update({
    "ts": shadow_process.now_iso(),
    "phases": [m.group(1).strip() for m in re.finditer(r"^## Phase \d+(?: \([^)]*\))?: (.+)$", plan, re.M)],
    "owner_items": prior["owner_items"] + [
        "O4 whether receipt candidate d5dccdf4 is required for #723 release acceptance (excluded from this cycle; not rejected, implemented or resolved)"],
    "iteration": 7,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "main_revision": "17453f72",
    "plan_sha256": hashlib.sha256(text).hexdigest(),
    "supersedes_plan_sha256": prior["plan_sha256"],
    "answers_audit": "none (post-seal amendment after #1148); answers Codex P2 4794400631 on 0c335c92",
    "branch_head": subprocess.check_output(["git", "rev-parse", "--short=8", "HEAD"], text=True).strip(),
    "excluded_candidates": ["d5dccdf4a862627564faa056a42c146067267899 (create-only receipt; separate candidate, exclusion is not rejection, implementation or resolution)"],
    "carried_commits": ["a1105538 (fix)", "4023f132 (M5 test)"],
})
payload["boundaries"]["exclusions"] = prior["boundaries"]["exclusions"] + [
    "receipt candidate d5dccdf4 excluded (owner direction 2026-12-09); separate candidate, not rejected, implemented or resolved (O4)",
    "staging commits 87c18f73, 3b2eb15d, 1c3909cc, 3838517d, 504d9ecc not taken"]
for touch in payload["feature_inventory_touches"]:
    if touch["test_path"].endswith("governedCommitManifestMode.realGit.test.ts"):
        touch["test_descriptor"] += "; (iteration 7) the observed mode follows the owner execute bit only (M5 POSIX, M6 every platform)"
payload["ci_commands"] = prior["ci_commands"] + [
    "npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js"]
m = ai_provenance.build_manifest("plan", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(SID, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=SID, ai_provenance=m), payload["plan_sha256"])
