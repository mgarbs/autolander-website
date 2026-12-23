// Addresses the installed AutoLander app opens. They are compiled into the app, so a file that moves here
// breaks a button on every dealer's computer until that dealer has a newer version. (The training update of
// 2026-12-14 dropped the V03 manuals: both PDF buttons on the app's Support page led to a 404 for eight days.)
//
// App repo: packages/desktop/src/renderer/src/config/terms.js (terms, privacy, training, manuals),
// packages/cloud/src/services/{customer-attribution,training-kit,email}.js (download, training, onboarding)
// and packages/cloud/src/routes/billing.js (the pages Stripe returns to).

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const PUBLIC_DIR = join(import.meta.dirname, '..', 'public');
const manual = (name) => join(PUBLIC_DIR, 'training', 'manuals', name);

test('every page the app opens is published', () => {
  for (const path of ['terms.html', 'privacy.html', 'training/index.html', 'training/player/index.html',
    'training/manuals/index.html', 'onboarding/index.html', 'download/index.html', 'download/setup/index.html',
    'billing/success/index.html', 'billing/cancel/index.html', 'billing/settings/index.html']) {
    assert.ok(existsSync(join(PUBLIC_DIR, path)), `the app opens autolander.ai/${path.replace('index.html', '')}`);
  }
});

test('both manual names the app opens hold the edition the training page offers', () => {
  const page = readFileSync(join(PUBLIC_DIR, 'training', 'manuals', 'index.html'), 'utf8');
  for (const [kind, appName] of [
    ['Sales_Rep', 'AutoLander_Sales_Rep_Manual_and_Success_Guide_V03.pdf'],
    ['Manager', 'AutoLander_Manager_Manual_and_Success_Guide_V03.pdf'],
  ]) {
    const current = page.match(new RegExp(`AutoLander_${kind}_Manual_and_Success_Guide_V\\d+\\.pdf`))?.[0];
    assert.ok(current, `the manuals page links the ${kind} manual`);
    const file = readFileSync(manual(appName));
    assert.equal(file.subarray(0, 5).toString('latin1'), '%PDF-');
    assert.ok(file.equals(readFileSync(manual(current))), `${appName} equals ${current}`);
  }
});

test('the pages after a payment carry no script and stay out of search', () => {
  for (const name of ['success', 'cancel', 'settings']) {
    const html = readFileSync(join(PUBLIC_DIR, 'billing', name, 'index.html'), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive" \/>/, name);
    // The address can hold a payment reference, so the page loads nothing and sends no referrer.
    assert.match(html, /<meta name="referrer" content="no-referrer" \/>/, name);
    assert.doesNotMatch(html, /<script|<img|<iframe|https?:\/\//, name);
    assert.match(html, /go back to the AutoLander app/, name);
  }
});

test('autolander.ai/download opens the setup page and stays out of search', () => {
  const html = readFileSync(join(PUBLIC_DIR, 'download', 'index.html'), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive" \/>/);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const [search, hash, expected] of [
    ['', '', '/download/setup/?open=1'],
    ['?ref=abcd1234', '#x', '/download/setup/?ref=abcd1234&open=1#x'],
    ['?open=0&os=mac', '', '/download/setup/?open=1&os=mac'],
  ]) {
    let target = null;
    new Function('window', script)({ location: { search, hash, replace: (url) => { target = url; } } });
    assert.equal(target, expected);
  }
});
