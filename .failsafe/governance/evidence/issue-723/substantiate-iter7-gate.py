"""Write the plan-723 iteration-7 substantiate gate (Phase 6, owner execute bit).

human_oversight override: authorized by the repository owner for this gate only
(OWNER-OVERRIDE-AUTHORIZATION.md). No human reviewed this gate; an independent AI
adversarial Judge did. Run from the repository root after SEAL-iter7.md is final and
before ledger #1153 is appended (the seal hashes are computed here the same way).
"""
import hashlib
import os
import re
import subprocess

from qor.scripts import ai_provenance, gate_chain, ledger_hash, shadow_process

SID = "2026-12-09T2337-54a5f8"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/SEAL-iter7.md"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION.md"
LEDGER = "docs/META_LEDGER.md"
PREVIOUS = "f9d8612cdefe97f3ec2211a3310757b140547f9f5ae0cd23925e4b9fd21c7fc6"
os.environ["QOR_SKILL_ACTIVE"] = "substantiate"
os.environ["QOR_MODEL_FAMILY"] = "claude"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
git = lambda *a: subprocess.check_output(["git", *a])

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
tail = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
assert last == 1152 and tail == PREVIOUS, (last, tail)
content = ledger_hash.content_hash(REPORT)
chain = ledger_hash.chain_hash(content, PREVIOUS)
auth_sha = hashlib.sha256(git("cat-file", "blob", "HEAD:" + AUTH)).hexdigest()
payload = {
    "ts": shadow_process.now_iso(),
    "verdict": "PASS",
    "sealed": True,
    "merkle_seal": chain,
    "content_hash": content,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1153,
    "reality_check": {"missing": [], "unplanned": [], "matches": 4},
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": git("rev-parse", "HEAD").decode().strip(),
    "sealed_pr_head": "0c335c925a4d7d2ce418f9458a17d7e4e6a2e620",
    "plan_sha256": hashlib.sha256(lf(PLAN)).hexdigest(),
    "excluded_candidates": ["d5dccdf4a862627564faa056a42c146067267899 (create-only receipt; separate candidate, "
                            "exclusion is not rejection, implementation or resolution; O4)"],
    "human_oversight_note": "override authorized by the repository owner for this gate only "
                            "(OWNER-OVERRIDE-AUTHORIZATION.md, received 2026-12-10T00:47:29Z); independent AI "
                            "adversarial Judge review (seal #1153); no human reviewed this gate; not a standing policy",
    "owner_authorization": {"path": AUTH, "sha256": auth_sha},
    "pending": ["O1", "O2", "O3", "O4", "#701/#723 re-chain (entries #1149-#1153 branch-local)",
                "M5 native POSIX run (exact-head Linux CI)", "Codex P2 4794400631 thread not resolved by this seal",
                "second open review finding (governedCommit.ts, staging 87c18f73)"],
}
m = ai_provenance.build_manifest("substantiate", model_family="claude",
                                 human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m))
print(content, PREVIOUS, chain, auth_sha)
