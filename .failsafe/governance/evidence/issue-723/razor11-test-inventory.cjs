#!/usr/bin/env node
// plan-723 iteration 11: static inventory of Mocha tests and assertions, to show that splitting test
// files relocated tests without changing them. Reads Git blobs (or the working tree); writes nothing.
//
//   node razor11-test-inventory.cjs --rev df5c8021 --files a.test.ts,b.test.ts [--helpers]
//   (run from the repository root; the pseudo-revision WORKTREE reads the working tree)
//
// One output line per assertion: `<full title> :: <assertion text>`, sorted. The full title is the
// chain of suite()/describe() titles and the test()/it() title, as Mocha builds it (a template
// literal title is kept as its source text, so a loop's tests appear once with the `${...}`
// placeholder). The assertion text is the call's source text with whitespace collapsed. A call
// counts as an assertion when its callee is `assert` or starts with `assert.`. With --helpers,
// assertions outside any test are listed too, under `<helper> <function name>`. A test with no
// assertion is listed once as `<full title> :: <no assertion>`.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ts = require(path.resolve('FailSafe/extension/node_modules/typescript'));

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const rev = arg('--rev');
const files = (arg('--files') || '').split(',').filter(Boolean);
const helpers = process.argv.includes('--helpers');
const SUITES = new Set(['suite', 'describe', 'context']);
const TESTS = new Set(['test', 'it', 'specify']);

const read = (file) => (rev === 'WORKTREE'
  ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  : execFileSync('git', ['show', `${rev}:${file}`], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const squash = (s) => s.replace(/\s+/g, ' ').trim();
function callee(call) {
  let e = call.expression;
  if (ts.isPropertyAccessExpression(e) && ['only', 'skip'].includes(e.name.text)) e = e.expression;
  return ts.isIdentifier(e) ? e.text : '';
}
function titleOf(call, sf) {
  const first = call.arguments[0];
  if (!first) return '<untitled>';
  return ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first) ? first.text : first.getText(sf);
}
function fnName(node, sf) {
  for (let n = node; n; n = n.parent) {
    if ((ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) && n.name) return n.name.getText(sf);
    if ((ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && n.parent && ts.isVariableDeclaration(n.parent)) return n.parent.name.getText(sf);
  }
  return '<module>';
}

const lines = [];
for (const file of files) {
  const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const walk = (node, chain, inTest) => {
    if (ts.isCallExpression(node)) {
      const name = callee(node);
      if (SUITES.has(name)) {
        node.arguments.forEach((a) => walk(a, [...chain, titleOf(node, sf)], inTest));
        return;
      }
      if (TESTS.has(name)) {
        const title = [...chain, titleOf(node, sf)].join(' ');
        const before = lines.length;
        node.arguments.forEach((a) => walk(a, chain, title));
        if (lines.length === before) lines.push(`${title} :: <no assertion>`);
        return;
      }
      const text = node.expression.getText(sf);
      if (text === 'assert' || text.startsWith('assert.')) {
        if (inTest) lines.push(`${inTest} :: ${squash(node.getText(sf))}`);
        else if (helpers) lines.push(`<helper> ${fnName(node, sf)} :: ${squash(node.getText(sf))}`);
      }
    }
    ts.forEachChild(node, (c) => walk(c, chain, inTest));
  };
  walk(sf, [], null);
}
process.stdout.write(lines.sort().join('\n') + '\n');
