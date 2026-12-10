#!/usr/bin/env node
// plan-723 iteration 11: Section 4 Razor measurement (docs/ARCHITECTURE_PLAN.md:107) for every product code
// file (TypeScript, and JavaScript under FailSafe/) changed in a range, at any number of revisions. Reads Git blobs only; writes nothing.
//
//   node razor11-measure.cjs --range 9c70ad92...HEAD --revs 9c70ad92,df5c8021,HEAD [--json]
//   (run from the repository root; TypeScript is loaded from FailSafe/extension/node_modules)
//   The pseudo-revision WORKTREE reads the working tree; pair it with a two-dot --range such as `9c70ad92`.
//
// Definitions (fixed for iteration 11; the Judge re-runs this file):
// - File lines: physical lines (a final newline does not start a new line). Limit 250.
// - Function: every function declaration, function expression, arrow function, method, constructor and
//   accessor, measured on its own span; a nested function is measured separately and is excluded from its
//   parent's nesting walk but not from its parent's effective lines (it is part of the parent's text).
// - Effective lines: the distinct lines inside the function's span that carry at least one token
//   (blank lines and comment-only lines do not count; a multi-line string or template counts every line it
//   spans). Limit 40.
// - Nesting: ESLint max-depth semantics: if, for, for-in, for-of, while, do, try, switch and with each add
//   one level; an `else if` adds none; nested functions start again at 0. Limit 3.
// - Nested ternary: a conditional expression whose condition, true branch or false branch is (after
//   parentheses) itself a conditional expression. Limit 0, counted per file.
// - Identity across revisions: a function is matched by its name (for an unnamed callback, the call it is
//   passed to and the first string argument) plus its ordinal among functions of the same name in the file.
// - Mocha convention: a function passed directly to suite(), describe() or context() (with or without
//   .only/.skip) is a test-registration container. It is reported with kind "container" and is governed by
//   the 250-line file limit, not the 40-line function limit. Functions passed to test(), it(), specify(),
//   setup(), teardown(), suiteSetup(), suiteTeardown(), before(), after(), beforeEach() and afterEach()
//   are functions like any other and must meet the 40-line and nesting limits.
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');
const ts = require(path.resolve('FailSafe/extension/node_modules/typescript'));

const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt; };
const range = arg('--range', '9c70ad92...HEAD');
const revs = arg('--revs', '9c70ad92,HEAD').split(',');
const asJson = process.argv.includes('--json');
const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });

const CONTAINERS = new Set(['suite', 'describe', 'context']);
const NESTERS = [ts.SyntaxKind.IfStatement, ts.SyntaxKind.ForStatement, ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement, ts.SyntaxKind.WhileStatement, ts.SyntaxKind.DoStatement, ts.SyntaxKind.TryStatement,
  ts.SyntaxKind.SwitchStatement, ts.SyntaxKind.WithStatement];
const isFn = (n) => ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) ||
  ts.isMethodDeclaration(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessorDeclaration(n) || ts.isSetAccessorDeclaration(n);
const unparen = (e) => { while (e && ts.isParenthesizedExpression(e)) e = e.expression; return e; };

function calleeName(call) {
  let e = call.expression;
  if (ts.isPropertyAccessExpression(e) && ['only', 'skip'].includes(e.name.text)) e = e.expression;
  return ts.isIdentifier(e) ? e.text : '';
}
function kindOf(fn) {
  const p = fn.parent;
  if (p && ts.isCallExpression(p) && p.arguments.includes(fn) && CONTAINERS.has(calleeName(p))) return 'container';
  return 'function';
}
function nameOf(fn, sf) {
  if (fn.name && !ts.isComputedPropertyName(fn.name)) return fn.name.getText(sf);
  const p = fn.parent;
  if (p && (ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p)) && p.name) return p.name.getText(sf);
  if (p && ts.isCallExpression(p)) {
    const first = p.arguments[0];
    const label = first && ts.isStringLiteralLike(first) ? `:${first.text.slice(0, 60)}` : '';
    return `${calleeName(p) || '<call>'}()${label}`;
  }
  return '<anon>';
}
function depth(node) {
  let max = 0;
  const walk = (n, d) => {
    ts.forEachChild(n, (c) => {
      if (isFn(c)) return;
      const elseIf = ts.isIfStatement(c) && ts.isIfStatement(n) && n.elseStatement === c;
      const nd = NESTERS.includes(c.kind) && !elseIf ? d + 1 : d;
      if (nd > max) max = nd;
      walk(c, nd);
    });
  };
  walk(node, 0);
  return max;
}
function effectiveLines(fn, sf) {
  const lines = new Set();
  const visit = (n) => {
    if (n.kind >= ts.SyntaxKind.FirstToken && n.kind <= ts.SyntaxKind.LastToken || n.getChildCount(sf) === 0) {
      const a = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line, b = sf.getLineAndCharacterOfPosition(n.getEnd()).line;
      if (n.getEnd() > n.getStart(sf)) for (let l = a; l <= b; l++) lines.add(l);
      return;
    }
    n.getChildren(sf).forEach(visit);
  };
  visit(fn);
  return lines.size;
}
function measure(rev, file) {
  let text;
  // WORKTREE reads the working-tree file (for measuring a candidate before it is committed).
  try { text = rev === 'WORKTREE' ? require('fs').readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : git(['show', `${rev}:${file}`]); } catch { return null; }
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, /\.[cm]?js$/.test(file) ? ts.ScriptKind.JS : file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const fileLines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  const fns = []; const ternaries = [];
  const walk = (n) => {
    if (isFn(n)) {
      const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
      const base = nameOf(n, sf);
      const seen = fns.filter((f) => f.base === base).length;
      fns.push({ base, name: seen ? `${base}#${seen + 1}` : base, line, kind: kindOf(n), eff: effectiveLines(n, sf), depth: depth(n.body || n) });
    }
    if (ts.isConditionalExpression(n) && [n.condition, n.whenTrue, n.whenFalse].some((e) => ts.isConditionalExpression(unparen(e)))) {
      ternaries.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1);
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  return { fileLines, fns, ternaries };
}
const overFn = (f) => f.kind === 'function' && (f.eff > 40 || f.depth > 3);

// Product code only: TypeScript anywhere, JavaScript under FailSafe/. Governance evidence scripts under .failsafe/ are records, not product.
const files = git(['diff', '--name-only', '--diff-filter=AMR', range, '--', '*.ts', 'FailSafe/*.js', 'FailSafe/*.cjs', 'FailSafe/*.mjs']).split('\n').filter(Boolean);
const report = [];
for (const file of files) {
  const per = Object.fromEntries(revs.map((r) => [r, measure(r, file)]));
  report.push({ file, per });
}
if (asJson) { process.stdout.write(JSON.stringify({ range, revs, report }, null, 1) + '\n'); process.exit(0); }
if (process.argv.includes('--markdown')) { markdown(); process.exit(0); }

// --markdown: (1) every file with its lines, largest function and nested-ternary count at each revision;
// (2) every unit over a limit at any revision, classified against the first revision (the base) and the
// second (the PR head before remediation): new, worsened, unchanged inherited or improved, with its state
// at the last revision. A unit absent from its file at the last revision moved (see that revision's rows).
function markdown() {
  const [base, mid] = revs;
  const out = [];
  const cellFile = (m) => {
    if (!m) return 'absent';
    const fn = m.fns.filter((f) => f.kind === 'function').sort((a, b) => b.eff - a.eff || b.depth - a.depth)[0];
    return `${m.fileLines} / ${fn ? `${fn.eff}/${fn.depth}` : '-'} / ${m.ternaries.length}`;
  };
  out.push(`| File | ${revs.map((r) => `${r} lines / largest fn eff/depth / nested ternaries`).join(' | ')} |`);
  out.push(`|---|${revs.map(() => '---').join('|')}|`);
  for (const { file, per } of report) out.push(`| ${file.replace('FailSafe/extension/src/', '')} | ${revs.map((r) => cellFile(per[r])).join(' | ')} |`);
  out.push('', `| File | Unit | ${revs.join(' | ')} | Class (vs ${base}, ${mid}) | At ${revs[revs.length - 1]} |`);
  out.push(`|---|---|${revs.map(() => '---').join('|')}|---|---|`);
  const sev = (v) => (v === null ? 0 : v);
  for (const { file, per } of report) {
    const rows = [];
    const fileVal = (r) => (per[r] ? per[r].fileLines : null);
    if (revs.some((r) => fileVal(r) > 250)) rows.push(['file lines', revs.map(fileVal), (v) => v > 250, (r) => String(fileVal(r) ?? 'absent')]);
    const tern = (r) => (per[r] ? per[r].ternaries.length : null);
    if (revs.some((r) => tern(r) > 0)) rows.push(['nested ternaries', revs.map(tern), (v) => v > 0, (r) => (per[r] ? `${tern(r)}${tern(r) ? ` @${per[r].ternaries.join(',')}` : ''}` : 'absent')]);
    const names = new Set();
    for (const r of revs) if (per[r]) per[r].fns.filter(overFn).forEach((f) => names.add(f.name));
    for (const name of names) {
      const get = (r) => (per[r] ? per[r].fns.find((x) => x.name === name && x.kind === 'function') : undefined);
      const val = (r) => { const f = get(r); return f ? f.eff * 10 + f.depth : null; };
      rows.push([`fn ${name}`, revs.map(val), (_v, r) => { const f = get(r); return !!f && (f.eff > 40 || f.depth > 3); },
        (r) => { if (!per[r]) return 'absent'; const f = get(r); return f ? `${f.eff}/${f.depth}` : '-'; }]);
    }
    for (const [unit, vals, over, show] of rows) {
      const b = vals[0], m = vals[1], l = vals[vals.length - 1];
      const overAt = (i) => vals[i] !== null && over(vals[i], revs[i]);
      let cls;
      if (!overAt(0) && overAt(1)) cls = 'new (introduced by the PR)';
      else if (overAt(0) && sev(m) > sev(b)) cls = 'worsened by the PR';
      else if (overAt(0) && m === b) cls = 'unchanged inherited';
      else if (overAt(0) && sev(m) < sev(b)) cls = 'inherited, reduced by the PR';
      else cls = 'not over at the PR head';
      const last = overAt(vals.length - 1) ? (l === b ? 'over, equal to the base (unchanged inherited)' : 'over') : (l === null ? 'moved or removed' : 'compliant');
      out.push(`| ${file.replace('FailSafe/extension/src/', '')} | ${unit} | ${revs.map((r) => show(r)).join(' | ')} | ${cls} | ${last} |`);
    }
  }
  process.stdout.write(out.join('\n') + '\n');
}

const last = revs[revs.length - 1];
let finalViolations = 0;
console.log(`range ${range}; ${files.length} TypeScript files; revisions ${revs.join(', ')}`);
for (const { file, per } of report) {
  const m = per[last];
  if (!m) continue;
  const rows = [];
  const cell = (r, pick) => (per[r] ? pick(per[r]) : 'absent');
  const fileOver = revs.some((r) => per[r] && per[r].fileLines > 250);
  if (fileOver) rows.push(`  file lines: ${revs.map((r) => `${r} ${cell(r, (x) => x.fileLines)}`).join(' | ')}`);
  const tern = revs.some((r) => per[r] && per[r].ternaries.length);
  if (tern) rows.push(`  nested ternaries: ${revs.map((r) => `${r} ${cell(r, (x) => x.ternaries.length + (x.ternaries.length ? ` @${x.ternaries.join(',')}` : ''))}`).join(' | ')}`);
  const names = new Set();
  for (const r of revs) if (per[r]) per[r].fns.filter(overFn).forEach((f) => names.add(f.name));
  for (const name of names) {
    const fmt = (r) => { if (!per[r]) return 'absent'; const f = per[r].fns.find((x) => x.name === name && x.kind === 'function'); return f ? `${f.eff}/${f.depth}@${f.line}` : '-'; };
    rows.push(`  fn ${name}: ${revs.map((r) => `${r} ${fmt(r)}`).join(' | ')}`);
  }
  finalViolations += (m.fileLines > 250 ? 1 : 0) + m.ternaries.length + m.fns.filter(overFn).length;
  if (rows.length) console.log(`${file}\n${rows.join('\n')}`);
}
console.log(`violations at ${last} (file > 250, function > 40 effective lines or nesting > 3, nested ternaries): ${finalViolations}`);

// Nested ternaries that sit on a line the range adds or changes (meaningful when the last revision is the
// range's end, or WORKTREE with a two-dot range).
const changedLines = (file) => {
  const out = new Set();
  for (const m of git(['diff', '-U0', range, '--', file]).matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = Number(m[1]); const count = m[2] === undefined ? 1 : Number(m[2]);
    for (let l = start; l < start + count; l++) out.add(l);
  }
  return out;
};
const onChanged = report.flatMap(({ file, per }) => (per[last] ? per[last].ternaries.filter((l) => changedLines(file).has(l)).map((l) => `${file}:${l}`) : []));
console.log(`nested ternaries at ${last} on lines the range adds or changes: ${onChanged.length}${onChanged.length ? ` (${onChanged.join(', ')})` : ''}`);
