import * as store from '../store.js';
import {
  dayToDate, formatDate, formatDateShort, getCurrentDayNumber,
  OWNERS, STATUSES, getPhaseForDay
} from '../utils.js';

// ==========================================
// Task Modal — Add / Edit
// ==========================================

let editingTaskId = null;

export function initTaskModal() {
  const form = document.getElementById('task-form');
  const overlay = document.getElementById('task-modal');
  const dayInput = document.getElementById('tf-day');

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSave();
  });

  // Day → date hint
  dayInput.addEventListener('input', updateDayHint);

  // Status pills
  document.getElementById('tf-status-pills').addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    document.querySelectorAll('#tf-status-pills .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
  });

  // Delete
  document.getElementById('tf-delete').addEventListener('click', () => {
    if (editingTaskId && confirm('Delete this task?')) {
      store.deleteTask(editingTaskId);
      closeModal();
    }
  });

  // Close buttons
  overlay.querySelectorAll('[data-close="task-modal"]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  // Click outside to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
      closeModal();
    }
  });
}

export function openTaskModal(task = null, defaultDay = null) {
  editingTaskId = task ? task.id : null;

  document.getElementById('task-modal-title').textContent = task ? 'Edit Task' : 'Add Task';
  document.getElementById('tf-title').value = task ? task.title : '';
  document.getElementById('tf-day').value = task ? task.day : (defaultDay || getCurrentDayNumber());
  document.getElementById('tf-owner').value = task ? task.owner : (store.getCurrentUser() || 'Both');
  document.getElementById('tf-desc').value = task ? (task.description || '') : '';
  document.getElementById('tf-target').value = task?.targetNumber || '';
  document.getElementById('tf-actual').value = task?.actualNumber || '';

  // Status pills
  const status = task ? task.status : 'Not Started';
  document.querySelectorAll('#tf-status-pills .pill').forEach(p => {
    p.classList.toggle('active', p.dataset.status === status);
  });

  // Delete button
  document.getElementById('tf-delete').classList.toggle('hidden', !task);

  // Day hint
  updateDayHint();

  // Show
  document.getElementById('task-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('tf-title').focus(), 50);
}

function closeModal() {
  document.getElementById('task-modal').classList.add('hidden');
  editingTaskId = null;
}

function getSelectedStatus() {
  const active = document.querySelector('#tf-status-pills .pill.active');
  return active ? active.dataset.status : 'Not Started';
}

function updateDayHint() {
  const val = parseInt(document.getElementById('tf-day').value);
  const hint = document.getElementById('tf-day-hint');
  if (val >= 1 && val <= 50) {
    hint.textContent = formatDate(dayToDate(val));
  } else {
    hint.textContent = 'Must be 1–50';
  }
}

function handleSave() {
  const title = document.getElementById('tf-title').value.trim();
  const day = parseInt(document.getElementById('tf-day').value);
  const owner = document.getElementById('tf-owner').value;
  const status = getSelectedStatus();
  const description = document.getElementById('tf-desc').value.trim();
  const targetNumber = document.getElementById('tf-target').value ? Number(document.getElementById('tf-target').value) : null;
  const actualNumber = document.getElementById('tf-actual').value ? Number(document.getElementById('tf-actual').value) : null;

  if (!title || day < 1 || day > 50) return;

  if (editingTaskId) {
    store.updateTask(editingTaskId, { title, day, owner, status, description, targetNumber, actualNumber });
  } else {
    store.addTask({ title, day, owner, status, description, targetNumber, actualNumber });
  }

  closeModal();
}
