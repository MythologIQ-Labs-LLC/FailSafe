"""Write the plan-723 iteration-14 implement gate (Phase 8, LD21 with the iteration-14 amendment).

Session 2026-12-10T0824-811214. human_oversight absent (accurate): no human reviewed this implementation, and
no owner authorization covers the implement gate (audit #1195 N3).
"""
import hashlib
import os
import subprocess

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-10T0824-811214"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
E = ".failsafe/governance/evidence/issue-723/"
REPORT = E + "IMPLEMENTATION-iter14.md"
PATHS = ["--", "FailSafe", "docs/FEATURE_INDEX.md", "docs/architecture"]
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
git = lambda *a: subprocess.check_output(["git", *a], text=True).strip()


def patch_id(base, head):
    diff = subprocess.check_output(["git", "diff", base, head, *PATHS])
    out = subprocess.run(["git", "patch-id", "--stable"], input=diff, capture_output=True, check=True)
    return out.stdout.decode().split()[0]


payload = {
    "ts": shadow_process.now_iso(),
    "files_touched": git("diff", "--name-only", "51bdb75c", "d9fc6dc7", *PATHS).splitlines(),
    "commits": [
        "c20792b5 (iteration-13 red: six differential test files alone)",
        "b32c621d (iteration-13 green; stopped at the #474 C4 regression, no gate or ledger entry)",
        "d9fc6dc7 (iteration-14 delta, one commit; scoped no-e2e token repeated verbatim)",
    ],
    "e1_prime": {
        "a_from_51bdb75c": patch_id("51bdb75c", "d9fc6dc7"),
        "b_from_plan_commit_ff66cca3": patch_id("ff66cca3", "d9fc6dc7"),
        "expected": ["c9114339f64fd376d61be5a0ec28b71311404603", "33451023e10d1b06dd222cf0992a911f8312da8b"],
    },
    "candidate_patch_sha256": "ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c",
    "delta_patch_sha256": "4282c8f471f99f695d4529540ff08677e55e19bff7235d04adc65bc4027ff7db",
    "red_green": "static #474 C4 conformance: 8 passing 1 failing at cafb1b5b; 9 passing at d9fc6dc7",
    "equivalence": "X1 T1 160, T2 17, T3 85, T4 17, 0 differences; X2 80/128, 29/77, 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e",
    "inventory": "static 426/426 (42c8d9af, 262bb1cf), diff exactly T5; plain titles 71 identical; host titles 47 relocated + 4 new",
    "razor": "62 files; table byte-identical to plan-iter14/razor-table-candidate.md apart from the revision label; 25 violations at HEAD, each equal to 9c70ad92; 0 nested ternaries on added or changed lines",
    "test_summary": {
        "node": "Node v24.19.0, npm 11.17.0, Git 2.55.0.windows.3 (Node 22 not installed)",
        "ci_commands": "127 passing 1 pending; 160 passing; 51 passing",
        "npm_test": "6463 passing, 35 pending, 2 failing (vendorVoiceSource:71, packageVoicePack:94; GNU tar host failures reproduced on 9c70ad92), architecture-index 19 passing",
        "test_node": "1616 tests, 1578 pass, 0 fail, 38 skipped",
        "test_ui": "264 passed, 4 skipped",
        "other": "compile, build:package rc 0; lint 0 errors 148 warnings; FX1003 91/91; citation-parity rc 0; runner-coverage PASS 828; ledger-fork rc 0; verify-ledger post-anchor clean; governance-health 8/8",
    },
    "e2e_gate": "release mode base 9c70ad92: AUDIT line for bootstrapServers.ts, PASS; installed-host step 4 PENDING (" + E + "INSTALLED-HOST-ACCEPTANCE-STEP4.md)",
    "e2e_token_authorization": {"path": E + "OWNER-E2E-TOKEN-AUTHORIZATION.md", "sha256": sha(E + "OWNER-E2E-TOKEN-AUTHORIZATION.md")},
    "intent_lock": ".qor/intent-lock/2026-12-10T0824-811214.json re-captured at cafb1b5b (plan 3be39ff4, audit fe77d1f5); iteration-13 lock kept as 2026-12-10T0824-811214.iter13-51bdb75c.json",
    "publication_boundary": "754 at d9fc6dc7 with and without the evidence (identical finding set); full test logs kept local, summaries committed",
    "source_revision": git("rev-parse", "HEAD"),
    "audited_source_revision": "cafb1b5b",
    "plan_sha256": hashlib.sha256(lf(PLAN)).hexdigest(),
    "report_path": REPORT,
    "report_content_hash": hashlib.sha256(lf(REPORT)).hexdigest(),
    "excluded_candidates": ["d5dccdf4 (receipt; separate candidate, exclusion is not rejection, implementation or resolution)"],
    "delivery_status": "implemented on local branch work/723-execbit; not pushed, sealed, merged or released",
}
m = ai_provenance.build_manifest("implement", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m), payload["report_content_hash"])
