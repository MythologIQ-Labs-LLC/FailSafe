"""Write the plan-723 iteration-10 implement gate (Phase 7, LD19). human_oversight absent (accurate)."""
import hashlib
import os
import subprocess

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0440-c9c1ea"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/IMPLEMENTATION-iter10.md"
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
X = "FailSafe/extension/src/extension/"
payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": [X + "governedCommit.ts", X + "governedCommitStaging.ts",
                      "docs/architecture/integrations/governed-commit-pr.md", "docs/FEATURE_INDEX.md"],
    "commits": ["979822ff", "176edc77", "71c9c75b"],
    "equivalence": "E1 blobs 32c8deaf/bf62daf5 pass; E2a/E2b/E2c pass (diff sha256 ef2edcef); E3 8/8 mutants detected by E1 and E2",
    "razor": "governedCommit.ts 188 (main 209, ff607167 331); commitPushOpenPr 27 (main 58, ff607167 171); governedCommitStaging.ts 189, longest 35, nesting <=2",
    "test_summary": {
        "suites": "nine governed-commit suites 125 passing, 1 pending, before and after, identical names",
        "test_node": "Node 22.24.0: 1476 tests, 1457 pass, 4 fail, identical to ff607167 (containmentMatrix 0xC0000409; T13(g)/LD20 host pip)",
        "npm_test": "6444 passing, 35 pending, 4 failing: host pip pair and two #707 voice tar tests failing only under Git Bash GNU tar (pass 12/12 with Windows tar)",
        "other": "compile, build:package rc 0; lint 0 errors 148 warnings; FX1003 91/91",
        "not_run": "test:ui; M5 native (POSIX; exact-head Linux CI)",
    },
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "audited_source_revision": "2df3e8fc",
    "plan_sha256": hashlib.sha256(lf(PLAN)).hexdigest(),
    "report_path": REPORT,
    "report_content_hash": hashlib.sha256(lf(REPORT)).hexdigest(),
    "excluded_candidates": ["d5dccdf4 (receipt; separate candidate, exclusion is not rejection, implementation or resolution)"],
    "delivery_status": "implemented on local branch work/723-execbit; not pushed, sealed, merged or released",
}
m = ai_provenance.build_manifest("implement", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m), payload["report_content_hash"])
