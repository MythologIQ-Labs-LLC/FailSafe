"""Write the plan-723 iteration-10 substantiate gate (Phase 7, LD19 Section 4 Razor).

human_oversight override: authorized by the repository owner for this gate
(OWNER-OVERRIDE-AUTHORIZATION-2.md, which names the #723 iteration-10 substantiation).
No human reviewed this gate; an independent AI adversarial Judge did. Run from the
repository root after SEAL-iter10.md is final and before ledger #1185 is appended (the
seal hashes are computed here the same way).
"""
import hashlib
import os
import re
import subprocess

from qor.scripts import ai_provenance, gate_chain, ledger_hash, shadow_process

SID = "2026-12-10T0440-c9c1ea"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/SEAL-iter10.md"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-2.md"
LEDGER = "docs/META_LEDGER.md"
PREVIOUS = "04b091469cf5dd4ac5dba6f458be8a1d39dc08ffad0f049f516f1f42c7d837f4"
os.environ["QOR_SKILL_ACTIVE"] = "substantiate"
os.environ["QOR_MODEL_FAMILY"] = "claude"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
git = lambda *a: subprocess.check_output(["git", *a])

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
tail = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
assert last == 1184 and tail == PREVIOUS, (last, tail)
content = ledger_hash.content_hash(REPORT)
chain = ledger_hash.chain_hash(content, PREVIOUS)
auth_sha = hashlib.sha256(git("cat-file", "blob", "HEAD:" + AUTH)).hexdigest()
assert auth_sha == "98c0296ed8fa3bf2c8078f5d619c2fc955685ee76d62acf10164f568f210dfc0", auth_sha
payload = {
    "ts": shadow_process.now_iso(),
    "verdict": "PASS",
    "sealed": True,
    "merkle_seal": chain,
    "content_hash": content,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1185,
    "reality_check": {"missing": [], "unplanned": [], "matches": 4},
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "report_content_hash": content,
    "source_revision": git("rev-parse", "HEAD").decode().strip(),
    "audited_source_revision": "2df3e8fc",
    "plan_sha256": hashlib.sha256(lf(PLAN)).hexdigest(),
    "equivalence": "E1 blobs 32c8deaf/bf62daf5 pass; E2a/E2b/E2c pass (pinned diff ef2edcef); E3 self-test 8/8",
    "razor": "governedCommit.ts 188 (main 209); commitPushOpenPr 27, nesting 1; governedCommitStaging.ts 189, longest 35, nesting <=2",
    "disclosures": ["pre-existing nested ternary governedCommit.ts:117 (on main since #532; outside Phase 7, bound by E1)"],
    "excluded_candidates": ["d5dccdf4 (create-only receipt; separate candidate, "
                            "exclusion is not rejection, implementation or resolution; O4)"],
    "human_oversight_note": "override authorized by the repository owner for this gate "
                            "(OWNER-OVERRIDE-AUTHORIZATION-2.md, received 2026-12-10T05:32:30Z; #723 iteration-10 "
                            "substantiation); independent AI adversarial Judge review (PASS #1185); no human "
                            "reviewed this gate; not a standing policy",
    "owner_authorization": {"path": AUTH, "sha256": auth_sha},
    "pending": ["O1", "O2", "O3", "O4", "re-chain of branch-local entries",
                "M5 native POSIX run (exact-head Linux CI)",
                "Codex P1 4794400635 thread not resolved by this seal"],
}
m = ai_provenance.build_manifest("substantiate", model_family="claude",
                                 human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m))
print(content, PREVIOUS, chain, auth_sha)
