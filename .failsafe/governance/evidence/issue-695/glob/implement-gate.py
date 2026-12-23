"""Write the implement gate for the #695 glob lane, Phases 1-3 (IMPLEMENT.md).

Usage (repository root, QOR_SKILL_ACTIVE=implement, QOR_MODEL_FAMILY=claude):
    python .failsafe/governance/evidence/issue-695/glob/implement-gate.py
human_oversight is ABSENT: an AI Specialist subagent made the merge, the dependency change and the verification;
no human reviewed it. Adapted from issue-528-b224/implement-merge-a5cbf1a9-gate.py; only the inputs, results and
texts changed.
"""
import hashlib
import subprocess
import sys

from qor.scripts import ai_provenance, gate_chain, shadow_process

SID = "2026-12-22T1444-1f6723"
PLAN = ".failsafe/governance/plans/plan-695-glob-bundled-minimatch.md"
PLAN_SHA = "3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d"
AUDIT = ".agent/staging/AUDIT_REPORT.md"
AUDIT_SHA = "a7eff66941daf86958755954dda3716e76d00ea3ec3387cbb9c377ad0a4c2a6e"
REPORT = ".failsafe/governance/evidence/issue-695/glob/IMPLEMENT.md"
AUTH15 = ".failsafe/governance/evidence/issue-695/glob/OWNER-OVERRIDE-AUTHORIZATION-15.md"
MAIN = "0debfad1ed09ce88f1a4d0a4382cddf5126223a8"
MERGE = "71690759"
PRE_MERGE = "0185fe2fa65897ebb9e89f6b55ef5a227f2d11bf"
DEPS = "8a235a70"
LANE_FILES = [
    "FailSafe/extension/package-lock.json",
    "FailSafe/extension/package.json",
    "FailSafe/extension/src/test/scripts/globBundle.test.cjs",
    "FailSafe/extension/src/test/scripts/globInlinedMatcher.test.cjs",
    "FailSafe/extension/src/test/scripts/globVerified.cjs",
]

TEST_GATE = (
    "head 8a235a70 on Node v24.19.0 / npm 11.17.0: npm ci, compile, bundle rc 0; G1-G6 and B1-B4 13/13 "
    "(merged tree before LD2: 6 pass, 7 fail as planned); main.js 8bfd3513 inlines glob 15.0.7 esm e3493811 "
    "(census minimatch 11.0.14-11.0.16); section-diff 2 expected sections; glob-parity PARITY; FX344 mocha 11/11; "
    "npm audit --omit=dev 1 low (hono, pre-existing, no glob/minimatch record); full audit equal to main; "
    "host VSIX main.js equal, validate-vsix PASS; lint 0 errors 145 warnings; runner coverage 842 PASS; "
    "test:node 1692 tests, 1674 pass, 6 fail (verifyVoiceReleaseCandidate Windows tar; 14/14 pass alone "
    "with GNU tar), 12 skipped; npm test: ran once, 6587 passing, 33 pending, 2 failing (RiskStore T19 (b) open #528; #532 deliveryReview currency 15 s timeout), architecture-index 21 passing; rc 1")


def lf_sha(path: str) -> str:
    return hashlib.sha256(open(path, "rb").read().replace(b"\r\n", b"\n")).hexdigest()


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], text=True).strip()


def check_inputs() -> None:
    if lf_sha(PLAN) != PLAN_SHA:
        sys.exit("refused: plan changed since audit")
    if lf_sha(AUDIT) != AUDIT_SHA:
        sys.exit("refused: staged audit report is not the iteration 2 PASS report")
    if git("rev-parse", f"{MERGE}^2") != MAIN or git("rev-parse", f"{MERGE}^1") != PRE_MERGE:
        sys.exit("refused: the merge commit does not join the lane head and main 0debfad1")
    if git("rev-parse", f"{DEPS}^1") != git("rev-parse", MERGE):
        sys.exit("refused: the dependency commit does not follow the merge")
    if git("merge-base", "--is-ancestor", DEPS, "HEAD") != "":
        sys.exit("refused: HEAD does not descend from the dependency commit")
    diff = git("diff", "--name-only", MAIN, "HEAD", "--", "FailSafe", ".github").split("\n")
    if sorted(diff) != sorted(LANE_FILES):
        sys.exit("refused: FailSafe/.github diff against main is not the lane's files")
    dep = git("diff", "--name-only", MERGE, DEPS).split("\n")
    if sorted(dep) != sorted(LANE_FILES[:2]):
        sys.exit("refused: the dependency commit is not the two package files alone")


def main() -> None:
    check_inputs()
    payload = {
        "ts": shadow_process.now_iso(), "target": PLAN, "plan_sha256": PLAN_SHA,
        "audit_report": {"path": AUDIT, "sha256": AUDIT_SHA},
        "files_touched": LANE_FILES, "commits": ["3dba0542", "0185fe2f", MERGE, DEPS],
        "test_summary": {
            "command": "node --test globInlinedMatcher.test.cjs globBundle.test.cjs on the head build; Phase 3 "
                       "verification; lint, test:runner-coverage, test:node, npm test",
            "passed": 13, "failed": 0, "skipped": 0, "full_gate": TEST_GATE},
        "toolchain": {"node": "v24.19.0", "npm": "11.17.0", "os": "Windows 11 Pro 10.0.26300"},
        "source_revision": DEPS, "merged_main": MAIN, "pre_merge_head": PRE_MERGE,
        "report_path": REPORT, "report_content_hash": lf_sha(REPORT),
        "owner_authorization_15": {"path": AUTH15, "sha256": lf_sha(AUTH15),
                                   "source_sha256": "643ac9043e2c99013bc48a20f67f2c6ce3168705e08632b69682e0f4fd341e47"},
        "deviations": ("Phase 2 before 2026-12-31T17:46:32Z with a Dependency admission override line for glob@15.0.7 "
                       "only, under owner authorization 15 (supersedes authorization 13's no-cooling-exception and "
                       "the plan's Q1/Phase 2/D3 text for that package; plan not edited); section-diff base is the "
                       "merged tree's pre-LD2 build (main 0debfad1); npm audit --omit=dev 1 low hono record "
                       "pre-existing on main; citation labels O1/O2"),
        "delivery_status": "implemented (Phases 1-3); not sealed, pushed or merged; nothing released or published "
                           "changed; #695 stays open for dev-only copies and release",
    }
    manifest = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
    out = gate_chain.write_gate_artifact(
        phase="implement", payload=payload, session_id=SID, ai_provenance=manifest, skill="implement")
    print(SID, out, payload["report_content_hash"])


if __name__ == "__main__":
    main()
