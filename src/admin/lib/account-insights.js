// Pure logic behind the admin Overview. The cloud returns one row per account; this module
// normalises those rows once and then filters, facets, sorts and summarises them in the
// browser, so every number on the screen is computed from the same row set and every filter
// is instant. No React and no fetch here: see test/admin-account-insights.test.js.

import { healthReasonLabel, healthState } from './analytics-format.js';

const DAY_MS = 86_400_000;

export const PAID_PLANS = Object.freeze(['STARTER', 'GROWTH', 'PRO', 'PRO_TEAM']);
const PLAN_LABELS = { STARTER: 'Starter', GROWTH: 'Growth', PRO: 'Pro', PRO_TEAM: 'Team', FREE: 'Free', NONE: 'No plan' };
const PLAN_ORDER = ['STARTER', 'GROWTH', 'PRO', 'PRO_TEAM', 'FREE', 'NONE'];

const STATUS_LABELS = {
  active: 'Active',
  trialing: 'Trialing',
  past_due: 'Past due',
  unpaid: 'Unpaid',
  canceled: 'Canceled',
  incomplete: 'Incomplete',
  incomplete_expired: 'Incomplete, expired',
  paused: 'Paused',
  none: 'No subscription',
};
const STATUS_ORDER = ['active', 'trialing', 'past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired', 'paused', 'none'];

export const HEALTH_ORDER = Object.freeze(['red', 'yellow', 'green', 'gray']);
export const HEALTH_LABELS = Object.freeze({
  red: 'Needs attention',
  yellow: 'Watch',
  green: 'Healthy',
  gray: 'Inactive',
});
const HEALTH_PRIORITY = { red: 0, yellow: 1, gray: 2, green: 3 };

// The cloud only keeps the last 30 days of post counts on a row, so it cannot tell "last post
// was 31+ days ago" from "never posted". Those two share one honest bucket ('dormant'). An
// account younger than the window with no post is provably new ('unstarted').
export const POST_HISTORY_DAYS = 30;
// The cloud's window is 30 UTC days over dealer-local dates, so its edge is a day or two soft.
// Only call an account "new, no post yet" when it is clearly younger than that window.
const NEW_ACCOUNT_DAYS = POST_HISTORY_DAYS - 2;
export const RECENCY_ORDER = Object.freeze(['posting', 'slowing', 'quiet', 'dormant', 'unstarted']);
export const RECENCY_LABELS = Object.freeze({
  posting: 'Posted in the last 7 days',
  slowing: 'Quiet 7 to 13 days',
  quiet: 'Quiet 14 to 29 days',
  dormant: 'No post in 30+ days, or never',
  unstarted: 'New account, no post yet',
});
export const QUIET_RECENCY = Object.freeze(['slowing', 'quiet', 'dormant']);

// "Paying" is the cloud's own definition of an active subscriber: status active on a paid plan.
// A payer whose card failed is `past_due`, not active, so those accounts get their own scope
// instead of vanishing from the default view.
export const SCOPES = Object.freeze(['paying', 'past_due', 'trialing', 'all']);
export const SCOPE_LABELS = Object.freeze({ paying: 'Paying', past_due: 'Past due', trialing: 'Trials', all: 'All accounts' });
export const SCOPE_NOUNS = Object.freeze({
  paying: 'paying dealers',
  past_due: 'past-due accounts',
  trialing: 'trial accounts',
  all: 'accounts',
});

// Yes/no facts about an account. Selecting several narrows to accounts with ALL of them.
export const SIGNALS = Object.freeze([
  { key: 'fb_disconnected', label: 'Facebook not connected', test: (row) => !row.fbConnected },
  { key: 'silent_seats', label: 'A rep seat silent 7+ days', test: (row) => row.silentSeats > 0 },
  { key: 'failed_posts', label: 'Failed post attempts, 7 days', test: (row) => row.failedPosts === true, needs: 'failedPosts' },
  { key: 'feed_failing', label: 'Inventory feed failing', test: (row) => row.feedHealth === 'failing' },
  { key: 'feed_sync_stale', label: 'Inventory not synced in 48h+', test: (row) => row.feedSyncStale },
  { key: 'outdated_version', label: 'Desktop app out of date', test: (row) => row.outdatedVersion },
  { key: 'version_unknown', label: 'Desktop version unknown', test: (row) => !row.appVersion },
  { key: 'autopilot_on', label: 'AutoPilot on', test: (row) => row.autoPilotOn },
  { key: 'autopilot_off', label: 'AutoPilot off', test: (row) => !row.autoPilotOn },
  { key: 'open_tickets', label: 'Open support ticket', test: (row) => row.openTickets > 0 },
  { key: 'follow_up', label: 'Flagged for follow-up', test: (row) => row.followUp },
  { key: 'unassigned', label: 'No CS owner', test: (row) => !row.csOwner },
  { key: 'unused_seats', label: 'Paid seats not assigned', test: (row) => row.paying && row.seatsPurchased > row.seatsOccupied },
  { key: 'over_seats', label: 'More posting users than paid seats', test: (row) => row.paying && row.seatsOccupied > row.seatsPurchased },
]);
const SIGNAL_BY_KEY = new Map(SIGNALS.map((signal) => [signal.key, signal]));

export const UNASSIGNED_OWNER = '__unassigned__';

export const EMPTY_FILTERS = Object.freeze({
  scope: 'paying',
  plan: [],
  status: [],
  health: [],
  recency: [],
  signals: [],
  reasons: [],
  owner: [],
  q: '',
});

const LIST_FACETS = ['plan', 'status', 'health', 'recency', 'reasons', 'owner'];

export const SORT_OPTIONS = Object.freeze([
  { key: 'priority', label: 'Attention first', defaultDir: 'asc' },
  { key: 'name', label: 'Name', defaultDir: 'asc' },
  { key: 'lastPost', label: 'Last new post', defaultDir: 'desc' },
  { key: 'posts7d', label: 'New posts, 7 days', defaultDir: 'desc' },
  { key: 'posts30d', label: 'New posts, 30 days', defaultDir: 'desc' },
  { key: 'lastActivity', label: 'Last Facebook activity', defaultDir: 'desc' },
  { key: 'lastSeen', label: 'Desktop last seen', defaultDir: 'desc' },
  { key: 'seats', label: 'Seats in use', defaultDir: 'desc' },
  { key: 'tickets', label: 'Open tickets', defaultDir: 'desc' },
  { key: 'created', label: 'Newest account', defaultDir: 'desc' },
  { key: 'renewal', label: 'Renewal date', defaultDir: 'asc' },
  { key: 'plan', label: 'Plan', defaultDir: 'asc' },
]);
const SORT_KEYS = new Set(SORT_OPTIONS.map((option) => option.key));
export const DEFAULT_SORT = Object.freeze({ key: 'priority', dir: 'asc' });

export function planLabel(plan) {
  const key = text(plan).toUpperCase() || 'NONE';
  return PLAN_LABELS[key] || titleCase(key);
}

export function statusLabel(status) {
  const key = text(status).toLowerCase() || 'none';
  return STATUS_LABELS[key] || titleCase(key);
}

/** The viewer's calendar date as YYYY-MM-DD. Post counts are stored per dealer-local day. */
export function localDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Whole days from one YYYY-MM-DD key to another (later minus earlier); null when unparseable. */
export function dayKeyDiff(laterKey, earlierKey) {
  const later = dayKeyToUtc(laterKey);
  const earlier = dayKeyToUtc(earlierKey);
  if (later === null || earlier === null) return null;
  return Math.round((later - earlier) / DAY_MS);
}

export function normalizeAccount(raw, context = {}) {
  const now = finite(context.now, Date.now());
  const todayKey = context.todayKey || localDateKey(new Date(now));
  const orgId = text(raw?.orgId ?? raw?.id);
  const plan = text(raw?.plan).toUpperCase() || 'NONE';
  const status = text(raw?.subStatus).toLowerCase() || 'none';
  const reasons = (Array.isArray(raw?.reasons) ? raw.reasons : []).map((reason) => text(reason)).filter(Boolean);
  const lastPostKey = isoDayKey(raw?.lastPostAt);
  const createdAt = timeOf(raw?.createdAt);
  // lastPostAt is a calendar day (the dealer's), not an instant: count days between day keys.
  const quietDays = lastPostKey ? Math.max(0, dayKeyDiff(todayKey, lastPostKey) ?? 0) : null;
  const seatTotal = Math.max(0, finite(raw?.seatSummary?.total, 0));
  const seatActive7d = Math.min(seatTotal, Math.max(0, finite(raw?.seatSummary?.active7d, 0)));
  const paying = status === 'active' && PAID_PLANS.includes(plan);
  const name = text(raw?.name) || text(raw?.slug) || orgId || 'Unnamed account';
  const phone = text(raw?.phone);
  const csOwner = text(raw?.csOwner);
  const failedOrgIds = context.failedOrgIds instanceof Set ? context.failedOrgIds : null;

  return {
    orgId,
    name,
    slug: text(raw?.slug),
    phone,
    plan,
    status,
    paying,
    health: healthState(raw?.health),
    reasons,
    posts7d: Math.max(0, finite(raw?.posts7d, 0)),
    posts30d: Math.max(0, finite(raw?.posts30d, 0)),
    lastPostKey,
    quietDays,
    recency: recencyBucket({ quietDays, createdAt, now }),
    lastActivityAt: timeOf(raw?.lastActivityAt),
    lastSeenAt: timeOf(raw?.lastActiveAt),
    seatsOccupied: Math.max(0, finite(raw?.seats?.occupied, 0)),
    seatsPurchased: Math.max(0, finite(raw?.seats?.purchased, 0)),
    seatTotal,
    seatActive7d,
    silentSeats: seatTotal - seatActive7d,
    fbConnected: raw?.fbConnected === true,
    autoPilotOn: raw?.autoPilotOn === true,
    feedHealth: text(raw?.feedHealth).toLowerCase() || 'unknown',
    feedSyncStale: Boolean(raw?.feedSyncStale),
    feedSyncStaleHours: raw?.feedSyncStale ? finite(raw.feedSyncStale.maxHours, null) : null,
    appVersion: text(raw?.appVersion),
    outdatedVersion: raw?.outdatedVersion === true,
    openTickets: Math.max(0, finite(raw?.openTickets, 0)),
    csOwner,
    followUp: raw?.followUp === true,
    creditBalance: finite(raw?.creditBalance, 0),
    renewsAt: timeOf(raw?.currentPeriodEnd),
    createdAt,
    failedPosts: failedOrgIds ? failedOrgIds.has(orgId) : null,
    searchText: [name, raw?.slug, orgId, phone, phone.replace(/\D+/g, ''), csOwner, planLabel(plan)]
      .map((value) => text(value).toLowerCase())
      .filter(Boolean)
      .join(' '),
    raw,
  };
}

/** Normalise a full row set, dropping rows without an id and de-duplicating by account. */
export function normalizeAccounts(rawRows, context = {}) {
  const now = finite(context.now, Date.now());
  const shared = { ...context, now, todayKey: context.todayKey || localDateKey(new Date(now)) };
  const seen = new Map();
  for (const raw of Array.isArray(rawRows) ? rawRows : []) {
    const row = normalizeAccount(raw, shared);
    if (row.orgId) seen.set(row.orgId, row);
  }
  return [...seen.values()];
}

function recencyBucket({ quietDays, createdAt, now }) {
  if (quietDays === null) {
    const isNew = createdAt !== null && now - createdAt < NEW_ACCOUNT_DAYS * DAY_MS;
    return isNew ? 'unstarted' : 'dormant';
  }
  if (quietDays < 7) return 'posting';
  if (quietDays < 14) return 'slowing';
  return quietDays < POST_HISTORY_DAYS ? 'quiet' : 'dormant';
}

export function inScope(row, scope) {
  if (scope === 'paying') return row.paying;
  if (scope === 'past_due') return row.status === 'past_due';
  if (scope === 'trialing') return row.status === 'trialing';
  return true;
}

export function scopeCounts(rows) {
  const counts = { paying: 0, past_due: 0, trialing: 0, all: rows.length };
  for (const row of rows) {
    if (row.paying) counts.paying += 1;
    if (row.status === 'past_due') counts.past_due += 1;
    if (row.status === 'trialing') counts.trialing += 1;
  }
  return counts;
}

function searchTokens(q) {
  return text(q).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
}

function facetValue(row, facet) {
  if (facet === 'owner') return row.csOwner || UNASSIGNED_OWNER;
  return row[facet];
}

/** The scope a list is really drawn from: a search always looks at every account. */
export function effectiveScope(filters) {
  return searchTokens(filters?.q).length > 0 ? 'all' : filters?.scope;
}

/**
 * `skip` leaves one facet out, which is how facet counts are computed: "how many would match
 * if I changed only this facet". `serverMatches` is the set of account ids the cloud matched
 * on a user's name or email, which the rows themselves do not carry.
 *
 * A search ignores the scope: looking up a trial or canceled customer must find them even
 * while the screen is set to paying dealers.
 */
export function matchesFilters(row, filters, { skip = '', serverMatches = null, tokens } = {}) {
  const terms = tokens || searchTokens(filters.q);
  if (terms.length === 0 && !inScope(row, filters.scope)) return false;
  for (const facet of LIST_FACETS) {
    if (facet === skip) continue;
    const selected = filters[facet];
    if (!selected || selected.length === 0) continue;
    if (facet === 'reasons') {
      if (!selected.some((reason) => row.reasons.includes(reason))) return false;
    } else if (!selected.includes(facetValue(row, facet))) {
      return false;
    }
  }
  if (skip !== 'signals') {
    for (const key of filters.signals || []) {
      const signal = SIGNAL_BY_KEY.get(key);
      if (signal && !signal.test(row)) return false;
    }
  }
  if (terms.length > 0) {
    const local = terms.every((term) => row.searchText.includes(term));
    if (!local && !(serverMatches && serverMatches.has(row.orgId))) return false;
  }
  return true;
}

export function filterAccounts(rows, filters, options = {}) {
  const tokens = searchTokens(filters.q);
  return rows.filter((row) => matchesFilters(row, filters, { ...options, tokens }));
}

function orderedEntries(counts, order, selected) {
  const keys = new Set([...Object.keys(counts), ...selected]);
  const known = order.filter((key) => keys.has(key));
  const extra = [...keys].filter((key) => !order.includes(key)).sort();
  return [...known, ...extra];
}

/**
 * Every facet with a live count per value. A value's count answers "how many accounts would
 * the list show if this were the only choice in its facet", with all other filters applied.
 */
export function buildFacets(rows, filters, options = {}) {
  const tokens = searchTokens(filters.q);
  const shared = { serverMatches: options.serverMatches || null, tokens };
  const facets = {};

  const listFacet = (facet, order, labelOf) => {
    const base = rows.filter((row) => matchesFilters(row, filters, { ...shared, skip: facet }));
    const counts = {};
    for (const row of base) {
      if (facet === 'reasons') {
        for (const reason of row.reasons) counts[reason] = (counts[reason] || 0) + 1;
      } else {
        const value = facetValue(row, facet);
        counts[value] = (counts[value] || 0) + 1;
      }
    }
    const selected = filters[facet] || [];
    const keys = orderedEntries(counts, order, selected);
    const items = keys.map((value) => ({
      value,
      label: labelOf(value),
      count: counts[value] || 0,
      selected: selected.includes(value),
    }));
    return { items, total: base.length, max: Math.max(0, ...items.map((item) => item.count)) };
  };

  facets.plan = listFacet('plan', PLAN_ORDER, planLabel);
  facets.status = listFacet('status', STATUS_ORDER, statusLabel);
  facets.health = listFacet('health', HEALTH_ORDER, (value) => HEALTH_LABELS[value] || titleCase(value));
  facets.recency = listFacet('recency', RECENCY_ORDER, (value) => RECENCY_LABELS[value] || titleCase(value));
  // Fixed-order facets always list every bucket, including the empty ones: a real zero is data.
  facets.health.items = withEveryValue(facets.health.items, HEALTH_ORDER, HEALTH_LABELS);
  facets.recency.items = withEveryValue(facets.recency.items, RECENCY_ORDER, RECENCY_LABELS);

  facets.reasons = listFacet('reasons', [], healthReasonLabel);
  facets.reasons.items.sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));

  facets.owner = listFacet('owner', [], (value) => (value === UNASSIGNED_OWNER ? 'Unassigned' : value));
  facets.owner.items.sort((left, right) => (
    Number(left.value === UNASSIGNED_OWNER) - Number(right.value === UNASSIGNED_OWNER)
    || right.count - left.count
    || left.label.localeCompare(right.label)
  ));

  const signalBase = rows.filter((row) => matchesFilters(row, filters, shared));
  const selectedSignals = filters.signals || [];
  const signalItems = SIGNALS
    .filter((signal) => signal.needs !== 'failedPosts' || options.failedPostsKnown)
    .map((signal) => ({
      value: signal.key,
      label: signal.label,
      count: signalBase.reduce((sum, row) => sum + (signal.test(row) ? 1 : 0), 0),
      selected: selectedSignals.includes(signal.key),
    }));
  facets.signals = {
    items: signalItems,
    total: signalBase.length,
    max: Math.max(0, ...signalItems.map((item) => item.count)),
  };

  return facets;
}

function withEveryValue(items, order, labels) {
  const byValue = new Map(items.map((item) => [item.value, item]));
  const fixed = order.map((value) => byValue.get(value) || { value, label: labels[value], count: 0, selected: false });
  const extra = items.filter((item) => !order.includes(item.value));
  return [...fixed, ...extra];
}

const SORT_VALUE = {
  name: (row) => row.name,
  plan: (row) => {
    const index = PLAN_ORDER.indexOf(row.plan);
    return index === -1 ? PLAN_ORDER.length : index;
  },
  // Days since the last new post; an account with no post in the window sorts as the quietest.
  lastPost: (row) => (row.quietDays === null ? -Infinity : -row.quietDays),
  posts7d: (row) => row.posts7d,
  posts30d: (row) => row.posts30d,
  lastActivity: (row) => row.lastActivityAt ?? -Infinity,
  lastSeen: (row) => row.lastSeenAt ?? -Infinity,
  seats: (row) => row.seatsOccupied,
  tickets: (row) => row.openTickets,
  created: (row) => row.createdAt ?? -Infinity,
  renewal: (row) => row.renewsAt ?? Infinity,
};

function compareValues(left, right) {
  if (typeof left === 'string' || typeof right === 'string') {
    return String(left).localeCompare(String(right), undefined, { sensitivity: 'base', numeric: true });
  }
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function byNameThenId(left, right) {
  return compareValues(left.name, right.name) || compareValues(left.orgId, right.orgId);
}

function byPriority(left, right) {
  return (HEALTH_PRIORITY[left.health] ?? 9) - (HEALTH_PRIORITY[right.health] ?? 9)
    || compareValues(SORT_VALUE.lastPost(left), SORT_VALUE.lastPost(right))
    || left.posts30d - right.posts30d
    || byNameThenId(left, right);
}

export function normalizeSort(sort) {
  // An unknown key is the default order outright; it never borrows the requested direction.
  if (!SORT_KEYS.has(sort?.key)) return { ...DEFAULT_SORT };
  const key = sort.key;
  const dir = sort?.dir === 'desc' || sort?.dir === 'asc'
    ? sort.dir
    : SORT_OPTIONS.find((option) => option.key === key).defaultDir;
  return { key, dir };
}

/** Returns a new array. `priority` puts red accounts first, then the longest-quiet ones. */
export function sortAccounts(rows, sort = DEFAULT_SORT) {
  const { key, dir } = normalizeSort(sort);
  const direction = dir === 'desc' ? -1 : 1;
  const sorted = [...rows];
  if (key === 'priority') {
    sorted.sort((left, right) => direction * byPriority(left, right));
    return sorted;
  }
  const valueOf = SORT_VALUE[key];
  sorted.sort((left, right) => (
    direction * compareValues(valueOf(left), valueOf(right)) || byNameThenId(left, right)
  ));
  return sorted;
}

/** Totals for one row set. Every headline number on the Overview comes from here. */
export function summarizeAccounts(rows) {
  const summary = {
    total: rows.length,
    planCounts: {},
    healthCounts: { red: 0, yellow: 0, green: 0, gray: 0 },
    recencyCounts: { posting: 0, slowing: 0, quiet: 0, dormant: 0, unstarted: 0 },
    posts7d: 0,
    posts30d: 0,
    seatsOccupied: 0,
    seatsPurchased: 0,
    repSeats: 0,
    repSeatsActive7d: 0,
    followUps: 0,
    openTickets: 0,
  };
  for (const row of rows) {
    summary.planCounts[row.plan] = (summary.planCounts[row.plan] || 0) + 1;
    summary.healthCounts[row.health] = (summary.healthCounts[row.health] || 0) + 1;
    summary.recencyCounts[row.recency] = (summary.recencyCounts[row.recency] || 0) + 1;
    summary.posts7d += row.posts7d;
    summary.posts30d += row.posts30d;
    summary.seatsOccupied += row.seatsOccupied;
    summary.seatsPurchased += row.seatsPurchased;
    summary.repSeats += row.seatTotal;
    summary.repSeatsActive7d += row.seatActive7d;
    if (row.followUp) summary.followUps += 1;
    summary.openTickets += row.openTickets;
  }
  summary.postedIn7d = summary.recencyCounts.posting;
  summary.quiet7plus = QUIET_RECENCY.reduce((sum, key) => sum + summary.recencyCounts[key], 0);
  summary.dormant = summary.recencyCounts.dormant;
  summary.unstarted = summary.recencyCounts.unstarted;
  summary.needAttention = summary.healthCounts.red;
  summary.watch = summary.healthCounts.yellow;
  summary.planMix = PLAN_ORDER
    .filter((plan) => summary.planCounts[plan])
    .concat(Object.keys(summary.planCounts).filter((plan) => !PLAN_ORDER.includes(plan)).sort())
    .map((plan) => ({ plan, label: planLabel(plan), count: summary.planCounts[plan] }));
  return summary;
}

export function hasActiveFilters(filters) {
  return LIST_FACETS.some((facet) => (filters[facet] || []).length > 0)
    || (filters.signals || []).length > 0
    || Boolean(text(filters.q));
}

/** One removable chip per active filter value, in a stable order. */
export function activeFilterChips(filters) {
  const chips = [];
  const push = (facet, value, label) => chips.push({ facet, value, label, id: `${facet}:${value}` });
  for (const value of filters.health || []) push('health', value, HEALTH_LABELS[value] || titleCase(value));
  for (const value of filters.recency || []) push('recency', value, RECENCY_LABELS[value] || titleCase(value));
  for (const value of filters.plan || []) push('plan', value, `${planLabel(value)} plan`);
  for (const value of filters.status || []) push('status', value, statusLabel(value));
  for (const value of filters.signals || []) push('signals', value, SIGNAL_BY_KEY.get(value)?.label || titleCase(value));
  for (const value of filters.reasons || []) push('reasons', value, healthReasonLabel(value));
  for (const value of filters.owner || []) {
    push('owner', value, value === UNASSIGNED_OWNER ? 'No CS owner assigned' : `Owner: ${value}`);
  }
  return chips;
}

export function toggleFilterValue(filters, facet, value) {
  const current = Array.isArray(filters[facet]) ? filters[facet] : [];
  const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
  return { ...filters, [facet]: next };
}

export function clearFilters(filters) {
  return { ...EMPTY_FILTERS, scope: filters.scope };
}

// ---- Shareable view state -------------------------------------------------------------------
// Filters ride in the URL hash so a view can be bookmarked or pasted to a colleague. The search
// text is deliberately left out: it can hold a customer's name, email or phone number.

const URL_FACETS = [
  ['plan', 'plan'],
  ['status', 'status'],
  ['health', 'health'],
  ['recency', 'last'],
  ['signals', 'sig'],
  ['reasons', 'why'],
  ['owner', 'owner'],
];
const SAFE_VALUE = /^[A-Za-z0-9_.@ -]{1,60}$/;
// CS owner names are free text ("José", "O'Brien"); the only character a value cannot hold is
// the comma that separates values. URLSearchParams does the escaping.
const SAFE_OWNER = /^[^,\n\r\t]{1,60}$/u;
const safeValue = (facet) => (facet === 'owner' ? SAFE_OWNER : SAFE_VALUE);

export function encodeViewState(filters, sort = DEFAULT_SORT) {
  const params = new URLSearchParams();
  if (filters.scope && filters.scope !== EMPTY_FILTERS.scope) params.set('scope', filters.scope);
  for (const [facet, param] of URL_FACETS) {
    const values = (filters[facet] || []).filter((value) => safeValue(facet).test(value));
    if (values.length > 0) params.set(param, values.join(','));
  }
  const normalized = normalizeSort(sort);
  if (normalized.key !== DEFAULT_SORT.key || normalized.dir !== DEFAULT_SORT.dir) {
    params.set('sort', `${normalized.dir === 'desc' ? '-' : ''}${normalized.key}`);
  }
  return params.toString();
}

export function decodeViewState(query) {
  const params = new URLSearchParams(text(query).replace(/^[?#]/, ''));
  const filters = { ...EMPTY_FILTERS };
  const scope = params.get('scope');
  if (SCOPES.includes(scope)) filters.scope = scope;
  for (const [facet, param] of URL_FACETS) {
    const values = text(params.get(param)).split(',').map((value) => value.trim()).filter((value) => safeValue(facet).test(value));
    const allowed = facet === 'health' ? values.filter((value) => HEALTH_ORDER.includes(value))
      : facet === 'recency' ? values.filter((value) => RECENCY_ORDER.includes(value))
        : facet === 'signals' ? values.filter((value) => SIGNAL_BY_KEY.has(value))
          : values;
    filters[facet] = [...new Set(allowed)];
  }
  const rawSort = text(params.get('sort'));
  const sort = rawSort
    ? normalizeSort({ key: rawSort.replace(/^-/, ''), dir: rawSort.startsWith('-') ? 'desc' : 'asc' })
    : { ...DEFAULT_SORT };
  return { filters, sort };
}

// ---- Export ----------------------------------------------------------------------------------

const CSV_COLUMNS = [
  ['Account', (row) => row.name],
  ['Slug', (row) => row.slug],
  ['Org ID', (row) => row.orgId],
  ['Plan', (row) => planLabel(row.plan)],
  ['Subscription', (row) => statusLabel(row.status)],
  ['Health', (row) => HEALTH_LABELS[row.health] || row.health],
  ['Flagged because', (row) => row.reasons.map(healthReasonLabel).join('; ')],
  ['New posts 7d', (row) => row.posts7d],
  ['New posts 30d', (row) => row.posts30d],
  ['Last new post', (row) => row.lastPostKey || ''],
  ['Days since last new post', (row) => (row.quietDays === null ? `${POST_HISTORY_DAYS}+ or never` : row.quietDays)],
  ['Last Facebook activity', (row) => isoOrEmpty(row.lastActivityAt)],
  ['Desktop last seen', (row) => isoOrEmpty(row.lastSeenAt)],
  ['Posting users', (row) => row.seatsOccupied],
  ['Paid seats', (row) => row.seatsPurchased],
  ['Rep seats', (row) => row.seatTotal],
  ['Rep seats active 7d', (row) => row.seatActive7d],
  ['Facebook connected', (row) => yesNo(row.fbConnected)],
  ['AutoPilot', (row) => (row.autoPilotOn ? 'on' : 'off')],
  ['Feed health', (row) => row.feedHealth],
  ['Inventory sync stale', (row) => yesNo(row.feedSyncStale)],
  ['App version', (row) => row.appVersion],
  ['App out of date', (row) => yesNo(row.outdatedVersion)],
  ['Open tickets', (row) => row.openTickets],
  ['Failed post attempts 7d', (row) => (row.failedPosts === null ? '' : yesNo(row.failedPosts))],
  ['CS owner', (row) => row.csOwner],
  ['Follow-up', (row) => yesNo(row.followUp)],
  ['Phone', (row) => row.phone],
  ['Renews', (row) => isoOrEmpty(row.renewsAt).slice(0, 10)],
  ['Created', (row) => isoOrEmpty(row.createdAt).slice(0, 10)],
];

export function accountsToCsv(rows) {
  const lines = [CSV_COLUMNS.map(([header]) => csvCell(header)).join(',')];
  for (const row of rows) lines.push(CSV_COLUMNS.map(([, valueOf]) => csvCell(valueOf(row))).join(','));
  return `${lines.join('\r\n')}\r\n`;
}

function csvCell(value) {
  let cell = value === null || value === undefined ? '' : String(value);
  // A leading = + - @ would run as a formula when the file is opened in a spreadsheet.
  if (/^[=+\-@\t\r]/.test(cell) && typeof value !== 'number') cell = `'${cell}`;
  return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}

// ---- small helpers ---------------------------------------------------------------------------

function yesNo(value) {
  return value ? 'yes' : 'no';
}

function isoOrEmpty(time) {
  return time === null || time === undefined ? '' : new Date(time).toISOString();
}

function isoDayKey(value) {
  const time = timeOf(value);
  return time === null ? '' : new Date(time).toISOString().slice(0, 10);
}

function dayKeyToUtc(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(key));
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function timeOf(value) {
  if (value === undefined || value === null || value === '') return null;
  const time = value instanceof Date ? value.getTime() : typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function finite(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function text(value) {
  return value === undefined || value === null ? '' : String(value).trim();
}

function titleCase(value) {
  const words = text(value).replace(/[_-]+/g, ' ').toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : '';
}
