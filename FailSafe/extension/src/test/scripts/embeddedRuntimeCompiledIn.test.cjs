"use strict";
// #463: licence texts of the libraries inside a runtime component (no network).

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const F = require("./embeddedRuntimeFixtures.cjs");
const { buildRuntime } = require(path.join(F.ER, "build-runtime.cjs"));
const { compiledInEntries, DIR } = require(path.join(F.ER, "bundled-licenses.cjs"));

const LOCK = JSON.parse(fs.readFileSync(path.join(F.ER, "runtime-lock.json"), "utf8"));
const build = (fx) => buildRuntime({ target: "win32-x64", ...fx, cacheDir: fx.cache, offline: true });
const names = (lock, target) => compiledInEntries(lock, target).map((e) => path.posix.basename(e.path));
const refusal = (code) => (e) => e.code === code;

test("#463 a compiled-in library's text ships unchanged and belongs to its component in the SBOM", async () => {
  const fx = F.fixtureBuild();
  await build(await F.pinnedBuild(fx, buildRuntime));
  const rel = "licenses/compiled-in/zlib.txt";
  assert.deepEqual(fs.readFileSync(path.join(fx.outDir, ...rel.split("/"))), fs.readFileSync(path.join(DIR, "zlib.txt")));
  const sbom = JSON.parse(fs.readFileSync(path.join(fx.outDir, "SBOM.cdx.json"), "utf8"));
  const owners = sbom.components.filter((c) => c.properties.some((p) => p.value === rel)).map((c) => c.name);
  assert.deepEqual(owners, ["cpython"]);
});

test("#463 a missing or changed text, and a family without a list, stop the build", () => {
  const { lock } = F.fixtureBuild();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "failsafe-licences-"));
  assert.throws(() => compiledInEntries(lock, "win32-x64", dir), refusal("embedded-runtime-license-missing"));
  fs.writeFileSync(path.join(dir, "zlib.txt"), "another text\n");
  assert.throws(() => compiledInEntries(lock, "win32-x64", dir), refusal("embedded-runtime-checkout-drift"));
  lock.compiledIn.cpython = {};
  assert.throws(() => compiledInEntries(lock, "win32-x64"), refusal("embedded-runtime-license-missing"));
  fs.rmSync(dir, { recursive: true, force: true });
});

test("#463 a library's text does not count as the component's own licence", async () => {
  const fx = F.fixtureBuild();
  const wheel = F.zip({ "attr/__init__.py": "a" });
  fs.writeFileSync(path.join(fx.cache, "attrs.whl"), wheel);
  fx.lock.pure.push({ name: "attrs.whl", url: "https://invalid.example/", sha256: F.sha256(wheel), size: wheel.length, component: "attrs" });
  fx.lock.components.attrs = { version: "26.1.0", license: "MIT" };
  fx.lock.compiledIn.attrs = { windows: ["zlib.txt"] };
  await assert.rejects(build(fx), refusal("embedded-runtime-license-missing"));
});

test("#463 the lock gives every target its texts, and every kept text is pinned and used", () => {
  const used = new Set();
  for (const target of Object.keys(LOCK.targets)) {
    const got = names(LOCK, target);
    got.forEach((n) => used.add(n));
    assert.equal(got.includes("libyaml.txt"), !LOCK.targets[target].yamlFromSdist, target);
    assert.equal(got.includes("expat.txt"), !target.startsWith("win32-"), target);
    assert.equal(got.includes("GPL-3.0.txt"), target.startsWith("alpine-"), target);
  }
  assert.equal(Object.keys(LOCK.targets).length, 8);
  assert.deepEqual([...used].sort(), fs.readdirSync(DIR).sort());
  assert.deepEqual(Object.keys(LOCK.checkoutInputs.compiledInLicenses).sort(), fs.readdirSync(DIR).sort());
});
