import assert from 'node:assert/strict';
import test from 'node:test';
import { handleBillingDateSchedule } from '../worker/src/admin/billing-cycle.js';
import { ApiError, apiPost } from '../src/admin/lib/api.js';
import {
  friendlyAdjustmentError,
  scheduleNextBillingDate,
} from '../src/admin/lib/support-adjustments.js';

const SUBSCRIPTION_ID = 'sub_billing123';
const CUSTOMER_ID = 'cus_billing123';
const SCHEDULE_ID = 'sub_sched_billing123';
const SECOND_SCHEDULE_ID = 'sub_sched_billing456';
const COUPON_ID = 'FREE_MONTH_100';
const PERIOD_START = Date.UTC(2026, 7, 6, 12, 0, 0) / 1000;
const PERIOD_END = Date.UTC(2026, 8, 6, 12, 0, 0) / 1000;
const TARGET = Date.UTC(2026, 8, 17, 12, 0, 0) / 1000;
const FULL_PERIOD_END = Date.UTC(2026, 9, 17, 12, 0, 0) / 1000;
const NEXT_BILLING_DATE = '2026-09-17';
const STRIPE_VERSION = '2026-02-25.clover';
const OPERATION_ID = 'op_sep17_attempt_01';
const SECOND_OPERATION_ID = 'op_sep17_attempt_02';
// New Checkout subscriptions are created in flexible billing mode (see the
// Stripe-Version note in billing-cycle.js). Stripe does not invoice a flexible
// anchor reset on its own, which is the #232 mechanism these tests pin.
const FLEXIBLE_MODE = { type: 'flexible', flexible: { proration_discounts: 'included' } };
const CLASSIC_MODE = { type: 'classic' };

function stripeResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function subscription(overrides = {}) {
  const item = {
    id: 'si_monthly39',
    quantity: 1,
    current_period_start: PERIOD_START,
    current_period_end: PERIOD_END,
    metadata: { item_source: 'checkout' },
    price: {
      id: 'price_monthly39',
      product: 'prod_autolander',
      currency: 'usd',
      unit_amount: 3900,
      recurring: { interval: 'month', interval_count: 1 },
    },
  };
  return {
    id: SUBSCRIPTION_ID,
    customer: CUSTOMER_ID,
    status: 'active',
    schedule: null,
    billing_mode: FLEXIBLE_MODE,
    collection_method: 'charge_automatically',
    automatic_tax: { enabled: true, liability: { type: 'self' } },
    default_payment_method: 'pm_customer_default',
    invoice_settings: { issuer: { type: 'self' } },
    metadata: { orgId: 'org-safe-fixture' },
    items: { data: [item] },
    ...overrides,
  };
}

function coupon(overrides = {}) {
  return {
    id: COUPON_ID,
    valid: true,
    percent_off: 100,
    duration: 'once',
    ...overrides,
  };
}

function phase(startDate, endDate, overrides = {}) {
  return {
    start_date: startDate,
    end_date: endDate,
    items: [{
      price: 'price_monthly39',
      quantity: 1,
      metadata: { item_source: 'checkout' },
    }],
    metadata: { orgId: 'org-safe-fixture' },
    discounts: [],
    billing_cycle_anchor: 'automatic',
    proration_behavior: 'none',
    automatic_tax: { enabled: true, liability: { type: 'self' } },
    collection_method: 'charge_automatically',
    default_payment_method: 'pm_customer_default',
    invoice_settings: { issuer: { type: 'self' } },
    ...overrides,
  };
}

function createdSchedule(overrides = {}) {
  return {
    id: SCHEDULE_ID,
    status: 'active',
    subscription: SUBSCRIPTION_ID,
    billing_mode: FLEXIBLE_MODE,
    end_behavior: 'release',
    current_phase: { start_date: PERIOD_START, end_date: PERIOD_END },
    default_settings: {
      billing_cycle_anchor: 'automatic',
      collection_method: 'charge_automatically',
      automatic_tax: { enabled: true, liability: { type: 'self' } },
      default_payment_method: 'pm_customer_default',
      invoice_settings: { issuer: { type: 'self' } },
    },
    phases: [phase(PERIOD_START, PERIOD_END)],
    ...overrides,
  };
}

function updatedSchedule(overrides = {}) {
  return createdSchedule({
    metadata: {
      autolander_billing_date_operation: OPERATION_ID,
      autolander_billing_date_target: String(TARGET),
      autolander_billing_date_coupon: COUPON_ID,
    },
    phases: [
      phase(PERIOD_START, PERIOD_END),
      // Quantity 0 on the bridge: going back to 1 on the new date is an item
      // change, the only anchor reset Stripe invoices in full in flexible mode.
      phase(PERIOD_END, TARGET, {
        items: [{ price: 'price_monthly39', quantity: 0, metadata: { item_source: 'checkout' } }],
      }),
      phase(TARGET, FULL_PERIOD_END, { billing_cycle_anchor: 'phase_start' }),
    ],
    ...overrides,
  });
}

// The pre-#232 shape: identical, except the bridge keeps the paid quantity, so
// the anchor moved without an invoice (proration none) on flexible-mode
// subscriptions, or with one for the extra days only (always_invoice).
function legacyUpdatedSchedule(overrides = {}, renewalProration = 'none') {
  const schedule = updatedSchedule(overrides);
  schedule.phases[1].items[0].quantity = 1;
  schedule.phases[1].discounts = [{ source: { type: 'coupon', coupon: COUPON_ID } }];
  schedule.phases[2].proration_behavior = renewalProration;
  return schedule;
}

function request(operationId = OPERATION_ID, nextBillingDate = NEXT_BILLING_DATE) {
  return new Request('https://admin.example.test/admin-api/support-adjustments/billing-date', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subscriptionId: SUBSCRIPTION_ID,
      nextBillingDate,
      operationId,
    }),
  });
}

async function invoke(steps, env = {}, operationId = OPERATION_ID, options = {}) {
  const originalFetch = globalThis.fetch;
  const calls = [];
  const mismatches = [];
  // preflight:false declares that the handler must refuse on the subscription
  // read alone, before the pending-item and balance reads are even attempted.
  const expectedSteps = (
    options.preflight !== false
    && steps[0]?.url === subscriptionUrl
    && steps[1]?.url !== pendingInvoiceItemsUrl
    && !String(steps[1]?.url || '').includes('/subscription_schedules/')
  ) ? [
      steps[0],
      {
        url: pendingInvoiceItemsUrl,
        response: stripeResponse({ object: 'list', data: [], has_more: false }),
      },
      {
        url: customerUrl,
        response: stripeResponse({
          id: CUSTOMER_ID,
          // Both are credits under their respective Stripe response contracts,
          // so neither can create an unexpected bridge charge.
          balance: -500,
          invoice_credit_balance: { usd: 500 },
        }),
      },
      ...steps.slice(1),
    ] : steps;
  globalThis.fetch = async (input, options = {}) => {
    const call = {
      url: String(input),
      method: options.method || 'GET',
      headers: options.headers || {},
      body: options.body || '',
    };
    const step = expectedSteps[calls.length];
    calls.push(call);
    if (!step) {
      mismatches.push(`Unexpected Stripe request: ${call.method} ${call.url}`);
      return stripeResponse({ error: { message: 'Unexpected mocked request.' } }, 599);
    }
    const expectedMethod = step.method || 'GET';
    if (call.method !== expectedMethod) {
      mismatches.push(`Expected ${expectedMethod}, received ${call.method} for ${call.url}`);
    }
    if (step.url instanceof RegExp) {
      if (!step.url.test(call.url)) mismatches.push(`Unexpected URL: ${call.url}`);
    } else if (call.url !== step.url) {
      mismatches.push(`Expected ${step.url}, received ${call.url}`);
    }
    if (call.headers.Authorization !== 'Bearer sk_test_billing') {
      mismatches.push('Stripe authorization header was missing or incorrect.');
    }
    if (call.headers['Stripe-Version'] !== STRIPE_VERSION) {
      mismatches.push('Stripe-Version header was missing or incorrect.');
    }
    return typeof step.response === 'function' ? step.response(call) : step.response;
  };

  try {
    const response = await handleBillingDateSchedule(request(operationId, options.nextBillingDate), {
      STRIPE_BILLING_ADMIN_KEY: 'sk_test_billing',
      ...env,
    });
    assert.deepEqual(mismatches, []);
    assert.equal(calls.length, expectedSteps.length, 'All expected Stripe calls should run');
    return {
      response,
      // Preserve the original call indexes used by the mutation assertions;
      // allCalls exposes the read-only pending-item preflight and full order.
      calls: calls.filter((call) => (
        call.url !== pendingInvoiceItemsUrl && call.url !== customerUrl
      )),
      allCalls: calls,
    };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

const subscriptionUrl = `https://api.stripe.com/v1/subscriptions/${SUBSCRIPTION_ID}`;
const pendingInvoiceItemsUrl = `https://api.stripe.com/v1/invoiceitems?customer=${CUSTOMER_ID}&pending=true&limit=100`;
const customerUrl = `https://api.stripe.com/v1/customers/${CUSTOMER_ID}?expand%5B%5D=invoice_credit_balance`;
const defaultCouponUrl = `https://api.stripe.com/v1/coupons/${COUPON_ID}`;
const schedulesUrl = 'https://api.stripe.com/v1/subscription_schedules';
const scheduleUrl = `${schedulesUrl}/${SCHEDULE_ID}`;
const releaseUrl = `${scheduleUrl}/release`;
const secondScheduleUrl = `${schedulesUrl}/${SECOND_SCHEDULE_ID}`;
const operationKey = (operationId = OPERATION_ID) => (
  `billing-date:${SUBSCRIPTION_ID}:${TARGET}:${operationId}`
);

test('moves Sep 6 to Sep 17, provisions the managed coupon, and preserves billing settings', async () => {
  const { response, calls, allCalls } = await invoke([
    {
      url: subscriptionUrl,
      response: stripeResponse(subscription({
        // Customer discounts are inherited when phase discounts are omitted.
        customer: { id: CUSTOMER_ID, discount: { id: 'di_customer_loyalty' } },
      })),
    },
    { url: defaultCouponUrl, response: stripeResponse({ error: { code: 'resource_missing' } }, 404) },
    { url: 'https://api.stripe.com/v1/coupons', method: 'POST', response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(updatedSchedule()) },
  ]);

  assert.deepEqual(response, {
    status: 200,
    body: {
      ok: true,
      subscriptionId: SUBSCRIPTION_ID,
      scheduleId: SCHEDULE_ID,
      currentRenewalAt: PERIOD_END,
      currentRenewalIso: '2026-09-06T12:00:00.000Z',
      nextBillingAt: TARGET,
      nextBillingIso: '2026-09-17T12:00:00.000Z',
      normalBillingPeriodEndsAt: FULL_PERIOD_END,
      normalBillingPeriodEndsIso: '2026-10-17T12:00:00.000Z',
    },
  });
  assert.deepEqual(allCalls.map((call) => [call.method, call.url]), [
    ['GET', subscriptionUrl],
    ['GET', pendingInvoiceItemsUrl],
    ['GET', customerUrl],
    ['GET', defaultCouponUrl],
    ['POST', 'https://api.stripe.com/v1/coupons'],
    ['POST', schedulesUrl],
    ['POST', scheduleUrl],
  ]);

  const couponForm = new URLSearchParams(calls[2].body);
  assert.equal(couponForm.get('id'), COUPON_ID);
  assert.equal(couponForm.get('percent_off'), '100');
  assert.equal(couponForm.get('duration'), 'once');
  assert.ok(couponForm.get('name').length <= 40);
  assert.equal(calls[2].headers['Idempotency-Key'], `billing-date-coupon:${COUPON_ID}:create:v2`);

  const createForm = new URLSearchParams(calls[3].body);
  assert.equal(createForm.get('from_subscription'), SUBSCRIPTION_ID);
  assert.equal(
    calls[3].headers['Idempotency-Key'],
    `${operationKey()}:create:v3`,
  );

  const updateForm = new URLSearchParams(calls[4].body);
  assert.equal(updateForm.get('end_behavior'), 'release');
  assert.equal(updateForm.get('proration_behavior'), 'none');
  assert.equal(updateForm.get('metadata[autolander_billing_date_operation]'), OPERATION_ID);
  assert.equal(updateForm.get('metadata[autolander_billing_date_target]'), String(TARGET));
  assert.equal(updateForm.get('metadata[autolander_billing_date_coupon]'), COUPON_ID);
  assert.equal(updateForm.get('phases[0][end_date]'), String(PERIOD_END));
  assert.equal(updateForm.get('phases[1][start_date]'), String(PERIOD_END));
  assert.equal(updateForm.get('phases[1][end_date]'), String(TARGET));
  // No coupon at quantity 0: Stripe would not use it up on the $0 invoice.
  assert.equal(updateForm.has('phases[1][discounts][0][coupon]'), false);
  assert.equal(updateForm.get('phases[2][start_date]'), String(TARGET));
  assert.equal(updateForm.get('phases[2][end_date]'), String(FULL_PERIOD_END));
  assert.equal(updateForm.get('phases[2][billing_cycle_anchor]'), 'phase_start');
  // #232: no phase prorates. The bridge drops to quantity 0 and the renewal
  // phase returns to 1, so Stripe bills one full normal month on Sep 17 (proven
  // on a Stripe test clock), not a month later and not only the extra days.
  for (let index = 0; index < 3; index += 1) {
    assert.equal(updateForm.get(`phases[${index}][proration_behavior]`), 'none');
    assert.equal(updateForm.get(`phases[${index}][items][0][price]`), 'price_monthly39');
  }
  assert.equal(updateForm.get('phases[0][items][0][quantity]'), '1');
  assert.equal(updateForm.get('phases[1][items][0][quantity]'), '0');
  assert.equal(updateForm.get('phases[2][items][0][quantity]'), '1');
  assert.equal(updateForm.has('phases[0][discounts]'), false);
  assert.equal(updateForm.has('phases[2][discounts]'), false);
  assert.equal(updateForm.get('default_settings[automatic_tax][enabled]'), 'true');
  assert.equal(updateForm.get('default_settings[automatic_tax][liability][type]'), 'self');
  assert.equal(updateForm.get('default_settings[default_payment_method]'), 'pm_customer_default');
  assert.equal(updateForm.get('default_settings[invoice_settings][issuer][type]'), 'self');
  for (let index = 0; index < 3; index += 1) {
    assert.equal(updateForm.get(`phases[${index}][automatic_tax][enabled]`), 'true');
    assert.equal(updateForm.get(`phases[${index}][default_payment_method]`), 'pm_customer_default');
    assert.equal(updateForm.get(`phases[${index}][collection_method]`), 'charge_automatically');
  }
  assert.equal(
    calls[4].headers['Idempotency-Key'],
    `${operationKey()}:update`,
  );
});

test('rejects pending invoice items before creating a coupon or schedule', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    {
      url: pendingInvoiceItemsUrl,
      response: stripeResponse({
        object: 'list',
        data: [{ id: 'ii_pending_charge', customer: CUSTOMER_ID, amount: 2500 }],
        has_more: false,
      }),
    },
  ]);

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'billing_date_pending_invoice_items');
  assert.match(response.body.message, /Resolve them in Stripe/);
  assert.deepEqual(allCalls.map((call) => call.url), [subscriptionUrl, pendingInvoiceItemsUrl]);
});

for (const [label, customerBalance] of [
  ['legacy positive debit balance', { balance: 500, invoice_credit_balance: {} }],
  ['Clover currency-specific owed balance', { balance: 0, invoice_credit_balance: { usd: -500 } }],
]) {
  test(`rejects a ${label} before creating a coupon or schedule`, async () => {
    const { response, allCalls } = await invoke([
      { url: subscriptionUrl, response: stripeResponse(subscription()) },
      {
        url: pendingInvoiceItemsUrl,
        response: stripeResponse({ object: 'list', data: [], has_more: false }),
      },
      {
        url: customerUrl,
        response: stripeResponse({ id: CUSTOMER_ID, ...customerBalance }),
      },
    ]);

    assert.equal(response.status, 409);
    assert.equal(response.body.reason, 'billing_date_customer_balance');
    assert.match(response.body.message, /Resolve it in Stripe/);
    assert.deepEqual(
      allCalls.map((call) => call.url),
      [subscriptionUrl, pendingInvoiceItemsUrl, customerUrl],
    );
  });
}

test('a same-target retry recognizes the owned schedule without another mutation', async () => {
  const { response, allCalls } = await invoke([
    {
      url: subscriptionUrl,
      response: stripeResponse(subscription({ schedule: SCHEDULE_ID })),
    },
    { url: scheduleUrl, response: stripeResponse(updatedSchedule()) },
    {
      url: pendingInvoiceItemsUrl,
      response: stripeResponse({ object: 'list', data: [], has_more: false }),
    },
    {
      url: customerUrl,
      response: stripeResponse({ id: CUSTOMER_ID, balance: 0, invoice_credit_balance: {} }),
    },
  ]);

  assert.equal(response.status, 200);
  assert.equal(response.body.scheduleId, SCHEDULE_ID);
  assert.equal(allCalls.every((call) => call.method === 'GET'), true);
});

test('a same-target retry does not repeat a stale success promise after a pending charge appears', async () => {
  const { response, allCalls } = await invoke([
    {
      url: subscriptionUrl,
      response: stripeResponse(subscription({ schedule: SCHEDULE_ID })),
    },
    { url: scheduleUrl, response: stripeResponse(updatedSchedule()) },
    {
      url: pendingInvoiceItemsUrl,
      response: stripeResponse({
        object: 'list',
        data: [{ id: 'ii_added_after_schedule', customer: CUSTOMER_ID, amount: 2500 }],
        has_more: false,
      }),
    },
  ]);

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'billing_date_pending_invoice_items');
  assert.equal(allCalls.every((call) => call.method === 'GET'), true);
});

test('does not silently create a misspelled explicitly configured coupon', async () => {
  const customCouponId = 'CUSTOM_GRACE_COUPON';
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    {
      url: `https://api.stripe.com/v1/coupons/${customCouponId}`,
      response: stripeResponse({ error: { code: 'resource_missing' } }, 404),
    },
  ], { BILLING_DATE_GRACE_COUPON_ID: customCouponId });

  assert.equal(response.status, 503);
  assert.equal(response.body.reason, 'billing_date_coupon_missing');
  assert.match(response.body.message, /does not exist/);
});

test('rejects a grace coupon that can expire or run out before the bridge', async () => {
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    {
      url: defaultCouponUrl,
      response: stripeResponse(coupon({
        max_redemptions: 10,
        redeem_by: PERIOD_END - 1,
      })),
    },
  ]);

  assert.equal(response.status, 503);
  assert.equal(response.body.reason, 'billing_date_coupon_invalid');
  assert.match(response.body.message, /unrestricted/);
});

test('reports the exact missing permission when managed coupon setup is denied', async () => {
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse({ error: { code: 'resource_missing' } }, 404) },
    {
      url: 'https://api.stripe.com/v1/coupons',
      method: 'POST',
      response: stripeResponse({ error: { message: 'The key lacks coupons.write.' } }, 403),
    },
  ]);

  assert.equal(response.status, 403);
  assert.equal(response.body.reason, 'stripe_permissions_missing');
  assert.equal(response.body.stage, 'coupon setup');
  assert.match(response.body.message, /STRIPE_BILLING_ADMIN_KEY/);
  assert.match(response.body.message, /coupons\.write/);
});

test('reports schedule-create permission failures before any customer schedule exists', async () => {
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    {
      url: schedulesUrl,
      method: 'POST',
      response: stripeResponse({ error: { message: 'The key lacks subscription_schedules.write.' } }, 403),
    },
  ]);

  assert.equal(response.status, 403);
  assert.equal(response.body.reason, 'stripe_permissions_missing');
  assert.equal(response.body.stage, 'schedule creation');
  assert.match(response.body.message, /subscription_schedules\.write/);
});

test('retries an indeterminate schedule creation with the identical idempotency key', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    {
      url: schedulesUrl,
      method: 'POST',
      response: () => { throw new Error('connection reset after request write'); },
    },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(updatedSchedule()) },
  ]);

  assert.equal(response.status, 200);
  assert.equal(calls[2].headers['Idempotency-Key'], calls[3].headers['Idempotency-Key']);
  assert.equal(calls[2].headers['Idempotency-Key'], `${operationKey()}:create:v3`);
});

test('retries an incomplete 200 create response with the identical idempotency key', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse({}) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(updatedSchedule()) },
  ]);

  assert.equal(response.status, 200);
  assert.equal(calls[2].headers['Idempotency-Key'], calls[3].headers['Idempotency-Key']);
});

test('treats a still-in-use create idempotency key as outcome-unknown', async () => {
  const inUse = stripeResponse({
    error: {
      code: 'idempotency_key_in_use',
      message: 'Another request with the same idempotency key is executing.',
    },
  }, 409);
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: inUse },
    { url: schedulesUrl, method: 'POST', response: inUse },
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_create_outcome_unknown');
  assert.equal(calls[2].headers['Idempotency-Key'], calls[3].headers['Idempotency-Key']);
});

test('does not overwrite an unowned schedule after both create responses are lost', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    {
      url: schedulesUrl,
      method: 'POST',
      response: () => { throw new Error('first response lost'); },
    },
    {
      url: schedulesUrl,
      method: 'POST',
      response: () => { throw new Error('idempotent replay response lost'); },
    },
    {
      url: subscriptionUrl,
      response: stripeResponse(subscription({ schedule: SCHEDULE_ID })),
    },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_create_outcome_unknown');
  assert.equal(response.body.scheduleId, SCHEDULE_ID);
  assert.match(response.body.message, /was not modified further/i);
  assert.equal(calls[2].headers['Idempotency-Key'], calls[3].headers['Idempotency-Key']);
  assert.equal(calls.length, 5);
});

test('retries an indeterminate schedule update with the identical idempotency key', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: () => { throw new Error('update response lost'); },
    },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(updatedSchedule()) },
  ]);

  assert.equal(response.status, 200);
  assert.equal(calls[3].headers['Idempotency-Key'], calls[4].headers['Idempotency-Key']);
  assert.equal(calls[3].headers['Idempotency-Key'], `${operationKey()}:update`);
});

test('reconciles two lost update responses from the exact Stripe schedule state', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: () => { throw new Error('first update response lost'); },
    },
    {
      url: scheduleUrl,
      method: 'POST',
      response: () => { throw new Error('replayed update response lost'); },
    },
    { url: scheduleUrl, response: stripeResponse(updatedSchedule()) },
  ]);

  assert.equal(response.status, 200);
  assert.equal(calls[3].headers['Idempotency-Key'], calls[4].headers['Idempotency-Key']);
  assert.equal(calls.some((call) => call.url === releaseUrl), false);
});

test('leaves an indeterminate update for review when Stripe readback is not exact', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: () => { throw new Error('first update response lost'); },
    },
    {
      url: scheduleUrl,
      method: 'POST',
      response: () => { throw new Error('replayed update response lost'); },
    },
    { url: scheduleUrl, response: stripeResponse(createdSchedule()) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_update_outcome_unknown');
  assert.equal(calls.some((call) => call.url === releaseUrl), false);
});

test('releases a temporary schedule after an update error and retains Stripe diagnostics', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: stripeResponse({
        error: {
          message: 'Invalid phases[1][discounts].',
          code: 'parameter_invalid_empty',
          param: 'phases[1][discounts]',
        },
      }, 400, { 'request-id': 'req_schedule_update' }),
    },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 400);
  assert.equal(response.body.reason, 'billing_date_schedule_update_failed');
  assert.equal(response.body.message, 'Invalid phases[1][discounts].');
  assert.equal(response.body.code, 'parameter_invalid_empty');
  assert.equal(response.body.param, 'phases[1][discounts]');
  assert.equal(response.body.requestId, 'req_schedule_update');
  assert.equal(response.body.stage, 'schedule update');
  assert.equal(
    calls[4].headers['Idempotency-Key'],
    `${operationKey()}:rollback`,
  );
});

test('releases and rejects a Stripe response that lost automatic-tax settings', async () => {
  const unsafe = updatedSchedule({
    default_settings: {
      ...createdSchedule().default_settings,
      automatic_tax: { enabled: false },
    },
    phases: updatedSchedule().phases.map((entry) => ({
      ...entry,
      automatic_tax: { enabled: false },
    })),
  });
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(unsafe) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
  assert.match(response.body.message, /active-phase changes can persist/i);
});

const unsafeScheduleCases = [
  ['changed price and quantity', (schedule) => {
    schedule.phases[2].items[0].price = 'price_wrong';
    schedule.phases[2].items[0].quantity = 99;
  }],
  ['an extra bridge discount', (schedule) => {
    schedule.phases[1].discounts.push({ coupon: 'EXTRA_COUPON' });
  }],
  ['the bridge coupon retained on renewal', (schedule) => {
    schedule.phases[2].discounts = [{ source: { coupon: COUPON_ID } }];
  }],
  ['changed collection and payment settings', (schedule) => {
    schedule.default_settings.collection_method = 'send_invoice';
    schedule.default_settings.default_payment_method = 'pm_wrong';
    for (const entry of schedule.phases) {
      entry.collection_method = 'send_invoice';
      entry.default_payment_method = 'pm_wrong';
    }
  }],
  ['a changed invoice issuer', (schedule) => {
    schedule.default_settings.invoice_settings = {
      issuer: { type: 'account', account: 'acct_wrong' },
    };
    for (const entry of schedule.phases) {
      entry.invoice_settings = { issuer: { type: 'account', account: 'acct_wrong' } };
    }
  }],
  ['missing operation ownership metadata', (schedule) => {
    delete schedule.metadata.autolander_billing_date_operation;
  }],
  ['unexpected phase metadata', (schedule) => {
    schedule.phases[2].metadata.unexpected_webhook_flag = 'true';
  }],
  ['a different schedule ID', (schedule) => {
    schedule.id = SECOND_SCHEDULE_ID;
  }],
  ['a current phase that no longer matches the paid subscription period', (schedule) => {
    schedule.current_phase = { start_date: PERIOD_END, end_date: TARGET };
  }],
  ['a surprise invoice item and trial', (schedule) => {
    schedule.phases[2].add_invoice_items = [{ price: 'price_surprise', quantity: 1 }];
    schedule.phases[2].trial_end = FULL_PERIOD_END - 60;
  }],
  ['unexpected payment routing', (schedule) => {
    schedule.default_settings.default_source = 'card_legacy_wrong';
    schedule.default_settings.transfer_data = { destination: 'acct_wrong' };
    schedule.default_settings.on_behalf_of = 'acct_wrong';
    schedule.phases[2].application_fee_percent = 10;
  }],
  ['an unexpected automatic-tax liability', (schedule) => {
    schedule.default_settings.automatic_tax = {
      enabled: true,
      liability: { type: 'account', account: 'acct_wrong' },
    };
    for (const entry of schedule.phases) {
      entry.automatic_tax = {
        enabled: true,
        liability: { type: 'account', account: 'acct_wrong' },
      };
    }
  }],
];

for (const [label, mutate] of unsafeScheduleCases) {
  test(`rejects a nominally successful schedule with ${label}`, async () => {
    const unsafe = structuredClone(updatedSchedule());
    mutate(unsafe);
    const { response } = await invoke([
      { url: subscriptionUrl, response: stripeResponse(subscription()) },
      { url: defaultCouponUrl, response: stripeResponse(coupon()) },
      { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
      { url: scheduleUrl, method: 'POST', response: stripeResponse(unsafe) },
      { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
    ]);

    assert.equal(response.status, 502);
    assert.equal(response.body.reason, 'schedule_verification_failed');
  });
}

const unsafeSourceScheduleCases = [
  ['a wrong current-period start', (schedule) => {
    schedule.phases[0].start_date = PERIOD_START - 86400;
  }],
  ['an extra subscription item', (schedule) => {
    schedule.phases[0].items.push({ price: 'price_extra', quantity: 1, metadata: {} });
  }],
  ['changed tax, payment, and invoice settings', (schedule) => {
    schedule.default_settings.automatic_tax = { enabled: false };
    schedule.default_settings.default_payment_method = 'pm_wrong';
    schedule.default_settings.invoice_settings = {
      issuer: { type: 'account', account: 'acct_wrong' },
    };
    schedule.phases[0].automatic_tax = { enabled: false };
    schedule.phases[0].default_payment_method = 'pm_wrong';
    schedule.phases[0].invoice_settings = {
      issuer: { type: 'account', account: 'acct_wrong' },
    };
  }],
  ['a different billing mode', (schedule) => {
    schedule.billing_mode = { type: 'classic', flexible: null };
  }],
  ['metadata that does not match the subscription', (schedule) => {
    schedule.phases[0].metadata = { orgId: 'org_wrong', injected: 'true' };
    schedule.phases[0].items[0].metadata = { item_source: 'wrong' };
  }],
  ['a current phase that does not match the subscription period', (schedule) => {
    schedule.current_phase = { start_date: PERIOD_END, end_date: TARGET };
  }],
];

for (const [label, mutate] of unsafeSourceScheduleCases) {
  test(`releases a newly created source schedule with ${label}`, async () => {
    const unsafeSource = structuredClone(createdSchedule());
    mutate(unsafeSource);
    const { response } = await invoke([
      { url: subscriptionUrl, response: stripeResponse(subscription()) },
      { url: defaultCouponUrl, response: stripeResponse(coupon()) },
      { url: schedulesUrl, method: 'POST', response: stripeResponse(unsafeSource) },
      { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
    ]);

    assert.equal(response.status, 409);
    assert.equal(response.body.reason, 'unsupported_schedule');
  });
}

test('rejects an automatic-tax false-to-true change as well as true-to-false loss', async () => {
  const originalSubscription = subscription({ automatic_tax: { enabled: false } });
  const originalSchedule = createdSchedule({
    default_settings: {
      ...createdSchedule().default_settings,
      automatic_tax: { enabled: false },
    },
    phases: [phase(PERIOD_START, PERIOD_END, { automatic_tax: { enabled: false } })],
  });
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(originalSubscription) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(originalSchedule) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(updatedSchedule()) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
});

test('surfaces an emergency review message when rollback also fails', async () => {
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: stripeResponse({ error: { message: 'Schedule update failed.' } }, 400),
    },
    {
      url: releaseUrl,
      method: 'POST',
      response: stripeResponse({ error: { message: 'Release denied.' } }, 403),
    },
  ]);

  assert.equal(response.status, 400);
  assert.equal(response.body.reason, 'schedule_rollback_failed');
  assert.match(response.body.message, /review it in Stripe/i);
});

test('does not claim rollback succeeded when Stripe returns an incomplete release response', async () => {
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: stripeResponse({ error: { message: 'Schedule update failed.' } }, 400),
    },
    { url: releaseUrl, method: 'POST', response: stripeResponse({}) },
    { url: scheduleUrl, response: stripeResponse({ id: SECOND_SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 400);
  assert.equal(response.body.reason, 'schedule_rollback_failed');
  assert.match(response.body.message, /review it in Stripe/i);
});

test('a same-date retry uses a fresh operation key and updates the newly created schedule', async () => {
  const first = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: stripeResponse({ error: { message: 'Definitive update rejection.' } }, 400),
    },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);
  assert.equal(first.response.status, 400);

  const secondSchedule = createdSchedule({ id: SECOND_SCHEDULE_ID });
  const secondUpdated = updatedSchedule({
    id: SECOND_SCHEDULE_ID,
    metadata: {
      autolander_billing_date_operation: SECOND_OPERATION_ID,
      autolander_billing_date_target: String(TARGET),
      autolander_billing_date_coupon: COUPON_ID,
    },
  });
  const second = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(secondSchedule) },
    { url: secondScheduleUrl, method: 'POST', response: stripeResponse(secondUpdated) },
  ], {}, SECOND_OPERATION_ID);

  assert.equal(second.response.status, 200);
  assert.equal(first.calls[2].headers['Idempotency-Key'], `${operationKey()}:create:v3`);
  assert.equal(second.calls[2].headers['Idempotency-Key'], `${operationKey(SECOND_OPERATION_ID)}:create:v3`);
  assert.notEqual(first.calls[2].headers['Idempotency-Key'], second.calls[2].headers['Idempotency-Key']);
  assert.equal(second.calls[3].url, secondScheduleUrl);
  assert.equal(second.calls[3].headers['Idempotency-Key'], `${operationKey(SECOND_OPERATION_ID)}:update`);
});

// ---------------------------------------------------------------------------
// #232: the move must produce one normal-price invoice ON the requested date.
// On a flexible-mode subscription Stripe does not invoice an anchor reset with
// proration none, and with always_invoice it bills only the days past the free
// bridge period ($25.48 of $79 on a 10-day move, Stripe test clock 2026-12-15).
// Only an item change bills the full period, hence the quantity-0 bridge.
// ---------------------------------------------------------------------------

test('#232 a schedule whose renewal phase would not invoice on the requested date is released and named', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(legacyUpdatedSchedule()) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
  assert.equal(response.body.problem, 'renewal_phase_would_not_invoice');
  assert.equal(response.body.scheduleId, SCHEDULE_ID);
  assert.match(response.body.message, /would not charge on the requested date/);
  assert.match(response.body.message, /proration_behavior none/);
  assert.match(response.body.message, /flexible-mode/);
  assert.equal(calls[4].url, releaseUrl);
});

test('#232 a schedule that would bill only the extra days on the requested date is released and named', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(legacyUpdatedSchedule({}, 'always_invoice')) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
  assert.equal(response.body.problem, 'renewal_phase_would_not_invoice');
  assert.match(response.body.message, /always_invoice/);
  assert.match(response.body.message, /only the extra days/);
  assert.equal(calls[4].url, releaseUrl);
});

for (const [label, corrupt] of [
  ['drops the quantity-0 bridge item', (schedule) => { schedule.phases[1].items = []; }],
  ['leaves the one-time coupon on a quantity-0 bridge', (schedule) => {
    schedule.phases[1].discounts = [{ source: { type: 'coupon', coupon: COUPON_ID } }];
  }],
]) test(`#232 a Stripe response that ${label} is not accepted`, async () => {
  const unsafe = updatedSchedule();
  corrupt(unsafe);
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(unsafe) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
});

test('#232 the renewal phase must also reset the anchor on the requested date', async () => {
  const unsafe = updatedSchedule();
  unsafe.phases[2] = { ...unsafe.phases[2], billing_cycle_anchor: 'automatic' };
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(unsafe) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
  assert.equal(response.body.problem, 'renewal_phase_would_not_invoice');
  assert.match(response.body.message, /does not reset the billing cycle anchor/);
});

test('#232 an indeterminate update is not accepted from a readback that would not invoice on the date', async () => {
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: () => { throw new Error('first update response lost'); } },
    { url: scheduleUrl, method: 'POST', response: () => { throw new Error('replayed update response lost'); } },
    { url: scheduleUrl, response: stripeResponse(legacyUpdatedSchedule()) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_update_outcome_unknown');
  assert.equal(calls.some((call) => call.url === releaseUrl), false);
});

test('#232 a same-date retry against an earlier schedule that will not charge on it is refused without a write', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ schedule: SCHEDULE_ID })) },
    { url: scheduleUrl, response: stripeResponse(legacyUpdatedSchedule()) },
  ], {}, OPERATION_ID, { preflight: false });

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'billing_date_schedule_will_not_invoice');
  assert.equal(response.body.scheduleId, SCHEDULE_ID);
  assert.match(response.body.message, /proration_behavior none/);
  assert.match(response.body.message, new RegExp(`charge on ${NEXT_BILLING_DATE} is not assured`));
  assert.equal(allCalls.every((call) => call.method === 'GET'), true);
  assert.equal(allCalls.length, 2);
});

test('#232 a different-date request against such a schedule is refused the same way', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ schedule: SCHEDULE_ID })) },
    { url: scheduleUrl, response: stripeResponse(legacyUpdatedSchedule()) },
  ], {}, SECOND_OPERATION_ID, { preflight: false, nextBillingDate: '2026-09-20' });

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'billing_date_schedule_will_not_invoice');
  assert.equal(allCalls.every((call) => call.method === 'GET'), true);
});

test('#232 a repeated request for the same date recognizes the corrected shape and writes nothing', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ schedule: SCHEDULE_ID })) },
    { url: scheduleUrl, response: stripeResponse(updatedSchedule()) },
    { url: pendingInvoiceItemsUrl, response: stripeResponse({ object: 'list', data: [], has_more: false }) },
    { url: customerUrl, response: stripeResponse({ id: CUSTOMER_ID, balance: 0, invoice_credit_balance: {} }) },
  ]);

  assert.equal(response.status, 200);
  assert.equal(response.body.scheduleId, SCHEDULE_ID);
  assert.equal(response.body.nextBillingAt, TARGET);
  assert.equal(allCalls.every((call) => call.method === 'GET'), true);
});

test('#232 a repeated request for a different date while the corrected schedule is attached is refused', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ schedule: SCHEDULE_ID })) },
    { url: scheduleUrl, response: stripeResponse(updatedSchedule()) },
  ], {}, SECOND_OPERATION_ID, { preflight: false, nextBillingDate: '2026-09-20' });

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'unsupported_subscription');
  assert.match(response.body.message, /already has a Stripe schedule/);
  assert.equal(allCalls.every((call) => call.method === 'GET'), true);
});

test('#232 a classic-mode subscription keeps its quantity on the bridge: Stripe invoices a classic anchor reset itself', async () => {
  const classicSubscription = subscription({ billing_mode: CLASSIC_MODE });
  const classicCreated = createdSchedule({ billing_mode: CLASSIC_MODE });
  const classicUpdated = legacyUpdatedSchedule({ billing_mode: CLASSIC_MODE });
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(classicSubscription) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(classicCreated) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(classicUpdated) },
  ]);

  assert.equal(response.status, 200);
  const updateForm = new URLSearchParams(calls[3].body);
  assert.equal(updateForm.get('phases[2][billing_cycle_anchor]'), 'phase_start');
  assert.equal(updateForm.get('phases[1][items][0][quantity]'), '1');
  assert.equal(updateForm.get('phases[2][proration_behavior]'), 'none');
});

test('#232 a classic-mode readback with always_invoice on the renewal phase is rejected', async () => {
  const { response } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ billing_mode: CLASSIC_MODE })) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule({ billing_mode: CLASSIC_MODE })) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(legacyUpdatedSchedule({ billing_mode: CLASSIC_MODE }, 'always_invoice')) },
    { url: releaseUrl, method: 'POST', response: stripeResponse({ id: SCHEDULE_ID, status: 'released' }) },
  ]);

  assert.equal(response.status, 502);
  assert.equal(response.body.reason, 'schedule_verification_failed');
  assert.equal(response.body.problem, 'renewal_phase_would_not_invoice');
  assert.match(response.body.message, /always_invoice instead of none/);
});

test('#232 a full-month move keeps its quantity on the bridge: the requested date is the subscription\'s own cycle boundary', async () => {
  const fullMonthTarget = Date.UTC(2026, 9, 6, 12, 0, 0) / 1000;
  const fullMonthPeriodEnd = Date.UTC(2026, 10, 6, 12, 0, 0) / 1000;
  const fullMonthUpdated = createdSchedule({
    metadata: {
      autolander_billing_date_operation: OPERATION_ID,
      autolander_billing_date_target: String(fullMonthTarget),
      autolander_billing_date_coupon: COUPON_ID,
    },
    phases: [
      phase(PERIOD_START, PERIOD_END),
      phase(PERIOD_END, fullMonthTarget, {
        discounts: [{ source: { type: 'coupon', coupon: COUPON_ID } }],
      }),
      phase(fullMonthTarget, fullMonthPeriodEnd, { billing_cycle_anchor: 'phase_start' }),
    ],
  });
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription()) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(createdSchedule()) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(fullMonthUpdated) },
  ], {}, OPERATION_ID, { nextBillingDate: '2026-10-06' });

  assert.equal(response.status, 200);
  assert.equal(response.body.nextBillingAt, fullMonthTarget);
  assert.equal(response.body.normalBillingPeriodEndsAt, fullMonthPeriodEnd);
  const updateForm = new URLSearchParams(calls[3].body);
  assert.equal(updateForm.get('phases[1][end_date]'), String(fullMonthTarget));
  assert.equal(updateForm.get('phases[1][items][0][quantity]'), '1');
  assert.equal(updateForm.get('phases[1][discounts][0][coupon]'), COUPON_ID);
  assert.equal(updateForm.get('phases[2][proration_behavior]'), 'none');

  // Once the full-month bridge is the current period, a repeat request for the
  // date still recognizes the schedule: it bills that date's ordinary renewal.
  const inBridge = subscription({ schedule: SCHEDULE_ID });
  inBridge.items.data[0] = { ...inBridge.items.data[0], current_period_start: PERIOD_END, current_period_end: fullMonthTarget };
  const again = await invoke([
    { url: subscriptionUrl, response: stripeResponse(inBridge) },
    { url: scheduleUrl, response: stripeResponse({ ...fullMonthUpdated, current_phase: { start_date: PERIOD_END, end_date: fullMonthTarget } }) },
  ], {}, SECOND_OPERATION_ID, { preflight: false, nextBillingDate: '2026-10-20' });
  assert.equal(again.response.status, 409);
  assert.equal(again.response.body.reason, 'unsupported_subscription');
  assert.match(again.response.body.message, /already has a Stripe schedule/);
});

test('#232 a subscription without a reported billing mode is refused before any Stripe write', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ billing_mode: undefined })) },
  ], {}, OPERATION_ID, { preflight: false });

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'unsupported_subscription');
  assert.match(response.body.message, /billing mode/);
  assert.deepEqual(allCalls.map((call) => [call.method, call.url]), [['GET', subscriptionUrl]]);
});

const withQuantity = (schedule, quantity) => {
  for (const entry of schedule.phases) entry.items[0] = { ...entry.items[0], quantity };
  return schedule;
};

for (const [label, overrides, quantity] of [
  ['a multi-seat subscription', {}, 3],
  ['a Dealer Plan with one recorded item', { metadata: { orgId: 'org-safe-fixture', plan: 'PRO_TEAM' } }, 1],
]) {
  test(`#232 a short move of ${label} is refused before any Stripe write and names the date that works`, async () => {
    const seatSubscription = subscription(overrides);
    seatSubscription.items.data[0] = { ...seatSubscription.items.data[0], quantity };
    const { response, allCalls } = await invoke([
      { url: subscriptionUrl, response: stripeResponse(seatSubscription) },
    ], {}, OPERATION_ID, { preflight: false });

    assert.equal(response.status, 409);
    assert.equal(response.body.reason, 'billing_date_multi_seat_short_move');
    assert.match(response.body.message, /2026-10-06/);
    assert.deepEqual(allCalls.map((call) => call.method), ['GET']);
  });
}

test('#232 a full-month move of a multi-seat subscription carries its seats into every phase', async () => {
  const seats = 3;
  const fullMonthTarget = Date.UTC(2026, 9, 6, 12, 0, 0) / 1000;
  const fullMonthPeriodEnd = Date.UTC(2026, 10, 6, 12, 0, 0) / 1000;
  const seatSubscription = subscription();
  seatSubscription.items.data[0] = { ...seatSubscription.items.data[0], quantity: seats };
  const { response, calls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(seatSubscription) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(withQuantity(createdSchedule(), seats)) },
    {
      url: scheduleUrl,
      method: 'POST',
      response: stripeResponse(withQuantity(createdSchedule({
        metadata: {
          autolander_billing_date_operation: OPERATION_ID,
          autolander_billing_date_target: String(fullMonthTarget),
          autolander_billing_date_coupon: COUPON_ID,
        },
        phases: [
          phase(PERIOD_START, PERIOD_END),
          phase(PERIOD_END, fullMonthTarget, { discounts: [{ source: { type: 'coupon', coupon: COUPON_ID } }] }),
          phase(fullMonthTarget, fullMonthPeriodEnd, { billing_cycle_anchor: 'phase_start' }),
        ],
      }), seats)),
    },
  ], {}, OPERATION_ID, { nextBillingDate: '2026-10-06' });

  assert.equal(response.status, 200);
  const updateForm = new URLSearchParams(calls[3].body);
  for (let index = 0; index < 3; index += 1) {
    assert.equal(updateForm.get(`phases[${index}][items][0][quantity]`), String(seats));
  }
});

test('#232 a subscription left at quantity 0 is refused with the reason, not treated as one seat', async () => {
  const stuck = subscription();
  stuck.items.data[0] = { ...stuck.items.data[0], quantity: 0 };
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(stuck) },
  ], {}, OPERATION_ID, { preflight: false });

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'unsupported_subscription');
  assert.match(response.body.message, /quantity 0/);
  assert.deepEqual(allCalls.map((call) => call.method), ['GET']);
});

test('#232 a month-end renewal: the clamped month end is a full-month move, an earlier date is a short move', async () => {
  const monthEndStart = Date.UTC(2026, 11, 31, 12, 0, 0) / 1000;
  const monthEndRenewal = Date.UTC(2027, 0, 31, 12, 0, 0) / 1000;
  const monthEndSubscription = subscription();
  monthEndSubscription.items.data[0] = {
    ...monthEndSubscription.items.data[0],
    current_period_start: monthEndStart,
    current_period_end: monthEndRenewal,
  };
  const monthEndCreated = createdSchedule({
    current_phase: { start_date: monthEndStart, end_date: monthEndRenewal },
    phases: [phase(monthEndStart, monthEndRenewal)],
  });
  const monthEndUpdated = (target, fullPeriodEnd, bridgeQuantity) => createdSchedule({
    current_phase: { start_date: monthEndStart, end_date: monthEndRenewal },
    metadata: {
      autolander_billing_date_operation: OPERATION_ID,
      autolander_billing_date_target: String(target),
      autolander_billing_date_coupon: COUPON_ID,
    },
    phases: [
      phase(monthEndStart, monthEndRenewal),
      phase(monthEndRenewal, target, {
        items: [{ price: 'price_monthly39', quantity: bridgeQuantity, metadata: { item_source: 'checkout' } }],
        discounts: bridgeQuantity === 0 ? [] : [{ source: { type: 'coupon', coupon: COUPON_ID } }],
      }),
      phase(target, fullPeriodEnd, { billing_cycle_anchor: 'phase_start' }),
    ],
  });

  // Jan 31 -> Feb 28 is the clamped one-month maximum, i.e. Stripe's own next
  // cycle date for a Jan 31 anchor, so it is the full-month shape.
  const clampedTarget = Date.UTC(2027, 1, 28, 12, 0, 0) / 1000;
  const clampedPeriodEnd = Date.UTC(2027, 2, 28, 12, 0, 0) / 1000;
  const clamped = await invoke([
    { url: subscriptionUrl, response: stripeResponse(monthEndSubscription) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(monthEndCreated) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(monthEndUpdated(clampedTarget, clampedPeriodEnd, 1)) },
  ], {}, OPERATION_ID, { nextBillingDate: '2027-02-28' });
  assert.equal(clamped.response.status, 200);
  assert.equal(clamped.response.body.nextBillingAt, clampedTarget);
  assert.equal(clamped.response.body.normalBillingPeriodEndsAt, clampedPeriodEnd);
  assert.equal(new URLSearchParams(clamped.calls[3].body).get('phases[1][items][0][quantity]'), '1');

  // Jan 31 -> Feb 10 is a short move; its renewal phase ends Mar 10.
  const shortTarget = Date.UTC(2027, 1, 10, 12, 0, 0) / 1000;
  const shortPeriodEnd = Date.UTC(2027, 2, 10, 12, 0, 0) / 1000;
  const short = await invoke([
    { url: subscriptionUrl, response: stripeResponse(monthEndSubscription) },
    { url: defaultCouponUrl, response: stripeResponse(coupon()) },
    { url: schedulesUrl, method: 'POST', response: stripeResponse(monthEndCreated) },
    { url: scheduleUrl, method: 'POST', response: stripeResponse(monthEndUpdated(shortTarget, shortPeriodEnd, 0)) },
  ], {}, OPERATION_ID, { nextBillingDate: '2027-02-10' });
  assert.equal(short.response.status, 200);
  assert.equal(short.response.body.nextBillingAt, shortTarget);
  assert.equal(short.response.body.normalBillingPeriodEndsAt, shortPeriodEnd);
  const shortForm = new URLSearchParams(short.calls[3].body);
  assert.equal(shortForm.get('phases[2][end_date]'), String(shortPeriodEnd));
  assert.equal(shortForm.get('phases[1][items][0][quantity]'), '0');
  assert.equal(shortForm.get('phases[2][proration_behavior]'), 'none');

  // Past the clamped maximum is still refused.
  const tooFar = await invoke([
    { url: subscriptionUrl, response: stripeResponse(monthEndSubscription) },
  ], {}, OPERATION_ID, { preflight: false, nextBillingDate: '2027-03-01' });
  assert.equal(tooFar.response.status, 409);
  assert.equal(tooFar.response.body.reason, 'billing_date_too_far');
});

test('#232 an existing subscription discount is refused before any Stripe write, so it survives untouched', async () => {
  const { response, allCalls } = await invoke([
    { url: subscriptionUrl, response: stripeResponse(subscription({ discounts: [{ id: 'di_existing_loyalty' }] })) },
  ], {}, OPERATION_ID, { preflight: false });

  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'unsupported_subscription');
  assert.match(response.body.message, /discounts/);
  assert.deepEqual(allCalls.map((call) => call.method), ['GET']);
});

test('the admin API preserves a safe backend Stripe diagnostic for the banner', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => stripeResponse({
    ok: false,
    reason: 'stripe_permissions_missing',
    message: 'Stripe denied the billing schedule creation request.',
    stage: 'schedule creation',
    code: 'permission_denied',
    requestId: 'req_admin_banner',
  }, 403);

  try {
    await assert.rejects(
      () => apiPost('/admin/support-adjustments/billing-date', {}),
      (error) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.message, 'stripe_permissions_missing');
        assert.equal(error.serverMessage, 'Stripe denied the billing schedule creation request.');
        assert.equal(error.reason, 'stripe_permissions_missing');
        assert.equal(error.stage, 'schedule creation');
        assert.equal(error.code, 'permission_denied');
        assert.equal(error.requestId, 'req_admin_banner');
        assert.equal(
          friendlyAdjustmentError(error),
          'Stripe denied the billing schedule creation request.',
        );
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('each explicit admin retry receives a new transport-stable operation ID', async () => {
  const originalFetch = globalThis.fetch;
  const bodies = [];
  globalThis.fetch = async (_input, options = {}) => {
    bodies.push(JSON.parse(options.body));
    return stripeResponse({ ok: true });
  };

  try {
    await scheduleNextBillingDate({
      subscriptionId: SUBSCRIPTION_ID,
      nextBillingDate: NEXT_BILLING_DATE,
    });
    await scheduleNextBillingDate({
      subscriptionId: SUBSCRIPTION_ID,
      nextBillingDate: NEXT_BILLING_DATE,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(bodies.length, 2);
  assert.match(bodies[0].operationId, /^[A-Za-z0-9_-]{8,64}$/);
  assert.match(bodies[1].operationId, /^[A-Za-z0-9_-]{8,64}$/);
  assert.notEqual(bodies[0].operationId, bodies[1].operationId);
});
