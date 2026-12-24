// "Team, first month free" (Notion Issues #303): what the reps' payment-link form sends.
//
// A UI-only choice: the cloud gets planCode PRO_TEAM + offerCode team_first_month_v1. Pins that
// every other choice sends exactly what it sent before. The pay page = pay-team-first-month.test.js.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  TEAM_FIRST_MONTH_CHOICE,
  TEAM_FIRST_MONTH_CODE,
  TRIAL_PLAN_CHOICE,
  buildBillingLinkPayload,
  isTeamFirstMonthChoice,
  offerNotApplied,
} from '../src/admin/lib/billing-link-form.js';
import {
  PLAN_CHOICES,
  isCoreLinkChoice,
  normalizeBillingLinkRow,
  normalizePlanMeta,
} from '../src/admin/lib/billing-links.js';

const crm = {
  contactId: 'contact_123',
  opportunityId: 'opportunity_456',
  assignedSalesRepId: 'user_789',
  crmSnapshot: { email: 'manager@example.com', firstName: 'Jamie', lastName: 'Buyer', businessName: 'Example Motors' },
};

function offerForm(overrides = {}) {
  return {
    planCode: TEAM_FIRST_MONTH_CHOICE,
    billingInterval: 'annual', // ignored for the offer: proves monthly is forced
    seatsStarter: '1',
    seatsGrowth: '0',
    seatsPro: '3',
    couponId: 'SHOULD_BE_DROPPED',
    setupFee: true,
    notCrmLinked: false,
    ...overrides,
  };
}

test('the offer sends the team plan, monthly, with its seats and offerCode; never a coupon, setup fee or trial', () => {
  const result = buildBillingLinkPayload({ form: offerForm(), selectedCrm: crm });
  assert.equal(result.ok, true);
  assert.deepEqual(result.payload, {
    planCode: 'PRO_TEAM',
    billingInterval: 'monthly',
    withSetupFee: false,
    offerCode: 'team_first_month_v1',
    seats: { seatsStarter: 1, seatsGrowth: 0, seatsPro: 3 },
    ghlContactId: 'contact_123',
    ghlOpportunityId: 'opportunity_456',
    assignedSalesRepId: 'user_789',
    crmSnapshot: crm.crmSnapshot,
    notCrmLinked: false,
  });
});

test('the offer needs at least 3 seats and somebody to check: an e-mail or an account', () => {
  assert.match(buildBillingLinkPayload({ form: offerForm({ seatsPro: '1' }), selectedCrm: crm }).error, /at least 3 seats/);

  const nobody = buildBillingLinkPayload({ form: offerForm({ notCrmLinked: true }) });
  assert.equal(nobody.ok, false);
  assert.match(nobody.error, /email|account/i);
  const noEmail = buildBillingLinkPayload({ form: offerForm(), selectedCrm: { ...crm, crmSnapshot: { businessName: 'Example Motors' } } });
  assert.equal(noEmail.ok, false);

  const withOrg = buildBillingLinkPayload({ form: offerForm({ notCrmLinked: true }), selectedOrg: { orgId: 'org_1' } });
  assert.equal(withOrg.ok, true);
  assert.equal(withOrg.payload.orgId, 'org_1');
  assert.equal(withOrg.payload.offerCode, TEAM_FIRST_MONTH_CODE);
});

test('the offer matches accounts by e-mail like every team link, and a removed suggestion stays removed', () => {
  assert.equal(isCoreLinkChoice(TEAM_FIRST_MONTH_CHOICE), true);
  const cleared = buildBillingLinkPayload({ form: offerForm(), selectedCrm: crm, accountAttach: 'none' });
  assert.equal(cleared.payload.accountAttach, 'none');
});

test('the choice comes last; every other choice keeps its place and sends no offerCode', () => {
  assert.deepEqual(PLAN_CHOICES, ['STARTER', 'GROWTH', 'PRO', 'PRO_TEAM', TRIAL_PLAN_CHOICE, TEAM_FIRST_MONTH_CHOICE]);
  for (const code of PLAN_CHOICES.slice(0, 5)) {
    assert.equal(isTeamFirstMonthChoice(code), false, code);
    const result = buildBillingLinkPayload({ form: offerForm({ planCode: code, couponId: 'KEEP' }), selectedCrm: crm });
    assert.equal(result.ok, true, code);
    assert.equal('offerCode' in result.payload, false, code);
  }
  const team = buildBillingLinkPayload({ form: offerForm({ planCode: 'PRO_TEAM', couponId: 'KEEP' }), selectedCrm: crm });
  assert.equal(team.payload.billingInterval, 'annual');
  assert.equal(team.payload.couponId, 'KEEP');
  assert.equal(team.payload.withSetupFee, true);
});

test('list rows and details know an offer link; other rows carry no new key', () => {
  assert.deepEqual(normalizePlanMeta({ offerCode: 'team_first_month_v1', offerDays: 30 }), {
    trialCode: '', trialDays: null, offerCode: 'team_first_month_v1', offerDays: 30,
  });
  assert.equal(normalizePlanMeta({ offerCode: 'team_first_month_v1' }).offerDays, 30);
  assert.deepEqual(normalizePlanMeta({ trialCode: 'starter_3d_v1', trialDays: 3 }), { trialCode: 'starter_3d_v1', trialDays: 3 });
  assert.deepEqual(normalizeBillingLinkRow({ id: 'cr_1', planCode: 'PRO_TEAM' }).planMeta, { trialCode: '', trialDays: null });
});

test('a link the cloud made WITHOUT the free month is noticed (an older cloud ignores offerCode)', () => {
  const offer = buildBillingLinkPayload({ form: offerForm(), selectedCrm: crm }).payload;
  const made = { id: 'cr_1', token: 'tok', planCode: 'PRO_TEAM', planMeta: { offerCode: 'team_first_month_v1', offerDays: 30 } };
  assert.equal(offerNotApplied(offer, { request: made }), false);
  assert.equal(offerNotApplied(offer, { checkoutRequest: made }), false);
  assert.equal(offerNotApplied(offer, { request: { ...made, planMeta: { accountMatch: { status: 'none' } } } }), true);
  assert.equal(offerNotApplied(offer, { request: { ...made, planMeta: null } }), true);
  assert.equal(offerNotApplied(offer, null), true);

  const team = buildBillingLinkPayload({ form: offerForm({ planCode: 'PRO_TEAM' }), selectedCrm: crm }).payload;
  assert.equal(offerNotApplied(team, { request: { ...made, planMeta: null } }), false);
});

test('source guard: such a link is switched off and never shown with a copy button', async () => {
  const source = (await readFile(new URL('../src/admin/BillingLinks.jsx', import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
  const create = source.slice(source.indexOf('async function submitCreate'), source.indexOf('async function copyPayUrl'));
  const check = create.indexOf('if (offerNotApplied(built.payload, response))');
  assert.ok(check > 0, 'the answer is checked');
  assert.ok(check < create.indexOf('setCreateResult({'), 'before the link is shown');
  const refusal = create.slice(check, create.indexOf('setCreateResult({'));
  assert.match(refusal, /disableBillingLink\(/);
  assert.match(refusal, /type: 'error', text: 'The free month was NOT applied\. Do not send this link\.'/);
  assert.match(refusal, /return;/);
});
