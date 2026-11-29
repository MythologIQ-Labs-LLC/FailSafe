"use strict";
/**
 * G4 (#638): create revocation-notice tokens and key-transition records.
 * OWNER WORKSTATION ONLY for real use; the tests drive it with a local test TSA
 * and software test keys. Nothing here commits. Each output is staged and
 * moved into place only when complete, and an existing output is never
 * replaced.
 */
const fs = require("node:fs");
const path = require("node:path");
const { refuse, block, isHex64, sha256 } = require("./bytes.cjs");
const { requireBlob } = require("./git.cjs");
const layout = require("./layout.cjs");
const registry = require("./registry.cjs");
const ts = require("./timestamp.cjs");
const { loadCertificate, verifySignature } = require("./signer.cjs");
const { noticeImprint } = require("./notices.cjs");
const { SCHEMA, transitionImprint } = require("./transition.cjs");

/** Request a granted RFC 3161 token for `imprintHex`; returns its bytes. */
async function requestToken(imprintHex, tsa, stageDir, markStageFile, assertStage = () => {}) {
  const bin = ts.requireOpenssl();
  const tsq = path.join(stageDir, "request.tsq");
  const tsr = path.join(stageDir, "reply.tsr");
  // Reserved TSA temp names are not permission to overwrite foreign evidence.
  // Register each exclusive create before invoking OpenSSL or awaiting the TSA.
  assertStage();
  const queryFd = fs.openSync(tsq, "wx", 0o600);
  try { if (markStageFile) markStageFile("request.tsq", queryFd); }
  finally { fs.closeSync(queryFd); }
  assertStage();
  ts.buildQuery(bin, imprintHex, tsq);
  assertStage();
  const bytes = await tsa.request(fs.readFileSync(tsq));
  if (!bytes || bytes.length === 0) throw block("TSA_OFFLINE", "the TSA returned no token");
  assertStage();
  const replyFd = fs.openSync(tsr, "wx", 0o600);
  try {
    if (markStageFile) markStageFile("reply.tsr", replyFd);
    fs.writeFileSync(replyFd, bytes);
  } finally { fs.closeSync(replyFd); }
  assertStage();
  if (!ts.tokenInfo(bin, tsr).granted) throw block("TSA_REJECTED", "the TSA did not grant the request");
  return bytes;
}

const { writeNew } = require("./record-transaction.cjs");

/** Timestamp the registry version committed at `commit` (default HEAD). */
async function stampRegistry({ repoRoot, tsa, commit = "HEAD" }) {
  const bytes = requireBlob(repoRoot, commit, layout.REGISTRY_PATH, "REGISTRY_MISSING");
  const { version } = registry.parse(bytes);
  if (version < 2) throw refuse("REGISTRY_UNCHANGED", "registry version 1 needs no notice token");
  const rel = layout.noticeTokenPath(version);
  return writeNew(repoRoot, [rel], async (stage, markStageFile, assertStage) => ({ [rel]: await requestToken(noticeImprint(bytes), tsa, stage, markStageFile, assertStage) }));
}

/**
 * Write a transition record for the key `fromFingerprint`, signed by `signer`
 * (the old key for "rotation", the new key for "recovery"), and timestamp it.
 */
async function writeTransition({ repoRoot, kind, fromFingerprint, toFingerprint, afterCheckpoint, repository, signer, tsa, createdUtc }) {
  if (!isHex64(fromFingerprint) || !isHex64(toFingerprint)) throw refuse("TRANSITION_INPUT", "fingerprints must be 64 lowercase hex");
  const expected = kind === "rotation" ? fromFingerprint : toFingerprint;
  if (signer.fingerprint !== expected) throw refuse("TRANSITION_INPUT", `a ${kind} record must be signed by ${expected.slice(0, 16)}`);
  const afterManifest = path.join(repoRoot, layout.CHECKPOINTS_DIR, afterCheckpoint, layout.FILES.manifest);
  if (!fs.existsSync(afterManifest)) throw refuse("TRANSITION_INPUT", `${afterCheckpoint} has no manifest in this checkout`);
  const record = { schema: SCHEMA, kind, repository, fromFingerprintSha256: fromFingerprint, toFingerprintSha256: toFingerprint,
    afterCheckpoint, afterCheckpointManifestSha256: sha256(fs.readFileSync(afterManifest)), createdUtc: createdUtc || new Date().toISOString() };
  const recordBytes = Buffer.from(JSON.stringify(record, null, 2) + "\n");
  const signatureBytes = signer.sign(recordBytes);
  if (!verifySignature(recordBytes, signatureBytes, loadCertificate(signer.certificateDer))) throw refuse("SIGNATURE_INVALID", "signer output does not verify");
  const p = layout.transitionPaths(fromFingerprint);
  return writeNew(repoRoot, [p.record, p.signature, p.token], async (stage, markStageFile, assertStage) => ({
    [p.record]: recordBytes,
    [p.signature]: signatureBytes,
    [p.token]: await requestToken(transitionImprint(recordBytes, signatureBytes), tsa, stage, markStageFile, assertStage),
  }));
}

module.exports = { requestToken, stampRegistry, writeTransition, writeNew };
