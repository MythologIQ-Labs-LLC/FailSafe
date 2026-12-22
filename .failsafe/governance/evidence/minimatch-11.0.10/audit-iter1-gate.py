"""Write the iteration-1 audit gate for plan-minimatch-11-0-10-lockfile.md (independent Judge PASS).

Usage (repository root, QOR_SKILL_ACTIVE=audit, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/minimatch-11.0.10/audit-iter1-gate.py <human_oversight> <authorization_path>

<human_oversight> is the owner's recorded decision for this gate: pass, veto or override.
"absent" is refused (frozen qor-logic 0.176.1 refuses it for the audit phase). The verdict
is the independent AI Judge's PASS and does not depend on the oversight value; the override
under owner authorization 8 is not a human review and authorizes nothing beyond this gate.
"""
import hashlib
import os
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0127-bae2c3"
PLAN = ".failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md"
PLAN_SHA = "8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae"
REPORT = ".failsafe/governance/evidence/minimatch-11.0.10/AUDIT-PLAN-iter1.md"
REPORT_SHA = "02c3962d4bbc32ab3d79d34df816a403ee57558f41a38d52143dbc02d813b413"
STAGED = ".agent/staging/AUDIT_REPORT.md"
AUTH_SHA = "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"
ALLOWED = {"pass": ai_provenance.HumanOversight.PASS,
           "veto": ai_provenance.HumanOversight.VETO,
           "override": ai_provenance.HumanOversight.OVERRIDE}


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def check_inputs(value: str, auth: str) -> None:
    if value not in ALLOWED:
        sys.exit(f"refused: human_oversight {value!r} not in {sorted(ALLOWED)}")
    if os.path.isabs(auth) or ".." in auth.replace("\\", "/").split("/"):
        sys.exit("refused: authorization path must be repository-relative")
    if lf_sha(auth) != AUTH_SHA:
        sys.exit("refused: authorization record is not owner authorization 8")
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(REPORT) != REPORT_SHA or lf_sha(STAGED) != REPORT_SHA:
        sys.exit("refused: report or staged AUDIT_REPORT.md is not the Judge's report")
    if os.path.exists(f".qor/gates/{SID}/audit.json"):
        sys.exit("refused: an audit gate already exists for this session")


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    value, auth = sys.argv[1], sys.argv[2]
    check_inputs(value, auth)
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "verdict": "PASS",
        "report_path": STAGED, "risk_grade": "L2",
        "findings_categories": [],
        "target_content_hash": PLAN_SHA, "reviews_remediate_gate": None,
        "evidence_report": {"path": REPORT, "sha256": REPORT_SHA},
        "human_oversight_authorization": {"path": auth.replace("\\", "/"), "sha256": AUTH_SHA},
        "auditor": "fresh-context independent AI Judge (qor-judge); authored none of the reviewed work; "
                   "no human reviewed this audit",
        "human_oversight_note": (
            "override authorized by the repository owner under owner authorization 8 "
            "(OWNER-OVERRIDE-AUTHORIZATION-8.md, sha256 " + AUTH_SHA + ") for the minimatch "
            "dependency update's independent audit and seal gates only; no human reviewed this gate; "
            "the verdict is the independent AI Judge's PASS and is not changed by the override; it "
            "authorizes nothing beyond this gate (no merge, push, publication, tag or version change) "
            "and is not a standing policy"),
        "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    }
    manifest = ai_provenance.build_manifest("audit", human_oversight=ALLOWED[value])
    out = gate_chain.write_gate_artifact(
        phase="audit", payload=payload, session_id=SID, ai_provenance=manifest, skill="audit")
    print(SID, out, PLAN_SHA, value)


if __name__ == "__main__":
    main()
