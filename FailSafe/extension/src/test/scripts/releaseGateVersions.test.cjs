"use strict";
// #709: the local release check refuses a stale package-lock.json; --bump never writes it.

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const SCRIPT = path.resolve(__dirname, "..", "..", "..", "scripts", "release-gate.cjs");
const { preflight } = require(SCRIPT);
const COMMAND = 'Run "npm install --package-lock-only --ignore-scripts" in FailSafe/extension';
const made = [];
after(() => made.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const lockOf = (top, root) => ({
  name: "x", version: top, lockfileVersion: 3, requires: true,
  packages: { "": { name: "x", version: root }, "node_modules/y": { version: "6.0.13" } },
});

/** A folder laid out like the repository whose release documents name `docs`. */
function repo({ pkg, lock, docs = "6.1.0" }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rg-709-"));
  made.push(root);
  const ext = path.join(root, "FailSafe", "extension");
  const write = (dir, name, text) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  };
  write(path.join(ext, "scripts"), "release-gate.cjs", fs.readFileSync(SCRIPT));
  write(ext, "package.json", json({ name: "x", version: pkg }));
  if (lock !== undefined) write(ext, "package-lock.json", typeof lock === "string" ? lock : json(lock));
  write(ext, "CHANGELOG.md", `## [${docs}]\n`);
  write(root, "CHANGELOG.md", `## [${docs}]\n`);
  write(ext, "README.md", `v${docs}\n\n## What's New in v${docs}\n`);
  write(path.join(ext, "docs"), "COMPONENT_HELP.md", `v${docs}`);
  write(path.join(ext, "docs"), "PROCESS_GUIDE.md", `v${docs}`);
  write(path.join(root, "docs"), "BACKLOG.md", `## Version Summary\n\n| ${docs} |\n\n---\n`);
  return { root, ext };
}

const cli = (ext, ...args) => spawnSync(process.execPath, [path.join(ext, "scripts", "release-gate.cjs"), ...args], { encoding: "utf8" });
const read = (ext, name) => fs.readFileSync(path.join(ext, name), "utf8");

test("#709 preflight passes only when the manifest and both lock fields name the release", () => {
  assert.equal(cli(repo({ pkg: "6.1.0", lock: lockOf("6.1.0", "6.1.0") }).ext, "--preflight").status, 0);
  for (const lock of [lockOf("6.0.13", "6.0.13"), lockOf("6.1.0", "6.0.13"), lockOf("6.0.13", "6.1.0")]) {
    const result = cli(repo({ pkg: "6.1.0", lock }).ext, "--preflight");
    assert.equal(result.status, 1);
    const line = result.stdout.split("\n").find((l) => l.startsWith("[FAIL] package-lock.json")) || "";
    assert.match(line, /found .*6\.0\.13/);
    assert.ok(line.includes(COMMAND), line);
  }
});

test("#709 a missing, broken or rootless lock fails the check instead of passing or crashing", () => {
  const cases = [[undefined, /ENOENT/], ["{", /JSON/], ["null", /no root version/], [{ version: "6.1.0", lockfileVersion: 1 }, /no root version/]];
  for (const [lock, reason] of cases) {
    const { ext } = repo({ pkg: "6.1.0", lock });
    const result = cli(ext, "--preflight");
    assert.equal(result.status, 1);
    assert.match(result.stdout, /\[FAIL\] .*package-lock\.json.*Restore the file from git/);
    assert.match(result.stdout, reason);
  }
});

test("#709 preflight refuses a version that package.json does not have", () => {
  const { root, ext } = repo({ pkg: "6.0.13", lock: lockOf("6.1.0", "6.1.0") });
  const failed = preflight("6.1.0", ext, root).checks.filter((c) => !c.pass);
  assert.deepEqual(failed.map((c) => c.name), ["manifest-versions"]);
  assert.match(failed[0].message, /package\.json must be at 6\.1\.0; found 6\.0\.13/);
});

test("#709 --bump changes package.json only, says that the lock is unchanged, and preflight then refuses", () => {
  const { ext } = repo({ pkg: "6.0.13", lock: lockOf("6.0.13", "6.0.13") });
  const lock = read(ext, "package-lock.json");
  const bump = cli(ext, "--bump", "minor");
  assert.equal(bump.status, 0);
  assert.ok(bump.stdout.includes(`package-lock.json is unchanged. ${COMMAND}`), bump.stdout);
  assert.equal(read(ext, "package.json"), json({ name: "x", version: "6.1.0" }));
  assert.equal(read(ext, "package-lock.json"), lock);
  assert.equal(cli(ext, "--preflight").status, 1);
});
