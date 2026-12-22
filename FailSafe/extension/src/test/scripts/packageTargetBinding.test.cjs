"use strict";
// #502 unit A (FX950): the production packaging driver binds each VSIX to the requested target.
// Runs the copied real package-all-targets.cjs with its real createDefaults() (validation is the real
// child `validate-vsix.cjs`); only packageOne is injected, except B7 (run) and B9 (validateOne).
// Plan: .failsafe/governance/plans/plan-502-package-target-binding.md, Phase 1, B1-B9.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createFixture, loadDriver, sha256 } = require("./vsixTargetBindingFixtures.cjs");

/** The driver's output directory and per-target file names for `fixture`. */
function outputPaths(fixture) {
  const outDir = path.join(fixture.root, "dist-vsix");
  return { outDir, fileFor: (target) => path.join(outDir, loadDriver(fixture.root).vsixName(fixture.version, target)) };
}

/** Run the real driver with its real defaults over `fixture`; `deliver(target, file)` writes each package. */
function runDriver(fixture, deliver, overrides = {}) {
  const driver = loadDriver(fixture.root);
  const { outDir, fileFor } = outputPaths(fixture);
  let error = null;
  try {
    driver.packageAllTargets({ version: fixture.version, outDir, ...driver.createDefaults(), packageOne: deliver, ...overrides });
  } catch (caught) {
    error = caught;
  }
  const manifestsExist = ["SHA256SUMS.txt", "targets.json"].map((name) => fs.existsSync(path.join(outDir, name)));
  return { error, outDir, fileFor, manifestsExist };
}

const deliverOwn = (fixture, swap = {}) => (target, file) => {
  fs.writeFileSync(file, fixture.archives[swap[target] || target]);
  return true;
};

function assertRefusedWithoutOutput(outcome, target, message) {
  assert.ok(outcome.error, `the driver admitted a foreign package for ${target}`);
  assert.equal(outcome.error.message, message);
  assert.deepEqual(outcome.manifestsExist, [false, false], "a refused run must write no manifest");
  assert.equal(fs.existsSync(outcome.fileFor(target)), false, `no file may remain under ${target}'s name`);
}

test("B1 eight matching archives pass and each manifest row names its own bytes", (t) => {
  const fixture = createFixture(t);
  const outcome = runDriver(fixture, deliverOwn(fixture));
  assert.equal(outcome.error, null);
  const json = JSON.parse(fs.readFileSync(path.join(outcome.outDir, "targets.json"), "utf8"));
  const sums = fs.readFileSync(path.join(outcome.outDir, "SHA256SUMS.txt"), "utf8");
  assert.deepEqual(json.targets.map((row) => row.target), fixture.targets);
  for (const row of json.targets) {
    const digest = sha256(fixture.archives[row.target]);
    assert.equal(row.file, path.basename(outcome.fileFor(row.target)));
    assert.equal(row.sha256, digest);
    assert.equal(sha256(fs.readFileSync(outcome.fileFor(row.target))), digest);
    assert.ok(sums.includes(`${digest}  ${row.file}\n`), row.target);
  }
});

for (const [id, requested, actual] of [["B2", "win32-x64", "win32-arm64"], ["B3", "linux-x64", "alpine-x64"], ["B4", "darwin-x64", "darwin-arm64"]]) {
  test(`${id} the ${actual} archive delivered for ${requested} is refused, with no manifest and no file`, (t) => {
    const fixture = createFixture(t);
    const outcome = runDriver(fixture, deliverOwn(fixture, { [requested]: actual }));
    assertRefusedWithoutOutput(outcome, requested, `validation failed for ${requested}`);
  });
}

test("B5 a stale namesake and a packager that writes nothing for win32-x64 are refused", (t) => {
  const fixture = createFixture(t);
  const { outDir, fileFor } = outputPaths(fixture);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(fileFor("win32-x64"), fixture.archives["win32-x64"]);
  const deliver = (target, file) => {
    if (target !== "win32-x64") fs.writeFileSync(file, fixture.archives[target]);
    return true;
  };
  assertRefusedWithoutOutput(runDriver(fixture, deliver), "win32-x64", "packaging failed for win32-x64");
});

test("B6 a packager that writes a partial file and throws leaves no file under the target's name", (t) => {
  const fixture = createFixture(t);
  const thrown = new Error("packager crashed mid-write");
  const deliver = (target, file) => {
    if (target !== "linux-x64") return deliverOwn(fixture)(target, file);
    fs.writeFileSync(file, fixture.archives[target].subarray(0, 100));
    throw thrown;
  };
  const outcome = runDriver(fixture, deliver);
  assert.equal(outcome.error, thrown, "the packager's exception must propagate unchanged");
  assert.deepEqual(outcome.manifestsExist, [false, false]);
  assert.equal(fs.existsSync(outcome.fileFor("linux-x64")), false);
});

test("B7 the default validator passes the requested target to validate-vsix.cjs", (t) => {
  const fixture = createFixture(t);
  const calls = [];
  const sentinel = { returned: "run's result" };
  const run = (script, args) => { calls.push([script, args]); return sentinel; };
  const result = loadDriver(fixture.root).createDefaults(run).validateOne("x.vsix", "linux-arm64");
  assert.equal(result, sentinel);
  assert.deepEqual(calls, [["validate-vsix.cjs", ["x.vsix", "--require-runtime", "--expected-target", "linux-arm64"]]]);
});

test("B8 a win32-x64 archive carrying the win32-arm64 runtime is refused", (t) => {
  const fixture = createFixture(t);
  const foreignRuntime = fixture.build("win32-x64", { runtimeTarget: "win32-arm64" });
  const deliver = (target, file) => {
    fs.writeFileSync(file, target === "win32-x64" ? foreignRuntime : fixture.archives[target]);
    return true;
  };
  const outcome = runDriver(fixture, deliver);
  assert.ok(outcome.error, "the driver admitted a win32-x64 archive carrying the win32-arm64 runtime");
  assert.equal(outcome.error.message, "validation failed for win32-x64");
  assert.deepEqual(outcome.manifestsExist, [false, false]);
});

test("B9 a failing cleanup delete never replaces the original refusal", (t) => {
  const fixture = createFixture(t);
  const deliver = (target, file) => {
    fs.mkdirSync(file, { recursive: true });
    fs.writeFileSync(path.join(file, "occupant.txt"), "a directory occupies the target's file name");
    return true;
  };
  const stderrChunks = [];
  const originalWrite = process.stderr.write;
  process.stderr.write = (chunk, ...rest) => { stderrChunks.push(String(chunk)); return originalWrite.call(process.stderr, chunk, ...rest); };
  let outcome;
  try {
    outcome = runDriver(fixture, deliver, { validateOne: () => false });
  } finally {
    process.stderr.write = originalWrite;
  }
  assert.ok(outcome.error, "the refusing validator must stop the run");
  assert.equal(outcome.error.message, "validation failed for win32-x64");
  assert.deepEqual(outcome.manifestsExist, [false, false]);
  assert.match(stderrChunks.join(""), /\[WARN\] could not remove .*mythologiq-failsafe-.*-win32-x64\.vsix: /);
});
