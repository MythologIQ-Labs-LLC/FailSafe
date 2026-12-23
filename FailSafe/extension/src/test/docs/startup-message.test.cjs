"use strict";
// The start-up message said "FailSafe is now protecting your workspace". Editor saves are
// observed, not prevented (#505), so no shipped text may promise that.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const EXT = path.resolve(__dirname, "..", "..", "..");
const SRC = path.join(EXT, "src");
const PROMISE = /protect\w*\s+(?:your|the|this)\s+(?:workspace|project|code|files|repository)/i;

function shippedFiles() {
  const source = fs.readdirSync(SRC, { recursive: true }).map(String)
    .filter((f) => !f.split(path.sep).includes("test") && /\.(?:ts|js|html|md)$/.test(f))
    .map((f) => path.join(SRC, f));
  return [...source, path.join(EXT, "package.json"), path.join(EXT, "README.md"), path.resolve(EXT, "..", "..", "README.md")];
}

test("no shipped text says that FailSafe protects the workspace", () => {
  const files = shippedFiles();
  assert.ok(files.length >= 300, `only ${files.length} files read; the scan is not reading the source`);
  const found = files.filter((f) => PROMISE.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(EXT, f));
  assert.deepEqual(found, []);
});

test("activation ends with a message that only says FailSafe has started", () => {
  const main = fs.readFileSync(path.join(SRC, "extension", "main.ts"), "utf8");
  const messages = [...main.matchAll(/showInformationMessage\(\s*(["'`])(.*?)\1/g)].map((m) => m[2]);
  assert.deepEqual(messages, ["FailSafe has started"]);
});
