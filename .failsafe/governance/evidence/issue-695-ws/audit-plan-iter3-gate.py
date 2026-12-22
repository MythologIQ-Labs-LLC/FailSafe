"""Write the audit gate for plan-695-ws-8-23-2-lockfile.md, plan iteration 3 (PASS).

The report AUDIT-PLAN-iter3.md is the independent AI Judge's. The frozen writer names the file
audit-iter<N>.json (the next free N in the session) and refreshes audit.json. human_oversight
override is recorded under owner authorization 8, extended to this combined bounded update by
owner authorization 9 section 1; no human reviewed the gate and the override does not change the
technical verdict. Owner authorization 10 (ws 8.23.4 cooling exception) is checked as an input.

Usage (repository root, QOR_SKILL_ACTIVE=audit, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-695-ws/audit-plan-iter3-gate.py <human_oversight> <auth8_path> <auth9_path> <auth10_path>
"""
import hashlib
import os
import subprocess
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process, verdict_reconcile

SID = "2026-12-22T0245-195c06"
PLAN = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
PLAN_SHA = "fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2"
REPORT = ".failsafe/governance/evidence/issue-695-ws/AUDIT-PLAN-iter3.md"
REPORT_SHA = "dbab8ee4b38e8b41e85715f4ae9ad36906fb6e1b853814ff27699696bd57f291"
STAGED = ".agent/staging/AUDIT_REPORT.md"
AUTH = {"8": "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855",
        "9": "710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437",
        "10": "09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698"}
ALLOWED = {"pass": ai_provenance.HumanOversight.PASS,
           "veto": ai_provenance.HumanOversight.VETO,
           "override": ai_provenance.HumanOversight.OVERRIDE}


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def check_path(path: str, expected: str, label: str) -> None:
    if os.path.isabs(path) or ".." in path.replace("\\", "/").split("/"):
        sys.exit(f"refused: {label} path must be repository-relative")
    if lf_sha(path) != expected:
        sys.exit(f"refused: {label} record hash differs")


def check_inputs(value: str, auths: dict) -> None:
    if value not in ALLOWED:
        sys.exit(f"refused: human_oversight {value!r} not in {sorted(ALLOWED)}")
    for key, path in auths.items():
        check_path(path, AUTH[key], f"owner authorization {key}")
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(REPORT) != REPORT_SHA or lf_sha(STAGED) != REPORT_SHA:
        sys.exit("refused: report or staged AUDIT_REPORT.md is not the Judge's report")


def build_payload(auths: dict) -> dict:
    return {
        "ts": shadow_process.now_iso(), "target": PLAN, "verdict": "PASS",
        "report_path": STAGED, "risk_grade": "L2",
        "findings_categories": [], "violations": [],
        "target_content_hash": PLAN_SHA, "reviews_remediate_gate": None,
        "plan_iteration": 3,
        "remediates": "GATE TRIBUNAL #1160 VETO V1 coverage-gap (closed)",
        "evidence_report": {"path": REPORT, "sha256": REPORT_SHA},
        "human_oversight_authorization": [
            {"path": auths[k].replace("\\", "/"), "sha256": AUTH[k]} for k in ("8", "9")],
        "dependency_admission_authorization": {"path": auths["10"].replace("\\", "/"), "sha256": AUTH["10"],
                                               "scope": "ws@8.23.4 seven-day cooling exception only"},
        "observed_tests": {"mocha_ten_suites": "85 passing, 0 failing",
                           "playwright_two_specs": "19 passed (chromium_headless_shell-1208, preinstalled)"},
        "auditor": "fresh-context independent AI Judge (qor-judge); authored none of the reviewed work; "
                   "no human reviewed this audit",
        "human_oversight_note": (
            "override authorized by the repository owner under owner authorization 8 (sha256 " + AUTH["8"] + "), "
            "extended by owner authorization 9 section 1 (sha256 " + AUTH["9"] + ") to the combined bounded ws and "
            "minimatch update's independent audit and seal gates; no human reviewed this gate; the verdict is the "
            "independent AI Judge's PASS and is not changed by the override; it authorizes nothing beyond this gate "
            "(no merge, push, publication, tag or version change) and is not a standing policy"),
        "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    }


def main() -> None:
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    value = sys.argv[1]
    auths = {"8": sys.argv[2], "9": sys.argv[3], "10": sys.argv[4]}
    check_inputs(value, auths)
    manifest = ai_provenance.build_manifest("audit", human_oversight=ALLOWED[value])
    out = gate_chain.write_gate_artifact(
        phase="audit", payload=build_payload(auths), session_id=SID, ai_provenance=manifest, skill="audit")
    findings = verdict_reconcile.reconcile(Path(REPORT), Path(out), plan_digest=PLAN_SHA)
    print(SID, out, PLAN_SHA, value, "reconcile findings", [f.code for f in findings])
    sys.exit(1 if findings else 0)


if __name__ == "__main__":
    main()
