import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fetchAccountMatches,
  fetchAllAccounts,
  fetchFailedPostOrgIds,
  fetchPostingUsage,
} from '../src/admin/lib/analytics.js';

function mockFetch(handler) {
  const original = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url) => {
    const parsed = new URL(String(url), 'https://admin.example.test');
    const query = Object.fromEntries(parsed.searchParams);
    requests.push({ path: parsed.pathname, query });
    return { ok: true, status: 200, json: async () => handler(parsed.pathname, query) };
  };
  return { requests, restore: () => { globalThis.fetch = original; } };
}

function accountsPage(all, query) {
  const offset = Number(query.offset || 0);
  const limit = Math.min(200, Number(query.limit || 50));
  return { rows: all.slice(offset, offset + limit), total: all.length, limit, offset };
}

const ACCOUNTS = Array.from({ length: 450 }, (_, index) => ({ orgId: `org-${String(index).padStart(3, '0')}` }));

test('loads every account page in name order without forcing a cloud rebuild', async () => {
  const mock = mockFetch((_path, query) => accountsPage(ACCOUNTS, query));
  try {
    const result = await fetchAllAccounts();
    assert.equal(result.rows.length, 450);
    assert.equal(result.total, 450);
    assert.equal(result.truncated, false);
    assert.deepEqual(result.rows.map((row) => row.orgId), ACCOUNTS.map((row) => row.orgId));
    assert.deepEqual(mock.requests.map((request) => request.query.offset).sort((a, b) => a - b), ['0', '200', '400']);
    for (const request of mock.requests) {
      assert.equal(request.path, '/admin-api/analytics/accounts');
      assert.equal(request.query.sort, 'name', 'a stable order, so pages never overlap');
      assert.equal(request.query.limit <= 200, true);
      assert.equal('fresh' in request.query, false, 'routine loads let the cloud use its cache');
      assert.equal('_' in request.query, false);
      assert.equal('preset' in request.query, false, 'no server-side filtering: the browser filters');
    }
  } finally {
    mock.restore();
  }
});

test('a manual refresh rebuilds the cloud snapshot exactly once', async () => {
  const mock = mockFetch((_path, query) => accountsPage(ACCOUNTS, query));
  try {
    const result = await fetchAllAccounts({ fresh: true });
    assert.equal(result.rows.length, 450);
    const fresh = mock.requests.filter((request) => request.query.fresh === '1');
    assert.equal(fresh.length, 1);
    assert.equal(fresh[0].query.offset, '0');
    // Later pages must not be served from an older cached copy, and must not rebuild again.
    const later = mock.requests.filter((request) => request.query.offset !== '0');
    assert.equal(later.length, 2);
    for (const request of later) {
      assert.equal('fresh' in request.query, false);
      assert.equal(request.query._, result.stamp);
    }
    assert.equal(result.stamp.length > 0, true);
  } finally {
    mock.restore();
  }
});

test('reports a short load instead of pretending it has every account', async () => {
  const mock = mockFetch((_path, query) => accountsPage(ACCOUNTS, query));
  try {
    const result = await fetchAllAccounts({ maxRows: 200 });
    assert.equal(result.rows.length, 200);
    assert.equal(result.total, 450);
    assert.equal(result.truncated, true);
  } finally {
    mock.restore();
  }
});

test('collects failed-post accounts across every subscription status', async () => {
  const byStatus = { active: [{ orgId: 'a1' }, { orgId: 'a2' }], trialing: [{ orgId: 't1' }], none: [] };
  const mock = mockFetch((_path, query) => accountsPage(byStatus[query.status] || [], query));
  try {
    const ids = await fetchFailedPostOrgIds(['active', 'trialing', 'none', 'active', ''], { stamp: '77' });
    assert.deepEqual([...ids].sort(), ['a1', 'a2', 't1']);
    assert.deepEqual(mock.requests.map((request) => request.query.status).sort(), ['active', 'none', 'trialing']);
    for (const request of mock.requests) {
      assert.equal(request.query.preset, 'failed_posts');
      assert.equal(request.query._, '77');
      // A status must be sent: without one the cloud narrows this preset to paying accounts.
      assert.equal(Boolean(request.query.status), true);
    }
  } finally {
    mock.restore();
  }
});

test('returns the accounts and users the cloud matched for a search', async () => {
  const mock = mockFetch((_path, query) => ({
    rows: [
      { orgId: 'org-1', matchedUsers: [{ id: 'u1', email: 'jane@dealer.test' }] },
      { orgId: 'org-2' },
      { name: 'row without an id' },
    ],
    total: 3,
    limit: Number(query.limit),
    offset: 0,
  }));
  try {
    const result = await fetchAccountMatches('jane dealer');
    assert.deepEqual([...result.orgIds], ['org-1', 'org-2']);
    assert.deepEqual(result.matchedUsers.get('org-1'), [{ id: 'u1', email: 'jane@dealer.test' }]);
    assert.equal(result.matchedUsers.has('org-2'), false);
    assert.equal(mock.requests[0].query.q, 'jane dealer');
  } finally {
    mock.restore();
  }
});

test('pages through search matches when a broad term matches more than one page', async () => {
  const matches = Array.from({ length: 450 }, (_, index) => ({ orgId: `m-${index}` }));
  const mock = mockFetch((_path, query) => accountsPage(matches, query));
  try {
    const result = await fetchAccountMatches('gmail');
    assert.equal(result.orgIds.size, 450);
    assert.equal(result.total, 450);
    assert.equal(mock.requests.length, 3);
    for (const request of mock.requests) assert.equal(request.query.q, 'gmail');
  } finally {
    mock.restore();
  }
});

test('asks for the metered usage timeline with a single receipt row', async () => {
  const mock = mockFetch(() => ({
    rows: [],
    total: 0,
    usageTimeline: {
      basis: 'post_usage_metered_new_posts_utc_day',
      bucketUnit: 'day',
      buckets: [{ key: '2026-12-14', start: '2026-12-14T00:00:00.000Z', end: '2026-12-15T00:00:00.000Z', total: 12 }],
    },
  }));
  try {
    const usage = await fetchPostingUsage();
    assert.equal(mock.requests[0].path, '/admin-api/analytics/posts');
    assert.deepEqual(mock.requests[0].query, { days: '90', limit: '1', offset: '0' });
    assert.equal(usage.basis, 'post_usage_metered_new_posts_utc_day');
    assert.equal(usage.buckets[0].startAt, '2026-12-14T00:00:00.000Z');
    assert.equal(usage.buckets[0].total, 12);
  } finally {
    mock.restore();
  }
});
