import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-iter24-C3.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    import json
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
FILES = ["FailSafe/extension/src/test/qorlogic/substrate/secretScannerOutput.test.cjs",
         "FailSafe/extension/src/qorlogic/containment.ts"]
payload = {"ts": ts,
  "files_touched": FILES,
  "commits": ["8029c39c", "00df75f9", rev],
  "test_summary": {"command": "npm run compile; npm run lint; npm run test:citation-parity; npm run test:node; PR-2 suites T2.16/17/18/21", "passed": 1511, "failed": 0, "skipped": 35,
    "full_gate": "tree 00df75f9: compile 0; lint 0 errors 137 warnings; citation-parity OK; test:node 1546 (1511 pass, 0 fail, 35 skipped); T2.16 25/25, T2.17 30+1 skip, T2.18 16+1 skip (POSIX rows on win32), T2.21 write 72+16 skip, read 41+6 skip; red at 8029c39c: (d) W7 W8 W9 W14 W16 W18 W20 W23 misclassified, (e1) (e2) fail at ok, (e3) passes; MC3a-d each fail their named rows, file restored byte-identical; vscode-test not re-run"},
  "source_revision": rev, "audited_source_revision": "b9f0b2ae", "plan_sha256": plan_sha,
  "intent_lock": {"plan_hash": plan_sha, "audit_hash": "2ffca2e58a737eca6c70344eee7fe286769de2bbdabd6b36b41adf581fd3af3a", "head_commit": "b9f0b2ae20ce0801a6811ebaaeab86624a474bf8", "captured_ts": "2026-12-03T21:44:42.394170Z", "verify": "VERIFIED: 2026-12-02T0315-a147ec"},
  "scope": "plan iteration 24 C3 only; C4 is the seal's evidence check; publication block and quota failover untouched",
  "report_path": REPORT, "report_content_hash": content,
  "delivery_status": "implemented (iteration 24 C3); not sealed, merged or released"}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m))

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
entry = f"""
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 24, C3); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 24, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 plan iteration 24 (audit PASS #1106), C3 only (Codex P1, component-aware isWithinFolded). Step 5.5: verdict_reconcile 0 findings; intent_lock LOCKED and VERIFIED (plan 69f4b888, audit 2ffca2e5, head b9f0b2ae). Commit 8029c39c (tests first): T2.18 (d) isWithinFolded matrix W1-W25 / P1-P13 built from the fixture root, (e1) (e2) TEMP at <ws>/..temp and <ws>/..temp/x refuse temp-inside-workspace with 0 invoker and 0 mkdtempSync calls (RC97), (e3) sibling scans; red on unchanged source: W7 W8 W9 W14 W16 W18 W20 W23, (e1), (e2). Commit 00df75f9: one line of containment.ts (170 lines, cap 170); green. Mutations MC3a-MC3d each fail their named rows (MC3c also fails the T2.18 parse-error case, disclosed); file restored byte-identical. Scratch reproduction at the head: ..temp, ..temp/x, ..foo, ..., '.. ' all refuse. test:node 1546 (1511 pass, 0 fail, 35 skipped); lint 0 errors; boundary 724, 0 added. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
