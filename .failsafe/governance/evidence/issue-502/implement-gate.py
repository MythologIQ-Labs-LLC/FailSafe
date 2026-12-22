"""Write the implement gate for plan-502-package-target-binding.md (iteration 3, audit PASS #1158).

human_oversight is ABSENT, which the frozen runtime permits for the implement phase: the implementer
is an AI Specialist (Claude) and no human reviewed this implementation. The record of what was built
and verified is IMPLEMENTATION.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=implement QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-502/implement-gate.py
"""
import hashlib
import subprocess
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0013-f1f9ba"
PLAN = ".failsafe/governance/plans/plan-502-package-target-binding.md"
PLAN_SHA = "43064f2624df582bee84ada35988d203eeaf47f980333f26c0336de53e154f0a"
REPORT = ".failsafe/governance/evidence/issue-502/IMPLEMENTATION.md"

plan_sha = hashlib.sha256(Path(PLAN).read_bytes()).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
report_lf = Path(REPORT).read_bytes().replace(b"\r\n", b"\n")

payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": [
        "FailSafe/extension/scripts/vsix-target-binding.cjs",
        "FailSafe/extension/scripts/validate-vsix.cjs",
        "FailSafe/extension/scripts/package-all-targets.cjs",
        "FailSafe/extension/src/test/scripts/vsixTargetBindingFixtures.cjs",
        "FailSafe/extension/src/test/scripts/packageTargetBinding.test.cjs",
        "FailSafe/extension/src/test/scripts/validateVsixTargetBinding.test.cjs",
        "FailSafe/extension/src/test/scripts/packageAllTargetsRuntime.test.ts",
        ".failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs",
        ".failsafe/governance/evidence/issue-502/live-swap.cjs",
        "docs/FEATURE_INDEX.md",
        "docs/ARCHITECTURE_PLAN.md",
    ],
    "commits": ["9fca4b28", "5e5f20fd"],
    "test_summary": {
        "command": ("node --test packageTargetBinding.test.cjs validateVsixTargetBinding.test.cjs; "
                    "node --test repro-502-target-binding.cjs; npm run test:node; npm test; "
                    "npm run test:runner-coverage; npm run lint; validate-vsix.cjs --source-only"),
        "passed": 1615,
        "failed": 0,
        "skipped": 12,
        "full_gate": ("counts are test:node run 2 (1627 tests; run 1 had 1 intermittent G4 fixture failure, "
                      "not reproduced, baseline-clean); focused 17/17; harness 1/5 at 9c70ad92 and 9fca4b28, "
                      "6/6 at 5e5f20fd; LD8 live run exit 0; runner-coverage PASS; lint 0 errors (148 warnings "
                      "= base); source-only exit 0; npm test NOT completed: host VS Code updater mutex held "
                      "(pretest build passed); open for substantiation. See IMPLEMENTATION.md section 6"),
    },
    "source_revision": rev,
    "audited_source_revision": "313957ed",
    "plan_sha256": PLAN_SHA,
    "report_path": REPORT,
    "report_content_hash": hashlib.sha256(report_lf).hexdigest(),
    "delivery_status": "implemented; not sealed, pushed, merged or released",
    "human_oversight_note": "AI Specialist implementation (Claude); no human reviewed it; human_oversight absent",
}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m, skill="implement"))
