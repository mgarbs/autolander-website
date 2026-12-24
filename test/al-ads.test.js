import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { browser } from '../test-support/tracking-browser.js';

const source = readFileSync(new URL('../public/al-ads-v1.js', import.meta.url), 'utf8');
const GOOGLE = 'https://www.googletagmanager.com/gtag/js?id=AW-18463696686&l=alAds';
const start = (options = {}, nav) => {
  const h = browser(options);
  if (nav) h.window.navigator = nav;
  h.run(source);
  return h;
};
const fire = (h) => [...h.timers.values()].forEach((t) => t.fn());

test('al-tags adds the file once, only when the page is done, and never on excluded pages', () => {
  const h = browser(); h.run(); h.run();
  assert.equal(h.scripts.length, 0, 'nothing before the load event');
  h.window.emit('load');
  assert.deepEqual(h.scripts.map((s) => s.src), ['/al-ads-v1.js']);
  for (const path of ['admin', 'demo', 'demo-clay', 'download/setup/', 'onboarding', 'training/x']) {
    const off = browser({ url: `https://autolander.ai/${path}` }); off.run(); off.window.emit('load');
    assert.equal(off.scripts.length, 0, path);
  }
  for (const url of ['http://localhost:5173/', 'https://preview.autolander.ai/']) {
    const off = browser({ url }); off.run(); off.window.emit('load');
    assert.equal(off.scripts.length, 0, url);
  }
});

test('waits five seconds, on the thank-you page not at all, and runs once', () => {
  const h = start(); h.run(source);
  assert.deepEqual([...h.timers.values()].map((t) => t.delay), [5000]);
  assert.equal(h.scripts.length + h.window.alAds.length, 0);
  fire(h);
  assert.deepEqual(h.scripts.map((s) => s.src), [GOOGLE]);
  assert.equal(h.scripts[0].async, true);
  assert.deepEqual([...start({ url: 'https://autolander.ai/thank-you.html' }).timers.values()].map((t) => t.delay), [0]);
});

test('stays away from pay pages, the page after one, and browsers with Global Privacy Control', () => {
  const quiet = [
    start({ url: 'https://autolander.ai/pay/private?state=success' }), start({ url: 'https://autolander.ai/pay' }),
    start({ url: 'https://autolander.ai/', referrer: 'https://autolander.ai/pay/private' }), start({}, { globalPrivacyControl: true }),
  ];
  for (const h of quiet) { fire(h); assert.equal(h.scripts.length + h.window.alAds.length, 0); }
  // A click into a pay page during the five seconds counts too.
  const moved = start(); moved.window.location.pathname = '/pay/private'; fire(moved);
  assert.equal(moved.scripts.length + moved.window.alAds.length, 0);
  const normal = start({}, { globalPrivacyControl: false }); fire(normal);
  assert.equal(normal.scripts.length, 1);
});

test('own data layer, consent first, no query of this page or the one before, no form fields', () => {
  const h = start({ url: 'https://autolander.ai/compare/?email=a%40b.com&gclid=x#y', referrer: 'https://autolander.ai/?email=c%40d.com&fbclid=z' }); fire(h);
  assert.equal(h.window.gtag, undefined); assert.equal(h.window.dataLayer, undefined);
  const calls = Array.from(h.window.alAds, (x) => Array.from(x));
  assert.deepEqual(calls.map((x) => x[0]), ['consent', 'js', 'config']);
  const [, , consent] = calls[0], [, id, config] = calls[2];
  assert.equal(id, 'AW-18463696686');
  assert.deepEqual({ ...config }, { page_location: 'https://autolander.ai/compare/', page_referrer: 'https://autolander.ai/', allow_enhanced_conversions: false });
  for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(consent[key], 'denied');
  assert.equal(consent.region.length, 32); assert.equal(new Set(consent.region).size, 32);
  assert.ok(!consent.region.includes('US')); assert.equal(h.writes.length, 0);
});

test('the privacy page names what the tag does', () => {
  const html = readFileSync(new URL('../public/privacy.html', import.meta.url), 'utf8');
  for (const text of ['Google Ads:', 'Third-party vendors, including Google', 'cookies and device identifiers', 'https://adssettings.google.com/', 'Global Privacy Control', 'Google Analytics', 'https://policies.google.com/technologies/partner-sites']) {
    assert.ok(html.includes(text), text);
  }
});
