import hashlib, os, re
os.environ["QOR_SKILL_ACTIVE"] = "substantiate"
os.environ["QOR_MODEL_FAMILY"] = "claude"
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash, entry_id
from qor.scripts.hash_guard import require_toolkit_modules, validate_sha256

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/SEAL-PR2-fix5.md"
LEDGER = "docs/META_LEDGER.md"
HEAD = "00338d3a0"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
assert last == 1083 and prev.startswith("664e0f92"), (last, prev)
chain = ledger_hash.chain_hash(content, prev)
require_toolkit_modules(("qor.scripts.ledger_hash", "qor.scripts.hash_guard"))
for v, l in ((chain, "merkle_seal"), (content, "content_hash"), (prev, "previous_hash"), (chain, "chain_hash")):
    validate_sha256(v, label=l)
ts = shadow_process.now_iso()
eid = entry_id.derive_entry_id(ts, "SUBSTANTIATE", content)
rev = os.popen("git rev-parse 00338d3a").read().strip()
n = last + 1
payload = {"ts": ts, "verdict": "PASS", "merkle_seal": chain, "content_hash": content, "ledger_entry": n,
  "reality_check": {"missing": [], "unplanned": [], "matches": 4},
  "intent_lock_state": "verified", "boundary_scope": "structural",
  "report_path": REPORT, "source_revision": rev, "plan_sha256": plan_sha, "entry_id": eid, "sealed": True}
m = ai_provenance.build_manifest("substantiate", human_oversight=ai_provenance.HumanOversight.PASS)
print(gate_chain.write_gate_artifact(phase="substantiate", payload=payload, session_id=SID, ai_provenance=m))
entry = f"""
### Entry #{n}: SESSION SEAL - plan-v610-463-pr2-embedded-consumption (iteration 11), fail-closed restore verdicts and intent lock

**Timestamp**: {ts}
**Phase**: SUBSTANTIATE
**Author**: Judge
**Session**: `{SID}`
**Risk Grade**: L3
**Verdict**: PASS
**Entry ID**: `{eid}`
**Target**: branch `feat/463-pr2-embedded-consumption` local HEAD {rev}, against `{PLAN}` (iteration 11, sha256 {plan_sha}; audit PASS L3 #1082; implement #1083; prior seal VETO #1081 at 893f7072)
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/substantiate.json` (verdict PASS, sealed true)
**SSDF Practices**: PO.1.4, PS.2.1, PW.1.1, RV.1.1, RV.1.2
**Feature Inventory**: Total: 817 / verified: 777 / unverified: 0 / n/a: 40
**Newly unverified**: none

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: SESSION SEAL for #463 PR-2 plan iteration 11 by a fresh-context independent Judge that authored neither the plan, the audits nor the implementation. S1 of #1081 RESOLVED: intent_lock verify VERIFIED; the lock binds plan bee0c179 (iteration 11), audit 3ffd114d (AUDIT-PR2-PLAN-iter11.md, equal to .agent/staging/AUDIT_REPORT.md) and head 7e638bbf, captured before fix commit 52dfa17b. O1 RESOLVED: restoreAuthorization.ts authorizes only on status exactly ALLOW; BLOCK or ESCALATE with missing, blank or non-string text refuses with verdict-malformed; null, missing, unknown or lowercase status refuses with evaluation-failed; rel stays in the refusal label only, not in the ProposedAction, any decision or the authorized set; no new fail-open path. Six Judge mutations on the compiled module each red (refusalText passthrough, final return undefined, no trim, no typeof, case-insensitive ALLOW, raw violation). Implement red-first and mutation records consistent with the tests; iteration-10 lock miss disclosed; no hash-bound record edited since 893f7072 (overwritten gate pointers archived unchanged); git diff 893f7072..00338d3a touches only iteration-11 files and governance records. Gate at 00338d3a: compile 0; lint 0 errors 137 warnings; Razor 0 on restoreAuthorization.ts; test:node 1331 tests 1320 pass 0 fail 11 skipped; runner-coverage PASS 785; integration-contracts 91/91; vscode-test not re-run (no source change since 52dfa17b, 6263 passing 0 failing recorded); verify-ledger post-anchor clean; ledger-fork rc 0; skill_admission ADMITTED; gate_skill_matrix 0 broken; substantiate_gates 10 ordered; secret_scanner, procedural_fidelity, dod_check, merge_velocity rc 0; skill_size_budget WARN; data_api_acl SKIP; install_drift OK; doc_integrity strict PASS; doc currency WARN README/CHANGELOG; feature_index_verify rc 0. Observation: pre-existing max-depth 4 at skillBackupRestore.test.cjs:59 (9799422f, sealed #1075). SKIP: version bump, CHANGELOG stamp, tag, dist_compile, session rotation. Not claimed: push, exact-head CI, install-gap note on #463, merge, release, signing.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + entry.replace("\n", nl).encode("ascii"))
print(n, content, prev, chain, eid)
