"""Write the implement gate for plan-592-node22-toolchain.md (iteration 1).

human_oversight is `absent`: the implementation was done by an AI Specialist and no
human reviewed it. Run from the repository root with QOR_MODEL_FAMILY=claude and
QOR_SKILL_ACTIVE=implement.
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash, shadow_process

SID = "2026-12-22T0110-5220fd"
PLAN = ".failsafe/governance/plans/plan-592-node22-toolchain.md"
PLAN_SHA = "e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201"
REPORT = Path(".failsafe/governance/evidence/issue-592/IMPLEMENTATION.md")

if hashlib.sha256(Path(PLAN).read_bytes()).hexdigest() != PLAN_SHA:
    raise SystemExit("plan changed since the audit")

payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": [
        ".nvmrc",
        "FailSafe/extension/.nvmrc",
        "FailSafe/extension/scripts/package-target.cjs",
        "FailSafe/extension/scripts/run-node-tests.cjs",
        "FailSafe/extension/README.md",
        "FailSafe/extension/src/test/scripts/nodeToolchainParity.test.cjs",
        "FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs",
        "FailSafe/extension/src/test/scripts/nodeVersionPreload.cjs",
        "docs/ARCHITECTURE_PLAN.md",
        "docs/wiki/Contributing-Guide.md",
        "docs/wiki/Troubleshooting-and-FAQ.md",
        "docs/FEATURE_INDEX.md",
    ],
    "commits": ["737f878a", "f585f0c0"],
    "test_summary": {
        "command": "node --test FailSafe/extension/src/test/scripts/nodeToolchainParity.test.cjs FailSafe/extension/src/test/scripts/packageTargetNodeGuard.test.cjs",
        "passed": 7,
        "failed": 0,
        "skipped": 0,
        "toolchain": "Node v22.24.0, npm 10.9.9 (zip sha256 4263b6f7...3366, SHASUMS256 signature verified)",
        "red_first": "N1, N2, N3, G1, G2 fail at 737f878a (sources equal d06c666b); G3, G4 pass",
        "node20_negative": "real Node 20.18.1: package-target.cjs --host exit 1, unsupported-packaging-node, no VSIX",
        "t10c": "9/9 standalone and ok inside test:node; Chocolatey absent, assert.rejects branch, no masking",
        "test_node": "head 1477 tests, 1462 pass, 3 fail, 12 skipped (containmentMatrix read/write 0xC0000409 identical at baseline; g4TokenTime TSA expiry load race, passes standalone and at baseline); baseline d06c666b 1470/1456/2/12",
        "test_all": "not completed at head or baseline: npm test refused by the VS Code update mutex; other legs run individually",
        "host_vsix": "package-target.cjs --host under Node 22.24.0 exit 0, validate-vsix exit 0",
    },
    "source_revision": "f585f0c0",
    "audited_source_revision": "a5e77194",
    "plan_sha256": PLAN_SHA,
    "report_path": REPORT.as_posix(),
    "report_content_hash": ledger_hash.content_hash(REPORT),
    "delivery_status": "implemented; not sealed, pushed or merged; LD9 platform acceptance by #502 evidence pending",
}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m, skill="implement"))
