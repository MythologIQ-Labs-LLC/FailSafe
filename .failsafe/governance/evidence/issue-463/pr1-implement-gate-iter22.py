import hashlib, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-11-29T1625-7fd869"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR1-iter22.md"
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
  "files_touched": ["qor/references/glossary.md", "docs/ARCHITECTURE_PLAN.md", ".failsafe/governance/evidence/issue-463/HOSTBUILD-PR1-ee1c681f.md", ".failsafe/governance/evidence/issue-463/npm-ci-longpath-2026-11-30.log"],
  "commits": ["ee1c681f2931aae6a498510fc5f8e844f8fa9946", rev],
  "test_summary": {"command": "dev-host npm run test:node at 964bea88; strict doc_integrity Step 4.7; LD22 reuse of runs 46471074706 and 46471074112", "passed": 1270, "failed": 0, "skipped": 11, "full_gate": "dev-host test:node 1281 (1270 pass, 0 fail, 11 skipped); strict Step 4.7 PASS at standard; run 46471074706 probe 13/13 on 8 legs; run 46471074112 test:all success (test:node 0 failures)"},
  "source_revision": rev, "audited_source_revision": "5d7e7ad7", "plan_sha256": plan_sha,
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
### Entry #{n}: IMPLEMENT - plan-v610-463-pr1-embedded-runtime (iteration 11); not sealed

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

**Decision**: IMPLEMENT record for #463 PR-1 iterations 12-22 after audit PASS L3 (Entry #1047). Commit ee1c681f (LD20, owner decision 15): three glossary entries and the step 6 wording; the strict Step 4.7 doc_integrity check now passes at doc_tier standard. No file under FailSafe/, .github/ or tools/ changed after 39042745 (LD22 code identity). D4 evidence per LD22 (owner decision 19): run 46471074706 (probe 13/13 on all 8 legs incl. win32-x64 and win32-arm64), run 46471074112 (test:all success, test:node 0 failures), dev-host builds at ee1c681f reproducing manifest dda0dcc4 with no Code Integrity event (HOSTBUILD-PR1-ee1c681f.md); dev-host test:node at 964bea88 1270 pass 0 fail. The dev-host unsigned-runtime probe (3/13 under Smart App Control) is the owner decision 8 input. Outstanding: seal, push, exact-head pr-full-test, Codex request, #463 drift comment, owner GO. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
