'use strict';
// #463 PR-2: temp embedded-runtime trees built with PR-1's createManifest.

const fs = require('fs');
const os = require('os');
const path = require('path');

const EXT = path.resolve(__dirname, '..', '..', '..');
const { createManifest } = require(path.join(EXT, 'scripts', 'embedded-runtime', 'runtime-manifest.cjs'));

function hostTargetFor(platform = process.platform, arch = process.arch) {
  if (platform === 'linux') {
    const glibc = process.report && process.report.getReport().header.glibcVersionRuntime;
    return `${glibc ? 'linux' : 'alpine'}-${arch}`;
  }
  return `${platform}-${arch}`;
}

/** Writes runtime/ under a new temp dir; returns { ext, root, manifest }. */
function makeRuntime(opts = {}) {
  const target = opts.target || hostTargetFor();
  const win = target.startsWith('win32');
  const interp = win ? 'python.exe' : 'bin/python3.11';
  const files = {
    [interp]: 'interpreter',
    'Lib/site-packages/qor/__init__.py': '# qor',
    'launchers/qor-logic': 'launcher',
    ...(opts.files || {}),
  };
  const entries = Object.entries(files).map(([p, d]) => ({ path: p, data: Buffer.from(d), mode: 0o644 }));
  const { bytes, manifest } = createManifest(entries, { target, python: '3.11.18', qorLogic: '0.176.1' });
  const ext = fs.mkdtempSync(path.join(opts.base || os.tmpdir(), 'fs-ert-'));
  const root = path.join(ext, 'runtime');
  for (const e of entries) {
    const full = path.join(root, ...e.path.split('/'));
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, e.data);
  }
  fs.writeFileSync(path.join(root, 'MANIFEST.json'), bytes);
  return { ext, root, manifest, interp };
}

module.exports = { makeRuntime, hostTargetFor, EXT };
