import hashlib, subprocess, sys
from qor.scripts import gate_chain, shadow_process, ai_provenance, session
sid = sys.argv[1] if len(sys.argv) > 1 else session.rotate()
p = ".failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md"
h = hashlib.sha256(open(p, "rb").read()).hexdigest()
A = "docs/ARCHITECTURE_PLAN.md"; RL = "FailSafe/extension/scripts/embedded-runtime/runtime-lock.json"; RM = "FailSafe/extension/scripts/embedded-runtime/runtime-manifest.cjs"
fit = lambda eid, op, tp, td: {"entry_id": eid, "operation": op, "test_path": tp, "test_descriptor": td}
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
payload = {"ts": shadow_process.now_iso(), "plan_path": p,
  "phases": ["Runtime build, launchers, packaging, validation, license, SBOM, probe, release block"],
  "open_questions": [], "doc_tier": "standard",
  "terms": [{"term": "embedded governance runtime", "home": A}, {"term": "runtime lock", "home": RL},
            {"term": "runtime integrity manifest", "home": RM}],
  "change_class": "feature", "originating_remediation": "FailSafe #463 (program plan iteration 6 split, owner decision 10)",
  "boundaries": {"limitations": [
      "runtime built, validated and probed; no extension code uses it until PR-2; no release ships it (owner decision 9)",
      "reviewed stdlib allowlist verified per target on its runner; an unprobed path importing an omitted module fails",
      "Windows launcher stub accepts at most 64 KiB after its zip; later signing must respect it",
      "POSIX modes verified only on POSIX hosts and in POSIX VSIX entries",
      "glossary entries in qor/references/glossary.md (LD20); system doc tier not satisfiable in this repo (owner decision 15)", "local Windows real-runtime evidence on the offline qualification VM (LD21, owner decision 14)"],
    "non_goals": ["extension runtime changes (PR-2)", "skill exposure (PR-2)", "provider interface (PR-3)",
      "qualification records and docs (PR-4)", "signing and release qualification gate (release-integration plan)",
      "modifying Qor-logic upstream or editing the frozen wheel's code (one owner-approved omission)",
      "raising the 30 MiB ceiling", "initiating a release"],
    "exclusions": []},
  "feature_inventory_touches": [
    fit("FX974", "MODIFIED", "src/test/scripts/releaseWorkflow.test.cjs", "no release set containing the embedded runtime is uploaded, published or attached; verifySet unchanged; qualification_only skips only the rehearsal published lookup (T1.25)"),
    fit("FX950", "MODIFIED", "src/test/scripts/packageAllTargetsRuntime.test.ts", "default packager passes --with-runtime, default validator --require-runtime, targets.json records manifest digest and sizes (T1.22)"),
    fit("FX911", "MODIFIED", "src/test/scripts/validateVsixRuntime.test.cjs", "hygiene gate checks a present runtime and leaves runtime-less VSIXs as today")],
  "ci_commands": ["npm run compile", "npm run test:node", "npm test",
    "node scripts/package-target.cjs win32-x64 --with-runtime --out <tmp>/failsafe-win32-x64.vsix; node scripts/validate-vsix.cjs <tmp>/failsafe-win32-x64.vsix --require-runtime (development host, twice, VSIX sha256 bound to head)",
    "node scripts/embedded-runtime/probe-runtime.cjs <tmp>/failsafe-win32-x64.vsix (on the LD21 VM; once on the dev host as the Smart App Control result)", "npm run compile, npm run bundle, then npm run test:node on the LD21 VM at the exact head; npm run test:node once on the development host (Smart App Control result)", "doc_integrity strict check at standard (seal Step 4.7)",
    "node scripts/package-target.cjs linux-x64 --out <tmp>/plain.vsix; node scripts/validate-vsix.cjs <tmp>/plain.vsix",
    "native-vsix-qualification.yml (owner-dispatched only; qualification_only=true while the version is published)", "actionlint (pinned scratchpad binary) on native-vsix-qualification.yml and release.yml",
    "qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md"],
  "iteration": 20, "supersedes_plan_sha256": "7c20bc8534a4ee75bbdba1f39529e942ec2c13ffee90a9cae084afa2e9599d44", "source_revision": rev, "plan_sha256": h}
m = ai_provenance.build_manifest("plan", human_oversight=ai_provenance.HumanOversight.ABSENT)
print(sid, gate_chain.write_gate_artifact(phase="plan", payload=payload, session_id=sid, ai_provenance=m), h)
