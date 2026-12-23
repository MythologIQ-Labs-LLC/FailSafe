"use strict";
// #463: every third-party part of the embedded runtime ships its licence text (fixtures, no network).

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const F = require("./embeddedRuntimeFixtures.cjs");
const { buildRuntime } = require(path.join(F.ER, "build-runtime.cjs"));

const SITE = "Lib/site-packages";
const PY = { name: "pyyaml-6.0.3/lib/yaml/__init__.py", data: "yaml\n" };
const LICENSE = { name: "pyyaml-6.0.3/LICENSE", data: "PyYAML licence\n" };
const refused = (p) => assert.rejects(p, (e) => e.code === "embedded-runtime-license-missing");
const build = (fx) => buildRuntime({ target: "win32-x64", ...fx, cacheDir: fx.cache, offline: true });

function put(fx, name, bytes) {
  fs.writeFileSync(path.join(fx.cache, name), bytes);
  return { name, url: "https://invalid.example/", sha256: F.sha256(bytes), size: bytes.length };
}

/** A fixture build that takes yaml from a source archive, as win32-arm64 does. */
function sdistFixture(members) {
  const fx = F.fixtureBuild();
  fx.lock.pyyamlSdist = put(fx, "pyyaml-6.0.3.tar.gz", F.tarGz(members));
  fx.lock.components.PyYAML = { version: "6.0.3", license: "MIT" };
  fx.lock.targets["win32-x64"].yamlFromSdist = true;
  return fx;
}

async function builtManifest(fx) {
  await build(await F.pinnedBuild(fx, buildRuntime));
  return JSON.parse(fs.readFileSync(path.join(fx.outDir, "MANIFEST.json"), "utf8")).files;
}

test("#463 the PyYAML licence from the source archive ships unchanged and nothing else is added", async () => {
  const extra = [{ name: "pyyaml-6.0.3/setup.py", data: "x" }, { name: "pyyaml-6.0.3/tests/LICENSE", data: "other" }];
  const files = await builtManifest(sdistFixture([PY, LICENSE, ...extra]));
  const yaml = files.filter((f) => f.path.startsWith(`${SITE}/yaml/`));
  assert.deepEqual(yaml.map((f) => f.path), [`${SITE}/yaml/LICENSE`, `${SITE}/yaml/__init__.py`]);
  assert.equal(yaml[0].sha256, F.sha256(Buffer.from(LICENSE.data)));
});

test("#463 a source archive whose licence is absent, empty, a link or elsewhere is refused", async () => {
  const bad = [[], [{ ...LICENSE, data: "" }], [{ name: LICENSE.name, type: "2" }], [{ ...LICENSE, name: "pyyaml-6.0.3/docs/LICENSE" }]];
  for (const members of bad) {
    const fx = sdistFixture([PY, ...members]);
    await refused(build(fx));
    assert.equal(fs.existsSync(fx.outDir), false);
  }
});

test("#463 a wheel without a licence file is refused, and LICENSE or COPYING is accepted", async () => {
  const wheel = (member) => {
    const fx = F.fixtureBuild();
    const files = { "attr/__init__.py": "a", ...(member ? { [`attrs-26.1.0.dist-info/licenses/${member}`]: "text" } : {}) };
    fx.lock.pure.push({ ...put(fx, "attrs.whl", F.zip(files)), component: "attrs" });
    fx.lock.components.attrs = { version: "26.1.0", license: "MIT" };
    return fx;
  };
  await refused(build(wheel()));
  for (const name of ["LICENSE", "COPYING"]) assert.ok((await builtManifest(wheel(name))).some((f) => f.path.endsWith(`/licenses/${name}`)));
});

test("#463 the Windows launchers' distlib stub ships its licence", async () => {
  const files = await builtManifest(F.fixtureBuild());
  assert.ok(files.some((f) => f.path === "licenses/distlib-LICENSE.txt" && f.sha256 === F.sha256(Buffer.from("distlib licence fixture\n"))));
  const fx = F.fixtureBuild();
  fx.lock.distlib.licenseMember = "distlib-0.4.4.dist-info/NOPE";
  await refused(build(fx));
});
