"""Write the implement gate for the merge of main 12666aee into fix/502-shadow-genome-ledger-ref (plan Q1, A2).

Adapted from implement-gate.py (same plan, same session) and the #699 merge gate
(.qor/gates/2026-12-03T1705-beec03/implement-iter3.json): it records the merge, the
re-captured intent lock and the re-runs on the merged tree. No source change.

Usage (repository root of the worktree, with QOR_SKILL_ACTIVE=implement and
QOR_MODEL_FAMILY=claude in the environment):
    python implement-merge-gate.py <session_id> <passed> <failed> <skipped> <commit>...

The gate records human_oversight ABSENT: no human reviewed this implementation.
It refuses to write when the plan is not the audited iteration 3 bytes or the
record is missing.
"""
import hashlib
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

PLAN = ".failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md"
PLAN_SHA = "88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271"
RECORD = ".failsafe/governance/evidence/issue-502/shadow/IMPLEMENTATION-merge.md"
BASE = "12666aee1b56a3500bb7e522634a91546420b132"
FILES = [
    "docs/META_LEDGER.md",
    "docs/SHADOW_GENOME.md",
    "docs/PROCESS_SHADOW_GENOME.md",
    "docs/GOVERNANCE_INDEX.md",
    "docs/SYSTEM_STATE.md",
    ".qor/intent-lock/2026-12-22T0013-6a76de.json",
    ".failsafe/governance/evidence/issue-502/shadow/LEDGER-RECHAIN.md",
    ".failsafe/governance/evidence/issue-502/shadow/rechain502b.py",
    RECORD,
]

sid, passed, failed, skipped, commits = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
plan_sha = hashlib.sha256(Path(PLAN).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")
missing = [f for f in FILES if not Path(f).is_file()]
if missing or not commits:
    raise SystemExit(f"missing files {missing} or no commits")
record_sha = hashlib.sha256(Path(RECORD).read_bytes().replace(b"\r\n", b"\n")).hexdigest()

payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": FILES,
    "commits": commits,
    "test_summary": {"passed": passed, "failed": failed, "skipped": skipped},
    "test_summary_basis": "focused Node-host mocha regression (85) plus npm run test:node on the merged tree; see the record",
    "source_revision": commits[0],
    "pinned_base": BASE,
    "plan_path": PLAN,
    "plan_sha256": plan_sha,
    "record_path": RECORD,
    "record_content_hash": record_sha,
    "audit_gate": f".qor/gates/{sid}/audit-iter3.json (PASS, ledger #1166, formerly branch-local #1158)",
    "delivery_status": "implemented (merge of main 12666aee); not sealed, pushed or merged",
    "human_oversight_note": "absent: no human reviewed this implementation; it authorizes no merge or release",
}
manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
path = gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=sid, ai_provenance=manifest, skill="implement")
print(sid, path, plan_sha, record_sha)
