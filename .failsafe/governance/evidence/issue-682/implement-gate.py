import hashlib, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0439-1cb474"
PLAN = ".failsafe/governance/plans/plan-v610-682-mcp-admission.md"
REPORT = ".failsafe/governance/evidence/issue-682/IMPLEMENTATION.md"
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
  "commits": ["954ec908", "ce87d606", "2b48befe", "2eb2e464", rev],
  "test_summary": {"command": "npm run test:node; npm test (vscode-test); npm run test:runner-coverage", "passed": 6267, "failed": 0, "skipped": 34, "full_gate": "test:node 1281 (1270 pass, 0 fail, 11 skipped); vscode-test 6267 passing 0 failing; FX800 15/15; admission 16/16 + QST 11/11; real-SDK QST-35 8/8; Bicameral and Open Design suites green; runner-coverage PASS"},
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

**Decision**: IMPLEMENT record for the #682 shared MCP admission correction (plan iteration 2, audit PASS #1051 on this branch). Commits 954ec908, ce87d606, 2b48befe, 2eb2e464: atomic admission, generation-owned teardown with the SDK close handler chained, protocol capture, opt-in strict discovery, deadlines (60 s legacy, shorter only in strict mode), generation-checked calls on a frozen argument snapshot taken before authorizeCall, no retry. A1-A16 red/green as planned (6 pass, 10 fail on the original host; 16/16 after); real-SDK stdio QST-35 8/8; vscode-test 6267 passing 0 failing; test:node 0 failures; Bicameral and Open Design unchanged and green, create_artifact refused on both entry points. FEATURE_INDEX FX1023-FX1024 (renumbered to avoid #463 PR-2 FX1017-FX1022). Branch-local ledger; whichever of #682 and #463 PR-2 merges second re-chains. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
