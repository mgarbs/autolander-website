import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { lastField } from '../src/lib/demo-form.js';
import { FORM_LEFT, GA_EVENTS, gaEvent } from '../src/lib/ga.js';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const empty = { fullName: '', email: '', phone: '', role: '', inventoryUrl: '', vehicleCount: '', smsConsent: true, company: '' };
const typed = { ...empty, fullName: 'Jamie Dealer', email: 'jamie@example.com', phone: '(212) 555-0123', role: 'Owner', vehicleCount: '1-50' };

test('how far a visitor came is told as the name of a field, never as what was typed', () => {
  assert.equal(lastField(undefined), 'none');
  assert.equal(lastField(empty), 'none');
  assert.equal(lastField({ ...empty, company: 'a bot' }), 'none');
  assert.equal(lastField({ ...empty, fullName: 'Jamie Dealer', email: '  ' }), 'name');
  assert.equal(lastField(typed), 'vehicles');
  assert.equal(lastField({ ...typed, inventoryUrl: 'example.com' }), 'website');
  for (const form of [empty, typed]) for (const how of ['left', 'away']) for (const end of ['', '_error']) assert.match(`form_${how}_${lastField(form)}${end}`, FORM_LEFT);
});

test('only the agreed names pass, so typed text can never become an event', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { value: { alTagsQ: [] }, configurable: true });
  try {
    assert.equal(gaEvent('form_left_phone'), true);
    assert.equal(gaEvent('form_away_website_error'), true);
    for (const name of ['form_left_', 'form_left_jamie', 'form_left_phone_212', 'form_gone_phone', 'x_form_left_phone']) assert.equal(gaEvent(name), false, name);
    assert.deepEqual(window.alTagsQ.map((q) => q[1]), ['form_left_phone', 'form_away_website_error']);
  } finally { if (had) Object.defineProperty(globalThis, 'window', had); else delete globalThis.window; }
});

test('both forms tell it, stop once they are sent, and no tool is told: no trigger, nothing for Meta', () => {
  for (const file of ['src/components/DemoApplication.jsx', 'src/team-free/TeamFreeForm.jsx']) {
    const source = read(file);
    assert.match(source, /const markSent = useFormLeft\(form, formError\);/, file);
    assert.match(source, /markSent\(\);\n\s+clearDraft\(\);/, file);
  }
  assert.ok(!GA_EVENTS.some((name) => FORM_LEFT.test(name)));
  for (const file of ['scripts/zaraz/zaraz-config.json', 'src/lib/tags.js', 'shared/meta-signal.js', 'worker/src/capi/validators.js']) assert.doesNotMatch(read(file), /form_(left|away)/, file);
  assert.doesNotMatch(read('src/lib/form-left.js'), /trackCustom|trackEvent|fbq/);
});
