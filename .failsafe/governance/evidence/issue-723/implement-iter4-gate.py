import hashlib, json, os, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-03T1651-b6fe26"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/IMPLEMENTATION-iter4.md"
LEDGER = "docs/META_LEDGER.md"
SUMMARY = json.load(open(".failsafe/governance/evidence/issue-723/implement-iter4/gate-summary.json"))
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
plan_sha = hashlib.sha256(lf(PLAN)).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
SRC = subprocess.check_output(["git", "rev-parse", "650e7c91"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
X = "FailSafe/extension/src/extension/"
T = "FailSafe/extension/src/test/"
payload = {"ts": ts,
  "files_touched": [X + "governedCommitSelection.ts", T + "extension/governedCommitDiscovery.test.ts", T + "extension/governedCommitPublication.flow.realGit.test.ts", T + "shared/preConsentAllowlist.ts", "docs/architecture/integrations/governed-commit-pr.md", "docs/FEATURE_INDEX.md"],
  "commits": ["650e7c91"],
  "test_summary": SUMMARY,
  "source_revision": SRC, "audited_source_revision": "5d16ac4a", "plan_sha256": plan_sha,
  "report_path": REPORT, "report_content_hash": content,
  "delivery_status": "implemented on draft PR #723 branch; committed locally, not pushed, sealed, merged or released"}
m = ai_provenance.build_manifest("implement", model_family="claude", human_oversight=ai_provenance.HumanOversight.ABSENT)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m))
    sys.exit(0)

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
entry = f"""
### Entry #{n}: IMPLEMENT - plan-723-publication-scope (iteration 4, Phase 4); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 4, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: {open('.failsafe/governance/evidence/issue-723/implement-iter4/ledger-decision.txt', encoding='ascii').read().strip()}

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
