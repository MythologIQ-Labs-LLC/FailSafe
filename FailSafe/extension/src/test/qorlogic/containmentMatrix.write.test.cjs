/**
 * #463 PR-2 T2.21 (LD18), write sites through the install flow: S1 backup
 * directory, S2 backup file and source, S3 install destination, S4 receipt,
 * at planning and planted at (6a), the S3/S4-post cells, and the onAfterMkdir
 * rows. Each cell expects its RC line's exact code, zero spawns and, at
 * planning, zero evaluations with the workspace and outside trees unchanged.
 * Skips (recorded): symlink cells on win32 without the symlink privilege
 * (EPERM); (d), (g), (j), (o) without a volume name, 8.3 name or fsutil.
 * Runs after `npm run compile`: node --test src/test/qorlogic/containmentMatrix.write.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./containmentFixtures.cjs');

after(F.cleanup);
const { V, DEST: [D1], RECEIPT: RP } = F;
const FOLD = { [F.K]: 'k', [F.A]: 'Å', [F.O]: 'Ω' };
const errorOf = (r) => r.error ?? r.failures?.[0]?.error;
const at = (rel) => (f) => F.join(f.ws, rel);
const ensure = (rel) => (f) => { fs.mkdirSync(F.join(f.ws, rel), { recursive: true }); return F.join(f.ws, rel); };
const BK = 'skill-backup-refused:'; const IN = 'skill-install-refused:';

/** One planning or (6a) cell through installHost. `where(f)` gives the vector's path; `v` is a V key. */
function cell(id, o) {
  test(`T2.21 ${id}`, { skip: o.win && !F.WIN && 'win32 only' }, async (t) => {
    const f = F.mkWs({ receipt: o.fx === 'R', cs: o.v === 'o', noClaude: o.noClaude, anc: o.anc });
    if (o.prep) o.prep(f);
    let skip; let outsideAfterPlant;
    const plant = () => { skip = V[o.v](f, o.where(f), o.ch); outsideAfterPlant = F.tree(f.out); };
    const gate = o.at6a ? F.fakeGate(undefined, (i, a) => { if (outsideAfterPlant === undefined && a.targetPath.includes(`${path.sep}.claude${path.sep}`)) plant(); }) : F.fakeGate();
    if (!o.at6a) plant();
    if (skip) return t.skip(skip);
    const before = F.tree(f.t);
    const ws = o.variantRoot ? F.caseVariant(f.ws) : f.ws;
    const { ing, run } = F.ingestor(ws, { gate, rt: o.rt && o.rt(), seams: o.seams && o.seams(f) });
    const r = await ing.installHost('claude', 'repo');
    if (o.at6a && skip) return t.skip(skip);
    const want = typeof o.code === 'function' ? o.code(f) : o.code;
    if (want instanceof RegExp) assert.match(String(errorOf(r)), want); else assert.equal(errorOf(r), want);
    assert.equal(run.calls.length, 0, 'zero spawns');
    if (o.at6a) return assert.equal(F.tree(f.out), outsideAfterPlant, 'the outside tree is unchanged after the plant');
    if (o.seams) return assert.ok(!/ [0-9a-f]{64}$/m.test(F.tree(f.out)), 'nothing written outside');
    assert.equal(gate.actions.length, 0, 'zero evaluations');
    assert.equal(F.tree(f.t), before, 'the workspace and outside trees are unchanged');
  });
}

// S1 backup directory (FX-R): RC19 (b), (c), (e), (i); RC20 (d), (g), (j); RC21 (o).
const S1 = ensure('.failsafe/backups'); const S1top = ensure('.failsafe');
cell('S1 (b) RC19', { fx: 'R', v: 'b', where: S1, code: `${BK}backup-dir-linked` });
cell('S1 (c) RC19', { fx: 'R', v: 'c', where: S1, code: `${BK}backup-dir-linked` });
cell('S1 (e) junction RC19', { fx: 'R', v: 'e', where: S1, code: `${BK}backup-dir-linked` });
cell('S1 (i) RC19', { fx: 'R', v: 'c', where: S1, variantRoot: true, code: `${BK}backup-dir-linked`, win: true });
for (const v of ['d', 'g', 'j']) cell(`S1 (${v}) RC20`, { fx: 'R', v, where: S1top, code: `${BK}backup-dir-redirected`, win: true });
cell('S1 (o) RC21', { fx: 'R', v: 'o', where: S1top, code: /^skill-backup-refused:case-mismatch:\.failsafe\/backups\/qor-skills\/claude\/[^:]+:\.FAILSAFE$/, win: true });

// S2 source (FX-R): RC10 (b), (c), (e), (i) at .claude/skills; RC11 (a), dir, (e) file; RC12 (d), (g), (j); RC13 (f); RC15 (o).
const SK = at('.claude/skills');
for (const v of ['b', 'c', 'e']) cell(`S2 source (${v}) RC10`, { fx: 'R', v, where: SK, code: `${BK}source-parent-linked:${D1}` });
cell('S2 source (i) RC10', { fx: 'R', v: 'c', where: SK, variantRoot: true, code: `${BK}source-parent-linked:${D1}`, win: true });
for (const v of ['a', 'dir', 'ef']) cell(`S2 source (${v}) RC11`, { fx: 'R', v, where: at(D1), code: `${BK}not-a-regular-file` });
for (const v of ['d', 'g', 'j']) cell(`S2 source (${v}) RC12`, { fx: 'R', v, where: SK, code: `${BK}outside-host-root`, win: true });
cell('S2 source (f) RC13', { fx: 'R', v: 'f', where: at(D1), code: `${BK}source-hardlinked` });
cell('S2 source (o) RC15', { fx: 'R', v: 'o', where: SK, code: `${BK}case-mismatch:${D1}:.claude/SKILLS/qor-plan/SKILL.md`, win: true });

// S3 install destination at planning (FX-0): RC29, RC30, RC31, RC32, RC33.
for (const v of ['b', 'c', 'e']) cell(`S3 (${v}) RC29`, { fx: '0', v, where: SK, code: `${IN}destination-parent-linked:${D1}` });
cell('S3 (i) RC29', { fx: '0', v: 'c', where: SK, variantRoot: true, code: `${IN}destination-parent-linked:${D1}`, win: true });
const D1file = (f) => { F.write(F.join(f.ws, D1), 'existing'); return F.join(f.ws, D1); };
for (const v of ['a', 'dir', 'ef']) cell(`S3 (${v}) RC30`, { fx: '0', v, where: D1file, code: `${IN}destination-not-a-file:${D1}` });
cell('S3 (f) RC31', { fx: '0', v: 'f', where: D1file, code: `${IN}destination-hardlinked:${D1}` });
for (const v of ['d', 'g', 'j']) cell(`S3 (${v}) RC32`, { fx: '0', v, where: SK, code: `${IN}destination-redirected:${D1}`, win: true });
cell('S3 (o) RC33', { fx: '0', v: 'o', where: SK, code: `${IN}case-mismatch:${D1}:.claude/SKILLS`, win: true });
cell('S3 (r) RC33', { fx: '0', noClaude: true, v: 'dir', where: (f) => { F.write(F.join(f.ws, '.Claude/skills/qor-plan/SKILL.md'), 'user'); return F.join(f.ws, '.Claude/unused'); }, prep: (f) => fs.mkdirSync(F.join(f.ws, '.Claude/unused'), { recursive: true }), code: `${IN}case-mismatch:${D1}:.Claude/skills/qor-plan/SKILL.md`, win: true });

// S4 receipt at planning (FX-R): RC3-RC7 from S2-receipt; (e) junction RC29 (the receipt is absent through a dangling .claude).
const CL = at('.claude');
for (const v of ['b', 'c']) cell(`S4 (${v}) RC5`, { fx: 'R', v, where: CL, code: `${BK}receipt-parent-linked:${RP}` });
cell('S4 (i) RC5', { fx: 'R', v: 'c', where: CL, variantRoot: true, code: `${BK}receipt-parent-linked:${RP}`, win: true });
for (const v of ['d', 'g', 'j']) cell(`S4 (${v}) RC6`, { fx: 'R', v, where: CL, code: `${BK}receipt-redirected:${RP}`, win: true });
cell('S4 (e) junction RC29', { fx: 'R', v: 'e', where: CL, code: `${IN}destination-parent-linked:${D1}` });
for (const v of ['a', 'dir', 'ef']) cell(`S4 (${v}) RC4`, { fx: 'R', v, where: at(RP), code: `${BK}receipt-not-a-file:${RP}` });
cell('S4 (f) RC3', { fx: 'R', v: 'f', where: at(RP), code: `${BK}receipt-hardlinked:${RP}` });
cell('S4 (o) RC7', { fx: 'R', v: 'o', where: CL, code: `${BK}receipt-case-mismatch:${RP}:.CLAUDE/.qorlogic-installed.json`, win: true });
cell('S4 (r) RC7', { fx: 'R', v: 'dir', where: (f) => { fs.renameSync(F.join(f.ws, '.claude'), F.join(f.ws, '.tmpc')); fs.renameSync(F.join(f.ws, '.tmpc'), F.join(f.ws, '.Claude')); return F.join(f.ws, '.Claude/unused'); }, code: `${BK}receipt-case-mismatch:${RP}:.Claude/.qorlogic-installed.json`, win: true });

// S3 and S4 planted at (6a) by the gate during an install evaluation (FX-0): RC38-RC42.
for (const v of ['b', 'c', 'e']) cell(`S3 (${v}) (6a) RC38`, { fx: '0', at6a: true, v, where: SK, code: `${IN}destination-parent-linked:${D1}` });
cell('S3 (i) (6a) RC38', { fx: '0', at6a: true, v: 'c', where: SK, variantRoot: true, code: `${IN}destination-parent-linked:${D1}`, win: true });
cell('S3 (dir) (6a) RC39', { fx: '0', at6a: true, v: 'dir', where: at(D1), code: `${IN}destination-not-a-file:${D1}` });
cell('S4 (dir) (6a) RC39', { fx: '0', at6a: true, v: 'dir', where: at(RP), code: `${IN}destination-not-a-file:${RP}` });
for (const v of ['d', 'g', 'j']) cell(`S3 (${v}) (6a) RC40`, { fx: '0', at6a: true, v, where: SK, code: `${IN}destination-redirected:${D1}`, win: true });
for (const v of ['c', 'd']) cell(`S4 (${v}) (6a) at .claude cites S3 (${v === 'c' ? 'RC38' : 'RC40'})`, { fx: '0', at6a: true, v, where: CL, code: `${IN}destination-${v === 'c' ? 'parent-linked' : 'redirected'}:${D1}`, win: v === 'd' });
cell('S3 (o) (6a) RC42', { fx: '0', at6a: true, v: 'o', where: SK, code: `${IN}case-mismatch:${D1}:.claude/SKILLS`, win: true });
// File cells at (6a): the gate plants at a destination absent at planning (RC39 (a), (e) file; RC41 (f)).
for (const v of ['a', 'ef']) cell(`S3 (${v}) (6a) RC39`, { fx: '0', at6a: true, v, where: D1file, code: `${IN}destination-not-a-file:${D1}` });
cell('S3 (f) (6a) RC41', { fx: '0', at6a: true, v: 'f', where: D1file, code: `${IN}destination-hardlinked:${D1}` });
// S4 at (6a): chain cells planted at .claude cite the S3 (6a) lines with <d1>; file cells at <receipt> (RC39, RC41).
const RPfile = (f) => { F.write(F.join(f.ws, RP), 'planted'); return F.join(f.ws, RP); };
for (const v of ['b', 'e']) cell(`S4 (${v}) (6a) at .claude cites S3 (RC38)`, { fx: '0', at6a: true, v, where: CL, code: `${IN}destination-parent-linked:${D1}` });
cell('S4 (i) (6a) at .claude cites S3 (RC38)', { fx: '0', at6a: true, v: 'c', where: CL, variantRoot: true, code: `${IN}destination-parent-linked:${D1}`, win: true });
for (const v of ['g', 'j']) cell(`S4 (${v}) (6a) at .claude cites S3 (RC40)`, { fx: '0', at6a: true, v, where: CL, code: `${IN}destination-redirected:${D1}`, win: true });
cell('S4 (o) (6a) at .claude cites S3 (RC42)', { fx: '0', at6a: true, v: 'o', where: CL, code: `${IN}case-mismatch:${D1}:.CLAUDE/skills`, win: true });
for (const v of ['a', 'ef']) cell(`S4 (${v}) (6a) RC39`, { fx: '0', at6a: true, v, where: RPfile, code: `${IN}destination-not-a-file:${RP}` });
cell('S4 (f) (6a) RC41', { fx: '0', at6a: true, v: 'f', where: RPfile, code: `${IN}destination-hardlinked:${RP}` });
// A dangling junction at the destination file path (no privilege): lstat sees a link where existsSync sees nothing (RC30).
cell('S3 (e) dangling junction at the destination RC30', { fx: '0', v: 'ej', where: D1file, code: `${IN}destination-not-a-file:${D1}` });

// onAfterMkdir rows (FX-R, a backup is planned): the post-mkdir re-check refuses a junction planted in a level just created (RC19).
const plantAt = (f, suffix) => (dir) => { if (dir.endsWith(suffix)) { const o = path.join(f.out, `mk${Math.random().toString(36).slice(2)}`); fs.mkdirSync(o); F.swap(dir, (x) => F.junction(o, x)); } };
for (const [label, suffix] of [['S1 timestamp dir', /-\d{3}Z$/], ['S1 intermediate level', `${path.sep}backups`], ['S2 nested level', `${path.sep}qor-plan`]]) {
  cell(`${label} onAfterMkdir RC19`, { fx: 'R', v: 'dir', where: ensure('.unused'), seams: (f) => ({ onAfterMkdir: (d) => { if (typeof suffix === 'string' ? d.endsWith(suffix) : suffix.test(d)) plantAt(f, '')(d); } }), code: `${BK}backup-dir-linked` });
}

// (j spelled) at S2 source for K, A, O (RC12), (k)-(m) at S2 source (RC14), (n) at S2 source (RC12).
const listed = (paths) => (f) => { fs.writeFileSync(F.join(f.ws, RP), JSON.stringify({ files: paths(f).map((p) => ({ path: p, sha256: F.sha(Buffer.from(`old ${D1}`)) })) })); return F.join(f.ws, '.unused'); };
for (const ch of [F.K, F.A, F.O]) {
  cell(`S2 source (j spelled ${ch}) RC12`, { fx: 'R', anc: `des${FOLD[ch]}`, v: 'dir', prep: ensure('.unused'), where: listed((f) => { const sib = F.sibling(f, ch); fs.cpSync(f.ws, sib, { recursive: true }); return [F.join(sib, D1)]; }), code: `${BK}outside-host-root`, win: true });
}
for (const [name, vec] of Object.entries(F.UNSAFE)) {
  cell(`S2 source (${vec}) "${name}" RC14`, { fx: 'R', v: 'dir', prep: ensure('.unused'), where: listed((f) => [`${path.join(f.ws, '.claude', 'skills', name)}${path.sep}SKILL.md`]), code: /^skill-backup-refused:unsafe-name:/, win: true });
}
cell('S2 source (n) RC12', { fx: 'R', v: 'dir', prep: (f) => { ensure('.unused')(f); F.write(F.join(f.ws, 'src/x'), `old ${D1}`); }, where: listed((f) => [F.join(f.ws, 'src/x')]), code: `${BK}outside-host-root` });

/** A post-install cell (FX-0): the fake run writes, then `list`/`after` shape the receipt; expects the host's failure code. */
function post(id, o) {
  test(`T2.21 ${id}`, { skip: o.win && !F.WIN && 'win32 only' }, async (t) => {
    const f = F.mkWs({ anc: o.anc });
    const skip = o.prep && o.prep(f);
    if (skip) return t.skip(skip);
    const { ing } = F.ingestor(f.ws, { rt: o.rt && o.rt(), run: F.fakeRun({ list: o.list && ((ws, files) => o.list(f, files)), after: o.after && ((ws) => o.after(f)) }) });
    try { assert.equal(errorOf(await ing.installHost('claude', 'repo')), typeof o.code === 'function' ? o.code(f) : o.code); } finally { if (o.done) o.done(f); }
  });
}
post('S4-post (f) RC50', { after: (f) => fs.linkSync(F.join(f.ws, RP), path.join(f.out, 'receipt-alias.json')), code: `skill-install-hardlinked-write:${RP}` });
for (const ch of [F.K, F.A, F.O]) {
  const sp = (f) => F.join(F.sibling(f, ch), D1);
  post(`S3-post (j spelled ${ch}) RC51`, { anc: `des${FOLD[ch]}`, win: true, list: (f, files) => { fs.cpSync(f.ws, F.sibling(f, ch), { recursive: true }); return [{ path: sp(f), sha256: files[0].sha256 }, files[1]]; }, code: (f) => `skill-install-redirected-write:${sp(f).replace(/\\/g, '/')}` });
}

