"""Write the implement gate for the #528 T19 (b) lane merge of main 93b1ee9b (IMPLEMENTATION-merge-93b1ee9b.md).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-528-t19b/implement-merge-93b1ee9b-gate.py
human_oversight is ABSENT: an AI Specialist subagent made the merge and the qualification rerun; no human reviewed it.
Adapted from issue-528-b224/implement-merge-8397e792-gate.py; only the inputs, results and texts changed.
Hashes are of files with line endings normalized to LF.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-23T2214-6ed85b"
PLAN = ".failsafe/governance/plans/plan-528-t19b-dangling-symlink.md"
PLAN_SHA = "2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787"
AUDIT = ".agent/staging/AUDIT_REPORT.md"
AUDIT_SHA = "1ca90de9715cb749b7e1d84c9c67b3d1933e55efbf7b11bdb5cc51bbb4b2c5bd"
EVID = ".failsafe/governance/evidence/issue-528-t19b"
REPORT = f"{EVID}/IMPLEMENTATION-merge-93b1ee9b.md"
GREEN = f"{EVID}/impl-merge-93b1ee9b/green-riskDocument-copy-RiskStore.txt"
MAIN = "93b1ee9b9f9c7594832cb42ccf082894bd39b9af"
MERGE = "26895604692ba89232c0b120a5eaed5a0435bcc6"
PRE_MERGE = "98743db18b58cd79e469cee29822ceb233f78ffc"
LANE_FILES = [
    "FailSafe/extension/CHANGELOG.md",
    "FailSafe/extension/src/shared/risk-store/riskDocument.ts",
    "FailSafe/extension/src/test/shared/risk-store/riskDocument.copy.test.ts",
]

TEST_GATE = (
    "merged tree 26895604 on Node v24.19.0 / npm 11.17.0: npm ci (glob 15.0.7 lock from main) and build:package rc 0; "
    "lint 0 errors 145 warnings; riskDocument.copy (U1-U7) and RiskStore suites 42 passing, 0 failing, T19 (b) passes; "
    "test:node 1692 tests, 1680 pass, 0 fail, 12 skipped; npm test ran once: 6593 passing, 33 pending, 3 failing "
    "(B257 L3 outcome checkpoints audit-stream rows, fail alone with local date != UTC date and pass with TZ=UTC; "
    "files unchanged since 0debfad1), T19 (b) passes, architecture-index 21 passing; overall rc 1")


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: staged audit report is not the iteration 2 PASS report")
    if git("rev-parse", f"{MERGE}^2") != MAIN or git("rev-parse", f"{MERGE}^1") != PRE_MERGE:
        sys.exit("refused: the merge commit does not join the lane head 98743db1 and main 93b1ee9b")
    if git("merge-base", "--is-ancestor", MERGE, "HEAD") != "":
        sys.exit("refused: HEAD does not descend from the merge")
    diff = git("diff", "--name-only", MAIN, MERGE, "--", "FailSafe", ".github").split("\n")
    if sorted(diff) != sorted(LANE_FILES):
        sys.exit("refused: FailSafe/.github diff against main is not the lane's files")
    for path in LANE_FILES:
        if git("rev-parse", f"{MERGE}:{path}") != git("rev-parse", f"{PRE_MERGE}:{path}"):
            sys.exit(f"refused: {path} changed in the merge")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": LANE_FILES, "commits": ["c2fae477", "796c8ad5", "a47339ea", MERGE[:8]],
        "test_summary": {
            "command": "mocha riskDocument.copy.test.js (U1-U7, 7) and RiskStore.test.js (35) on the merged tree; "
                       "lint, test:node, npm test",
            "passed": 42, "failed": 0, "skipped": 0, "full_gate": TEST_GATE},
        "green_evidence": {"path": GREEN, "sha256": lf_sha(GREEN)},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "source_revision": MERGE, "merged_main": MAIN, "pre_merge_head": PRE_MERGE,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "deviations": ("none new: merge of main 93b1ee9b (PR #770, #695 glob 15.0.7) with --no-ff; lane ledger "
                       "#1297-#1302 re-chained as #1303-#1308 and Shadow Genome #454 as #455; seal #1302 (now #1308) "
                       "does not carry over; lane source, test and CHANGELOG files byte-identical to 98743db1"),
        "delivery_status": "implemented (merge and qualification rerun); not sealed, pushed or merged",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
