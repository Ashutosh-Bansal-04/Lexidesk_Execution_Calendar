import * as store from '../store.js';
import {
  dayToDate, formatDateShort, getPhaseForDay, getCurrentDayNumber,
  PHASES, OWNERS, OWNER_COLORS, TOTAL_DAYS
} from '../utils.js';
import { createBoardCard } from '../components/task-card.js';
import { openTaskModal } from '../components/task-modal.js';

// ==========================================
// Board View — scrollable columns, drag-drop
// ==========================================

let activeFilter = 'all';

export function renderBoardView(container) {
  const currentDay = getCurrentDayNumber();
  const allTasks = store.getAllTasks();

  container.innerHTML = `
    <div class="board-view">
      <div class="board-filters" id="board-filters">
        <button class="filter-btn ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
        ${OWNERS.map(o => `
          <button class="filter-btn ${activeFilter === o ? 'active' : ''}" data-filter="${o}">${o}</button>
        `).join('')}
      </div>
      <div class="board-scroll" id="board-scroll"></div>
    </div>
  `;

  const scroll = container.querySelector('#board-scroll');

  // Build phase groups
  for (const phase of PHASES) {
    const group = document.createElement('div');
    group.className = 'phase-group';

    group.innerHTML = `
      <div class="phase-header" style="background:${phase.bg};color:${phase.color}">
        ${phase.name} · Days ${phase.startDay}–${phase.endDay}
      </div>
    `;

    const columns = document.createElement('div');
    columns.className = 'day-columns';

    for (let d = phase.startDay; d <= phase.endDay; d++) {
      const date = dayToDate(d);
      const isToday = d === currentDay;
      let tasks = allTasks.filter(t => t.day === d);

      // Apply owner filter
      if (activeFilter !== 'all') {
        tasks = tasks.filter(t => t.owner === activeFilter);
      }

      const col = document.createElement('div');
      col.className = 'day-col';
      col.innerHTML = `
        <div class="day-col-header ${isToday ? 'is-today' : ''}">
          <span class="day-num">D${d}</span>
          <span class="day-date-sm">${formatDateShort(date)}</span>
        </div>
      `;

      const taskContainer = document.createElement('div');
      taskContainer.className = `day-col-tasks ${isToday ? 'is-today' : ''}`;
      taskContainer.dataset.day = d;

      for (const task of tasks) {
        const card = createBoardCard(task);
        card.addEventListener('click', () => {
          const freshTask = store.getTask(task.id);
          if (freshTask) openTaskModal(freshTask);
        });
        taskContainer.appendChild(card);
      }

      col.appendChild(taskContainer);

      // Day header click → navigate to day view
      col.querySelector('.day-col-header').addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'day', day: d } }));
      });
      col.querySelector('.day-col-header').style.cursor = 'pointer';

      columns.appendChild(col);
    }

    group.appendChild(columns);
    scroll.appendChild(group);
  }

  // ---- SortableJS drag-and-drop ----
  if (typeof Sortable !== 'undefined') {
    const taskContainers = scroll.querySelectorAll('.day-col-tasks');
    taskContainers.forEach(tc => {
      Sortable.create(tc, {
        group: 'tasks',
        animation: 150,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        dragClass: 'sortable-drag',
        onEnd: (evt) => {
          const taskId = evt.item.dataset.taskId;
          const newDay = parseInt(evt.to.dataset.day);
          if (taskId && newDay) {
            store.updateTask(taskId, { day: newDay });
          }
        }
      });
    });
  }

  // ---- Filter buttons ----
  container.querySelector('#board-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    renderBoardView(container);
  });

  // Scroll to today's column
  requestAnimationFrame(() => {
    const todayCol = scroll.querySelector('.day-col-header.is-today');
    if (todayCol) {
      todayCol.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
}
