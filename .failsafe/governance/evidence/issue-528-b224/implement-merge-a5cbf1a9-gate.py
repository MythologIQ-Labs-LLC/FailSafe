"""Write the implement gate for the #528 B224 lane merge of main a5cbf1a9 (IMPLEMENTATION-merge-a5cbf1a9.md).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-528-b224/implement-merge-a5cbf1a9-gate.py
human_oversight is ABSENT: an AI Specialist subagent made the merge and the qualification rerun; no human reviewed it.
Adapted from issue-592/implement-merge-63bbd5cf-gate.py; only the inputs, results and texts changed.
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
REPORT = ".failsafe/governance/evidence/issue-528-b224/IMPLEMENTATION-merge-a5cbf1a9.md"
MAIN = "a5cbf1a9fb0c62af72258e4a431efc675ed02742"
MERGE = "537c921a7360146a785f943622c7510219d0486f"
PRE_MERGE = "11f432cf668941c5c7b41bef9bf78431425b3c0f"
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
    "merged tree 537c921a on Node v24.19.0 / npm 11.17.0: npm ci, compile, build:package rc 0, lock unchanged; "
    "lint 0 errors 148 warnings; plan mocha command 30/30; regression set 131 pass, 1 pending, 1 fail "
    "(RiskStore T19 (b), pre-existing open #528 item, fails on main and at 6e5cdae9); P10 model rc 0; "
    "test:node 1634 tests, 1622 pass, 0 fail, 12 skipped; npm test ran once: 6362 passing, 29 pending, "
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
        sys.exit("refused: the merge commit does not join the lane head and main a5cbf1a9")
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
        "files_touched": LANE_FILES, "commits": ["6e5cdae9", "002957a3", MERGE[:8]],
        "test_summary": {
            "command": "plan-528 qualification rerun on the merged tree (plan mocha command, regression set, "
                       "P10 model, lint, test:node, npm test)",
            "passed": 30, "failed": 0, "skipped": 0, "full_gate": TEST_GATE},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "source_revision": MERGE, "merged_main": MAIN, "pre_merge_head": PRE_MERGE,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "deviations": ("none new: the merge of main a5cbf1a9 is owner authorization 12 and REDACTION.md section 7; "
                       "lane ledger #1153-#1161 re-chained as #1200-#1208 and Shadow Genome #421-#423 as #426-#428; "
                       "lane source and test files byte-identical; CHANGELOG [Unreleased] Fixed union with #505"),
        "delivery_status": "implemented (merge and qualification rerun); not sealed, pushed or merged; "
                           "RiskStore T19 (b) open #528 acceptance item; Linux (Q1) not claimed",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
