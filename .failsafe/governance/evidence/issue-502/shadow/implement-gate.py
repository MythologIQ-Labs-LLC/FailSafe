"""Write the implement gate for plan-502-shadow-genome-ledger-ref.md iteration 3.

Usage (repository root of the fix/502-shadow-genome-ledger-ref worktree, with
QOR_SKILL_ACTIVE=implement and QOR_MODEL_FAMILY=claude in the environment):
    python implement-gate.py <session_id> <passed> <failed> <skipped> <commit>...

The gate records human_oversight ABSENT: no human reviewed this implementation.
It refuses to write when the plan is not the audited iteration 3 bytes.
"""
import hashlib
import sys
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, shadow_process

PLAN = ".failsafe/governance/plans/plan-502-shadow-genome-ledger-ref.md"
PLAN_SHA = "88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271"
RECORD = ".failsafe/governance/evidence/issue-502/shadow/IMPLEMENTATION.md"
FILES = [
    "FailSafe/extension/src/qorelogic/shadow/ShadowGenomeMigration130.ts",
    "FailSafe/extension/src/qorelogic/shadow/ledgerReference.ts",
    "FailSafe/extension/src/qorelogic/shadow/SchemaVersionManager.ts",
    "FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager.ts",
    "FailSafe/extension/src/sentinel/engines/VerdictEngine.ts",
    "FailSafe/extension/src/test/qorelogic/ShadowGenomeLedgerRef.test.ts",
    "FailSafe/extension/src/test/qorelogic/ShadowGenomeMigration130.test.ts",
    "FailSafe/extension/src/test/qorelogic/ShadowGenomeVerdictPath.test.ts",
    "FailSafe/extension/src/test/qorelogic/ShadowGenomeManager.test.ts",
    "FailSafe/extension/src/test/qorelogic/SchemaVersionManager.test.ts",
    "FailSafe/extension/src/test/extension-arch/shadow-genome-activation.extensionHost.test.ts",
    "docs/FEATURE_INDEX.md",
]

sid, passed, failed, skipped, commits = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
plan_sha = hashlib.sha256(Path(PLAN).read_bytes()).hexdigest()
if plan_sha != PLAN_SHA:
    raise SystemExit(f"plan sha256 {plan_sha} is not the audited {PLAN_SHA}")
missing = [f for f in FILES if not Path(f).is_file()]
if missing or not commits:
    raise SystemExit(f"missing files {missing} or no commits")

payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": FILES,
    "commits": commits,
    "test_summary": {"passed": passed, "failed": failed, "skipped": skipped},
    "plan_path": PLAN,
    "plan_sha256": plan_sha,
    "record_path": RECORD,
    "audit_gate": f".qor/gates/{sid}/audit-iter3.json (PASS, ledger #1158)",
    "advisories_applied": ["AD1", "AD2"],
    "test_summary_basis": "focused Node-host mocha regression (85) plus npm run test:node (1598 pass, 12 platform skips)",
    "vscode_test": "not completed on this host: the VS Code updater mutex (vscode-updating) blocks both configurations, at baseline too; see IMPLEMENTATION.md",
    "human_oversight_note": "absent: no human reviewed this implementation; it authorizes no merge or release",
}
manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
path = gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=sid, ai_provenance=manifest, skill="implement")
print(sid, path, plan_sha)
