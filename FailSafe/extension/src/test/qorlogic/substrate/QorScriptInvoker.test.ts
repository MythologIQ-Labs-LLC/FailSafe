import { strict as assert } from 'assert';
import { QorScriptInvoker } from '../../../qorlogic/substrate/QorScriptInvoker';
import type { InstallerRunResult } from '../../../qorlogic/qorRunTypes';
import { fakeSpawner } from '../fakeEmbeddedSpawner';

/**
 * FX710 — QorScriptInvoker
 * 6 cases: happy path / missing module / timeout / spawn error / non-zero exit /
 * stdout+stderr capture.
 *
 * Per v2-NEW1: derive `ok` from `code === 0 && !timedOut && !spawnError`;
 * never read a fabricated `.ok` field on InstallerRunResult.
 *
 * #463 PR-2 (LD2): the invoker's one spawn path is the activation's
 * `EmbeddedSpawner`; argv is `[<embedded python>, -I, -B, -X, utf8, -m, ...]`.
 */

function makeInvoker(result: InstallerRunResult, opts: { unavailable?: boolean } = {}) {
  const { spawner, calls } = fakeSpawner(result, opts);
  return { inv: new QorScriptInvoker(spawner), calls, spawner };
}

suite('QorScriptInvoker (FX710)', () => {
  test('happy path: ok=true, code=0, captures stdout/stderr, embedded argv and module ref', async () => {
    const { inv, calls, spawner } = makeInvoker({ stdout: 'OK', stderr: '', code: 0, timedOut: false });
    const result = await inv.invoke({ module: 'secret_scanner', args: ['--staged', '--out', '/tmp/x.json'], cwd: '/ws' });
    assert.equal(result.ok, true);
    assert.equal(result.code, 0);
    assert.equal(result.stdout, 'OK');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].cmd, spawner.runtime!.command);
    assert.deepEqual(calls[0].args, ['-I', '-B', '-X', 'utf8', '-m', 'qor.scripts.secret_scanner', '--staged', '--out', '/tmp/x.json']);
    assert.equal(calls[0].cwd, '/ws');
  });

  test('missing module: stderr "No module named" → ok=false, error.kind=module-missing', async () => {
    const { inv } = makeInvoker({ stdout: '', stderr: 'ModuleNotFoundError: No module named qor.scripts.x', code: 1, timedOut: false });
    const result = await inv.invoke({ module: 'x', args: [] });
    assert.equal(result.ok, false);
    assert.equal(result.error?.kind, 'module-missing');
  });

  test('timeout: timedOut=true → ok=false, error.kind=timeout', async () => {
    const { inv } = makeInvoker({ stdout: '', stderr: '', code: null, timedOut: true });
    const result = await inv.invoke({ module: 'secret_scanner', args: [], timeoutMs: 500 });
    assert.equal(result.ok, false);
    assert.equal(result.error?.kind, 'timeout');
    assert.match(result.error!.message, /timed out after 500ms/);
  });

  test('unavailable embedded runtime: ok=false, code=null, error.kind=spawn-error, no spawn', async () => {
    const { inv, calls } = makeInvoker({ stdout: '', stderr: '', code: 0, timedOut: false }, { unavailable: true });
    const result = await inv.invoke({ module: 'secret_scanner', args: [] });
    assert.equal(result.ok, false);
    assert.equal(result.code, null);
    assert.equal(result.error?.kind, 'spawn-error');
    assert.equal(result.error!.message, 'embedded-runtime-unavailable:embedded-runtime-missing');
    assert.equal(calls.length, 0);
  });

  test('non-zero exit (no module-missing signal): ok=false, error.kind=other', async () => {
    const { inv } = makeInvoker({ stdout: '', stderr: 'generic failure', code: 2, timedOut: false });
    const result = await inv.invoke({ module: 'secret_scanner', args: [] });
    assert.equal(result.ok, false);
    assert.equal(result.error?.kind, 'other');
    assert.equal(result.code, 2);
  });

  test('stdout+stderr both captured even on failure', async () => {
    const { inv } = makeInvoker({ stdout: 'partial-out', stderr: 'partial-err', code: 3, timedOut: false });
    const result = await inv.invoke({ module: 'm', args: [] });
    assert.equal(result.stdout, 'partial-out');
    assert.equal(result.stderr, 'partial-err');
    assert.equal(result.ok, false);
  });
});
