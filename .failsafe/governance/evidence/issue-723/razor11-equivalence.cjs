#!/usr/bin/env node
// plan-723 iteration 11: behaviour-equivalence evidence for the production Razor remediation.
// Run from the repository root after `tsc -p FailSafe/extension` has compiled the candidate to out/.
//
//   node razor11-equivalence.cjs [--base df5c8021] [--print]
//
// X1 (nested ternaries, differential): each removed nested-ternary expression is read from the base
//    revision's blob (located by its exact source text, so the line number is not trusted), compiled
//    as a JavaScript function of its free variables, and evaluated beside the compiled replacement
//    from out/ over an enumerated input domain. Every result must be identical (Object.is).
// X2 (moved production code): over every production file the working tree changes relative to the
//    base, the normalized code lines removed (trimmed; blank and comment-only lines dropped) are
//    compared, as multisets, with the normalized code lines added. The lines only on one side are
//    the complete set of code differences; they are printed with --print and their SHA-256 is
//    reported, so the plan can pin the exact difference set.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt; };
const BASE = arg('--base', 'df5c8021');
const OUT = path.resolve('FailSafe/extension/out');
const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 26 });
const blob = (file) => git(['show', `${BASE}:${file}`]).replace(/\r\n/g, '\n');
let failures = 0;

/** The trimmed line of the base blob that contains `marker` (exactly one such line). */
function baseLine(file, marker) {
  const hits = blob(file).split('\n').filter((l) => l.includes(marker));
  if (hits.length !== 1) throw new Error(`X1: ${file} at ${BASE} has ${hits.length} lines containing ${marker}`);
  return hits[0].trim();
}
/**
 * Compile the base revision's own code: `prelude` lines verbatim, then the final line's right-hand side
 * (the text after the first ` = `, without the trailing `;`) as the return value. No hand-written copy.
 */
function oldFunction(file, params, preludeMarkers, finalMarker) {
  const prelude = preludeMarkers.map((m) => baseLine(file, m));
  const last = baseLine(file, finalMarker);
  const rhs = last.slice(last.indexOf(' = ') + 3).replace(/;$/, '');
  // eslint-disable-next-line no-new-func
  return { fn: new Function(...params, [...prelude, `return ${rhs};`].join('\n')), source: [...prelude, last] };
}

function x1() {
  const SRC = 'FailSafe/extension/src/';
  const cases = [];
  // T1 governedCommit.ts readBeforeCommit
  {
    const FULL_NAME = /^[0-9a-f]{40}([0-9a-f]{24})?$/;
    if (!blob(`${SRC}extension/governedCommit.ts`).includes('const FULL_NAME = /^[0-9a-f]{40}([0-9a-f]{24})?$/;')) throw new Error('X1 T1: FULL_NAME differs at the base');
    const { fn: old } = oldFunction(`${SRC}extension/governedCommit.ts`, ['pre', 'preName', 'FULL_NAME'],
      ['const unborn = pre.code === 1'], 'const head = pre.code === 0');
    const { headBeforeCommit } = require(path.join(OUT, 'extension/governedCommit.js'));
    const names = ['', 'abc1234', 'a'.repeat(40), 'A'.repeat(40), 'a'.repeat(41), 'b'.repeat(64), 'b'.repeat(63), ' '];
    for (const code of [0, 1, 2, 128, -1]) for (const stderr of ['', ' ', '\n', 'fatal: x']) for (const n of names) {
      cases.push(['T1', [code, stderr, n], old({ code, stderr }, n, FULL_NAME), headBeforeCommit({ code, stderr }, n)]);
    }
  }
  // T2 credentialGates.ts buildCredentialSnapshot
  {
    const { fn: old } = oldFunction(`${SRC}integrations/credentials/credentialGates.ts`, ['value'], [], 'snapshot[key] = value === true ?');
    const neu = (value) => value === true || (typeof value === 'string' && value.trim().length > 0);
    const src = fs.readFileSync(`${SRC}integrations/credentials/credentialGates.ts`, 'utf8');
    if (!src.includes("snapshot[key] = value === true || (typeof value === 'string' && value.trim().length > 0);")) {
      failures++; console.log('X1 T2: the replacement expression is not in the working tree');
    }
    for (const v of [true, false, '', ' ', '\t\n', 'x', ' y ', 'false', 0, 1, NaN, null, undefined, {}, [], ['x'], () => 1]) {
      cases.push(['T2', [typeof v === 'function' ? 'fn' : v], old(v), neu(v)]);
    }
  }
  // T3 pr-linkage-audit.ts auditPrLinkage
  {
    const { fn: old } = oldFunction(`${SRC}integrations/github-checks/pr-linkage-audit.ts`, ['findings'],
      ['const hasFail = findings.some(', 'const hasWarn = findings.some('], 'const conclusion: CheckConclusion = hasFail ?');
    const { linkageConclusion } = require(path.join(OUT, 'integrations/github-checks/pr-linkage-audit.js'));
    const sev = ['warn', 'fail', 'info', undefined];
    const lists = [[]];
    for (const a of sev) { lists.push([a]); for (const b of sev) { lists.push([a, b]); for (const c of sev) lists.push([a, b, c]); } }
    for (const l of lists) {
      const findings = l.map((severity) => ({ severity }));
      cases.push(['T3', [l.join('+')], old(findings), linkageConclusion(findings)]);
    }
  }
  // T4 shield-check-publish.ts publishVerifiedShieldCheck
  {
    const { fn: old } = oldFunction(`${SRC}integrations/github-checks/shield-check-publish.ts`, ['res'], [], 'const reason = res.status === undefined ?');
    const { refusalReason } = require(path.join(OUT, 'integrations/github-checks/shield-check-publish.js'));
    for (const s of [undefined, 0, 199, 200, 201, 202, 204, 302, 400, 401, 403, 404, 409, 422, 500, 502, -1]) {
      cases.push(['T4', [s], old({ status: s }), refusalReason(s)]);
    }
  }
  const byUnit = {};
  for (const [unit, input, a, b] of cases) {
    byUnit[unit] = byUnit[unit] || { n: 0, bad: 0 };
    byUnit[unit].n++;
    if (!Object.is(a, b)) { byUnit[unit].bad++; failures++; console.log(`X1 ${unit} differs for ${JSON.stringify(input)}: old ${String(a)} new ${String(b)}`); }
  }
  for (const [unit, r] of Object.entries(byUnit)) console.log(`X1 ${unit}: ${r.n} inputs, ${r.bad} differences`);
}

const isComment = (l) => l.startsWith('//') || l.startsWith('*') || l.startsWith('/*');
function x2() {
  const prod = (f) => /^FailSafe\/extension\/src\/(?!test\/).*\.ts$/.test(f);
  const changed = git(['diff', '--name-only', BASE, '--', 'FailSafe/extension/src']).split('\n').filter(Boolean).filter(prod);
  const added = git(['ls-files', '--others', '--exclude-standard', '--', 'FailSafe/extension/src']).split('\n').filter(Boolean).filter(prod);
  const removed = [], plus = [];
  for (const f of [...changed, ...added]) {
    const d = git(['diff', '--no-color', '-U0', ...(added.includes(f) ? ['--no-index', '/dev/null', f] : [BASE, '--', f])].filter(Boolean));
    for (const line of d.split('\n')) {
      if (line.startsWith('---') || line.startsWith('+++')) continue;
      const t = line.slice(1).replace(/\r$/, '').trim();
      if (!t || isComment(t)) continue;
      if (line.startsWith('-')) removed.push(t); else if (line.startsWith('+')) plus.push(t);
    }
  }
  const count = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const r = count(removed), a = count(plus);
  const onlyRemoved = [], onlyAdded = [];
  for (const [k, n] of r) for (let i = (a.get(k) || 0); i < n; i++) onlyRemoved.push(k);
  for (const [k, n] of a) for (let i = (r.get(k) || 0); i < n; i++) onlyAdded.push(k);
  const listing = [...onlyRemoved.sort().map((l) => `- ${l}`), ...onlyAdded.sort().map((l) => `+ ${l}`)].join('\n') + '\n';
  console.log(`X2 files: ${changed.length} changed, ${added.length} added; code lines removed ${removed.length}, added ${plus.length}; only removed ${onlyRemoved.length}, only added ${onlyAdded.length}`);
  console.log(`X2 difference-set sha256: ${crypto.createHash('sha256').update(listing).digest('hex')}`);
  if (process.argv.includes('--print')) process.stdout.write(listing);
}

x1();
x2();
console.log(failures ? `FAIL: ${failures}` : 'X1 and X2: pass (X2 difference set printed with --print; compare its hash with the plan)');
process.exit(failures ? 1 : 0);
