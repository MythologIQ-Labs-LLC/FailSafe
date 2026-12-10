"""Write the plan-723 iteration-14 substantiate gate (Phase 8, LD21 with the iteration-14 amendment).

human_oversight override: authorized by the repository owner for this gate. The sixth
authorization (OWNER-OVERRIDE-AUTHORIZATION-6.md, received 2026-12-10T19:44:01Z) names the
"#723 plan iteration 14 ... seal (substantiation) gate" at 28ad20d7 / #1193, and its extension
(OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md, received 2026-12-10T20:44:35Z) names the seal
(substantiation) gate of iteration 14 at ff66cca3 / #1194, candidate patch id c9114339.
No human reviewed this gate; an independent AI adversarial Judge did. Run from the repository
root after SUBSTANTIATE-iter14.md is final and before ledger #1197 is appended (the seal hashes
are computed here the same way append_entry.py computes them).
"""
import hashlib
import os
import re
import subprocess

from qor.scripts import ai_provenance, gate_chain, ledger_hash, shadow_process
from qor.scripts.hash_guard import validate_sha256

SID = "2026-12-10T0824-811214"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/SUBSTANTIATE-iter14.md"
AUTH = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-6.md"
EXT = ".failsafe/governance/evidence/issue-723/OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md"
LEDGER = "docs/META_LEDGER.md"
PREVIOUS = "e7a31e3ca6144f2a9f7e9904a4674504900e96ad249c4a4294e81bb823f6abe3"
PLAN_SHA = "3be39ff47e78f532ecc4ecc0d91a00d2d406442134be0e7ec79247417833ee81"
os.environ["QOR_SKILL_ACTIVE"] = "substantiate"
os.environ["QOR_MODEL_FAMILY"] = "claude"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
git = lambda *a: subprocess.check_output(["git", *a])

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
tail = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
assert last == 1196 and tail == PREVIOUS, (last, tail)
assert hashlib.sha256(lf(PLAN)).hexdigest() == PLAN_SHA, "plan changed"
content = ledger_hash.content_hash(REPORT)
chain = ledger_hash.chain_hash(content, PREVIOUS)
for label, value in (("merkle_seal", chain), ("content_hash", content),
                     ("previous_hash", PREVIOUS), ("chain_hash", chain)):
    validate_sha256(value, label=label)
auth_sha = hashlib.sha256(git("cat-file", "blob", "HEAD:" + AUTH)).hexdigest()
ext_sha = hashlib.sha256(git("cat-file", "blob", "HEAD:" + EXT)).hexdigest()
assert auth_sha == "19662e26125ba43332e20dd973ad38be3214fe0e157b06cc6f0d6531bca5cae5", auth_sha
assert ext_sha == "d45bf8d1737933bcfcc3709720862754db9972787350f827fdf49d7319dc1ed7", ext_sha
payload = {
    "ts": shadow_process.now_iso(),
    "verdict": "PASS",
    "sealed": True,
    "merkle_seal": chain,
    "content_hash": content,
    "previous_hash": PREVIOUS,
    "ledger_entry": 1197,
    "reality_check": {"missing": [], "unplanned": [], "matches": 39},
    "intent_lock_state": "verified",
    "boundary_scope": "structural",
    "report_path": REPORT,
    "report_content_hash": content,
    "source_revision": git("rev-parse", "HEAD").decode().strip(),
    "implement_revision": "d9fc6dc746a99f8b132a3577fbc35d457e952e94",
    "audited_source_revision": "cafb1b5b",
    "plan_sha256": PLAN_SHA,
    "e1_prime": {"a_from_51bdb75c": "c9114339f64fd376d61be5a0ec28b71311404603",
                 "b_from_ff66cca3": "33451023e10d1b06dd222cf0992a911f8312da8b"},
    "candidate_patch_sha256": "ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c",
    "delta_patch_sha256": "4282c8f471f99f695d4529540ff08677e55e19bff7235d04adc65bc4027ff7db",
    "judge_runs": {
        "node": "v24.19.0",
        "compile": "rc 0 (out/ rebuilt)",
        "plain_mocha_governed_commit_13": "127 passing, 1 pending",
        "plain_mocha_github_checks_plus_snapshot": "160 passing",
        "vscode_test_host_7": "51 passing",
        "c4_static_conformance": "9 passing",
        "npm_test_default": "6463 passing, 35 pending, 2 failing (vendorVoiceSource.test.js:71, packageVoicePack.test.js:94; GNU tar, baseline-reproduced); census 621/621; architecture-index 19 passing, 5/5",
        "test_node": "1616 tests, 1578 pass, 0 fail, 38 skipped",
        "fx1003": "91/91",
        "eslint_changed": "rc 0",
        "citation_parity": "rc 0",
        "runner_coverage": "PASS 828",
        "verify_ledger": "post-anchor clean (boundary 382)",
        "governance_health": "8/8 OK",
        "ledger_fork": "rc 0",
        "publication_boundary": "754 = 754 (51bdb75c), identical set",
    },
    "equivalence": "X1 T1 160, T2 17, T3 85, T4 17, 0 differences; X2 1dc201ca (print byte-identical to plan-iter14)",
    "inventory": "426/426 (42c8d9af / 262bb1cf); diff byte-identical to plan-iter11/test-inventory.diff (T5)",
    "razor": "razor11-measure full range 9c70ad92...HEAD: table byte-identical to implement-iter14/razor-table-HEAD.md and to plan-iter14 apart from the revision label; no new or increased violation; every remaining violation equal to 9c70ad92; publishAdvisory 11/1",
    "c4_conformance": "static #474 C4 source-text check: 9 passing (github-checks row included); not a runtime test of publishAdvisory",
    "e2e_gate": "release mode base 9c70ad92: AUDIT line for bootstrapServers.ts, then PASS; PR-range change to the file is the one modal line",
    "disclosures": [
        "installed-host acceptance step 4 PENDING (owner action; merge-admission item; modal not covered until performed)",
        "inherited violations unchanged and disclosed (bootstrapServers.ts, sendGitHubRequest and its arrow, integration-contracts.test.cjs incl. five nested ternaries)",
        "fake credential tok_SECRET_value_1234 relocated to consumerHarness.ts:10, not allowlisted (owner decision)",
        "reportAdvisory test no longer asserts the health record; placement pinned by the static C4 check; orchestrator runtime test is a recommended follow-up",
        "host Node 24.19.0 (Node 22 not installed); prepush-validate not run (nothing pushed)",
    ],
    "excluded_candidates": ["d5dccdf4 (receipt; separate candidate, exclusion is not rejection, implementation or resolution)"],
    "human_oversight_note": "override authorized by the repository owner for this gate "
                            "(OWNER-OVERRIDE-AUTHORIZATION-6.md, received 2026-12-10T19:44:01Z, '#723 plan "
                            "iteration 14 seal (substantiation) gate'; extended to ff66cca3 / #1194 by "
                            "OWNER-OVERRIDE-AUTHORIZATION-6-EXTENSION.md, received 2026-12-10T20:44:35Z); "
                            "independent AI adversarial Judge review (PASS #1197); no human reviewed this gate; "
                            "the authorization is not a PASS; not a standing policy",
    "owner_authorization": [
        {"path": AUTH, "sha256": auth_sha},
        {"path": EXT, "sha256": ext_sha},
    ],
    "pending": ["installed-host acceptance step 4 (owner)", "O2 installed-host acceptance",
                "re-chain of branch-local entries", "exact-head hosted CI (incl. M5 natively)",
                "VSIX reconstruction", "merge admission"],
}
m = ai_provenance.build_manifest("substantiate", model_family="claude",
                                 human_oversight=ai_provenance.HumanOversight.OVERRIDE)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID,
                                     ai_provenance=m, skill="substantiate"))
print(content, PREVIOUS, chain, auth_sha, ext_sha)
