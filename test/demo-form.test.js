import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { clearDraft, hasTyped, keepDraft, readDraft, skipDemoPress } from '../src/lib/demo-form.js';

const press = (extra) => {
  const event = { type: 'pointerdown', button: 0, prevented: false, preventDefault() { event.prevented = true; }, ...extra };
  return event;
};

test('a mouse press opens the demo form at once', () => {
  const event = press({ pointerType: 'mouse' });
  assert.equal(skipDemoPress(event), false);
  assert.equal(event.prevented, true);
});

test('a finger or pen waits for the click, so a scroll that starts on the button opens nothing', () => {
  for (const pointerType of ['touch', 'pen']) {
    const event = press({ pointerType });
    assert.equal(skipDemoPress(event), true);
    assert.equal(event.prevented, false);
  }
  assert.equal(skipDemoPress({ type: 'click', detail: 1 }), false);
  assert.equal(skipDemoPress(undefined), false);
});

test('the other mouse buttons never open it', () => {
  assert.equal(skipDemoPress(press({ pointerType: 'mouse', button: 2 })), true);
});

test('what was typed survives closing the form, an empty form leaves nothing, a sent one clears it', () => {
  const empty = { fullName: '', email: '', phone: '', role: '', inventoryUrl: '', vehicleCount: '', smsConsent: true, company: '' };
  assert.equal(hasTyped(empty), false);
  assert.equal(hasTyped({ ...empty, smsConsent: false }), false);
  assert.equal(hasTyped({ ...empty, role: 'Manager' }), true);
  keepDraft(empty);
  assert.equal(readDraft(), null);
  const typed = { ...empty, fullName: 'Jamie Dealer', email: 'jamie@example.com' };
  keepDraft(typed);
  assert.deepEqual(readDraft(), typed);
  clearDraft();
  assert.equal(readDraft(), null);
});

test('every page with the form opens it through the shared rule, and every demo button also has a click handler', () => {
  for (const file of ['src/App.jsx', 'src/team/TeamApp.jsx', 'src/team-free/TeamFreeApp.jsx', 'src/reps/RepsApp.jsx']) {
    assert.match(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /if \(skipDemoPress\(event\)\) return;/, file);
  }
  for (const file of ['src/sections/Hero.jsx', 'src/sections/MobileCtaBar.jsx', 'src/sections/DeferredLandingSections.jsx', 'src/components/SiteNav.jsx', 'src/components/ChatAssistant.jsx', 'src/team/TeamSections.jsx', 'src/team-free/TeamFreeSections.jsx', 'src/reps/RepsSections.jsx']) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const buttons = source.split(/<button|<motion\.button|<a\s/).slice(1).map((part) => part.split(/<\/button>|<\/motion\.button>|<\/a>/)[0]).filter((part) => /demoIntentHandlers|onPointerDown=/.test(part));
    assert.ok(buttons.length > 0, file);
    for (const button of buttons) assert.match(button, /onClick=/, `${file}: ${button.slice(0, 160)}`);
  }
});

test('the hidden robot field has no name a browser would fill in', () => {
  // A saved address fills every field it knows, the hidden one too, and an application with a value there is refused.
  for (const file of ['../src/components/DemoApplication.jsx', '../src/team-free/TeamFreeForm.jsx']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    const hidden = [...source.matchAll(/<input\b(?:[^>]|=>)*?\/>/g)].map(([tag]) => tag).filter((tag) => tag.includes('aria-hidden="true"'));
    assert.equal(hidden.length, 1, file);
    const names = [...hidden[0].matchAll(/\b(?:name|id|placeholder|aria-label)="([^"]*)"/g)].map(([, value]) => value);
    assert.ok(names.length > 0, file);
    for (const name of names) assert.doesNotMatch(name, /company|organi[sz]ation|business|dealer|name|mail|phone|tel|address|city|state|zip|country|url|web/i, file);
    assert.ok(hidden[0].includes("update('company', event.target.value)"), `${file}: a filled field must still reach the check`);
  }
});
