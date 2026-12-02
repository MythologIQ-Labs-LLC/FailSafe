"use strict";
/**
 * #463 PR-1 (LD13): deterministic CycloneDX 1.5 SBOM for the embedded runtime.
 * One component per pinned input, each listing the runtime paths it contributed.
 * checkSbom() requires every manifest path (except MANIFEST.json and SBOM.cdx.json)
 * to belong to exactly one component and every component path to be in the manifest.
 */

/** Code-unit order (locale-independent, deterministic across hosts). */
const byText = (x, y) => (x < y ? -1 : Number(x > y));

const SBOM_NAME = "SBOM.cdx.json";
const SELF = new Set(["MANIFEST.json", SBOM_NAME]);

/** components: [{ name, version, purl?, sha256, license, properties?, paths: [] }] */
function createSbom(target, components) {
  const comps = components
    .map((c) => ({
      type: c.type || "library",
      name: c.name,
      version: c.version,
      ...(c.purl ? { purl: c.purl } : {}),
      hashes: [{ alg: "SHA-256", content: c.sha256 }],
      licenses: [{ license: { id: c.license } }],
      properties: [
        ...(c.properties || []),
        ...[...c.paths].sort().map((p) => ({ name: "failsafe:runtime-path", value: p })),
      ],
    }))
    .sort((a, b) => byText(a.name, b.name));
  const doc = {
    bomFormat: "CycloneDX",
    specVersion: "1.5",
    version: 1,
    metadata: { component: { type: "application", name: `failsafe-embedded-runtime-${target}`, version: "0.176.1" } },
    components: comps,
  };
  return Buffer.from(`${JSON.stringify(doc, null, 1)}\n`, "utf8");
}

function componentPaths(sbom) {
  return sbom.components.map((c) => ({
    name: c.name,
    paths: (c.properties || []).filter((p) => p.name === "failsafe:runtime-path").map((p) => p.value),
  }));
}

/** Returns problems; empty means the SBOM and manifest agree exactly. */
function checkSbom(sbom, manifest) {
  const problems = [];
  const owner = new Map();
  for (const c of componentPaths(sbom)) {
    for (const p of c.paths) {
      if (owner.has(p)) problems.push(`sbom-duplicate:${p}`);
      owner.set(p, c.name);
    }
  }
  const listed = new Set(manifest.files.map((f) => f.path));
  for (const p of listed) if (!SELF.has(p) && !owner.has(p)) problems.push(`sbom-unowned:${p}`);
  for (const p of owner.keys()) if (!listed.has(p)) problems.push(`sbom-unlisted:${p}`);
  return problems;
}

module.exports = { SBOM_NAME, createSbom, checkSbom };
