"use strict";
// #502 unit A reproduction (plan-502-package-target-binding, iteration 1).
// Runs the REAL packaging driver (package-all-targets.cjs) with its REAL default
// validator (createDefaults().validateOne -> child `node validate-vsix.cjs <file>
// --require-runtime`), on byte-identical copies of the production scripts (git blob
// verified against HEAD) in a temporary extension root. Only packageOne is injected:
// it writes a fixture VSIX built from real packaging inputs (the real source
// package.json, README.md, CHANGELOG.md and icons, and the real better-sqlite3 13.0.3
// prebuilds from node_modules) plus a consistent fixture embedded runtime pinned in the
// copied runtime-lock.json (the real lock pins real runtimes this host cannot build for
// every target). No validator double.
//
// Run from the repository root after `npm --prefix FailSafe/extension ci`:
//   node --test .failsafe/governance/evidence/issue-502/repro-502-target-binding.cjs
// The two swap tests are RED on main 9c70ad92: the driver admits the foreign archive
// and writes targets.json/SHA256SUMS.txt naming the requested target.

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const REPO = path.resolve(__dirname, "..", "..", "..", "..");
const EXT = path.join(REPO, "FailSafe", "extension");
const SCRIPTS = [
  "package-all-targets.cjs", "validate-vsix.cjs", "native-targets.cjs", "voice-publisher-release-gate.cjs",
  "embedded-runtime/validate-runtime.cjs", "embedded-runtime/zip-read.cjs", "embedded-runtime/runtime-manifest.cjs",
  "embedded-runtime/guardrail-paths.cjs", "embedded-runtime/sbom.cjs", "embedded-runtime/launchers.cjs",
];
// LD9 (iteration 3): copied, with the same HEAD-blob assertion, exactly when committed at HEAD.
const OPTIONAL_SCRIPTS = ["vsix-target-binding.cjs"];
const SOURCE_FILES = ["package.json", "README.md", "CHANGELOG.md", "media/icon.png", "media/failsafe-icon.svg"];
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const git = (...a) => spawnSync("git", a, { cwd: REPO, encoding: "utf8" }).stdout.trim();
const atHead = (rel) => spawnSync("git", ["cat-file", "-e", `HEAD:FailSafe/extension/scripts/${rel}`], { cwd: REPO }).status === 0;

function copyScript(root, rel) {
  const from = path.join(EXT, "scripts", ...rel.split("/"));
  const to = path.join(root, "scripts", ...rel.split("/"));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  assert.equal(git("hash-object", to), git("rev-parse", `HEAD:FailSafe/extension/scripts/${rel}`), rel);
}

/** Copy the production scripts and source inputs; prove each script copy is the HEAD blob. */
function makeRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fs-502-repro-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const rel of SCRIPTS) copyScript(root, rel);
  for (const rel of OPTIONAL_SCRIPTS) {
    if (atHead(rel)) copyScript(root, rel);
    else if (fs.existsSync(path.join(EXT, "scripts", ...rel.split("/")))) throw new Error(`${rel} exists but is not committed`);
  }
  for (const rel of SOURCE_FILES) {
    const to = path.join(root, ...rel.split("/"));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(EXT, ...rel.split("/")), to);
  }
  return root;
}

/** A consistent fixture runtime for `target`, built with the real manifest/SBOM writers. */
function runtimeFor(root, target, nativeBytes) {
  const { createManifest } = require(path.join(root, "scripts", "embedded-runtime", "runtime-manifest.cjs"));
  const { createSbom } = require(path.join(root, "scripts", "embedded-runtime", "sbom.cjs"));
  const posix = !target.startsWith("win32-");
  const files = posix
    ? [{ path: "bin/python3.11", data: nativeBytes, mode: 0o755 },
      { path: "launchers/qor-logic", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 },
      { path: "launchers/qor-python", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 }]
    : [{ path: "python.exe", data: nativeBytes, mode: 0o644 }, { path: "launchers/qor-logic.cmd", data: Buffer.from("@echo off\r\n"), mode: 0o644 }];
  const sbom = createSbom(target, [{ name: "cpython", version: "3.11.18", sha256: "0", license: "PSF-2.0", paths: files.map((f) => f.path) }]);
  const all = [...files, { path: "SBOM.cdx.json", data: sbom, mode: 0o644 }];
  const m = createManifest(all, { target, python: "3.11.18", qorLogic: "0.176.1" });
  return { all, manifestBytes: m.bytes, manifestSha256: m.sha256 };
}

/** Build the eight fixture VSIX byte strings and pin their runtimes in the copied lock.
 *  `variant` may set { xml(target, defaultXml), dropSqlite } for one probe archive. */
function buildArchives(root, variant = {}) {
  const { NATIVE_TARGETS } = require(path.join(root, "scripts", "native-targets.cjs"));
  const { storeZip } = require(path.join(root, "scripts", "embedded-runtime", "launchers.cjs"));
  const pkgBytes = fs.readFileSync(path.join(root, "package.json"));
  const pkg = JSON.parse(pkgBytes.toString("utf8"));
  const lock = { targets: {} };
  const archives = {};
  for (const [target, spec] of Object.entries(NATIVE_TARGETS)) {
    const prebuild = fs.readFileSync(path.join(EXT, "node_modules", "better-sqlite3", "prebuilds", `${spec.prebuild}.node`));
    const rt = runtimeFor(root, target, prebuild);
    lock.targets[target] = { manifestSha256: rt.manifestSha256 };
    let xml = `<?xml version="1.0" encoding="utf-8"?><PackageManifest Version="2.0.0"><Metadata><Identity Language="en-US" Id="${pkg.name}" Version="${pkg.version}" Publisher="${pkg.publisher}" TargetPlatform="${target}"/><DisplayName>${pkg.displayName}</DisplayName></Metadata></PackageManifest>`;
    if (variant.xml) xml = variant.xml(target, xml);
    const packaged = variant.dropSqlite ? withoutSqlite(pkg) : pkgBytes;
    const text = (name, s) => ({ name, data: Buffer.from(s) });
    archives[target] = storeZip([
      text("extension.vsixmanifest", xml),
      { name: "extension/package.json", data: packaged },
      { name: "extension/readme.md", data: fs.readFileSync(path.join(root, "README.md")) },
      { name: "extension/changelog.md", data: fs.readFileSync(path.join(root, "CHANGELOG.md")) },
      ...["docs/COMPONENT_HELP.md", "docs/PROCESS_GUIDE.md", "dist/extension/main.js", "dist/extension/ui/index.html",
        "dist/extension/ui/command-center.html", "dist/extension/ui/command-center.js", "dist/extension/ui/command-center.css",
        "THIRD_PARTY_NOTICES.md"].map((p) => text(`extension/${p}`, `fixture ${p}\n`)),
      ...(variant.dropSqlite ? [] : [{ name: `extension/node_modules/better-sqlite3/prebuilds/${spec.prebuild}.node`, data: prebuild }]),
      { name: "extension/runtime/MANIFEST.json", data: rt.manifestBytes },
      ...rt.all.map((f) => ({ name: `extension/runtime/${f.path}`, data: f.data, mode: f.mode })),
    ]);
  }
  fs.writeFileSync(path.join(root, "scripts", "embedded-runtime", "runtime-lock.json"), JSON.stringify(lock, null, 1));
  return archives;
}

function withoutSqlite(pkg) {
  const copy = JSON.parse(JSON.stringify(pkg));
  for (const k of ["dependencies", "optionalDependencies"]) if (copy[k]) delete copy[k]["better-sqlite3"];
  return Buffer.from(JSON.stringify(copy, null, 2));
}

/** The copied real validator CLI on one archive. */
function validateCli(root, bytes, args) {
  const file = path.join(root, "probe.vsix");
  fs.writeFileSync(file, bytes);
  const r = spawnSync(process.execPath, [path.join(root, "scripts", "validate-vsix.cjs"), file, ...args], { cwd: root, encoding: "utf8" });
  return { status: r.status, out: `${r.stdout}${r.stderr}`.trim() };
}

/** Run the copied real driver with its real defaults; only packageOne is injected. */
function drive(root, swap = {}) {
  const archives = buildArchives(root);
  const driver = require(path.join(root, "scripts", "package-all-targets.cjs"));
  const defaults = driver.createDefaults();
  const outDir = path.join(root, "dist-vsix");
  const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
  const packageOne = (target, file) => { fs.writeFileSync(file, archives[swap[target] || target]); return true; };
  const run = () => driver.packageAllTargets({ version, outDir, ...defaults, packageOne });
  return { run, outDir, archives, version };
}

function observe(t, outDir) {
  for (const name of ["targets.json", "SHA256SUMS.txt"]) {
    const p = path.join(outDir, name);
    t.diagnostic(`${name} exists after run: ${fs.existsSync(p)}`);
  }
}

test("control: eight matching fixture archives pass the real default validator", (t) => {
  const root = makeRoot(t);
  const { run, outDir } = drive(root);
  const { manifest } = run();
  assert.equal(manifest.length, 8);
  assert.ok(fs.existsSync(path.join(outDir, "targets.json")));
});

for (const [requested, actual] of [["win32-x64", "win32-arm64"], ["linux-x64", "alpine-x64"]]) {
  test(`RED: the driver must refuse a ${actual} archive packaged as ${requested}`, (t) => {
    const root = makeRoot(t);
    const { run, outDir, archives, version } = drive(root, { [requested]: actual, [actual]: requested });
    let threw = null;
    try { run(); } catch (e) { threw = e; }
    observe(t, outDir);
    if (!threw) {
      const json = JSON.parse(fs.readFileSync(path.join(outDir, "targets.json"), "utf8"));
      const row = json.targets.find((r) => r.target === requested);
      const sums = fs.readFileSync(path.join(outDir, "SHA256SUMS.txt"), "utf8");
      t.diagnostic(`targets.json row: target=${row.target} file=${row.file} sha256=${row.sha256}`);
      t.diagnostic(`row sha256 equals the ${actual} archive: ${row.sha256 === sha256(archives[actual])}`);
      t.diagnostic(`SHA256SUMS line: ${sums.split("\n").find((l) => l.endsWith(`-${version}-${requested}.vsix`))}`);
    }
    assert.ok(threw, `driver admitted the ${actual} archive under ${requested} and wrote both manifests`);
    assert.match(String(threw.message), new RegExp(`validation failed for (${requested}|${actual})`));
    assert.equal(fs.existsSync(path.join(outDir, "targets.json")), false);
    assert.equal(fs.existsSync(path.join(outDir, "SHA256SUMS.txt")), false);
  });
}

test("RED: the validator must refuse a package whose packaged package.json drops the source's better-sqlite3", (t) => {
  const root = makeRoot(t);
  const archives = buildArchives(root, { dropSqlite: true });
  const r = validateCli(root, archives["linux-x64"], ["--require-runtime"]);
  t.diagnostic(`validate-vsix exit ${r.status}: ${r.out.split("\n").slice(-2).join(" | ")}`);
  assert.notEqual(r.status, 0, "a linux-x64 package with no SQLite declaration and no native binary validated");
  assert.match(r.out, /^\[FAIL\] .*better-sqlite3/m, "refused by a [FAIL] line, not a crash (audit O1)");
});

test("RED: the validator must refuse a manifest whose first TargetPlatform is not the Identity's", (t) => {
  const root = makeRoot(t);
  // linux-x64 bytes and runtime; a Property precedes <Identity TargetPlatform="win32-x64">.
  const archives = buildArchives(root, { xml: (target, xml) => target !== "linux-x64" ? xml
    : xml.replace("<Metadata>", '<Metadata><Property Id="probe" TargetPlatform="linux-x64"/>').replace('TargetPlatform="linux-x64"/><DisplayName>', 'TargetPlatform="win32-x64"/><DisplayName>') });
  const r = validateCli(root, archives["linux-x64"], ["--require-runtime"]);
  t.diagnostic(`validate-vsix exit ${r.status}: ${r.out.split("\n").filter((l) => /Native|VSIX validated|FAIL/.test(l)).join(" | ")}`);
  assert.notEqual(r.status, 0, "validator took linux-x64 from a Property while <Identity> declares win32-x64");
  assert.match(r.out, /^\[FAIL\] .*TargetPlatform/m, "refused by a [FAIL] line, not a crash (audit O1)");
});

test("RED: the driver must not admit a stale namesake left by an earlier run", (t) => {
  const root = makeRoot(t);
  const { outDir, archives, version } = drive(root);
  const driver = require(path.join(root, "scripts", "package-all-targets.cjs"));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, driver.vsixName(version, "win32-x64")), archives["win32-x64"]);
  const packageOne = (target, file) => { if (target !== "win32-x64") fs.writeFileSync(file, archives[target]); return true; };
  let threw = null;
  try { driver.packageAllTargets({ version, outDir, ...driver.createDefaults(), packageOne }); } catch (e) { threw = e; }
  observe(t, outDir);
  assert.ok(threw, "packager wrote nothing for win32-x64, yet the earlier file was validated and checksummed");
  assert.match(String(threw.message), /packaging failed for win32-x64/);
});
