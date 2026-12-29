import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { isValidEmail as sharedEmail, formatPhoneInput as sharedFormat, normalizePhone } from '../src/lib/contact.js';
import { handleBooking } from '../worker/src/booking/router.js';
import { HTMLParser } from './helpers/html-text.js';

// The own request form of /team-first-month-free/ (FORM_ROUTE 'webhook': src/team-free/TeamFreeForm.jsx + request.js): the
// values it sends are the ones the Worker would write for the same visitor, it is only sent by a person, it counts as sent
// only when the CRM took it, and only then the browser Pixel and Google's ads tag hear of it, once. Everything here runs without the network.

const ENV = Object.fromEntries(readFileSync('.env', 'utf8').split(/\r?\n/)
  .map((line) => line.match(/^(VITE_\w+)=(.*)$/)).filter(Boolean).map(([, key, value]) => [key, value.trim()]));
const PIXEL_ID = ENV.VITE_META_PIXEL_ID;

// The module as the production build has it. Every call gives a fresh one: it remembers when the form was opened.
const bundle = async (options) => (await build({
  bundle: true, write: false, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic', logLevel: 'silent',
  define: { 'import.meta.env': JSON.stringify({ MODE: 'production', ...ENV }) }, ...options,
})).outputFiles[0].text;
const requestSource = await bundle({ entryPoints: ['src/team-free/request.js'] });
let copies = 0;
const requestModule = () => import(`data:text/javascript;base64,${Buffer.from(`${requestSource}\n//${copies += 1}`).toString('base64')}`);

const typed = {
  fullName: '  Jamie  van Dealer ', email: ' jamie@example.com ', phone: '(212) 555-0123', role: 'Manager',
  inventoryUrl: 'www.example.com/inventory?type=used', vehicleCount: '51-150', smsConsent: true, company: '',
};
const PAGE = 'https://autolander.ai/team-first-month-free/?utm_source=facebook&utm_medium=paid_social&utm_campaign=team&fbclid=AbC-123_x';
const AGENT = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const adVisit = { utm_source: 'facebook', utm_medium: 'paid_social', utm_campaign: 'team', utm_content: 'film 1', campaign_id: '111', adset_id: '222', ad_id: '333', placement: 'Instagram_Reels', site_source_name: 'ig' };
const click = { fbclid: 'AbC-123_x', fbc: 'fb.1.1766600000000.AbC-123_x', fbp: 'fb.1.1766600000000.1234567890' };
const visitors = {
  'from an ad': { attribution: { ...click, utms: adVisit, firstTouch: { ...adVisit, fbclid: click.fbclid, landing_page: PAGE, referrer: 'https://l.instagram.com/' } }, organic: null, referrer: 'https://l.instagram.com/' },
  'back later from another campaign': {
    attribution: { ...click, utms: { utm_source: 'google', utm_medium: 'cpc', utm_id: '999' }, firstTouch: { ...adVisit, landing_page: 'https://autolander.ai/?utm_source=facebook', referrer: 'https://m.facebook.com/' } },
    organic: { utm_source: 'bing', utm_medium: 'organic', utm_campaign: '', utm_content: '', utm_term: 'a word', landing_page: 'https://autolander.ai/blog/', referrer_url: 'https://www.bing.com/' },
    referrer: 'https://www.google.com/',
  },
  'from a search, without a campaign': { attribution: { fbclid: '', fbp: click.fbp, utms: {}, firstTouch: {} }, organic: { utm_source: 'google', utm_medium: 'organic', landing_page: 'https://autolander.ai/', referrer_url: 'https://www.google.com/' }, referrer: '' },
  'by typing the address': { attribution: { fbclid: '', fbp: click.fbp, utms: {}, firstTouch: {} }, organic: null, referrer: '' },
};

// The CRM fields the Worker fills, by the ids it is configured with, and the value of the request that belongs in each.
const FIELD_IDS = JSON.parse(JSON.parse(readFileSync('worker/wrangler.toml', 'utf8').match(/^GHL_CUSTOM_FIELD_MAP = (".*")$/m)[1]));
const FIELD = {
  role: 'role', website: 'inventoryUrl', inventory_size: 'vehicleCount', text_consent: 'smsConsent', event_source_url: 'landingPageUrl', consent_source_url: 'consentSourceUrl',
  consent_timestamp: 'consentTimestamp', consent_text_version: 'consentTextVersion', submission_timestamp: 'submissionTimestamp', user_agent: 'userAgent',
  ...Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'campaign_id', 'adset_id', 'ad_id', 'placement', 'site_source_name', 'fbclid', 'fbc', 'fbp',
    'landing_page', 'referrer_url'].map((key) => [key, key])),
};

// What the Worker writes into the CRM for the same form and the same visitor (/api/apply, as the shared form sends it).
async function workerResult(t, form, { attribution, organic, referrer }, now) {
  const requests = [];
  const mock = t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    requests.push({ href: String(url), init });
    return Response.json(String(url).includes('/contacts/upsert') ? { contact: { id: 'contact_1' } } : { ok: true, note: { id: 'note_1' } });
  });
  const store = new Map();
  const landing = organic?.landing_page || attribution.firstTouch.landing_page || PAGE;
  const response = await handleBooking(new Request('https://autolander.ai/api/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://autolander.ai', 'User-Agent': AGENT },
    body: JSON.stringify({
      ...form, consentTimestamp: now.toISOString(), submissionId: 'sub_same_visitor_12345', form_context: 'team', page_variant: 'free30', userAgent: AGENT,
      attribution: { ...attribution, page: { landing_page: attribution.firstTouch.landing_page || '', current_page: PAGE, referrer: referrer || attribution.firstTouch.referrer || '' } },
      organic_attribution: organic || {}, landing_page: landing, referrer_url: organic?.referrer_url || attribution.firstTouch.referrer || referrer, current_page: PAGE, current_referrer: referrer,
    }),
  }), {
    DISABLE_RATE_LIMITS: 'true', GHL_CUSTOM_FIELD_MAP: JSON.stringify(FIELD_IDS), GHL_PRIVATE_INTEGRATION_TOKEN: 'test-ghl-token', GHL_LOCATION_ID: 'test-location', GHL_WORKFLOW_ID: 'test-workflow',
    TRACKING: { get: async () => null, put: async (key, value) => { store.set(key, value); }, delete: async () => {} },
  }, {}, {});
  mock.mock.restore();
  assert.equal(response.status, 200);
  const contact = JSON.parse(requests.find(({ href }) => href.endsWith('/contacts/upsert')).init.body);
  const update = requests.find(({ href, init }) => href.endsWith('/contacts/contact_1') && init.method === 'PUT');
  const nameOf = new Map(Object.entries(FIELD_IDS).map(([name, id]) => [id, name]));
  const fields = Object.fromEntries(JSON.parse(update.init.body).customFields.map((field) => [nameOf.get(field.id), field.field_value]));
  return { contact, fields };
}

test('the request carries the values the Worker writes for the same visitor', async (t) => {
  const { buildRequest } = await requestModule();
  const now = new Date();
  for (const [name, visitor] of Object.entries(visitors)) {
    for (const smsConsent of [true, false]) {
      const form = { ...typed, smsConsent };
      const { contact, fields } = await workerResult(t, form, visitor, now);
      const sent = buildRequest(form, { ...visitor, page: PAGE, userAgent: AGENT, now });
      assert.deepEqual([sent.first_name, sent.last_name, sent.email, sent.phone, sent.website], [contact.firstName, contact.lastName, contact.email, contact.phone, contact.website], name);
      // The Worker notes its own clock and its own ids; the rest is the same, value by value, and nothing is missing.
      const own = ['submissionTimestamp', 'submissionId'];
      const expected = Object.fromEntries(Object.entries(fields).filter(([name]) => !own.includes(name)));
      const actual = Object.fromEntries(Object.entries(FIELD).filter(([key, name]) => !own.includes(name) && sent[key]).map(([key, name]) => [name, sent[key]]));
      assert.deepEqual(actual, expected, name);
      assert.deepEqual(Object.keys(sent).filter((key) => !(key in FIELD) && !['first_name', 'last_name', 'email', 'phone'].includes(key)), [], 'no value without a place');
      for (const value of Object.values(sent)) assert.ok(typeof value === 'string' && value, 'every value is text');
      assert.equal(sent.submission_timestamp, now.toISOString());
    }
  }
});

test('the copied contact rules are the shared ones', async () => {
  const { formatPhoneInput, isValidEmail, phoneE164 } = await requestModule();
  for (const raw of ['', '2125550123', '1 (212) 555-0123', '+1 212 555 0123', '+44 20 7946 0958', '0000000000', '1234567890', '(234) 012-3456', '212555012', '+1 000 000 0000', '+', 'abc']) {
    assert.equal(phoneE164(raw), normalizePhone(raw).e164, raw);
    assert.equal(formatPhoneInput(raw), sharedFormat(raw), raw);
  }
  for (const raw of ['', 'a@b', 'jamie@example.com', ' jamie@example.com ', 'x@bad..com', 'x@-bad.com', 'joe@gmail', 'a b@example.com']) assert.equal(isValidEmail(raw), sharedEmail(raw), raw);
});

// A browser of its own for each case: a network that gives the answers in order, and a Pixel that writes down its calls.
async function inBrowser(t, { answers = [], pixel = true, ads, cookie = '', form = typed, waited = 5000, times = 1 }) {
  const calls = { network: [], pixel: [] };
  const window = {
    location: new URL(PAGE), innerWidth: 390, innerHeight: 844, screen: {}, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null, setItem() {} },
    ...(pixel ? { fbq: pixel === true ? (...args) => { calls.pixel.push(args); } : pixel } : {}),
    ...(ads ? { alAds: ads } : {}),
  };
  const globals = { window, document: { cookie, referrer: '', title: 'Page' }, navigator: { userAgent: AGENT } };
  const saved = Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  const mock = t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.network.push({ url: String(url), init });
    const answer = answers[calls.network.length - 1] ?? answers.at(-1);
    if (answer instanceof Error) throw answer;
    return new Response(answer.body, { status: answer.status || 200 });
  });
  const results = [];
  try {
    const { noteFormOpened, sendRequest } = await requestModule();
    if (waited !== null) noteFormOpened(Date.now() - waited);
    for (let i = 0; i < times; i += 1) results.push(await sendRequest(form).catch((error) => error.message));
  } finally {
    mock.mock.restore();
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
  return { ...calls, results };
}
const TAKEN = { body: '{"status":"Success: request sent to trigger execution server","id":"abc"}' };
const NOBODY_LISTENS = { body: '{"status":"Success: test request received"}' };

test('a request the CRM took: one call to the webhook, one event to our Pixel with the role, nothing else about the person in it', async (t) => {
  const { network, pixel, results } = await inBrowser(t, { answers: [TAKEN] });
  assert.deepEqual(results, [true]);
  assert.equal(network.length, 1);
  assert.match(network[0].url, /^https:\/\/services\.leadconnectorhq\.com\/hooks\/\w+\/webhook-trigger\/[\w-]+$/);
  const { method, mode, credentials, headers, body, signal } = network[0].init;
  assert.deepEqual([method, mode, credentials, headers], ['POST', 'cors', 'omit', { 'Content-Type': 'application/json' }]);
  assert.ok(signal instanceof AbortSignal);
  assert.equal(JSON.parse(body).email, 'jamie@example.com');
  assert.equal(pixel.length, 1);
  const eventID = pixel[0][4].eventID;
  assert.match(eventID, /^[0-9a-f-]{36}$/);
  assert.deepEqual(pixel[0], ['trackSingleCustom', PIXEL_ID, 'TeamFreeMonthRequested', { content_name: 'team_free_month_requested', role: 'Manager' }, { eventID }]);
});

test('the role is said in the words the form offers, and left out when there is none', async (t) => {
  const source = readFileSync('src/team-free/TeamFreeForm.jsx', 'utf8');
  for (const role of ['Owner', 'Manager', 'Sales Rep']) {
    assert.ok(source.includes(`['${role}', '`), role);
    const { pixel } = await inBrowser(t, { answers: [TAKEN], form: { ...typed, role } });
    assert.deepEqual(pixel[0][3], { content_name: 'team_free_month_requested', role });
  }
  const { pixel } = await inBrowser(t, { answers: [TAKEN], form: { ...typed, role: '' } });
  assert.deepEqual(pixel[0][3], { content_name: 'team_free_month_requested' });
});

test('Google\'s ads tag counts a request the CRM took, once, with nothing about the person in it', async (t) => {
  // What public/al-ads-v1.js has in its layer once it runs. gtag.js reads the arguments of a call and passes over an array without a word.
  const started = () => { const layer = []; (function () { layer.push(arguments); })('config', 'AW-18463696686', {}); return layer; };
  assert.ok(readFileSync('public/al-ads-v1.js', 'utf8').includes("id = 'AW-18463696686'"));
  const ads = started();
  const { results } = await inBrowser(t, { answers: [NOBODY_LISTENS, TAKEN], times: 2, ads });
  assert.deepEqual(results, [false, true]);
  assert.equal(ads.length, 2, 'only the one that arrived');
  assert.equal(Object.prototype.toString.call(ads[1]), '[object Arguments]');
  assert.deepEqual([...ads[1]], ['event', 'conversion', { send_to: 'AW-18463696686/ZjuWCJztrdYdEK7OluRE' }]);
  // Before the tag has started (its first call says where nobody is asked for consent) and where it must not run, nothing is left in its layer.
  const waiting = [];
  assert.deepEqual((await inBrowser(t, { answers: [TAKEN], ads: waiting })).results, [true]);
  assert.equal(waiting.length, 0);
  // A layer that breaks costs the count, never the request. The Pixel hears of it all the same, and Google does when the Pixel breaks.
  const broken = Object.assign(started(), { push() { throw new Error('blocked'); } });
  const one = await inBrowser(t, { answers: [TAKEN], ads: broken });
  assert.deepEqual([one.results, one.pixel.length], [[true], 1]);
  const other = started();
  assert.deepEqual((await inBrowser(t, { answers: [TAKEN], ads: other, pixel: () => { throw new Error('blocked'); } })).results, [true]);
  assert.equal(other.length, 2);
});

test('a second request has an event id of its own', async (t) => {
  const { pixel } = await inBrowser(t, { answers: [TAKEN], times: 2 });
  assert.equal(new Set(pixel.map((call) => call[4].eventID)).size, 2);
});

test('not taken: no answer, an error, or a webhook nobody listens to; no event, and trying again works', async (t) => {
  for (const [answer, result] of [[new TypeError('Failed to fetch'), 'Failed to fetch'], [{ status: 500, body: 'error' }, false], [{ status: 422, body: '' }, false], [NOBODY_LISTENS, false]]) {
    const { network, pixel, results } = await inBrowser(t, { answers: [answer, TAKEN], times: 2 });
    assert.deepEqual(results, [result, true]);
    assert.equal(network.length, 2);
    assert.equal(pixel.length, 1, 'only the one that arrived');
  }
});

test('without the Pixel, with a broken one or with a damaged cookie the request is sent all the same', async (t) => {
  for (const pixel of [false, () => { throw new Error('blocked'); }]) assert.deepEqual((await inBrowser(t, { answers: [TAKEN], pixel })).results, [true]);
  const damaged = await inBrowser(t, { answers: [TAKEN], cookie: 'al_attr=%E0%A4%A; _fbp=%E0%A4%A' });
  assert.deepEqual(damaged.results, [true]);
  const sent = JSON.parse(damaged.network[0].init.body);
  assert.deepEqual([sent.phone, sent.utm_source], ['+12125550123', 'direct']);
});

test('a filled hidden field, an answer within three seconds or a form nobody opened sends nothing', async (t) => {
  for (const options of [{ form: { ...typed, company: 'x' } }, { waited: 2000 }, { waited: null }]) {
    const { network, pixel, results } = await inBrowser(t, { answers: [TAKEN], ...options });
    assert.deepEqual([network.length, pixel.length, results], [0, 0, [false]]);
  }
});

// The forms as React writes them, from a few lines of JSX that import them.
async function rendered(contents) {
  const source = await bundle({ stdin: { contents, resolveDir: process.cwd(), loader: 'jsx' }, packages: undefined, external: ['react', 'react-dom', 'lucide-react'] });
  mkdirSync('.probe', { recursive: true });
  const path = `.probe/team-free-form-${process.pid}-${copies += 1}.mjs`;
  writeFileSync(path, source);
  try { return await import(pathToFileURL(path).href); } finally { unlinkSync(path); }
}
const text = (html) => new HTMLParser().textOf(html);
const questions = (html) => { const all = text(html); return all.slice(all.indexOf('Dealership profile'), all.indexOf('Text me about my demo.') + 22); };

test('the form asks what the /team/ form asks, and keeps the offer in sight', async () => {
  const forms = await rendered(`import { renderToStaticMarkup } from 'react-dom/server';
    import Shared from './src/components/DemoApplication.jsx'; import Own from './src/team-free/TeamFreeForm.jsx';
    export const shared = renderToStaticMarkup(<Shared formContext="team" />); export const own = renderToStaticMarkup(<Own />);`);
  // Everything from the first question to the consent text is the same; the words around it name the free month.
  assert.match(questions(forms.own), /^Dealership profile.*Your role.*Vehicles in inventory.*Text me about my demo\.$/s);
  assert.equal(questions(forms.own), questions(forms.shared));
  for (const words of ['Get your first month free', 'Get my free month', 'New teams of 3 or more']) assert.ok(text(forms.own).includes(words), words);
  assert.doesNotMatch(text(forms.own), /review(?:ed)? (?:by|before)|if .* is a fit|application/i);
  const inputs = (html) => [...html.matchAll(/<input\b[^>]*>/g)].map(([tag]) => ['type', 'placeholder', 'autoComplete', 'inputMode', 'name'].map((name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1] || ''));
  assert.deepEqual(inputs(forms.own), inputs(forms.shared).map((input) => input.map((value) => (value === 'Work email' ? 'Email' : value))));
  assert.match(forms.own, /<input type="checkbox"[^>]*checked=""/);
});

test('a salesperson reads what they can have on their own; everybody else reads the offer', async () => {
  const { formFor } = await rendered(`import { renderToStaticMarkup } from 'react-dom/server';
    import { keepDraft } from './src/lib/demo-form.js'; import Own from './src/team-free/TeamFreeForm.jsx';
    export const formFor = (role) => { keepDraft({ fullName: 'Jamie van Dealer', role }); return renderToStaticMarkup(<Own />); };`);
  const own = ['For salespeople', 'Post your first 5 cars free', "You don't have to wait for your manager. Your first 5 cars go up free, no card.", 'an owner or manager signs up for that one', 'Get my 5 free posts'];
  const offer = ['New teams of 3 or more', 'Get your first month free', 'Get my free month'];
  const has = (html, words) => words.map((word) => text(html).includes(word));
  for (const role of ['', 'Owner', 'Manager']) {
    assert.deepEqual([has(formFor(role), offer), has(formFor(role), own)], [offer.map(() => true), own.map(() => false)], role);
  }
  const rep = formFor('Sales Rep');
  assert.deepEqual([has(rep, own), has(rep, offer)], [own.map(() => true), offer.map(() => false)]);
  // The note stands right under the answer and is read out; no question is added, left out or moved.
  const note = rep.match(/<div role="status"><p\b[^>]*>(.*?)<\/p><\/div>/)[1];
  assert.match(text(rep), /GM \/ Sales manager\s+Salesperson\s+You don't have to wait for your manager\./);
  const words = (html) => html.replace(/\s+/g, ' ').trim();
  assert.equal(words(questions(rep).replace(text(note), '')), words(questions(formFor('Manager'))));
  // The confirmation says the same: nobody who is not a manager is told that the free month is theirs.
  const source = readFileSync('src/team-free/TeamFreeForm.jsx', 'utf8');
  assert.match(source, /const FORM_SALESPERSON = \{[^}]*sentComputer: "[^"]*We go through your 5 free posts on the same call\."/);
  assert.doesNotMatch(source.replace(/const FORM(?:_SALESPERSON)? = \{[\s\S]*?\n\};/g, ''), /\bFORM\./, 'every word on the screen goes by the role');
});

test('nothing of it goes to the Worker or counts as a demo application', () => {
  for (const file of ['src/team-free/request.js', 'src/team-free/TeamFreeForm.jsx']) {
    const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '');
    assert.doesNotMatch(code, /api\/apply|capi\/track|submitApplication|trackGoogleLead|DemoApplication\.jsx|['"]Lead['"]|demo_application_submitted/, file);
  }
  const built = existsSync('dist/assets') ? readdirSync('dist/assets').filter((name) => /^TeamFreeForm-.*\.js$/.test(name)) : [];
  for (const name of built) {
    const code = readFileSync(`dist/assets/${name}`, 'utf8');
    assert.ok(code.includes('TeamFreeMonthRequested') && code.includes(PIXEL_ID) && code.includes('/webhook-trigger/'), name);
  }
});
