// ==========================================
// Campaign Configuration & Constants
// ==========================================

export const CAMPAIGN_NAME = 'Lexidesk × Animohub';
export const TOTAL_DAYS = 50;

// Campaign starts July 16, 2026 (month is 0-indexed)
const START_YEAR = 2026;
const START_MONTH = 6;
const START_DAY = 16;

export const PHASES = [
  { name: 'Onboarding', startDay: 1, endDay: 4, color: '#6c8aff', bg: 'rgba(108,138,255,0.10)' },
  { name: 'Setup', startDay: 5, endDay: 13, color: '#a78bfa', bg: 'rgba(167,139,250,0.10)' },
  { name: 'Testing', startDay: 14, endDay: 24, color: '#fbbf24', bg: 'rgba(251,191,36,0.10)' },
  { name: 'Scaling', startDay: 25, endDay: 50, color: '#4ade80', bg: 'rgba(74,222,128,0.10)' }
];

export const OWNERS = ['Ashutosh', 'Ayush', 'Both'];
export const STATUSES = ['Not Started', 'In Progress', 'Blocked', 'Done'];

export const OWNER_COLORS = {
  Ashutosh: '#6c8aff',
  Ayush: '#f97316',
  Both: '#a78bfa'
};

export const OWNER_INITIALS = {
  Ashutosh: 'AS',
  Ayush: 'AY',
  Both: '••'
};

export const STATUS_COLORS = {
  'Not Started': '#6b7280',
  'In Progress': '#fbbf24',
  'Blocked': '#f87171',
  'Done': '#4ade80'
};

export const STATUS_ICONS = {
  'Not Started': '○',
  'In Progress': '◑',
  'Blocked': '✕',
  'Done': '✓'
};

// ==========================================
// ID Generation
// ==========================================

export function generateId() {
  return Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
}

// ==========================================
// Date Utilities
// ==========================================

export function dayToDate(dayNumber) {
  const d = new Date(START_YEAR, START_MONTH, START_DAY);
  d.setDate(d.getDate() + (dayNumber - 1));
  return d;
}

export function dateToDayNumber(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const start = new Date(START_YEAR, START_MONTH, START_DAY);
  start.setHours(0, 0, 0, 0);
  return Math.floor((d - start) / 86400000) + 1;
}

export function getCurrentDayNumber() {
  return dateToDayNumber(new Date());
}

export function getDaysRemaining() {
  return Math.max(0, TOTAL_DAYS - getCurrentDayNumber() + 1);
}

export function getPhaseForDay(day) {
  return PHASES.find(p => day >= p.startDay && day <= p.endDay) || PHASES[PHASES.length - 1];
}

export function getCampaignProgress() {
  const current = getCurrentDayNumber();
  return Math.min(1, Math.max(0, current / TOTAL_DAYS));
}

// ==========================================
// Formatting
// ==========================================

export function formatDate(date) {
  if (!(date instanceof Date)) date = new Date(date);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatDateShort(date) {
  if (!(date instanceof Date)) date = new Date(date);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatTimeAgo(date) {
  if (!(date instanceof Date)) date = new Date(date);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDateShort(date);
}

export function formatNumber(n) {
  if (n == null) return '—';
  return Number(n).toLocaleString();
}

// ==========================================
// Helpers
// ==========================================

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/** Get the next status in the cycle (for one-click toggle) */
export function nextStatus(current) {
  const cycle = ['Not Started', 'In Progress', 'Done'];
  const idx = cycle.indexOf(current);
  if (idx === -1) return 'In Progress'; // Blocked → In Progress
  return cycle[(idx + 1) % cycle.length];
}
