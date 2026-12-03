"use strict";
/**
 * G4 #660 TEST ONLY: the production entrypoints stampRegistry and writeTransition
 * publish one verifiable record each, refuse a retry, and refuse to write a TSA
 * reply into a stage directory that was replaced while the TSA request was in
 * flight. Local OpenSSL test TSA and software test keys only.
 */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("../../../scripts/lib/g4/timestamp.cjs");
const layout = require("../../../scripts/lib/g4/layout.cjs");
const { sha256 } = require("../../../scripts/lib/g4/bytes.cjs");
const { noticeImprint } = require("../../../scripts/lib/g4/notices.cjs");
const { transitionImprint } = require("../../../scripts/lib/g4/transition.cjs");
const { loadCertificate, verifySignature } = require("../../../scripts/lib/g4/signer.cjs");
const { stampRegistry, writeTransition } = require("../../../scripts/lib/g4/records.cjs");
const { createTestSigner } = require("./g4TestPki.cjs");
const S = require("./g4Scenario.cjs");

const found = ts.findOpenssl();
const skip = found ? false : "openssl CLI unavailable (set G4_OPENSSL); G4 entrypoint tests cannot run";
const it = (name, fn) => test(name, { skip }, fn);
const SENTINEL = Buffer.from("foreign evidence, not owned by the writer\n");

let base;
let keyB;
before(async () => {
  if (skip) return;
  base = await S.buildBase(found.bin);
  keyB = createTestSigner(found.bin, path.join(base.work, "keys-b"), "B");
});
after(() => { if (base) fs.rmSync(base.work, { recursive: true, force: true }); });

/** A disposable copy with key B committed and, for notices, a committed version-2 registry. */
function prepare(mode) {
  const dir = S.copyRepo(base);
  S.addKey(dir, keyB);
  if (mode === "notice") S.write(dir, layout.REGISTRY_PATH, S.registryBytes(2, [{ fingerprintSha256: base.signer.fingerprint, effectiveUtc: new Date().toISOString(), reason: "test" }]));
  S.commitAll(dir, `test: prepare ${mode}`);
  return dir;
}

/** The entrypoint call for `mode`, its final record paths and the expected imprint once published. */
function scenario(mode, dir, tsa) {
  if (mode === "notice") {
    const rel = layout.noticeTokenPath(2);
    const imprint = () => noticeImprint(fs.readFileSync(path.join(dir, layout.REGISTRY_PATH)));
    return { rels: [rel], tokenRel: rel, imprint, run: () => stampRegistry({ repoRoot: dir, tsa }) };
  }
  const signer = mode === "rotation" ? base.signer : keyB;
  const p = layout.transitionPaths(base.signer.fingerprint);
  const read = (rel) => fs.readFileSync(path.join(dir, rel));
  return { rels: [p.record, p.signature, p.token], tokenRel: p.token, signer, recordRel: p.record, signatureRel: p.signature,
    imprint: () => transitionImprint(read(p.record), read(p.signature)),
    run: () => writeTransition({ repoRoot: dir, kind: mode, fromFingerprint: base.signer.fingerprint, toFingerprint: keyB.fingerprint,
      afterCheckpoint: "g4-000002", repository: "test/failsafe-g4", signer, tsa }) };
}

/** The published token verifies against the expected imprint and the test TSA root (`ts.verifyToken`). */
function verifyTokenImprint(dir, tokenRel, imprintHex) {
  const r = ts.verifyToken(found.bin, { imprintHex, tsrPath: path.join(dir, tokenRel), caFile: base.tsa.rootPath });
  assert.equal(r.ok, true, `the token must verify against the expected imprint: ${r.out}`);
}

/** The single in-flight stage directory beneath the record lock in `parent`. */
function inFlightStage(parent) {
  const locks = fs.readdirSync(parent).filter((n) => n.startsWith(".g4-record-") && n.endsWith(".lock"));
  assert.equal(locks.length, 1, "exactly one record lock during the TSA request");
  const stages = fs.readdirSync(path.join(parent, locks[0])).filter((n) => n.startsWith("stage-"));
  assert.equal(stages.length, 1, "exactly one owned stage during the TSA request");
  return path.join(parent, locks[0], stages[0]);
}

/** A TSA that returns a genuine token, but only after replacing the owned stage with a foreign directory. */
function substitutingTsa(parent, evidence) {
  return {
    async request(tsq) {
      evidence.requests += 1;
      const token = await base.tsa.request(tsq);
      evidence.stage = inFlightStage(parent);
      evidence.moved = path.join(parent, "moved-original-stage");
      fs.renameSync(evidence.stage, evidence.moved);
      fs.mkdirSync(evidence.stage);
      fs.writeFileSync(path.join(evidence.stage, "sentinel"), SENTINEL);
      return token;
    },
  };
}

for (const mode of ["notice", "rotation", "recovery"]) {
  it(`G4 #660 entrypoint ${mode}: publishes a verifiable record and refuses an identical retry`, async () => {
    const dir = prepare(mode);
    const s = scenario(mode, dir, base.tsa);
    await s.run();
    verifyTokenImprint(dir, s.tokenRel, s.imprint());
    if (s.signer) {
      const ok = verifySignature(fs.readFileSync(path.join(dir, s.recordRel)), fs.readFileSync(path.join(dir, s.signatureRel)), loadCertificate(s.signer.certificateDer));
      assert.equal(ok, true, "the transition signature must verify over the record");
    }
    const before = s.rels.map((rel) => sha256(fs.readFileSync(path.join(dir, rel))));
    await assert.rejects(s.run(), (err) => /RECORD_EXISTS|exists/i.test(`${err.code} ${err.message}`));
    assert.deepEqual(s.rels.map((rel) => sha256(fs.readFileSync(path.join(dir, rel)))), before, "a refused retry must not change published bytes");
  });

  it(`G4 #660 entrypoint ${mode}: a stage replaced during the TSA request receives no reply and no record is published`, async () => {
    const dir = prepare(mode);
    const parent = path.dirname(path.join(dir, scenario(mode, dir, base.tsa).tokenRel));
    fs.mkdirSync(parent, { recursive: true });
    const evidence = { requests: 0 };
    const s = scenario(mode, dir, substitutingTsa(parent, evidence));
    await assert.rejects(s.run(), (err) => err.code === "RECORD_BUSY", "the writer refuses the replaced stage");
    assert.equal(evidence.requests, 1, "exactly one TSA request");
    assert.deepEqual(fs.readFileSync(path.join(evidence.stage, "sentinel")), SENTINEL, "the foreign sentinel is unchanged");
    assert.equal(fs.existsSync(path.join(evidence.stage, "reply.tsr")), false, "no reply.tsr in the foreign directory");
    assert.equal(fs.existsSync(path.join(evidence.moved, "request.tsq")), true, "the original stage keeps its request.tsq");
    for (const rel of s.rels) assert.equal(fs.existsSync(path.join(dir, rel)), false, `${rel} must not be published`);
  });
}
