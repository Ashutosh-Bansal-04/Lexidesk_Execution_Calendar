import * as store from '../store.js';
import { formatTimeAgo, OWNER_COLORS, escapeHtml } from '../utils.js';

// ==========================================
// Comments — Slack-style thread per task
// ==========================================

export function renderComments(task, container) {
  const user = store.getCurrentUser() || 'Ashutosh';
  const comments = task.comments || [];

  let html = '<div class="comment-list">';

  if (comments.length === 0) {
    html += '<div style="padding:6px 0;font-size:0.78rem;color:var(--text-3)">No comments yet</div>';
  } else {
    for (const c of comments) {
      const color = OWNER_COLORS[c.author] || '#a78bfa';
      html += `
        <div class="comment-item">
          <div class="comment-meta">
            <span class="comment-author" style="color: ${color}">${escapeHtml(c.author)}</span>
            <span class="comment-time">${formatTimeAgo(c.timestamp)}</span>
          </div>
          <div class="comment-text">${escapeHtml(c.text)}</div>
        </div>
      `;
    }
  }

  html += '</div>';

  html += `
    <div class="comment-input-row">
      <input type="text" class="comment-field" placeholder="Quick update…"
        data-task-id="${task.id}" maxlength="500">
      <button class="send-btn" data-task-id="${task.id}" title="Send">↑</button>
    </div>
  `;

  container.innerHTML = html;

  // Scroll to bottom
  const list = container.querySelector('.comment-list');
  list.scrollTop = list.scrollHeight;

  // Send handlers
  const input = container.querySelector('.comment-field');
  const sendBtn = container.querySelector('.send-btn');

  function sendComment() {
    const text = input.value.trim();
    if (!text) return;

    const comment = store.addComment(task.id, text, user);

    // Append to DOM directly instead of full re-render
    const listEl = container.querySelector('.comment-list');

    // Remove "no comments" placeholder
    const placeholder = listEl.querySelector('div[style]');
    if (placeholder && placeholder.textContent.includes('No comments')) {
      placeholder.remove();
    }

    const color = OWNER_COLORS[user] || '#a78bfa';
    const itemEl = document.createElement('div');
    itemEl.className = 'comment-item';
    itemEl.innerHTML = `
      <div class="comment-meta">
        <span class="comment-author" style="color: ${color}">${escapeHtml(user)}</span>
        <span class="comment-time">just now</span>
      </div>
      <div class="comment-text">${escapeHtml(text)}</div>
    `;
    listEl.appendChild(itemEl);
    listEl.scrollTop = listEl.scrollHeight;

    input.value = '';
    input.focus();

    // Update the comment count on the toggle button
    const card = container.closest('.task-card');
    if (card) {
      const toggle = card.querySelector('.comment-toggle');
      if (toggle) {
        const freshTask = store.getTask(task.id);
        toggle.textContent = `💬 ${freshTask ? freshTask.comments.length : 0}`;
      }
    }
  }

  sendBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sendComment();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      sendComment();
    }
  });

  // Prevent card event bubbling from input
  input.addEventListener('click', (e) => e.stopPropagation());

  // Auto-focus
  setTimeout(() => input.focus(), 50);
}
