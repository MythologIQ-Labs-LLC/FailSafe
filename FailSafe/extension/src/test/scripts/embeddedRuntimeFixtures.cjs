"use strict";
// #463 PR-1: shared fixtures for the embedded-runtime tests (not a test file itself).
// Builds tiny tar.gz archives, wheels, a distlib wheel and a lock in a temp cache, so
// buildRuntime runs offline on fixtures; and fixture VSIX zips for the validators.

const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");

const SCRIPTS = path.resolve(__dirname, "..", "..", "..", "scripts");
const ER = path.join(SCRIPTS, "embedded-runtime");
const { storeZip, sourceDigests } = require(path.join(ER, "launchers.cjs"));
const zlibText = fs.readFileSync(path.join(ER, "compiled-in-licenses", "zlib.txt"));
const QOR_FIXTURE = path.resolve(__dirname, "..", "fixtures", "qor-logic-0.176.1");
const DISTLIB_LICENSE = "distlib-0.4.4.dist-info/licenses/LICENSE.txt";
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

/** ustar entries: [{ name, data?, mode?, type? ("0" file, "2" symlink, "1" hardlink, "L" GNU long name) }] */
function tarGz(entries) {
  const blocks = [];
  for (const e of entries) {
    const data = e.data ? Buffer.from(e.data) : Buffer.alloc(0);
    const h = Buffer.alloc(512);
    h.write(e.name, 0, 100, "utf8");
    h.write(`${(e.mode ?? 0o644).toString(8).padStart(7, "0")}\0`, 100, "latin1");
    h.write("0000000\0", 108, "latin1"); h.write("0000000\0", 116, "latin1");
    h.write(`${data.length.toString(8).padStart(11, "0")}\0`, 124, "latin1");
    h.write("00000000000\0", 136, "latin1");
    h.write(e.type ?? "0", 156, "latin1");
    h.write("ustar\0", 257, "latin1"); h.write("00", 263, "latin1");
    h.write("        ", 148, "latin1");
    let sum = 0;
    for (const b of h) sum += b;
    h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "latin1");
    blocks.push(h, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(blocks));
}

const zip = (files) => storeZip(Object.entries(files).map(([name, data]) => ({ name, data: Buffer.from(data) })));

function qorWheel() {
  const files = { "qor/__init__.py": "", "qor/cli.py": "print('x')\n", "qor/scripts/configure_pypi_environment.py": "x = 1\n" };
  for (const rel of Object.keys(JSON.parse(fs.readFileSync(path.join(QOR_FIXTURE, "SOURCE.json"), "utf8")).members)) {
    files[rel] = fs.readFileSync(path.join(QOR_FIXTURE, ...rel.split("/")));
  }
  return zip(files);
}

const ALLOWLIST = {
  schema: 1, excludeDirs: ["__pycache__", "test"], stdlib: ["os", "encodings"],
  families: { windows: { stdlibRoot: "Lib", sitePackages: "Lib/site-packages", interpreter: "python.exe", files: ["python.exe", "LICENSE.txt"], extensionDir: "DLLs", extensionSuffix: ".pyd", extensions: [] } },
};

/** A temp cache + lock for target win32-x64; `archive` entries can be overridden. */
function fixtureBuild({ archive, allowlist = ALLOWLIST } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "er-fixture-"));
  const cache = path.join(dir, "cache");
  fs.mkdirSync(cache);
  const stub = Buffer.from("MZ-fixture-stub");
  const inputs = {
    "cpython.tar.gz": tarGz(archive || [
      { name: "python/python.exe", data: "MZexe", mode: 0o775 }, { name: "python/LICENSE.txt", data: "psf" },
      { name: "python/Lib/os.py", data: "os\n", mode: 0o664 }, { name: "python/Lib/encodings/__init__.py", data: "e\n" },
      { name: "python/Lib/encodings/__pycache__/x.pyc", data: "pyc" }, { name: "python/Lib/tkinter/__init__.py", data: "tk" },
    ]),
    "qor_logic-0.176.1-py3-none-any.whl": qorWheel(),
    "distlib.whl": zip({ "distlib/t64.exe": stub, [DISTLIB_LICENSE]: "distlib licence fixture\n" }),
  };
  for (const [n, b] of Object.entries(inputs)) fs.writeFileSync(path.join(cache, n), b);
  const pin = (n) => ({ name: n, url: "https://invalid.example/", sha256: sha256(inputs[n]), size: inputs[n].length });
  const allowlistBytes = Buffer.from(JSON.stringify(allowlist));
  const apacheText = Buffer.from("Apache License 2.0 fixture\n");
  const lock = {
    python: "3.11.18", qorLogic: "0.176.1",
    checkoutInputs: { allowlist: sha256(allowlistBytes), apacheLicense: sha256(apacheText), launchers: sourceDigests(), compiledInLicenses: { "zlib.txt": sha256(zlibText) } },
    compiledIn: { cpython: { windows: ["zlib.txt"] } },
    pure: [{ ...pin("qor_logic-0.176.1-py3-none-any.whl"), component: "qor-logic" }],
    distlib: { ...pin("distlib.whl"), licenseMember: DISTLIB_LICENSE, stubs: { "windows-x64": { member: "distlib/t64.exe", length: stub.length, sha256: sha256(stub) } } },
    components: { cpython: { version: "3.11.18", license: "PSF-2.0" }, "qor-logic": { version: "0.176.1", license: "Apache-2.0" }, "failsafe-launchers": { version: "0.176.1", license: "Apache-2.0" } },
    targets: { "win32-x64": { family: "windows", archive: pin("cpython.tar.gz"), wheels: [], yamlFromSdist: false, stub: "windows-x64", manifestSha256: null } },
  };
  return { dir, cache, lock, allowlistBytes, apacheText, stub, outDir: path.join(dir, "out") };
}

/** Run buildRuntime once to learn the manifest digest, pin it, and return the fixture. */
async function pinnedBuild(fx, buildRuntime) {
  try {
    await buildRuntime({ target: "win32-x64", ...fx, cacheDir: fx.cache, offline: true });
  } catch (e) {
    const m = /embedded-runtime-manifest-drift:win32-x64:([0-9a-f]{64})/.exec(e.message);
    if (!m) throw e;
    fx.lock.targets["win32-x64"].manifestSha256 = m[1];
  }
  return fx;
}

module.exports = { ER, SCRIPTS, QOR_FIXTURE, sha256, tarGz, zip, fixtureBuild, pinnedBuild, storeZip };
