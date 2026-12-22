"use strict";
// #502 unit A, LD8 step 3 (plan-502-package-target-binding, iteration 3).
// Runs the REAL packageAllTargets with the REAL createDefaults() (validation is the child
// `validate-vsix.cjs <file> --require-runtime --expected-target <target>` in the real extension root)
// over two live VSIXs built on this host by package-target.cjs --with-runtime. Only packageOne is
// injected: it copies a live file into the driver's output name.
//
//   node .failsafe/governance/evidence/issue-502/live-swap.cjs <win32-x64.vsix> <win32-arm64.vsix>
//
// Exchanged: must throw `validation failed for win32-x64`, write no manifest and leave no win32-x64 file.
// Own slots: both must pass the real default validator, so the run stops at the existing eight-target
// set check (`differ from NATIVE_TARGETS`), again with no manifest. Exits 0 only when both hold.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const REPO = path.resolve(__dirname, "..", "..", "..", "..");
const EXT = path.join(REPO, "FailSafe", "extension");
const { packageAllTargets, createDefaults, vsixName } = require(path.join(EXT, "scripts", "package-all-targets.cjs"));

function runCase(label, sources) {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), `fs-502-live-${label}-`));
  const version = JSON.parse(fs.readFileSync(path.join(EXT, "package.json"), "utf8")).version;
  const packageOne = (target, file) => { fs.copyFileSync(sources[target], file); return true; };
  let message = null;
  try {
    packageAllTargets({ version, outDir, targets: ["win32-x64", "win32-arm64"], ...createDefaults(), packageOne });
  } catch (err) {
    message = err.message;
  }
  const manifests = ["SHA256SUMS.txt", "targets.json"].filter((name) => fs.existsSync(path.join(outDir, name)));
  const remaining = fs.readdirSync(outDir).sort();
  const x64Left = fs.existsSync(path.join(outDir, vsixName(version, "win32-x64")));
  fs.rmSync(outDir, { recursive: true, force: true });
  console.log(`[${label}] error: ${message}`);
  console.log(`[${label}] manifests: ${manifests.join(", ") || "none"}; files left: ${remaining.join(", ") || "none"}`);
  return { message, manifests, x64Left, remaining };
}

function main() {
  const [x64, arm64] = process.argv.slice(2).map((p) => path.resolve(p));
  if (!x64 || !arm64 || !fs.existsSync(x64) || !fs.existsSync(arm64)) {
    console.error("usage: live-swap.cjs <win32-x64.vsix> <win32-arm64.vsix>");
    process.exit(2);
  }
  const swapped = runCase("exchanged", { "win32-x64": arm64, "win32-arm64": x64 });
  const own = runCase("own-slots", { "win32-x64": x64, "win32-arm64": arm64 });
  const swappedOk = swapped.message === "validation failed for win32-x64" && swapped.manifests.length === 0 && !swapped.x64Left;
  const ownOk = /differ from NATIVE_TARGETS/.test(own.message ?? "") && own.manifests.length === 0 && own.remaining.length === 2;
  console.log(`[exchanged] ${swappedOk ? "PASS" : "FAIL"}: refused naming win32-x64, no manifest, no win32-x64 file`);
  console.log(`[own-slots] ${ownOk ? "PASS" : "FAIL"}: both validated, stopped at the eight-target set check, no manifest`);
  process.exit(swappedOk && ownOk ? 0 : 1);
}

main();
