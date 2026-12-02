import hashlib, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0439-1cb474"
PLAN = ".failsafe/governance/plans/plan-v610-682-mcp-admission.md"
REPORT = ".failsafe/governance/evidence/issue-682/IMPLEMENTATION-fix1.md"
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
  "files_touched": ["FailSafe/extension/src/integrations/mcp/McpClientHost.ts", "FailSafe/extension/src/integrations/mcp/mcpSession.ts", "FailSafe/extension/src/integrations/mcp/mcpDiscovery.ts", "FailSafe/extension/src/integrations/mcp/mcpDeadline.ts", "FailSafe/extension/src/integrations/mcp/protocolCaptureTransport.ts", "FailSafe/extension/src/integrations/mcp/index.ts"],
  "commits": ["30d557ce", rev],
  "test_summary": {"command": "npm run test:node; npm test (vscode-test); npm run test:runner-coverage", "passed": 6267, "failed": 0, "skipped": 34, "full_gate": "test:node 1283 (1272 pass, 0 fail, 11 skipped); vscode-test 6267 passing 0 failing; FX800 15/15; admission 16/16 + QST 11/11; real-SDK QST-35 8/8; Bicameral and Open Design suites green; runner-coverage PASS"},
  "source_revision": rev, "audited_source_revision": "37729c0b", "plan_sha256": plan_sha,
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
### Entry #{n}: IMPLEMENT - plan-v610-682-mcp-admission (iteration 2); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 2, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for the #682 post-seal fix (plan iteration 2 unchanged). Commit 30d557ce: withDeadline attaches the work handlers before the already-aborted check, so an aborted call no longer leaves an unhandled SDK rejection (GitHub Codex P2 on 42410fd3; seal observation O1; LD6). New mcpDeadline.abort.test.cjs red then green. test:node 1283 (1272 pass, 0 fail); vscode-test 6267 passing 0 failing; runner-coverage PASS. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
