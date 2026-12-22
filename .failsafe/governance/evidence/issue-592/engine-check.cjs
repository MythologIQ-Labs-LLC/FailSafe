// Usage: node engine-check.cjs <npm-dir> <package-lock.json> <nodeVersion>...
// Applies npm's own npm-install-checks checkEngine (node only) to every lockfile
// package entry that records engines, for each given Node version.
"use strict";
const fs = require("fs");
const path = require("path");
const [npmDir, lockPath, ...versions] = process.argv.slice(2);
const { checkEngine } = require(path.join(npmDir, "node_modules", "npm-install-checks"));
const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
const out = {};
for (const v of versions) {
  const bad = [];
  for (const [loc, p] of Object.entries(lock.packages || {})) {
    if (!loc || !p.engines || typeof p.engines !== "object" || Array.isArray(p.engines)) continue;
    try { checkEngine({ engines: { node: p.engines.node }, _id: loc }, null, v); }
    catch (e) {
      if (e.code !== "EBADENGINE") throw e;
      bad.push({ loc, version: p.version, node: p.engines.node, dev: !!p.dev, optional: !!p.optional, devOptional: !!p.devOptional });
    }
  }
  out[v] = { count: bad.length, packages: bad };
}
console.log(JSON.stringify({ lockfileVersion: lock.lockfileVersion, results: out }, null, 1));
