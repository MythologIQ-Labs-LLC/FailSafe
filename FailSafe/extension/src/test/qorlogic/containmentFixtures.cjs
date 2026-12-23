'use strict';
// #463 PR-2 (T2.16, T2.17, T2.21): shared fixtures for the write-authorization and containment suites.
// FX-R (a claude host with a verified receipt), FX-0 (no receipt, empty .claude/skills), FX-B (a verified backup),
// a fake runtime whose variant manifest lists MAN, a recording WriteGate, a recording installer `run`, and
// Windows link vectors created unelevated. Machine-state rule: only the test's own temp dirs are touched, and a
// subst letter is used only when verified free and removed only if this module created it.

const cp = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const OUT = path.resolve(__dirname, '..', '..', '..', 'out');
const req = (...p) => require(path.join(OUT, ...p));
const WIN = process.platform === 'win32';
const MAN = ['skills/qor-plan/SKILL.md', 'skills/qor-audit/SKILL.md'];
const DEST = MAN.map((m) => `.claude/${m}`);
const RECEIPT = '.claude/.qorlogic-installed.json';
/** (k)-(m) unsafe inner names with their T2.21 vector labels (LD12: a lookup, not a nested ternary). */
const UNSAFE = { 'x:s': 'k', NUL: 'l', 'con.txt': 'l', COM1: 'l', 'trail.': 'm', 'trail ': 'm' };
const K = 'K', A = 'Å', O = 'Ω';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const join = (root, rel) => path.join(root, ...rel.split('/'));
const write = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); };

const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'fs-cm-')));
let n = 0;
const fresh = (tag = 't') => { const d = path.join(base, `${tag}${n++}`); fs.mkdirSync(d, { recursive: true }); return d; };

/** A fake verified runtime whose variant manifest lists `entries` (each with its source file). */
function mkRuntime(entries = MAN, extra = {}) {
  const root = fresh('rt');
  const target = `${process.platform}-${process.arch}`;
  const sp = target.startsWith('win32') ? path.join(root, 'Lib', 'site-packages') : path.join(root, 'lib', 'python3.11', 'site-packages');
  const vdir = path.join(sp, 'qor', 'dist', 'variants', 'claude');
  for (const e of entries) write(join(vdir, e), `src ${e}`);
  const files = entries.map((e) => ({ install_rel_path: e, sha256: sha(Buffer.from(`src ${e}`)) }));
  write(path.join(vdir, 'manifest.json'), extra.manifest ?? JSON.stringify({ files: [...files, ...(extra.entries || [])] }));
  return { root, command: path.join(root, 'python.exe'), launcherDir: path.join(root, 'launchers'), python: '3.11.18', qorLogic: '0.176.1', target, vdir };
}

/** A workspace `<t>/<anc>/ws` (FX-0); with `receipt`, FX-R: MAN under .claude plus a receipt listing them. */
function mkWs(o = {}) {
  const t = fresh('c');
  const ws = path.join(t, o.anc || 'desk', 'ws');
  fs.mkdirSync(ws, { recursive: true });
  if (o.cs) cp.execFileSync('fsutil', ['file', 'setCaseSensitiveInfo', ws, 'enable'], { stdio: 'ignore' });
  if (!o.noClaude) fs.mkdirSync(path.join(ws, '.claude', 'skills'), { recursive: true });
  const out = path.join(t, 'out');
  fs.mkdirSync(out, { recursive: true });
  if (o.receipt) writeReceipt(ws, DEST.map((d) => ({ rel: d, data: `old ${d}` })));
  return { t, ws, out };
}

/** Writes each file and a receipt listing them (paths as given by `spell`, default the raw workspace spelling). */
function writeReceipt(ws, items, spell = (p) => p) {
  const files = items.map(({ rel, data, listed }) => {
    const p = join(ws, rel);
    if (data !== undefined) write(p, data);
    return { path: listed || spell(p), sha256: sha(Buffer.from(data ?? '')) };
  });
  write(join(ws, RECEIPT), JSON.stringify({ files }));
  return files;
}

/** A recording WriteGate: `verdictFor(i, action)` answers the i-th evaluation; `onEval` may plant a vector. */
function fakeGate(verdictFor = () => ({ status: 'ALLOW', reason: 'ok', intentId: 'i' }), onEval) {
  const gate = { actions: [], reads: 0 };
  gate.getActiveIntentId = async () => `intent-${gate.reads++}`;
  gate.evaluateAction = async (a) => { gate.actions.push(a); if (onEval) onEval(gate.actions.length - 1, a); return verdictFor(gate.actions.length - 1, a); };
  return gate;
}

/** A recording installer `run` that writes every MAN destination and a receipt, as the frozen installer does. */
function fakeRun(o = {}) {
  const run = async (cmd, args, opts) => {
    run.calls.push({ cmd, args });
    const ws = opts.env.QORLOGIC_PROJECT_DIR;
    const items = DEST.map((d) => ({ rel: d, data: `new ${d}` })).concat(o.extra || []);
    let files = items.map(({ rel, data }) => { const p = join(ws, rel); write(p, data); return { path: p, sha256: sha(Buffer.from(data)) }; });
    if (o.list) files = o.list(ws, files);
    write(join(ws, RECEIPT), o.receiptBytes ?? JSON.stringify({ files }));
    if (o.after) o.after(ws);
    return { stdout: `Installed ${o.count ?? files.length} files to claude\n`, stderr: '', code: 0, timedOut: false };
  };
  run.calls = [];
  return run;
}

/** An ingestor over the fake runtime, a recording run and the given gate (`gate` undefined = no gate). */
function ingestor(ws, o = {}) {
  const { QorLogicSkillIngestor } = req('qorlogic', 'QorLogicSkillIngestor.js');
  const { createRuntimeReadiness } = req('qorlogic', 'embeddedReadiness.js');
  const rt = o.rt || mkRuntime();
  const readiness = createRuntimeReadiness();
  readiness.fromResolution({ ok: true, version: rt.qorLogic });
  const run = o.run || fakeRun();
  const gate = 'gate' in o ? o.gate : fakeGate();
  const ing = new QorLogicSkillIngestor(ws, { runtime: rt, readiness, run }, async () => {}, { appendLine() {} }, () => gate, o.seams);
  return { ing, run, gate, rt };
}

/** A recursive listing with sizes and hashes; links are listed, never followed. */
function tree(dir) {
  const out = [];
  const walk = (d) => {
    let names; try { names = fs.readdirSync(d).sort(); } catch { return; }
    for (const name of names) {
      const p = path.join(d, name); const st = fs.lstatSync(p); const rel = path.relative(dir, p);
      if (st.isSymbolicLink()) out.push(`${rel} -> link`);
      else if (st.isDirectory()) { out.push(`${rel}/`); walk(p); } else out.push(`${rel} ${st.size} ${sha(fs.readFileSync(p))}`);
    }
  };
  walk(dir);
  return out.join('\n');
}

/** Not fs.cpSync: on Windows, Node 22 reads non-ASCII names in the ANSI code page there and aborts the process (0xC0000409). */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const [a, b] = [path.join(from, e.name), path.join(to, e.name)];
    if (e.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
}
const junction = (target, p) => fs.symlinkSync(target, p, WIN ? 'junction' : 'dir');
const swap = (p, make) => { fs.renameSync(p, `${p}.aside`); make(p); };
/** An outside copy of `p`'s directory (same contents), for redirect targets. */
const outsideCopy = (f, p, name = 'copy') => { const d = path.join(f.out, `${name}${n++}`); if (fs.existsSync(p)) copyDir(p, d); else fs.mkdirSync(d); return d; };
let volume;
/** `\\?\Volume{GUID}\<abs without drive>`; undefined when mountvol gives no volume name (the row skips). */
function volGuid(abs) {
  if (!WIN) return undefined;
  if (volume === undefined) {
    try { volume = cp.execFileSync('mountvol', [`${abs.slice(0, 2)}\\`, '/L']).toString().trim(); } catch { volume = ''; }
  }
  return /^\\\\\?\\Volume\{[0-9a-f-]+\}\\$/i.test(volume) ? volume + abs.slice(3) : undefined;
}
/** Every volume-named junction made here. Node sees one as a plain folder, so cleanup must take it away before its target. */
const volumeLinks = [];
const volumeLink = (v, p) => { fs.symlinkSync(v, p, 'junction'); volumeLinks.push(p); };
const vgJunction = (target, p) => { const v = volGuid(target); if (!v) return false; volumeLink(v, p); return true; };
/** The 8.3 alias of an existing path, or undefined (8.3 generation disabled). */
function shortName(p) {
  if (!WIN) return undefined;
  const s = cp.execSync(`cmd /c for %I in ("${p}") do @echo %~sI`).toString().trim();
  return s && s.toUpperCase() !== p.toUpperCase() ? s : undefined;
}
const created = [];
/** A drive letter that is not a volume, not in `subst` output and not in `net use` output (N81). */
function freeLetter() {
  const sub = cp.execSync('subst').toString().toUpperCase();
  const nu = cp.execSync('net use').toString().toUpperCase();
  for (const L of 'WVUTSRPONMLKJIHG') {
    if (L === 'Q' || fs.existsSync(`${L}:\\`) || sub.includes(`${L}:\\:`) || nu.includes(`${L}:`)) continue;
    return L;
  }
  return undefined;
}
function substOn(target) {
  const L = WIN ? freeLetter() : undefined;
  if (!L) return undefined;
  try { cp.execFileSync('subst', [`${L}:`, target], { stdio: 'ignore' }); } catch { return undefined; }
  created.push(L);
  return L;
}
function substOff(L) {
  const i = created.indexOf(L);
  if (i < 0) return; // never a mapping this module did not create
  cp.execFileSync('subst', [`${L}:`, '/D'], { stdio: 'ignore' });
  created.splice(i, 1);
}
function cleanup() {
  for (const L of [...created]) substOff(L);
  // Left to rmSync, a link whose target is already gone stays, and the folder that holds it is "not empty".
  for (const p of volumeLinks) try { fs.rmdirSync(p); } catch { /* a test took it away or replaced it; rmSync decides */ }
  fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 });
}
/** An ASCII case variant of the last segment of `p` (same folder on a case-insensitive volume). */
const caseVariant = (p) => path.join(path.dirname(p), path.basename(p).toUpperCase());
const priv = (fn) => { try { fn(); return undefined; } catch (e) { if (WIN && e.code === 'EPERM') return 'EPERM: no symlink privilege'; throw e; } };
const outFile = (f) => { const o = path.join(f.out, `o${n++}.md`); fs.writeFileSync(o, 'outside bytes'); return o; };
const vg = (target, p) => (volGuid(target) ? void swap(p, (x) => volumeLink(volGuid(target), x)) : 'no volume name from mountvol');
/** T2.21 vectors at an existing path `p`; each returns undefined, or a skip reason. `ch` picks the fold-equivalent sibling letter. */
const V = {
  a: (f, p) => priv(() => { const o = outFile(f); fs.rmSync(p, { recursive: true }); fs.symlinkSync(o, p, 'file'); }),
  b: (f, p) => priv(() => { const o = outsideCopy(f, p); fs.symlinkSync(o, `${p}.probe`, 'dir'); fs.rmSync(`${p}.probe`); swap(p, (x) => fs.symlinkSync(o, x, 'dir')); }),
  c: (f, p) => { const o = outsideCopy(f, p); swap(p, (x) => junction(o, x)); },
  d: (f, p) => vg(outsideCopy(f, p), p),
  e: (f, p) => { const o = path.join(f.out, `gone${n++}`); fs.mkdirSync(o); swap(p, (x) => junction(o, x)); fs.rmSync(o, { recursive: true }); },
  ej: (f, p) => { const o = path.join(f.out, `gone${n++}`); fs.mkdirSync(o); fs.rmSync(p, { recursive: true, force: true }); junction(o, p); fs.rmSync(o, { recursive: true }); },
  ef: (f, p) => priv(() => { fs.rmSync(p, { recursive: true }); fs.symlinkSync(path.join(f.out, 'missing.md'), p, 'file'); }),
  f: (f, p) => { const o = outFile(f); fs.rmSync(p); fs.linkSync(o, p); },
  dir: (f, p) => { fs.rmSync(p, { recursive: true, force: true }); fs.mkdirSync(p, { recursive: true }); },
  g: (f, p) => { const s = shortName(outsideCopy(f, p, 'longoutsidename')); return s ? vg(s, p) : 'no 8.3 short name'; },
  j: (f, p, ch = K) => { const sib = sibling(f, ch); if (!fs.existsSync(sib)) copyDir(f.ws, sib); return vg(p.replace(f.ws, sib), p); },
  o: (f, p) => { const twin = path.join(path.dirname(p), path.basename(p).toUpperCase()); fs.renameSync(p, twin); return volGuid(twin) ? void volumeLink(volGuid(twin), p) : 'no volume name from mountvol'; },
};
/** The fold-equivalent sibling of the workspace: its ancestor with `ch` in place of the last letter (desk -> des<K>). */
const sibling = (f, ch) => path.join(path.dirname(path.dirname(f.ws)), `des${ch}`, 'ws');

module.exports = {
  req, WIN, MAN, DEST, RECEIPT, UNSAFE, K, A, O, sha, join, write, fresh, mkRuntime, mkWs, writeReceipt, fakeGate, fakeRun,
  ingestor, tree, copyDir, junction, swap, outsideCopy, volGuid, vgJunction, shortName, substOn, substOff, cleanup, caseVariant, V, sibling, outFile,
};
