// "Team, first month free" (Notion Issues #303): what the dealer reads on autolander.ai/pay/{token}.
//
// The cloud sends an `offer` block for this link only. Pins the wording ($0 today, first month
// free, then the monthly price) and that every other payment link shows what it showed before.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  amountPresentation,
  normalizeOffer,
  normalizeSummary,
  offerPresentation,
  trialPresentation,
} from '../src/pay/lib/summary.js';

const TEAM_SUMMARY = {
  planCode: 'PRO_TEAM',
  planName: 'Dealer Plan (4 seats)',
  interval: 'monthly',
  amountSummary: { recurringCents: 27600, oneTimeCents: 0, currency: 'usd' },
  businessName: 'Example Motors',
  status: 'created',
};
const OFFER = { code: 'team_first_month_v1', days: 30, priceCents: 27600 };

test('the dealer reads: nothing today, first month free, then the monthly price unless they cancel', () => {
  const summary = normalizeSummary({ ...TEAM_SUMMARY, offer: OFFER });
  assert.deepEqual(summary.offer, { code: 'team_first_month_v1', days: 30, priceCents: 27600, endsAt: null });
  assert.equal(summary.trial, null);
  assert.equal(trialPresentation(summary), null);
  const shown = offerPresentation(summary);
  assert.equal(shown.todayLabel, '$0 today');
  assert.equal(shown.afterFree, 'then $276/month (plus any applicable tax) unless you cancel');
  assert.equal(shown.terms, '$0 today · first 30 days free · then $276/month (plus any applicable tax) unless you cancel');
  assert.equal(shown.endsAt, null);
});

test('before the card is typed the page names the first charge day and how to cancel', () => {
  const summary = normalizeSummary({ ...TEAM_SUMMARY, offer: OFFER });
  // 30 days after Dec 23, 2026, noon in New York; the day is the viewer's own.
  const shown = offerPresentation(summary, new Date(2026, 11, 23, 12));
  assert.equal(shown.firstCharge, 'Start today and your first charge is on January 22, 2027.');
  assert.equal(shown.cancel, 'Cancel before that day under Configuration \u2192 Billing in AutoLander and nothing is charged.');
});

test('after the payment page the day of the first charge arrives', () => {
  const summary = normalizeSummary({ ...TEAM_SUMMARY, status: 'completed', offer: { ...OFFER, endsAt: '2027-02-04T15:00:00.000Z' } });
  assert.equal(offerPresentation(summary).endsAt, '2027-02-04T15:00:00.000Z');
  assert.equal(normalizeOffer({ ...OFFER, endsAt: 'garbage' }).endsAt, null);
});

test('without a price from the cloud the page never invents one', () => {
  const summary = normalizeSummary({ ...TEAM_SUMMARY, amountSummary: {}, offer: { code: 'team_first_month_v1', days: 30 } });
  assert.equal(offerPresentation(summary).afterFree, 'then your monthly team price (plus any applicable tax) unless you cancel');
});

test('every other link has no offer and shows what it showed before', () => {
  for (const offer of [undefined, null, {}, { days: 30 }, 'team_first_month_v1']) {
    const summary = normalizeSummary({ ...TEAM_SUMMARY, offer });
    assert.equal(summary.offer, null);
    assert.equal(offerPresentation(summary), null);
    assert.deepEqual(amountPresentation(summary), { amount: '$276', suffix: '/month', detail: '' });
  }
  const trial = normalizeSummary({ interval: 'monthly', trial: { code: 'starter_3d_v1', days: 3, priceCents: 3900 } });
  assert.equal(offerPresentation(trial), null);
  assert.equal(trialPresentation(trial).terms, '$0 today · 3-day free trial · then $39/month (plus any applicable tax) unless you cancel');
});

test('source guard: the page asks for the first charge day, never says "Payment received" for $0, and fires no pixel', async () => {
  const source = await readFile(new URL('../src/pay/TokenCheckout.jsx', import.meta.url), 'utf8');
  assert.match(source, /offerPresentation\(summary\)/);
  assert.match(source, /summary\.offer && !summary\.offer\.endsAt/);
  assert.match(source, /offer \? 'Your free month has started' : 'Payment received'/);
  assert.match(source, /offer \? 'Already started' : 'Already paid'/);
  assert.match(source, /'Start my free month'/);
  assert.match(source, /\{offer\.firstCharge\} \{offer\.cancel\}/);
  assert.doesNotMatch(source, /fbq\(|trackCustom\(|track\(['"]Purchase/);
});
