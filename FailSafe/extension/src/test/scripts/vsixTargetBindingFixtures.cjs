"use strict";
// #502 unit A (FX950): shared fixtures for the package target binding tests (not a test file itself).
// Copies the extension's real scripts/ tree (without embedded-runtime/fixtures/) and the real source
// package.json, README.md, CHANGELOG.md and icons into a temporary extension root, then builds fixture
// VSIXs from real packaging inputs: the real better-sqlite3 prebuilds from node_modules (a missing one
// throws, never skips) and a consistent fixture embedded runtime per target, written by the real
// createManifest/createSbom and pinned in the copied runtime-lock.json. Native binaries are read, never loaded.

const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const EXT = path.resolve(__dirname, "..", "..", "..");
const SOURCE_FILES = ["package.json", "README.md", "CHANGELOG.md", "media/icon.png", "media/failsafe-icon.svg"];
const PAYLOAD = ["docs/COMPONENT_HELP.md", "docs/PROCESS_GUIDE.md", "dist/extension/main.js", "dist/extension/ui/index.html",
  "dist/extension/ui/command-center.html", "dist/extension/ui/command-center.js", "dist/extension/ui/command-center.css",
  "THIRD_PARTY_NOTICES.md"];
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");

/** A temporary extension root holding copies of the real scripts and source inputs; removed after the test. */
function makeRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fs-502-bind-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const fixturesDir = path.join(EXT, "scripts", "embedded-runtime", "fixtures");
  const keep = (src) => src !== fixturesDir && !src.startsWith(fixturesDir + path.sep);
  fs.cpSync(path.join(EXT, "scripts"), path.join(root, "scripts"), { recursive: true, filter: keep });
  for (const rel of SOURCE_FILES) {
    const to = path.join(root, ...rel.split("/"));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(EXT, ...rel.split("/")), to);
  }
  return root;
}

/** The real better-sqlite3 prebuild for a target; throws when `npm ci` has not installed it. */
function prebuildFor(nativeTargets, target) {
  const file = path.join(EXT, "node_modules", "better-sqlite3", "prebuilds", `${nativeTargets[target].prebuild}.node`);
  if (!fs.existsSync(file)) throw new Error(`missing better-sqlite3 prebuild ${file}; run npm ci`);
  return fs.readFileSync(file);
}

/** A consistent fixture runtime for `target`, built with the real manifest and SBOM writers. */
function runtimeFor(root, target, interpreterBytes) {
  const { createManifest } = require(path.join(root, "scripts", "embedded-runtime", "runtime-manifest.cjs"));
  const { createSbom } = require(path.join(root, "scripts", "embedded-runtime", "sbom.cjs"));
  const files = target.startsWith("win32-")
    ? [{ path: "python.exe", data: interpreterBytes, mode: 0o644 },
      { path: "launchers/qor-logic.cmd", data: Buffer.from("@echo off\r\n"), mode: 0o644 }]
    : [{ path: "bin/python3.11", data: interpreterBytes, mode: 0o755 },
      { path: "launchers/qor-logic", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 },
      { path: "launchers/qor-python", data: Buffer.from("#!/bin/sh\n"), mode: 0o755 }];
  const sbom = createSbom(target, [{ name: "cpython", version: "3.11.18", sha256: "0", license: "PSF-2.0", paths: files.map((f) => f.path) }]);
  const all = [...files, { path: "SBOM.cdx.json", data: sbom, mode: 0o644 }];
  const manifest = createManifest(all, { target, python: "3.11.18", qorLogic: "0.176.1" });
  return { all, manifestBytes: manifest.bytes, manifestSha256: manifest.sha256 };
}

function withoutSqlite(pkg) {
  const copy = JSON.parse(JSON.stringify(pkg));
  for (const key of ["dependencies", "optionalDependencies"]) if (copy[key]) delete copy[key]["better-sqlite3"];
  return Buffer.from(JSON.stringify(copy, null, 2));
}

function defaultXml(pkg, target) {
  return `<?xml version="1.0" encoding="utf-8"?><PackageManifest Version="2.0.0"><Metadata><Identity Language="en-US" Id="${pkg.name}" Version="${pkg.version}" Publisher="${pkg.publisher}" TargetPlatform="${target}"/><DisplayName>${pkg.displayName}</DisplayName></Metadata></PackageManifest>`;
}

/**
 * One fixture VSIX for the manifest target `target`. Options:
 *   xml(defaultXml) -> xml     rewrite the extension.vsixmanifest
 *   dropSqlite                 packaged package.json without better-sqlite3, and no native binary
 *   runtimeTarget              embed that target's runtime (a foreign runtime)
 *   prebuildTarget             carry that target's prebuild bytes under this target's prebuild name
 *   noRuntime                  no embedded runtime
 * A foreign archive is simply the default archive of another target.
 */
function buildArchive(ctx, target, opts = {}) {
  const spec = ctx.nativeTargets[target];
  const xml = opts.xml ? opts.xml(defaultXml(ctx.pkg, target)) : defaultXml(ctx.pkg, target);
  const runtime = ctx.runtimes[opts.runtimeTarget || target];
  const prebuild = prebuildFor(ctx.nativeTargets, opts.prebuildTarget || target);
  const text = (name, value) => ({ name, data: Buffer.from(value) });
  return ctx.storeZip([
    text("extension.vsixmanifest", xml),
    { name: "extension/package.json", data: opts.dropSqlite ? withoutSqlite(ctx.pkg) : ctx.pkgBytes },
    { name: "extension/readme.md", data: fs.readFileSync(path.join(ctx.root, "README.md")) },
    { name: "extension/changelog.md", data: fs.readFileSync(path.join(ctx.root, "CHANGELOG.md")) },
    ...PAYLOAD.map((p) => text(`extension/${p}`, `fixture ${p}\n`)),
    ...(opts.dropSqlite ? [] : [{ name: `extension/node_modules/better-sqlite3/prebuilds/${spec.prebuild}.node`, data: prebuild }]),
    ...(opts.noRuntime ? [] : [{ name: "extension/runtime/MANIFEST.json", data: runtime.manifestBytes },
      ...runtime.all.map((f) => ({ name: `extension/runtime/${f.path}`, data: f.data, mode: f.mode }))]),
  ]);
}

/** A fixture root with the eight matching archives and their runtimes pinned in the copied lock. */
function createFixture(t) {
  const root = makeRoot(t);
  const { NATIVE_TARGETS } = require(path.join(root, "scripts", "native-targets.cjs"));
  const { storeZip } = require(path.join(root, "scripts", "embedded-runtime", "launchers.cjs"));
  const pkgBytes = fs.readFileSync(path.join(root, "package.json"));
  const ctx = { root, nativeTargets: NATIVE_TARGETS, storeZip, pkgBytes, pkg: JSON.parse(pkgBytes.toString("utf8")), runtimes: {} };
  const lock = { targets: {} };
  for (const target of Object.keys(NATIVE_TARGETS)) {
    ctx.runtimes[target] = runtimeFor(root, target, prebuildFor(NATIVE_TARGETS, target));
    lock.targets[target] = { manifestSha256: ctx.runtimes[target].manifestSha256 };
  }
  fs.writeFileSync(path.join(root, "scripts", "embedded-runtime", "runtime-lock.json"), JSON.stringify(lock, null, 1));
  const archives = {};
  for (const target of Object.keys(NATIVE_TARGETS)) archives[target] = buildArchive(ctx, target);
  return {
    root, archives, targets: Object.keys(NATIVE_TARGETS), version: ctx.pkg.version,
    build: (target, opts) => buildArchive(ctx, target, opts),
    write: (name, bytes) => { const file = path.join(root, name); fs.writeFileSync(file, bytes); return file; },
  };
}

/** The copied real validate-vsix.cjs as a child process. */
function validateCli(root, file, args = []) {
  const result = spawnSync(process.execPath, [path.join(root, "scripts", "validate-vsix.cjs"), ...(file ? [file] : []), ...args],
    { cwd: root, encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

/** The copied real driver module. */
function loadDriver(root) {
  return require(path.join(root, "scripts", "package-all-targets.cjs"));
}

module.exports = { createFixture, validateCli, loadDriver, sha256 };
