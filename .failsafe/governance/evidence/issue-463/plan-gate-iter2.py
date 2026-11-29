import hashlib
from qor.scripts import gate_chain, shadow_process, ai_provenance
sid = "2026-11-26T0731-e7a823"
p = ".failsafe/governance/plans/plan-v610-463-embedded-governance.md"
h = hashlib.sha256(open(p, "rb").read()).hexdigest()
A = "docs/architecture/integrations/qor-logic-consumer.md"
B = "docs/architecture/integrations/governance-provider.md"
fit = lambda eid, op, tp, td: {"entry_id": eid, "operation": op, "test_path": tp, "test_descriptor": td}
payload = {"ts": shadow_process.now_iso(), "plan_path": p,
  "phases": ["Reproducible trimmed runtime, launchers, packaging, validation, license, SBOM, target probe (PR-1)",
             "Embedded discovery and verification replaces external provisioning (PR-2)",
             "Bundled skills through native host mechanisms (PR-2)",
             "Governance-provider interface and gated native Qortara route (PR-3)",
             "Installed qualification, conformance, release signing support, documentation (PR-4)"],
  "open_questions": [], "doc_tier": "system",
  "terms": [{"term": "embedded governance runtime", "home": A}, {"term": "runtime lock", "home": A},
            {"term": "runtime integrity manifest", "home": A}, {"term": "governance provider", "home": B},
            {"term": "capability route", "home": B}],
  "change_class": "feature", "originating_remediation": "FailSafe #463 / #668 / #679",
  "boundaries": {"limitations": [
      "integrity verified against runtime/MANIFEST.json in the same VSIX; same-user rewrite of runtime and manifest or bundle out of scope",
      "verification once per activation; TOCTOU between verify and spawn not detected",
      "reviewed stdlib allowlist verified per target on its runner; an unprobed path importing an omitted module fails ModuleNotFoundError",
      "git remains a prerequisite; gh and node only for optional scripts",
      "PATH launcher reaches only shells under VS Code's environment collection",
      "skill text using bare python -c needs a system Python",
      "Windows launcher stub accepts at most 64 KiB after its zip; larger release signature is a release failure",
      "release signing needs an owner-chosen identity; none is created",
      "cold start compiles sources in memory (no bytecode); measured, not optimized"],
    "non_goals": ["modifying Qor-logic upstream or editing the frozen wheel's code/skills (one owner-approved omission)",
      "bundling Qortara Logic", "hosted Qortara adapter", "retiring any qor-* skill",
      "Agent Failsafe adapter and Bicameral Python paths", "raising the 30 MiB ceiling",
      "the native qortara_status pilot (PR #682)", "initiating a release", "creating signing identities or secrets"],
    "exclusions": []},
  "feature_inventory_touches": [
    fit("FX003", "MODIFIED", "src/test/extension/installSkillsHandler.test.ts", "failsafe.bootstrap installs skills through the embedded runtime and never opens a wheel dialog"),
    fit("FX033", "MODIFIED", "src/test/qorlogic/embeddedRuntime.test.cjs", "a set failsafe.qorlogic.pythonPath is deprecated: the spawned interpreter stays embedded and the setting's interpreter is never spawned (T2.5)"),
    fit("FX360", "MODIFIED", "src/test/qorlogic/QorLogicSkillIngestor.test.ts", "SOURCE.yml ingestion reads skills installed by the embedded runtime (argv -I -B, T2.4)"),
    fit("FX361", "MODIFIED", "src/test/qorlogic/QorLogicSkillIngestor.test.ts", "provenance is synthesized after the embedded install phase"),
    fit("FX362", "MODIFIED", "src/test/qorlogic/legacyInstallClassify.test.cjs", "PyPI ingestion retired (owner decision 3); existing PyPI installs detected and classified below/equal/above/unknown without execution (T2.6)"),
    fit("FX363", "MODIFIED", "src/test/qorlogic/embeddedRuntime.test.cjs", "interpreter auto-detection retired with the resolver; replaced by embedded runtime verification (T2.1-T2.3)"),
    fit("FX369", "MODIFIED", "src/test/qorlogic/QorLogicSkillIngestor.test.ts", "claude scaffold installed through the embedded runtime writes a receipt that verifies"),
    fit("FX370", "MODIFIED", "src/test/qorlogic/QorLogicSkillIngestor.test.ts", "codex scaffold installed through the embedded runtime writes a receipt that verifies")],
  "ci_commands": ["npm run compile && npm run bundle", "npm run test:node",
    "node scripts/package-target.cjs win32-x64 --out <tmp>/failsafe-win32-x64.vsix; node scripts/validate-vsix.cjs <tmp>/failsafe-win32-x64.vsix win32-x64",
    "node scripts/embedded-runtime/probe-runtime.cjs <tmp>/failsafe-win32-x64.vsix",
    "npm test", "node scripts/qor-conformance-probe.cjs --embedded runtime",
    "native-vsix-qualification.yml (owner-dispatched only)",
    "qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-v610-463-embedded-governance.md"],
  "iteration": 2, "supersedes_plan_sha256": "d0b16b1f47d4d3e840afeba0d44dc79cd81b1bb6f82a7800b1bfae367bfd8fc8",
  "source_revision": "2a2588d5b30ad579ec08934bf6ebc9e7f8d2b181", "plan_sha256": h}
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m), h)
