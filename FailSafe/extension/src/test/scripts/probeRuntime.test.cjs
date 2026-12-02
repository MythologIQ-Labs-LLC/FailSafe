"use strict";
// #463 PR-1 (LD14): every probe step fails closed with its name (T1.15). A stand-in `spawn`
// plays the interpreter and launchers, and `host` is explicit, so each case runs identically
// on win32 and Linux.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const F = require("./embeddedRuntimeFixtures.cjs");

const { probeRuntime } = require(path.join(F.ER, "probe-runtime.cjs"));
const { createManifest } = require(path.join(F.ER, "runtime-manifest.cjs"));
const { ISOLATION } = require(path.join(F.ER, "launchers.cjs"));

const STUB = Buffer.from("MZ-fake-stub");
const stub = { length: STUB.length, sha256: F.sha256(STUB) };
const VARIANT = "Lib/site-packages/qor/dist/variants/claude/agents/a.md";

function runtimeFiles(posix) {
  const site = posix ? "lib/python3.11/site-packages" : "Lib/site-packages";
  const files = posix
    ? [{ path: "bin/python3.11", data: Buffer.from("ELF"), mode: 0o755 }, { path: "launchers/qor-logic", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 }, { path: "launchers/qor-python", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 }]
    : [{ path: "python.exe", data: Buffer.from("MZ"), mode: 0o755 }, { path: "launchers/qor-logic.exe", data: Buffer.concat([STUB, Buffer.from("zip")]), mode: 0o755 }, { path: "launchers/qor-python.exe", data: Buffer.concat([STUB, Buffer.from("zip")]), mode: 0o755 }];
  return [...files, { path: VARIANT.replace("Lib/site-packages", site), data: Buffer.from("agent a\n"), mode: 0o644 }];
}

function writeRuntime(files, extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "probe-rt-"));
  const m = createManifest(files, { target: "x", python: "3.11.18", qorLogic: "0.176.1" });
  for (const f of [...files, { path: "MANIFEST.json", data: m.bytes }]) {
    const p = path.join(dir, ...f.path.split("/"));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, extra[f.path] || f.data);
  }
  return dir;
}

const ok = (stdout = "") => ({ status: 0, stdout, stderr: "" });
const ISO = JSON.stringify([1, 1, Object.entries(ISOLATION).sort()]);

/** Stand-in for the interpreter and launchers; `b` overrides one behaviour. */
function fakeSpawn(rt, b = {}) {
  return (cmd, args, opts) => {
    const pick = (k, dflt) => (k in b ? b[k](args, opts) : dflt());
    if (args.includes("-c")) {
      const code = args[args.indexOf("-c") + 1];
      if (code.startsWith("import qor.cli")) return pick("import", () => ok());
      if (code.includes("walk_packages")) return pick("walk", () => ok("0\n"));
      if (code.includes("sys.argv[1:]")) return pick("argv", () => ok(`${JSON.stringify(args.slice(args.indexOf("-c") + 2))}\n`));
      if (code.includes("sys.flags.isolated")) return pick("iso", () => ok(`${ISO}\n`));
    }
    const [sub] = args;
    if (sub === "--version") return pick(args.includes("--") ? "versionArgs" : "version", () => ok("qor-logic 0.176.1\n"));
    if (sub === "list") return pick("list", () => ok("a.md\n"));
    if (sub === "install") return pick("install", () => install(rt, args[args.indexOf("--target") + 1], b.receipt));
    if (sub === "governance-health") return pick("health", () => ok());
    if (sub === "verify-ledger") return pick("ledger", () => (args[args.indexOf("--ledger") + 1].endsWith("META_LEDGER.md") ? ok() : { status: 1, stdout: "", stderr: "BREAK" }));
    if (sub === "scripts") return pick("lint", () => ok());
    return ok();
  };
}

function install(rt, target, receiptMode) {
  const variant = fs.readFileSync(path.join(rt.dir, ...rt.variant.split("/")));
  const file = path.join(target, "agents", "a.md");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const bytes = receiptMode === "differs" ? Buffer.from("changed\n") : variant;
  if (receiptMode !== "missing") fs.writeFileSync(file, bytes);
  fs.writeFileSync(path.join(target, ".qorlogic-installed.json"), JSON.stringify({ files: [{ path: file, sha256: F.sha256(bytes) }] }));
  return ok();
}

function winRuntime() {
  const dir = writeRuntime(runtimeFiles(false));
  return { dir, variant: VARIANT };
}

const failing = (res) => res.steps.filter((s) => !s.ok).map((s) => s.id);
const probeWin = (b = {}, rt = winRuntime()) => probeRuntime({ source: rt.dir, target: "win32-x64", stub, host: "win32", spawn: fakeSpawn(rt, b) });

test("T1.15 a well-behaved fixture passes all 13 steps", () => {
  const res = probeWin();
  assert.deepEqual(failing(res), []);
  assert.equal(res.steps.length, 13);
  assert.equal(res.ok, true);
});

const fail = (status = 1, stdout = "") => () => ({ status, stdout, stderr: "x" });
const CASES = [
  [1, { import: fail() }], [2, { walk: () => ok("3\n") }], [3, { version: () => ok("qor-logic 0.176.0\n") }], [4, { list: () => ok("") }],
  [5, { receipt: "differs" }], [5, { receipt: "missing" }], [6, { health: fail(2) }],
  [7, { ledger: fail() }], [7, { ledger: () => ok() }], [8, { lint: fail() }],
  [11, { argv: () => ok("[\"a b\"]\n") }], [11, { versionArgs: fail(2) }],
  [12, { iso: () => ok(`${JSON.stringify([0, 1, Object.entries(ISOLATION).sort()])}\n`) }],
  [12, { iso: () => ok(`${JSON.stringify([1, 1, [["PYTHONPATH", "x"], ...Object.entries(ISOLATION)].sort()])}\n`) }],
  [12, { iso: () => ok(`${JSON.stringify([1, 1, Object.entries(ISOLATION).filter(([k]) => k !== "PYTHONSAFEPATH").sort()])}\n`) }],
];

for (const [id, b] of CASES) {
  test(`T1.15 step ${id} fails closed (${Object.keys(b)[0]})`, () => {
    const res = probeWin(b);
    assert.ok(failing(res).includes(id), `failing ${failing(res)}`);
    assert.equal(res.ok, false);
  });
}

test("T1.15 step 9: the planted package running is caught", () => {
  const res = probeWin({ lint: (args, opts) => { fs.writeFileSync(path.join(opts.cwd, "PLANTED"), "ran"); return ok(); } });
  assert.ok(failing(res).includes(9));
});

test("T1.15 step 10: a new file under runtime/ is caught", () => {
  const rt = winRuntime();
  const res = probeWin({ list: () => { fs.writeFileSync(path.join(rt.dir, "Lib", "x.pyc"), "x"); return ok("a.md\n"); } }, rt);
  assert.ok(failing(res).includes(10));
});

test("T1.15 step 11: an injection sentinel is caught", () => {
  const res = probeWin({ versionArgs: (args, opts) => { fs.writeFileSync(path.join(opts.cwd, "SENTINEL"), ""); return ok("qor-logic 0.176.1\n"); } });
  assert.ok(failing(res).includes(11));
});

test("T1.15 step 13: batch files, a foreign stub and POSIX modes", () => {
  const withCmd = winRuntime();
  fs.writeFileSync(path.join(withCmd.dir, "launchers", "qor-logic.cmd"), "@echo off");
  assert.ok(failing(probeWin({}, withCmd)).includes(13));
  const wrongStub = { dir: writeRuntime(runtimeFiles(false), { "launchers/qor-logic.exe": Buffer.from("MZ-other-stub!") }), variant: VARIANT };
  assert.ok(failing(probeWin({}, wrongStub)).includes(13));
  const posix = runtimeFiles(true);
  const variant = VARIANT.replace("Lib/site-packages", "lib/python3.11/site-packages");
  const vsixWith = (mode) => F.storeZip([...posix, { path: "MANIFEST.json", data: createManifest(posix, { target: "x" }).bytes, mode: 0o644 }]
    .map((f) => ({ name: `extension/runtime/${f.path}`, data: f.data, mode: f.path === "launchers/qor-logic" ? mode : f.mode })));
  const probeVsix = (mode) => probeRuntime({ source: vsixWith(mode), target: "linux-x64", host: "win32", spawn: fakeSpawn({ dir: "", variant }, { install: (args) => {
    const target = args[args.indexOf("--target") + 1];
    return install({ dir: path.join(path.dirname(target), "runtime"), variant }, target);
  } }) });
  assert.ok(!failing(probeVsix(0o755)).includes(13));
  assert.ok(failing(probeVsix(0o644)).includes(13));
  const dir = writeRuntime(posix);
  const probeDir = (mode) => probeRuntime({ source: dir, target: "linux-x64", host: "linux", stat: () => ({ mode }), spawn: fakeSpawn({ dir, variant }) });
  assert.ok(!failing(probeDir(0o100755)).includes(13));
  assert.ok(failing(probeDir(0o100644)).includes(13));
  assert.throws(() => probeRuntime({ source: dir, target: "linux-x64", host: "win32", spawn: fakeSpawn({ dir, variant }) }), (e) => e.code === "embedded-runtime-probe-host-mismatch");
});
