import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-iter26.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    import json
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
FILES = ["docs/META_LEDGER.md", "docs/SHADOW_GENOME.md", "docs/FEATURE_INDEX.md", "docs/SYSTEM_STATE.md",
         "docs/GOVERNANCE_INDEX.md", "docs/architecture/integrations/acp-devin.md",
         "docs/architecture/integrations/voice-pack.md", "docs/architecture/INTEGRATION_PORTFOLIO.md",
         "FailSafe/extension/src/test/shared/exec/no-bare-exec.test.cjs",
         ".failsafe/governance/evidence/issue-463/LEDGER-RECHAIN-R3.md",
         ".failsafe/governance/evidence/issue-463/rechain463-r3.py",
         "FailSafe/extension/src/test/qorlogic/embeddedRuntime.test.cjs",
         "FailSafe/extension/src/qorlogic/embeddedRuntime.ts",
         "FailSafe/extension/src/test/qorlogic/containmentMatrix.read.test.cjs",
         "FailSafe/extension/src/qorlogic/skillBackups.ts"]
payload = {"ts": ts,
  "files_touched": FILES,
  "commits": ["67646eea", "50e8b775", "ce992d53", "0c0da05f", "fa62a941", rev],
  "test_summary": {"command": "npm run compile; npm run lint; npm run test:citation-parity; npm run test:node; FX1003; PR-2 suites T2.3/T2.8/T2.15-T2.21", "passed": 1572, "failed": 0, "skipped": 38,
    "full_gate": "merge tree 67646eea: verify-ledger post-anchor clean (boundary 382), ledger-fork rc 0 (1144), compile 0, lint 0 errors, test:node 1603 (1566 pass, 0 fail, 37 skipped), citation-parity OK, FX1003 91/91, strict doc_integrity PASS, governance-health 8/8, boundary 724 unchanged; tree fa62a941: compile 0; lint 0 errors 148 warnings; test:node 1610 (1572 pass, 0 fail, 38 skipped); T2.3 9/9; T2.8 7/7 and 28/28; T2.16 25/25; T2.17 30+1 skip; T2.18 16+1 skip; T2.19/T2.20 7/7; T2.21 read 47+7 skip, write 72+16 skip; red C5 at 50e8b775: (t1)-(t3) resolve, (t5) resolves, (t4) passes; red C6 at 0c0da05f: (hb1)-(hb3) write-failed, (hb4) (hb5 c/e) pass, (hb5 b) EPERM skip; MA1 (t1)-(t3),(t5); MA3 (t4) plus the runtime-link row; MA2 MA4 unbitten; MB1 (hb1)-(hb3); MB2 (hb2),(hb3); MB3 (hb2),(hb3); sources restored byte-identical; vscode-test not re-run"},
  "source_revision": rev, "audited_source_revision": "bb318f9b", "plan_sha256": plan_sha,
  "intent_lock": {"plan_hash": plan_sha, "audit_hash": "514312496bb609f032abea6fc74e9d354d906e28ef4e0e039d4c24428230f792", "head_commit": "bb318f9be3dc949c535c5b6ecae7f6ad9a9fa1c8", "captured_ts": "2026-12-03T23:06:37.198498Z", "verify": "VERIFIED: 2026-12-02T0315-a147ec"},
  "scope": "plan iteration 26: C7 merge of origin/main 33d3d2f6 with the ledger re-chain (#1056-#1112 -> #1070-#1126, SG #383-#410 -> #387-#414), C5 insideAny, C6 restore host base; publication block and quota failover untouched",
  "report_path": REPORT, "report_content_hash": content,
  "delivery_status": "implemented (iteration 26 C5, C6, C7); not sealed, pushed, merged or released"}
m = ai_provenance.build_manifest("implement", human_oversight=ai_provenance.HumanOversight.ABSENT)
if "--ledger-only" not in sys.argv:
    print(gate_chain.write_gate_artifact(phase="implement", payload=payload, session_id=SID, ai_provenance=m))

text = lf(LEDGER).decode("utf-8")
last = max(int(n) for n in re.findall(r"^### Entry #(\d+):", text, re.M))
prev = re.findall(r"\*\*Chain Hash \(Merkle seal\)\*\*: `([a-f0-9]{64})`", text)[-1]
chain = ledger_hash.chain_hash(content, prev)
n = last + 1
entry = f"""
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 26, C5, C6, C7); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 26, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 plan iteration 26 (audit PASS, recorded as #1112, re-chained to #1126). Step 5.5: governance-health 8/8; verdict_reconcile 0 findings; intent_lock LOCKED and VERIFIED (plan f5682639, audit 51431249, head bb318f9b; VERIFIED again after the merge and at the records head). C7: origin/main confirmed at 33d3d2f6; merge 67646eea (no rebase; f6936e44 and bb318f9b are ancestors); the 9 planned conflicts were resolved per step (ii). no-bare-exec keeps #736 R1 (ps only) and PR-2 R2 (embeddedArgv). voice-pack.md and acp-devin.md take main's text with the bootstrapServers.ts and main.ts citations recomputed. Re-chain per step (iii): ledger #1056-#1112 -> #1070-#1126 from main's #1069 seal 4cc9e101 (only headers, Previous and Chain change; #1126 chain 086af80d); Shadow Genome #383-#410 -> #387-#414 with 32 citations remapped in one pass (30 ledger, 12 citing #1056-#1069; SG #393 -> #397; Failure Entry #405 -> #409), matching the auditor's dry run; LEDGER-RECHAIN-R3.md and rechain463-r3.py. Validated at the merge: verify-ledger post-anchor clean, ledger-fork rc 0 (1144 entries), compile, lint 0 errors, test:node 1603/0 fail, citation-parity, FX1003 91/91, strict doc_integrity, boundary 724 unchanged; decision 9 block and decision 20 untouched. Disclosed merge consequences: main's FX1025-FX1026 renumbered FX1030-FX1031 (FX940; PR-2's claims older); INTEGRATION_PORTFOLIO scan-2-files 5; status-document citations remapped as in round 2. C5: 50e8b775 T2.3 (t1)-(t5) red ((t1)-(t3) and (t5) resolve, (t4) passes); ce992d53 embeddedRuntime.ts:46 component-aware predicate, green 9/9; MA1 fails (t1)-(t3) and (t5); MA3 fails (t4) plus the existing runtime-link row; MA2 and MA4 unbitten (declared). C6: 0c0da05f T2.21 (hb1)-(hb5) red ((hb1)-(hb3) write-failed; hb4 and hb5 pass); fa62a941 skillBackups.ts baseRel with makeDirs from the workspace root, net zero, :149/:153 unmoved, green 47 pass 7 skip; MB1 fails hb1-hb3, MB2 fails hb2 and hb3, MB3 fails hb2 and hb3. Sources were restored byte-identically after each mutation. Full test:node 1610 (1572 pass, 0 fail, 38 skipped); lint 0 errors; boundary 724, 0 added. Owner dispositions are unchanged. Not pushed, sealed, merged or released.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
