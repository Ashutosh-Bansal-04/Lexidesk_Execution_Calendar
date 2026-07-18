import * as store from './store.js';
import { getCurrentDayNumber, clamp, TOTAL_DAYS, OWNER_COLORS } from './utils.js';
import { updateSidebar } from './components/sidebar.js';
import { initTaskModal, openTaskModal } from './components/task-modal.js';
import { initMetricModal, openMetricModal } from './components/metric-form.js';
import { renderDayView } from './views/day.js';
import { renderBoardView } from './views/board.js';
import { renderDashboardView } from './views/dashboard.js';
import { renderExportView } from './views/export.js';

// ==========================================
// App State
// ==========================================

let currentView = 'day';
let currentDayNumber = clamp(getCurrentDayNumber(), 1, TOTAL_DAYS);

// ==========================================
// Initialization
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  // Init data store
  store.init();

  // Init modals
  initTaskModal();
  initMetricModal();

  // Check user
  const user = store.getCurrentUser();
  if (!user) {
    showUserPicker();
  } else {
    hideUserPicker();
  }

  // Initial render
  updateSidebar();
  navigateTo('day', { day: currentDayNumber });

  // Setup event listeners
  setupViewNav();
  setupFab();
  setupSettings();
  setupNavigationEvents();

  // Subscribe to store changes for re-render
  store.subscribe(() => {
    updateSidebar();
    refreshCurrentView();
  });
});

// ==========================================
// User Picker
// ==========================================

function showUserPicker() {
  const picker = document.getElementById('user-picker');
  picker.classList.remove('hidden');

  picker.querySelectorAll('.user-pick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setCurrentUser(btn.dataset.user);
      hideUserPicker();
      updateSidebar();
    });
  });
}

function hideUserPicker() {
  document.getElementById('user-picker').classList.add('hidden');
}

// ==========================================
// View Navigation
// ==========================================

function setupViewNav() {
  document.getElementById('view-nav').addEventListener('click', (e) => {
    const tab = e.target.closest('.view-tab');
    if (!tab) return;
    const view = tab.dataset.view;
    navigateTo(view);
  });
}

function navigateTo(view, params = {}) {
  currentView = view;

  if (params.day !== undefined) {
    currentDayNumber = clamp(params.day, 1, TOTAL_DAYS);
  }

  // Update active tab
  document.querySelectorAll('.view-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.view === view);
  });

  // Show/hide FAB
  const fab = document.getElementById('fab-btn');
  fab.classList.toggle('hidden', view === 'export');

  // Cleanup previous view
  const main = document.getElementById('main-content');
  if (main._dayViewCleanup) {
    main._dayViewCleanup();
    main._dayViewCleanup = null;
  }

  // Render
  refreshCurrentView();
}

function refreshCurrentView() {
  const main = document.getElementById('main-content');

  switch (currentView) {
    case 'day':
      renderDayView(main, currentDayNumber);
      break;
    case 'board':
      renderBoardView(main);
      break;
    case 'dashboard':
      renderDashboardView(main);
      break;
    case 'export':
      renderExportView(main);
      break;
  }
}

// ==========================================
// Custom Navigation Events
// ==========================================

function setupNavigationEvents() {
  window.addEventListener('navigate', (e) => {
    const { view, day } = e.detail;
    if (view) {
      navigateTo(view, { day });
    }
  });
}

// ==========================================
// FAB
// ==========================================

function setupFab() {
  document.getElementById('fab-btn').addEventListener('click', () => {
    if (currentView === 'dashboard') {
      openMetricModal(null);
    } else {
      openTaskModal(null, currentDayNumber);
    }
  });
}

// ==========================================
// Settings
// ==========================================

function setupSettings() {
  const settingsOverlay = document.getElementById('settings-modal');

  // Open
  document.getElementById('settings-btn').addEventListener('click', () => {
    document.getElementById('settings-user-label').textContent =
      `Logged in as ${store.getCurrentUser() || 'Unknown'}`;
    settingsOverlay.classList.remove('hidden');
  });

  // Close
  settingsOverlay.querySelectorAll('[data-close="settings-modal"]').forEach(btn => {
    btn.addEventListener('click', () => settingsOverlay.classList.add('hidden'));
  });
  settingsOverlay.addEventListener('click', (e) => {
    if (e.target === settingsOverlay) settingsOverlay.classList.add('hidden');
  });

  // Switch user
  document.getElementById('switch-user-btn').addEventListener('click', () => {
    settingsOverlay.classList.add('hidden');
    showUserPicker();
  });

  // User button in topbar
  document.getElementById('user-btn').addEventListener('click', () => {
    document.getElementById('settings-user-label').textContent =
      `Logged in as ${store.getCurrentUser() || 'Unknown'}`;
    settingsOverlay.classList.remove('hidden');
  });

  // Export
  document.getElementById('export-data-btn').addEventListener('click', () => {
    const json = store.exportData();
    navigator.clipboard.writeText(json).then(() => {
      showToast('Data copied to clipboard!');
    }).catch(() => {
      showToast('Failed to copy — check browser permissions');
    });
  });

  // Import toggle
  document.getElementById('show-import-btn').addEventListener('click', () => {
    document.getElementById('import-section').classList.toggle('hidden');
  });

  // Import confirm
  document.getElementById('import-confirm-btn').addEventListener('click', () => {
    const json = document.getElementById('import-textarea').value.trim();
    if (!json) return;
    if (confirm('This will replace ALL current data. Continue?')) {
      const success = store.importData(json);
      if (success) {
        showToast('Data imported successfully!');
        document.getElementById('import-section').classList.add('hidden');
        document.getElementById('import-textarea').value = '';
        settingsOverlay.classList.add('hidden');
      } else {
        showToast('Import failed — invalid JSON');
      }
    }
  });

  // Reset
  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('This will erase everything and restore the original 50-day plan. Are you sure?')) {
      store.resetToSeed();
      showToast('Data reset to original plan');
      settingsOverlay.classList.add('hidden');
    }
  });
}

// ==========================================
// Toast
// ==========================================

function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
