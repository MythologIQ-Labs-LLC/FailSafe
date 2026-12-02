"use strict";
/**
 * #463 PR-1 (LD15, owner decision 9): release block. Until the release-integration plan adds
 * Windows signing, signed-file verification and the 8-target qualification gate, no release
 * set that contains the embedded runtime may be uploaded, published or attached.
 * Node built-ins plus ./embedded-runtime/zip-read.cjs only (LD16).
 */

const fs = require("fs");
const path = require("path");
const { listEntries } = require("./embedded-runtime/zip-read.cjs");

const CODE = "embedded-runtime-release-integration-pending";

/** Problems for a release directory; empty means no VSIX carries the runtime. */
function runtimeReleaseBlock(dir) {
  const problems = [];
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".vsix")).sort()) {
    let entries;
    try { entries = listEntries(fs.readFileSync(path.join(dir, name))); } catch {
      problems.push(`${CODE}: ${name} is unreadable`);
      continue;
    }
    if (entries.some((e) => e.name.startsWith("extension/runtime/"))) problems.push(`${CODE}: ${name} contains the embedded runtime`);
  }
  return problems;
}

module.exports = { runtimeReleaseBlock, CODE };
