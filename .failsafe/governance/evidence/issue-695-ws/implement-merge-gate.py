"""Write the implement gate for the #695 ws lane merge of main 12666aee (IMPLEMENTATION-merge-12666aee.md).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-695-ws/implement-merge-gate.py
human_oversight is ABSENT: the AI Specialist made the merge and the Q4 rerun; no human reviewed it.
Adapted from .failsafe/governance/evidence/issue-748/implement-merge-gate.py.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0245-195c06"
PLAN = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
PLAN_SHA = "fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2"
AUDIT = ".agent/staging/AUDIT_REPORT.md"
AUDIT_SHA = "dbab8ee4b38e8b41e85715f4ae9ad36906fb6e1b853814ff27699696bd57f291"
REPORT = ".failsafe/governance/evidence/issue-695-ws/IMPLEMENTATION-merge-12666aee.md"
MAIN = "12666aee1b56a3500bb7e522634a91546420b132"
MERGE = "666332ef977b5c2ceecc38531777ad6fb8d9b12a"
LOCK = "FailSafe/extension/package-lock.json"
LOCK_BLOB = "3393021f7b57b18570419eb6acf38df91f9ef3ea"
PKG_BLOB = "58dbcd373e02a414c2bd15554ef13f10a0d736a9"

TEST_GATE = ("Q4 rerun on merged tree 666332ef: npm ci rc 0, lock unchanged, ws@8.23.4 root + deduped under "
             "jsdom; compile rc 0; lint 0 errors 148 warnings; dependencyFloor 7/7; test:node 1627 tests, "
             "1615 pass, 0 fail, 12 skipped; mocha ten LD10 suites 85 passing 0 failing (--exit); Playwright "
             "websocket-origin 3 + ws-broadcasts 16 = 19 passed on preinstalled chromium_headless_shell-1208; "
             "npm audit --omit=dev 0, full 21 (no ws); validate-vsix PASS; npm test (extension host) NOT RUN: "
             "'Code is currently being updated' (VS Code update mutex held), one attempt")
BUNDLE = ("main.js main 12666aee 2908666c -> merged 6360d781, only dist file of 151 to differ; sectiondiff 6 "
          "sections, all node_modules/ws/lib; maxPendingAutoPongs 0 -> 5; host VSIX 143 dist files equal the build")


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: staged audit report is not the iteration 3 PASS report")
    if git("rev-parse", "HEAD^2") != MAIN or git("rev-parse", "HEAD") != MERGE:
        sys.exit("refused: HEAD is not the merge of main 12666aee")
    if git("rev-parse", f"HEAD:{LOCK}") != LOCK_BLOB:
        sys.exit("refused: lock blob changed")
    if git("rev-parse", "HEAD:FailSafe/extension/package.json") != PKG_BLOB:
        sys.exit("refused: package.json blob changed")
    if git("diff", "--name-only", MAIN, "HEAD", "--", "FailSafe", ".github") != LOCK:
        sys.exit("refused: FailSafe/.github diff against main is not the lock alone")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": [LOCK], "commits": ["240c9e43", MERGE[:8]],
        "test_summary": {
            "command": "plan-695 Q4: Phase 1 checks 3-5 and Phase 2 steps 1-7 on the merged tree",
            "passed": 1615 + 85 + 19, "failed": 0, "skipped": 12, "full_gate": TEST_GATE},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "lock_blob": LOCK_BLOB, "package_json_blob": PKG_BLOB, "shipped_bundle": BUNDLE,
        "source_revision": MERGE, "merged_main": MAIN,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "deviations": ("Phase 1 step 3 merge made after the lock edit 240c9e43, not before; main's lock blob "
                       "1a4727fc equals d06c666b's so the lock blob 3393021f is the same either way; lane ledger "
                       "#1153-#1163 re-chained as #1161-#1171, Failure Entry #421 as #423"),
        "delivery_status": "implemented (merge and Q4 rerun); minimatch seal #1165 does not carry over; not sealed, pushed or merged",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
