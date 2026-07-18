# Lexidesk × Animohub — Campaign Tracker

A lightweight, mobile-first web app for tracking a 50-day outbound lead generation campaign. Built for two users (Ashutosh & Ayush) to collaborate on task progress, metrics, and daily execution.

![Day View](https://img.shields.io/badge/views-4-blue) ![Firebase](https://img.shields.io/badge/sync-Firebase%20Realtime-orange) ![License](https://img.shields.io/badge/license-MIT-green)

## Features

- **Day View** — Mobile-first daily task list with owner grouping, overdue alerts, swipe/arrow navigation
- **Board View** — Scrollable columns by day, grouped by phase, with drag-and-drop (SortableJS)
- **Dashboard** — Campaign metrics with progress bars, pace indicators (ahead/on-track/behind), segment breakdowns
- **Export** — Copy as plain text, JSON, or print/PDF for client reports
- **Task Management** — Add, edit, delete, move between days, one-click status cycling (Not Started → In Progress → Done)
- **Comments** — Slack-style threaded comments per task with author & timestamp
- **Metrics** — Track target vs. actual for key KPIs with checkpoint milestones
- **At-Risk Strip** — Top bar highlights overdue tasks and behind-pace metrics
- **Firebase Real-time Sync** — Optional auto-sync between both users via Firebase Realtime Database
- **Offline-first** — All data persists to `localStorage`; Firebase adds cloud sync on top

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML, CSS, JavaScript (ES Modules) |
| Styling | Custom dark-mode CSS, mobile-first, Inter font |
| Drag & Drop | [SortableJS](https://sortablejs.github.io/Sortable/) via CDN |
| Real-time Sync | [Firebase Realtime Database](https://firebase.google.com/docs/database) (optional, loaded dynamically) |
| Backend | None — fully static site |

## Quick Start

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/lexidesk-campaign-tracker.git
cd lexidesk-campaign-tracker
```

### 2. Serve

The app uses ES modules, so it needs an HTTP server (won't work with `file://`).

**Option A — npx (zero install):**
```bash
npx -y serve . -l 3000
```

**Option B — VS Code Live Server:**
Right-click `index.html` → Open with Live Server

**Option C — Python:**
```bash
python -m http.server 3000
```

Then open `http://localhost:3000`

### 3. Pick Your Name

On first visit, click your name (Ashutosh or Ayush) to start.

## Firebase Setup (Optional)

To enable real-time sync between two browsers:

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (e.g., `lexidesk-tracker`)
3. Go to **Build → Realtime Database → Create Database**
4. Choose a region and start in **test mode** (or set rules below)

### 2. Get Your Config

Go to **Project Settings → General → Your apps → Add web app** and copy the config object:

```json
{
  "apiKey": "AIza...",
  "authDomain": "lexidesk-tracker.firebaseapp.com",
  "databaseURL": "https://lexidesk-tracker-default-rtdb.firebaseio.com",
  "projectId": "lexidesk-tracker",
  "storageBucket": "lexidesk-tracker.appspot.com",
  "messagingSenderId": "123456789",
  "appId": "1:123456789:web:abc123"
}
```

### 3. Set Database Rules

In **Realtime Database → Rules**, set:

```json
{
  "rules": {
    "campaign_data": {
      ".read": true,
      ".write": true
    }
  }
}
```

> ⚠️ This allows anyone with the config to read/write. Fine for a private 2-person tool. For production, add Firebase Auth.

### 4. Connect in the App

1. Open the app → click **⚙ Settings**
2. Scroll to **🔥 Firebase Real-time Sync**
3. Paste your config JSON → click **🔗 Connect**
4. You'll see a green dot and "Connected" status
5. Share the same config with Ayush — both browsers now auto-sync

## Project Structure

```
├── index.html                    # Single-page app shell
├── css/
│   └── styles.css                # Complete dark-mode design system
├── js/
│   ├── app.js                    # Main controller (routing, settings, init)
│   ├── store.js                  # Data layer (CRUD, localStorage, Firebase push)
│   ├── firebase-sync.js          # Firebase Realtime DB sync module
│   ├── seed.js                   # All 127 seed tasks + recurring expansion
│   ├── utils.js                  # Constants, date math, formatters
│   ├── components/
│   │   ├── sidebar.js            # Top bar (phase badge, day counter, sync dot)
│   │   ├── task-card.js          # Full + compact card variants
│   │   ├── task-modal.js         # Add/edit task form
│   │   ├── comments.js           # Slack-style comment threads
│   │   └── metric-form.js        # Add/edit metric form
│   └── views/
│       ├── day.js                # Day view (mobile-first, swipe nav)
│       ├── board.js              # Board view (drag-and-drop columns)
│       ├── dashboard.js          # Metrics dashboard
│       └── export.js             # Export/print view
└── README.md
```

## Data Model

### Task
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Auto-generated unique ID |
| `title` | string | Task name |
| `description` | string | Optional details |
| `day` | number | Day 1–50 (editable, movable) |
| `owner` | enum | `Ashutosh` / `Ayush` / `Both` |
| `status` | enum | `Not Started` / `In Progress` / `Blocked` / `Done` |
| `phase` | string | Auto-assigned from day number |
| `targetNumber` | number | Optional target metric |
| `actualNumber` | number | Optional actual metric |
| `comments` | array | `{ author, text, timestamp }` |

### Metric
| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Metric name |
| `target` | number | Goal value |
| `current` | number | Current value |
| `unit` | string | e.g., "meetings", "leads" |
| `checkpoint` | object | `{ day, expected }` milestone |
| `breakdown` | array | `{ segment, target, current }` sub-metrics |

### Phases
| Phase | Days | Focus |
|-------|------|-------|
| Onboarding | 1–5 | Setup, planning, tool config |
| Infrastructure | 6–12 | Domains, mailboxes, IG accounts |
| Soft Launch | 13–24 | First sends, warmup, testing |
| Full Throttle | 25–50 | Scale sends, book meetings, optimize |

## Deployment

This is a **100% static site** — no build step, no backend.

### Vercel (recommended)
```bash
npx -y vercel --yes
```

### Netlify
Drag the project folder to [app.netlify.com/drop](https://app.netlify.com/drop)

### GitHub Pages
```bash
git push origin main
# Then: repo Settings → Pages → Deploy from branch: main
```

## Daily Usage

| Action | How |
|--------|-----|
| Mark task done | Click the `○` icon — cycles through statuses |
| Quick comment | Click `💬` on a card → type → Enter |
| Add task | Blue `+` FAB → fill title + day → Save |
| Move task | Board view → drag card to another day |
| Edit anything | Click "Edit" on any card |
| Navigate days | ← → arrows, keyboard, or swipe on mobile |
| Update a metric | Dashboard → click "Edit" on metric card |
| Export for Ivan | Export view → "Copy as Text" or "Print / PDF" |
| Sync with co-pilot | Firebase auto-syncs, or Settings → Copy/Import JSON |

## License

MIT — use however you want.
