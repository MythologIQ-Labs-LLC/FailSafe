import { strict as assert } from 'assert';
import { createHash } from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { verifyHostInstallReceipt } from '../../qorlogic/qorHostReceiptVerify';
import { qualifyQorHostExit } from '../../qorlogic/qorHostInstallOutput';
import { hasVerifiedBootstrapHosts, summarizeBootstrapIngestion } from '../../extension/bootstrapSkillOutcome';
import { aggregateReport, type QorLogicInstallInvocation } from '../../extension/installSkillsReport';
import { embeddedRuntimeStatus } from '../../qorlogic/embeddedStatus';
import { createRuntimeReadiness } from '../../qorlogic/embeddedReadiness';
import { fakeRuntime } from './fakeEmbeddedSpawner';

/** Integrated controls, not a substitute for installed-wheel/native VS Code acceptance. */
suite('#463 frozen Qor-logic integrated consumer assurance', () => {
  let root: string;
  setup(() => { root = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-463-integrated-')); });
  teardown(() => { fs.rmSync(root, { recursive: true, force: true }); });
  const start = () => new Date().toISOString();

  function installFixture(host: 'claude' | 'codex'): string {
    const base = path.join(root, `.${host}`);
    const file = path.join(base, 'skills', 'qor-audit', 'SKILL.md');
    const content = Buffer.from(`# ${host} audit`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    fs.writeFileSync(path.join(base, '.qorlogic-installed.json'), JSON.stringify({ files: [
      { path: file, sha256: createHash('sha256').update(content).digest('hex') },
    ] }));
    return file;
  }

  function resultFor(host: 'claude' | 'codex', proofHost: 'claude' | 'codex', count = 1) {
    // Derive the final report's provenance from actual verified disk bytes,
    // not from a fabricated positive count in the test fixture.
    const verified = verifyHostInstallReceipt(root, proofHost);
    const verifiedHosts = verified.ok
      ? [{ host: proofHost, fileCount: verified.status.fileCount }] : [];
    const invocations: QorLogicInstallInvocation[] = [
      { phase: 'qorlogic-install', host, scope: 'repo', status: 'success',
        installedCount: count, startedAt: start() },
      { phase: 'provenance', status: 'success', startedAt: start(), summary: {
        hostsVerified: verifiedHosts.length,
        totalFiles: verified.ok ? verified.status.fileCount : 0,
        destinations: verified.ok ? verified.status.destinations : [],
        verifiedHosts,
      } },
    ];
    return aggregateReport(invocations);
  }

  test('positive CLI confirmation and actual hashed host receipt permit exact report', () => {
    installFixture('claude');
    const confirmed = qualifyQorHostExit({ stdout: 'Installed 1 files to claude\n', stderr: '',
      code: 0, timedOut: false }, 'claude', { appendLine: () => undefined });
    assert.deepEqual(confirmed, { ok: true, installedCount: 1 });
    const receipt = verifyHostInstallReceipt(root, 'claude');
    assert.equal(receipt.ok, true);
    if (receipt.ok && confirmed.ok) assert.equal(receipt.status.fileCount, confirmed.installedCount);
    assert.equal(resultFor('claude', 'claude').ok, true);
  });

  test('old valid receipt does not turn a zero-exit, no-op CLI into new installation', () => {
    installFixture('claude');
    assert.equal(verifyHostInstallReceipt(root, 'claude').ok, true);
    assert.deepEqual(qualifyQorHostExit({ stdout: '', stderr: '', code: 0, timedOut: false },
      'claude', { appendLine: () => undefined }),
    { ok: false, error: 'install-confirmation-missing-or-invalid' });
  });

  test('unrelated host receipt and count mismatch never authorize claimed host', () => {
    installFixture('codex');
    assert.equal(verifyHostInstallReceipt(root, 'codex').ok, true);
    assert.equal(resultFor('claude', 'codex').ok, false);
    assert.equal(resultFor('claude', 'claude', 2).ok, false);
  });

  test('both hosts permit bootstrap skip; tampering either one invalidates it', () => {
    installFixture('claude');
    const codexFile = installFixture('codex');
    assert.equal(hasVerifiedBootstrapHosts(root), true);
    const success = summarizeBootstrapIngestion({ ok: true, installedHosts: ['claude', 'codex'],
      skillCount: 2, failures: [], hostStatuses: [] });
    assert.equal(success.status, 'performed');
    fs.writeFileSync(codexFile, 'tampered after install');
    assert.equal(hasVerifiedBootstrapHosts(root), false);
    assert.equal(verifyHostInstallReceipt(root, 'codex').ok, false);
    assert.equal(resultFor('codex', 'codex').ok, false,
      'a subsequently tampered host cannot be represented as a verified completed install');
  });

  test('partial bootstrap is failed, not performed', () => {
    const partial = summarizeBootstrapIngestion({ ok: false, installedHosts: ['claude'],
      skillCount: 1, failures: [{ host: 'codex', error: 'install-receipt-missing' }],
      hostStatuses: [] });
    assert.equal(partial.status, 'failed');
    assert.match(partial.detail ?? '', /Verified 1\/2/);
  });

  test('a matching runtime version whose tree is not verified never counts as ready (#463 PR-2)', () => {
    const readiness = createRuntimeReadiness();
    readiness.fromResolution({ ok: false, reason: 'embedded-runtime-corrupt:lib/x.py' });
    const status = embeddedRuntimeStatus(fakeRuntime(), readiness.snapshot());
    assert.equal(status.installed, null);
    assert.equal(status.meetsFloor, false);
    assert.equal(status.runtime?.state, 'corrupt');
  });
});
