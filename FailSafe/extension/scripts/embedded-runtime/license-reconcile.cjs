"use strict";
/**
 * #463 PR-1 (LD8, LD8a): license reconciliation of the embedded qor_logic dist-info under the
 * owner grant (#463 issuecomment-7175659083). The wheel itself is never modified; this rewrites
 * only the copy placed in the built runtime.
 *
 * reconcile({ distInfo, files, apacheText, omit }) where `files` maps dist-info-relative names
 * (e.g. "METADATA", "licenses/LICENSE", "RECORD") to Buffers, returns the new map. RECORD rows
 * outside the dist-info are kept byte-for-byte except the omitted paths.
 */

const crypto = require("crypto");

const UPSTREAM_LICENSE = "licenses/LICENSE.upstream-0.176.1-BSL-1.1.txt";

function recordHash(buf) {
  return `sha256=${crypto.createHash("sha256").update(buf).digest("base64url")}`;
}

function rewriteMetadata(buf) {
  const lines = buf.toString("utf8").split("\n");
  const out = [];
  let sawLicense = false;
  for (const line of lines) {
    if (line === "License: BSL-1.1") { out.push("License-Expression: Apache-2.0"); sawLicense = true; continue; }
    if (line === "Classifier: License :: Other/Proprietary License") continue;
    out.push(line);
    if (line === "License-File: LICENSE") out.push(`License-File: ${UPSTREAM_LICENSE.slice("licenses/".length)}`);
  }
  if (!sawLicense) throw new Error("license-reconcile: METADATA has no 'License: BSL-1.1' line");
  if (out.some((l) => l.startsWith("Classifier: License ::"))) throw new Error("license-reconcile: unexpected license classifier remains");
  return Buffer.from(out.join("\n"), "utf8");
}

function rewriteRecord(record, distInfo, files, omit) {
  const rows = record.toString("utf8").split("\n").filter((r) => r.length > 0);
  const prefix = `${distInfo}/`;
  const kept = rows.filter((r) => !r.startsWith(prefix) && !omit.includes(r.split(",")[0]));
  const own = Object.keys(files).filter((n) => n !== "RECORD").sort()
    .map((n) => `${prefix}${n},${recordHash(files[n])},${files[n].length}`);
  return Buffer.from([...kept, ...own, `${prefix}RECORD,,`].join("\n") + "\n", "utf8");
}

function reconcile({ distInfo, files, apacheText, omit = [] }) {
  for (const need of ["METADATA", "licenses/LICENSE", "RECORD"]) {
    if (!files[need]) throw new Error(`license-reconcile: ${distInfo}/${need} missing`);
  }
  const next = { ...files };
  next[UPSTREAM_LICENSE] = files["licenses/LICENSE"];
  next["licenses/LICENSE"] = apacheText;
  next.METADATA = rewriteMetadata(files.METADATA);
  next.RECORD = rewriteRecord(files.RECORD, distInfo, next, omit);
  return next;
}

module.exports = { UPSTREAM_LICENSE, recordHash, reconcile };
