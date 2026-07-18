import { generateId, getPhaseForDay, getCurrentDayNumber, TOTAL_DAYS } from './utils.js';
import { getSeedData } from './seed.js';
import * as firebaseSync from './firebase-sync.js';

// ==========================================
// Storage Keys
// ==========================================

const DATA_KEY = 'lexidesk_campaign_data';
const USER_KEY = 'lexidesk_campaign_user';

// ==========================================
// Internal State
// ==========================================

let data = null;
let listeners = [];
let notifyScheduled = false;

function persistLocal() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

function scheduleNotify() {
  if (!notifyScheduled) {
    notifyScheduled = true;
    requestAnimationFrame(() => {
      notifyScheduled = false;
      for (const fn of listeners) {
        try { fn(); } catch (e) { console.error('Store listener error:', e); }
      }
    });
  }
}

function save(silent = false) {
  persistLocal();
  // Push to Firebase if connected
  if (firebaseSync.isConnected()) {
    firebaseSync.push(data, generateId());
  }
  if (!silent) scheduleNotify();
}

// ---- Firebase remote change handler ----
function handleRemoteChange(remoteData) {
  const cleaned = { ...remoteData };
  delete cleaned._writeId;
  data = cleaned;
  // Ensure arrays exist
  if (!Array.isArray(data.tasks)) data.tasks = [];
  if (!Array.isArray(data.metrics)) data.metrics = [];
  if (!Array.isArray(data.standingChecklist)) data.standingChecklist = [];
  persistLocal();
  scheduleNotify();
}

// ==========================================
// Initialization
// ==========================================

export function init() {
  const stored = localStorage.getItem(DATA_KEY);
  if (stored) {
    try {
      data = JSON.parse(stored);
      // Ensure arrays exist (backward compat)
      if (!Array.isArray(data.tasks)) data.tasks = [];
      if (!Array.isArray(data.metrics)) data.metrics = [];
      if (!Array.isArray(data.standingChecklist)) data.standingChecklist = [];
    } catch (e) {
      console.error('Corrupt stored data — re-seeding:', e);
      data = getSeedData();
      save();
    }
  } else {
    data = getSeedData();
    save();
  }

  // Auto-connect to Firebase if previously configured
  const fbConfig = firebaseSync.getStoredConfig();
  if (fbConfig) {
    firebaseSync.connect(fbConfig, handleRemoteChange).then(result => {
      if (result.connected && !result.hadData) {
        // Firebase is empty — seed it with our data
        firebaseSync.push(data, generateId());
      }
      scheduleNotify(); // Update UI to show connection status
    });
  }
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter(f => f !== fn); };
}

// ==========================================
// Tasks — CRUD
// ==========================================

export function getAllTasks() {
  return data.tasks;
}

export function getTask(id) {
  return data.tasks.find(t => t.id === id) || null;
}

export function getTasksForDay(day) {
  return data.tasks.filter(t => t.day === day);
}

export function getOverdueTasks(currentDay) {
  return data.tasks.filter(t => t.day < currentDay && t.status !== 'Done');
}

export function getTasksByPhase(phaseName) {
  return data.tasks.filter(t => t.phase === phaseName);
}

export function addTask(taskData) {
  const phase = getPhaseForDay(taskData.day || 1);
  const now = new Date().toISOString();
  const newTask = {
    id: generateId(),
    title: taskData.title || 'Untitled task',
    description: taskData.description || '',
    day: taskData.day || 1,
    owner: taskData.owner || 'Both',
    status: taskData.status || 'Not Started',
    phase: phase.name,
    targetNumber: taskData.targetNumber || null,
    actualNumber: taskData.actualNumber || null,
    numberUnit: taskData.numberUnit || '',
    comments: [],
    createdAt: now,
    updatedAt: now
  };
  data.tasks.push(newTask);
  save();
  return newTask;
}

export function updateTask(id, updates) {
  const task = data.tasks.find(t => t.id === id);
  if (!task) return null;

  // Auto-update phase when day changes
  if (updates.day !== undefined && updates.day !== task.day) {
    updates.phase = getPhaseForDay(updates.day).name;
  }

  Object.assign(task, updates, { updatedAt: new Date().toISOString() });
  save();
  return task;
}

export function deleteTask(id) {
  const idx = data.tasks.findIndex(t => t.id === id);
  if (idx === -1) return false;
  data.tasks.splice(idx, 1);
  save();
  return true;
}

// ==========================================
// Comments
// ==========================================

export function addComment(taskId, text, author) {
  const task = data.tasks.find(t => t.id === taskId);
  if (!task) return null;
  const comment = {
    id: generateId(),
    text,
    author,
    timestamp: new Date().toISOString()
  };
  task.comments.push(comment);
  task.updatedAt = new Date().toISOString();
  save();
  return comment;
}

// ==========================================
// Metrics — CRUD
// ==========================================

export function getAllMetrics() {
  return data.metrics;
}

export function getMetric(id) {
  return data.metrics.find(m => m.id === id) || null;
}

export function addMetric(metricData) {
  const metric = {
    id: generateId(),
    name: metricData.name || 'Untitled metric',
    target: metricData.target || 0,
    current: metricData.current || 0,
    unit: metricData.unit || '',
    checkpoint: metricData.checkpoint || null,
    breakdown: metricData.breakdown || null,
    note: metricData.note || null
  };
  data.metrics.push(metric);
  save();
  return metric;
}

export function updateMetric(id, updates) {
  const metric = data.metrics.find(m => m.id === id);
  if (!metric) return null;
  Object.assign(metric, updates);
  save();
  return metric;
}

export function deleteMetric(id) {
  const idx = data.metrics.findIndex(m => m.id === id);
  if (idx === -1) return false;
  data.metrics.splice(idx, 1);
  save();
  return true;
}

// ==========================================
// Standing Checklist
// ==========================================

export function getStandingChecklist() {
  return data.standingChecklist || [];
}

// ==========================================
// Campaign Info
// ==========================================

export function getCampaign() {
  return data.campaign;
}

// ==========================================
// Current User
// ==========================================

export function getCurrentUser() {
  return localStorage.getItem(USER_KEY) || null;
}

export function setCurrentUser(name) {
  localStorage.setItem(USER_KEY, name);
}

// ==========================================
// Export / Import / Reset
// ==========================================

export function exportData() {
  return JSON.stringify(data, null, 2);
}

export function importData(jsonStr) {
  try {
    const imported = JSON.parse(jsonStr);
    if (!imported.tasks || !imported.metrics) {
      throw new Error('Invalid data: missing tasks or metrics');
    }
    data = imported;
    save();
    return true;
  } catch (e) {
    console.error('Import failed:', e);
    return false;
  }
}

export function resetToSeed() {
  data = getSeedData();
  save();
}

// ==========================================
// Firebase Connection Management
// ==========================================

export async function connectToFirebase(config) {
  firebaseSync.storeConfig(config);
  const result = await firebaseSync.connect(config, handleRemoteChange);
  if (result.connected && !result.hadData) {
    // Firebase is empty — seed it with our local data
    firebaseSync.push(data, generateId());
  }
  scheduleNotify();
  return result.connected;
}

export function disconnectFirebase() {
  firebaseSync.disconnect();
  firebaseSync.clearConfig();
  scheduleNotify();
}

export function isFirebaseConnected() {
  return firebaseSync.isConnected();
}

// ==========================================
// Analytics — At-Risk Items
// ==========================================

export function getAtRiskItems(limit = 3) {
  const currentDay = getCurrentDayNumber();
  const items = [];

  // 1. Overdue tasks (past day, not Done)
  const overdue = getOverdueTasks(currentDay);
  for (const t of overdue.slice(0, 5)) {
    items.push({
      type: 'task',
      severity: t.status === 'Blocked' ? 'high' : 'medium',
      label: t.title,
      detail: `Day ${t.day} · ${t.owner}`,
      id: t.id
    });
  }

  // 2. Metrics behind pace
  const elapsed = Math.max(0, currentDay - 1);
  const timeProgress = elapsed / (TOTAL_DAYS - 1); // 0..1

  for (const m of data.metrics) {
    if (m.target <= 0) continue;
    const metricProgress = m.current / m.target;
    // Flag if metric is > 30% behind the time-based pace
    if (metricProgress < timeProgress * 0.7 && timeProgress > 0.05) {
      items.push({
        type: 'metric',
        severity: metricProgress < timeProgress * 0.4 ? 'high' : 'medium',
        label: m.name,
        detail: `${m.current.toLocaleString()} / ${m.target.toLocaleString()} ${m.unit}`,
        id: m.id
      });
    }
  }

  // Sort: high severity first
  items.sort((a, b) => (a.severity === 'high' ? 0 : 1) - (b.severity === 'high' ? 0 : 1));

  return items.slice(0, limit);
}
