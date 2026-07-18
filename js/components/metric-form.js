import * as store from '../store.js';

// ==========================================
// Metric Modal — Add / Edit
// ==========================================

let editingMetricId = null;

export function initMetricModal() {
  const form = document.getElementById('metric-form');
  const overlay = document.getElementById('metric-modal');

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSave();
  });

  // Delete
  document.getElementById('mf-delete').addEventListener('click', () => {
    if (editingMetricId && confirm('Delete this metric?')) {
      store.deleteMetric(editingMetricId);
      closeModal();
    }
  });

  // Close buttons
  overlay.querySelectorAll('[data-close="metric-modal"]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  // Click outside
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
      closeModal();
    }
  });
}

export function openMetricModal(metric = null) {
  editingMetricId = metric ? metric.id : null;

  document.getElementById('metric-modal-title').textContent = metric ? 'Edit Metric' : 'Add Metric';
  document.getElementById('mf-name').value = metric ? metric.name : '';
  document.getElementById('mf-target').value = metric ? metric.target : '';
  document.getElementById('mf-current').value = metric ? metric.current : 0;
  document.getElementById('mf-unit').value = metric ? (metric.unit || '') : '';
  document.getElementById('mf-note').value = metric ? (metric.note || '') : '';

  // Delete button
  document.getElementById('mf-delete').classList.toggle('hidden', !metric);

  // Breakdown section
  const breakdownSection = document.getElementById('mf-breakdown-section');
  const breakdownList = document.getElementById('mf-breakdown-list');
  if (metric && metric.breakdown && metric.breakdown.length > 0) {
    breakdownSection.classList.remove('hidden');
    breakdownList.innerHTML = metric.breakdown.map((seg, i) => `
      <div class="form-row-half" style="margin-bottom:8px">
        <div class="form-row" style="margin-bottom:0">
          <label style="font-size:0.72rem">${seg.segment}</label>
          <input type="number" class="breakdown-current" data-index="${i}"
            value="${seg.current || 0}" placeholder="Current">
        </div>
        <div class="form-row" style="margin-bottom:0">
          <label style="font-size:0.72rem">Target</label>
          <input type="number" class="breakdown-target" data-index="${i}"
            value="${seg.target || 0}" placeholder="Target" readonly
            style="opacity:0.6">
        </div>
      </div>
    `).join('');
  } else {
    breakdownSection.classList.add('hidden');
    breakdownList.innerHTML = '';
  }

  // Show
  document.getElementById('metric-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('mf-name').focus(), 50);
}

function closeModal() {
  document.getElementById('metric-modal').classList.add('hidden');
  editingMetricId = null;
}

function handleSave() {
  const name = document.getElementById('mf-name').value.trim();
  const target = Number(document.getElementById('mf-target').value) || 0;
  const current = Number(document.getElementById('mf-current').value) || 0;
  const unit = document.getElementById('mf-unit').value.trim();
  const note = document.getElementById('mf-note').value.trim() || null;

  if (!name) return;

  const updates = { name, target, current, unit, note };

  // Collect breakdown updates if applicable
  if (editingMetricId) {
    const metric = store.getMetric(editingMetricId);
    if (metric && metric.breakdown) {
      const breakdownInputs = document.querySelectorAll('.breakdown-current');
      const breakdown = metric.breakdown.map((seg, i) => {
        const input = breakdownInputs[i];
        return {
          ...seg,
          current: input ? Number(input.value) || 0 : seg.current
        };
      });
      updates.breakdown = breakdown;

      // Auto-sum breakdown currents into main current
      const sum = breakdown.reduce((acc, s) => acc + s.current, 0);
      updates.current = sum;
    }
    store.updateMetric(editingMetricId, updates);
  } else {
    store.addMetric(updates);
  }

  closeModal();
}
