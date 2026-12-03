"use strict";
// Run against the actual records.cjs in a governed checkout.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { requestToken, writeNew } = require("../../../scripts/lib/g4/records.cjs");
const rel = "tools/g4/transitions/record.tsr";
const imprint = "ab".repeat(32);
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "g4-tsa-owner-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return { root, final: path.join(root, rel) };
}
function substitute(target) {
  const moved = target + ".original";
  fs.renameSync(target, moved);
  fs.mkdirSync(target);
  fs.writeFileSync(path.join(target, "foreign.txt"), "preserve");
  return moved;
}
/** How many directories above the owned stage each substitution level replaces. */
const LEVEL_DEPTH = Object.freeze({ stage: 0, lock: 1, parent: 2 });
const ancestor = (dir, n) => (n === 0 ? dir : ancestor(path.dirname(dir), n - 1));

for (const level of ["stage", "lock", "parent"]) {
  test(`TSA await: substituted ${level} never receives response`, async (t) => {
    const f = fixture(t);
    let target, moved, stageRel, calls = 0;
    await assert.rejects(writeNew(f.root, [rel], async (stage, mark, guard) => {
      const tsa = { request: async () => {
        calls++;
        target = ancestor(stage, LEVEL_DEPTH[level]);
        stageRel = path.relative(target, stage);
        moved = substitute(target);
        // Recreate the expected stage name so an unguarded reply can be written.
        fs.mkdirSync(path.join(target, stageRel), { recursive: true });
        return Buffer.from("malformed test token");
      } };
      return { [rel]: await requestToken(imprint, tsa, stage, mark, guard) };
    }), /identity changed|lock contents changed/);
    assert.equal(calls, 1, "the injected asynchronous boundary actually ran");
    assert.equal(fs.readFileSync(path.join(target, "foreign.txt"), "utf8"), "preserve");
    assert.equal(fs.existsSync(path.join(target, stageRel, "reply.tsr")), false, "foreign stage must not receive response");
    assert.equal(fs.existsSync(path.join(moved, stageRel, "request.tsq")), true, "original request remains inspectable");
    assert.equal(fs.existsSync(f.final), false, "no final record");
  });
}
test("TSA failure on stable owned stage leaves no published token or lock", async (t) => {
  const f = fixture(t);
  let called = false;
  await assert.rejects(writeNew(f.root, [rel], async (stage, mark, guard) => ({
    [rel]: await requestToken(imprint, { request: async () => { called = true; return Buffer.alloc(0); } }, stage, mark, guard),
  })), /returned no token/);
  assert.equal(called, true);
  assert.equal(fs.existsSync(f.final), false);
  assert.deepEqual(fs.readdirSync(path.dirname(f.final)), []);
});

const { execFileSync } = require("node:child_process");
const { requireOpenssl } = require("../../../scripts/lib/g4/timestamp.cjs");
function localTsa(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "g4-test-tsa-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const openssl = requireOpenssl();
  const run = (args) => execFileSync(openssl, args, { cwd, stdio: "pipe", windowsHide: true });
  run(["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=Disposable G4 test TSA",
    "-addext", "extendedKeyUsage=critical,timeStamping", "-addext", "keyUsage=critical,digitalSignature",
    "-out", "tsa.pem", "-keyout", "tsa.key"]);
  fs.writeFileSync(path.join(cwd, "serial"), "01\n");
  fs.writeFileSync(path.join(cwd, "tsa.cnf"), `[tsa]\ndefault_tsa=local\n[local]\nserial=serial\nsigner_cert=tsa.pem\nsigner_key=tsa.key\nsigner_digest=sha256\ndefault_policy=1.2.3.4.1\ndigests=sha256\naccuracy=secs:1\nordering=no\ntsa_name=yes\ness_cert_id_chain=no\n`);
  return {
    request: async (query) => {
      fs.writeFileSync(path.join(cwd, "query.tsq"), query);
      run(["ts", "-reply", "-config", "tsa.cnf", "-queryfile", "query.tsq", "-out", "reply.tsr"]);
      return fs.readFileSync(path.join(cwd, "reply.tsr"));
    },
    verify: (file) => run(["ts", "-verify", "-digest", imprint, "-in", file, "-CAfile", "tsa.pem"]),
  };
}
test("valid disposable local TSA response publishes once, verifies, and cleans owned staging", async (t) => {
  const f = fixture(t);
  const tsa = localTsa(t);
  const make = async (stage, mark, guard) => ({ [rel]: await requestToken(imprint, tsa, stage, mark, guard) });
  assert.deepEqual(await writeNew(f.root, [rel], make), [rel]);
  tsa.verify(f.final);
  assert.deepEqual(fs.readdirSync(path.dirname(f.final)), [path.basename(f.final)]);
  const saved = fs.readFileSync(f.final);
  await assert.rejects(writeNew(f.root, [rel], make), /never replaced/);
  assert.deepEqual(fs.readFileSync(f.final), saved);
});
