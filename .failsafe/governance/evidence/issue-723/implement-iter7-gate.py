"""Write the plan-723 iteration-7 implement gate (Phase 6). human_oversight absent (accurate)."""
import hashlib
import os
import subprocess

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-09T2337-54a5f8"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/IMPLEMENTATION-iter7.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
X, T = "FailSafe/extension/src/extension/", "FailSafe/extension/src/test/"
payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": [X + "governedCommitSelectionFiles.ts", T + "extension/governedCommitManifestMode.realGit.test.ts",
                      "docs/architecture/integrations/governed-commit-pr.md", "docs/FEATURE_INDEX.md"],
    "commits": ["d5493aeb", "1ea3e790", "ed258038", "8ad30e41"],
    "test_summary": {
        "red": "1ea3e790 (source = 0c335c92): M1-M4 pass, M5 pending (win32), M6 fail at 645; exit 1",
        "green": "ed258038/8ad30e41: M1-M4, M6 pass, M5 pending; governed-commit suites 64 passing, 1 pending, 0 failing",
        "test_node": "Node 22.24.0: 1476 tests, 1457 pass, 4 fail, 15 skipped; identical on baseline 0c335c92 (containmentMatrix read/write 0xC0000409 on Node 22 win32; T13(g)/LD20 host pip shims)",
        "other": "compile and bundle rc 0; lint 0 errors 148 warnings; FX1003 91/91; citation-parity rc 0",
        "not_run": "npm test (extension host), test:ui; M5 native (POSIX only; owner Linux evidence, exact-head CI)",
    },
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "audited_source_revision": "e6f387a7",
    "plan_sha256": hashlib.sha256(lf(PLAN)).hexdigest(),
    "report_path": REPORT,
    "report_content_hash": hashlib.sha256(lf(REPORT)).hexdigest(),
    "excluded_candidates": ["d5dccdf4 (receipt; separate candidate, exclusion is not rejection, implementation or resolution)"],
    "delivery_status": "implemented on local branch work/723-execbit; not pushed, sealed, merged or released",
}
m = ai_provenance.build_manifest("implement", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m), payload["report_content_hash"])
