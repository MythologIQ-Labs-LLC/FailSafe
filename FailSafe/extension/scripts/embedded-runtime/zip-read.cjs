"use strict";
/**
 * #463 PR-1 (LD16): dependency-free zip central-directory reader.
 *
 * Returns every entry as { name, mode, data } where `mode` is the Unix permission
 * bits from the external attributes (0 when the archive did not record them) and
 * `data` is the uncompressed bytes. Stored and deflate entries only. Node built-ins
 * only, so it runs in jobs without `npm ci` and in a bare node:22-alpine container.
 */

const zlib = require("zlib");

const EOCD_SIG = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const CENTRAL_SIG = 0x02014b50;

function fail(message) {
  const err = new Error(`zip-read: ${message}`);
  err.code = "zip-unreadable";
  throw err;
}

function findEocd(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 22) fail("input is not a zip archive");
  const eocd = buf.lastIndexOf(EOCD_SIG);
  if (eocd < 0 || eocd + 22 > buf.length) fail("no end-of-central-directory record");
  return eocd;
}

function entryData(buf, method, local, compressed, name) {
  if (local + 30 > buf.length || buf.readUInt32LE(local) !== 0x04034b50) fail(`bad local header for ${name}`);
  const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
  if (start + compressed > buf.length) fail(`truncated data for ${name}`);
  const raw = buf.subarray(start, start + compressed);
  if (method === 0) return Buffer.from(raw);
  if (method === 8) return zlib.inflateRawSync(raw);
  return fail(`unsupported compression ${method} for ${name}`);
}

/** Parse one central-directory record at `p`; returns { entry, next }. */
function readCentral(buf, p) {
  if (p + 46 > buf.length || buf.readUInt32LE(p) !== CENTRAL_SIG) fail(`bad central directory record at ${p}`);
  const method = buf.readUInt16LE(p + 10);
  const compressed = buf.readUInt32LE(p + 20);
  const nameLen = buf.readUInt16LE(p + 28);
  const extraLen = buf.readUInt16LE(p + 30);
  const commentLen = buf.readUInt16LE(p + 32);
  const external = buf.readUInt32LE(p + 38);
  const local = buf.readUInt32LE(p + 42);
  const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
  if (name.split("/").includes("..")) fail(`unsafe entry name ${name}`);
  const mode = (external >>> 16) & 0o7777;
  const entry = { name, mode, method, compressed, local };
  return { entry, next: p + 46 + nameLen + extraLen + commentLen };
}

/** List entries without reading their data. */
function listEntries(buf) {
  const eocd = findEocd(buf);
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const entries = [];
  for (let i = 0; i < count; i++) {
    const { entry, next } = readCentral(buf, p);
    entries.push(entry);
    p = next;
  }
  return entries;
}

/** Every file entry (directories skipped) with its data, optionally filtered by name prefix. */
function readEntries(buf, prefix = "") {
  const out = [];
  for (const e of listEntries(buf)) {
    if (e.name.endsWith("/") || !e.name.startsWith(prefix)) continue;
    out.push({ name: e.name, mode: e.mode, data: entryData(buf, e.method, e.local, e.compressed, e.name) });
  }
  return out;
}

/** The data of one named entry, or null when the archive has no such entry. */
function readEntry(buf, name) {
  const e = listEntries(buf).find((x) => x.name === name);
  return e ? entryData(buf, e.method, e.local, e.compressed, e.name) : null;
}

module.exports = { listEntries, readEntries, readEntry };
