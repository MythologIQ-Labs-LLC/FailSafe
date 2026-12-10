/**
 * #723 LD13: the red-baseline switch never reaches production. No production
 * source file (src outside src/test) and not the shipped bundle names the
 * switch or its selectors, and the production modules import the publication
 * guard statically. I4-I6 prove each scan red on temp copies; the real tree is
 * never modified. Runs under test:node (scripts/run-node-tests.cjs).
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const SRC = path.join(ROOT, 'src');
const BUNDLE = path.join(ROOT, 'dist', 'extension', 'main.js');
const NAMES = ['FAILSAFE_PUBLICATION_BASELINE', 'guardUnderTest', 'baselineGuard'];
const temps = [];
after(() => { for (const dir of temps) fs.rmSync(dir, { recursive: true, force: true }); });

function hitsIn(file, label) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const out = [];
  lines.forEach((line, index) => {
    if (NAMES.some(name => line.includes(name))) out.push(`${label}:${index + 1}`);
  });
  return out;
}

function walk(dir, testDir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && full !== testDir) walk(full, testDir, out);
    else if (entry.isFile() && /\.(ts|js|cjs|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Every path:line naming a switch name in non-test source, plus the bundle when given. */
function scanBaselineNames(srcRoot, bundlePath) {
  const hits = walk(srcRoot, path.join(srcRoot, 'test'))
    .flatMap(file => hitsIn(file, path.relative(srcRoot, file).replace(/\\/g, '/')));
  if (bundlePath === undefined) return hits;
  if (!fs.existsSync(bundlePath)) return [...hits, `${bundlePath}: bundle missing`];
  return [...hits, ...hitsIn(bundlePath, 'bundle')];
}

/** I3: static guard imports in the two production consumers; no env read in the guard. */
function wiringViolations(files) {
  const out = [];
  const consumers = [['governedCommit', 'publishApprovedCommit'], ['governedCommitFlow', 'readPublicationScope']];
  for (const [name, symbol] of consumers) {
    const text = files[name];
    const staticImport = new RegExp(`import\\s*\\{[^}]*\\b${symbol}\\b[^}]*\\}\\s*from\\s*'\\./governedCommitPublication'`);
    if (!staticImport.test(text)) out.push(`${name}: no static import of ${symbol}`);
    if (/(?:import|require)\s*\(\s*['"]\.\/governedCommitPublication/.test(text)) out.push(`${name}: dynamic guard load`);
  }
  if (files.governedCommitPublication.includes('process.env')) out.push('governedCommitPublication: reads process.env');
  return out;
}

const readExtension = (name) => fs.readFileSync(path.join(SRC, 'extension', `${name}.ts`), 'utf8');
const realFiles = () => Object.fromEntries(
  ['governedCommit', 'governedCommitFlow', 'governedCommitPublication'].map(name => [name, readExtension(name)]));
function tempTree() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-723-ld13-'));
  temps.push(dir);
  return dir;
}

test('I1: no production source file names the red-baseline switch', () => {
  assert.deepEqual(scanBaselineNames(SRC), []);
});

test('I2: the shipped bundle exists and names none of the switch names', () => {
  assert.ok(fs.existsSync(BUNDLE), 'dist/extension/main.js is missing; run npm run build:package');
  assert.deepEqual(scanBaselineNames(SRC, BUNDLE), []);
});

test('I3: production imports the guard statically and the guard reads no environment', () => {
  assert.deepEqual(wiringViolations(realFiles()), []);
});

test('I4: a switch name in a temp copy of production source is reported; under test/ it is not', () => {
  const dir = tempTree();
  const srcRoot = path.join(dir, 'src');
  fs.mkdirSync(path.join(srcRoot, 'extension'), { recursive: true });
  fs.mkdirSync(path.join(srcRoot, 'test'));
  const copy = path.join(srcRoot, 'extension', 'governedCommit.ts');
  fs.writeFileSync(copy, readExtension('governedCommit') + '\n// guardUnderTest\n');
  const lineCount = fs.readFileSync(copy, 'utf8').split('\n').length - 1;
  assert.deepEqual(scanBaselineNames(srcRoot), [`extension/governedCommit.ts:${lineCount}`]);
  fs.renameSync(copy, path.join(srcRoot, 'test', 'governedCommit.ts'));
  assert.deepEqual(scanBaselineNames(srcRoot), []);
});

test('I5: a switch name appended to a temp copy of the bundle is reported', () => {
  assert.ok(fs.existsSync(BUNDLE), 'dist/extension/main.js is missing; run npm run build:package');
  const dir = tempTree();
  const bundleCopy = path.join(dir, 'main.js');
  fs.writeFileSync(bundleCopy, fs.readFileSync(BUNDLE, 'utf8') + '\nFAILSAFE_PUBLICATION_BASELINE\n');
  fs.mkdirSync(path.join(dir, 'src'));
  assert.equal(scanBaselineNames(path.join(dir, 'src'), bundleCopy).length, 1);
});

test('I6: a dynamic require of the guard in a temp copy of the flow fails the wiring check', () => {
  const files = realFiles();
  const flow = files.governedCommitFlow;
  const replaced = flow.replace(/import\s*\{[^}]*\breadPublicationScope\b[^}]*\}\s*from\s*'\.\/governedCommitPublication';/,
    "const { readPublicationScope } = require('./governedCommitPublication');");
  assert.notEqual(replaced, flow, 'the real flow carries the static import being replaced');
  const dir = tempTree();
  fs.writeFileSync(path.join(dir, 'governedCommitFlow.ts'), replaced);
  const copied = { ...files, governedCommitFlow: fs.readFileSync(path.join(dir, 'governedCommitFlow.ts'), 'utf8') };
  assert.deepEqual(wiringViolations(copied),
    ['governedCommitFlow: no static import of readPublicationScope', 'governedCommitFlow: dynamic guard load']);
});

module.exports = { scanBaselineNames, wiringViolations };
