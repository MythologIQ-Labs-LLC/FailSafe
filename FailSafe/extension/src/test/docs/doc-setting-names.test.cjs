"use strict";
// The Configuration Reference and the READMEs name settings by hand. Three of the names were ones
// FailSafe never registered, so setting them did nothing, and four defaults were wrong. The workspace
// file FailSafe creates overrides the settings, so the documents also have to say what it starts with.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const EXT = path.resolve(__dirname, "..", "..", "..");
const REPO = path.resolve(EXT, "..", "..");
const REFERENCE = path.join(REPO, "docs", "wiki", "Configuration-Reference.md");
const pkg = JSON.parse(fs.readFileSync(path.join(EXT, "package.json"), "utf8"));
const settings = Object.assign({}, ...[pkg.contributes.configuration].flat().map((c) => c.properties));
const names = Object.keys(settings);
const commands = new Set(pkg.contributes.commands.map((c) => c.command));

/** Documented as removed in #475 (src/integrations/agent-cli/README.md). */
const REMOVED = new Set(["failsafe.integrations.aider.allowDirty", "failsafe.integrations.aider.autoCommit"]);

const rel = (file) => path.relative(REPO, file).split(path.sep).join("/");
const isIntegration = (name) => name.startsWith("failsafe.integrations.");

function markdownIn(dir) {
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => path.join(dir, f));
}

function integrationReadmes() {
  const dir = path.join(EXT, "src", "integrations");
  return fs.readdirSync(dir).map((d) => path.join(dir, d, "README.md")).filter((f) => fs.existsSync(f));
}

function userDocs() {
  return [
    path.join(REPO, "README.md"), path.join(EXT, "README.md"), path.join(REPO, "docs", "INTEGRATIONS.md"),
    ...markdownIn(path.join(EXT, "docs")), ...markdownIn(path.join(EXT, "docs", "v5")),
    ...markdownIn(path.join(REPO, "docs", "wiki")), ...integrationReadmes(),
  ];
}

/** Names that read as a setting: `failsafe.<settings group>.<...>`, unless it is a command id.
 *  A group in another case (`qorLogic`) or shortened (`qor`) is the same mistake, so it counts too. */
function settingMentions(file) {
  const groups = new Set(["qor", ...names.map((n) => n.split(".")[1].toLowerCase())]);
  const text = fs.readFileSync(file, "utf8");
  return [...text.matchAll(/(?<![\w./-])failsafe(?:\.\w+){2,}(?![\w.]*\*)/g)]
    .map((m) => ({ name: m[0], where: `${rel(file)}:${text.slice(0, m.index).split("\n").length}` }))
    .filter(({ name }) => groups.has(name.split(".")[1].toLowerCase()) && !commands.has(name));
}

/** The rows of a settings table: the name and the other cells, without backticks and quotes. */
function settingRows(file) {
  return fs.readFileSync(file, "utf8").split("\n")
    .map((line) => line.match(/^\| `(failsafe\.[\w.]+)` *\|(.*)\|\s*$/))
    .filter(Boolean)
    .map((m) => ({ name: m[1], cells: m[2].split("|").map((c) => c.replace(/[`"]/g, "").trim()) }));
}

test("every setting a user doc names is registered", () => {
  const found = userDocs().flatMap(settingMentions);
  assert.ok(found.length >= 100, `only ${found.length} setting names found; the scan is not reading the docs`);
  const unknown = found.filter(({ name }) => !settings[name] && !REMOVED.has(name)).map((m) => `${m.where}: ${m.name}`);
  assert.deepEqual(unknown, [], `docs name settings that do not exist:\n${unknown.join("\n")}`);
});

test("the Configuration Reference lists every registered setting outside the integrations, once", () => {
  assert.deepEqual(settingRows(REFERENCE).map((r) => r.name).sort(), names.filter((n) => !isIntegration(n)).sort());
});

test("every integration setting has a row in an integration README", () => {
  const listed = new Set(integrationReadmes().flatMap(settingRows).map((r) => r.name));
  assert.deepEqual(names.filter((n) => isIntegration(n) && !listed.has(n)), []);
});

test("the Configuration Reference and the README give each setting's registered default", () => {
  const reference = settingRows(REFERENCE).map((r) => ({ ...r, file: REFERENCE, given: r.cells[1] }));
  const readme = settingRows(path.join(EXT, "README.md")).map((r) => ({ ...r, file: path.join(EXT, "README.md"), given: r.cells[0] }));
  assert.ok(reference.length >= 20 && readme.length >= 15, "the scan is not reading the tables");
  const wrong = [...reference, ...readme]
    .filter((r) => settings[r.name] && r.given !== String(settings[r.name].default))
    .map((r) => `${rel(r.file)} ${r.name}: ${r.given}, registered ${settings[r.name].default}`);
  assert.deepEqual(wrong, []);
});

test("the reference and the README name the mode and model a new sentinel.yaml starts with", () => {
  const source = fs.readFileSync(path.join(EXT, "src", "shared", "ConfigManager.ts"), "utf8");
  const [, mode, model] = source.match(/^sentinel:\r?\n {2}enabled: true\r?\n {2}mode: (\S+)\r?\n {2}localModel: "([^"]+)"\r?$/m);
  for (const file of [REFERENCE, path.join(EXT, "README.md")]) {
    const line = fs.readFileSync(file, "utf8").split("\n").find((l) => /creates .* at activation/.test(l)) ?? "";
    assert.ok(line.includes("sentinel.yaml") && line.includes("override"), `${rel(file)}: says that sentinel.yaml overrides the settings`);
    assert.ok(line.includes(`(\`${mode}\`)`) && line.includes(`(\`${model}\`)`), `${rel(file)}: names ${mode} and ${model}`);
  }
});
