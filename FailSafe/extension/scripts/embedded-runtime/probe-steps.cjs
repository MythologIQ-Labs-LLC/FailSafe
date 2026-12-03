"use strict";
/**
 * #463 PR-1 (LD14): the probe's 13 named steps. Each step returns null (pass) or a short reason.
 * `ctx` = { rt, fam, launcher(name), python, spawn, cwd, tmp, fixtures, stub, source, host, stat,
 *           zipModes, sitePackages }. Node built-ins only (LD16).
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { ISOLATION } = require("./launchers.cjs");

const INJECTION_ARGS = Object.freeze(["a b", "x\"&echo pwned>SENTINEL&\"y", "$(touch SENTINEL)", ";rm -rf x", "%PATH%"]);
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");

/** Run a command with the LD7 isolation environment (and any extra variables). */
function run(ctx, cmd, args, extraEnv = {}) {
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.toUpperCase().startsWith("PYTHON"))), ...ISOLATION, ...extraEnv };
  const r = ctx.spawn(cmd, args, { cwd: ctx.cwd, env, encoding: "utf8", windowsHide: true, timeout: 300000 });
  return { status: r.status, out: String(r.stdout || ""), err: String(r.stderr || "") };
}

const py = (ctx, code) => run(ctx, ctx.python, ["-I", "-B", "-c", code]);
const qor = (ctx, ...args) => run(ctx, ctx.launcher("qor-logic"), args);
const exited = (r, what) => (r.status === 0 ? null : `${what} exit ${r.status}: ${r.err.trim().slice(0, 200)}`);

const WALK = "import importlib,pkgutil,qor\nf=[]\nfor m in pkgutil.walk_packages(qor.__path__,'qor.'):\n"
  + "    try: importlib.import_module(m.name)\n    except BaseException as e: f.append(m.name)\nprint(len(f))";

function receiptCheck(ctx, inst) {
  const receipt = JSON.parse(fs.readFileSync(path.join(inst, ".qorlogic-installed.json"), "utf8"));
  if (!Array.isArray(receipt.files) || receipt.files.length === 0) return "receipt lists no files";
  const variants = path.join(ctx.rt, ...ctx.sitePackages.split("/"), "qor", "dist", "variants", "claude");
  for (const f of receipt.files) {
    const rel = path.relative(inst, f.path);
    const installed = path.join(inst, rel);
    if (!fs.existsSync(installed)) return `receipt file missing: ${rel}`;
    const bytes = fs.readFileSync(installed);
    if (sha(bytes) !== f.sha256 || !bytes.equals(fs.readFileSync(path.join(variants, rel)))) return `receipt file differs: ${rel}`;
  }
  return null;
}

function launcherShape(ctx) {
  const names = ctx.fam === "windows" ? ["qor-logic.exe", "qor-python.exe"] : ["qor-logic", "qor-python"];
  const cmds = [];
  (function walk(dir) {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.isDirectory()) walk(path.join(dir, d.name));
      else if (/\.(cmd|bat)$/i.test(d.name)) cmds.push(d.name);
    }
  })(ctx.rt);
  if (cmds.length) return `batch file under runtime/: ${cmds[0]}`;
  for (const n of names) {
    const bytes = fs.readFileSync(path.join(ctx.rt, "launchers", n));
    if (ctx.fam === "windows") {
      if (sha(bytes.subarray(0, ctx.stub.length)) !== ctx.stub.sha256) return `launcher ${n} does not start with the pinned stub`;
      continue;
    }
    if (!bytes.toString("utf8", 0, 10).startsWith("#!/bin/sh")) return `launcher ${n} is not an sh script`;
    const mode = ctx.zipModes ? ctx.zipModes.get(`launchers/${n}`) : ctx.stat(path.join(ctx.rt, "launchers", n)).mode;
    if (((mode ?? 0) & 0o777) !== 0o755) return `launcher ${n} mode ${((mode ?? 0) & 0o777).toString(8)}`;
  }
  return null;
}

function isolationCheck(ctx) {
  const code = "import json,os,sys;print(json.dumps([sys.flags.isolated,sys.flags.dont_write_bytecode,"
    + "sorted((k,v) for k,v in os.environ.items() if k.upper().startswith('PYTHON'))]))";
  const r = run(ctx, ctx.launcher("qor-python"), ["-c", code], { PYTHONPATH: ctx.tmp, PYTHONSTARTUP: path.join(ctx.tmp, "x.py") });
  if (r.status !== 0) return exited(r, "qor-python");
  const [isolated, noBytecode, env] = JSON.parse(r.out.trim().split(/\r?\n/).pop());
  const want = Object.entries(ISOLATION).sort();
  if (isolated !== 1 || noBytecode !== 1) return `flags isolated=${isolated} dont_write_bytecode=${noBytecode}`;
  return JSON.stringify(env) === JSON.stringify(want) ? null : `PYTHON* environment ${JSON.stringify(env)}`;
}

function argvCheck(ctx) {
  const r = run(ctx, ctx.launcher("qor-python"), ["-c", "import json,sys;print(json.dumps(sys.argv[1:]))", ...INJECTION_ARGS]);
  if (r.status !== 0) return exited(r, "qor-python");
  let got;
  try { got = JSON.parse(r.out.trim().split(/\r?\n/).pop()); } catch { return `unparseable argv: ${r.out.trim().slice(0, 120)}`; }
  if (JSON.stringify(got) !== JSON.stringify(INJECTION_ARGS)) return `arguments altered: ${r.out.trim()}`;
  const v = qor(ctx, "--version", "--", ...INJECTION_ARGS);
  if (v.status !== 0) return exited(v, "qor-logic --version --");
  return fs.existsSync(path.join(ctx.cwd, "SENTINEL")) ? "injection sentinel created" : null;
}

const STEPS = [
  [1, "import", (c) => exited(py(c, "import qor.cli, jsonschema, yaml, rpds"), "import")],
  [2, "submodule-walk", (c) => { const r = py(c, WALK); return exited(r, "walk") || (r.out.trim() === "0" ? null : `${r.out.trim()} submodules failed`); }],
  [3, "version", (c) => { const r = qor(c, "--version"); return exited(r, "--version") || (r.out.trim() === "qor-logic 0.176.1" ? null : `version ${r.out.trim()}`); }],
  [4, "list", (c) => { const r = qor(c, "list", "--available"); return exited(r, "list") || (r.out.trim() ? null : "empty list"); }],
  [5, "install-receipt", (c) => { const inst = path.join(c.tmp, "inst"); return exited(qor(c, "install", "--host", "claude", "--scope", "repo", "--target", inst), "install") || receiptCheck(c, inst); }],
  [6, "governance-health", (c) => exited(qor(c, "governance-health", "--repo-root", path.join(c.tmp, "workspace")), "governance-health")],
  [7, "verify-ledger", (c) => {
    const intact = qor(c, "verify-ledger", "--ledger", path.join(c.tmp, "workspace", "docs", "META_LEDGER.md"));
    const altered = qor(c, "verify-ledger", "--ledger", path.join(c.tmp, "META_LEDGER.altered.md"));
    return exited(intact, "intact chain") || (altered.status !== 0 ? null : "altered chain verified");
  }],
  [8, "respawn-lint", (c) => exited(qor(c, "scripts", "plan_text_consistency_lint", "--check", path.join(c.tmp, "plan.md")), "plan_text_consistency_lint")],
  [11, "launcher-argv", argvCheck],
  [12, "launcher-isolation", isolationCheck],
  [13, "launcher-shape", launcherShape],
  [9, "planted-package", (c) => (fs.existsSync(path.join(c.cwd, "PLANTED")) ? "planted qor package ran" : null)],
];

module.exports = { STEPS, INJECTION_ARGS };
