import { generateId, getPhaseForDay } from './utils.js';

// ==========================================
// Task Factory
// ==========================================

function makeTask(d) {
  return {
    id: generateId(),
    title: d.title,
    description: d.description || '',
    day: d.day,
    owner: d.owner,
    status: d.status || 'Not Started',
    phase: d.phase || getPhaseForDay(d.day).name,
    targetNumber: d.targetNumber || null,
    actualNumber: null,
    numberUnit: d.numberUnit || '',
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// ==========================================
// Recurring Task Expansion
// ==========================================

function expandRecurring(rawTasks) {
  const expanded = [];
  for (const t of rawTasks) {
    if (!t.recurring) {
      expanded.push(makeTask(t));
    } else if (t.recurring === 'daily') {
      for (let d = t.day; d <= 50; d++) {
        expanded.push(makeTask({ ...t, day: d, phase: getPhaseForDay(d).name }));
      }
    } else if (t.recurring === 'weekly') {
      // Anchor is Day 25 (whatever weekday that is), repeat every 7 days
      for (let d = t.day; d <= 50; d += 7) {
        expanded.push(makeTask({ ...t, day: d, phase: getPhaseForDay(d).name }));
      }
    }
  }
  return expanded;
}

// ==========================================
// Seed Data
// ==========================================

export function getSeedData() {
  const rawTasks = [
    // ── Day 1 — Onboarding ──
    { day: 1, phase: 'Onboarding', owner: 'Ashutosh', title: 'Send kickoff message to Ivan' },
    { day: 1, phase: 'Onboarding', owner: 'Ashutosh', title: 'Draft messaging-angle briefs (Family after-hours-miss, Criminal after-hours)' },
    { day: 1, phase: 'Onboarding', owner: 'Ayush', title: 'Schedule onboarding/implementation call with Ivan for Day 2' },

    // ── Day 2 ──
    { day: 2, phase: 'Onboarding', owner: 'Ashutosh', title: 'Shortlist domain registrar + IG account vendor' },
    { day: 2, phase: 'Onboarding', owner: 'Ashutosh', title: 'Build empty prospect-tracker template' },
    { day: 2, phase: 'Onboarding', owner: 'Ayush', title: 'Run onboarding call with Ivan',
      description: 'Lock geography, reporting cadence, calendar booking link, written SMS consent, ad budget/access, sender domain preference, Instagram handle.' },

    // ── Day 3 ──
    { day: 3, phase: 'Onboarding', owner: 'Ashutosh', title: 'Finalize domain naming convention + Manyreach workspace structure' },
    { day: 3, phase: 'Onboarding', owner: 'Ayush', title: 'Draft GTM strategy v1',
      description: 'Messaging pillars, positioning vs. voicemail/answering-service/smith.ai competitors.' },

    // ── Day 4 ──
    { day: 4, phase: 'Onboarding', owner: 'Ashutosh', title: 'Final pre-flight checklist for Day 5',
      description: 'Domain list picked, IG vendor picked, DNS record templates ready.' },
    { day: 4, phase: 'Onboarding', owner: 'Ayush', title: 'Draft lead-magnet concept + sales talk-track outline' },

    // ── Day 5 — Setup ──
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Purchase 8 domains', targetNumber: 8 },
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Purchase 10 Instagram accounts (5 active + 5 backup)', targetNumber: 10 },
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Set DNS on all 8 domains (SPF, DKIM, DMARC, tracking domain)' },
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Create 24 mailboxes (3 per domain)', targetNumber: 24 },
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Create Manyreach workspace, connect mailboxes, start email warmup',
      description: 'Runs 14-18 days, mailboxes hot ~Day 19-23' },
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Start IG warmup on all 10 accounts (min 7 days)',
      description: 'Warm backups too, not just the active 5' },
    { day: 5, phase: 'Setup', owner: 'Ashutosh', title: 'Kick off Apollo scrape — first-pass TAM', targetNumber: 6000,
      description: 'Pull ~8-10K raw before filtering. Segment split: Family/Estate 2400, Immigration 1500, Criminal 1200, PI 900.' },
    { day: 5, phase: 'Setup', owner: 'Ayush', title: 'Continue lead-magnet build and sales material draft' },

    // ── Day 6 ──
    { day: 6, phase: 'Setup', owner: 'Ashutosh', title: 'Continue Apollo pull toward 6,000-lead target; apply exclusion list per segment' },
    { day: 6, phase: 'Setup', owner: 'Ashutosh', title: 'Check warmup health (email + IG) daily' },
    { day: 6, phase: 'Setup', owner: 'Ayush', title: 'Finalize GTM doc, begin sales one-pagers per segment' },

    // ── Day 8 ──
    { day: 8, phase: 'Setup', owner: 'Ashutosh', title: 'Complete first-pass raw scrape (~8-10K raw)', targetNumber: 9000 },
    { day: 8, phase: 'Setup', owner: 'Ashutosh', title: 'Start enrichment on Family/Estate segment (decision-maker name/title)' },
    { day: 8, phase: 'Setup', owner: 'Ayush', title: 'Case-study one-pagers matched to segment/firm size' },

    // ── Day 9 ──
    { day: 9, phase: 'Setup', owner: 'Ashutosh', title: 'Verify emails (Reoon) — target 6,000 clean/verified enriched records', targetNumber: 6000 },
    { day: 9, phase: 'Setup', owner: 'Ashutosh', title: 'Load filtered lists into Manyreach sequences (paused, not sending)' },
    { day: 9, phase: 'Setup', owner: 'Ayush', title: 'Build sales call script on the 6-point buyer-psychology checklist' },

    // ── Day 11 ──
    { day: 11, phase: 'Setup', owner: 'Ashutosh', title: 'Finalize messaging-angle sequence copy for all 4 segments' },
    { day: 11, phase: 'Setup', owner: 'Ashutosh', title: 'Confirm IG accounts clean ahead of Day-12 warmup completion' },
    { day: 11, phase: 'Setup', owner: 'Ayush', title: 'QA angle copy against buyer-psychology framework' },

    // ── Day 12 — Testing ──
    { day: 12, phase: 'Testing', owner: 'Ashutosh', title: 'IG channel goes live — start low-volume DM sends on 5 active accounts',
      targetNumber: 3000, description: 'Start 5-8/day, ramp to 16/day over the first week.' },
    { day: 12, phase: 'Testing', owner: 'Ashutosh', title: 'Keep 5 backup IG accounts warming, untouched' },

    // ── Day 13 ──
    { day: 13, phase: 'Testing', owner: 'Ashutosh', title: 'Send first weekly/fortnightly report to Ivan',
      description: 'Infra status, TAM size by segment, what\'s queued.' },

    // ── Day 18 ──
    { day: 18, phase: 'Testing', owner: 'Ashutosh', title: 'Retargeting ad accounts/creative ready if budget access confirmed' },

    // ── Day 19 ──
    { day: 19, phase: 'Testing', owner: 'Ashutosh', title: 'Begin true A/B testing across email + IG DM + WhatsApp',
      description: 'Minimum 150-200 sends per angle variant per segment before calling a winner.' },
    { day: 19, phase: 'Testing', owner: 'Both', title: 'Track reply rate / positive reply rate / meeting-booked rate per angle daily' },

    // ── Day 24 ──
    { day: 24, phase: 'Testing', owner: 'Both', title: 'Joint checkpoint: pick winning angle(s) per segment, go/no-go into Scaling' },

    // ── Day 25 — Scaling (RECURRING) ──
    { day: 25, phase: 'Scaling', owner: 'Ashutosh', title: 'Push winning angle(s) to full remaining TAM', recurring: 'daily' },
    { day: 25, phase: 'Scaling', owner: 'Ashutosh', title: 'Log every reply and qualified meeting same-day', recurring: 'daily' },
    { day: 25, phase: 'Scaling', owner: 'Ashutosh', title: 'Compile and send performance report; recalculate pace toward 20-meeting guarantee', recurring: 'weekly' },
    { day: 25, phase: 'Scaling', owner: 'Ayush', title: 'Support client-facing follow-up Ivan needs; keep sales materials current', recurring: 'daily' },
    { day: 25, phase: 'Scaling', owner: 'Ayush', title: 'Review funnel/lead-magnet conversion; adjust GTM angle if segment stalls', recurring: 'weekly' },

    // ── Day 35 ──
    { day: 35, phase: 'Scaling', owner: 'Both', title: 'Hard pace check', targetNumber: 14,
      description: 'Expect ~14 of 20 qualified meetings booked (70% of timeline). If behind, escalate volume/channels immediately — contract allows this at no extra cost.' },

    // ── Day 45 ──
    { day: 45, phase: 'Scaling', owner: 'Ashutosh', title: 'Final push on warm-but-unbooked replies' },
    { day: 45, phase: 'Scaling', owner: 'Ashutosh', title: 'Compile final report; prep handoff of Client-owned deliverables (Section 13.2)' },
    { day: 45, phase: 'Scaling', owner: 'Ayush', title: 'Final GTM/sales debrief with Ivan; capture case-study-worthy wins' }
  ];

  const tasks = expandRecurring(rawTasks);

  const metrics = [
    {
      id: generateId(), name: 'Qualified meetings booked',
      target: 20, current: 0, unit: 'meetings',
      checkpoint: { day: 35, expected: 14 },
      breakdown: null, note: null
    },
    {
      id: generateId(), name: 'Verified TAM leads',
      target: 6000, current: 0, unit: 'leads',
      checkpoint: null,
      breakdown: [
        { segment: 'Family/Estate', target: 2400, current: 0 },
        { segment: 'Immigration', target: 1500, current: 0 },
        { segment: 'Criminal', target: 1200, current: 0 },
        { segment: 'PI', target: 900, current: 0 }
      ],
      note: null
    },
    {
      id: generateId(), name: 'Domains purchased',
      target: 8, current: 0, unit: 'domains',
      checkpoint: null, breakdown: null, note: null
    },
    {
      id: generateId(), name: 'Email mailboxes warm',
      target: 24, current: 0, unit: 'mailboxes',
      checkpoint: null, breakdown: null, note: null
    },
    {
      id: generateId(), name: 'Instagram accounts',
      target: 10, current: 0, unit: 'accounts',
      checkpoint: null, breakdown: null, note: '5 active + 5 backup'
    },
    {
      id: generateId(), name: 'Instagram DMs sent',
      target: 3000, current: 0, unit: 'DMs',
      checkpoint: null, breakdown: null, note: null
    },
    {
      id: generateId(), name: 'Cold emails sent',
      target: 20000, current: 0, unit: 'emails',
      checkpoint: null, breakdown: null, note: null
    },
    {
      id: generateId(), name: 'Cold SMS sent',
      target: 15000, current: 0, unit: 'SMS',
      checkpoint: null, breakdown: null,
      note: 'Blocked until written client consent on file'
    },
    {
      id: generateId(), name: 'Loom videos created',
      target: 200, current: 0, unit: 'videos',
      checkpoint: null, breakdown: null, note: null
    }
  ];

  const standingChecklist = [
    'Exclusion list re-applied any time a new lead source is added, not just at Day 5',
    'Every qualified meeting flagged with evidence the day it\'s booked (protects the 3-day dispute window)',
    'Warmup health checked daily until domains and IG accounts are fully mature',
    'Backup IG accounts stay warm and untouched until an active account needs replacing',
    'SMS batch (15,000) does not go out until Ivan\'s written consent is on file',
    '6,000-lead TAM target tracked against actual — rebalance segment split if one underdelivers'
  ];

  const campaign = {
    name: 'Lexidesk × Animohub — 50 Day Campaign',
    startDate: '2026-07-16',
    endDate: '2026-09-03'
  };

  return { campaign, tasks, metrics, standingChecklist };
}
