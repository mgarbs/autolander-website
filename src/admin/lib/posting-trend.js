// Turns the cloud's metered new-post timeline into the headline numbers on the Overview.
//
// The cloud stores one count per dealer-LOCAL calendar day (PostUsage.date), but closes its
// reporting window on the UTC date. In a US evening that window already includes "tomorrow"
// (always empty) and its own "today" total reads near zero. So "today" here is the bucket for
// the viewer's calendar date, future buckets are dropped, and period comparisons use complete
// days only (yesterday backwards) so a half-finished today never drags a trend down.

import { dayKeyDiff, localDateKey } from './account-insights.js';

const DAY_MS = 86_400_000;

export function shiftDayKey(key, deltaDays) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
  if (!match) return '';
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) + deltaDays * DAY_MS;
  return new Date(time).toISOString().slice(0, 10);
}

function bucketDayKey(bucket) {
  const source = [bucket?.startAt, bucket?.start, bucket?.key, bucket?.label]
    .find((value) => /^\d{4}-\d{2}-\d{2}/.test(String(value || '')));
  return source ? String(source).slice(0, 10) : '';
}

/** Signed change between two totals. `pct` is null when there is no baseline to divide by. */
export function periodChange(current, previous) {
  const abs = current - previous;
  return { current, previous, abs, pct: previous > 0 ? (abs / previous) * 100 : null };
}

export function buildPostingTrend(timeline, { todayKey = localDateKey() } = {}) {
  const metered = String(timeline?.basis || '').includes('post_usage_metered');
  const totals = new Map();
  for (const bucket of Array.isArray(timeline?.buckets) ? timeline.buckets : []) {
    const key = bucketDayKey(bucket);
    const total = Number(bucket?.total ?? bucket?.count);
    if (!key || !Number.isFinite(total)) continue;
    totals.set(key, (totals.get(key) || 0) + Math.max(0, total));
  }
  const days = [...totals.entries()]
    .filter(([key]) => key <= todayKey)
    .sort(([left], [right]) => (left < right ? -1 : 1))
    .map(([key, total]) => ({ key, total, isToday: key === todayKey }));

  const firstKey = days.length > 0 ? days[0].key : '';
  const completeDays = firstKey ? Math.max(0, dayKeyDiff(todayKey, firstKey) ?? 0) : 0;
  const sumBack = (fromDaysAgo, toDaysAgo) => {
    let sum = 0;
    for (let offset = fromDaysAgo; offset <= toDaysAgo; offset += 1) {
      sum += totals.get(shiftDayKey(todayKey, -offset)) || 0;
    }
    return sum;
  };

  const last7 = sumBack(1, 7);
  const last30 = sumBack(1, 30);
  return {
    available: metered && days.length > 0,
    todayKey,
    days,
    today: totals.get(todayKey) || 0,
    yesterday: sumBack(1, 1),
    last7,
    last30,
    dailyAverage7: last7 / 7,
    // A comparison is only shown when the earlier window is fully inside the data we have.
    change7: completeDays >= 14 ? periodChange(last7, sumBack(8, 14)) : null,
    change30: completeDays >= 60 ? periodChange(last30, sumBack(31, 60)) : null,
    completeDays,
  };
}

/**
 * The most recent days ending today, oldest first, at most `count` of them. A gap inside the
 * data is a real zero. Days before the first one the cloud returned are unknown, not zero, so
 * they are left out rather than drawn as an empty bar.
 */
export function recentDays(trend, count) {
  const days = trend?.days || [];
  const byKey = new Map(days.map((day) => [day.key, day]));
  const todayKey = trend?.todayKey || localDateKey();
  const firstKey = days.length > 0 ? days[0].key : todayKey;
  const result = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const key = shiftDayKey(todayKey, -offset);
    if (key < firstKey) continue;
    result.push(byKey.get(key) || { key, total: 0, isToday: key === todayKey });
  }
  return result;
}
