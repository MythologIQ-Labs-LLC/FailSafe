#!/usr/bin/env node
/**
 * #502 (FX950): package a platform-targeted VSIX carrying exactly that platform's
 * better-sqlite3 N-API prebuild.
 *
 *   node scripts/package-target.cjs <vsce-target> [--out <file.vsix>] [--with-runtime]
 *   node scripts/package-target.cjs --host [--out <file.vsix>]   (this machine's target)
 *
 * The base .vscodeignore ships no native binary. This writes a temporary ignore
 * file that re-includes only `prebuilds/<prebuild>.node` for the target and runs
 * `vsce package --target <target> --ignoreFile <tmp>`. Validate the result with
 * `node scripts/validate-vsix.cjs <file.vsix>`.
 *
 * #463 PR-1 (LD6): `--with-runtime` first builds the target's embedded Qor-logic runtime
 * into runtime/ from the committed lock (and checks the committed wheel fixtures against
 * the pinned wheel), then re-includes `runtime/**`. Without it, nothing changes.
 */

"use strict";

// #592: better-sqlite3 13 and the packaging toolchain need Node >=22 (see .nvmrc).
// Refuse an older Node before loading anything, so it never reaches a package-ready result.
const nodeMajor = Number(process.versions.node.split(".")[0]);
if (!Number.isInteger(nodeMajor) || nodeMajor < 22) {
  console.error(`[FAIL] unsupported-packaging-node: ${process.versions.node}; use Node 22 (see .nvmrc) and run npm ci.`);
  process.exit(1);
}
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { NATIVE_TARGETS } = require("./native-targets.cjs");
const { buildRuntime } = require("./embedded-runtime/build-runtime.cjs");

const root = path.resolve(__dirname, "..");

function die(message) {
  console.error(`[FAIL] ${message}`);
  process.exit(1);
}

/** This machine's vsce target; linux without a glibc runtime is musl (alpine-*). */
function hostTarget() {
  const arch = process.arch;
  if (process.platform === "linux") {
    const glibc = process.report?.getReport?.()?.header?.glibcVersionRuntime;
    return `${glibc ? "linux" : "alpine"}-${arch}`;
  }
  return `${process.platform}-${arch}`;
}

function parseArgs(argv) {
  const target = argv[0] === "--host" ? hostTarget() : argv[0];
  const outIndex = argv.indexOf("--out");
  const out = outIndex >= 0 ? argv[outIndex + 1] : undefined;
  if (!target || !NATIVE_TARGETS[target]) {
    die(`usage: package-target.cjs <target>|--host [--out file.vsix] [--with-runtime]; got ${target}; target is one of ${Object.keys(NATIVE_TARGETS).join(", ")}`);
  }
  return { target, out, withRuntime: argv.includes("--with-runtime") };
}

/** #463 PR-1 (LD6): build the target's runtime into runtime/ from the committed lock. */
async function buildTargetRuntime(target) {
  if (!target.startsWith("win32-") && process.platform === "win32") {
    die(`embedded-runtime-host-mode-unsupported: package ${target} with --with-runtime on a POSIX host`);
  }
  const er = path.join(root, "scripts", "embedded-runtime");
  const fixtureDir = path.join(root, "src", "test", "fixtures", "qor-logic-0.176.1");
  const result = await buildRuntime({
    target,
    lock: JSON.parse(fs.readFileSync(path.join(er, "runtime-lock.json"), "utf8")),
    allowlistBytes: fs.readFileSync(path.join(er, "stdlib-allowlist.json")),
    apacheText: fs.readFileSync(path.join(er, "LICENSE-Apache-2.0.txt")),
    cacheDir: path.join(root, ".runtime-cache"),
    outDir: path.join(root, "runtime"),
    offline: process.env.FAILSAFE_RUNTIME_OFFLINE === "1",
    fixtureCheck: { fixtureDir, sourceJson: path.join(fixtureDir, "SOURCE.json") },
  });
  console.log(`[PASS] Embedded runtime ${target}: manifest ${result.manifestSha256}, ${(result.bytes / 1e6).toFixed(1)} MB`);
}

async function main() {
  const { target, out, withRuntime } = parseArgs(process.argv.slice(2));
  const { prebuild } = NATIVE_TARGETS[target];
  const prebuildRel = `node_modules/better-sqlite3/prebuilds/${prebuild}.node`;
  if (!fs.existsSync(path.join(root, prebuildRel))) {
    die(`${prebuildRel} not found; run npm ci with better-sqlite3 >=13 first.`);
  }
  if (withRuntime) await buildTargetRuntime(target);

  const base = fs.readFileSync(path.join(root, ".vscodeignore"), "utf8");
  const ignoreFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "failsafe-vsix-")), ".vscodeignore");
  const runtimeRule = withRuntime ? "!runtime/**\n" : "";
  fs.writeFileSync(ignoreFile, `${base.trimEnd()}\n\n# package-target.cjs: ${target}\n!${prebuildRel}\n${runtimeRule}`);

  const vsceArgs = ["@vscode/vsce", "package", "--target", target, "--ignoreFile", ignoreFile];
  if (out) vsceArgs.push("--out", out);
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(npx, vsceArgs, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
  fs.rmSync(path.dirname(ignoreFile), { recursive: true, force: true });
  if (withRuntime) fs.rmSync(path.join(root, "runtime"), { recursive: true, force: true });
  if (result.status !== 0) die(`vsce package --target ${target} failed (exit ${result.status}).`);
}

main().catch((e) => die(e.message));
