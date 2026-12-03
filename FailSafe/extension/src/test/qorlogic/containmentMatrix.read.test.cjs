/**
 * #463 PR-2 T2.21 (LD18), restore and read sites: S5 restore destination and
 * S6 backup chain (FX-B through plan, authorize, restore), the receipt
 * verifier rows, the positive controls (s), (p1)-(p4), (q1), (q1a), (q2), the
 * prior-session rows (q1b), (q3), (t), (t2), (t3), and the primitive's unit
 * rows (one per reason). S7 lives in substrate/secretScannerOutput.test.cjs.
 * Runs after `npm run compile`: node --test src/test/qorlogic/containmentMatrix.read.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./containmentFixtures.cjs');

after(F.cleanup);
const { V, DEST: [D1, D2], RECEIPT: RP } = F;
const FOLD = { [F.K]: 'k', [F.A]: 'Å', [F.O]: 'Ω' };
const RS = 'skill-restore-refused:';
const OTHER = '.claude/skills/other/SKILL.md';
const rtOther = () => F.mkRuntime([...F.MAN, 'skills/other/SKILL.md']);
const lib = () => ({ ...F.req('qorlogic', 'skillBackups.js'), ...F.req('qorlogic', 'skillBackupPlan.js'), ...F.req('qorlogic', 'writeAuthorization.js'), ...F.req('qorlogic', 'qorHostReceiptVerify.js'), ...F.req('qorlogic', 'containment.js') });

/** FX-B: FX-R reinstalled under an all-ALLOW gate, so a verified backup of the old files exists. */
async function fxB(o = {}) {
  const f = F.mkWs({ receipt: true, cs: o.cs });
  const r = await F.ingestor(f.ws).ing.installHost('claude', 'repo');
  assert.equal(r.ok, true, JSON.stringify(r));
  f.dir = lib().newestBackup(f.ws, 'claude').dir;
  return f;
}
/** The restore command's sequence after its confirmation: plan, authorize, restore exactly the authorized set. */
async function restore(ws, dir, gate = F.fakeGate(), opts = {}) {
  const { planRestore, authorizeWrites, restoreBackup } = lib();
  const plan = planRestore(ws, 'claude', dir);
  if (!plan.ok) return { r: plan, gate };
  const auth = await authorizeWrites(gate, 'skill-restore', plan.destinations, () => 'now');
  return { r: auth.ok ? restoreBackup(ws, 'claude', dir, { ...opts, authorized: auth.authorized }) : auth, gate };
}

/** One S5/S6 cell on FX-B: the vector at `where(f)`, then restore; zero evaluations and both trees unchanged. */
function rcell(id, o) {
  test(`T2.21 ${id}`, { skip: o.win && !F.WIN && 'win32 only' }, async (t) => {
    const f = await fxB({ cs: o.v === 'o' });
    const skip = V[o.v](f, o.where(f), o.ch);
    if (skip) return t.skip(skip);
    const before = F.tree(f.t);
    const { r, gate } = await restore(o.variantRoot ? F.caseVariant(f.ws) : f.ws, o.variantRoot ? F.caseVariant(f.ws) + f.dir.slice(f.ws.length) : f.dir);
    if (o.code instanceof RegExp) assert.match(String(r.error), o.code); else assert.equal(r.error, o.code);
    assert.equal(gate.actions.length, 0, 'zero evaluations');
    assert.equal(F.tree(f.t), before, 'the workspace and outside trees are unchanged');
  });
}
const at = (rel) => (f) => F.join(f.ws, rel);
const stored = (f) => path.join(f.dir, ...F.MAN[0].split('/'));
// S5 restore destination: RC68 (b), (c), (e), (i); RC69 (a), dir, (e) file; RC70 (d), (g), (j); RC71 (f); RC67 (o), (r).
for (const v of ['b', 'c', 'e']) rcell(`S5 (${v}) RC68`, { v, where: at('.claude/skills'), code: `${RS}destination-parent-linked` });
rcell('S5 (i) RC68', { v: 'c', where: at('.claude/skills'), variantRoot: true, code: `${RS}destination-parent-linked`, win: true });
for (const v of ['a', 'dir', 'ef']) rcell(`S5 (${v}) RC69`, { v, where: at(D1), code: `${RS}destination-not-a-file` });
for (const v of ['d', 'g', 'j']) rcell(`S5 (${v}) RC70`, { v, where: at('.claude/skills'), code: `${RS}destination-outside-host-root`, win: true });
rcell('S5 (f) RC71', { v: 'f', where: at(D1), code: `${RS}destination-hardlinked` });
rcell('S5 (o) RC67', { v: 'o', where: at('.claude'), code: `${RS}case-mismatch:${F.MAN[0]}:.CLAUDE/${F.MAN[0]}`, win: true });
rcell('S5 (r) RC67', { v: 'dir', where: (f) => { fs.renameSync(at('.claude')(f), at('.tmpc')(f)); fs.renameSync(at('.tmpc')(f), at('.Claude')(f)); return at('.unused')(f); }, code: `${RS}case-mismatch:${F.MAN[0]}:.Claude/${F.MAN[0]}`, win: true });
// S6 backup chain: RC62 (b), (c), (i); RC63 (d), (g), (j); RC64 (a), dir, (e) file; RC65 (f); RC67 (o).
for (const v of ['b', 'c']) rcell(`S6 (${v}) RC62`, { v, where: at('.failsafe/backups'), code: `${RS}backup-dir-linked` });
rcell('S6 (i) RC62', { v: 'c', where: at('.failsafe/backups'), variantRoot: true, code: `${RS}backup-dir-linked`, win: true });
for (const v of ['d', 'g', 'j']) rcell(`S6 (${v}) RC63`, { v, where: at('.failsafe'), code: `${RS}backup-dir-redirected`, win: true });
for (const v of ['a', 'dir', 'ef']) rcell(`S6 (${v}) RC64`, { v, where: stored, code: `${RS}stored-not-a-file` });
rcell('S6 (f) RC65', { v: 'f', where: (f) => { const p = stored(f); fs.writeFileSync(path.join(f.out, 'keep.md'), fs.readFileSync(p)); return p; }, code: `${RS}stored-hardlinked` });
rcell('S6 (o) RC67', { v: 'o', where: at('.failsafe'), code: /^skill-restore-refused:case-mismatch:\.failsafe\/backups\/qor-skills\/claude\/[^:]+:\.FAILSAFE\/backups\//, win: true });
// (k)-(m) at S5 and S6: a planted backup.json rel refuses unsafe-name at S6 step (1b) (RC66).
for (const [name, vec] of Object.entries(F.UNSAFE)) {
  rcell(`S5/S6 (${vec}) "${name}" RC66`, { v: 'dir', win: true, code: `${RS}unsafe-name:skills/${name}/SKILL.md`, where: (f) => {
    const m = JSON.parse(fs.readFileSync(path.join(f.dir, 'backup.json'), 'utf8'));
    m.files[0].rel = `skills/${name}/SKILL.md`;
    m.manifestSha256 = F.sha(Buffer.from(JSON.stringify(m.files.map((x) => ({ rel: x.rel, size: x.size, sha256: x.sha256 })))));
    fs.writeFileSync(path.join(f.dir, 'backup.json'), JSON.stringify(m)); return at('.unused')(f);
  } });
}

test('T2.21 S5 onAfterMkdir: a junction planted in a level restore just created refuses with nothing written through it (RC68)', async () => {
  const f = await fxB();
  fs.rmSync(F.join(f.ws, '.claude/skills/qor-audit'), { recursive: true });
  const o = path.join(f.out, 'planted'); fs.mkdirSync(o);
  const onAfterMkdir = (d) => { if (d.endsWith(`${path.sep}qor-audit`)) F.swap(d, (x) => F.junction(o, x)); };
  const { r } = await restore(f.ws, f.dir, F.fakeGate(), { onAfterMkdir });
  assert.equal(r.error, `${RS}destination-parent-linked`);
  assert.deepEqual(fs.readdirSync(o), [], 'nothing written through the planted junction');
});

/** FX-B0 (C6): FX-B with the host base `.claude` removed after the backup; `o` an empty outside folder, `m` the backup manifest. */
async function fxB0() {
  const f = await fxB(); fs.rmSync(F.join(f.ws, '.claude'), { recursive: true });
  f.o = path.join(f.out, 'hb'); fs.mkdirSync(f.o); f.m = JSON.parse(fs.readFileSync(path.join(f.dir, 'backup.json'), 'utf8'));
  return f;
}
test('T2.21 S5 (hb1) a deleted host base is created from the workspace root and every file is restored (RC68, C6)', async () => {
  const f = await fxB0(); const { r, gate } = await restore(f.ws, f.dir);
  assert.deepEqual(r, { ok: true, restored: f.m.files.length }); assert.equal(gate.actions.length, f.m.files.length, 'one evaluation per destination');
  for (const e of f.m.files) assert.equal(F.sha(fs.readFileSync(F.join(f.ws, `.claude/${e.rel}`))), e.sha256, e.rel);
});
const HB = { hb2: ['a junction', (f) => (x) => F.junction(f.o, x)], hb3: ['a regular file', () => (x) => fs.writeFileSync(x, 'x')] };
for (const [id, [what, plant]] of Object.entries(HB)) {
  test(`T2.21 S5 (${id}) onAfterMkdir: the host base level restore just created, replaced by ${what}, refuses (RC68, C6)`, async () => {
    const f = await fxB0(); const onAfterMkdir = (d) => { if (d === path.join(f.ws, '.claude')) F.swap(d, plant(f)); };
    const { r } = await restore(f.ws, f.dir, F.fakeGate(), { onAfterMkdir });
    assert.equal(r.error, `${RS}destination-parent-linked`); assert.deepEqual(fs.readdirSync(f.o), [], 'nothing created through the host base');
  });
}
test('T2.21 S5 (hb4) a junction planted at the absent host base after authorization refuses at re-verification (RC68, C6)', async () => {
  const f = await fxB0(); const { planRestore, authorizeWrites, restoreBackup } = lib();
  const auth = await authorizeWrites(F.fakeGate(), 'skill-restore', planRestore(f.ws, 'claude', f.dir).destinations, () => 'now');
  F.junction(f.o, F.join(f.ws, '.claude'));
  assert.equal(restoreBackup(f.ws, 'claude', f.dir, { authorized: auth.authorized }).error, `${RS}destination-parent-linked`); assert.deepEqual(fs.readdirSync(f.o), []);
});
for (const v of ['b', 'c', 'e']) rcell(`S5 (hb5 ${v}) RC68 at the host base itself`, { v, where: at('.claude'), code: `${RS}destination-parent-linked` });

/** A receipt listing `entries` (absolute strings) with the digests of the in-root counterparts (N96). */
const receiptOf = (f, entries) => fs.writeFileSync(F.join(f.ws, RP), JSON.stringify({ files: entries.map(([p, rel]) => ({ path: p, sha256: F.sha(fs.readFileSync(F.join(f.ws, rel))) })) }));
const verifies = (f) => lib().verifyHostInstallReceipt(f.ws, 'claude');
const planned = (f) => lib().planBackup(f.ws, 'claude');

test('T2.21 receipt verifier (j spelled) K, A, O and (n) refuse install-receipt-integrity-failed (RC47)', { skip: !F.WIN && 'win32 only' }, () => {
  for (const ch of [F.K, F.A, F.O]) {
    const f = F.mkWs({ receipt: true, anc: `des${FOLD[ch]}` }); const sib = F.sibling(f, ch); fs.cpSync(f.ws, sib, { recursive: true });
    receiptOf(f, [[F.join(sib, D1), D1]]);
    assert.deepEqual(verifies(f), { ok: false, error: 'install-receipt-integrity-failed' }, ch);
  }
  const g = F.mkWs({ receipt: true }); F.write(F.join(g.ws, 'src/x'), `old ${D1}`); receiptOf(g, [[F.join(g.ws, 'src/x'), 'src/x']]);
  assert.deepEqual(verifies(g), { ok: false, error: 'install-receipt-integrity-failed' });
});

/** Runs the whole operation (backup, install, restore) on FX-R opened as `spell(f)`; every evaluated path is in that spelling. */
async function whole(f, ws, rt) {
  const gate = F.fakeGate();
  const r = await F.ingestor(ws, { gate, rt }).ing.installHost('claude', 'repo');
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.ok(gate.actions.every((a) => a.targetPath.startsWith(ws + path.sep)), 'evaluated in the raw root spelling');
  assert.equal(fs.readFileSync(F.join(f.ws, D1), 'utf8'), `new ${D1}`, 'the bytes are in the canonical tree');
  const { r: rr, gate: rg } = await restore(ws, lib().newestBackup(ws, 'claude').dir);
  assert.equal(rr.ok, true, JSON.stringify(rr));
  assert.ok(rg.actions.every((a) => a.targetPath.startsWith(ws + path.sep)));
  assert.equal(fs.readFileSync(F.join(f.ws, D1), 'utf8'), `old ${D1}`);
}
const positive = (id, spell, o = {}) => test(`T2.21 positive ${id}`, { skip: o.win && !F.WIN && 'win32 only' }, async (t) => {
  const f = F.mkWs({ receipt: true }); let L;
  const ws = spell(f, (l) => { L = l; });
  if (!ws) return t.skip('creation refused (no short name, no free letter or subst failing)');
  try { if (o.before) o.before(f); await whole(f, ws); } finally { if (L) F.substOff(L); }
});
positive('(s) standard layout', (f) => f.ws);
positive('(p1) root through an ASCII case variant', (f) => F.caseVariant(f.ws), { win: true });
positive('(p2) root through a junction', (f) => { const j = path.join(f.t, 'jroot'); F.junction(f.ws, j); return j; }, { win: true });
positive('(p3) root through its 8.3 alias', (f) => F.shortName(f.ws), { win: true });
positive('(p4) root through a subst letter', (f, keep) => { const L = F.substOn(path.dirname(f.ws)); keep(L); return L && `${L}:\\ws`; }, { win: true });
positive('(q1) a prior-session receipt in an ASCII case variant of the root', (f) => f.ws, { win: true, before: (f) => receiptOf(f, F.DEST.map((d) => [F.join(F.caseVariant(f.ws), d), d])) });
positive('(q2) a prior-session receipt under a junction spelling', (f) => f.ws, { win: true, before: (f) => { const j = path.join(f.t, 'jroot'); F.junction(f.ws, j); receiptOf(f, F.DEST.map((d) => [F.join(j, d), d])); assert.equal(verifies(f).ok, true); } });

test('T2.21 (q1a) a case-variant receipt entry naming an absent file is skipped and the backup proceeds', { skip: !F.WIN && 'win32 only' }, () => {
  const f = F.mkWs({ receipt: true }); const ghost = F.join(F.caseVariant(f.ws), '.claude/skills/ghost/SKILL.md');
  const rec = JSON.parse(fs.readFileSync(F.join(f.ws, RP), 'utf8')); rec.files.push({ path: ghost, sha256: '0'.repeat(64) }); fs.writeFileSync(F.join(f.ws, RP), JSON.stringify(rec));
  const p = planned(f);
  assert.equal(p.ok, true, p.error); assert.deepEqual(p.skipped, [ghost]); assert.equal(p.plan.files.length, 3);
});

test('T2.21 (q1b) at S3/S4-post: a case-variant entry naming an absent file fails skill-install-missing-write (RC53)', { skip: !F.WIN && 'win32 only' }, async () => {
  const f = F.mkWs();
  const run = F.fakeRun({ list: (ws, files) => [...files, { path: F.join(F.caseVariant(ws), '.claude/skills/ghost/SKILL.md'), sha256: '0'.repeat(64) }] });
  assert.equal((await F.ingestor(f.ws, { run }).ing.installHost('claude', 'repo')).error, 'skill-install-missing-write:.claude/skills/ghost/SKILL.md');
});

/** Prior-session rows: `entry(f, L)` builds the receipt entry; S2 source, verifier and S3/S4-post expectations. */
function prior(id, o) {
  test(`T2.21 ${id}`, { skip: !F.WIN && 'win32 only' }, async (t) => {
    let L;
    try {
      const f = F.mkWs({ receipt: true });
      if (o.subst) { L = F.substOn(path.dirname(f.ws)); if (!L) return t.skip('no verified-free drive letter, or subst refused'); }
      if (o.jn) { F.write(F.join(f.ws, OTHER), `old ${D1}`); F.junction(F.join(f.ws, '.claude/skills/other'), F.join(f.ws, '.claude/skills/jn')); }
      const entry = o.entry(f, L);
      receiptOf(f, [[entry, o.jn ? OTHER : D1]]);
      if (o.drop) { F.substOff(L); L = undefined; }
      const label = entry.replace(/\\/g, '/');
      assert.equal(planned(f).error, o.s2(label));
      assert.deepEqual(verifies(f), { ok: false, error: 'install-receipt-integrity-failed' });
      if (!o.post) return;
      const g = F.mkWs();
      if (o.subst) { F.substOff(L); L = F.substOn(path.dirname(g.ws)); if (!L) return t.skip('no verified-free drive letter for the post-install half'); }
      if (o.jn) { fs.mkdirSync(F.join(g.ws, '.claude/skills/other')); F.junction(F.join(g.ws, '.claude/skills/other'), F.join(g.ws, '.claude/skills/jn')); }
      const ge = o.entry(g, L).replace(/\\/g, '/');
      const run = F.fakeRun({ extra: o.jn ? [{ rel: OTHER, data: `new ${OTHER}` }] : [], list: (ws, files) => [...files.filter((x) => !x.path.endsWith(`other${path.sep}SKILL.md`)), { path: o.entry(g, L), sha256: files[files.length - 1].sha256 }] });
      assert.equal((await F.ingestor(g.ws, { run, rt: rtOther() }).ing.installHost('claude', 'repo')).error, o.post(ge));
    } finally { if (L) F.substOff(L); }
  });
}
const substSpell = (f, L, rel) => `${L}:\\ws\\${rel.split('/').join('\\')}`;
prior('(t) a subst-spelled entry crossing an in-root junction (RC10, RC47, RC48)', { subst: true, jn: true, entry: (f, L) => substSpell(f, L, '.claude/skills/jn/SKILL.md'),
  s2: (l) => `skill-backup-refused:source-parent-linked:${l}`, post: (l) => `skill-install-linked-write:${l}` });
prior('(t2) an outside junction aimed at an in-root junction (RC12, RC47, RC51)', { jn: true, entry: (f) => { const k = path.join(f.t, 'K'); if (!fs.existsSync(k)) F.junction(F.join(f.ws, '.claude/skills/jn'), k); return path.join(k, 'SKILL.md'); },
  s2: () => 'skill-backup-refused:outside-host-root', post: (l) => `skill-install-redirected-write:${l}` });
prior('(t3) a subst-spelled entry spelling .CLAUDE for .claude (RC15, RC47, RC54)', { subst: true, entry: (f, L) => substSpell(f, L, `.CLAUDE/${F.MAN[0]}`),
  s2: (l) => `skill-backup-refused:case-mismatch:${l}:${D1}`, post: (l) => `skill-install-case-mismatch-write:${l}:${D1}` });
prior('(q3) a subst-spelled receipt after the mapping is removed (RC12, RC47)', { subst: true, drop: true, entry: (f, L) => substSpell(f, L, D1), s2: () => 'skill-backup-refused:outside-host-root' });

test('T2.21 positive (q2) a prior-session receipt under a subst spelling backs up, verifies and reinstalls', { skip: !F.WIN && 'win32 only' }, async (t) => {
  const f = F.mkWs({ receipt: true }); const L = F.substOn(path.dirname(f.ws));
  if (!L) return t.skip('no verified-free drive letter, or subst refused');
  try { receiptOf(f, F.DEST.map((d) => [substSpell(f, L, d), d])); assert.equal(verifies(f).ok, true); await whole(f, f.ws); } finally { F.substOff(L); }
});

test('T2.21 primitive unit rows: one per reason', async (t) => {
  const { checkContained } = lib();
  const r = F.fresh('unit'); F.write(path.join(r, 'file.md'), 'x'); fs.mkdirSync(path.join(r, 'Folder')); fs.mkdirSync(path.join(r, 'longdirectoryname'));
  F.junction(F.fresh('outside'), path.join(r, 'jn')); fs.linkSync(path.join(r, 'file.md'), path.join(r, 'hard.md'));
  const reason = (target, kind = 'file', scope) => checkContained(r, target, kind, scope).reason;
  assert.equal(reason(path.join(path.dirname(r), 'x')), 'outside-root');
  assert.equal(reason(path.join(r, 'Folder', 'x'), 'file', path.join(r, 'other')), 'outside-root', 'outside the scope');
  if (F.WIN) assert.equal(reason(path.join(r, 'x:s')), 'unsafe-name');
  assert.equal(reason(path.join(r, 'jn', 'x')), 'link-in-chain');
  assert.equal(reason(path.join(r, 'file.md', 'x')), 'not-a-directory');
  assert.equal(reason(path.join(r, 'Folder')), 'not-a-file');
  assert.equal(reason(path.join(r, 'file.md'), 'new-file'), 'exists');
  assert.equal(reason(path.join(r, 'file.md')), 'hardlinked');
  if (F.WIN) assert.equal(reason(path.join(r, 'folder', 'x')), 'case-mismatch');
  const alias = F.shortName(path.join(r, 'longdirectoryname'));
  if (alias) assert.equal(reason(path.join(r, path.basename(alias), 'x')), 'redirected');
  const realLstat = fs.lstatSync; const realNative = fs.realpathSync.native;
  fs.lstatSync = (p, o) => { if (String(p).endsWith('Folder')) { const e = new Error('denied'); e.code = 'EACCES'; throw e; } return realLstat(p, o); };
  try { assert.equal(reason(path.join(r, 'Folder', 'x')), 'stat-failed'); } finally { fs.lstatSync = realLstat; }
  fs.realpathSync.native = () => { throw new Error('no handle'); };
  try { assert.equal(reason(path.join(r, 'Folder', 'x')), 'canonicalization-failed'); } finally { fs.realpathSync.native = realNative; }
  const ok = checkContained(r, path.join(r, 'Folder', 'new.md'), 'file');
  assert.deepEqual([ok.ok, ok.exists, ok.path], [true, false, path.join(r, 'Folder', 'new.md')]);
});
