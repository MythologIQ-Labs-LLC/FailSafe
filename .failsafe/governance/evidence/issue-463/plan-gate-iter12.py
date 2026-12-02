import hashlib, subprocess
from qor.scripts import gate_chain, shadow_process, ai_provenance
sid = "2026-11-26T0731-e7a823"
p = ".failsafe/governance/plans/plan-v610-463-embedded-governance.md"
h = hashlib.sha256(open(p, "rb").read()).hexdigest()
A = "docs/architecture/integrations/qor-logic-consumer.md"
B = "docs/architecture/integrations/governance-provider.md"
fit = lambda eid, op, tp, td: {"entry_id": eid, "operation": op, "test_path": tp, "test_descriptor": td}
import re
_t = open(p, encoding="utf-8").read()
_sec = _t.split("## CI Commands", 1)[1].split(chr(10) + "## ", 1)[0]
CI = [m.group(1).strip() for m in re.finditer(r"^- (.+)$", _sec, re.M)]
assert CI, "no CI commands"
payload = {"ts": shadow_process.now_iso(), "plan_path": p,
  "phases": ["Reproducible trimmed runtime, launchers, packaging, validation, license, SBOM, target probe (PR-1)",
             "Embedded discovery and verification replaces external provisioning (PR-2)",
             "Bundled skills through native host mechanisms (PR-2)",
             "Governance-provider interface, native and hosted Qortara surfaces (PR-3)",
             "Installed qualification, conformance, documentation (PR-4)"],
  "open_questions": [], "doc_tier": "standard",
  "terms": [{"term": "embedded governance runtime", "home": A}, {"term": "runtime lock", "home": A},
            {"term": "runtime integrity manifest", "home": A}, {"term": "governance provider", "home": B},
            {"term": "capability route", "home": B},
            {"term": "provider surface", "home": B}, {"term": "egress contract", "home": B}],
  "change_class": "feature", "originating_remediation": "FailSafe #463 / #668 / #679",
  "boundaries": {"limitations": [
      "integrity verified against runtime/MANIFEST.json in the same VSIX; same-user rewrite of runtime and manifest or bundle out of scope",
      "verification once per activation; TOCTOU between verify and spawn not detected",
      "reviewed stdlib allowlist verified per target on its runner; an unprobed path importing an omitted module fails ModuleNotFoundError",
      "git remains a prerequisite; gh and node only for optional scripts",
      "PATH launcher reaches only shells under VS Code's environment collection",
      "skill text using bare python -c needs a system Python",
      "Windows launcher stub accepts at most 64 KiB after its zip; larger release signature is a release failure",
      "no VSIX containing the runtime is released by this program (owner decision 9); main cannot release until the release-integration plan lands",
      "cold start compiles sources in memory (no bytecode); measured, not optimized",
      "hosted surface trusts the OS TLS store for its pinned origins; no certificate pinning",
      "hosted surface has no server-side revocation signal (upstream #99); revocation is local token removal plus 401/403 handling",
      "hosted outages make routed capabilities UNAVAILABLE; no fallback",
      "egress contract bounds what leaves the machine, not what the server does with it",
      "Smart App Control or another Code Integrity policy blocks the unsigned runtime until the release-integration plan signs every runtime PE file; a blocked spawn is UNAVAILABLE, never a fallback"],
    "non_goals": ["modifying Qor-logic upstream or editing the frozen wheel's code/skills (one owner-approved omission)",
      "bundling Qortara Logic", "any Qortara lifecycle mutation until the canonical engine qualifies it (LD31)",
      "a FailSafe-side Qortara decision engine, policy evaluator or second ledger writer (LD31)",
      "automatic fallback from one provider to another (LD12)", "retiring any qor-* skill",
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
    fit("FX370", "MODIFIED", "src/test/qorlogic/QorLogicSkillIngestor.test.ts", "codex scaffold installed through the embedded runtime writes a receipt that verifies"),
    fit("FX944", "MODIFIED", "src/test/qorlogic/embeddedRuntime.test.cjs", "version boundary moves to embeddedRuntime.ts status: frozen, minReadable, testedAgainst, matchesTested (T2.9); probe and diagnostics FX944 cases kept"),
    fit("FX993", "MODIFIED", "src/test/qorlogic/pythonSafePath.test.cjs", "every Qor-logic spawn is the verified embedded interpreter with -I -B and the isolation environment; planted child module cannot load"),
    fit("FX1000", "MODIFIED", "src/test/qorlogic/pythonResolution.adversarial.test.cjs", "POSIX attacker-writable folder rule guards the embedded runtime root (rewritten T13)"),
    fit("FX165", "MODIFIED", "src/test/roadmap/governanceReadiness.test.cjs", "bootstrap banner becomes the governance readiness panel driven by payload state"),
    fit("FX710", "MODIFIED", "src/test/qorlogic/substrate/QorScriptInvoker.test.ts", "invoker takes an EmbeddedRuntime: argv -I -B, isolation env, unverified runtime yields spawn-error without spawning"),
    fit("FX863", "MODIFIED", "src/test/qorlogic/shadow-genome-client.test.ts", "run command comes from the embedded runtime; graph parsing unchanged"),
    fit("FX004", "MODIFIED", "src/test/extension/installSkillsHandler.test.ts", "default-host install runs through the embedded runtime with no wheel dialog"),
    fit("FX234", "MODIFIED", "src/test/extension/installSkillsHandler.test.ts", "Skills card shows runtime state and per-host classification"),
    fit("FX374", "MODIFIED", "src/test/extension/installSkillsHandler.test.ts", "one host's failed embedded install does not stop the other hosts"),
    fit("FX1006", "MODIFIED", "src/test/roadmap/installAuthorization.routes.test.ts", "scaffold-skills consent names the embedded runtime and the backup; bound-operation behavior unchanged"),
    fit("FX974", "MODIFIED", "src/test/scripts/releaseWorkflow.test.cjs", "no release set containing the embedded runtime is uploaded, published or attached (runtime-release-block in build and each consumer job); verifySet unchanged"),
    fit("FX950", "MODIFIED", "src/test/scripts/packageAllTargets.test.ts", "platform packaging adds the target runtime and records its manifest digest and sizes"),
    fit("FX911", "MODIFIED", "src/test/scripts/validateVsixRuntime.test.cjs", "packaged-hygiene gate also requires runtime set equal to manifest, no guardrail match, 24 MiB budget"),
    fit("FX800", "MODIFIED", "src/test/integrations/mcp/McpClientHost.test.ts", "a client is not callable or connected until capability fetch and postConnectAssertion resolve; optional fail-closed tools/list, remote transport and per-call abort (T4.9)"),
    fit("FX962", "MODIFIED", "src/test/integrations/credentials/IntegrationCredentials.test.ts", "the managed qortara.hostedSession credential is user-scope only, stored with read-back verification and never logged"),
    fit("FX1003", "MODIFIED", "src/test/docs/runtimeRunnerContract.test.cjs", "a contract cannot cite a *.runtime.cjs file as proof at any depth; contract edits keep every cited line resolving")],
  "ci_commands": CI,
  "iteration": 12, "supersedes_plan_sha256": "826e1b5bb4a0371d3baef94b509dce6c0e535db18f5875e3a11742a8bf8a8a58",
  "source_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(), "plan_sha256": h}
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m), h)
