// FailSafe Command Center — governance readiness panel (#463 PR-2, LD7).
// Pure HTML from the hub payload: embedded runtime, per-host skills,
// workspace governance and any detected external Qor-logic install.
// Every interpolated value is HTML-escaped.
import { escapeHtml } from './brainstorm-templates.js';

export const RESTORE_HINT = 'Restore the previous skills with the command FailSafe: Restore Qor-logic Skills from Backup';

const RUNTIME_TEXT = {
  missing: 'missing',
  'target-mismatch': 'built for a different platform',
  'blocked-by-policy': 'blocked by Windows code integrity policy (Smart App Control); a signed runtime is required',
  'launch-refused': 'launch refused by Windows (code integrity policy or file permission)',
};

const MUTED = 'color:var(--text-muted);font-size:0.78rem';
const BTN = 'class="cc-btn cc-btn--primary" style="font-size:0.75rem;padding:4px 10px"';

function esc(v) {
  return escapeHtml(String(v ?? ''));
}

function line(text, extra = '') {
  return `<div style="display:flex;align-items:center;gap:8px"><span style="${MUTED}">${text}</span>${extra}</div>`;
}

function runtimeText(rt, version) {
  if (rt.state === 'verified') return `verified ${esc(rt.version || version)}`;
  if (rt.state === 'corrupt') return `corrupt: ${esc(String(rt.reason || '').replace(/^embedded-runtime-corrupt:/, ''))}`;
  return esc(RUNTIME_TEXT[rt.state] || rt.state);
}

function hostText(h) {
  if (h.state === 'equal') return 'installed (equal)';
  if (h.state === 'below' || h.state === 'above') return `${h.state} ${esc(h.version)}`;
  if (h.state === 'not-installed') return 'not installed';
  return 'unknown';
}

/** Hosts whose skills are present; when none are, one not-installed line. */
function hostLines(legacy, runtimeReady) {
  const present = Object.entries(legacy.hosts || {}).filter(([, h]) => h.state !== 'not-installed');
  const action = (label) => (runtimeReady ? `<button data-action="banner-install-skills" ${BTN}>${label}</button>` : '');
  if (present.length === 0) return { ready: false, html: line('Skills: not installed', action('Install Qor-Logic Skills')) };
  let html = '';
  for (const [host, h] of present) {
    html += line(`Skills (${esc(host)}): ${hostText(h)}`, h.state === 'equal' ? '' : action('Reinstall'));
    if (h.backup) html += line(esc(RESTORE_HINT));
  }
  return { ready: present.every(([, h]) => h.state === 'equal'), html };
}

function legacySkills(bs, runtimeReady) {
  if (bs.skillsInstalled) return { ready: true, html: line('Skills: installed') };
  const btn = runtimeReady ? `<button data-action="banner-install-skills" ${BTN}>Install Qor-Logic Skills</button>` : '';
  return { ready: false, html: line('Skills: not installed', btn) };
}

const BOOTSTRAP_HINT = 'Run <code style="padding:1px 5px;background:var(--bg-dark);border-radius:3px">/qor-bootstrap</code> in Claude Code to initialize.';

/** Returns `{ ready, html }`; `ready` hides the panel. */
export function renderGovernanceReadiness(bs) {
  const q = bs.qorLogicInstall || {};
  const rt = q.runtime || null;
  const runtimeReady = !rt || rt.state === 'verified';
  const skills = q.legacy ? hostLines(q.legacy, runtimeReady) : legacySkills(bs, runtimeReady);
  let html = '<div style="font-size:0.85rem;font-weight:600;color:var(--accent-gold)">Governance readiness</div>';
  if (rt) html += line(`Runtime: ${runtimeText(rt, q.installedVersion)}`);
  html += skills.html;
  html += bs.governanceInitialized
    ? line('Workspace governance: initialized')
    : line(`Workspace governance: not initialized. ${BOOTSTRAP_HINT}`,
      '<button onclick="navigator.clipboard.writeText(\'/qor-bootstrap\')" class="cc-btn" style="font-size:0.75rem;padding:4px 10px">Copy</button>');
  const ext = q.legacy?.external;
  if (ext) html += line(`External Qor-logic install detected: ${esc(ext.version)} (not used by FailSafe)`);
  return { ready: runtimeReady && skills.ready && !!bs.governanceInitialized, html };
}
