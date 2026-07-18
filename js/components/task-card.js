import * as store from '../store.js';
import {
  STATUS_COLORS, STATUS_ICONS, OWNER_COLORS, OWNER_INITIALS,
  nextStatus, formatNumber, escapeHtml, getCurrentDayNumber
} from '../utils.js';
import { renderComments } from './comments.js';

// ==========================================
// Task Card — full card for Day view
// ==========================================

/**
 * Creates a full task card element.
 * @param {Object} task
 * @param {Object} options - { showDay: bool, onEdit: fn }
 * @returns {HTMLElement}
 */
export function createTaskCard(task, { showDay = false, onEdit = null } = {}) {
  const card = document.createElement('div');
  card.className = 'task-card';
  card.dataset.taskId = task.id;

  if (task.status === 'Done') card.classList.add('status-done');

  const currentDay = getCurrentDayNumber();
  if (task.day < currentDay && task.status !== 'Done') {
    card.classList.add('overdue');
  }

  const statusColor = STATUS_COLORS[task.status] || '#6b7280';
  const statusIcon = STATUS_ICONS[task.status] || '○';
  const ownerColor = OWNER_COLORS[task.owner] || '#a78bfa';
  const ownerInit = OWNER_INITIALS[task.owner] || '??';

  let html = `
    <div class="task-card-top">
      <button class="status-dot-btn" title="Click to change status"
        style="color: ${statusColor}" data-task-id="${task.id}">${statusIcon}</button>
      <span class="task-title">${escapeHtml(task.title)}</span>
      <span class="owner-badge" style="background: ${ownerColor}22; color: ${ownerColor}">${ownerInit}</span>
    </div>
  `;

  if (task.description) {
    html += `<div class="task-card-desc">${escapeHtml(task.description)}</div>`;
  }

  if (task.targetNumber) {
    const actual = task.actualNumber || 0;
    const pct = Math.min(100, Math.round((actual / task.targetNumber) * 100));
    const barColor = pct >= 100 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--text-3)';
    html += `
      <div class="task-card-numbers">
        <span>Target: ${formatNumber(task.targetNumber)}</span>
        <span>Actual: ${formatNumber(actual)}</span>
        <div class="mini-bar">
          <div class="mini-fill" style="width: ${pct}%; background: ${barColor}"></div>
        </div>
      </div>
    `;
  }

  const commentCount = task.comments ? task.comments.length : 0;
  html += `
    <div class="task-card-bottom">
      <div class="task-card-actions">
        <button class="comment-toggle" data-task-id="${task.id}">
          💬 ${commentCount}
        </button>
        ${showDay ? `<span class="task-day-badge">D${task.day}</span>` : ''}
      </div>
      <button class="edit-btn" data-task-id="${task.id}">Edit</button>
    </div>
    <div class="comments-section hidden" id="comments-${task.id}"></div>
  `;

  card.innerHTML = html;

  // ---- Event Handlers ----

  // Status toggle
  card.querySelector('.status-dot-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    const newStatus = nextStatus(task.status);
    store.updateTask(task.id, { status: newStatus });
  });

  // Edit
  card.querySelector('.edit-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (onEdit) onEdit(task);
  });

  // Comment toggle
  card.querySelector('.comment-toggle').addEventListener('click', (e) => {
    e.stopPropagation();
    const section = card.querySelector(`#comments-${task.id}`);
    const isHidden = section.classList.contains('hidden');
    section.classList.toggle('hidden');
    if (isHidden) {
      renderComments(task, section);
    }
  });

  return card;
}

// ==========================================
// Board Card — compact card for Board view
// ==========================================

export function createBoardCard(task) {
  const card = document.createElement('div');
  card.className = 'board-card';
  card.dataset.taskId = task.id;
  if (task.status === 'Done') card.classList.add('status-done');

  const statusColor = STATUS_COLORS[task.status] || '#6b7280';
  const ownerColor = OWNER_COLORS[task.owner] || '#a78bfa';

  card.innerHTML = `
    <div class="board-card-title">${escapeHtml(task.title)}</div>
    <div class="board-card-meta">
      <span class="status-dot-sm" style="background: ${statusColor}" title="${task.status}"></span>
      <span class="owner-dot" style="background: ${ownerColor}" title="${task.owner}"></span>
    </div>
  `;

  return card;
}
