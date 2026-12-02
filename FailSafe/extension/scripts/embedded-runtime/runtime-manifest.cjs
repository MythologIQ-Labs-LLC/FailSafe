"use strict";
/**
 * #463 PR-1 (LD5): runtime integrity manifest.
 *
 * `createManifest(entries, meta)` builds MANIFEST.json from the build's in-memory entry
 * list, never from a directory listing, so the result is host-independent.
 * `verifyTree(dir, manifest, { checkModes })` checks a written tree against it.
 */

/** Code-unit order (locale-independent, deterministic across hosts). */
const byText = (x, y) => (x < y ? -1 : Number(x > y));

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const MANIFEST_NAME = "MANIFEST.json";

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/** 0755 when any execute bit is set, else 0644 (archives carry 0664/0775). */
function normalizeMode(mode) {
  return (mode & 0o111) ? 0o755 : 0o644;
}

/** entries: [{ path, data, mode }] with `/` separators relative to runtime/. */
function createManifest(entries, meta) {
  const files = entries
    .filter((e) => e.path !== MANIFEST_NAME)
    .map((e) => ({ path: e.path, size: e.data.length, sha256: sha256(e.data), mode: normalizeMode(e.mode) }))
    .sort((a, b) => byText(a.path, b.path));
  const seen = new Set();
  for (const f of files) {
    if (seen.has(f.path)) throw new Error(`embedded-runtime-duplicate-path:${f.path}`);
    seen.add(f.path);
  }
  const manifest = { target: meta.target, python: meta.python, qorLogic: meta.qorLogic, signed: false, files };
  const bytes = Buffer.from(`${JSON.stringify(manifest, null, 1)}\n`, "utf8");
  return { manifest, bytes, sha256: sha256(bytes) };
}

function walkFiles(dir, base = dir, out = []) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    const rel = path.relative(base, full).split(path.sep).join("/");
    if (d.isSymbolicLink()) out.push({ rel, link: true });
    else if (d.isDirectory()) walkFiles(full, base, out);
    else out.push({ rel, link: false });
  }
  return out;
}

function checkFile(dir, f, checkModes) {
  const full = path.join(dir, ...f.path.split("/"));
  let st;
  try { st = fs.lstatSync(full); } catch { return `missing:${f.path}`; }
  if (st.isSymbolicLink() || !st.isFile()) return `not-a-file:${f.path}`;
  if (st.size !== f.size) return `size:${f.path}`;
  if (sha256(fs.readFileSync(full)) !== f.sha256) return `sha256:${f.path}`;
  if (checkModes && normalizeMode(st.mode) !== f.mode) return `mode:${f.path}`;
  return null;
}

/** Returns a list of problems; empty means the tree matches the manifest exactly. */
function verifyTree(dir, manifest, { checkModes = false } = {}) {
  const problems = [];
  const listed = new Set(manifest.files.map((f) => f.path));
  for (const f of manifest.files) {
    const p = checkFile(dir, f, checkModes);
    if (p) problems.push(p);
  }
  for (const f of walkFiles(dir)) {
    if (f.link) problems.push(`link:${f.rel}`);
    else if (f.rel !== MANIFEST_NAME && !listed.has(f.rel)) problems.push(`extra:${f.rel}`);
  }
  return problems;
}

module.exports = { MANIFEST_NAME, sha256, normalizeMode, createManifest, verifyTree };
