import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMPTY_FILTERS,
  UNASSIGNED_OWNER,
  accountsToCsv,
  activeFilterChips,
  buildFacets,
  clearFilters,
  dayKeyDiff,
  decodeViewState,
  effectiveScope,
  encodeViewState,
  filterAccounts,
  hasActiveFilters,
  normalizeAccount,
  normalizeAccounts,
  planLabel,
  scopeCounts,
  sortAccounts,
  statusLabel,
  summarizeAccounts,
  toggleFilterValue,
} from '../src/admin/lib/account-insights.js';

// The viewer's clock: the evening of 14 Dec in a US timezone is already 15 Dec in UTC. The
// day keys below are dealer-local calendar days, exactly as the cloud stores them.
const NOW = Date.parse('2026-12-15T01:30:00Z');
const TODAY = '2026-12-14';
const CONTEXT = { now: NOW, todayKey: TODAY };

function raw(overrides = {}) {
  return {
    orgId: 'org-1',
    name: 'Ridgeline Motors',
    slug: 'ridgeline-motors',
    phone: '(276) 555-0142',
    plan: 'GROWTH',
    subStatus: 'active',
    seats: { occupied: 3, purchased: 3 },
    seatSummary: { total: 2, active7d: 2 },
    posts7d: 12,
    posts30d: 48,
    lastPostAt: '2026-12-14T00:00:00.000Z',
    lastActivityAt: '2026-12-14T21:10:00.000Z',
    lastActiveAt: '2026-12-15T01:00:00.000Z',
    fbConnected: true,
    autoPilotOn: true,
    feedHealth: 'ok',
    feedSyncStale: null,
    appVersion: '3.83.47',
    outdatedVersion: false,
    openTickets: 0,
    csOwner: 'Dana',
    followUp: false,
    health: 'GREEN',
    reasons: [],
    creditBalance: 40,
    currentPeriodEnd: '2027-01-02T00:00:00.000Z',
    createdAt: '2026-03-01T00:00:00.000Z',
    ...overrides,
  };
}

const FLEET = [
  raw(),
  raw({
    orgId: 'org-2', name: 'Blue Compass Auto', slug: 'blue-compass', plan: 'PRO_TEAM', csOwner: null,
    seats: { occupied: 6, purchased: 8 }, seatSummary: { total: 5, active7d: 3 },
    posts7d: 0, posts30d: 9, lastPostAt: '2026-12-05T00:00:00.000Z',
    health: 'YELLOW', reasons: ['fb_activity_stale_3d', 'outdated_desktop_version'], outdatedVersion: true,
  }),
  raw({
    orgId: 'org-3', name: 'Appalachian Truck Center', slug: 'appalachian-truck', plan: 'STARTER',
    seats: { occupied: 1, purchased: 1 }, seatSummary: { total: 0, active7d: 0 },
    posts7d: 0, posts30d: 0, lastPostAt: null, lastActivityAt: null, fbConnected: false, autoPilotOn: false,
    health: 'RED', reasons: ['no_fb_activity_14d'], followUp: true, openTickets: 2,
  }),
  raw({
    orgId: 'org-4', name: 'Sunset Imports', slug: 'sunset-imports', plan: 'FREE', subStatus: 'trialing',
    seats: { occupied: 1, purchased: 0 }, seatSummary: { total: 0, active7d: 0 },
    posts7d: 0, posts30d: 0, lastPostAt: null, lastActivityAt: null, fbConnected: false, autoPilotOn: false,
    health: 'GRAY', reasons: ['trial_never_activated'], csOwner: '', createdAt: '2026-12-08T00:00:00.000Z',
  }),
  raw({
    orgId: 'org-5', name: 'Mountain Empire Cars', slug: 'mountain-empire', plan: 'PRO', subStatus: 'canceled',
    posts7d: 0, posts30d: 2, lastPostAt: '2026-11-28T00:00:00.000Z', autoPilotOn: false,
    health: 'GRAY', reasons: ['inactive_subscription'],
  }),
  raw({
    orgId: 'org-6', name: 'Lakeside Auto Group', slug: 'lakeside', plan: 'PRO',
    seats: { occupied: 5, purchased: 4 }, seatSummary: { total: 4, active7d: 4 },
    posts7d: 30, posts30d: 110, lastPostAt: '2026-12-13T00:00:00.000Z',
    health: 'RED', reasons: ['subscription_past_due', 'frequent_post_failures'], subStatus: 'active',
  }),
];

function fleet(extra = {}) {
  return normalizeAccounts(FLEET, { ...CONTEXT, ...extra });
}

test('counts quiet days between calendar days, never between a UTC-midnight stamp and now', () => {
  // Posted today (dealer-local 14 Dec). The stored stamp is 2026-12-14T00:00Z, which is 25.5h
  // before NOW: an instant-based diff would call this "1 day ago".
  const row = normalizeAccount(raw(), CONTEXT);
  assert.equal(row.lastPostKey, '2026-12-14');
  assert.equal(row.quietDays, 0);
  assert.equal(row.recency, 'posting');
  assert.equal(dayKeyDiff('2026-12-14', '2026-12-05'), 9);
  assert.equal(dayKeyDiff('2026-03-01', '2026-02-27'), 2);
  assert.equal(dayKeyDiff('nope', '2026-02-27'), null);
});

test('buckets posting recency and keeps "30+ days or never" apart from provably new accounts', () => {
  const byId = Object.fromEntries(fleet().map((row) => [row.orgId, row]));
  assert.equal(byId['org-1'].recency, 'posting');
  assert.equal(byId['org-2'].quietDays, 9);
  assert.equal(byId['org-2'].recency, 'slowing');
  assert.equal(byId['org-5'].quietDays, 16);
  assert.equal(byId['org-5'].recency, 'quiet');
  // No post in the cloud's 30-day window on an old account: dormant OR never, we cannot tell.
  assert.equal(byId['org-3'].quietDays, null);
  assert.equal(byId['org-3'].recency, 'dormant');
  // Created a week ago and no post: this one really has never posted.
  assert.equal(byId['org-4'].recency, 'unstarted');
  // A dealer ahead of the viewer's calendar never produces a negative count.
  assert.equal(normalizeAccount(raw({ lastPostAt: '2026-12-15T00:00:00.000Z' }), CONTEXT).quietDays, 0);
  // A stamp that falls out of the window is dormant, not "quiet 14 to 29 days".
  assert.equal(normalizeAccount(raw({ lastPostAt: '2026-11-10T00:00:00.000Z' }), CONTEXT).recency, 'dormant');
  // At the soft edge of the cloud's 30-day window a single early post could already have aged
  // out, so an account that old is not called "new, no post yet".
  const noPost = { lastPostAt: null, lastActivityAt: null };
  assert.equal(normalizeAccount(raw({ ...noPost, createdAt: '2026-11-16T12:00:00.000Z' }), CONTEXT).recency, 'dormant');
  assert.equal(normalizeAccount(raw({ ...noPost, createdAt: '2026-11-20T12:00:00.000Z' }), CONTEXT).recency, 'unstarted');
  assert.equal(normalizeAccount(raw({ ...noPost, createdAt: null }), CONTEXT).recency, 'dormant');
});

test('derives paying, seats and signals the same way the cloud defines them', () => {
  const byId = Object.fromEntries(fleet().map((row) => [row.orgId, row]));
  assert.equal(byId['org-1'].paying, true);
  assert.equal(byId['org-4'].paying, false, 'trialing is not paying');
  assert.equal(byId['org-5'].paying, false, 'canceled is not paying');
  assert.equal(normalizeAccount(raw({ plan: 'FREE' }), CONTEXT).paying, false, 'active on FREE is not paying');
  assert.equal(byId['org-2'].silentSeats, 2);
  assert.equal(byId['org-1'].silentSeats, 0);
  assert.equal(byId['org-4'].status, 'trialing');
  assert.equal(normalizeAccount(raw({ subStatus: null }), CONTEXT).status, 'none');
  assert.equal(normalizeAccount(raw({ plan: '' }), CONTEXT).plan, 'NONE');
  assert.equal(byId['org-3'].health, 'red');
  assert.equal(byId['org-1'].failedPosts, null, 'unknown until the membership set is loaded');
  const withFailed = Object.fromEntries(fleet({ failedOrgIds: new Set(['org-6']) }).map((row) => [row.orgId, row]));
  assert.equal(withFailed['org-6'].failedPosts, true);
  assert.equal(withFailed['org-1'].failedPosts, false);
});

test('labels the Team plan and every subscription state, including none', () => {
  assert.equal(planLabel('PRO_TEAM'), 'Team');
  assert.equal(planLabel('starter'), 'Starter');
  assert.equal(planLabel(''), 'No plan');
  assert.equal(planLabel('ENTERPRISE_X'), 'Enterprise x');
  assert.equal(statusLabel('past_due'), 'Past due');
  assert.equal(statusLabel(null), 'No subscription');
  assert.equal(statusLabel('incomplete_expired'), 'Incomplete, expired');
});

test('drops rows without an id and keeps one row per account', () => {
  const rows = normalizeAccounts([raw(), raw({ name: 'Ridgeline Motors (renamed)' }), { name: 'no id' }, null], CONTEXT);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, 'Ridgeline Motors (renamed)');
});

test('scope decides the row set every number is computed from', () => {
  const rows = fleet();
  assert.deepEqual(scopeCounts(rows), { paying: 4, past_due: 0, trialing: 1, all: 6 });
  const paying = filterAccounts(rows, { ...EMPTY_FILTERS, scope: 'paying' });
  assert.deepEqual(paying.map((row) => row.orgId).sort(), ['org-1', 'org-2', 'org-3', 'org-6']);
  assert.deepEqual(filterAccounts(rows, { ...EMPTY_FILTERS, scope: 'trialing' }).map((row) => row.orgId), ['org-4']);
  assert.equal(filterAccounts(rows, { ...EMPTY_FILTERS, scope: 'all' }).length, 6);
});

test('a payer whose card failed is past due, not paying, and has its own scope', () => {
  const rows = normalizeAccounts([
    raw(),
    raw({ orgId: 'org-pd', name: 'Overdue Motors', subStatus: 'past_due', plan: 'PRO', health: 'RED', reasons: ['subscription_past_due'] }),
  ], CONTEXT);
  assert.deepEqual(scopeCounts(rows), { paying: 1, past_due: 1, trialing: 0, all: 2 });
  assert.deepEqual(filterAccounts(rows, { ...EMPTY_FILTERS, scope: 'paying' }).map((row) => row.orgId), ['org-1']);
  assert.deepEqual(filterAccounts(rows, { ...EMPTY_FILTERS, scope: 'past_due' }).map((row) => row.orgId), ['org-pd']);
});

test('combines facets: any value within a facet, every facet and every signal together', () => {
  const rows = fleet();
  const all = { ...EMPTY_FILTERS, scope: 'all' };
  const ids = (filters) => filterAccounts(rows, filters).map((row) => row.orgId).sort();

  assert.deepEqual(ids({ ...all, plan: ['PRO', 'PRO_TEAM'] }), ['org-2', 'org-5', 'org-6']);
  assert.deepEqual(ids({ ...all, plan: ['PRO', 'PRO_TEAM'], status: ['active'] }), ['org-2', 'org-6']);
  assert.deepEqual(ids({ ...all, health: ['red'] }), ['org-3', 'org-6']);
  assert.deepEqual(ids({ ...all, recency: ['dormant', 'unstarted'] }), ['org-3', 'org-4']);
  assert.deepEqual(ids({ ...all, reasons: ['subscription_past_due', 'no_fb_activity_14d'] }), ['org-3', 'org-6']);
  assert.deepEqual(ids({ ...all, signals: ['fb_disconnected'] }), ['org-3', 'org-4']);
  assert.deepEqual(ids({ ...all, signals: ['fb_disconnected', 'follow_up'] }), ['org-3']);
  assert.deepEqual(ids({ ...all, signals: ['silent_seats'] }), ['org-2']);
  assert.deepEqual(ids({ ...all, signals: ['over_seats'] }), ['org-6']);
  assert.deepEqual(ids({ ...all, signals: ['unused_seats'] }), ['org-2']);
  assert.deepEqual(ids({ ...all, owner: [UNASSIGNED_OWNER] }), ['org-2', 'org-4']);
  assert.deepEqual(ids({ ...all, owner: ['Dana'], health: ['red'] }), ['org-3', 'org-6']);
});

test('searches locally on account fields and accepts cloud matches on user name or email', () => {
  const rows = fleet();
  const all = { ...EMPTY_FILTERS, scope: 'all' };
  const ids = (q, options) => filterAccounts(rows, { ...all, q }, options).map((row) => row.orgId).sort();

  assert.deepEqual(ids('compass'), ['org-2']);
  assert.deepEqual(ids('auto GROUP'), ['org-6'], 'every word must match, in any case');
  assert.deepEqual(ids('2765550142').length, 6, 'digits match the phone number however it is formatted');
  assert.deepEqual(ids('org-5'), ['org-5']);
  assert.deepEqual(ids('jane@dealer.test'), [], 'user emails are not in the rows');
  assert.deepEqual(ids('jane@dealer.test', { serverMatches: new Set(['org-3']) }), ['org-3']);
});

test('a search looks at every account, whatever scope is selected', () => {
  const rows = fleet();
  const paying = { ...EMPTY_FILTERS, scope: 'paying' };
  // Sunset Imports is a trial and Mountain Empire is canceled: neither is in the paying scope.
  assert.deepEqual(filterAccounts(rows, paying).some((row) => row.orgId === 'org-4'), false);
  assert.deepEqual(filterAccounts(rows, { ...paying, q: 'sunset' }).map((row) => row.orgId), ['org-4']);
  assert.deepEqual(filterAccounts(rows, { ...paying, q: 'mountain empire' }).map((row) => row.orgId), ['org-5']);
  assert.deepEqual(
    filterAccounts(rows, { ...paying, q: 'someone@else.test' }, { serverMatches: new Set(['org-5']) }).map((row) => row.orgId),
    ['org-5'],
  );
  assert.equal(effectiveScope(paying), 'paying');
  assert.equal(effectiveScope({ ...paying, q: '  ' }), 'paying');
  assert.equal(effectiveScope({ ...paying, q: 'sunset' }), 'all');
  // The other filters still apply to a search, and facet counts follow the same rows.
  assert.deepEqual(filterAccounts(rows, { ...paying, q: 'sunset', health: ['red'] }), []);
  const facets = buildFacets(rows, { ...paying, q: 'sunset' });
  assert.equal(facets.status.items.find((item) => item.value === 'trialing').count, 1);
  assert.equal(facets.status.total, 1);
});

test('facet counts answer "how many if I picked this", with the other filters applied', () => {
  const rows = fleet({ failedOrgIds: new Set(['org-6']) });
  const filters = { ...EMPTY_FILTERS, scope: 'all', health: ['red'] };
  const facets = buildFacets(rows, filters, { failedPostsKnown: true });
  const count = (facet, value) => facets[facet].items.find((item) => item.value === value)?.count;

  // Health counts ignore the health selection itself, so the other buckets stay pickable.
  assert.equal(count('health', 'red'), 2);
  assert.equal(count('health', 'yellow'), 1);
  assert.equal(count('health', 'green'), 1);
  assert.equal(count('health', 'gray'), 2);
  assert.equal(facets.health.items.find((item) => item.value === 'red').selected, true);
  // Every other facet is narrowed to the two red accounts.
  assert.equal(count('plan', 'PRO'), 1);
  assert.equal(count('plan', 'STARTER'), 1);
  assert.equal(count('plan', 'PRO_TEAM'), undefined);
  assert.equal(count('recency', 'dormant'), 1);
  assert.equal(count('recency', 'posting'), 1);
  assert.equal(count('recency', 'slowing'), 0, 'fixed buckets stay listed at a real zero');
  assert.equal(count('signals', 'failed_posts'), 1);
  assert.equal(count('signals', 'follow_up'), 1);
  assert.equal(count('reasons', 'subscription_past_due'), 1);
  assert.equal(facets.reasons.items[0].label.length > 0, true);
  // Counts always add up to the rows the facet was counted over.
  assert.equal(facets.plan.items.reduce((sum, item) => sum + item.count, 0), facets.plan.total);
  assert.equal(facets.health.items.reduce((sum, item) => sum + item.count, 0), facets.health.total);
});

test('hides the failed-posts signal until its membership is known', () => {
  const facets = buildFacets(fleet(), { ...EMPTY_FILTERS, scope: 'all' });
  assert.equal(facets.signals.items.some((item) => item.value === 'failed_posts'), false);
});

test('a selected value with no matches stays listed so it can be switched off', () => {
  const facets = buildFacets(fleet(), { ...EMPTY_FILTERS, scope: 'paying', plan: ['FREE'] });
  const free = facets.plan.items.find((item) => item.value === 'FREE');
  assert.deepEqual({ count: free.count, selected: free.selected }, { count: 0, selected: true });
});

test('sorts every column both ways and breaks ties by name', () => {
  const rows = fleet();
  const names = (sort) => sortAccounts(rows, sort).map((row) => row.orgId);

  assert.deepEqual(names({ key: 'name', dir: 'asc' }), ['org-3', 'org-2', 'org-6', 'org-5', 'org-1', 'org-4']);
  assert.deepEqual(names({ key: 'posts30d', dir: 'desc' }).slice(0, 3), ['org-6', 'org-1', 'org-2']);
  assert.deepEqual(names({ key: 'posts30d', dir: 'asc' }).slice(0, 2), ['org-3', 'org-4']);
  // Most recent new post first; accounts with no post in the window always last.
  assert.deepEqual(names({ key: 'lastPost', dir: 'desc' }), ['org-1', 'org-6', 'org-2', 'org-5', 'org-3', 'org-4']);
  assert.deepEqual(names({ key: 'lastPost', dir: 'asc' }).slice(0, 2), ['org-3', 'org-4']);
  assert.deepEqual(names({ key: 'created', dir: 'desc' })[0], 'org-4');
  assert.deepEqual(names({ key: 'tickets', dir: 'desc' })[0], 'org-3');
  assert.deepEqual(names({ key: 'plan', dir: 'asc' })[0], 'org-3');
  // Unknown keys fall back to the default instead of silently sorting by something else.
  assert.deepEqual(names({ key: 'last_active', dir: 'desc' }), names({ key: 'priority', dir: 'asc' }));
  assert.notEqual(sortAccounts(rows, { key: 'name' }), rows, 'returns a new array');
});

test('default order puts red first, then the longest-quiet accounts', () => {
  const order = sortAccounts(fleet()).map((row) => `${row.health}:${row.orgId}`);
  assert.deepEqual(order, ['red:org-3', 'red:org-6', 'yellow:org-2', 'gray:org-4', 'gray:org-5', 'green:org-1']);
});

test('summary totals are sums of the rows they describe', () => {
  const rows = filterAccounts(fleet(), { ...EMPTY_FILTERS, scope: 'paying' });
  const summary = summarizeAccounts(rows);
  assert.equal(summary.total, 4);
  assert.equal(summary.posts7d, 12 + 0 + 0 + 30);
  assert.equal(summary.posts30d, 48 + 9 + 0 + 110);
  assert.equal(summary.seatsOccupied, 3 + 6 + 1 + 5);
  assert.equal(summary.seatsPurchased, 3 + 8 + 1 + 4);
  assert.equal(summary.repSeats, 2 + 5 + 0 + 4);
  assert.equal(summary.repSeatsActive7d, 2 + 3 + 0 + 4);
  assert.equal(summary.postedIn7d, 2);
  assert.equal(summary.quiet7plus, 2, 'slowing + quiet + dormant');
  assert.equal(summary.dormant, 1);
  assert.equal(summary.needAttention, 2);
  assert.equal(summary.watch, 1);
  assert.deepEqual(summary.planMix.map((item) => `${item.label} ${item.count}`), ['Starter 1', 'Growth 1', 'Pro 1', 'Team 1']);
  const health = Object.values(summary.healthCounts).reduce((sum, count) => sum + count, 0);
  const recency = Object.values(summary.recencyCounts).reduce((sum, count) => sum + count, 0);
  assert.equal(health, summary.total);
  assert.equal(recency, summary.total);
  assert.equal(summary.planMix.reduce((sum, item) => sum + item.count, 0), summary.total);
});

test('toggles, clears and lists active filters', () => {
  let filters = toggleFilterValue({ ...EMPTY_FILTERS }, 'health', 'red');
  filters = toggleFilterValue(filters, 'health', 'yellow');
  filters = toggleFilterValue(filters, 'signals', 'fb_disconnected');
  filters = toggleFilterValue(filters, 'owner', UNASSIGNED_OWNER);
  assert.deepEqual(filters.health, ['red', 'yellow']);
  assert.equal(hasActiveFilters(filters), true);
  assert.deepEqual(activeFilterChips(filters).map((chip) => chip.label), [
    'Needs attention', 'Watch', 'Facebook not connected', 'No CS owner assigned',
  ]);
  filters = toggleFilterValue(filters, 'health', 'red');
  assert.deepEqual(filters.health, ['yellow']);
  const cleared = clearFilters({ ...filters, scope: 'all', q: 'ridge' });
  assert.equal(hasActiveFilters(cleared), false);
  assert.equal(cleared.scope, 'all', 'clearing filters keeps the scope');
  assert.equal(hasActiveFilters({ ...EMPTY_FILTERS, q: '  ' }), false);
});

test('a view round-trips through the URL hash without the search text', () => {
  const filters = {
    ...EMPTY_FILTERS,
    scope: 'all',
    plan: ['PRO', 'PRO_TEAM'],
    health: ['red'],
    recency: ['dormant'],
    signals: ['fb_disconnected', 'follow_up'],
    reasons: ['subscription_past_due'],
    owner: [UNASSIGNED_OWNER, 'Dana', 'Jos\u00e9 N\u00fa\u00f1ez', "O'Brien & Co"],
    q: 'jane@dealer.test',
  };
  const encoded = encodeViewState(filters, { key: 'posts30d', dir: 'desc' });
  assert.equal(encoded.includes('jane'), false, 'search text can hold customer details and never enters the URL');
  const decoded = decodeViewState(`#${encoded}`);
  assert.deepEqual(decoded.filters, { ...filters, q: '' });
  assert.deepEqual(decoded.sort, { key: 'posts30d', dir: 'desc' });
  assert.equal(encodeViewState(EMPTY_FILTERS), '', 'the default view has a clean URL');
});

test('ignores unknown or hostile view state', () => {
  const decoded = decodeViewState('scope=everything&health=red,purple&last=posting,<script>&sig=nope,follow_up&sort=-bogus');
  assert.equal(decoded.filters.scope, 'paying');
  assert.deepEqual(decoded.filters.health, ['red']);
  assert.deepEqual(decoded.filters.recency, ['posting']);
  assert.deepEqual(decoded.filters.signals, ['follow_up']);
  assert.deepEqual(decoded.sort, { key: 'priority', dir: 'asc' });
});

test('exports the filtered rows as CSV with quoting and formula guards', () => {
  const rows = normalizeAccounts([
    raw({ name: 'Smith, Jones & "Sons"', csOwner: '=HYPERLINK("http://x")', phone: '+1 276 555 0142' }),
    raw({ orgId: 'org-9', name: 'No Posts Auto', lastPostAt: null, lastActivityAt: null }),
  ], CONTEXT);
  const lines = accountsToCsv(rows).trimEnd().split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[0].startsWith('Account,Slug,Org ID,Plan,Subscription,Health'), true);
  assert.equal(lines[1].startsWith('"Smith, Jones & ""Sons""",ridgeline-motors,org-1,Growth,Active,Healthy'), true);
  assert.equal(lines[1].includes(`"'=HYPERLINK(""http://x"")"`), true, 'a formula is neutralised');
  assert.equal(lines[1].includes("'+1 276 555 0142"), true);
  assert.equal(lines[2].includes('30+ or never'), true);
  const columns = lines[0].split(',').length;
  assert.equal(lines[2].split(',').length, columns, 'every row has every column');
});
