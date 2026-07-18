import * as store from '../store.js';
import {
  dayToDate, formatDate, formatDateShort, getPhaseForDay,
  getCurrentDayNumber, OWNERS, OWNER_COLORS, OWNER_INITIALS,
  clamp, TOTAL_DAYS
} from '../utils.js';
import { createTaskCard } from '../components/task-card.js';
import { openTaskModal } from '../components/task-modal.js';

// ==========================================
// Day View — default, mobile-first
// ==========================================

export function renderDayView(container, dayNumber) {
  const day = clamp(dayNumber, 1, TOTAL_DAYS);
  const date = dayToDate(day);
  const phase = getPhaseForDay(day);
  const currentDay = getCurrentDayNumber();
  const isToday = day === currentDay;

  const tasksForDay = store.getTasksForDay(day);

  // Group by owner
  const groups = {};
  for (const owner of OWNERS) {
    groups[owner] = tasksForDay.filter(t => t.owner === owner);
  }

  // Overdue tasks (only on today's view)
  let overdueHtml = '';
  if (isToday) {
    const overdue = store.getOverdueTasks(currentDay);
    if (overdue.length > 0) {
      overdueHtml = `
        <div class="section-label overdue-label">⚠ ${overdue.length} overdue</div>
        <div class="task-list" id="overdue-list"></div>
      `;
    }
  }

  // Determine day label
  let dayLabel = `Day ${day}`;
  if (isToday) dayLabel = `Day ${day} — Today`;
  if (day < currentDay) dayLabel = `Day ${day} — Past`;
  if (day > currentDay) dayLabel = `Day ${day} — Upcoming`;

  container.innerHTML = `
    <div class="day-view">
      <div class="day-header">
        <button class="day-nav-btn" id="prev-day" ${day <= 1 ? 'disabled' : ''}>←</button>
        <div class="day-info">
          <h2>${dayLabel}</h2>
          <div class="day-date">
            ${formatDate(date)}
            <span class="phase-badge" style="background:${phase.bg};color:${phase.color};margin-left:6px">${phase.name}</span>
          </div>
        </div>
        <button class="day-nav-btn" id="next-day" ${day >= TOTAL_DAYS ? 'disabled' : ''}>→</button>
      </div>

      ${!isToday ? `<button class="today-btn" id="go-today">Go to Today (Day ${currentDay})</button>` : ''}

      ${overdueHtml}

      <div id="owner-sections"></div>

      ${tasksForDay.length === 0 ? `
        <div class="empty-day">
          <p>No tasks scheduled for Day ${day}</p>
          <button class="btn btn-ghost" id="add-task-empty">+ Add a task</button>
        </div>
      ` : ''}
    </div>
  `;

  // ---- Render task cards ----
  const ownerSections = container.querySelector('#owner-sections');

  for (const owner of OWNERS) {
    const tasks = groups[owner];
    if (tasks.length === 0) continue;

    const color = OWNER_COLORS[owner];
    const initials = OWNER_INITIALS[owner];

    const section = document.createElement('div');
    section.innerHTML = `
      <div class="section-label owner-header">
        <span class="avatar-sm" style="background:${color}">${initials}</span>
        ${owner}
        <span class="text-muted" style="font-weight:400;text-transform:none;letter-spacing:0">(${tasks.length})</span>
      </div>
    `;

    const list = document.createElement('div');
    list.className = 'task-list';

    for (const task of tasks) {
      list.appendChild(createTaskCard(task, {
        showDay: false,
        onEdit: (t) => openTaskModal(t)
      }));
    }

    section.appendChild(list);
    ownerSections.appendChild(section);
  }

  // Render overdue cards
  if (isToday) {
    const overdueList = container.querySelector('#overdue-list');
    if (overdueList) {
      const overdue = store.getOverdueTasks(currentDay);
      for (const task of overdue) {
        overdueList.appendChild(createTaskCard(task, {
          showDay: true,
          onEdit: (t) => openTaskModal(t)
        }));
      }
    }
  }

  // ---- Event Handlers ----

  // Navigation
  container.querySelector('#prev-day')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: day - 1 } }));
  });

  container.querySelector('#next-day')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: day + 1 } }));
  });

  container.querySelector('#go-today')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: currentDay } }));
  });

  container.querySelector('#add-task-empty')?.addEventListener('click', () => {
    openTaskModal(null, day);
  });

  // Keyboard nav
  const keyHandler = (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (document.querySelector('.overlay:not(.hidden)')) return;
    if (e.key === 'ArrowLeft' && day > 1) {
      window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: day - 1 } }));
    } else if (e.key === 'ArrowRight' && day < TOTAL_DAYS) {
      window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: day + 1 } }));
    }
  };
  document.addEventListener('keydown', keyHandler);

  // Touch swipe for mobile
  let touchStartX = 0;
  container.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 60) {
      if (diff > 0 && day > 1) {
        window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: day - 1 } }));
      } else if (diff < 0 && day < TOTAL_DAYS) {
        window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: day + 1 } }));
      }
    }
  }, { passive: true });

  // Store cleanup handler reference for later removal
  container._dayViewCleanup = () => {
    document.removeEventListener('keydown', keyHandler);
  };
}
