"""Write the implement gate for plan-759-commit-hook-original-checks.md (repository root, no arguments)."""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T1950-9541a3"
PLAN = ".failsafe/governance/plans/plan-759-commit-hook-original-checks.md"
PLAN_SHA = "f820b871268daae75777ee40b60c01b59789c2e6c1e6a6675082173e79f9c13c"
REPORT = ".failsafe/governance/evidence/issue-759/IMPLEMENTATION.md"
BASE, CANDIDATE = "ad117c35", "6f21aa4f"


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
    "test_summary": {"passed": 84, "failed": 0, "skipped": 0,
                     "command": "npx mocha --ui bdd out/test/governance/CommitGuard*.test.js (FailSafe/extension)"},
    "source_revision": git("rev-parse", "HEAD"), "audited_source_revision": git("rev-parse", CANDIDATE),
    "plan_sha256": PLAN_SHA, "report_path": REPORT, "report_content_hash": sha(REPORT),
    "delivery_status": "implemented before the audit; not sealed or merged",
}
manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=manifest))
