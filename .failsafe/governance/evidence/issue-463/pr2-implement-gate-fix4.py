import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-fix4.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    import json
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
payload = {"ts": ts,
  "files_touched": ["FailSafe/extension/src/qorlogic/restoreAuthorization.ts", "FailSafe/extension/src/qorlogic/skillBackups.ts", "FailSafe/extension/src/extension/embeddedRuntimeActivation.ts", "FailSafe/extension/src/extension/main.ts", "FailSafe/extension/src/test/qorlogic/skillBackupRestore.test.cjs", "FailSafe/extension/src/test/qorlogic/legacyInstallClassify.test.cjs", "docs/architecture/integrations/qor-logic-consumer.md", "docs/FEATURE_INDEX.md"],
  "commits": ["06417080", rev],
  "test_summary": {"command": "npm run test:node; npm test (vscode-test); test:runner-coverage; integration-contracts; governance:ledger-fork; verify-ledger --post-anchor", "passed": 6263, "failed": 0, "skipped": 34, "full_gate": "merged tree (06417080 + main ad94b9dd): compile 0; lint 0 errors; test:node 1316 (1305 pass, 0 fail, 11 skipped); vscode-test 6263 passing 34 pending 0 failing (593/593), architecture 19; runner-coverage PASS 785; integration-contracts 91/91; ledger-fork rc 0; verify-ledger post-anchor clean"},
  "source_revision": rev, "audited_source_revision": "ae35664f", "plan_sha256": plan_sha,
  "merged_main": "ad94b9dd",
  "report_path": REPORT, "report_content_hash": content,
  "delivery_status": "implemented; not sealed, merged or released"}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m))

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
entry = f"""
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 10); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 10, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 restore authorization (GitHub Codex P1 on 10006693; plan iteration 10, audit PASS #1079, recorded as #1073 before re-chain). Commit 06417080: failsafe.qorlogic.restoreSkills plans the restore without writing, evaluates every final destination through EnforcementEngine.evaluateAction (fresh intent read, 10 s bound per evaluation) and writes only when every verdict is ALLOW and the re-verified set equals the authorized set; no gate, BLOCK, ESCALATE, rejection or timeout refuses with nothing written. T2.15 (a)-(g) and T2.8 green. Declared deviation: optional rel on RestoreDestination labels refusals only; decisions use path and exists. Merged main ad94b9dd (#682) and re-chained branch entries #1050-#1073 to #1056-#1079 (LEDGER-RECHAIN-R2.md). vscode-test 6263 passing 0 failing; test:node 1316 (1305 pass, 0 fail); lint 0 errors. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
