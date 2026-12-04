import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-fix6-addendum.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    import json
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
FILES = ["FailSafe/extension/src/test/qorlogic/containmentFixtures.cjs",
  "FailSafe/extension/src/test/qorlogic/containmentMatrix.write.test.cjs",
  "FailSafe/extension/src/test/qorlogic/containmentMatrix.read.test.cjs"]
payload = {"ts": ts,
  "files_touched": FILES,
  "commits": ["6f47cc68", rev],
  "test_summary": {"command": "npm run compile; npm run lint; npm run test:node; PR-2 suites; test:runner-coverage; integration-contracts", "passed": 1503, "failed": 2, "skipped": 34,
    "full_gate": "tree 6f47cc68: compile 0; lint 0 errors 137 warnings; test:node 1539 (1503 pass, 2 fail: T13 (g) and LD20, pre-existing as at #1097/#1098, 34 skipped); matrix write 88 (72 pass, 16 skip EPERM), matrix read 41 pass 6 skip; runner-coverage PASS 791; integration-contracts 91/91; mutations M1 43, M2 36, M3 34, M13 12, existsSync-for-lstat 10 (new rows red as named); vscode-test not re-run (node --test files only)"},
  "source_revision": rev, "audited_source_revision": "0a57d07f", "plan_sha256": plan_sha,
  "intent_lock": {"plan_hash": plan_sha, "audit_hash": "4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535", "head_commit": "e202986f34a5c9cf800e7c7c13ab496fde75439c", "captured_ts": "2026-12-03T19:47:57.922522Z", "verify": "VERIFIED: 2026-12-02T0315-a147ec", "recaptured_after": "S1 history rewrite (captured head 0694026c became 0a57d07f)"},
  "amends": ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-fix6.md",
  "answers": "SUBSTANTIATE VETO #1098 S2, S3",
  "report_path": REPORT, "report_content_hash": content,
  "delivery_status": "implemented (addendum); not sealed, merged or released"}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m))

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
entry = f"""
### Entry #{n}: IMPLEMENTATION ADDENDUM - plan-v610-463-pr2-embedded-consumption (iteration 22); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 22, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized; amends `IMPLEMENTATION-PR2-fix6.md`, #1097)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENTATION ADDENDUM for #463 PR-2 plan iteration 22, answering SUBSTANTIATE VETO #1098 grounds S2 and S3 (S1 is answered by the iteration-14 redaction and the #1087-#1098 re-chain, REDACTION-PR2-iter14.md). Step 5.5: the intent lock was re-captured after the S1 history rewrite (head 0694026c became 0a57d07f; plan 6835d5f7 and audit 4929bd41 unchanged; new head e202986f; VERIFIED); verdict_reconcile 0 findings. Commit 6f47cc68 (test-only): S2 replaces the two nested ternaries in the T2.21 matrix files with a shared UNSAFE lookup; S3 adds the missing S4 (6a) cells (a), (b), (e) file and junction, (f), (g), (i), (j), (o) and the S3 (6a) file cells (a), (e), (f), plus an unprivileged dangling-junction-at-destination row (RC30). Mutations: M3 turns S4 (i) (6a) RC38 into RC40 as named, existsSync-for-lstat turns the dangling-junction row red (10 rows), M1/M2/M13 redden the new (g), (j), (o) cells. Disclosure 7 corrected. test:node 1539 (1503 pass, 2 fail pre-existing T13 (g) and LD20, 34 skipped); lint 0 errors. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
