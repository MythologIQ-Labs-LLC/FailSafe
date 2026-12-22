"""Write the round-2 re-seal substantiate gate for plan-748-setup-node-7-2-0.md after SESSION SEAL #1178
(merge of main ca910543). Derived from substantiate-merge-gate.py (the #1166/#1176 seal) with the inputs changed;
the earlier substantiate-iter1.json and substantiate-iter2.json stay as written and this run writes
substantiate-iter3.json.

Usage (repository root, after append_entry.py --write appended #1178):
    QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude \
        python .failsafe/governance/evidence/issue-748/substantiate-merge-ca910543-gate.py

human_oversight is "override" under owner authorization 8 (the file below, sha256
pinned); owner authorization 12 directed this reconciliation and re-seal.
No human reviewed this gate; the PASS verdict is the independent AI Judge's.
"""
import hashlib
import json
import os
import re
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T0026-e7c5e0"
EVID = ".failsafe/governance/evidence/issue-748/"
PLAN = ".failsafe/governance/plans/plan-748-setup-node-7-2-0.md"
PLAN_SHA = "37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638"
AUTH = EVID + "OWNER-OVERRIDE-AUTHORIZATION-8.md"
AUTH_SHA = "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"
REPORT = EVID + "SUBSTANTIATE-merge-ca910543.md"
SPEC = EVID + "entry-1178-spec.json"
PRE_SEAL_HEAD = "a77676f9b74618bb11385f7412ff05381943a514"
MAIN = "ca910543e0c106d2fbe520f567fcd53589352e57"
CANDIDATE = "d16627498f4b2e341c2a37e8c1851c25ce6a74b4"
PREVIOUS = "8ff21cf422fe1fbe914ff48dcca1b95d336a63b4783d796ccfb48931409a1975"
AUTH12_SHA = "e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8"


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def entry_1178() -> dict:
    text = open("docs/META_LEDGER.md", encoding="utf-8").read()
    block = text[text.rindex("### Entry #"):]
    if not block.startswith("### Entry #1178:"):
        sys.exit("refused: the ledger tail is not Entry #1178")
    found = {k: re.search(r"\*\*" + k + r"\*\*: `([0-9a-f]{64})`", block) for k in
             ("Content Hash", "Previous Hash", "Chain Hash \\(Merkle seal\\)")}
    if not all(found.values()):
        sys.exit("refused: Entry #1178 hash fields not found")
    content, previous, chain = (m.group(1) for m in found.values())
    if previous != PREVIOUS or content != lf_sha(REPORT):
        sys.exit("refused: Entry #1178 does not bind the expected previous hash and report")
    if hashlib.sha256(f"{content}|{previous}".encode()).hexdigest() != chain:
        sys.exit("refused: Entry #1178 chain hash does not recompute")
    return {"content": content, "previous": previous, "chain": chain}


def check_inputs() -> None:
    if os.environ.get("QOR_SKILL_ACTIVE") != "substantiate" or os.environ.get("QOR_MODEL_FAMILY") != "claude":
        sys.exit("refused: set QOR_SKILL_ACTIVE=substantiate and QOR_MODEL_FAMILY=claude")
    if lf_sha(AUTH) != AUTH_SHA or lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: authorization record or plan changed")
    if git("rev-parse", "HEAD") != PRE_SEAL_HEAD:
        sys.exit("refused: HEAD is not the pre-seal head")
    if subprocess.call(["git", "diff", "--quiet", MAIN, "HEAD", "--", "FailSafe"]) != 0:
        sys.exit("refused: FailSafe/ differs from main")
    if os.path.exists(f".qor/gates/{SID}/substantiate-iter3.json") or not os.path.exists(
            f".qor/gates/{SID}/substantiate-iter2.json"):
        sys.exit("refused: expected substantiate-iter1/iter2.json only (the #1174 and #1176 seals) before this re-seal")


def build_payload(seal: dict) -> dict:
    spec = json.load(open(SPEC, encoding="utf-8"))
    return {
        "ts": shadow_process.now_iso(), "verdict": "PASS", "merkle_seal": seal["chain"],
        "content_hash": seal["content"], "previous_hash": seal["previous"], "ledger_entry": 1178,
        "entry_id": spec["fields"]["Entry ID"].strip("`"),
        "reality_check": {"missing": [], "matches": 11, "unplanned": [
            "main d06c666b merge 345ba640 (plan non_goal; declared deviation; clean merge, no content beyond main)",
            "main 12666aee merge bac6ec53 (plan non_goal; declared deviation; governance-record conflicts only; "
            "no content beyond main and the Dependabot pin lines)",
            "main ca910543 merge 438b1c66 (plan non_goal; declared deviation; governance-record conflicts only; "
            "no content beyond main and the Dependabot pin lines)"]},
        "intent_lock_state": "verified", "boundary_scope": "structural",
        "skill_corpus": {"scope": "auto", "drift_count": 0},
        "report_path": REPORT, "plan_sha256": PLAN_SHA, "source_revision": PRE_SEAL_HEAD,
        "merged_main": MAIN, "candidate": CANDIDATE, "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2",
        "ssdf_source": "tools/governance/ssdf_governance_emit.py; equals frozen compute_tags('governance') over 67 files",
        "test_summary": {"test_node": "1627 tests, 1615 pass, 0 fail, 0 cancelled, 12 skipped (rc 0)",
                         "actionlint": "1.7.12 (exe sha256 54ca21be re-verified) exit 0 on all 11 workflows",
                         "pro_retirement": "passed in the test:node run", "compile": "npm run compile rc 0 before test:node",
                         "npm_test": "not run: one attempt, exit 1, host VS Code update mutex held; updater not touched; hosted CI at the pushed head (D4)", "host": "Windows 11; Node v24.19.0; npm 11.17.0; Python 3.11.9"},
        "open_admission_conditions": ["exact-head CI at the pushed head (D4), standing in for npm test",
                                      "PR head unchanged and push-identity approval rule at merge",
                                      "owner merge GO (authorization 12: return the new head for GO)"],
        "version_bump": "not applicable (governance)", "tag": "none", "sealed": True,
        "human_oversight_authorization": {"path": AUTH, "sha256": AUTH_SHA},
        "owner_directive": {"name": "owner authorization 12 (not committed)", "sha256": AUTH12_SHA},
        "human_oversight_note": (
            "override authorized by the repository owner under owner authorization 8 for the #748 "
            "independent audit and seal gates only; no human reviewed this gate; the verdict is the "
            "independent AI Judge's; the override does not set aside technical findings, VETOs, tests "
            "or evidence; round-2 re-seal after the merge of main ca910543 directed by owner authorization 12; "
            "not a standing policy"),
    }


def main() -> None:
    check_inputs()
    payload = build_payload(entry_1178())
    manifest = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
    out = gate_chain.write_gate_artifact(
        phase="substantiate", payload=payload, session_id=SID, ai_provenance=manifest)
    print(SID, out, payload["merkle_seal"])


if __name__ == "__main__":
    main()
