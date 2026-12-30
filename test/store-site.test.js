import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { errorField, storeSite } from '../src/lib/demo-form.js';
import { FORM_LEFT, GA_EVENTS, gaEvent } from '../src/lib/ga.js';
import { buildRequest } from '../src/team-free/request.js';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const FORMS = ['src/components/DemoApplication.jsx', 'src/team-free/TeamFreeForm.jsx'];

// The Worker's own rule, taken from its source: what the form sends has to pass there unchanged.
const router = read('worker/src/booking/router.js');
const part = (name) => {
  const start = router.indexOf(`\nfunction ${name}(`);
  assert.ok(start > 0, name);
  return router.slice(start, router.indexOf('\n}\n', start) + 2);
};
const workerRule = new Function(`${part('clean')}${part('normalizeWebsite')}\nreturn normalizeWebsite;`)();
// The rule of both forms until 12-30-2026.
const before = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname.replace(/^www\./i, '')) ? url.toString() : '';
  } catch { return ''; }
};

test('an address is sent exactly as before', () => {
  for (const typed of ['example.com', ' www.example.com ', 'https://example.com/used?make=kia', 'HTTP://Example.com', 'cars.com/dealers/123', 'example.co.uk', 'jamie@example.com']) {
    assert.ok(before(typed), typed);
    assert.equal(storeSite(typed), before(typed), typed);
    assert.equal(workerRule(storeSite(typed)), storeSite(typed), typed);
  }
});

test('a small slip in an address is mended', () => {
  for (const typed of ['example.com.', 'example,com', 'http//example.com', 'https:/example.com', 'https//:example.com', 'example.com,']) {
    assert.equal(before(typed), '', typed);
    assert.equal(storeSite(typed), 'https://example.com/', typed);
  }
});

test('the name of the store is enough: it goes out as a search for it, and the Worker takes it', () => {
  for (const typed of ['Smith Toyota', 'smithtoyota', "Bob's Auto, Inc", 'St. Louis Kia', 'Smithtown, CA', 'www smithtoyota com', 'smith toyota.com', 'example.com / example.org', 'A&B Motors #2', 'Automóviles Peña']) {
    assert.equal(before(typed), '', typed);
    const sent = storeSite(typed);
    const url = new URL(sent);
    assert.equal(url.origin + url.pathname, 'https://www.google.com/search', typed);
    assert.equal(url.searchParams.get('q'), typed.trim().replace(/\s+/g, ' '), typed);
    assert.equal(workerRule(sent), sent, typed);
  }
  const long = storeSite('Peña Automóviles '.repeat(30));
  assert.ok(long.length <= 240, String(long.length));
  assert.equal(workerRule(long), long);
});

test('nothing to go by is still asked for again', () => {
  for (const typed of ['', '   ', undefined, null, '-', '...', 'na', 'N/A', 'none', 'None.', 'nope', 'unknown', 'website', '123', '??']) assert.equal(storeSite(typed), '', String(typed));
});

test('nothing dangerous comes out of the box', () => {
  for (const typed of ['javascript:alert(1)', 'data:text/html,<b>x</b>', '<script>alert(1)</script>', 'file:///etc/passwd', 'https://localhost', 'ftp://example.com/x']) {
    const sent = storeSite(typed);
    if (sent) assert.match(sent, /^https:\/\/(www\.google\.com\/search\?q=[^\s<>"']+|[a-z0-9.-]+\/?[^\s<>"']*)$/i, typed);
  }
});

// The box still asks for the address: most people know it, and a link tells the rep more than a name. Only whoever leaves it
// empty or types nothing to go by reads that the name is enough.
test('both forms ask the same way and send what the rule makes of it', () => {
  for (const file of FORMS) {
    const source = read(file);
    assert.match(source, /placeholder="Website or inventory link"/, file);
    assert.match(source, /Type your store’s website, or just the store’s name\./, file);
    assert.doesNotMatch(source, /normalizeWebsite/, file);
    assert.match(source, /storeSite\(form\.inventoryUrl\)/, file);
  }
  assert.equal(buildRequest({ fullName: 'Jamie Dealer', inventoryUrl: 'Smith Toyota' }).website, 'https://www.google.com/search?q=Smith+Toyota');
  assert.equal(buildRequest({ fullName: 'Jamie Dealer', inventoryUrl: 'example.com' }).website, 'https://example.com/');
});

test('which question shows an error is told by its name, never a word of what was typed', () => {
  const said = FORMS.flatMap((file) => [...read(file).matchAll(/(?:setFormError\(|return \[|message = )'([^']+)'/g)].map((m) => m[1]));
  assert.ok(said.length >= 16, String(said.length));
  const fields = said.map((message) => [message, errorField(message)]);
  for (const [message, field] of fields) {
    assert.match(field, /^(name|email|phone|role|vehicles|website|server)$/, message);
    assert.match(`form_error_${field}`, FORM_LEFT, message);
  }
  const of = (start) => fields.find(([message]) => message.startsWith(start))?.[1];
  assert.equal(of('Enter your first and last name'), 'name');
  assert.equal(of('Enter a valid email'), 'email');
  assert.equal(of('Enter a valid mobile number'), 'phone');
  assert.equal(of('Tell us your role'), 'role');
  assert.equal(of('Select how many vehicles'), 'vehicles');
  assert.equal(of('Type your store’s website'), 'website');
  assert.equal(of('Applications are not connected'), 'server');
  assert.equal(of('Something went wrong'), 'server');
  assert.equal(of('Network hiccup'), 'server');
  assert.equal(errorField(''), '');
  assert.ok(!GA_EVENTS.some((name) => FORM_LEFT.test(name)));
  assert.match(read('src/lib/form-left.js'), /form_error_\$\{field\}/);
  for (const name of ['form_error_', 'form_error_none', 'form_error_jamie', 'form_error_website_error']) assert.doesNotMatch(name, FORM_LEFT);
  assert.equal(typeof gaEvent, 'function');
});
