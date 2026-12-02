#!/usr/bin/env node
"use strict";
/**
 * #463 PR-1 (LD14, LD17): run the 13-step probe of an embedded runtime, from a VSIX or a
 * runtime directory, and print one line per step plus a JSON summary. Exits non-zero when
 * any step fails. Node built-ins only (LD16).
 *
 *   node scripts/embedded-runtime/probe-runtime.cjs <file.vsix>
 *   node scripts/embedded-runtime/probe-runtime.cjs <runtime-dir> --target <target>
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { readEntries, readEntry } = require("./zip-read.cjs");
const { verifyTree, MANIFEST_NAME } = require("./runtime-manifest.cjs");
const { STEPS } = require("./probe-steps.cjs");

const HERE = __dirname;
const FIXTURES = path.join(HERE, "fixtures");
const PLANTED = "import pathlib\npathlib.Path('PLANTED').write_text('ran')\n";

const familyOf = (target) => (target.startsWith("win32-") ? "windows" : "posix");

function refuse(code) {
  const err = new Error(code);
  err.code = code;
  throw err;
}

function lockStub(target) {
  const lock = JSON.parse(fs.readFileSync(path.join(HERE, "runtime-lock.json"), "utf8"));
  const t = lock.targets[target];
  return t && t.stub ? lock.distlib.stubs[t.stub] : null;
}

/** VSIX source: extract extension/runtime/ into tmp, returning the dir and the zip modes. */
function extractRuntime(vsix, dest, host) {
  const zipModes = new Map();
  for (const e of readEntries(vsix, "extension/runtime/")) {
    const rel = e.name.slice("extension/runtime/".length);
    const file = path.join(dest, ...rel.split("/"));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, e.data);
    zipModes.set(rel, e.mode);
    if (host !== "win32") fs.chmodSync(file, e.mode & 0o111 ? 0o755 : 0o644);
  }
  return zipModes;
}

function vsixTarget(vsix) {
  const xml = readEntry(vsix, "extension.vsixmanifest");
  const m = xml && /TargetPlatform="([^"]+)"/.exec(xml.toString("utf8"));
  return m ? m[1] : null;
}

function prepareWorkdir(tmp) {
  fs.cpSync(path.join(FIXTURES, "workspace"), path.join(tmp, "workspace"), { recursive: true });
  for (const f of ["META_LEDGER.altered.md", "plan.md"]) fs.copyFileSync(path.join(FIXTURES, f), path.join(tmp, f));
  const cwd = path.join(tmp, "cwd");
  fs.mkdirSync(path.join(cwd, "qor", "scripts"), { recursive: true });
  fs.writeFileSync(path.join(cwd, "qor", "__init__.py"), PLANTED);
  fs.writeFileSync(path.join(cwd, "qor", "scripts", "plan_text_consistency_lint.py"), PLANTED);
  return cwd;
}

function context(opts, tmp) {
  const { source, target, stub, spawn, host, stat } = opts;
  const fam = familyOf(target);
  let rt = source;
  let zipModes = null;
  if (Buffer.isBuffer(source)) {
    rt = path.join(tmp, "runtime");
    zipModes = extractRuntime(source, rt, host);
  } else if (fam === "posix" && host === "win32") refuse("embedded-runtime-probe-host-mismatch");
  const ext = fam === "windows" ? ".exe" : "";
  return {
    rt, fam, stub, spawn, host, stat, zipModes, tmp, cwd: prepareWorkdir(tmp),
    sitePackages: fam === "windows" ? "Lib/site-packages" : "lib/python3.11/site-packages",
    python: path.join(rt, ...(fam === "windows" ? ["python.exe"] : ["bin", "python3.11"])),
    launcher: (n) => path.join(rt, "launchers", `${n}${ext}`),
  };
}

/** Returns { target, manifestSha256, steps: [{ id, name, ok, reason }], coldStartMs, ok }. */
function probeRuntime({ source, target, stub, spawn = spawnSync, host = process.platform, stat = fs.statSync }) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fs-probe-"));
  try {
    const ctx = context({ source, target, stub: stub || lockStub(target), spawn, host, stat }, tmp);
    const manifestBytes = fs.readFileSync(path.join(ctx.rt, MANIFEST_NAME));
    const t0 = Date.now();
    ctx.spawn(ctx.launcher("qor-logic"), ["--version"], { cwd: ctx.cwd, encoding: "utf8" });
    const coldStartMs = Date.now() - t0;
    const steps = STEPS.map(([id, name, fn]) => { const reason = fn(ctx); return { id, name, ok: !reason, reason }; });
    const tree = verifyTree(ctx.rt, JSON.parse(manifestBytes), { checkModes: host !== "win32" && !ctx.zipModes });
    steps.push({ id: 10, name: "tree-unchanged", ok: tree.length === 0, reason: tree.length ? tree.slice(0, 3).join(", ") : null });
    const sha = require("crypto").createHash("sha256").update(manifestBytes).digest("hex");
    return { target, manifestSha256: sha, steps, coldStartMs, ok: steps.every((s) => s.ok) };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function main(argv) {
  const src = argv[0];
  if (!src) { console.error("usage: probe-runtime.cjs <file.vsix> | <runtime-dir> --target <target>"); return 2; }
  const isDir = fs.statSync(src).isDirectory();
  const targetArg = argv.indexOf("--target") >= 0 ? argv[argv.indexOf("--target") + 1] : null;
  const source = isDir ? path.resolve(src) : fs.readFileSync(src);
  const target = isDir ? targetArg : vsixTarget(source);
  if (!target) { console.error("[FAIL] embedded-runtime-probe-target: pass --target for a directory; the VSIX names none"); return 2; }
  let result;
  try { result = probeRuntime({ source, target }); } catch (e) { console.error(`[FAIL] ${e.code || e.message}`); return 1; }
  for (const s of result.steps) console.log(`${s.ok ? "[PASS]" : "[FAIL]"} step ${s.id} ${s.name}${s.ok ? "" : `: embedded-runtime-probe-failed:${s.name}: ${s.reason}`}`);
  console.log(JSON.stringify({ target: result.target, manifestSha256: result.manifestSha256, steps: result.steps.map(({ id, ok }) => ({ id, ok })), coldStartMs: result.coldStartMs }));
  return result.ok ? 0 : 1;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));

module.exports = { probeRuntime, vsixTarget, main };
