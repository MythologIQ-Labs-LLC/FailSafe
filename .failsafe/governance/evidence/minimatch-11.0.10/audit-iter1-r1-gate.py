"""Write the format-only reissue gate for the iteration-1 audit of plan-minimatch-11-0-10-lockfile.md.

The iteration-1 report AUDIT-PLAN-iter1.md (sha256 02c3962d..., ledger #1154) is unchanged. Its
Target line does not parse under frozen qor-logic 0.176.1 verdict_dialect.TARGET_RE. The reissue
AUDIT-PLAN-iter1-r1.md changes only that line and adds a Reissue line. The verdict (PASS) and the
findings are the same independent AI Judge's. The frozen writer names the file audit-iter<N>.json
(the next free N) and refreshes audit.json. The payload records which gate this reissues.

Usage (repository root, QOR_SKILL_ACTIVE=audit, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/minimatch-11.0.10/audit-iter1-r1-gate.py <human_oversight> <authorization_path>
"""
import hashlib
import os
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process, verdict_reconcile

SID = "2026-12-22T0127-bae2c3"
PLAN = ".failsafe/governance/plans/plan-minimatch-11-0-10-lockfile.md"
PLAN_SHA = "8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae"
ORIGINAL = ".failsafe/governance/evidence/minimatch-11.0.10/AUDIT-PLAN-iter1.md"
ORIGINAL_SHA = "02c3962d4bbc32ab3d79d34df816a403ee57558f41a38d52143dbc02d813b413"
REPORT = ".failsafe/governance/evidence/minimatch-11.0.10/AUDIT-PLAN-iter1-r1.md"
REPORT_SHA = "6b2c4279607000a00afb828430304838b44dd9c651ac6120d97c370bd3256081"
STAGED = ".agent/staging/AUDIT_REPORT.md"
PRIOR_GATE = f".qor/gates/{SID}/audit-iter1.json"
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
    if lf_sha(ORIGINAL) != ORIGINAL_SHA:
        sys.exit("refused: the sealed iteration-1 report changed")
    if lf_sha(REPORT) != REPORT_SHA or lf_sha(STAGED) != REPORT_SHA:
        sys.exit("refused: reissue or staged AUDIT_REPORT.md is not the Judge's reissue")
    if not os.path.exists(PRIOR_GATE):
        sys.exit("refused: the reissued gate audit-iter1.json is missing")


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
        "reissue_of": {"gate": PRIOR_GATE, "report": ORIGINAL, "report_sha256": ORIGINAL_SHA,
                       "ledger_entry": 1154, "plan_iteration": 1,
                       "reason": "format only: the Target line of the original does not parse under frozen "
                                 "qor-logic 0.176.1 verdict_dialect.TARGET_RE; verdict and findings unchanged; "
                                 "no new review"},
        "human_oversight_authorization": {"path": auth.replace("\\", "/"), "sha256": AUTH_SHA},
        "auditor": "fresh-context independent AI Judge (qor-judge); authored none of the reviewed work; "
                   "no human reviewed this audit or this reissue",
        "human_oversight_note": (
            "override authorized by the repository owner under owner authorization 8 "
            "(OWNER-OVERRIDE-AUTHORIZATION-8.md, sha256 " + AUTH_SHA + ") for the minimatch "
            "dependency update's independent audit and seal gates only; this is the same authorized gate "
            "reissued for format only; no human reviewed it; the verdict is the independent AI Judge's PASS "
            "and is not changed by the override; it authorizes nothing beyond this gate (no merge, push, "
            "publication, tag or version change) and is not a standing policy"),
        "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    }
    manifest = ai_provenance.build_manifest("audit", human_oversight=ALLOWED[value])
    out = gate_chain.write_gate_artifact(
        phase="audit", payload=payload, session_id=SID, ai_provenance=manifest, skill="audit")
    findings = verdict_reconcile.reconcile(Path(REPORT), Path(out), plan_digest=PLAN_SHA)
    print(SID, out, PLAN_SHA, value, "reconcile findings", len(findings))


if __name__ == "__main__":
    main()
