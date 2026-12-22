// FailSafe#502 unit B, plan iteration 3 (G1): the MANUAL_AUDIT event SentinelDaemon.auditFile builds
// (payload { path } only) through the real VerdictEngine and the real ShadowGenomeManager with
// security hardening on (its production default). Compiled baseline 9c70ad92; run from FailSafe/extension.
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const { VerdictEngine } = require(path.resolve('out/sentinel/engines/VerdictEngine.js'));
const { ShadowGenomeManager } = require(path.resolve('out/qorelogic/shadow/ShadowGenomeManager.js'));
(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-iter3-'));
  const l = console.log, e = console.error; console.log = console.error = () => {};
  const sg = new ShadowGenomeManager({ getFailSafeDir: () => path.join(root, '.failsafe') }, {});
  await sg.initialize();
  const ledger = { appendEntry: async () => ({ id: 1 }) };
  const ve = new VerdictEngine({ getTrustScore: () => ({ score: 0.5 }), updateTrust: async () => {}, quarantineAgent: async () => {} }, { classifyRisk: () => 'L3' }, ledger, sg);
  const event = { id: 'm', timestamp: new Date().toISOString(), priority: 'high', source: 'manual', type: 'MANUAL_AUDIT', payload: { path: path.join(root, 'a.ts') } };
  const v = await ve.generateVerdict(event, event.payload.path, []);
  console.log = l; console.error = e;
  const act = v.actions.find((a) => a.type === 'SHADOW_ARCHIVE');
  console.log(`hardening default: ${sg.enableSecurityHardening}`);
  console.log(`verdict: decision=${v.decision} agentDid=${v.agentDid}`);
  console.log(`SHADOW_ARCHIVE: ${act.status} ${act.details}`);
  console.log(`rows: ${sg.getEntryCount()}`);
  sg.close(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* OS temp sweep */ }
})();
