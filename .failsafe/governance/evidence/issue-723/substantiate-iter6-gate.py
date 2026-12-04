import hashlib, json, os, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash, entry_id

SID = "2026-12-03T1651-b6fe26"
PLAN = ".failsafe/governance/plans/plan-723-publication-scope.md"
REPORT = ".failsafe/governance/evidence/issue-723/SEAL-iter6.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
os.environ["QOR_SKILL_ACTIVE"] = "substantiate"
os.environ["QOR_MODEL_FAMILY"] = "claude"
plan_sha = hashlib.sha256(lf(PLAN)).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
assert last == 1147 and prev.startswith("78125a50"), (last, prev)
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:
    ts = json.load(open(f".qor/gates/{SID}/substantiate.json"))["ts"]
payload = {"ts": ts, "verdict": "PASS", "sealed": True, "merkle_seal": chain, "content_hash": content,
  "previous_hash": prev, "ledger_entry": n,
  "reality_check": {"missing": [], "unplanned": [], "matches": 5},
  "intent_lock_state": "verified", "boundary_scope": "structural", "report_path": REPORT,
  "source_revision": subprocess.check_output(["git", "rev-parse", "f0afb80c"], text=True).strip(),
  "substantive_revision": "0086e94d0de7ac42d7da5f591262d8da91cfe608",
  "pushed_head": "d7877bbce0e00876aa88238377711167f052e7eb", "plan_sha256": plan_sha,
  "dev_host_test_node": {"tests": 1616, "pass": 1578, "fail": 0, "skipped": 38, "head": "f0afb80c"},
  "pending": ["O1", "O2", "O3", "#701/#723 and #699/#723 re-chain order", "ARCHITECTURE_PLAN drift (report only)",
              "exact-head CI", "owner note: gitlinks in a selected directory excluded without mention in the consent prompt",
              "two pre-existing fake test credentials"]}
m = ai_provenance.build_manifest("substantiate", model_family="claude", human_oversight=ai_provenance.HumanOversight.PASS)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m))
    sys.exit(0)
eid = entry_id.derive_entry_id(ts, "substantiate", content)
decision = open(".failsafe/governance/evidence/issue-723/substantiate-iter6/ledger-decision.txt", encoding="ascii").read().strip()
entry = f"""
### Entry #{n}: SESSION SEAL - plan-723-publication-scope (iteration 6, Phase 5 LD15-LD17), re-seal on merge f0afb80c

**Timestamp**: {ts}
**Phase**: SUBSTANTIATE
**Author**: Judge
**Session**: `{SID}`
**Risk Grade**: L3
**Verdict**: PASS (Reality = Promise, with disclosures)
**Entry ID**: `{eid}`
**Plan**: `{PLAN}` (iteration 6, sha256 {plan_sha}; plan #1145; audit PASS L3 #1146; implement #1147, round-3 numbers)
**Target**: local `pr723/fix-719-publication-scope` at merge f0afb80c (parents 0086e94d and origin/main 7312c2a93910d472d11bf2719186cb75670e36c8); draft PR #723 head d7877bbce0e00876aa88238377711167f052e7eb
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized); merge admission `.failsafe/governance/evidence/issue-723/MERGE-ADMISSION.md`
**Gate**: `.qor/gates/{SID}/substantiate.json` (verdict PASS)
**SSDF Practices**: PO.1.4, PS.2.1, PW.1.1, PW.7.2
**Feature Inventory**: Total: 823 / verified: 783 / unverified: 0 / n/a: 40
**Newly unverified**: none (feature_index_verify --snapshot 2026-12-02T0439-1cb474 rc 0)
**Spec Corpus Hash**: none (spec_fold: no deltas declared)

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: {decision}

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain, eid)
