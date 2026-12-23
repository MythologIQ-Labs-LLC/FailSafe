"""Write the implement gate for the #528 B224 lane second merge, of main 8397e792 (IMPLEMENTATION-merge-8397e792.md).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-528-b224/implement-merge-8397e792-gate.py
human_oversight is ABSENT: an AI Specialist subagent made the merge and the qualification rerun; no human reviewed it.
Adapted from implement-merge-a5cbf1a9-gate.py; only the inputs, results and texts changed.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0233-5953d6"
PLAN = ".failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md"
PLAN_SHA = "c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d"
AUDIT = ".agent/staging/AUDIT_REPORT.md"
AUDIT_SHA = "baa047a42f451185abfb1842fbf7a8c94cd00e70999590591847041234aaeffd"
REPORT = ".failsafe/governance/evidence/issue-528-b224/IMPLEMENTATION-merge-8397e792.md"
MAIN = "8397e7926637f6800d1024e035fb5bf9597921b7"
MERGE = "0d22051ea9218df3577803e01ad2b7d103f40118"
PRE_MERGE = "17359ac2d108a0307a753f8b5cf517ec19220763"
LANE_FILES = [
    "FailSafe/extension/src/shared/fileLock/crossProcessLock.ts",
    "FailSafe/extension/src/shared/fileLock/lockOwnership.ts",
    "FailSafe/extension/src/shared/fileLock/staleLockReap.ts",
    "FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts",
    "FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts",
    "FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts",
    "FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts",
    "FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts",
    "FailSafe/extension/src/test/shared/risk-store/riskStoreChild.ts",
    "FailSafe/extension/src/test/shared/risk-store/staleRecoveryGates.ts",
]
UNION_FILES = ["FailSafe/extension/CHANGELOG.md"]

TEST_GATE = (
    "merged tree 0d22051e on Node v24.19.0 / npm 11.17.0: compile, build:package rc 0 (npm ci not repeated, lock "
    "unchanged by main); lint 0 errors 148 warnings; plan mocha command 30/30; regression set 131 pass, 1 pending, "
    "1 fail (RiskStore T19 (b), pre-existing open #528 item, fails on main and at 6e5cdae9); P10 model rc 0; "
    "test:node 1634 tests, 1622 pass, 0 fail, 12 skipped; npm test ran once: 6426 passing, 31 pending, "
    "1 failing (RiskStore T19 (b)), architecture-index 21 passing; overall rc 1")


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: staged audit report is not the iteration 4 PASS report")
    if git("rev-parse", f"{MERGE}^2") != MAIN or git("rev-parse", f"{MERGE}^1") != PRE_MERGE:
        sys.exit("refused: the merge commit does not join the lane head 17359ac2 and main 8397e792")
    if git("merge-base", "--is-ancestor", MERGE, "HEAD") != "":
        sys.exit("refused: HEAD does not descend from the merge")
    diff = git("diff", "--name-only", MAIN, MERGE, "--", "FailSafe", ".github").split("\n")
    if sorted(diff) != sorted(LANE_FILES + UNION_FILES):
        sys.exit("refused: FailSafe/.github diff against main is not the lane's files")
    for path in LANE_FILES:
        if git("rev-parse", f"{MERGE}:{path}") != git("rev-parse", f"{PRE_MERGE}:{path}"):
            sys.exit(f"refused: {path} changed in the merge")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": LANE_FILES, "commits": ["6e5cdae9", "002957a3", "537c921a", MERGE[:8]],
        "test_summary": {
            "command": "plan-528 qualification rerun on the merged tree (plan mocha command, regression set, "
                       "P10 model, lint, test:node, npm test)",
            "passed": 30, "failed": 0, "skipped": 0, "full_gate": TEST_GATE},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "source_revision": MERGE, "merged_main": MAIN, "pre_merge_head": PRE_MERGE,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "deviations": ("none new: the second merge, of main 8397e792, is owner authorization 12 and REDACTION.md section 7; "
                       "lane ledger #1200-#1210 re-chained as #1215-#1225 and Shadow Genome #426-#428 as #429-#431; "
                       "seal #1210 (now #1225) does not carry over; lane source and test files byte-identical; "
                       "CHANGELOG [Unreleased] Fixed union with #505, #759 and #760"),
        "delivery_status": "implemented (merge and qualification rerun); not sealed, pushed or merged; "
                           "RiskStore T19 (b) open #528 acceptance item; Linux (Q1) not claimed",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
