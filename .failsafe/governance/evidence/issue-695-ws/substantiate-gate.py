"""Write the substantiate gate for plan-695-ws-8-23-2-lockfile.md (iteration 3), SESSION SEAL #1173.

The seal covers the ws 8.23.4 cycle and re-verifies the minimatch 11.0.10 lock change on the tree
merged with main 12666aee. human_oversight is OVERRIDE under owner authorizations 8, 9 and 10, which
cover the minimatch/ws audit and seal gates. The reviewer is a fresh-context independent AI Judge
(Claude); no human reviewed this gate. The override does not override technical findings, independent
review, VETO decisions, required tests or evidence requirements. The record is SUBSTANTIATE.md in this
folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-695-ws/substantiate-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0245-195c06"
EV = ".failsafe/governance/evidence/issue-695-ws/"
PLAN = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
PLAN_SHA = "fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2"
REPORT = EV + "SUBSTANTIATE.md"
AUTHS = (
    (".failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md",
     "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"),
    (EV + "OWNER-AUTHORIZATION-9.md", "710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437"),
    (EV + "OWNER-AUTHORIZATION-10.md", "09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698"),
)
CONTENT = "1af9eb44b63b8bb2e6d6100fce57bfd8b91b007b077c9cb69450d537674d6e60"
PREVIOUS = "52469334f20fb2dcb69c347f02d9955759df0401e18d75e6452700403c8f75d5"
HEAD = "4491c83b819808fe861f78216d68a3ef1da7103b"
BASE = "12666aee1b56a3500bb7e522634a91546420b132"

for path, want in ((PLAN, PLAN_SHA),) + AUTHS:
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE.md changed after the seal hashes were computed")
CHAIN = ledger_hash.chain_hash(CONTENT, PREVIOUS)

payload = {
    "ts": "2026-12-22T04:10:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1173,
    "entry_id": "04907f502765",
    "reality_check": {
        "missing": [],
        "unplanned": ["docs/PROCESS_SHADOW_GENOME.md.lock (0-byte runtime sidecar added by merge 666332ef; "
                      "removed from the index by the seal commit)",
                      "evidence-folder governance tooling and .qor records (no build-path file)"],
        "matches": 10,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "base": BASE,
    "implementation_commits": ["240c9e43", "666332ef", "4491c83b"],
    "plan_sha256": PLAN_SHA,
    "lock_blob": "3393021f7b57b18570419eb6acf38df91f9ef3ea",
    "package_json_blob": "58dbcd373e02a414c2bd15554ef13f10a0d736a9",
    "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2, RV.2.1",
    "toolchain": {"os": "Windows 11 Pro 10.0.26300", "node": "v24.19.0", "npm": "11.17.0",
                  "python": "3.11.9", "qor_logic": "0.176.1"},
    "ledger_rechain": "main #1160 cd60bfca through #1172 52469334 recomputed with chain_hash; main META_LEDGER "
                      "and SHADOW_GENOME are byte prefixes; masked diff equal (33 and 2 unmasked lines); "
                      "verify-ledger post-anchor clean (boundary 382)",
    "test_summary": {
        "dependency_floor": "7/7",
        "test_node": "1627 tests, 1615 pass, 0 fail, 12 skipped",
        "ld10_mocha": "85 passing, 0 failing (--exit)",
        "ld10_playwright": "19 passed (websocket-origin 3, ws-broadcasts 16; cached chromium_headless_shell-1208)",
        "npm_test": "NOT RUN: VS Code update mutex held (Code is currently being updated); one attempt; "
                    "admission condition A1",
        "npm_audit_omit_dev": "0 records",
        "npm_audit_full": "21 records, no ws; minimatch record covers 4 dev nested copies only",
        "bundle": "main.js 2908666c (main 12666aee) -> 6360d781; only differing dist file of 151; "
                  "6 sections, all node_modules/ws/lib",
        "vsix": "not re-run by the Judge; implementer record",
    },
    "advisory_recheck": "no ws advisory range includes 8.23.4 (global database, websockets/ws repository, "
                        "Dependabot); registry and tarball integrity equal the lock; Q2 stop condition not fired",
    "shipped_remediation": "minimatch NOT remediated in shipped code: glob 14.0.6 inlines minimatch 11.0.5 "
                           "(inside GHSA-49wm-jrhm-7jr8); ws 8.23.4 ships in main.js",
    "open_admission_conditions": [
        "A1 npm test or hosted Full Test Suite on the exact head",
        "A2 owner decision on minimatch maintainer advisories GHSA-2mvf-44v5-7m6v, GHSA-49wm-jrhm-7jr8, "
        "GHSA-x3pc-7mcg-p4r2 (shipped inlined 11.0.5 inside GHSA-49wm); not resolved here",
        "A3 alert closure (#197 ws, #193 and #192 minimatch) observable only after merge; #196, #183 stay (dev)",
        "A4 Node 22 by CI only",
        "A5 re-merge, re-chain and re-seal if another lock change lands on main first",
    ],
    "version_bump": "not performed (change_class governance; plan forbids version change and tag)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": [{"path": p, "sha256": s} for p, s in AUTHS],
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorizations 8, 9 and 10) for the minimatch/ws audit and seal gates; it "
        "does not override technical findings, independent review, VETO decisions, required tests or "
        "evidence requirements"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(CHAIN)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
