"use strict";
// #463 PR-1: VSIX runtime validation (FX911): T1.7-T1.9, T1.20.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const F = require("./embeddedRuntimeFixtures.cjs");

const { validateRuntimeIfPresent } = require(path.join(F.ER, "validate-runtime.cjs"));
const { createManifest } = require(path.join(F.ER, "runtime-manifest.cjs"));
const { createSbom } = require(path.join(F.ER, "sbom.cjs"));

const ELF_X64 = (() => { const b = Buffer.alloc(64); b.write("\x7fELF", 0, "latin1"); b[4] = 2; b[5] = 1; b.writeUInt16LE(0x3e, 18); return b; })();
const ELF_ARM64 = (() => { const b = Buffer.from(ELF_X64); b.writeUInt16LE(0xb7, 18); return b; })();

/** A linux-x64 runtime: files [{ path, data, mode }]; returns { files, lock } with a consistent manifest/SBOM. */
function linuxRuntime(overrides = {}) {
  const files = [
    { path: "bin/python3.11", data: ELF_X64, mode: 0o755 },
    { path: "launchers/qor-logic", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 },
    { path: "launchers/qor-python", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 },
    { path: "lib/python3.11/os.py", data: Buffer.from("os\n"), mode: 0o644 },
  ].map((f) => ({ ...f, ...(overrides[f.path] || {}) }));
  const sbom = createSbom("linux-x64", [{ name: "cpython", version: "3.11.18", sha256: "0", license: "PSF-2.0", paths: files.map((f) => f.path) }]);
  const all = [...files, { path: "SBOM.cdx.json", data: sbom, mode: 0o644 }];
  const m = createManifest(all, { target: "linux-x64", python: "3.11.18", qorLogic: "0.176.1" });
  return { all, manifestBytes: m.bytes, lock: { targets: { "linux-x64": { manifestSha256: m.sha256 } } } };
}

function writeVsix({ all, manifestBytes, target = "linux-x64", extra = [], drop = [], mutate = {}, modes = {}, notice = true, pad = 0 }) {
  const entries = [
    { name: "extension.vsixmanifest", data: Buffer.from(`<Identity TargetPlatform="${target}"/>`) },
    ...(notice ? [{ name: "extension/THIRD_PARTY_NOTICES.md", data: Buffer.from("n") }] : []),
    ...(manifestBytes ? [{ name: "extension/runtime/MANIFEST.json", data: manifestBytes }] : []),
    ...all.filter((f) => !drop.includes(f.path)).map((f) => ({ name: `extension/runtime/${f.path}`, data: mutate[f.path] || f.data, mode: modes[f.path] ?? f.mode })),
    ...extra,
    ...(pad ? [{ name: "extension/pad.bin", data: Buffer.alloc(pad) }] : []),
  ];
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "vsix-rt-")), "x.vsix");
  fs.writeFileSync(file, F.storeZip(entries));
  return file;
}

const validate = (rt, opts = {}, args = []) => validateRuntimeIfPresent(writeVsix({ ...rt, ...opts }), args, opts.lock || rt.lock);

test("a consistent runtime passes", () => {
  assert.deepEqual(validate(linuxRuntime()), []);
});

test("T1.7 an extra, missing or changed runtime file fails naming the path", () => {
  const rt = linuxRuntime();
  assert.ok(validate(rt, { extra: [{ name: "extension/runtime/lib/python3.11/evil.py", data: Buffer.from("x"), mode: 0o644 }] }).includes("embedded-runtime-extra-file:lib/python3.11/evil.py"));
  assert.ok(validate(rt, { drop: ["lib/python3.11/os.py"] }).includes("embedded-runtime-missing-file:lib/python3.11/os.py"));
  assert.ok(validate(rt, { mutate: { "lib/python3.11/os.py": Buffer.from("os!\n") } }).includes("embedded-runtime-changed-file:lib/python3.11/os.py"));
});

test("T1.8 binary architecture and POSIX modes are checked", () => {
  const rt = linuxRuntime();
  const wrongArch = linuxRuntime({ "bin/python3.11": { data: ELF_ARM64 } });
  assert.ok(validate(wrongArch).some((p) => p.startsWith("embedded-runtime-binary-mismatch:bin/python3.11")));
  assert.ok(validate(rt, { modes: { "launchers/qor-logic": 0o644 } }).includes("embedded-runtime-mode:launchers/qor-logic"));
  assert.deepEqual(validate(rt, { modes: { "lib/python3.11/os.py": 0o664 } }), []);
});

test("T1.9 budget, lock digest and the signed flag", () => {
  const rt = linuxRuntime();
  assert.ok(validate(rt, { pad: 25 * 1024 * 1024 }).some((p) => p.startsWith("embedded-runtime-over-budget")));
  assert.ok(validate(rt, { lock: { targets: { "linux-x64": { manifestSha256: "0".repeat(64) } } } }).includes("embedded-runtime-manifest-lock-mismatch"));
  for (const signed of [true, undefined, "false"]) {
    const m = JSON.parse(rt.manifestBytes);
    if (signed === undefined) delete m.signed; else m.signed = signed;
    const bytes = Buffer.from(JSON.stringify(m));
    const lock = { targets: { "linux-x64": { manifestSha256: F.sha256(bytes) } } };
    assert.ok(validate(rt, { manifestBytes: bytes, lock }).includes("embedded-runtime-signed-unsupported"), String(signed));
  }
});

test("T1.20 a VSIX without a runtime is untouched unless the runtime is required", () => {
  const plain = writeVsix({ all: [], manifestBytes: null });
  assert.deepEqual(validateRuntimeIfPresent(plain, [], { targets: {} }), []);
  assert.deepEqual(validateRuntimeIfPresent(plain, ["--require-runtime"], { targets: {} }), ["embedded-runtime-missing"]);
  const stray = writeVsix({ all: [], manifestBytes: null, extra: [{ name: "extension/runtime/x", data: Buffer.from("x") }] });
  assert.deepEqual(validateRuntimeIfPresent(stray, [], linuxRuntime().lock), ["embedded-runtime-manifest-missing"]);
  assert.ok(validate(linuxRuntime(), { notice: false }).includes("embedded-runtime-notice-missing"));
});
