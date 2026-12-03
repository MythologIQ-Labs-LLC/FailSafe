"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { requiresPublisherPin, requirePublisherPinForRelease, writeBundledPin,
  mirrorTestPin } = require("../../../scripts/voice-publisher-release-gate.cjs");
const ENTRY = "extension/dist/extension/publisher-public-key.pem";
const CANON = /pin must be exactly one canonical Ed25519 SPKI public PEM/;

function fixture(run) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "voice-publisher-gate-"));
  try {
    const dest = path.join(root, "src", "voice-pack");
    fs.mkdirSync(dest, { recursive: true });
    const file = path.join(dest, "publisher-public-key.pem");
    const pair = crypto.generateKeyPairSync("ed25519");
    const bytes = Buffer.from(pair.publicKey.export({ type: "spki", format: "pem" }));
    run({ root, file, bytes });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}
let rsaPem;
function keyTexts() {
  const pair = crypto.generateKeyPairSync("ed25519");
  rsaPem = rsaPem || crypto.generateKeyPairSync("rsa", { modulusLength: 2048 })
    .publicKey.export({ type: "spki", format: "pem" });
  return { pub: pair.publicKey.export({ type: "spki", format: "pem" }),
    priv: pair.privateKey.export({ type: "pkcs8", format: "pem" }),
    pub2: crypto.generateKeyPairSync("ed25519").publicKey
      .export({ type: "spki", format: "pem" }), rsa: rsaPem };
}
const derId = pem => "sha256:" + crypto.createHash("sha256").update(
  crypto.createPublicKey(pem).export({ type: "spki", format: "der" })).digest("hex");
const allowed = bytes => ({ archiveEntries: ENTRY + "\n",
  readPackageBytes: () => bytes });

test("v6.0.13 remains a frozen, unaffected legacy release", () => {
  assert.equal(requiresPublisherPin("6.0.13"), false);
  assert.equal(requirePublisherPinForRelease("6.0.13", {
    extensionRoot: "/no/owner/key" }).required, false);
});
test("v6.1.0 and later releases require publisher verification", () => {
  for (const v of ["6.1.0", "6.9.1", "7.0.0"]) assert.equal(requiresPublisherPin(v), true);
  assert.throws(() => requiresPublisherPin("6.1.0-voice"), /strict numeric version/);
});
test("a v6.1 release without owner public key cannot pass source preflight", () =>
  fixture(({ root }) => {
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }), /approved public key missing/);
  }));
test("only a bounded regular Ed25519 public key can authorize packaging", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    assert.match(requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }).publisherKeyId, /^sha256:[a-f0-9]{64}$/);
    fs.writeFileSync(file, "garbage");
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }), CANON);
    fs.writeFileSync(file, keyTexts().rsa);
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }), CANON);
  }));
test("a symlinked public key is refused even if it points to valid bytes", {
  skip: process.platform === "win32" }, () =>
  fixture(({ root, file, bytes }) => {
    const elsewhere = path.join(root, "external.pem");
    fs.writeFileSync(elsewhere, bytes);
    fs.symlinkSync(elsewhere, file);
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }), /unsafe public key/);
  }));
test("shipping a v6.1 VSIX without its public key is refused", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root, archiveEntries: "", readPackageBytes: () => bytes }),
    /must contain exactly one publisher key/);
  }));
test("a duplicate key entry in the archive is refused", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root, archiveEntries: ENTRY + "\n" + ENTRY + "\n",
      readPackageBytes: () => bytes }), /must contain exactly one publisher key/);
  }));
test("packaged key must match exact source bytes, not just Ed25519 algorithm", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    const other = crypto.generateKeyPairSync("ed25519").publicKey
      .export({ type: "spki", format: "pem" });
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root, ...allowed(Buffer.from(other)) }),
    /packaged key differs from reviewed source/);
  }));
test("approved key matches the actual bytes shipped inside the VSIX", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    const checked = requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root, ...allowed(bytes) });
    assert.equal(checked.required, true);
    assert.match(checked.publisherKeyId, /^sha256:[a-f0-9]{64}$/);
  }));
test("empty and oversized source keys refuse before parsing or archive reads", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, "");
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }), /unsafe public key/);
    fs.writeFileSync(file, Buffer.concat([bytes, Buffer.alloc(8193)]));
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }), /unsafe public key/);
  }));

// #736 LD2 pin contract: only an exact canonical Ed25519 SPKI public PEM passes.
test("a canonical LF public PEM passes with its SPKI DER key id", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    assert.equal(requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }).publisherKeyId, derId(bytes));
  }));
test("the same canonical public PEM with CRLF line endings passes", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes.toString("utf8").replace(/\n/g, "\r\n"));
    assert.equal(requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root }).publisherKeyId, derId(bytes));
  }));
const REFUSED = {
  "a PKCS8 private PEM": k => k.priv,
  "a private PEM followed by a public PEM": k => k.priv + k.pub,
  "a public PEM followed by a private PEM": k => k.pub + k.priv,
  "two public PEMs": k => k.pub + k.pub2,
  "a public PEM with trailing text": k => k.pub + "trailing\n",
  "a public PEM with leading text": k => "leading\n" + k.pub,
  "an RSA public PEM": k => k.rsa,
  "non-PEM bytes": () => "not a key",
};
for (const [label, make] of Object.entries(REFUSED)) {
  test(`${label} is refused with the canonical pin message`, () =>
    fixture(({ root, file }) => {
      fs.writeFileSync(file, make(keyTexts()));
      assert.throws(() => requirePublisherPinForRelease("6.1.0", {
        extensionRoot: root }), CANON);
    }));
}
test("a refused pin is rejected before the VSIX archive is read", () =>
  fixture(({ root, file }) => {
    fs.writeFileSync(file, keyTexts().priv);
    let reads = 0;
    assert.throws(() => requirePublisherPinForRelease("6.1.0", {
      extensionRoot: root, archiveEntries: ENTRY + "\n",
      readPackageBytes: () => { reads += 1; return Buffer.alloc(0); } }), CANON);
    assert.equal(reads, 0);
  }));

// #736 LD3 packaging sites write the validated bytes, never a re-read path.
const bundled = root => path.join(root, "bundled.pem");
test("writeBundledPin without a source pin returns absent and writes nothing", () =>
  fixture(({ root }) => {
    assert.equal(writeBundledPin(root, bundled(root)), "absent");
    assert.equal(fs.existsSync(bundled(root)), false);
  }));
test("writeBundledPin writes bytes equal to a canonical source pin", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    writeBundledPin(root, bundled(root));
    assert.deepEqual(fs.readFileSync(bundled(root)), bytes);
  }));
test("writeBundledPin refuses a private PEM and creates no destination", () =>
  fixture(({ root, file }) => {
    fs.writeFileSync(file, keyTexts().priv);
    assert.throws(() => writeBundledPin(root, bundled(root)), CANON);
    assert.equal(fs.existsSync(bundled(root)), false);
  }));
test("writeBundledPin keeps an existing destination and fails with EEXIST", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    fs.writeFileSync(bundled(root), "existing");
    assert.throws(() => writeBundledPin(root, bundled(root)), { code: "EEXIST" });
    assert.equal(fs.readFileSync(bundled(root), "utf8"), "existing");
  }));
test("mirrorTestPin writes bytes equal to a canonical source pin", () =>
  fixture(({ root, file, bytes }) => {
    fs.writeFileSync(file, bytes);
    fs.writeFileSync(bundled(root), "stale");
    mirrorTestPin(root, bundled(root));
    assert.deepEqual(fs.readFileSync(bundled(root)), bytes);
  }));
test("mirrorTestPin without a source pin removes a stale destination", () =>
  fixture(({ root }) => {
    fs.writeFileSync(bundled(root), "stale");
    mirrorTestPin(root, bundled(root));
    assert.equal(fs.existsSync(bundled(root)), false);
  }));
test("mirrorTestPin refuses a private PEM and leaves no stale destination", () =>
  fixture(({ root, file }) => {
    fs.writeFileSync(file, keyTexts().priv);
    fs.writeFileSync(bundled(root), "stale");
    assert.throws(() => mirrorTestPin(root, bundled(root)), CANON);
    assert.equal(fs.existsSync(bundled(root)), false);
  }));
test("no packaging refusal or output carries private key text", () =>
  fixture(({ root, file }) => {
    for (const make of Object.values(REFUSED)) {
      fs.writeFileSync(file, make(keyTexts()));
      for (const write of [writeBundledPin, mirrorTestPin]) {
        const error = captureError(() => write(root, bundled(root)));
        assert.ok(error && !String(error.message).includes("PRIVATE KEY"));
        assert.equal(fs.existsSync(bundled(root)), false);
      }
    }
  }));
function captureError(run) {
  try { run(); } catch (error) { return error; }
  return undefined;
}
