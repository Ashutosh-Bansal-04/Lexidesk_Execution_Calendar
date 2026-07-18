import * as store from '../store.js';
import {
  dayToDate, formatDate, getPhaseForDay,
  PHASES, STATUS_ICONS, OWNER_INITIALS, TOTAL_DAYS, escapeHtml
} from '../utils.js';

// ==========================================
// Export / Print View
// ==========================================

export function renderExportView(container) {
  const allTasks = store.getAllTasks();
  const metrics = store.getAllMetrics();
  const campaign = store.getCampaign();

  container.innerHTML = `
    <div class="export-view">
      <div class="export-actions">
        <button class="btn btn-ghost" id="copy-text-btn">📋 Copy as Text</button>
        <button class="btn btn-ghost" id="copy-json-btn">{ } Copy as JSON</button>
        <button class="btn btn-primary" id="print-btn">🖨 Print / PDF</button>
      </div>
      <div class="export-content" id="export-content">
        <h2 style="margin-bottom:4px">${campaign.name}</h2>
        <p class="text-muted" style="margin-bottom:20px">${campaign.startDate} → ${campaign.endDate} · ${TOTAL_DAYS} days</p>

        <div id="export-metrics"></div>
        <div id="export-phases"></div>
      </div>
    </div>
  `;

  // ---- Metrics summary ----
  const metricsEl = container.querySelector('#export-metrics');
  if (metrics.length > 0) {
    let html = '<div class="export-phase"><div class="export-phase-title">Campaign Metrics</div>';
    for (const m of metrics) {
      const pct = m.target > 0 ? Math.round((m.current / m.target) * 100) : 0;
      html += `
        <div class="export-task">
          <span class="export-status">${pct >= 100 ? '✓' : '○'}</span>
          <span>${escapeHtml(m.name)}: ${m.current.toLocaleString()} / ${m.target.toLocaleString()} ${m.unit} (${pct}%)</span>
        </div>
      `;
    }
    html += '</div>';
    metricsEl.innerHTML = html;
  }

  // ---- Phase sections ----
  const phasesEl = container.querySelector('#export-phases');

  for (const phase of PHASES) {
    let phaseHtml = `<div class="export-phase">`;
    phaseHtml += `<div class="export-phase-title" style="color:${phase.color}">
      ${phase.name} — Days ${phase.startDay}–${phase.endDay}
    </div>`;

    // Collect days with tasks in this phase
    const daysWithTasks = new Map();
    for (let d = phase.startDay; d <= phase.endDay; d++) {
      const tasks = allTasks.filter(t => t.day === d);
      if (tasks.length > 0) {
        daysWithTasks.set(d, tasks);
      }
    }

    if (daysWithTasks.size === 0) {
      phaseHtml += '<div class="export-day"><div class="text-muted" style="padding-left:16px">No tasks in this phase</div></div>';
    } else {
      for (const [day, tasks] of daysWithTasks) {
        const date = dayToDate(day);
        phaseHtml += `
          <div class="export-day">
            <div class="export-day-header">Day ${day} — ${formatDate(date)}</div>
        `;

        for (const t of tasks) {
          const icon = STATUS_ICONS[t.status] || '○';
          const ownerInit = OWNER_INITIALS[t.owner] || '??';

          phaseHtml += `
            <div class="export-task">
              <span class="export-status">${icon}</span>
              <span>${escapeHtml(t.title)}</span>
              <span class="export-owner">[${ownerInit}]</span>
            </div>
          `;

          if (t.description) {
            phaseHtml += `<div class="export-task" style="color:var(--text-3);font-size:0.78rem;padding-left:32px">↳ ${escapeHtml(t.description)}</div>`;
          }
        }

        phaseHtml += '</div>';
      }
    }

    phaseHtml += '</div>';
    phasesEl.innerHTML += phaseHtml;
  }

  // ---- Handlers ----

  container.querySelector('#print-btn').addEventListener('click', () => {
    window.print();
  });

  container.querySelector('#copy-text-btn').addEventListener('click', () => {
    const text = generatePlainText(allTasks, metrics, campaign);
    navigator.clipboard.writeText(text).then(() => {
      showToast('Copied to clipboard!');
    }).catch(() => {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copied to clipboard!');
    });
  });

  container.querySelector('#copy-json-btn').addEventListener('click', () => {
    const json = store.exportData();
    navigator.clipboard.writeText(json).then(() => {
      showToast('JSON copied!');
    }).catch(() => {
      showToast('Failed to copy');
    });
  });
}

function generatePlainText(tasks, metrics, campaign) {
  let text = `${campaign.name}\n`;
  text += `${campaign.startDate} → ${campaign.endDate}\n`;
  text += '═'.repeat(50) + '\n\n';

  // Metrics
  text += 'METRICS\n' + '─'.repeat(30) + '\n';
  for (const m of metrics) {
    const pct = m.target > 0 ? Math.round((m.current / m.target) * 100) : 0;
    text += `  ${m.name}: ${m.current.toLocaleString()} / ${m.target.toLocaleString()} ${m.unit} (${pct}%)\n`;
  }
  text += '\n';

  // Phases
  for (const phase of PHASES) {
    text += `${phase.name.toUpperCase()} — Days ${phase.startDay}–${phase.endDay}\n`;
    text += '─'.repeat(30) + '\n';

    for (let d = phase.startDay; d <= phase.endDay; d++) {
      const dayTasks = tasks.filter(t => t.day === d);
      if (dayTasks.length === 0) continue;

      const date = dayToDate(d);
      text += `  Day ${d} — ${formatDate(date)}\n`;

      for (const t of dayTasks) {
        const icon = STATUS_ICONS[t.status] || '○';
        const initials = OWNER_INITIALS[t.owner] || '??';
        text += `    ${icon} ${t.title} [${initials}]\n`;
        if (t.description) {
          text += `      ↳ ${t.description}\n`;
        }
      }
    }
    text += '\n';
  }

  return text;
}

function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
