import hashlib, os, re, subprocess, sys
os.environ.setdefault("QOR_SKILL_ACTIVE", "implement")
os.environ.setdefault("QOR_MODEL_FAMILY", "claude")
from qor.scripts import gate_chain, shadow_process, ai_provenance, ledger_hash

SID = "2026-12-02T0315-a147ec"
PLAN = ".failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md"
REPORT = ".failsafe/governance/evidence/issue-463/IMPLEMENTATION-PR2-fix6.md"
LEDGER = "docs/META_LEDGER.md"
lf = lambda p: open(p, "rb").read().replace(b"\r\n", b"\n")
plan_sha = hashlib.sha256(open(PLAN, "rb").read()).hexdigest()
content = hashlib.sha256(lf(REPORT)).hexdigest()
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
ts = shadow_process.now_iso()
if "--ledger-only" in sys.argv:  # reuse the timestamp of the gate already written
    import json
    ts = json.load(open(f".qor/gates/{SID}/implement.json"))["ts"]
FILES = [f"FailSafe/extension/src/qorlogic/{f}" for f in ['containment.ts', 'writeAuthorization.ts', 'restoreAuthorization.ts', 'skillBackupPlan.ts', 'skillBackupFs.ts', 'skillBackups.ts', 'governedSkillInstall.ts', 'qorHostReceiptVerify.ts', 'QorLogicSkillIngestor.ts', 'substrate/SecretScannerModule.ts', 'qorCliRun.ts']] + [
  "FailSafe/extension/src/extension/embeddedRuntimeActivation.ts", "FailSafe/extension/src/extension/main.ts", "FailSafe/extension/src/extension/bootstrapServers.ts",
  "FailSafe/extension/src/test/qorlogic/containmentFixtures.cjs", "FailSafe/extension/src/test/qorlogic/containmentMatrix.write.test.cjs",
  "FailSafe/extension/src/test/qorlogic/containmentMatrix.read.test.cjs", "FailSafe/extension/src/test/qorlogic/skillBackupAuthorization.test.cjs",
  "FailSafe/extension/src/test/qorlogic/skillInstallAuthorization.test.cjs", "FailSafe/extension/src/test/qorlogic/writeAuthorization.test.cjs",
  "FailSafe/extension/src/test/qorlogic/substrate/secretScannerOutput.test.cjs", "FailSafe/extension/src/test/qorlogic/skillBackupRestore.test.cjs",
  "FailSafe/extension/src/test/qorlogic/legacyInstallClassify.test.cjs", "FailSafe/extension/src/test/qorlogic/QorLogicSkillIngestor.test.ts",
  "docs/architecture/integrations/qor-logic-consumer.md", "docs/SUBSTRATE_MODULES.md", "docs/FEATURE_INDEX.md"]
payload = {"ts": ts,
  "files_touched": FILES,
  "commits": ["d2b6f5ef", rev],
  "test_summary": {"command": "npm run test:node; npm test (vscode-test); test:runner-coverage; integration-contracts; lint", "passed": 6256, "failed": 7, "skipped": 34,
    "full_gate": "tree d2b6f5ef: compile 0; lint 0 errors 137 warnings; test:node 1526 (1495 pass, 2 fail: T13 (g) and LD20, pre-existing and failing identically on baseline 0694026c, 29 skipped); vscode-test 6256 passing 34 pending 7 failing (593/593; 5 load timeouts pass alone, 2 bicameral install-handler fail identically on baseline 0694026c), architecture 19; runner-coverage PASS 791; integration-contracts 91/91; red-first, M1-M14 and per-test mutation evidence in report"},
  "source_revision": rev, "audited_source_revision": "0694026c", "plan_sha256": plan_sha,
  "intent_lock": {"plan_hash": plan_sha, "audit_hash": "4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535", "head_commit": "0694026cc4a02ae4b76f94b50ecffe5079e2820f", "captured_ts": "2026-12-03T17:30:44.864828Z", "verify": "VERIFIED: 2026-12-02T0315-a147ec"},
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
### Entry #{n}: IMPLEMENT - plan-v610-463-pr2-embedded-consumption (iteration 22); not sealed

**Timestamp**: {ts}
**Phase**: IMPLEMENT
**Author**: Specialist
**Session**: `{SID}`
**Risk Grade**: L3
**Target**: `{PLAN}` (iteration 22, sha256 {plan_sha})
**Report**: `{REPORT}` (Content Hash = SHA256, LF-normalized)
**Gate**: `.qor/gates/{SID}/implement.json`

**Content Hash**: `{content}`
**Previous Hash**: `{prev}`
**Chain Hash (Merkle seal)**: `{chain}`

**Decision**: IMPLEMENT record for #463 PR-2 plan iteration 22 (audit PASS #1096), answering the Codex P1 backup-authorization bypass on draft PR #742. Step 5.5 first: intent_lock LOCKED and VERIFIED for session 2026-12-02T0315-a147ec, plan 6835d5f7 (iteration 22), audit 4929bd41, head 0694026c; verdict_reconcile 0 findings. Commit d2b6f5ef: LD18 containment primitive at S1-S7, LD14 authorizeWrites for skill-backup, skill-install and skill-restore, LD16 backup plan and write evaluated before any byte, LD15 install order with predicted destinations, (6a) re-plan and (8b)-(8c) post-install containment and membership, LD17 scanner temp outside the workspace and qor CLI list/info allowlist. Red-first recorded on every new suite (Codex P1 probe: backup.json outside the workspace, 0 evaluations, 1 spawn); green after; M1-M14 and per-test mutations red as named except M9 S2 (n) (plan defect, M9+dotdot red) and existsSync-for-lstat (EPERM-skipped row). test:node 1526 (1495 pass, 2 fail pre-existing T13 (g) and LD20, identical on baseline); vscode-test 6256 passing 34 pending 7 failing (593/593; 5 load timeouts pass alone, 2 bicameral install-handler fail identically on baseline 0694026c), architecture 19; lint 0 errors. Not a seal, merge or release.

---
"""
raw = open(LEDGER, "rb").read()
nl = "\r\n" if b"\r\n" in raw else "\n"
new = entry.replace("\n", nl).encode("ascii")  # new entries are ASCII-only
open(LEDGER, "wb").write(raw.rstrip(b"\r\n") + nl.encode("ascii") + new)
print(n, content, prev, chain)
