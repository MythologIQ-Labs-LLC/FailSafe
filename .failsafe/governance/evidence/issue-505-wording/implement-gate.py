"""Write the implement gate for plan-757-editor-save-wording.md (repository root, no arguments)."""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T2349-85362c"
PLAN = ".failsafe/governance/plans/plan-757-editor-save-wording.md"
PLAN_SHA = "59687a1a37ccba05822fb908fc4067883ea3015b39414d78177cb567ce0639ce"
REPORT = ".failsafe/governance/evidence/issue-505-wording/IMPLEMENTATION.md"
BASE, CANDIDATE = "527fb159", "6615d23e"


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
    "test_summary": {"passed": 17, "failed": 0, "skipped": 0,
                     "command": "npx mocha --ui tdd --exit (lessons and AgentConfigInjector suites, with a stand-in for the vscode module) (FailSafe/extension)"},
    "source_revision": git("rev-parse", "HEAD"), "audited_source_revision": git("rev-parse", CANDIDATE),
    "plan_sha256": PLAN_SHA, "report_path": REPORT, "report_content_hash": sha(REPORT),
    "delivery_status": "implemented before the audit; not sealed or merged",
}
manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=manifest))
