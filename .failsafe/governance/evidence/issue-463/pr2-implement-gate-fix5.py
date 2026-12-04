import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-fix5.md"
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
  "files_touched": ["FailSafe/extension/src/qorlogic/restoreAuthorization.ts", "FailSafe/extension/src/test/qorlogic/skillBackupRestore.test.cjs", "docs/architecture/integrations/qor-logic-consumer.md", "docs/FEATURE_INDEX.md"],
  "commits": ["52dfa17b", rev],
  "test_summary": {"command": "npm run test:node; npm test (vscode-test); test:runner-coverage; integration-contracts; governance:ledger-fork; verify-ledger --post-anchor", "passed": 6263, "failed": 0, "skipped": 34, "full_gate": "tree 52dfa17b: compile 0; lint 0 errors; test:node 1331 (1320 pass, 0 fail, 11 skipped); vscode-test 6263 passing 34 pending 0 failing (593/593), architecture 19; runner-coverage PASS 785; integration-contracts 91/91; T2.15 h-j red-first and mutation evidence in report"},
  "source_revision": rev, "audited_source_revision": "8557166c", "plan_sha256": plan_sha,
  "intent_lock": {"plan_hash": plan_sha, "audit_hash": "3ffd114d3cb894bc836d63c6d74bf5f4e5efa50b1a171649d08fae2accb34b22", "head_commit": "7e638bbff30eea5d84cc3d7404a152aa7484826c", "verify": "VERIFIED: 2026-12-02T0315-a147ec"},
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
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 11); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 11, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 plan iteration 11 (audit PASS #1082), answering SUBSTANTIATE VETO #1081. S1: qor-implement Step 5.5 run first, before any source or test edit: intent_lock capture LOCKED and verify VERIFIED for session 2026-12-02T0315-a147ec, binding plan bee0c179 (iteration 11), audit 3ffd114d (AUDIT-PR2-PLAN-iter11.md, equal to .agent/staging/AUDIT_REPORT.md) and head 7e638bbf; iteration 10 (06417080) skipped the capture (seal #1081 S1) and no hash-bound record was edited. O1, commit 52dfa17b: restoreAuthorization.ts refusalText makes a BLOCK or ESCALATE with missing, non-string, empty or whitespace-only text refuse with verdict-malformed; only status exactly ALLOW authorizes. T2.15 (h)-(j) per-variant red recorded (missing-text variants wrote; empty, whitespace and non-string refused with the wrong label), (j) mutation red, refusalText mutation red, all green after the fix. test:node 1331 (1320 pass, 0 fail); vscode-test 6263 passing 0 failing; lint 0 errors. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
