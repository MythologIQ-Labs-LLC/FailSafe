// #502 unit B, plan iteration 3, independent Judge probe J1.
// Builds the MANUAL_AUDIT event exactly as SentinelDaemon.auditFile does (SentinelDaemon.ts:121-127 at 9c70ad92)
// and drives it through the REAL VerdictArbiter.evaluateEvent (real HeuristicEngine, PolicyEngine, PatternLoader,
// ExistenceEngine, VerdictEngine) into the REAL ShadowGenomeManager at its production default (hardening true).
// Only trust and ledger leaves are faked, as arbiterHarness.ts does. Compiled baseline; run from FailSafe/extension.
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path'); const crypto = require('crypto');
const r = (p) => require(path.resolve(p));
const { VerdictArbiter } = r('out/sentinel/VerdictArbiter.js');
const { VerdictEngine } = r('out/sentinel/engines/VerdictEngine.js');
const { HeuristicEngine } = r('out/sentinel/engines/HeuristicEngine.js');
const { ExistenceEngine } = r('out/sentinel/engines/ExistenceEngine.js');
const { PolicyEngine } = r('out/qorelogic/policies/PolicyEngine.js');
const { PatternLoader } = r('out/sentinel/PatternLoader.js');
const { ShadowGenomeManager } = r('out/qorelogic/shadow/ShadowGenomeManager.js');
const { configProvider } = r('out/test/sentinel/utils/llmEgressHarness.js');
const CONTENTS = {
  secret: 'const password = "hunter2-very-secret-value";\nconst api_key = "sk-1234567890abcdef1234567890abcdef";\n',
  eval: 'export function f(x: string) { return eval(x); }\n',
  todo: '// TODO: implement auth\nexport function auth() { throw new Error("Not implemented"); }\n',
};
(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-j3-'));
  const l = console.log, e = console.error; console.log = console.error = () => {};
  const out = [];
  try {
    const sg = new ShadowGenomeManager({ getFailSafeDir: () => path.join(root, '.failsafe') }, {});
    await sg.initialize();
    const cfg = configProvider({ endpoint: 'http://127.0.0.1:1', source: 'user-setting', mode: 'heuristic' });
    const pe = new PolicyEngine(cfg);
    const trust = { getTrustScore: () => ({ score: 0.85 }), updateTrust: async () => {}, quarantineAgent: async () => {} };
    const ledger = { appendEntry: async () => ({ id: 1 }) };
    const ve = new VerdictEngine(trust, pe, ledger, sg);
    const arb = new VerdictArbiter(cfg, new HeuristicEngine(pe, new PatternLoader()), ve, new ExistenceEngine(cfg));
    for (const [k, c] of Object.entries(CONTENTS)) {
      const fp = path.join(root, `${k}.ts`); fs.writeFileSync(fp, c);
      const v = await arb.evaluateEvent({ id: crypto.randomUUID(), timestamp: new Date().toISOString(),
        priority: 'high', source: 'manual', type: 'MANUAL_AUDIT', payload: { path: fp } });
      const act = (v.actions || []).find((a) => a.type === 'SHADOW_ARCHIVE');
      out.push(`${k}: decision=${v.decision} agentDid=${v.agentDid} SHADOW_ARCHIVE=${act ? act.status + ' ' + act.details : 'none'}`);
    }
    out.push(`hardening default: ${sg.enableSecurityHardening}`);
    out.push(`rows: ${sg.getEntryCount()}`);
    sg.close();
  } finally {
    console.log = l; console.error = e;
    try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* temp sweep */ }
  }
  console.log(out.join('\n'));
})().catch((err) => { console.log = console.__proto__.log; process.stdout.write(`ERROR ${err && err.stack}\n`); process.exit(1); });
