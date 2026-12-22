// #222 (train 1211): the cloud lever POST /api/ops/support-adjustments/extra-posts
// shipped in v3.83.43, but the admin page had no control for it and support has no
// GitHub to run the ops workflow. The Worker now proxies
// POST /admin/support-adjustments/extra-posts: dry-run unless apply === true, the
// typed operator name as `by`, the Worker's own actor, and the exact admin Origin.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { handleAdmin } from '../worker/src/admin/router.js';
import { handleSupportExtraPosts } from '../worker/src/admin/support-adjustments.js';
import { extraPostsCandidates, extraPostsSummaryLines } from '../src/admin/lib/support-adjustments.js';

const ENV = {
  AUTOLANDER_CLOUD_URL: 'https://cloud.example.test',
  OPS_ADMIN_TOKEN: 'server-only-ops-token',
  ADMIN_SESSION_SECRET: 'test-admin-session-secret',
};
const AUTH = { ok: true, session: { uid: 'owner', exp: 2000000000 }, sessionId: 'fedcba9876543210fedcba9876543210' };
const INPUT = { orgId: 'org-1', userId: 'user-7', extra: 4, by: 'Clay', note: 'Missed posts yesterday', limit: 99 };

function signSession(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', ENV.ADMIN_SESSION_SECRET).update(encoded).digest('hex');
  return `${encoded}.${signature}`;
}

function captureFetch(t, { status = 200, body = { ok: true, mode: 'dry-run' } } = {}) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...options });
    return Response.json(body, { status });
  });
  return calls;
}

function extraRequest(body = INPUT, headers = {}) {
  return new Request('https://admin.example.test/admin-api/support-adjustments/extra-posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9', ...headers },
    body: JSON.stringify(body),
  });
}

test('the handler forwards orgId, userId, extra, by and the Worker actor; dry-run by default', async (t) => {
  const calls = captureFetch(t);
  const result = await handleSupportExtraPosts(extraRequest(), ENV, AUTH);
  assert.equal(result.status, 200);
  assert.equal(calls[0].url, 'https://cloud.example.test/api/ops/support-adjustments/extra-posts');
  assert.equal(calls[0].headers.Authorization, `Bearer ${ENV.OPS_ADMIN_TOKEN}`);
  assert.deepEqual(JSON.parse(calls[0].body), {
    orgId: 'org-1', userId: 'user-7', extra: 4, by: 'Clay', note: 'Missed posts yesterday',
    actor: { uid: 'owner', sessionId: AUTH.sessionId, sessionExp: AUTH.session.exp, ip: '203.0.113.9' },
  });
});

test('apply is sent only for the literal boolean true', async (t) => {
  const calls = captureFetch(t);
  for (const apply of ['true', 1, false, null, undefined, true]) {
    await handleSupportExtraPosts(extraRequest({ ...INPUT, apply }), ENV, AUTH);
    assert.equal(Object.hasOwn(JSON.parse(calls.at(-1).body), 'apply'), apply === true);
  }
});

test('bad input never reaches the cloud', async (t) => {
  const calls = captureFetch(t);
  for (const body of [{ ...INPUT, orgId: '' }, { ...INPUT, userId: '' }, { ...INPUT, extra: -1 }, { ...INPUT, extra: 2.5 }, { ...INPUT, extra: 'four' }]) {
    const result = await handleSupportExtraPosts(extraRequest(body), ENV, AUTH);
    assert.equal(result.status, 400);
  }
  assert.equal(calls.length, 0);
});

test('a cloud 409 (not entitled, other org) passes through with its message', async (t) => {
  const message = 'This user has no paid posts today to add to (plan FREE, status canceled).';
  captureFetch(t, { status: 409, body: { error: 'NOT_ENTITLED', message } });
  const result = await handleSupportExtraPosts(extraRequest({ ...INPUT, apply: true }), ENV, AUTH);
  assert.equal(result.status, 409);
  assert.equal(result.body.reason, 'NOT_ENTITLED');
  assert.equal(result.body.message, message);
});

test('the route needs an admin session and the exact admin Origin, then proxies', async (t) => {
  const calls = captureFetch(t);
  const token = signSession({ uid: 'owner', exp: Math.floor(Date.now() / 1000) + 3600 });
  assert.equal((await handleAdmin(extraRequest(INPUT, { Origin: 'https://autolander.ai' }), ENV, {})).status, 401);
  const foreign = await handleAdmin(extraRequest({ ...INPUT, apply: true }, { Cookie: `al_admin=${token}`, Origin: 'https://evil.example' }), ENV, {});
  assert.equal(foreign.status, 403);
  assert.equal(calls.length, 0);
  const ok = await handleAdmin(extraRequest({ ...INPUT, apply: true }, { Cookie: `al_admin=${token}`, Origin: 'https://www.autolander.ai' }), ENV, {});
  assert.equal(ok.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(JSON.parse(calls[0].body).apply, true);
});

test('the rep list keeps only reps who can post today', () => {
  const reps = extraPostsCandidates([
    { id: 'u1', displayName: 'Ana', role: 'AGENT', canPostMarketplace: true, deactivatedAt: null },
    { id: 'u2', username: 'bob', role: 'AGENT', canPostMarketplace: false },
    { id: 'u3', displayName: 'Cy', role: 'AGENT', canPostMarketplace: true, deactivatedAt: '2026-12-01T00:00:00Z' },
    { id: 'u4', username: 'dee', role: 'ADMIN', canPostMarketplace: true },
    null,
  ]);
  assert.deepEqual(reps.map((rep) => [rep.id, rep.label]), [['u1', 'Ana'], ['u4', 'dee']]);
});

test('the preview shows limit before -> after, posts today and when it ends', () => {
  const lines = extraPostsSummaryLines({
    mode: 'dry-run', wouldChange: true, baseLimit: 5, extraAfter: 4, limitBefore: 5, limitAfter: 9, postsToday: 1,
    endsAt: '2026-12-12T05:00:00.000Z', timezone: 'America/New_York',
  });
  assert.match(lines[0], /Daily limit today: 5 -> 9 \(plan 5 \+ 4 extra\)\./);
  assert.match(lines[1], /Posted so far today: 1\. Ends at .*\(America\/New_York\)\./);
  assert.match(extraPostsSummaryLines({ mode: 'apply', changed: false, limitBefore: 9, limitAfter: 9 }).at(-1), /No change/);
});
