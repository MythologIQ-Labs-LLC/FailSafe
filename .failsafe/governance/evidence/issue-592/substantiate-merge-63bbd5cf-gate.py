"""Write the substantiate gate for plan-592-node22-toolchain.md (iteration 1) on the tree merged with main
63bbd5cf, SESSION SEAL #1199.

human_oversight is OVERRIDE under owner authorization 8 (committed copy OWNER-OVERRIDE-AUTHORIZATION-8.md in
this folder; original <TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-8.md, same sha256), which covers the #592 audit
and substantiation/seal gates. The reviewer is a fresh-context independent AI Judge (Claude); no human
reviewed this gate. The override does not override technical findings, independent review, VETO decisions,
required tests or evidence requirements. The record is SUBSTANTIATE-merge-63bbd5cf.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-592/substantiate-merge-63bbd5cf-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0110-5220fd"
PLAN = ".failsafe/governance/plans/plan-592-node22-toolchain.md"
PLAN_SHA = "e32c46edaaabfde5e8c973a45f30fb72a715f416a53e9f7e5dcd205df2023201"
REPORT = ".failsafe/governance/evidence/issue-592/SUBSTANTIATE-merge-63bbd5cf.md"
AUTH = ".failsafe/governance/evidence/issue-592/OWNER-OVERRIDE-AUTHORIZATION-8.md"
AUTH_SHA = "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"
CONTENT = "2899d4fcad98013fcdd3485d6a3a0c071c39bce012d3972a2b940df73a1d4e58"
PREVIOUS = "5b10eaf6ead758213ffd4a4edb6234ef277bf15338efa60eb3f6c804c78cb87a"
CHAIN = "d4bb966fad97f38c4d519cee94edef93a6f4079cc056eb0ee849835b37e06ff0"
HEAD = "0ced2263d3843022b38ec66e1d35806e53c176e8"

for path, want in ((PLAN, PLAN_SHA), (AUTH, AUTH_SHA)):
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE-merge-63bbd5cf.md changed after the seal hashes were computed")
if ledger_hash.chain_hash(CONTENT, PREVIOUS) != CHAIN:
    raise SystemExit("chain hash does not recompute")

payload = {
    "ts": "2026-12-22T19:30:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1199,
    "entry_id": "788f98902144",
    "reality_check": {
        "missing": [],
        "unplanned": ["docs/PROCESS_SHADOW_GENOME.md FX922 surface-lint WARN event 888bd316 (tool output; pre-existing WARN)"],
        "matches": 12,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "merge_commit": "99a0371090ceebd6fc32541876d1fa65e69489ca",
    "base": "63bbd5cf6addd0bd3dd7eb98a520fb44707f0e0d",
    "pre_merge_head": "d3d7c1ce4af3d262292e06266c2d1e162394587e",
    "implementation_commits": ["737f878a", "f585f0c0", "bd0d28a8", "99a03710", "0ced2263"],
    "plan_sha256": PLAN_SHA,
    "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2, RV.2.1",
    "toolchain": "Node v22.24.0, npm 10.9.9 (zip 4263b6f7...3366, signature verified); negative case Node v20.18.1 (56e5aacd...ca03); system Node v24.19.0",
    "rechain": "main 63bbd5cf ledger is a byte prefix; lane #1153-#1156 -> #1194-#1197, 12 changed lines (headers, Previous, Chain) only; #1150-#1198 recompute; verify-ledger post-anchor clean (boundary 382)",
    "test_summary": {
        "focused": "#592 parity and guard tests 7/7 on Node 22.24.0 and on Node 24.19.0",
        "node20_negative": "real Node 20.18.1: exit 1, [FAIL] unsupported-packaging-node: 20.18.1, no VSIX, no runtime directory",
        "test_node_22_windows_tar": "1494/1473 pass/9 fail/12 skipped: containmentMatrix x2 0xC0000409 (pre-existing); g4TokenTime (14/14 alone twice); verifyVoiceReleaseCandidate x6 (Windows bsdtar CRLF listing; 14 pass with GNU tar; files identical at base, main, HEAD)",
        "test_node_22_gnu_tar": "1494/1480 pass/2 fail/12 skipped: containmentMatrix x2 (pre-existing)",
        "test_node_24": "1634/1620 pass/2 fail/12 skipped: safeGitTimeout T9 (d) x2 (7/7 alone twice)",
        "npm_test": "ran once (no updater lock): 6311 passing, 29 pending, 20 failing (19 #532 15 s timeouts at 100% host CPU, RiskStore T19 (b) #528); architecture-index 21 passing; #502 Shadow Genome activation 2/2; no #707 failure. Isolated: 4 of 5 timeout files pass; deliveryReview timeouts persist (8, then 6, varying tests); T19 (b) fails (#528). Not attributable to this lane; not passed",
    },
    "open_admission_conditions": [
        "A1 hosted Full Test Suite (test:all) on the exact pushed head; local npm test did not pass",
        "A2 LD9 eight-target packaging under Node 22 and installed-host SQLite persistence by #502 evidence; #592 stays open",
        "#750 Node 22.12.0 packaging minimum not applied (open)",
        "#528 RiskStore T19 (b) open; not disabled",
    ],
    "version_bump": "not performed (hotfix; plan exclusions forbid bump, tag, CHANGELOG stamp)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": {
        "path": AUTH,
        "original_path": "<TEMP>/.../OWNER-OVERRIDE-AUTHORIZATION-8.md",
        "sha256": AUTH_SHA,
    },
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorization 8) for the #592 audit and substantiation/seal gates; it does not "
        "override technical findings, independent review, VETO decisions, required tests or evidence requirements"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
