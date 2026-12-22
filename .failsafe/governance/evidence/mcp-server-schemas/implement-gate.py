"""Write the implement gate for plan-mcp-ignore-server-schemas.md (repository root, no arguments)."""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T2015-14a6f8"
PLAN = ".failsafe/governance/plans/plan-mcp-ignore-server-schemas.md"
PLAN_SHA = "da735e2e84d4491950f768b0c06863ed3fd79c1bc2200da5ce1693cce8996776"
REPORT = ".failsafe/governance/evidence/mcp-server-schemas/IMPLEMENTATION.md"
BASE, CANDIDATE = "82f7db59", "0b388156"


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
    "test_summary": {"passed": 58, "failed": 0, "skipped": 0,
                     "command": "npx mocha --ui tdd --exit (the four suites in the plan) (FailSafe/extension)"},
    "source_revision": git("rev-parse", "HEAD"), "audited_source_revision": git("rev-parse", CANDIDATE),
    "plan_sha256": PLAN_SHA, "report_path": REPORT, "report_content_hash": sha(REPORT),
    "delivery_status": "implemented before the audit; not sealed or merged",
}
manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=manifest))
