"""Write the audit gate for plan-757-editor-save-wording.md.

Usage (repository root):
    python .failsafe/governance/evidence/issue-505-wording/audit-gate.py <human_oversight> <authorization_path>

<human_oversight> is the owner's recorded decision for this gate: pass, veto or override.
"absent" is refused (frozen qor-logic 0.176.1 refuses it for the audit phase; no value
may be invented). <authorization_path> is a repository-relative file that records the
owner's decision verbatim (for example an OWNER-OVERRIDE-AUTHORIZATION.md); its sha256 is
bound into the gate. The verdict is the Judge's PASS L2 and is independent of the
oversight value.
"""
import hashlib
import os
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T2349-85362c"
PLAN = ".failsafe/governance/plans/plan-757-editor-save-wording.md"
PLAN_SHA = "59687a1a37ccba05822fb908fc4067883ea3015b39414d78177cb567ce0639ce"
REPORT = ".failsafe/governance/evidence/issue-505-wording/AUDIT-PLAN-iter4.md"
STAGED = ".agent/staging/AUDIT_REPORT.md"
CANDIDATE = "6615d23ea0875d60424fcab340652d807b032199"
ALLOWED = {"pass": ai_provenance.HumanOversight.PASS,
           "veto": ai_provenance.HumanOversight.VETO,
           "override": ai_provenance.HumanOversight.OVERRIDE}


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def check_inputs(value: str, auth: str) -> None:
    if value not in ALLOWED:
        sys.exit(f"refused: human_oversight {value!r} not in {sorted(ALLOWED)}; absent is not permitted")
    if os.path.isabs(auth) or ".." in auth.replace("\\", "/").split("/"):
        sys.exit("refused: authorization path must be repository-relative")
    if not os.path.isfile(auth) or os.path.getsize(auth) == 0:
        sys.exit(f"refused: authorization record {auth!r} missing or empty")
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(REPORT) != lf_sha(STAGED):
        sys.exit("refused: staged AUDIT_REPORT.md differs from the evidence report")
    if subprocess.call(["git", "diff", "--quiet", CANDIDATE, "HEAD", "--", ".github", "FailSafe"]) != 0:
        sys.exit("refused: HEAD carries a source change beyond the candidate")
    if os.path.exists(f".qor/gates/{SID}/audit.json"):
        sys.exit("refused: an audit gate already exists for this session")


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    value, auth = sys.argv[1], sys.argv[2]
    check_inputs(value, auth)
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "verdict": "PASS",
        "report_path": STAGED, "risk_grade": "L2", "findings_categories": [],
        "target_content_hash": PLAN_SHA, "reviews_remediate_gate": ".qor/gates/2026-12-22T2349-85362c/remediate.json",
        "evidence_report": {"path": REPORT, "sha256": lf_sha(REPORT)},
        "human_oversight_authorization": {"path": auth.replace("\\", "/"), "sha256": lf_sha(auth)},
        "auditor": "fresh-context independent AI Judge",
        "human_oversight_note": (
            "the value is the repository owner's decision, recorded word for word in the authorization file; "
            "the verdict is the independent AI Judge's; the PASS authorizes nothing beyond this gate and the "
            "value sets aside no finding, VETO, test or evidence"),
        "source_revision": git("rev-parse", "HEAD"),
    }
    manifest = ai_provenance.build_manifest("audit", human_oversight=ALLOWED[value])
    out = gate_chain.write_gate_artifact(
        phase="audit", payload=payload, session_id=SID, ai_provenance=manifest, skill="audit")
    print(SID, out, PLAN_SHA, value)


if __name__ == "__main__":
    main()
