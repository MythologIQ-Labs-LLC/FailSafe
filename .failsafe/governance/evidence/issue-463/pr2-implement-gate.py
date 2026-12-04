import hashlib, re, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2.md"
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
  "files_touched": ["FailSafe/extension/src/qorlogic/embeddedRuntime.ts", "FailSafe/extension/src/qorlogic/embeddedRuntimeVerify.ts", "FailSafe/extension/src/qorlogic/embeddedReadiness.ts", "FailSafe/extension/src/qorlogic/embeddedRun.ts", "FailSafe/extension/src/qorlogic/embeddedStatus.ts", "FailSafe/extension/src/qorlogic/legacyInstalls.ts", "FailSafe/extension/src/qorlogic/skillBackups.ts", "FailSafe/extension/src/extension/embeddedRuntimeActivation.ts"],
  "commits": ["adc96932", "4cc8af4d", "99444444", "7b74766e", "0e5fe90b", "d0b9030a", rev],
  "test_summary": {"command": "npm run test:node; npm test (vscode-test); test:runner-coverage; strict doc_integrity", "passed": 6228, "failed": 0, "skipped": 34, "full_gate": "test:node 1300 (1289 pass, 0 fail, 11 skipped); vscode-test 6228 passing 0 failing; runner-coverage PASS; strict Step 4.7 PASS; LD10 dev-host runtime verified 0.176.1 and spawn exit 0"},
  "source_revision": rev, "audited_source_revision": "c12bc1cb", "plan_sha256": plan_sha,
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
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 8); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 8, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 (plan iteration 8, audit PASS #1063). Commits adc96932, 4cc8af4d, 99444444, 7b74766e, 0e5fe90b, d0b9030a: embedded runtime resolution and verification, one readiness-bound EmbeddedSpawner at every Qor-logic spawn site with spawnerUnavailable first, the two Smart App Control readiness states, legacy install classification, contained and bounded skill backup and restore, PATH launcher contribution; six resolver/installer modules deleted. test:node 0 failures; vscode-test 6228 passing 0 failing; strict Step 4.7 PASS; LD10 dev-host runtime verified 0.176.1, spawn exit 0. Disclosed: several T2.x tests written after their units; substrate-command.test.cjs +13 against a +3 bound; doc re-anchoring and wiki sync outside the plan list. FEATURE_INDEX FX1017-FX1022. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
