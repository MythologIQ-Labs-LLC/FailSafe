"""Write the audit gate for plan-695-glob-bundled-minimatch.md, iteration 1 (verdict VETO).

The verdict and findings are fixed by the independent Judge's report
(.failsafe/governance/evidence/issue-695/glob/AUDIT-PLAN-iter1.md). The human_oversight value
and the owner authorization record are arguments; this script never chooses a value on its own.

Usage (repository root, frozen qor-logic 0.176.1, env QOR_MODEL_FAMILY=claude):
  python audit-iter1-gate.py <pass|veto|override> <authorization-record-path|->

With `override`, an authorization record path is required; its sha256 is recorded.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T1444-1f6723"
PLAN = ".failsafe/governance/plans/plan-695-glob-bundled-minimatch.md"
REPORT = ".failsafe/governance/evidence/issue-695/glob/AUDIT-PLAN-iter1.md"
PLAN_SHA = "f02267682646654586c4121dc1b8dc528fa35a54009be847d5a95c936afa7bee"

oversight_arg, auth_arg = sys.argv[1], sys.argv[2]
oversight = ai_provenance.HumanOversight(oversight_arg)
if oversight is ai_provenance.HumanOversight.OVERRIDE and auth_arg == "-":
    raise SystemExit("override requires the owner authorization record path")

plan_sha = hashlib.sha256(Path(PLAN).read_bytes()).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")

payload = {
    "ts": shadow_process.now_iso(),
    "target": PLAN,
    "verdict": "VETO",
    "report_path": REPORT,
    "report_sha256": hashlib.sha256(Path(REPORT).read_bytes()).hexdigest(),
    "risk_grade": "L3",
    "findings_categories": ["coverage-gap", "specification-drift"],
    "violations": [
        {"id": "V1", "category": "coverage-gap",
         "summary": "LD4 ADVISORIES holds only nine maintainer-only advisories; npm audit cannot see any advisory "
                    "against inlined code, and the shipped minimatch 11.0.5 is also inside global GHSA-cf2h (high), "
                    "GHSA-c859 and GHSA-hqmv, which G5/G6 do not guard and the exposure records omit"},
        {"id": "V2", "category": "specification-drift",
         "summary": "Q1 and the Phase 2 gate still admit an owner-authorized cooling override and leave the binding "
                    "rule open; Q2 is still open; owner authorization 13 forbids any cooling exception and grants "
                    "override oversight. The applicable rule is the 14-day admission lint; eligible 2026-12-31T17:46:31Z"},
        {"id": "V3", "category": "coverage-gap",
         "summary": "LD5 keeps the shipped-bundle assertion out of the suite on the premise that test:node does not "
                    "build dist/; bundleDeps.test.cjs already asserts bundle markers in test:node and CI's test:all "
                    "builds the bundle first, so as planned CI never re-checks the shipped glob/minimatch bundle"},
    ],
    "target_content_hash": PLAN_SHA,
    "iteration": 1,
    "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "reviewer": "fresh-context independent AI Judge (Claude); did not author the plan",
    "human_oversight_note": (
        "independent AI adversarial Judge review; no human reviewed this gate. "
        f"human_oversight value {oversight.value!r} supplied by the caller"
        + (", authorized by the repository owner (authorization 13) for the independent audit and seal gates "
           "of the #695 glob upgrade where repository governance permits; it preserves independent technical "
           "review and all vetoes and does not alter this VETO"
           if oversight is ai_provenance.HumanOversight.OVERRIDE else "")
    ),
}
if auth_arg != "-":
    payload["owner_authorization"] = {
        "path": auth_arg,
        "sha256": hashlib.sha256(Path(auth_arg).read_bytes()).hexdigest(),
    }
m = ai_provenance.build_manifest("audit", human_oversight=oversight)
print(gate_chain.write_gate_artifact(phase="audit", payload=payload, session_id=SID, ai_provenance=m, skill="audit"))
