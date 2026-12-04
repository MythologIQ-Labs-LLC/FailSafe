import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-iter23-C1.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    import json
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
FILES = ["FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs"]
payload = {"ts": ts,
  "files_touched": FILES,
  "commits": ["81de773a", rev],
  "test_summary": {"command": "npm run compile; npm run lint; npm run test:citation-parity; npm run test:node; T2.x suites", "passed": 1505, "failed": 0, "skipped": 34,
    "full_gate": "tree 81de773a: compile 0; lint 0 errors 137 warnings; citation-parity rc 0; test:node 1539 (1505 pass, 0 fail, 34 skipped); T2.x suites green (EPERM skips only); red step: __pycache__/x.py[c] passed under the old helper and failed ERR_ASSERTION under the new; vscode-test not re-run (node --test file only)"},
  "source_revision": rev, "audited_source_revision": "468b57f8", "plan_sha256": plan_sha,
  "intent_lock": {"plan_hash": plan_sha, "audit_hash": "5cf0f9de8eb35beaeec24e818c8730579878b3a9a03450f82048d2a65410efe1", "head_commit": "468b57f885f0e8014247e9c6fd0cecdb352c5a6f", "captured_ts": "2026-12-03T20:53:12.236966Z", "verify": "VERIFIED: 2026-12-02T0315-a147ec"},
  "scope": "plan iteration 23 C1 only; alert #31 left to owner decision P2-1",
  "report_path": REPORT, "report_content_hash": content,
  "delivery_status": "implemented (iteration 23 C1); not sealed, merged or released"}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m))

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
entry = f"""
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 23, C1); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 23, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 plan iteration 23 (audit PASS #1102), C1 only (CodeQL js/incomplete-sanitization, alert #55). Step 5.5: intent_lock LOCKED and VERIFIED (plan 9893a4ec, audit 5cf0f9de, head 468b57f8); verdict_reconcile reported one report-format finding (Target line followed by a comma, not matched by the dialect), disclosed. Commit 81de773a (test-only): T2.2 rejectsCorrupt compares the message by string equality through an assert.rejects validation function; call sites unchanged; 246 lines. Red step in-repo: expected path __pycache__/x.py[c] passed under the old helper and failed ERR_ASSERTION under the new one. Alert #31 untouched (owner decision P2-1). test:node 1539 (1505 pass, 0 fail, 34 skipped); lint 0 errors; citation-parity rc 0. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
