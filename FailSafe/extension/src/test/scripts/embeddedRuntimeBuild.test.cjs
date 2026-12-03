"use strict";
// #463 PR-1: embedded runtime build rules on fixtures (no network): T1.1-T1.5, T1.11, T1.17, T1.19, T1.23.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const F = require("./embeddedRuntimeFixtures.cjs");

const { buildRuntime, checkFixtureDrift } = require(path.join(F.ER, "build-runtime.cjs"));
const { prohibitedMatches, vsixForm } = require(path.join(F.ER, "guardrail-paths.cjs"));
const { reconcile, recordHash, UPSTREAM_LICENSE } = require(path.join(F.ER, "license-reconcile.cjs"));
const { createSbom, checkSbom } = require(path.join(F.ER, "sbom.cjs"));
const { createManifest } = require(path.join(F.ER, "runtime-manifest.cjs"));

const build = (fx, extra = {}) => buildRuntime({ target: "win32-x64", ...fx, cacheDir: fx.cache, offline: true, ...extra });
const rejectsWith = (p, code) => assert.rejects(p, (e) => e.code === code);

test("T1.1 an input whose bytes differ from the lock digest is refused and nothing is written", async () => {
  const fx = F.fixtureBuild();
  fx.lock.targets["win32-x64"].archive.sha256 = "0".repeat(64);
  await rejectsWith(build(fx), "embedded-runtime-input-digest");
  assert.equal(fs.existsSync(fx.outDir), false);
});

test("T1.2 an allowlisted name absent from the archive is refused", async () => {
  const allowlist = JSON.parse(JSON.stringify(F.fixtureBuild().allowlistBytes.toString()));
  const fx = F.fixtureBuild({ allowlist: { ...JSON.parse(allowlist), stdlib: ["os", "encodings", "json"] } });
  await rejectsWith(build(fx), "embedded-runtime-allowlist-miss");
});

test("T1.3 two builds are byte-identical; a changed byte is manifest drift; modes normalize", async () => {
  const a = await F.pinnedBuild(F.fixtureBuild(), buildRuntime);
  const r1 = await build(a);
  const first = fs.readFileSync(path.join(a.outDir, "MANIFEST.json"));
  const sbom1 = fs.readFileSync(path.join(a.outDir, "SBOM.cdx.json"));
  const launcher1 = fs.readFileSync(path.join(a.outDir, "launchers", "qor-logic.exe"));
  const r2 = await build(a);
  assert.equal(r2.manifestSha256, r1.manifestSha256);
  assert.ok(first.equals(fs.readFileSync(path.join(a.outDir, "MANIFEST.json"))));
  assert.ok(sbom1.equals(fs.readFileSync(path.join(a.outDir, "SBOM.cdx.json"))));
  assert.ok(launcher1.equals(fs.readFileSync(path.join(a.outDir, "launchers", "qor-logic.exe"))));
  const manifest = JSON.parse(first);
  assert.equal(manifest.files.find((f) => f.path === "Lib/os.py").mode, 0o644);
  assert.equal(manifest.files.find((f) => f.path === "python.exe").mode, 0o755);
  assert.ok(!manifest.files.some((f) => f.path.includes("__pycache__") || f.path.includes("tkinter")));
  const changed = F.fixtureBuild({ archive: [
    { name: "python/python.exe", data: "MZexe!", mode: 0o775 }, { name: "python/LICENSE.txt", data: "psf" },
    { name: "python/Lib/os.py", data: "os\n" }, { name: "python/Lib/encodings/__init__.py", data: "e\n" }] });
  changed.lock.targets["win32-x64"].manifestSha256 = r1.manifestSha256;
  await rejectsWith(build(changed), "embedded-runtime-manifest-drift");
});

test("T1.4 guardrail rule mirrors grep -i over the VSIX path form", async () => {
  for (const p of ["a/proprietary/x", "Lib/venv/x.py", "pip/_internal/y.py", "x/private/y", "qor/scripts/configure_pypi_environment.py", "x.vsce-token", "x.ovsx-token", "A/INTERNAL/b", "Lib/envelope.py"]) {
    assert.ok(prohibitedMatches(vsixForm(p)).length > 0, p);
  }
  for (const p of ["Lib/os.py", "qor/scripts/plan_text_consistency_lint.py", "privatekey.txt", "internals.py", "tokens/vsce.txt", "licenses/LICENSE", "bin/qor-logic"]) {
    assert.deepEqual(prohibitedMatches(vsixForm(p)), [], p);
  }
  const record = fs.readFileSync(path.join(F.QOR_FIXTURE, "qor_logic-0.176.1.dist-info", "RECORD"), "utf8");
  const hits = record.split("\n").filter(Boolean).map((r) => r.split(",")[0]).filter((p) => prohibitedMatches(vsixForm(`Lib/site-packages/${p}`)).length);
  assert.deepEqual(hits, ["qor/scripts/configure_pypi_environment.py"]);
  const fx = F.fixtureBuild({ allowlist: { ...JSON.parse(F.fixtureBuild().allowlistBytes), stdlib: ["os", "encodings", "venv"] },
    archive: [{ name: "python/python.exe", data: "MZ" }, { name: "python/LICENSE.txt", data: "l" }, { name: "python/Lib/os.py", data: "o" },
      { name: "python/Lib/encodings/__init__.py", data: "e" }, { name: "python/Lib/venv/x.py", data: "v" }] });
  await rejectsWith(build(fx), "embedded-runtime-prohibited-path");
});

test("T1.5 license reconciliation of the committed 0.176.1 dist-info", () => {
  const di = path.join(F.QOR_FIXTURE, "qor_logic-0.176.1.dist-info");
  const files = {};
  for (const n of ["METADATA", "RECORD", "WHEEL", "entry_points.txt", "top_level.txt", "licenses/LICENSE"]) files[n] = fs.readFileSync(path.join(di, ...n.split("/")));
  const apache = Buffer.from("Apache fixture\n");
  const out = reconcile({ distInfo: "qor_logic-0.176.1.dist-info", files, apacheText: apache, omit: ["qor/scripts/configure_pypi_environment.py"] });
  assert.ok(out[UPSTREAM_LICENSE].equals(files["licenses/LICENSE"]));
  assert.ok(out["licenses/LICENSE"].equals(apache));
  const meta = out.METADATA.toString().split("\n");
  assert.ok(meta.includes("License-Expression: Apache-2.0"));
  assert.ok(!meta.includes("License: BSL-1.1"));
  assert.ok(!meta.some((l) => l.startsWith("Classifier: License ::")));
  assert.ok(meta.includes("License-File: LICENSE") && meta.includes("License-File: LICENSE.upstream-0.176.1-BSL-1.1.txt"));
  const before = files.METADATA.toString().split("\n").filter((l) => !/^(License: |Classifier: License ::)/.test(l));
  assert.deepEqual(meta.filter((l) => !l.startsWith("License-Expression") && !l.includes("upstream-0.176.1")), before);
  const rows = out.RECORD.toString().split("\n").filter(Boolean);
  const inRows = files.RECORD.toString().split("\n").filter(Boolean);
  for (const r of inRows.filter((x) => !x.startsWith("qor_logic-0.176.1.dist-info/") && !x.startsWith("qor/scripts/configure_pypi_environment.py"))) assert.ok(rows.includes(r), r);
  assert.ok(!rows.some((r) => r.startsWith("qor/scripts/configure_pypi_environment.py")));
  for (const n of Object.keys(out).filter((x) => x !== "RECORD")) {
    assert.ok(rows.includes(`qor_logic-0.176.1.dist-info/${n},${recordHash(out[n])},${out[n].length}`), n);
  }
});

test("T1.11 every manifest path belongs to exactly one SBOM component", () => {
  const entries = [{ path: "a", data: Buffer.from("1"), mode: 0o644 }, { path: "b", data: Buffer.from("2"), mode: 0o644 }];
  const { manifest } = createManifest(entries, { target: "t", python: "p", qorLogic: "q" });
  const ok = JSON.parse(createSbom("t", [{ name: "x", version: "1", sha256: "0", license: "MIT", paths: ["a", "b"] }]));
  assert.deepEqual(checkSbom(ok, manifest), []);
  const missing = JSON.parse(createSbom("t", [{ name: "x", version: "1", sha256: "0", license: "MIT", paths: ["a"] }]));
  assert.deepEqual(checkSbom(missing, manifest), ["sbom-unowned:b"]);
  const extra = JSON.parse(createSbom("t", [{ name: "x", version: "1", sha256: "0", license: "MIT", paths: ["a", "b", "c"] }]));
  assert.deepEqual(checkSbom(extra, manifest), ["sbom-unlisted:c"]);
});

test("T1.17 checkFixtureDrift compares exactly the SOURCE.json members", async () => {
  const fx = F.fixtureBuild();
  const wheelPath = path.join(fx.cache, "qor_logic-0.176.1-py3-none-any.whl");
  const dir = path.join(fx.dir, "fixture");
  const zr = require(path.join(F.ER, "zip-read.cjs"));
  const wheel = fs.readFileSync(wheelPath);
  const members = {};
  for (const n of ["qor_logic-0.176.1.dist-info/METADATA", "qor_logic-0.176.1.dist-info/WHEEL"]) {
    const b = zr.readEntry(wheel, n);
    fs.mkdirSync(path.dirname(path.join(dir, n)), { recursive: true });
    fs.writeFileSync(path.join(dir, n), b);
    members[n] = F.sha256(b);
  }
  const sourceJson = path.join(dir, "SOURCE.json");
  const write = (src) => fs.writeFileSync(sourceJson, JSON.stringify(src));
  write({ wheel: { sha256: F.sha256(wheel) }, members });
  assert.doesNotThrow(() => checkFixtureDrift({ fixtureDir: dir, sourceJson, wheelPath }));
  write({ wheel: { sha256: "0".repeat(64) }, members });
  assert.throws(() => checkFixtureDrift({ fixtureDir: dir, sourceJson, wheelPath }), (e) => e.code === "embedded-runtime-fixture-drift");
  write({ wheel: { sha256: F.sha256(wheel) }, members: { ...members, "qor_logic-0.176.1.dist-info/NOPE": "0" } });
  assert.throws(() => checkFixtureDrift({ fixtureDir: dir, sourceJson, wheelPath }), /NOPE/);
  write({ wheel: { sha256: F.sha256(wheel) }, members });
  fs.writeFileSync(path.join(dir, "extra.txt"), "x");
  assert.throws(() => checkFixtureDrift({ fixtureDir: dir, sourceJson, wheelPath }), /extra\.txt/);
  fs.rmSync(path.join(dir, "extra.txt"));
  fs.appendFileSync(path.join(dir, "qor_logic-0.176.1.dist-info", "WHEEL"), "x");
  assert.throws(() => checkFixtureDrift({ fixtureDir: dir, sourceJson, wheelPath }), /WHEEL/);
  const pinned = await F.pinnedBuild(F.fixtureBuild(), buildRuntime);
  await rejectsWith(build(pinned, { fixtureCheck: { fixtureDir: dir, sourceJson } }), "embedded-runtime-fixture-drift");
  assert.equal(fs.existsSync(pinned.outDir), false);
});

test("T1.19 link and long-name members are refused only when allowlisted", async () => {
  for (const type of ["2", "1", "L"]) {
    const fx = F.fixtureBuild({ archive: [{ name: "python/python.exe", data: "", type }, { name: "python/LICENSE.txt", data: "l" },
      { name: "python/Lib/os.py", data: "o" }, { name: "python/Lib/encodings/__init__.py", data: "e" }] });
    await rejectsWith(build(fx), "embedded-runtime-link-member");
  }
  const ok = F.fixtureBuild({ archive: [{ name: "python/python.exe", data: "MZ" }, { name: "python/LICENSE.txt", data: "l" },
    { name: "python/Lib/os.py", data: "o" }, { name: "python/Lib/encodings/__init__.py", data: "e" }, { name: "python/bin/python3", type: "2" }] });
  await assert.rejects(build(ok), (e) => e.code === "embedded-runtime-manifest-drift");
});

test("T1.23 a checkout-sourced input with other line endings is refused before anything is written", async () => {
  const fx = F.fixtureBuild();
  await rejectsWith(build({ ...fx, allowlistBytes: Buffer.from(fx.allowlistBytes.toString().replace(/,/g, ",\r\n")) }), "embedded-runtime-checkout-drift");
  await rejectsWith(build({ ...fx, apacheText: Buffer.from(fx.apacheText.toString().replace(/\n/g, "\r\n")) }), "embedded-runtime-checkout-drift");
  assert.equal(fs.existsSync(fx.outDir), false);
});
