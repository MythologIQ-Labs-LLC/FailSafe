"""Write the substantiate gate for plan-592-node22-toolchain.md (iteration 1), SESSION SEAL #1156.

human_oversight is OVERRIDE under owner authorization 8 (OWNER-OVERRIDE-AUTHORIZATION-8.md), which
covers the #592 audit and substantiation/seal gates. The reviewer is a fresh-context independent AI
Judge (Claude); no human reviewed this gate. The override does not override technical findings,
independent review, VETO decisions, required tests or evidence requirements. The record is
SUBSTANTIATE.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-592/substantiate-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0110-5220fd"
PLAN = ".failsafe/governance/plans/plan-592-node22-toolchain.md"
PLAN_SHA = "e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201"
REPORT = ".failsafe/governance/evidence/issue-592/SUBSTANTIATE.md"
AUTH = ".failsafe/governance/evidence/issue-592/OWNER-OVERRIDE-AUTHORIZATION-8.md"
AUTH_SHA = "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"
CONTENT = "8f9dca43d6a8597e791911945f3ba5346eba3ebe4e6cc30b5fbcecb2d13c47f7"
PREVIOUS = "723817835ff73377d3efbb6e6ca5cc8872eb3499056d8931d33fa7ebfd1bd73a"
CHAIN = "29c852cc113de6bae0e576256d5e6540a90bb421450df36402cfeac7479402cf"
HEAD = "bd0d28a8b1a324e9aeb64902c33c711355f01b11"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-22T02:50:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1156,
    "entry_id": "f45752e3a1dc",
    "reality_check": {
        "missing": [],
        "unplanned": ["docs/PROCESS_SHADOW_GENOME.md FX922 surface-lint WARN event (tool output; pre-existing WARN)"],
        "matches": 12,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": "d06c666b10ce622ed25868aa3f9b84aa025233fc",
    "implementation_commits": ["737f878a", "f585f0c0", "bd0d28a8"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.2.1",
    "toolchain": "Node v22.24.0, npm 10.9.9 (zip sha256 4263b6f7...3366, signature verified); negative case Node v20.18.1 (56e5aacd...ca03)",
    "test_summary": {
        "focused": "7/7 at head; red at 737f878a (git archive): 2 pass (G3, G4), 5 fail on behaviour",
        "node20_negative": "exit 1, [FAIL] unsupported-packaging-node: 20.18.1, no VSIX, no runtime directory",
        "host_vsix": "package-target.cjs --host exit 0, validate-vsix exit 0",
        "t10c": "9/9, Chocolatey absent, assert.rejects branch, marker empty",
        "test_node": "head 1477/1462 pass/3 fail/12 skipped; baseline d06c666b 1470/1454/4/12; containmentMatrix 0xC0000409 at both (pre-existing); g4KeyTransition 8 s expiry race at head (19/19 standalone); safeGitTimeout T9 (d) timing at baseline (7/7 standalone)",
        "test_ui": "264 passed, 4 skipped, 0 failed at head and baseline",
        "npm_test": "NOT RUN: VS Code updater mutex held by a host installer (Code is currently being updated); unmet, admission condition A1",
        "test_all": "one attempt, exit 1 at npm test; lint, runner coverage, citation parity and pretest build passed",
    },
    "open_admission_conditions": [
        "A1 hosted Full Test Suite (test:all) or local npm test on the exact head",
        "A2 LD9 eight-target packaging under Node 22 and installed-host SQLite persistence by #502 evidence; #592 stays open",
        "A3 re-chain at merge (branch-local #1153-#1156 collide with the #502 branches)",
    ],
    "version_bump": "not performed (hotfix; plan exclusions forbid bump, tag, CHANGELOG stamp)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": {"path": AUTH, "sha256": AUTH_SHA},
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorization 8) for the #592 audit and substantiation/seal gates; it does not "
        "override technical findings, independent review, VETO decisions, required tests or evidence requirements"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
