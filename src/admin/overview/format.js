// Display formatting shared by the Overview components. Pure functions only.

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatInt(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number).toLocaleString('en-US') : '0';
}

export function formatShare(part, whole) {
  if (!(whole > 0)) return '';
  return `${Math.round((part / whole) * 100)}%`;
}

/** "Today", "Yesterday", "9 days ago", or the honest label when the cloud cannot say. */
export function lastPostLabel(row) {
  if (row.recency === 'unstarted') return 'No post yet';
  if (row.quietDays === null) return '30+ days or never';
  if (row.quietDays === 0) return 'Today';
  if (row.quietDays === 1) return 'Yesterday';
  return `${row.quietDays} days ago`;
}

export function relativeTime(time, now = Date.now()) {
  if (time === null || time === undefined) return '';
  const diff = Math.max(0, now - time);
  if (diff < MINUTE) return 'just now';
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ago`;
  if (diff < 2 * DAY) return `${Math.floor(diff / HOUR)}h ago`;
  if (diff < 60 * DAY) return `${Math.floor(diff / DAY)}d ago`;
  return new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function keyDate(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
  return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : null;
}

/** A YYYY-MM-DD day key as "Dec 14". The key is already a calendar day, so format it in UTC. */
export function shortDay(key) {
  const date = keyDate(key);
  return date ? date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }) : '';
}

export function longDay(key) {
  const date = keyDate(key);
  return date
    ? date.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })
    : '';
}

export function clockTime(time) {
  if (!time) return '';
  return new Date(time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** A signed whole percentage ("+8%", "-3%"); empty when there is no baseline. */
export function signedPercent(pct) {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return '';
  const rounded = Math.round(pct);
  if (rounded === 0) return '0%';
  return `${rounded > 0 ? '+' : '\u2212'}${Math.abs(rounded)}%`;
}

export function plural(count, singular, pluralForm = `${singular}s`) {
  return count === 1 ? singular : pluralForm;
}

/** A round axis maximum at or above `value`, giving two even steps. */
export function niceCeiling(value) {
  if (!(value > 0)) return 2;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 4, 5, 10]) {
    if (step * magnitude >= value) return Math.max(2, step * magnitude);
  }
  return 10 * magnitude;
}
