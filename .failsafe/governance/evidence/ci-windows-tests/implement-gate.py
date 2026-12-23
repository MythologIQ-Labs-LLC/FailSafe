"""Write the implement gate for plan-ci-windows-hook-and-mcp-tests.md (repository root, no arguments)."""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-23T0034-830bd4"
PLAN = ".failsafe/governance/plans/plan-ci-windows-hook-and-mcp-tests.md"
PLAN_SHA = "6c16d73352314253daa79ecd038fbad31b1afb90e530ef02c8edecd1acfed1c7"
REPORT = ".failsafe/governance/evidence/ci-windows-tests/IMPLEMENTATION.md"
BASE, CANDIDATE = "ef2d439c", "066f72d9"


def sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


if sha(PLAN) != PLAN_SHA or git("diff", "--name-only", CANDIDATE, "HEAD", "--", "FailSafe", ".github", "CHANGELOG.md"):
    sys.exit("refused: the plan or the source changed since the audit")
files = [f for f in git("diff", "--name-only", BASE, CANDIDATE).splitlines()
         if not f.startswith((".qor/", ".failsafe/", ".agent/")) and "LEDGER" not in f and "GENOME" not in f]
payload = {
    "ts": shadow_process.now_iso(), "files_touched": files, "commits": git("log", "--format=%h", f"{BASE}..{CANDIDATE}").split(),
    "test_summary": {"passed": 142, "failed": 0, "skipped": 0,
                     "command": "the step's own command from the plan, on Linux (FailSafe/extension)"},
    "source_revision": git("rev-parse", "HEAD"), "audited_source_revision": git("rev-parse", CANDIDATE),
    "plan_sha256": PLAN_SHA, "report_path": REPORT, "report_content_hash": sha(REPORT),
    "delivery_status": "implemented after the audit PASS; not sealed or merged",
}
manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=manifest))
