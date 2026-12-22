"""Write the implement gate for plan-748-setup-node-7-2-0.md (no-source IMPLEMENT record).

Usage (repository root):
    python .failsafe/governance/evidence/issue-748/implement-gate.py
human_oversight is ABSENT: the implement phase has no owner oversight decision.
"""
import hashlib
import os
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0026-e7c5e0"
PLAN = ".failsafe/governance/plans/plan-748-setup-node-7-2-0.md"
PLAN_SHA = "37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638"
REPORT = ".failsafe/governance/evidence/issue-748/IMPLEMENTATION.md"
CANDIDATE = "d16627498f4b2e341c2a37e8c1851c25ce6a74b4"
MAIN = "d06c666b10ce622ed25868aa3f9b84aa025233fc"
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


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if git("diff", CANDIDATE, "HEAD", "--", ".github"):
        sys.exit("refused: .github differs from the Dependabot candidate")
    if git("diff", MAIN, "HEAD", "--", "FailSafe"):
        sys.exit("refused: FailSafe/ differs from main")
    if os.path.exists(f".qor/gates/{SID}/implement.json"):
        sys.exit("refused: an implement gate already exists for this session")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "files_touched": WORKFLOWS,
        "commits": [CANDIDATE[:8], git("rev-parse", "--short=8", "HEAD")],
        "test_summary": {
            "passed": 1597, "failed": 1, "skipped": 12,
            "command": "npm run test:node (FailSafe/extension, after npm ci, compile and build:package)",
            "test_node": "1610 tests, 1597 pass, 1 fail host-environmental (trustedExecutable.adversarial T7: real gh probe exceeds PROBE_TIMEOUT_MS 5000 on this host; planted-gh assertions pass), 12 skipped",
            "actionlint": "1.7.12 (exe 54ca21be...) -shellcheck= -pyflakes= exit 0 on the seven files and on all 11 workflows",
            "pro_retirement": "4/4",
            "host": "Windows 11; Node v24.19.0; npm 11.17.0; Python 3.11.9; qor-logic 0.176.1",
        },
        "source_revision": git("rev-parse", "HEAD"),
        "audited_source_revision": "48615380d529ebfc029efd28d2a2111377196aaa",
        "candidate": CANDIDATE, "merged_main": MAIN,
        "plan_sha256": PLAN_SHA,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "pin_identity": "gh api: tag v7.2.0 -> commit 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce; release immutable, published 2026-12-02T02:48:31Z; commit verified valid; on upstream main (behind_by 0)",
        "plan_deviation": "main d06c666b merged (merge commit, no rebase) on the coordinator's instruction although plan non_goals list merging onto current main; FailSafe/ package files only; re-check under the seal (audit merge-time condition 4)",
        "delivery_status": "implemented (no-source record); not sealed, pushed or merged",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
