"""Write the implement gate for the PR #748 merge of main ca910543 (IMPLEMENTATION-merge-ca910543.md), round 2.

Usage (repository root):
    python .failsafe/governance/evidence/issue-748/implement-merge-ca910543-gate.py
human_oversight is ABSENT: the implement phase has no owner oversight decision.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0026-e7c5e0"
PLAN = ".failsafe/governance/plans/plan-748-setup-node-7-2-0.md"
PLAN_SHA = "37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638"
REPORT = ".failsafe/governance/evidence/issue-748/IMPLEMENTATION-merge-ca910543.md"
CANDIDATE = "d16627498f4b2e341c2a37e8c1851c25ce6a74b4"
MAIN = "ca910543e0c106d2fbe520f567fcd53589352e57"
MERGE = "438b1c663f6b768cca78b5c5725fac208b504e20"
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
            "passed": 1615, "failed": 0, "skipped": 12,
            "command": "npm run compile; npm run test:node (FailSafe/extension) on the merged tree",
            "test_node": "142 suites, 1627 tests, 1615 pass, 0 fail, 12 skipped, rc 0; safeGitTimeout T9 (d) (known load-timing flake, failed in round 1) passed in the full run; npm test not run",
            "actionlint": "v1.7.12 (exe sha256 54ca21be re-verified) -shellcheck= -pyflakes= over 11 workflows: rc 0, no findings",
            "host": "Windows 11; Node v24.19.0; qor-logic 0.176.1",
        },
        "source_revision": MERGE,
        "audited_source_revision": "48615380d529ebfc029efd28d2a2111377196aaa",
        "candidate": CANDIDATE, "merged_main": MAIN,
        "plan_sha256": PLAN_SHA,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "github_diff_vs_main_sha256": GITHUB_DIFF_SHA,
        "plan_deviation": "UNPLANNED: third main merge (ca910543, merge commit 438b1c66, no rebase) on owner authorization 12 although plan non_goals list merging onto current main; governance-record conflicts only; lane ledger #1161-#1166 re-chained as #1171-#1176; re-check under the re-seal",
        "delivery_status": "implemented (no-source merge record); #1176 seal does not carry over; not sealed, pushed or merged",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
