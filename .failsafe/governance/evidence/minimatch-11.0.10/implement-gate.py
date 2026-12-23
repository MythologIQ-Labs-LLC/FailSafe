"""Write the implement gate for plan-minimatch-11-0-10-lockfile.md.

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/minimatch-11.0.10/implement-gate.py

human_oversight is ABSENT: the AI Specialist implemented and qualified this; no human
reviewed it. Owner authorization 8 covers the audit and seal gates only, not this gate.
"""
import hashlib
import os
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0127-bae2c3"
PLAN = ".failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md"
PLAN_SHA = "8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae"
REPORT = ".failsafe/governance/evidence/minimatch-11.0.10/IMPLEMENTATION.md"
AUDIT = ".failsafe/governance/evidence/minimatch-11.0.10/AUDIT-PLAN-iter1-r1.md"
AUDIT_SHA = "6b2c4279607000a00afb828430304838b44dd9c651ac6120d97c370bd3256081"
CODE_HEAD = "63f345e2f9ea78a89475c7832c3b709d14017e18"


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def main() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: audit report is not the reissued PASS")
    if os.path.exists(f".qor/gates/{SID}/implement.json"):
        sys.exit("refused: an implement gate already exists for this session")
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": ["FailSafe/extension/package-lock.json"],
        "commits": ["8a883710", "63f345e2"],
        "test_summary": {
            "command": "npm run test:node; node --test src/test/scripts/dependencyFloor.test.cjs",
            "passed": 1598, "failed": 0, "skipped": 12,
            "full_gate": ("test:node 1610 tests, 1598 pass, 0 fail, 12 skipped; dependencyFloor 7/7; "
                          "compile rc 0; lint 0 errors 148 warnings; npm ci rc 0; validate-vsix PASS; "
                          "npm test (extension host) NOT RUN: 'Code is currently being updated' "
                          "(VS Code installer held the update mutex)")},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "lock_blob": "c3deba54a289d5b15d82b3377fa31cc1a78d3db3",
        "shipped_bundle": ("main.js 2908666c and acp-proxy.js af22740b byte-equal to a main d06c666b "
                           "reference; shipped code unchanged (glob 14.0.6 inlines minimatch 11.0.5); "
                           "the shipped extension is not remediated"),
        "source_revision": CODE_HEAD, "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "delivery_status": "implemented; not sealed, pushed or merged",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest)
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
