// #229 (train 1211): the admin page could only ADD credits. Support refunded an AI
// Studio invoice and had no way to take its 4200 credits back. The Worker now
// proxies POST /admin/support-adjustments/credits-rollback to the cloud lever:
// a dry-run unless the browser sends apply === true, the typed operator name as
// `by`, the Worker's own actor, and the exact admin Origin gate.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { handleAdmin } from '../worker/src/admin/router.js';
import { handleSupportCreditRollback } from '../worker/src/admin/support-adjustments.js';
import {
  creditRollbackPreviewLines,
  normalizeRemovableGrant,
  removableGrantLabel,
  supportLeverError,
} from '../src/admin/lib/support-adjustments.js';

const ENV = {
  AUTOLANDER_CLOUD_URL: 'https://cloud.example.test/',
  OPS_ADMIN_TOKEN: 'server-only-ops-token',
  ADMIN_SESSION_SECRET: 'test-admin-session-secret',
};
const AUTH = { ok: true, session: { uid: 'owner', exp: 2000000000 }, sessionId: '0123456789abcdef0123456789abcdef' };
const INPUT = {
  orgId: 'c99cbb53-9293-4fa2-a309-67070e7899eb',
  transactionId: 'txn-studio-1',
  by: 'Clay',
  note: 'Refunded AI Studio invoice',
  actor: { uid: 'browser-forgery', ip: '9.9.9.9' },
  amount: 999999,
};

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

function rollbackRequest(body = INPUT, headers = {}) {
  return new Request('https://admin.example.test/admin/support-adjustments/credits-rollback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '2001:db8::1', ...headers },
    body: JSON.stringify(body),
  });
}

test('the handler forwards only the lever fields, the operator and the Worker actor; dry-run by default', async (t) => {
  const calls = captureFetch(t);
  const result = await handleSupportCreditRollback(rollbackRequest(), ENV, AUTH);
  assert.equal(result.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://cloud.example.test/api/ops/support-adjustments/credits-rollback');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].headers.Authorization, `Bearer ${ENV.OPS_ADMIN_TOKEN}`);
  assert.deepEqual(JSON.parse(calls[0].body), {
    orgId: INPUT.orgId,
    transactionId: INPUT.transactionId,
    by: 'Clay',
    note: 'Refunded AI Studio invoice',
    actor: { uid: 'owner', sessionId: AUTH.sessionId, sessionExp: AUTH.session.exp, ip: '2001:db8::1' },
  });
});

test('apply is sent only for the literal boolean true', async (t) => {
  const calls = captureFetch(t);
  for (const apply of ['true', 1, 'yes', false, null, undefined, true]) {
    await handleSupportCreditRollback(rollbackRequest({ ...INPUT, apply }), ENV, AUTH);
    const body = JSON.parse(calls.at(-1).body);
    assert.equal(Object.hasOwn(body, 'apply'), apply === true, `apply=${JSON.stringify(apply)}`);
  }
});

test('orgId alone asks for the removable list; a missing orgId never reaches the cloud', async (t) => {
  const calls = captureFetch(t);
  await handleSupportCreditRollback(rollbackRequest({ orgId: INPUT.orgId }), ENV, AUTH);
  assert.deepEqual(Object.keys(JSON.parse(calls[0].body)).sort(), ['actor', 'orgId']);
  const refused = await handleSupportCreditRollback(rollbackRequest({ transactionId: 'x', apply: true }), ENV, AUTH);
  assert.equal(refused.status, 400);
  assert.equal(calls.length, 1);
});

test('a cloud refusal passes through with its own message', async (t) => {
  captureFetch(t, { status: 400, body: { error: 'VALIDATION', message: 'That grant (ai_booster) cannot be removed here.' } });
  const result = await handleSupportCreditRollback(rollbackRequest({ ...INPUT, apply: true }), ENV, AUTH);
  assert.equal(result.status, 400);
  assert.equal(result.body.reason, 'VALIDATION');
  assert.equal(result.body.message, 'That grant (ai_booster) cannot be removed here.');
});

test('the route needs an admin session and the exact admin Origin, then proxies', async (t) => {
  const calls = captureFetch(t);
  const anonymous = await handleAdmin(rollbackRequest(INPUT, { Origin: 'https://autolander.ai' }), ENV, {});
  assert.equal(anonymous.status, 401);
  const token = signSession({ uid: 'owner', exp: Math.floor(Date.now() / 1000) + 3600 });
  for (const origin of [undefined, 'https://evil.example', 'https://autolander.ai.evil.example']) {
    const headers = { Cookie: `al_admin=${token}`, ...(origin ? { Origin: origin } : {}) };
    const refused = await handleAdmin(rollbackRequest({ ...INPUT, apply: true }, headers), ENV, {});
    assert.equal(refused.status, 403);
    assert.deepEqual(await refused.json(), { ok: false, reason: 'origin_not_allowed' });
  }
  assert.equal(calls.length, 0);
  for (const prefix of ['/admin', '/admin-api']) {
    const request = new Request(`https://admin.example.test${prefix}/support-adjustments/credits-rollback`, {
      method: 'POST',
      headers: { Cookie: `al_admin=${token}`, Origin: 'https://autolander.ai', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...INPUT, apply: true }),
    });
    const response = await handleAdmin(request, ENV, {});
    assert.equal(response.status, 200);
  }
  assert.equal(calls.length, 2);
  assert.equal(new URL(calls[0].url).pathname, '/api/ops/support-adjustments/credits-rollback');
  assert.equal(JSON.parse(calls[0].body).apply, true);
});

test('preview lines say "balance too low" (the balance is shared), never "spent"', () => {
  const lines = creditRollbackPreviewLines({ preview: {
    grantAmount: 4200, alreadyReversed: 0, reversalExists: false, balanceBefore: 400,
    removeNow: 400, cannotRemove: 3800, cannotRemoveReason: 'balance too low', balanceAfter: 0,
  } });
  assert.equal(lines.length, 3);
  assert.match(lines[1], /Will remove now: 400 credits\. Balance 400 -> 0\./);
  assert.match(lines[2], /Cannot remove: 3,800 credits \(balance too low\)/);
  assert.ok(!lines.join(' ').toLowerCase().includes('spent'));
  assert.deepEqual(creditRollbackPreviewLines({ preview: { reversalExists: true } }), [
    'These credits were already removed once. Removing again changes nothing.',
  ]);
  assert.deepEqual(creditRollbackPreviewLines({}), []);
});

test('grant rows are normalized and labeled for the pick list', () => {
  const grant = normalizeRemovableGrant({
    id: 'txn-1', refType: 'ai_studio_invoice', refId: 'in_1', amount: 4200, createdAt: '2026-12-06T13:50:00.000Z',
    reversalExists: false, removableNow: 4200,
  });
  assert.equal(grant.id, 'txn-1');
  assert.match(removableGrantLabel(grant), /^AI Studio invoice .*: 4,200 cr$/);
  assert.match(removableGrantLabel({ ...grant, reversalExists: true }), /\(already removed\)$/);
  assert.equal(normalizeRemovableGrant(null).id, '');
});

test('lever errors show the cloud sentence; an Origin refusal reads plainly', () => {
  assert.equal(supportLeverError({ reason: 'GRANT_NOT_FOUND', serverMessage: 'No credit grant with that id exists on this account.' }),
    'No credit grant with that id exists on this account.');
  assert.equal(supportLeverError({ reason: 'origin_not_allowed', serverMessage: 'origin_not_allowed' }),
    'Open the admin page at autolander.ai to make this change.');
});
