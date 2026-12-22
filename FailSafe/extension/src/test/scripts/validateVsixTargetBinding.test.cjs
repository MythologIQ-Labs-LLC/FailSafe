"use strict";
// #502 unit A (FX950): `validate-vsix.cjs --expected-target T` admits only archives whose single
// <Identity> TargetPlatform is T; the SQLite declaration, single-<Identity> and single-TargetPlatform
// rules apply with or without the flag. Runs the copied real validator CLI as a child process.
// Plan: .failsafe/governance/plans/plan-502-package-target-binding.md, Phase 1, V1-V8.

const test = require("node:test");
const assert = require("node:assert/strict");
const { createFixture, validateCli } = require("./vsixTargetBindingFixtures.cjs");

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Exit 1 with a `[FAIL] ` line naming `needle`, so an uncaught crash trace cannot satisfy the refusal. */
function assertRefused(result, needle, label) {
  assert.equal(result.status, 1, `${label}: expected exit 1, got ${result.status}\n${result.stdout}${result.stderr}`);
  assert.match(result.stderr, new RegExp(`^\\[FAIL\\] .*${escapeRegExp(needle)}`, "m"), label);
}

function assertAdmitted(result, label) {
  assert.equal(result.status, 0, `${label}: expected exit 0\n${result.stdout}${result.stderr}`);
}

test("V1 each archive passes --expected-target for its own target and fails for the seven others", (t) => {
  const fixture = createFixture(t);
  for (const actual of fixture.targets) {
    const file = fixture.write(`${actual}.vsix`, fixture.archives[actual]);
    for (const expected of fixture.targets) {
      const result = validateCli(fixture.root, file, ["--require-runtime", "--expected-target", expected]);
      const label = `${actual} archive, --expected-target ${expected}`;
      if (actual === expected) assertAdmitted(result, label);
      else assertRefused(result, `VSIX target mismatch: requested ${expected}, archive declares ${actual}`, label);
    }
  }
});

test("V2 a TargetPlatform outside <Identity>, or a second TargetPlatform, is refused with and without the flag", (t) => {
  const fixture = createFixture(t);
  const propertyFirst = fixture.build("linux-x64", { xml: (xml) => xml
    .replace("<Metadata>", '<Metadata><Property Id="probe" TargetPlatform="linux-x64"/>')
    .replace('TargetPlatform="linux-x64"/><DisplayName>', 'TargetPlatform="win32-x64"/><DisplayName>') });
  const twoAttributes = fixture.build("linux-x64", { xml: (xml) => xml
    .replace('TargetPlatform="linux-x64"/>', 'TargetPlatform="linux-x64" TargetPlatform="linux-x64"/>') });
  for (const [name, bytes] of [["property-first", propertyFirst], ["two-attributes", twoAttributes]]) {
    const file = fixture.write(`${name}.vsix`, bytes);
    assertRefused(validateCli(fixture.root, file, ["--require-runtime"]), "TargetPlatform", `${name} without the flag`);
    const flagged = validateCli(fixture.root, file, ["--require-runtime", "--expected-target", "linux-x64"]);
    assertRefused(flagged, "TargetPlatform", `${name} with --expected-target linux-x64`);
  }
});

test("V3 a package whose packaged package.json drops the source's better-sqlite3 is refused with and without the flag", (t) => {
  const fixture = createFixture(t);
  const file = fixture.write("dropped.vsix", fixture.build("linux-x64", { dropSqlite: true }));
  assertRefused(validateCli(fixture.root, file, ["--require-runtime"]), "better-sqlite3", "without the flag");
  const flagged = validateCli(fixture.root, file, ["--require-runtime", "--expected-target", "linux-x64"]);
  assertRefused(flagged, "better-sqlite3", "with --expected-target linux-x64");
});

test("V4 malformed --expected-target arguments are refused", (t) => {
  const fixture = createFixture(t);
  const file = fixture.write("linux-x64.vsix", fixture.archives["linux-x64"]);
  const other = fixture.write("linux-x64-copy.vsix", fixture.archives["linux-x64"]);
  const cases = [
    ["missing value", file, ["--require-runtime", "--expected-target"]],
    ["unknown target", file, ["--expected-target", "win32-x86"]],
    ["constructor", file, ["--expected-target", "constructor"]],
    ["__proto__", file, ["--expected-target", "__proto__"]],
    ["flag twice", file, ["--expected-target", "linux-x64", "--expected-target", "linux-x64"]],
    ["equals form", file, ["--expected-target=linux-x64"]],
    ["with --source-only", null, ["--source-only", "--expected-target", "linux-x64"]],
    ["no VSIX path", null, ["--require-runtime", "--expected-target", "linux-x64"]],
    ["two VSIX paths", file, [other, "--expected-target", "linux-x64"]],
  ];
  for (const [label, vsix, args] of cases) assertRefused(validateCli(fixture.root, vsix, args), "--expected-target", label);
});

test("V5 calls without the flag behave as before", (t) => {
  const fixture = createFixture(t);
  const file = fixture.write("linux-x64.vsix", fixture.archives["linux-x64"]);
  assertAdmitted(validateCli(fixture.root, file), "<file>");
  assertAdmitted(validateCli(fixture.root, file, ["--require-runtime"]), "<file> --require-runtime");
  assertAdmitted(validateCli(fixture.root, null, ["--source-only"]), "--source-only");
});

test("V6 a runtime-less archive is still refused under --require-runtime", (t) => {
  const fixture = createFixture(t);
  const file = fixture.write("no-runtime.vsix", fixture.build("linux-x64", { noRuntime: true }));
  const result = validateCli(fixture.root, file, ["--require-runtime", "--expected-target", "linux-x64"]);
  assertRefused(result, "embedded-runtime-missing", "runtime-less linux-x64");
});

test("V7 a foreign native binary under the right name keeps the existing native message", (t) => {
  const fixture = createFixture(t);
  const file = fixture.write("arm-bytes.vsix", fixture.build("linux-x64", { prebuildTarget: "linux-arm64" }));
  const result = validateCli(fixture.root, file, ["--require-runtime", "--expected-target", "linux-x64"]);
  assertRefused(result, "is ELF/arm64; target linux-x64 needs ELF/x64", "linux-arm64 bytes as linux-x64");
});

test("V8 a second <Identity> element is refused with and without the flag", (t) => {
  const fixture = createFixture(t);
  const trailingIdentity = fixture.build("linux-x64", { xml: (xml) => xml.replace("<DisplayName>", '<Identity Id="b"/><DisplayName>') });
  const leadingIdentity = fixture.build("linux-x64", { xml: (xml) => xml
    .replace(' TargetPlatform="linux-x64"/>', "/>")
    .replace("<DisplayName>", '<Identity Id="b" TargetPlatform="linux-x64"/><DisplayName>') });
  for (const [name, bytes] of [["second without TargetPlatform", trailingIdentity], ["first without TargetPlatform", leadingIdentity]]) {
    const file = fixture.write(`${name.replace(/ /g, "-")}.vsix`, bytes);
    assertRefused(validateCli(fixture.root, file, ["--require-runtime"]), "<Identity>", `${name}, no flag`);
    const flagged = validateCli(fixture.root, file, ["--require-runtime", "--expected-target", "linux-x64"]);
    assertRefused(flagged, "<Identity>", `${name}, --expected-target linux-x64`);
  }
});
