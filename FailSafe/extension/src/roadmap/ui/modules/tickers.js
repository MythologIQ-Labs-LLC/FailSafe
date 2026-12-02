// FailSafe Command Center — Ticker and bootstrap banner utilities
import { escapeHtml } from './brainstorm-templates.js';
import { showInstallModal } from './install-skills-modal.js';
import { renderGovernanceReadiness } from './governance-readiness.js';

export function updateTickers(data) {
  const proto = document.getElementById('ticker-protocol');
  const sent = document.getElementById('ticker-sentinel');
  // B-EM-1: the value is sentinel.mode — label SENTINEL, not the ambiguous
  // PROTOCOL. The 'Unknown' fallback is kept intentionally: a live ticker
  // legitimately shows "Unknown" before the first hub payload arrives, so it
  // is NOT routed through sentinelModeValue (which would mask the no-data state).
  if (proto) proto.innerHTML = `SENTINEL <span>${escapeHtml(data.sentinelStatus?.mode || 'Unknown')}</span>`;
  if (sent) {
    const live = data.sentinelStatus?.running;
    const c = live ? 'var(--accent-green)' : 'var(--accent-red)';
    sent.innerHTML = `SENTINEL <span style="color:${c}">${live ? 'Active' : 'Halted'}</span>`;
  }
  const ws = document.querySelector('#ticker-workspace span');
  const wsContainer = document.getElementById('ticker-workspace');
  const workspaceName = data.workspaceName || data.bootstrapState?.workspaceName;
  const workspacePath = data.workspacePath || '';
  if (ws && workspaceName) ws.textContent = workspaceName;
  if (wsContainer && workspacePath) wsContainer.title = workspacePath;
}

export function updateBootstrapBanner(data) {
  const banner = document.getElementById('bootstrap-banner');
  if (!banner) return;
  const bs = data.bootstrapState;
  // #463 PR-2 (LD7): the governance readiness panel, shown until every line is ready.
  const panel = bs ? renderGovernanceReadiness(bs) : { ready: true, html: '' };
  if (panel.ready) {
    banner.style.display = 'none';
    return;
  }
  banner.style.display = 'flex';
  banner.style.cssText += 'flex-direction:column;gap:8px;padding:12px 16px;' +
    'background:rgba(245,158,11,0.08);border:1px solid var(--accent-gold);border-radius:6px;margin:8px 16px 0';
  banner.innerHTML = panel.html;

  banner.querySelectorAll?.('[data-action="banner-install-skills"]').forEach((installBtn) => installBtn.addEventListener('click', () => {
    // Open the same modal the Settings card uses, so the user gets the host
    // picker + scope radios + preview button in-browser. Server-side QuickPick
    // would open silently in the extension host, which is invisible to the
    // browser tab and gave the appearance of "nothing happens".
    const host = document.getElementById('install-skills-card') || banner;
    showInstallModal(host);
  }));
}
