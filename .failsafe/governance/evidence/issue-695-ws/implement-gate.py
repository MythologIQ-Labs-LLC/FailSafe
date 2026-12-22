"""Write the implement gate for plan-695-ws-8-23-2-lockfile.md (iteration 3, ws 8.23.4).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-695-ws/implement-gate.py

human_oversight is ABSENT: the AI Specialist implemented and qualified this; no human
reviewed it. Owner authorizations 8 and 9 cover the audit and seal gates only, not this gate.
"""
import hashlib
import os
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0245-195c06"
PLAN = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
PLAN_SHA = "fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2"
REPORT = ".failsafe/governance/evidence/issue-695-ws/IMPLEMENTATION.md"
AUDIT = ".failsafe/governance/evidence/issue-695-ws/AUDIT-PLAN-iter3.md"
AUDIT_SHA = "dbab8ee4b38e8b41e85715f4ae9ad36906fb6e1b853814ff27699696bd57f291"
CODE_HEAD = "240c9e43"
RED_HEAD = "94ce4887"


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def build_payload() -> dict:
    return {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": ["FailSafe/extension/package-lock.json"],
        "commits": [RED_HEAD, CODE_HEAD],
        "test_summary": {
            "command": ("npx mocha --exit (ten LD10 suites); npx playwright test "
                        "websocket-origin.spec.ts ws-broadcasts.spec.ts --workers=1"),
            "passed": 104, "failed": 0, "skipped": 0,
            "full_gate": TEST_GATE},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "lock_blob": "3393021f7b57b18570419eb6acf38df91f9ef3ea",
        "package_json_blob": "58dbcd373e02a414c2bd15554ef13f10a0d736a9",
        "shipped_bundle": BUNDLE,
        "deviations": DEVIATIONS,
        "source_revision": CODE_HEAD, "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "delivery_status": "implemented; not sealed, pushed or merged",
    }


TEST_GATE = ("mocha ten LD10 suites 85 passing 0 failing (--exit); Playwright websocket-origin 3 + "
             "ws-broadcasts 16 = 19 passed on preinstalled chromium_headless_shell-1208; no process left; "
             "test:node 1610 tests, 1598 pass, 0 fail, 12 skipped; dependencyFloor 7/7; compile rc 0; "
             "lint 0 errors 148 warnings; npm ci rc 0, lock unchanged, ws@8.23.4 root + deduped under jsdom; "
             "npm audit --omit=dev 0; full 22 -> 21 (ws only); validate-vsix PASS; "
             "npm test (extension host) NOT RUN: 'Code is currently being updated' (VS Code installer "
             "held the update mutex)")
BUNDLE = ("main.js 2908666c -> 6360d781, only dist file of 151 to differ; sectiondiff 6 sections, all "
          "node_modules/ws/lib; maxPendingAutoPongs 0 -> 5; host VSIX main.js 6360d781, no node_modules/ws")
DEVIATIONS = ("Phase 1 step 3: origin/main moved to 12666aee (#753, #502; same lock blob 1a4727fc); not "
              "merged because the merge conflicts in META_LEDGER and other governance files and would "
              "re-chain the ledger; Q4 rerun owed after the merge. current_phase_plan_path refuses a "
              "non-phase branch, plan path passed explicitly.")


def main() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: audit report is not the PASS report")
    if os.path.exists(f".qor/gates/{SID}/implement.json"):
        sys.exit("refused: an implement gate already exists for this session")
    payload = build_payload()
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest)
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
