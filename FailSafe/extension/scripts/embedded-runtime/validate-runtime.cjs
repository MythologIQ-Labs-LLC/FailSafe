"use strict";
/**
 * #463 PR-1 (LD10): validate the embedded runtime inside a platform VSIX against its own
 * MANIFEST.json and the committed lock. Runs when the VSIX has any `extension/runtime/` entry,
 * or when `--require-runtime` is passed; otherwise the VSIX is validated exactly as before.
 * Node built-ins only (LD16).
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { listEntries, readEntries, readEntry } = require("./zip-read.cjs");
const { normalizeMode } = require("./runtime-manifest.cjs");
const { prohibitedMatches } = require("./guardrail-paths.cjs");
const { checkSbom, SBOM_NAME } = require("./sbom.cjs");
const { NATIVE_TARGETS, describeBinaryHeader } = require("../native-targets.cjs");

const PREFIX = "extension/runtime/";
const BUDGET_BYTES = 24 * 1024 * 1024;
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const readLock = () => JSON.parse(fs.readFileSync(path.join(__dirname, "runtime-lock.json"), "utf8"));

function manifestProblems(manifestBytes, target, lock) {
  let manifest;
  try { manifest = JSON.parse(manifestBytes.toString("utf8")); } catch { return { problems: ["embedded-runtime-manifest-unreadable"] }; }
  const problems = [];
  if (manifest.signed !== false) problems.push("embedded-runtime-signed-unsupported");
  if (manifest.target !== target) problems.push(`embedded-runtime-target-mismatch:${manifest.target}`);
  const pinned = lock.targets[target] && lock.targets[target].manifestSha256;
  if (sha256(manifestBytes) !== pinned) problems.push("embedded-runtime-manifest-lock-mismatch");
  return { manifest, problems };
}

function entryProblems(entries, manifest, target) {
  const problems = [];
  const posix = !target.startsWith("win32-");
  const byPath = new Map(entries.map((e) => [e.name.slice(PREFIX.length), e]));
  for (const f of manifest.files) {
    const e = byPath.get(f.path);
    if (!e) { problems.push(`embedded-runtime-missing-file:${f.path}`); continue; }
    if (e.data.length !== f.size || sha256(e.data) !== f.sha256) problems.push(`embedded-runtime-changed-file:${f.path}`);
    if (posix && normalizeMode(e.mode) !== f.mode) problems.push(`embedded-runtime-mode:${f.path}`);
  }
  const listed = new Set(manifest.files.map((f) => f.path));
  for (const rel of byPath.keys()) if (rel !== "MANIFEST.json" && !listed.has(rel)) problems.push(`embedded-runtime-extra-file:${rel}`);
  if (posix) {
    for (const rel of ["bin/python3.11", "launchers/qor-logic", "launchers/qor-python"]) {
      const e = byPath.get(rel);
      if (!e || normalizeMode(e.mode) !== 0o755) problems.push(`embedded-runtime-mode:${rel}`);
    }
  }
  return problems;
}

function binaryProblems(entries, target) {
  const want = NATIVE_TARGETS[target];
  const problems = [];
  for (const e of entries) {
    const d = describeBinaryHeader(e.data.subarray(0, 4096));
    if (d.format === "unknown") continue;
    if (d.format !== want.format || d.arch !== want.arch) problems.push(`embedded-runtime-binary-mismatch:${e.name.slice(PREFIX.length)}:${d.format}/${d.arch}`);
  }
  return problems;
}

/** Problems for the runtime entries of one VSIX (zip entries with data). */
function validateRuntimeEntries(zipEntries, target, lock) {
  const entries = zipEntries.filter((e) => e.name.startsWith(PREFIX) && !e.name.endsWith("/"));
  const manifestEntry = entries.find((e) => e.name === `${PREFIX}MANIFEST.json`);
  if (!manifestEntry) return ["embedded-runtime-manifest-missing"];
  const { manifest, problems } = manifestProblems(manifestEntry.data, target, lock);
  if (!manifest) return problems;
  problems.push(...entryProblems(entries, manifest, target), ...binaryProblems(entries, target));
  for (const e of entries) if (prohibitedMatches(e.name).length) problems.push(`embedded-runtime-prohibited-path:${e.name}`);
  const sbomEntry = entries.find((e) => e.name === `${PREFIX}${SBOM_NAME}`);
  if (!sbomEntry) problems.push("embedded-runtime-sbom-missing");
  else problems.push(...checkSbom(JSON.parse(sbomEntry.data.toString("utf8")), manifest));
  return problems;
}

/** validate-vsix.cjs entry point: [] when the runtime is absent and not required. */
function validateRuntimeIfPresent(vsixPath, args, lock = readLock()) {
  const buf = fs.readFileSync(vsixPath);
  const names = listEntries(buf).map((e) => e.name);
  const hasRuntime = names.some((n) => n.startsWith(PREFIX));
  if (!hasRuntime) return args.includes("--require-runtime") ? ["embedded-runtime-missing"] : [];
  const xml = readEntry(buf, "extension.vsixmanifest");
  const m = xml && /TargetPlatform="([^"]+)"/.exec(xml.toString("utf8"));
  if (!m || !NATIVE_TARGETS[m[1]]) return ["embedded-runtime-target-unknown"];
  const problems = validateRuntimeEntries(readEntries(buf, PREFIX), m[1], lock);
  if (!names.includes("extension/THIRD_PARTY_NOTICES.md")) problems.push("embedded-runtime-notice-missing");
  if (buf.length > BUDGET_BYTES) problems.push(`embedded-runtime-over-budget:${buf.length}`);
  return problems;
}

module.exports = { validateRuntimeEntries, validateRuntimeIfPresent, BUDGET_BYTES };
