import * as store from '../store.js';
import {
  getCurrentDayNumber, getDaysRemaining, getPhaseForDay,
  getCampaignProgress, OWNER_COLORS, TOTAL_DAYS
} from '../utils.js';

// ==========================================
// Sidebar — always-visible top bar content
// ==========================================

export function updateSidebar() {
  const currentDay = getCurrentDayNumber();
  const remaining = getDaysRemaining();
  const phase = getPhaseForDay(currentDay);
  const progress = getCampaignProgress();

  // Phase badge
  const badge = document.getElementById('phase-badge');
  badge.textContent = phase.name;
  badge.style.background = phase.bg;
  badge.style.color = phase.color;

  // Day counter
  const center = document.getElementById('topbar-center');
  if (currentDay < 1) {
    center.textContent = `Starts in ${Math.abs(currentDay - 1)} days`;
  } else if (currentDay > TOTAL_DAYS) {
    center.textContent = 'Campaign complete 🎉';
  } else {
    center.textContent = `Day ${currentDay} · ${remaining} left`;
  }

  // Progress bar
  document.getElementById('topbar-progress-fill').style.width = `${(progress * 100).toFixed(1)}%`;

  // Current user avatar
  const user = store.getCurrentUser();
  const avatar = document.getElementById('user-avatar');
  if (user) {
    avatar.textContent = user[0];
    avatar.style.background = OWNER_COLORS[user] || '#6b7088';
  }

  // Sync indicator
  const syncEl = document.getElementById('sync-indicator');
  if (syncEl) {
    syncEl.classList.toggle('hidden', !store.isFirebaseConnected());
  }

  // At-risk strip
  renderAtRisk();
}

function renderAtRisk() {
  const strip = document.getElementById('at-risk-strip');
  const items = store.getAtRiskItems(3);

  if (items.length === 0) {
    strip.innerHTML = '';
    return;
  }

  strip.innerHTML = items.map(item => `
    <div class="at-risk-item" data-type="${item.type}" data-id="${item.id}">
      <span class="risk-dot ${item.severity}"></span>
      <span class="truncate">${escapeForAttr(item.label)}</span>
    </div>
  `).join('');

  // Click handlers
  strip.querySelectorAll('.at-risk-item').forEach(el => {
    el.addEventListener('click', () => {
      const type = el.dataset.type;
      const id = el.dataset.id;
      if (type === 'task') {
        const task = store.getTask(id);
        if (task) {
          // Navigate to that task's day
          window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: task.day } }));
        }
      } else if (type === 'metric') {
        window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'dashboard' } }));
      }
    });
  });
}

function escapeForAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
