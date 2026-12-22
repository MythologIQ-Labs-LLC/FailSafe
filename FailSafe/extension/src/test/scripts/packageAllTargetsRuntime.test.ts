// #463 PR-1 (FX950): the release packaging path builds every target with the embedded runtime
// and records its manifest digest and sizes; the default manifest reader handles runtime,
// runtime-less and unreadable VSIXs. T1.22, T1.24.

import { strict as assert } from 'assert';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { packageAllTargets, createDefaults } = require('../../../scripts/package-all-targets.cjs');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { storeZip } = require('../../../scripts/embedded-runtime/launchers.cjs');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { NATIVE_TARGETS } = require('../../../scripts/native-targets.cjs');

const mk = (prefix: string): string => fs.mkdtempSync(path.join(os.tmpdir(), prefix));
const sha256 = (b: Buffer): string => crypto.createHash('sha256').update(b).digest('hex');

suite('package-all-targets with the embedded runtime (#463 PR-1, FX950)', () => {
  test('T1.22 the default packager and validator ask for the runtime, and targets.json records it', () => {
    const dir = mk('fs-pat-rt-');
    try {
      const calls: string[][] = [];
      const run = (script: string, args: string[]): boolean => {
        calls.push([script, ...args]);
        if (script === 'package-target.cjs') fs.writeFileSync(args[args.indexOf('--out') + 1], `vsix-${args[0]}`);
        return true;
      };
      const manifest = { files: [{ path: 'a', size: 3 }, { path: 'b', size: 4 }] };
      const defaults = createDefaults(run, () => ({ manifest, sha256: 'f'.repeat(64) }));
      packageAllTargets({ version: '9.9.9', outDir: dir, ...defaults });
      for (const target of Object.keys(NATIVE_TARGETS)) {
        const file = path.join(dir, `mythologiq-failsafe-9.9.9-${target}.vsix`);
        assert.ok(calls.some((c) => c.join(' ') === `package-target.cjs ${target} --with-runtime --out ${file}`), target);
        assert.ok(calls.some((c) => c.join(' ') === `validate-vsix.cjs ${file} --require-runtime --expected-target ${target}`), target);
      }
      const json = JSON.parse(fs.readFileSync(path.join(dir, 'targets.json'), 'utf8'));
      for (const t of json.targets) assert.deepEqual(t.runtime, { manifestSha256: 'f'.repeat(64), files: 2, bytes: 7 });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test('T1.24 the default reader: runtime, no runtime, unreadable', () => {
    const dir = mk('fs-pat-reader-');
    try {
      const read = createDefaults().readRuntimeManifest;
      const manifestBytes = Buffer.from('{"files":[]}');
      const withRuntime = path.join(dir, 'a.vsix');
      fs.writeFileSync(withRuntime, storeZip([{ name: 'extension/runtime/MANIFEST.json', data: manifestBytes }]));
      assert.deepEqual(read(withRuntime), { manifest: { files: [] }, sha256: sha256(manifestBytes) });
      const without = path.join(dir, 'b.vsix');
      fs.writeFileSync(without, storeZip([{ name: 'extension/package.json', data: Buffer.from('{}') }]));
      assert.equal(read(without), null);
      const junk = path.join(dir, 'c.vsix');
      fs.writeFileSync(junk, Buffer.from('vsix-bytes-for-linux-x64'));
      assert.throws(() => read(junk), (e: NodeJS.ErrnoException) => e.code === 'embedded-runtime-unreadable-vsix');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
