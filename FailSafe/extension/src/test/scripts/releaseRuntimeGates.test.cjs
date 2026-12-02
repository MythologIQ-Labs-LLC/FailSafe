"use strict";
// #463 PR-1 (owner decision 9): the release block refuses any set with the embedded runtime;
// the scripts used by jobs without `npm ci` load only Node built-ins. T1.12, T1.14, T1.18.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { builtinModules } = require("node:module");
const F = require("./embeddedRuntimeFixtures.cjs");

const { runtimeReleaseBlock, CODE } = require(path.join(F.SCRIPTS, "release-runtime-gates.cjs"));
const { commands } = require(path.join(F.SCRIPTS, "release-artifacts-cli.cjs"));
const { listEntries } = require(path.join(F.ER, "zip-read.cjs"));

const TARGETS = ["win32-x64", "win32-arm64", "linux-x64", "linux-arm64", "alpine-x64", "alpine-arm64", "darwin-x64", "darwin-arm64"];

function makeSet(withRuntime = [], unreadable = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rel-block-"));
  for (const t of TARGETS) {
    const entries = { "extension/package.json": "{}" };
    if (withRuntime.includes(t)) entries["extension/runtime/MANIFEST.json"] = "{}";
    fs.writeFileSync(path.join(dir, `p-${t}.vsix`), unreadable.includes(t) ? Buffer.from("not a zip") : F.zip(entries));
  }
  return dir;
}

test("T1.12 the release block refuses any runtime set and passes a set without one", () => {
  assert.deepEqual(runtimeReleaseBlock(makeSet()), []);
  const one = runtimeReleaseBlock(makeSet(["linux-x64"]));
  assert.deepEqual(one, [`${CODE}: p-linux-x64.vsix contains the embedded runtime`]);
  assert.equal(runtimeReleaseBlock(makeSet(TARGETS)).length, 8);
  assert.deepEqual(runtimeReleaseBlock(makeSet([], ["darwin-x64"])), [`${CODE}: p-darwin-x64.vsix is unreadable`]);
  const truncated = makeSet(["win32-x64"]);
  const f = path.join(truncated, "p-win32-x64.vsix");
  fs.writeFileSync(f, fs.readFileSync(f).subarray(0, 40));
  assert.ok(runtimeReleaseBlock(truncated).some((p) => p.includes("p-win32-x64.vsix is unreadable")));
});

test("T1.14 LD16 scripts require only Node built-ins and each other", () => {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const m of fs.readFileSync(file, "utf8").matchAll(/require\("([^"]+)"\)/g)) {
      if (m[1].startsWith("./") || m[1].startsWith("../")) walk(path.resolve(path.dirname(file), m[1]));
      else assert.ok(builtinModules.includes(m[1].replace(/^node:/, "")), `${path.basename(file)} requires ${m[1]}`);
    }
  };
  for (const f of ["zip-read", "validate-runtime", "runtime-manifest", "probe-runtime", "probe-steps", "build-runtime", "launchers", "license-reconcile", "sbom", "guardrail-paths"]) {
    walk(path.join(F.ER, `${f}.cjs`));
  }
  walk(path.join(F.SCRIPTS, "release-runtime-gates.cjs"));
  walk(path.join(F.SCRIPTS, "package-all-targets.cjs"));
  assert.ok(seen.size >= 13);
  const z = F.storeZip([{ name: "a", data: Buffer.from("x"), mode: 0o755 }, { name: "b", data: Buffer.from("y"), mode: 0o644 }]);
  assert.deepEqual(listEntries(z).map((e) => [e.name, e.mode]), [["a", 0o755], ["b", 0o644]]);
});

test("T1.18 publish-release refuses a runtime set before verifySet or any GitHub call", async () => {
  const calls = [];
  const core = {
    SUMS: "SHA256SUMS.txt", stop: (m) => new Error(m),
    verifySet: () => { calls.push("verifySet"); return []; },
    checkRemoteTag: () => calls.push("checkRemoteTag"),
    publishRelease: async () => { calls.push("publishRelease"); return {}; },
  };
  const argv = (dir) => ["publish-release", dir, "--repo", "o/r", "--tag", "v6.1.0"];
  await assert.rejects(commands(core)["publish-release"](argv(makeSet(["win32-x64"]))), new RegExp(CODE));
  assert.deepEqual(calls, []);
  await commands(core)["publish-release"](argv(makeSet())).catch(() => {});
  assert.equal(calls[0], "verifySet");
});
