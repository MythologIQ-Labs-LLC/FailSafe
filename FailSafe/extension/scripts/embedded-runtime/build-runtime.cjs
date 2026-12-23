"use strict";
/**
 * #463 PR-1 (LD3-LD9, LD13, LD18): build the embedded Qor-logic runtime for one target from the
 * pinned inputs in runtime-lock.json, without executing the target interpreter. Every step fails
 * closed with a named reason. Node built-ins only (LD16).
 */

const crypto = require("crypto");
const fs = require("fs");
const https = require("https");
const path = require("path");
const zlib = require("zlib");
const { readEntries, readEntry } = require("./zip-read.cjs");
const { createManifest } = require("./runtime-manifest.cjs");
const { prohibitedMatches, vsixForm } = require("./guardrail-paths.cjs");
const { reconcile } = require("./license-reconcile.cjs");
const { launcherEntries, sourceDigests } = require("./launchers.cjs");
const { createSbom, SBOM_NAME } = require("./sbom.cjs");
const { compiledInEntries } = require("./bundled-licenses.cjs");

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const OMIT = Object.freeze(["qor/scripts/configure_pypi_environment.py"]);

function refuse(code, detail) {
  const err = new Error(`${code}${detail ? `:${detail}` : ""}`);
  err.code = code;
  throw err;
}

const octal = (buf, off, len) => parseInt(buf.toString("latin1", off, off + len).replace(/\0.*$/s, "").trim() || "0", 8);

/** ustar reader: [{ name, type, mode, data }]; type is the raw typeflag. */
function readTarGz(gz) {
  const buf = zlib.gunzipSync(gz);
  const out = [];
  for (let p = 0; p + 512 <= buf.length;) {
    if (buf[p] === 0) break;
    const name = buf.toString("utf8", p, p + 100).replace(/\0.*$/s, "");
    const prefix = buf.toString("utf8", p + 345, p + 500).replace(/\0.*$/s, "");
    const size = octal(buf, p + 124, 12);
    const type = String.fromCharCode(buf[p + 156] || 48);
    out.push({ name: prefix ? `${prefix}/${name}` : name, type, mode: octal(buf, p + 100, 8), data: buf.subarray(p + 512, p + 512 + size) });
    p += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) return resolve(download(res.headers.location));
      if (res.statusCode !== 200) return reject(new Error(`embedded-runtime-download:${res.statusCode}:${url}`));
      const parts = [];
      res.on("data", (c) => parts.push(c));
      res.on("end", () => resolve(Buffer.concat(parts)));
      return undefined;
    }).on("error", reject);
  });
}

/** Cached, digest-verified input bytes. */
async function fetchInput(input, cacheDir, offline) {
  const file = path.join(cacheDir, input.name);
  if (!fs.existsSync(file)) {
    if (offline) refuse("embedded-runtime-input-missing", input.name);
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(file, await download(input.url));
  }
  const bytes = fs.readFileSync(file);
  if (sha256(bytes) !== input.sha256) refuse("embedded-runtime-input-digest", input.name);
  return bytes;
}

function excludedDir(rel, allowlist) {
  return rel.split("/").slice(0, -1).some((seg) => allowlist.excludeDirs.includes(seg));
}

/** Allowlisted archive members (root `python/` stripped) as runtime entries. */
function selectArchiveMembers(members, fam, allowlist, target) {
  const byPath = new Map(members.map((m) => [m.name.replace(/^python\//, ""), m]));
  const skip = (allowlist.targetExclude && allowlist.targetExclude[target]) || [];
  const wanted = fam.files.filter((f) => !skip.includes(f));
  for (const n of allowlist.stdlib) {
    const file = `${fam.stdlibRoot}/${n}.py`;
    const dir = `${fam.stdlibRoot}/${n}/`;
    if (byPath.has(file)) { wanted.push(file); continue; }
    const inDir = [...byPath.keys()].filter((k) => k.startsWith(dir) && !excludedDir(k.slice(dir.length), allowlist));
    if (!inDir.length) refuse("embedded-runtime-allowlist-miss", n);
    wanted.push(...inDir.filter((k) => byPath.get(k).type !== "5"));
  }
  for (const n of fam.extensions || []) wanted.push(`${fam.extensionDir}/${n}${fam.extensionSuffix}`);
  return wanted.map((rel) => {
    const m = byPath.get(rel);
    if (!m) refuse("embedded-runtime-allowlist-miss", rel);
    if (m.type !== "0" && m.type !== "\0") refuse("embedded-runtime-link-member", rel);
    return { path: rel, data: Buffer.from(m.data), mode: m.mode, component: "cpython" };
  });
}

function wheelEntries(name, bytes, fam, component) {
  return readEntries(bytes)
    .filter((e) => !OMIT.includes(e.name))
    .map((e) => ({ path: `${fam.sitePackages}/${e.name}`, data: e.data, mode: 0o644, component }));
}

/** Pure-Python yaml package and its licence from the PyYAML sdist (win32-arm64, no wheel exists). */
function sdistYamlEntries(gz, fam) {
  const wanted = /^pyyaml-6\.0\.3\/(lib\/yaml\/[^/]+\.py|LICENSE)$/;
  return readTarGz(gz)
    .filter((m) => wanted.test(m.name) && (m.type === "0" || m.type === "\0"))
    .map((m) => ({ path: `${fam.sitePackages}/yaml/${m.name.split("/").pop()}`, data: Buffer.from(m.data), mode: 0o644, component: "PyYAML" }));
}

/** The licence of the distlib stub that the Windows launchers begin with. */
function distlibLicenseEntry(wheel, member) {
  const data = readEntry(wheel, member);
  if (!data) refuse("embedded-runtime-license-missing", member);
  return { path: "licenses/distlib-LICENSE.txt", data, mode: 0o644, component: "failsafe-launchers" };
}

/** Every bundled third-party part ships its licence text. POSIX launchers are FailSafe's own scripts. */
function requireLicenses(entries, family) {
  const parts = new Set(entries.map((e) => e.component));
  if (family !== "windows") parts.delete("failsafe-launchers");
  for (const e of entries) if (e.data.length && /(^|[/-])(LICEN[CS]E|COPYING)[^/]*$/.test(e.path)) parts.delete(e.component);
  if (parts.size) refuse("embedded-runtime-license-missing", [...parts].join(","));
}

function applyLicense(entries, fam, apacheText) {
  const prefix = `${fam.sitePackages}/qor_logic-0.176.1.dist-info/`;
  const files = Object.fromEntries(entries.filter((e) => e.path.startsWith(prefix)).map((e) => [e.path.slice(prefix.length), e.data]));
  const next = reconcile({ distInfo: "qor_logic-0.176.1.dist-info", files, apacheText, omit: OMIT });
  const rest = entries.filter((e) => !e.path.startsWith(prefix));
  return [...rest, ...Object.entries(next).map(([n, d]) => ({ path: `${prefix}${n}`, data: d, mode: 0o644, component: "qor-logic" }))];
}

/** #463 V45: compare the SOURCE.json-listed fixture files with their wheel members. */
function checkFixtureDrift({ fixtureDir, sourceJson, wheelPath }) {
  const source = JSON.parse(fs.readFileSync(sourceJson, "utf8"));
  const wheel = fs.readFileSync(wheelPath);
  if (sha256(wheel) !== source.wheel.sha256) refuse("embedded-runtime-fixture-drift", "wheel");
  const listed = Object.keys(source.members);
  const present = [];
  (function walk(dir) {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, d.name);
      if (d.isDirectory()) walk(full);
      else present.push(path.relative(fixtureDir, full).split(path.sep).join("/"));
    }
  })(fixtureDir);
  for (const rel of present) if (rel !== "SOURCE.json" && !listed.includes(rel)) refuse("embedded-runtime-fixture-drift", rel);
  for (const rel of listed) {
    const member = readEntry(wheel, rel);
    const file = path.join(fixtureDir, ...rel.split("/"));
    if (!member || !fs.existsSync(file)) refuse("embedded-runtime-fixture-drift", rel);
    const bytes = fs.readFileSync(file);
    if (sha256(member) !== source.members[rel] || !member.equals(bytes)) refuse("embedded-runtime-fixture-drift", rel);
  }
}

/** LD18: every checkout-sourced input must match the lock byte for byte. */
function checkCheckoutInputs(lock, allowlistBytes, apacheText) {
  const pins = lock.checkoutInputs;
  if (sha256(allowlistBytes) !== pins.allowlist) refuse("embedded-runtime-checkout-drift", "stdlib-allowlist.json");
  if (sha256(apacheText) !== pins.apacheLicense) refuse("embedded-runtime-checkout-drift", "LICENSE-Apache-2.0.txt");
  for (const [name, digest] of Object.entries(sourceDigests())) {
    if (pins.launchers[name] !== digest) refuse("embedded-runtime-checkout-drift", `launchers.cjs:${name}`);
  }
}

async function gatherEntries(target, t, fam, lock, allowlist, cacheDir, offline) {
  const shas = { cpython: t.archive.sha256 };
  const entries = selectArchiveMembers(readTarGz(await fetchInput(t.archive, cacheDir, offline)), fam, allowlist, target);
  for (const w of [...lock.pure, ...t.wheels]) {
    entries.push(...wheelEntries(w.name, await fetchInput(w, cacheDir, offline), fam, w.component));
    shas[w.component] = w.sha256;
  }
  if (t.yamlFromSdist) {
    entries.push(...sdistYamlEntries(await fetchInput(lock.pyyamlSdist, cacheDir, offline), fam));
    shas.PyYAML = lock.pyyamlSdist.sha256;
  }
  let stub;
  if (fam.name === "windows") {
    const pin = lock.distlib.stubs[t.stub];
    const wheel = await fetchInput(lock.distlib, cacheDir, offline);
    stub = readEntry(wheel, pin.member);
    if (!stub || stub.length !== pin.length || sha256(stub) !== pin.sha256) refuse("embedded-runtime-input-digest", pin.member);
    entries.push(distlibLicenseEntry(wheel, lock.distlib.licenseMember));
  }
  const launchers = launcherEntries(fam.name, stub).map((e) => ({ ...e, component: "failsafe-launchers" }));
  shas["failsafe-launchers"] = sha256(Buffer.concat(launchers.map((e) => e.data)));
  return { entries: [...entries, ...launchers], shas };
}

function sbomComponents(entries, lock, shas) {
  const by = new Map(Object.keys(shas).map((k) => [k, []]));
  for (const e of entries) by.get(e.component || refuse("embedded-runtime-sbom-component", e.path)).push(e.path);
  return [...by.entries()].map(([name, paths]) => ({ ...(lock.components[name] || refuse("embedded-runtime-sbom-component", name)), name, paths, sha256: shas[name] }));
}

/** Build one target; writes outDir (normalized modes on POSIX hosts) and returns the manifest sha. */
async function buildRuntime({ target, lock, allowlistBytes, apacheText, cacheDir, outDir, offline = false, fixtureCheck }) {
  checkCheckoutInputs(lock, allowlistBytes, apacheText);
  const t = lock.targets[target] || refuse("embedded-runtime-target-unknown", target);
  const allowlist = JSON.parse(allowlistBytes.toString("utf8"));
  const fam = { ...allowlist.families[t.family], name: t.family === "windows" ? "windows" : "posix" };
  if (fixtureCheck) {
    const qor = lock.pure.find((w) => w.name.startsWith("qor_logic-"));
    await fetchInput(qor, cacheDir, offline);
    checkFixtureDrift({ ...fixtureCheck, wheelPath: path.join(cacheDir, qor.name) });
  }
  const gathered = await gatherEntries(target, t, fam, lock, allowlist, cacheDir, offline);
  let entries = applyLicense(gathered.entries, fam, apacheText);
  requireLicenses(entries, fam.name);
  // After the rule above, so that a library's text never counts as the component's own licence.
  entries = [...entries, ...compiledInEntries(lock, target)];
  const bad = entries.filter((e) => prohibitedMatches(vsixForm(e.path)).length);
  if (bad.length) refuse("embedded-runtime-prohibited-path", bad.map((e) => e.path).join(","));
  const sbom = createSbom(target, sbomComponents(entries, lock, gathered.shas));
  entries = [...entries, { path: SBOM_NAME, data: sbom, mode: 0o644 }];
  const { bytes, sha256: manifestSha256 } = createManifest(entries, { target, python: lock.python, qorLogic: lock.qorLogic });
  if (t.manifestSha256 !== manifestSha256) refuse("embedded-runtime-manifest-drift", `${target}:${manifestSha256}`);
  writeTree(outDir, [...entries, { path: "MANIFEST.json", data: bytes, mode: 0o644 }]);
  return { manifestSha256, bytes: entries.reduce((n, e) => n + e.data.length, 0) };
}

function writeTree(outDir, entries) {
  fs.rmSync(outDir, { recursive: true, force: true });
  for (const e of entries) {
    const file = path.join(outDir, ...e.path.split("/"));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, e.data);
    if (process.platform !== "win32") fs.chmodSync(file, e.mode & 0o111 ? 0o755 : 0o644);
  }
}

module.exports = { buildRuntime, checkFixtureDrift, readTarGz, selectArchiveMembers, fetchInput, sha256, OMIT };
