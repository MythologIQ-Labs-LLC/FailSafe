import hashlib, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-11-29T1625-7fd869"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR1-iter11.md"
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
  "files_touched": [".github/workflows/native-vsix-qualification.yml",
    "FailSafe/extension/src/test/scripts/releaseWorkflow.test.cjs", "docs/RELEASE_RECOVERY.md", "docs/FEATURE_INDEX.md"],
  "commits": [rev],
  "test_summary": {"command": "node --test releaseWorkflow.test.cjs; npm run test:node (PowerShell); actionlint 1.7.12",
    "passed": 1268, "failed": 2, "skipped": 11,
    "full_gate": "releaseWorkflow 13/13 incl. T1.25; test:node 1281 (1268 pass, 2 fail, 11 skipped): both failures are pythonResolution.adversarial T13(g) and its LD20 wrapper, caused by host Smart App Control blocking unsigned pip.exe/pip3.exe (Code Integrity 3077); actionlint 0 findings; lint 0 errors"},
  "source_revision": rev, "audited_source_revision": "1f7e5c44", "plan_sha256": plan_sha,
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

**Decision**: IMPLEMENT record for #463 PR-1 iteration 11 after audit PASS L3 (Entry #1027). Commit {rev[:8]}: native-vsix-qualification.yml gains the boolean qualification_only dispatch input (default false); the published-lookup rehearsal is skipped only on a dispatch that sets it true, and a complementary step records that the run is not release evidence; release.yml, the release block, the smoke/probe job and version 6.0.13 unchanged (owner decision 12, LD19). T1.25 red then green; releaseWorkflow 13/13; actionlint 0 findings. test:node 1268 pass, 2 fail, 11 skipped: both failures are one host cause, Windows Smart App Control enforcing on this host and blocking unsigned pip.exe/pip3.exe (Code Integrity 3077); the same policy now blocks the unsigned embedded runtime (python311.dll, launchers) in the local probe, a finding for owner decision 8 signing. Outstanding: one owner-authorized qualification_only dispatch, independent seal, exact-head CI, owner GO. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
