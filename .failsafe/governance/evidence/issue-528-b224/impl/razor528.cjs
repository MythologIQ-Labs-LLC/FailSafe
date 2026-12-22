// #528 B224 implement evidence (not product code): Section 4 Razor measurement.
// usage: node razor528.cjs <extRoot> <file>...   (files absolute or relative to the cwd)
// Prints per file: line count, max nesting (if/for/while/do/try/switch, reset per function),
// nested ternaries, and every function-like body over 40 lines. After razor703.cjs (#703).
'use strict';
const path = require('path');
const fs = require('fs');
const E = path.resolve(process.argv[2]);
const ts = require(path.join(E, 'node_modules', 'typescript'));
const NEST = new Set([ts.SyntaxKind.IfStatement, ts.SyntaxKind.ForStatement, ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.ForInStatement, ts.SyntaxKind.WhileStatement, ts.SyntaxKind.DoStatement, ts.SyntaxKind.TryStatement,
  ts.SyntaxKind.SwitchStatement]);
for (const f of process.argv.slice(3)) {
  const src = fs.readFileSync(f, 'utf8');
  const kind = f.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.ES2022, true, kind);
  const lines = src.split(/\r?\n/).length - (src.endsWith('\n') ? 1 : 0);
  const line = (p) => sf.getLineAndCharacterOfPosition(p).line + 1;
  let maxNest = 0; let nestAt = 0; let nested = 0; let maxFn = 0; let maxFnName = ''; const over = [];
  const nameOf = (n) => (n.name && n.name.getText()) ||
    (n.parent && ts.isCallExpression(n.parent) && n.parent.arguments[0] ? n.parent.arguments[0].getText().slice(0, 70) : '') ||
    (n.parent && n.parent.name ? n.parent.name.getText() : '<anon>');
  function walk(n, depth) {
    if (ts.isFunctionLike(n) && n.body) {
      const len = line(n.end) - line(n.getStart()) + 1;
      if (len > maxFn) { maxFn = len; maxFnName = nameOf(n); }
      if (len > 40) over.push(`${line(n.getStart())}: ${len} lines ${nameOf(n)}`);
      depth = 0;
    }
    if (NEST.has(n.kind)) { depth++; if (depth > maxNest) { maxNest = depth; nestAt = line(n.getStart()); } }
    if (ts.isConditionalExpression(n) && (ts.isConditionalExpression(n.whenTrue) || ts.isConditionalExpression(n.whenFalse))) nested++;
    ts.forEachChild(n, (c) => walk(c, depth));
  }
  walk(sf, 0);
  console.log(`${path.basename(f)}: ${lines} lines; longest function ${maxFn} (${maxFnName}); max nesting ${maxNest} (line ${nestAt}); nested ternaries ${nested}`);
  for (const o of over) console.log(`   OVER40 ${o}`);
}
