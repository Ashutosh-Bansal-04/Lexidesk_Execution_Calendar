import * as store from '../store.js';
import {
  getCurrentDayNumber, getCampaignProgress, getPhaseForDay,
  PHASES, TOTAL_DAYS, formatNumber
} from '../utils.js';
import { openMetricModal } from '../components/metric-form.js';

// ==========================================
// Dashboard View — metrics + pace + phases
// ==========================================

export function renderDashboardView(container) {
  const metrics = store.getAllMetrics();
  const allTasks = store.getAllTasks();
  const currentDay = getCurrentDayNumber();
  const timeProgress = Math.max(0, (currentDay - 1) / (TOTAL_DAYS - 1)); // 0..1
  const checklist = store.getStandingChecklist();

  container.innerHTML = `
    <div class="dashboard-view">
      <div class="dashboard-section">
        <h3>Campaign Metrics</h3>
        <div class="metrics-grid" id="metrics-grid"></div>
        <button class="add-metric-btn" id="add-metric-btn">+ Add Metric</button>
      </div>

      <div class="dashboard-section">
        <h3>Phase Progress</h3>
        <div id="phase-progress"></div>
      </div>

      <div class="dashboard-section">
        <h3>Standing Checklist</h3>
        <ul class="checklist-list" id="checklist-list"></ul>
      </div>
    </div>
  `;

  // ---- Metrics grid ----
  const grid = container.querySelector('#metrics-grid');

  for (const m of metrics) {
    const pct = m.target > 0 ? Math.min(100, Math.round((m.current / m.target) * 100)) : 0;
    const metricProgress = m.target > 0 ? m.current / m.target : 0;

    // Pace check
    let paceClass = 'on-track';
    let paceLabel = 'On Track';
    if (timeProgress > 0.05) {
      if (metricProgress >= timeProgress * 1.1) {
        paceClass = 'ahead';
        paceLabel = 'Ahead';
      } else if (metricProgress < timeProgress * 0.7) {
        paceClass = 'behind';
        paceLabel = 'Behind';
      }
    }

    const barColor = pct >= 100 ? 'var(--green)' : pct >= 60 ? 'var(--blue)' : pct >= 30 ? 'var(--amber)' : 'var(--red)';

    let extraHtml = '';

    // Checkpoint
    if (m.checkpoint) {
      extraHtml += `
        <div class="metric-checkpoint">
          📍 Checkpoint: Day ${m.checkpoint.day} → ${formatNumber(m.checkpoint.expected)} ${m.unit}
        </div>
      `;
    }

    // Note
    if (m.note) {
      extraHtml += `<div class="metric-note">📝 ${m.note}</div>`;
    }

    // Breakdown
    if (m.breakdown && m.breakdown.length > 0) {
      extraHtml += '<div class="breakdown-list">';
      for (const seg of m.breakdown) {
        const segPct = seg.target > 0 ? Math.min(100, Math.round((seg.current / seg.target) * 100)) : 0;
        const segColor = segPct >= 100 ? 'var(--green)' : segPct >= 50 ? 'var(--blue)' : 'var(--text-3)';
        extraHtml += `
          <div class="breakdown-item">
            <span class="breakdown-label">${seg.segment}</span>
            <div class="mini-bar">
              <div class="mini-fill" style="width:${segPct}%;background:${segColor}"></div>
            </div>
            <span class="breakdown-val">${formatNumber(seg.current)}/${formatNumber(seg.target)}</span>
          </div>
        `;
      }
      extraHtml += '</div>';
    }

    const card = document.createElement('div');
    card.className = 'metric-card';
    card.dataset.metricId = m.id;
    card.innerHTML = `
      <div class="metric-header">
        <h4 class="metric-name">${m.name}</h4>
        <button class="btn btn-ghost btn-sm" data-edit-metric="${m.id}">Edit</button>
      </div>
      <div class="metric-numbers">
        <span class="metric-current">${formatNumber(m.current)}</span>
        <span class="metric-separator">/</span>
        <span class="metric-target-num">${formatNumber(m.target)}</span>
        <span class="metric-unit">${m.unit}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%;background:${barColor}"></div>
      </div>
      <div class="pace-row">
        <span class="pace-badge ${paceClass}">${paceLabel}</span>
        <span class="text-muted">${pct}% complete · Day ${currentDay}/${TOTAL_DAYS}</span>
      </div>
      ${extraHtml}
    `;

    card.querySelector(`[data-edit-metric="${m.id}"]`).addEventListener('click', (e) => {
      e.stopPropagation();
      const freshMetric = store.getMetric(m.id);
      if (freshMetric) openMetricModal(freshMetric);
    });

    grid.appendChild(card);
  }

  // ---- Phase progress ----
  const phaseContainer = container.querySelector('#phase-progress');
  for (const phase of PHASES) {
    const phaseTasks = allTasks.filter(t => t.phase === phase.name);
    const doneTasks = phaseTasks.filter(t => t.status === 'Done');
    const total = phaseTasks.length;
    const done = doneTasks.length;
    const phasePct = total > 0 ? Math.round((done / total) * 100) : 0;

    const item = document.createElement('div');
    item.className = 'phase-progress-item';
    item.innerHTML = `
      <span class="phase-progress-name" style="color:${phase.color}">${phase.name}</span>
      <div class="phase-progress-bar">
        <div class="progress-bar">
          <div class="progress-fill" style="width:${phasePct}%;background:${phase.color}"></div>
        </div>
      </div>
      <span class="phase-progress-count">${done}/${total}</span>
    `;
    phaseContainer.appendChild(item);
  }

  // ---- Standing checklist ----
  const checklistEl = container.querySelector('#checklist-list');
  for (const item of checklist) {
    const li = document.createElement('li');
    li.textContent = item;
    checklistEl.appendChild(li);
  }

  // ---- Add metric ----
  container.querySelector('#add-metric-btn').addEventListener('click', () => {
    openMetricModal(null);
  });
}
