// Plain-language labels for the health reason codes the cloud sends (ops-analytics
// healthForAccount). A code that is not listed here is shown as-is, so a new cloud reason
// is never hidden.
const HEALTH_REASON_LABELS = new Map([
  ['no_fb_activity_7d', 'No FB activity in 7+ days (posts, renewals, or updates)'],
  ['trial_never_activated', 'Trial \u2014 never activated'],
  // Red
  ['autopilot_on_plan_blocked', 'AutoPilot blocked by the plan limit'],
  ['subscription_past_due', 'Payment past due'],
  ['no_fb_activity_14d', 'No Facebook activity in 14+ days'],
  ['all_feeds_failing', 'Every inventory feed is failing'],
  ['frequent_post_failures', '5 or more failed posts in 48 hours'],
  ['all_fb_sessions_invalid_3d', 'Every seat logged out of Facebook for 3+ days'],
  ['feed_sync_stale_7d', 'Inventory not synced in 7+ days'],
  ['feed_sync_stale_desktop_online', 'Desktop is online but not syncing inventory'],
  // Yellow
  ['fb_activity_stale_3d', 'No Facebook activity in 3+ days'],
  ['still_onboarding', 'Paying but has never posted'],
  ['feed_stale_or_failing', 'An inventory feed is failing'],
  ['feed_sync_stale', 'Inventory not synced in 48+ hours'],
  ['some_fb_sessions_invalid', 'A seat is logged out of Facebook'],
  ['outdated_desktop_version', 'Desktop app is out of date'],
  ['trial_exhausted', 'Trial posts used up'],
  ['trial_posts_low', 'Trial posts almost used up'],
  ['no_ai_credits', 'AI Studio is active with no credits left'],
  ['not_yet_healthy', 'Active, no recent Facebook activity yet'],
  // Gray
  ['no_subscription', 'No subscription'],
  ['inactive_subscription', 'Subscription canceled or unpaid'],
  ['no_paid_plan', 'Not on a paid plan'],
  ['no_active_posting_seats', 'No active posting seats'],
]);

export function healthReasonLabel(code) {
  const key = String(code ?? '');
  return HEALTH_REASON_LABELS.get(key) ?? key;
}

const FEED_HEALTH_STATES = new Set(['ok', 'stale', 'failing', 'paused', 'unchanged', 'unknown']);

export function feedHealthState(value) {
  const raw = typeof value === 'object' && value ? value.healthState || value.state || value.status : value;
  const state = String(raw || 'unknown').trim().toLowerCase();
  return FEED_HEALTH_STATES.has(state) ? state : 'unknown';
}

export function healthState(value) {
  const raw = typeof value === 'object' && value ? value.state || value.status || value.bucket : value;
  const state = String(raw || 'gray').toLowerCase();
  if (state === 'green' || state === 'healthy' || state === 'ok') return 'green';
  if (state === 'yellow' || state === 'amber' || state === 'stale' || state === 'warning') return 'yellow';
  if (state === 'red' || state === 'failing' || state === 'failed' || state === 'error') return 'red';
  return 'gray';
}

export function healthReasons(row) {
  const reasons = Array.isArray(row?.reasons) ? row.reasons : Array.isArray(row?.health?.reasons) ? row.health.reasons : [];
  return reasons
    .map((reason) => String(reason))
    .filter(Boolean)
    .map((reason) => HEALTH_REASON_LABELS.get(reason) ?? reason);
}

export function healthColor(state) {
  return { green: 'bg-emerald-400', yellow: 'bg-amber-400', red: 'bg-red-400', gray: 'bg-slate-500' }[state] || 'bg-slate-500';
}

export function formatRelative(value) {
  const date = toDate(value);
  if (!date) return 'Never';
  const diff = Date.now() - date.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.max(1, Math.floor(diff / 60000))}m ago`;
  if (diff < 172800000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 5184000000) return `${Math.floor(diff / 86400000)}d ago`;
  return formatDate(value);
}

export function formatDate(value, includeTime = false) {
  const date = toDate(value);
  if (!date) return '—';
  return includeTime ? date.toLocaleString() : date.toLocaleDateString();
}

function toDate(value) {
  if (value === undefined || value === null || value === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
