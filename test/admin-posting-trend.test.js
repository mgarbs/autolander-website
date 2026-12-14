import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPostingTrend, periodChange, recentDays, shiftDayKey } from '../src/admin/lib/posting-trend.js';

const BASIS = 'post_usage_metered_new_posts_utc_day';

// 90 daily buckets ending on the cloud's UTC date. `totalFor(daysBeforeEnd)` gives each count.
function timeline(endKey, totalFor, count = 90) {
  const buckets = [];
  for (let back = count - 1; back >= 0; back -= 1) {
    const key = shiftDayKey(endKey, -back);
    buckets.push({ startAt: `${key}T00:00:00.000Z`, endAt: `${shiftDayKey(key, 1)}T00:00:00.000Z`, total: totalFor(back, key) });
  }
  return { basis: BASIS, bucketUnit: 'day', buckets };
}

test('shifts day keys across month and year ends', () => {
  assert.equal(shiftDayKey('2026-12-14', -14), '2026-11-30');
  assert.equal(shiftDayKey('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftDayKey('2028-03-01', -1), '2028-02-29');
  assert.equal(shiftDayKey('bad', 1), '');
});

test('today is the viewer\'s calendar day, and the cloud\'s empty UTC "tomorrow" is dropped', () => {
  // 8:30pm Eastern on 14 Dec: the cloud's window already ends on 15 Dec (UTC), which is empty.
  const data = timeline('2026-12-15', (back) => (back === 0 ? 0 : back === 1 ? 86 : back === 2 ? 341 : 100));
  const trend = buildPostingTrend(data, { todayKey: '2026-12-14' });
  assert.equal(trend.available, true);
  assert.equal(trend.today, 86, 'not the 0 the UTC-day bucket would report');
  assert.equal(trend.yesterday, 341);
  assert.equal(trend.days.at(-1).key, '2026-12-14');
  assert.equal(trend.days.at(-1).isToday, true);
  assert.equal(trend.days.some((day) => day.key === '2026-12-15'), false);
});

test('period comparisons use complete days only, so a half-finished today cannot skew them', () => {
  // Today so far: 5. Each of the 7 days before: 100. The 7 before that: 80.
  const data = timeline('2026-12-14', (back) => (back === 0 ? 5 : back <= 7 ? 100 : back <= 14 ? 80 : 50));
  const trend = buildPostingTrend(data, { todayKey: '2026-12-14' });
  assert.equal(trend.last7, 700);
  assert.deepEqual(trend.change7, { current: 700, previous: 560, abs: 140, pct: 25 });
  assert.equal(trend.last30, 7 * 100 + 7 * 80 + 16 * 50);
  assert.equal(trend.change30.previous, 30 * 50);
  assert.equal(Math.round(trend.dailyAverage7), 100);
});

test('withholds a comparison the data cannot support', () => {
  const short = timeline('2026-12-14', () => 10, 10);
  const trend = buildPostingTrend(short, { todayKey: '2026-12-14' });
  assert.equal(trend.completeDays, 9);
  assert.equal(trend.change7, null);
  assert.equal(trend.change30, null);
  assert.equal(trend.last7, 70);
});

test('a change from zero has no percentage', () => {
  assert.deepEqual(periodChange(12, 0), { current: 12, previous: 0, abs: 12, pct: null });
  assert.deepEqual(periodChange(0, 0), { current: 0, previous: 0, abs: 0, pct: null });
  assert.equal(periodChange(90, 120).pct, -25);
});

test('refuses a timeline that is not metered new posts', () => {
  const receipts = { basis: 'successful_post_delivery_receipts_including_new_posts_renewals_updates', buckets: [{ startAt: '2026-12-14T00:00:00Z', total: 4 }] };
  assert.equal(buildPostingTrend(receipts, { todayKey: '2026-12-14' }).available, false);
  assert.equal(buildPostingTrend(null, { todayKey: '2026-12-14' }).available, false);
  assert.equal(buildPostingTrend({ basis: BASIS, buckets: [] }, { todayKey: '2026-12-14' }).available, false);
});

test('recent days are zero-filled and end on today', () => {
  const data = timeline('2026-12-14', (back) => (back < 3 ? 7 : 0), 3);
  const trend = buildPostingTrend(data, { todayKey: '2026-12-14' });
  const days = recentDays(trend, 5);
  assert.deepEqual(days.map((day) => `${day.key}:${day.total}`), [
    '2026-12-10:0', '2026-12-11:0', '2026-12-12:7', '2026-12-13:7', '2026-12-14:7',
  ]);
  assert.equal(days.at(-1).isToday, true);
});
