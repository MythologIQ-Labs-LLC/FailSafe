"""Write the implement gate for the PR #748 merge of main 12666aee (IMPLEMENTATION-merge-12666aee.md).

Usage (repository root):
    python .failsafe/governance/evidence/issue-748/implement-merge-gate.py
human_oversight is ABSENT: the implement phase has no owner oversight decision.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0026-e7c5e0"
PLAN = ".failsafe/governance/plans/plan-748-setup-node-7-2-0.md"
PLAN_SHA = "37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638"
REPORT = ".failsafe/governance/evidence/issue-748/IMPLEMENTATION-merge-12666aee.md"
CANDIDATE = "d16627498f4b2e341c2a37e8c1851c25ce6a74b4"
MAIN = "12666aee1b56a3500bb7e522634a91546420b132"
MERGE = "bac6ec53db5dad84dda3e5e9ff27e75ad343ae49"
GITHUB_DIFF_SHA = "45161557f4d087c8cdee45c87b5dbf694165e7a50c5e10083e34eaf2c2ff1b06"
WORKFLOWS = [
    ".github/workflows/cross-platform-compile.yml",
    ".github/workflows/native-vsix-qualification.yml",
    ".github/workflows/pr-full-test.yml",
    ".github/workflows/release.yml",
    ".github/workflows/repo-standards-enforcement.yml",
    ".github/workflows/voice-pack-candidate.yml",
    ".github/workflows/vsix-proprietary-guardrails.yml",
]


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def git_bytes(*args: str) -> bytes:
    return subprocess.check_output(["git", *args])


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if git("rev-parse", "HEAD") != MERGE:
        sys.exit("refused: HEAD is not the merge commit")
    if git("diff", CANDIDATE, "HEAD", "--", ".github"):
        sys.exit("refused: .github differs from the Dependabot candidate")
    if hashlib.sha256(git_bytes("diff", MAIN, "HEAD", "--", ".github")).hexdigest() != GITHUB_DIFF_SHA:
        sys.exit("refused: .github diff against main changed")
    if git("rev-parse", "HEAD:FailSafe") != git("rev-parse", f"{MAIN}:FailSafe"):
        sys.exit("refused: FailSafe/ differs from main")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "files_touched": WORKFLOWS,
        "commits": [CANDIDATE[:8], MERGE[:8]],
        "test_summary": {
            "passed": 1613, "failed": 2, "skipped": 12,
            "command": "npm run test:node (FailSafe/extension) on the merged tree",
            "test_node": "1627 tests, 1613 pass, 2 fail, 12 skipped: FAIL, not a pass. Both failures safeGitTimeout.test.cjs T9 (d) precondition and T9 (d) live check (git not exited within 1500 ms under full-run load); the file alone 7/7 pass. FailSafe/ equals main; unrelated to this lane; disclosed",
            "host": "Windows 11; Node v24.19.0; qor-logic 0.176.1",
        },
        "source_revision": MERGE,
        "audited_source_revision": "48615380d529ebfc029efd28d2a2111377196aaa",
        "candidate": CANDIDATE, "merged_main": MAIN,
        "plan_sha256": PLAN_SHA,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "github_diff_vs_main_sha256": GITHUB_DIFF_SHA,
        "plan_deviation": "UNPLANNED: second main merge (12666aee, merge commit bac6ec53, no rebase) on the coordinator's instruction although plan non_goals list merging onto current main; governance-record conflicts only; lane ledger #1153-#1156 re-chained as #1161-#1164; re-check under the re-seal",
        "delivery_status": "implemented (no-source merge record); #1164 seal does not carry over; not sealed, pushed or merged",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
