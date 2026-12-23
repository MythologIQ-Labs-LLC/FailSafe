"use strict";
/**
 * #463: licence texts of the libraries inside a runtime component: compiled in, or, for libgcc_s on
 * Alpine, a file of its own. No pinned archive holds these texts, so they are kept in
 * compiled-in-licenses/ and pinned in runtime-lock.json:
 * `checkoutInputs.compiledInLicenses` holds each file's digest, `compiledIn` names the files per
 * component and target family. Node built-ins only (LD16).
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "compiled-in-licenses");
const RUNTIME_DIR = "licenses/compiled-in";
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

function refuse(code, detail) {
  const err = new Error(`${code}:${detail}`);
  err.code = code;
  throw err;
}

function readText(name, pins, dir) {
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) refuse("embedded-runtime-license-missing", name);
  const data = fs.readFileSync(file);
  if (sha256(data) !== pins[name]) refuse("embedded-runtime-checkout-drift", `compiled-in-licenses/${name}`);
  return data;
}

/** Runtime entries for one target; a text that two components need ships once, under the first. */
function compiledInEntries(lock, target, dir = DIR) {
  const t = lock.targets[target];
  const byName = new Map();
  for (const [component, families] of Object.entries(lock.compiledIn)) {
    // The source archive's yaml package is pure Python: it has no libyaml.
    if (component === "PyYAML" && t.yamlFromSdist) continue;
    if (!families[t.family]) refuse("embedded-runtime-license-missing", `${component}:${t.family}`);
    for (const name of families[t.family]) if (!byName.has(name)) byName.set(name, component);
  }
  const pins = lock.checkoutInputs.compiledInLicenses;
  return [...byName].map(([name, component]) => ({ path: `${RUNTIME_DIR}/${name}`, data: readText(name, pins, dir), mode: 0o644, component }));
}

module.exports = { compiledInEntries, DIR, RUNTIME_DIR };
