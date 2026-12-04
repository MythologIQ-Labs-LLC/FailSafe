"""#463 PR-2 plan iteration 26 SESSION SEAL: substantiate gate artifact (gate_chain, ai_provenance human_oversight
pass) and META_LEDGER SESSION SEAL entry. Run once from the worktree root after SEAL-PR2-iter26.md is final."""
import hashlib, os, re, shutil, subprocess
os.environ["QOR_SKILL_ACTIVE"] = "substantiate"
os.environ["QOR_MODEL_FAMILY"] = "claude"
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash, entry_id
from qor.scripts.hash_guard import require_toolkit_modules, validate_sha256

SID = "2026-12-02T0315-a147ec"
G = f".qor/gates/{SID}/"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/SEAL-PR2-iter26.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
assert plan_sha.startswith("f5682639"), plan_sha
content = hashlib.sha256(lf(REPORT)).hexdigest()
text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
assert last == 1127 and prev.startswith("e0f0d72a"), (last, prev)
chain = ledger_hash.chain_hash(content, prev)
require_toolkit_modules(("qor.scripts.ledger_hash", "qor.scripts.hash_guard"))
for v, l in ((chain, "merkle_seal"), (content, "content_hash"), (prev, "previous_hash"), (chain, "chain_hash")):
    validate_sha256(v, label=l)
ts = shadow_process.now_iso()
eid = entry_id.derive_entry_id(ts, "SUBSTANTIATE", content)
rev = subprocess.check_output(["git", "rev-parse", "HEAD"]).decode().strip()
assert rev.startswith("871edf5b"), rev
n = last + 1
payload = {"ts": ts, "verdict": "PASS", "merkle_seal": chain, "content_hash": content, "ledger_entry": n,
  "reality_check": {"missing": [], "unplanned": [], "matches": 3},
  "intent_lock_state": "verified", "boundary_scope": "structural",
  "report_path": REPORT, "source_revision": rev, "plan_sha256": plan_sha, "entry_id": eid, "sealed": True}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.PASS)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m))
shutil.copyfile(G + "substantiate.json", G + "substantiate-iter11.json")
shutil.copyfile(G + "substantiate.provenance", G + "substantiate-iter11.provenance")
entry = f"""
### Entry #{n}: SESSION SEAL - plan-v610-463-pr2-embedded-consumption (iteration 26), main 33d3d2f6 merge and re-chain round 3, C5 insideAny, C6 restore host base

**Timestamp**: {ts}
**Phase**: SUBSTANTIATE
**Author**: Judge
**Session**: `{SID}`
**Risk Grade**: L3
**Verdict**: PASS
**Entry ID**: `{eid}`
**Target**: branch `feat/463-pr2-embedded-consumption` local HEAD {rev}, against `{PLAN}` (iteration 26, sha256 {plan_sha}; audit PASS L3 #1126 (recorded #1112); implement #1127; prior seal #1122 (recorded #1108) at f6936e44)
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/substantiate.json` (verdict PASS, sealed true; copy substantiate-iter11.json)
**SSDF Practices**: PO.1.4, PS.2.1, PW.1.1, RV.1.1, RV.1.2
**Feature Inventory**: Total: 823 / verified: 783 / unverified: 0 / n/a: 40
**Newly unverified**: none

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: SESSION SEAL for #463 PR-2 plan iteration 26 by a fresh-context independent Judge. C7: 67646eea is a true merge of main 33d3d2f6; f6936e44 is an ancestor; merge-tree reproduces exactly the 9 planned conflicts; no-bare-exec keeps #736 R1 and PR-2 R2; FX1003 91/91, citation-parity rc 0, strict doc_integrity PASS; decision 9 block and decision 20 unchanged. Re-chain round 3 recomputed by the Judge: main's ledger and Shadow Genome are byte prefixes; 57 entries #1056-#1112 -> #1070-#1126 recompute from main's #1069 seal to 086af80d; 28 Failure Entries #383-#410 -> #387-#414 with 32 remapped citations (30 ledger, 12 citing #1056-#1069, 2 Shadow Genome); masked diffs identical; R3 table complete. Deviations: D1 upheld (FX941/Entry #605 precedent: the older unmerged claim keeps the id, main's newer #736 rows renumbered FX1030-FX1031, sealed history untouched); D2-D5 accepted. C5 and C6 red/green reproduced; MA1, MA3 and MB3 re-run by the Judge; sources restored byte-identically. At HEAD: compile 0; lint 0 errors 148 warnings; test:node 1610 tests 1572 pass 0 fail 38 skipped; vscode-test 6363 passing 0 failing 35 pending; verify-ledger post-anchor clean; ledger-fork rc 0; governance-health 8/8; intent lock VERIFIED; verdict_reconcile 0. Publication boundary: main 698, HEAD 724, per file equal to f6936e44; no owner identifier or local path in any unpushed commit. Owner items P2-1 to P2-4 and A5 remain RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION; alert #31 is not a false positive. Not claimed: exact-head CI, thread resolution, alert dismissal, merge, release, signing.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + entry.replace("\n", nl).encode("ascii"))
print(n, content, prev, chain, eid)
