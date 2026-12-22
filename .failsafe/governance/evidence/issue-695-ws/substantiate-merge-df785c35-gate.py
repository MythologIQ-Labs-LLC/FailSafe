"""Write the substantiate gate for plan-695-ws-8-23-2-lockfile.md (iteration 3), SESSION SEAL #1193.

Round-2 re-seal of the #695 ws 8.23.4 and minimatch 11.0.10 lock change on the tree merged with main
df785c35 (merge be306431, pre-seal head 8e0ef4b1). human_oversight is OVERRIDE under owner
authorizations 8, 9 and 10; owner authorization 12 is noted for its #756 directive (retain minimatch
11.0.10 provisionally; the shipped copy is not remediated). The reviewer is a fresh-context independent
AI Judge (Claude); no human reviewed this gate. The override softens no finding and waives no test.
The record is SUBSTANTIATE-merge-df785c35.md in this folder.

Usage (repository root, env QOR_SKILL_ACTIVE=substantiate QOR_MODEL_FAMILY=claude):
  python .failsafe/governance/evidence/issue-695-ws/substantiate-merge-df785c35-gate.py
"""
import hashlib
from pathlib import Path

from qor.scripts import ai_provenance, gate_chain, ledger_hash

SID = "2026-12-22T0245-195c06"
EV = ".failsafe/governance/evidence/issue-695-ws/"
PLAN = ".failsafe/governance/plans/plan-695-ws-8-23-2-lockfile.md"
PLAN_SHA = "fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2"
REPORT = EV + "SUBSTANTIATE-merge-df785c35.md"
AUTHS = (
    (".failsafe/governance/evidence/minimatch-11.0.10/OWNER-OVERRIDE-AUTHORIZATION-8.md",
     "0142f98e422f5d8d47ac61fc68849ac42462eea8e1daf71632c5b2fcfedad855"),
    (EV + "OWNER-AUTHORIZATION-9.md", "710221e3c8810dc32c06f8821287fdcf67e7960ba8bb1253d01fe09f0be95437"),
    (EV + "OWNER-AUTHORIZATION-10.md", "09c8ffa7fc7f2ba13fb4badce8c93be663f857414d61e372308b574d14c8f698"),
)
AUTH12_SHA = "e176617404f86d04cf38c359553beee1852d91eaa0589325f7986be0c1c00be8"
CONTENT = "bcee7f71dab5aa2f097f0d4793777abc33eacc6da767d2aa79a1bbb3ffa6b0b8"
PREVIOUS = "d19527db824e9c1c463f52a71dbfd0d7aec1b085d4bd592c331ccd9d80d97e3b"
HEAD = "8e0ef4b1611958a5346bc878272404e740ab9c91"
MERGE = "be306431c8f52edd989cb09f7be03037d97adcca"
BASE = "df785c35847bd9d5db3cbdd978fb09722068a414"

for path, want in ((PLAN, PLAN_SHA),) + AUTHS:
    got = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if got != want:
        raise SystemExit(f"{path} sha256 {got} is not {want}")
if ledger_hash.content_hash(REPORT) != CONTENT:
    raise SystemExit("SUBSTANTIATE-merge-df785c35.md changed after the seal hashes were computed")
CHAIN = ledger_hash.chain_hash(CONTENT, PREVIOUS)

payload = {
    "ts": "2026-12-22T16:20:00Z",
    "verdict": "PASS",
    "merkle_seal": CHAIN,
    "content_hash": CONTENT,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1193,
    "entry_id": "2e62393777a4",
    "reality_check": {
        "missing": [],
        "unplanned": ["evidence-folder governance tooling and .qor records (no build-path file)",
                      "FX922 surface-lint WARN event line in docs/PROCESS_SHADOW_GENOME.md"],
        "matches": 10,
    },
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "source_revision": HEAD,
    "merge": MERGE,
    "base": BASE,
    "plan_sha256": PLAN_SHA,
    "lock_blob": "3393021f7b57b18570419eb6acf38df91f9ef3ea",
    "package_json_blob": "58dbcd373e02a414c2bd15554ef13f10a0d736a9",
    "ssdf_practices": "PS.2.1, RV.1.1, RV.1.2, RV.2.1",
    "toolchain": {"os": "Windows 11 Pro 10.0.26300", "node": "v24.19.0", "npm": "11.17.0",
                  "python": "3.11.9", "qor_logic": "0.176.1"},
    "ledger_rechain": "main #1178 6932a9a2 through #1192 d19527db recomputed with chain_hash; main META_LEDGER "
                      "and SHADOW_GENOME are byte prefixes; branch-local-r2 tails equal 84ebab54; masked diff "
                      "equal (39 and 2 unmasked lines); SG citation Entry #1168 -> #1186 correct; verify-ledger "
                      "post-anchor clean (boundary 382)",
    "test_summary": {
        "dependency_floor": "7/7",
        "test_node": "three full runs: 1615/1627 pass 0 fail; 1614 pass 1 FAIL (T13 (h) winget Store-alias probe inside LD20, intermittent, host-dependent; adversarial suite 11/11 three times standalone); 1615/1627 pass 0 fail",
        "ld10_mocha": "85 passing, 0 failing (--exit)",
        "ld10_playwright": "19 passed (websocket-origin 3, ws-broadcasts 16; cached chromium_headless_shell-1208)",
        "npm_test": "NOT RUN: VS Code update mutex held (Code is currently being updated); one attempt; "
                    "updater not touched; admission condition A1",
        "npm_audit_omit_dev": "0 records",
        "npm_audit_full": "21 records, no ws; glob and minimatch records remain",
        "bundle": "main.js 5fc773b2 (main df785c35) -> 4564c3f8; only differing dist file of 151; "
                  "6 sections, all node_modules/ws/lib",
        "vsix": "not re-run by the Judge; implementer record",
    },
    "advisory_recheck": "no ws advisory range includes 8.23.4 (global database 8, websockets/ws repository 9, "
                        "Dependabot #197 < 8.23.0); registry and npm pack integrity equal the lock for ws 8.23.4 "
                        "and minimatch 11.0.10; Q2 stop condition not fired",
    "shipped_remediation": "shipped minimatch NOT remediated: the bundle takes glob 14.0.6's pre-minified "
                           "index.min.js with its own inlined minimatch (11.0.5); minimatch 11.0.10 retained "
                           "provisionally under owner authorization 12; exposure tracked in the #695 glob lane",
    "open_admission_conditions": [
        "A1 npm test or hosted Full Test Suite on the exact head",
        "A2 bundled glob/minimatch advisory exposure, #695 glob lane (owner authorization 12)",
        "A3 alert closure (#197 ws, #193 and #192 minimatch) observable only after merge; #196, #183 stay (dev)",
        "A4 Node 22 by CI only",
        "disclosed: intermittent test:node T13 (h) winget probe failure in 1 of 3 full runs; not attributed to this lane",
        "A5 re-merge, re-chain and re-seal if main moves before merge",
    ],
    "version_bump": "not performed (change_class governance; plan forbids version change and tag)",
    "tag": "none",
    "sealed": True,
    "owner_authorization": [{"path": p, "sha256": s} for p, s in AUTHS],
    "owner_directive_noted": {"authorization": 12, "sha256": AUTH12_SHA, "committed": False},
    "human_oversight_note": (
        "independent AI Judge review; no human reviewed this gate. human_oversight override authorized by "
        "the repository owner (authorizations 8, 9 and 10) for the minimatch/ws audit and seal gates; "
        "authorization 12 noted (retain minimatch 11.0.10 provisionally; shipped copy not remediated). It does "
        "not override technical findings, independent review, VETO decisions, required tests or evidence "
        "requirements"
    ),
}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(CHAIN)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m,
                                     skill="substantiate"))
