"""Write the implement gate for the #592 lane merge of main 63bbd5cf (IMPLEMENTATION-merge-63bbd5cf.md).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-592/implement-merge-63bbd5cf-gate.py
human_oversight is ABSENT: an AI Specialist subagent made the merge and the qualification rerun; no human reviewed it.
Adapted from issue-695-ws/implement-merge-df785c35-gate.py and this lane's implement-gate.py; only the inputs,
results and texts changed.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0110-5220fd"
PLAN = ".failsafe/governance/plans/plan-592-node22-toolchain.md"
PLAN_SHA = "e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201"
AUDIT = ".agent/staging/AUDIT_REPORT.md"
AUDIT_SHA = "b61ad823a7db32f75d5c97105a54d7664d24eb16c2bf2863a393fa3f1d834a78"
REPORT = ".failsafe/governance/evidence/issue-592/IMPLEMENTATION-merge-63bbd5cf.md"
MAIN = "63bbd5cf6addd0bd3dd7eb98a520fb44707f0e0d"
MERGE = "99a0371090ceebd6fc32541876d1fa65e69489ca"
LANE_FILES = [
    ".nvmrc",
    "FailSafe/extension/.nvmrc",
    "FailSafe/extension/README.md",
    "FailSafe/extension/scripts/package-target.cjs",
    "FailSafe/extension/scripts/run-node-tests.cjs",
    "FailSafe/extension/src/test/scripts/nodeToolchainParity.test.cjs",
    "FailSafe/extension/src/test/scripts/nodeVersionPreload.cjs",
    "FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs",
]
PRE_MERGE = "d3d7c1ce4af3d262292e06266c2d1e162394587e"

TEST_GATE = (
    "merged tree 99a03710 on Node v22.24.0 / npm 10.9.9 (verified zip 4263b6f7): npm ci rc 0, lock unchanged; "
    "compile rc 0; lint 0 errors 148 warnings; #592 guard and parity tests 7/7; real Node 20.18.1 refused "
    "(unsupported-packaging-node, exit 1, no VSIX); test:node 1494 tests, 1479 pass, 3 fail, 12 skipped "
    "(containmentMatrix read/write 0xC0000409 under Node 22.24.0, pass 142/142 under Node 24.19.0, pre-existing "
    "and unchanged; trustedExecutable T7 flake, 9/9 standalone); see the report for the Node 24.19.0 run; "
    "npm test (extension host) NOT RUN: VS Code update mutex")


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: staged audit report is not the iteration 1 PASS report")
    if git("rev-parse", f"{MERGE}^2") != MAIN or git("rev-parse", f"{MERGE}^1") != PRE_MERGE:
        sys.exit("refused: the merge commit does not join the lane head and main 63bbd5cf")
    if git("merge-base", "--is-ancestor", MERGE, "HEAD") != "":
        sys.exit("refused: HEAD does not descend from the merge")
    diff = git("diff", "--name-only", MAIN, MERGE, "--", "FailSafe", ".github", ".nvmrc").split("\n")
    if sorted(diff) != sorted(LANE_FILES):
        sys.exit("refused: FailSafe/.github/.nvmrc diff against main is not the lane's files")
    for path in LANE_FILES:
        if git("rev-parse", f"{MERGE}:{path}") != git("rev-parse", f"{PRE_MERGE}:{path}"):
            sys.exit(f"refused: {path} changed in the merge")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": LANE_FILES, "commits": ["737f878a", "f585f0c0", MERGE[:8]],
        "test_summary": {
            "command": "plan-592 qualification rerun on the merged tree (guard tests, Node 20 negative, test:node)",
            "passed": 1479, "failed": 3, "skipped": 12, "full_gate": TEST_GATE},
        "toolchain": {"node": "v22.24.0", "npm": "10.9.9", "os": "Windows 11 Pro 10.0.26300"},
        "source_revision": MERGE, "merged_main": MAIN, "pre_merge_head": PRE_MERGE,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "deviations": ("none new: the merge of main 63bbd5cf is owner authorization 13 (and 12); lane ledger "
                       "#1153-#1156 re-chained as #1194-#1197; no Shadow Genome entry; lane files byte-identical"),
        "delivery_status": "implemented (merge and qualification rerun); seal #1197 does not carry over; "
                           "not sealed, pushed or merged; LD9 platform acceptance pending (#592 stays open)",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
