import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { TEAM_FREE_IMAGES, TEAM_IMAGES } from '../shared/page-images.js';
import {
  BAR, CLOSE, CONTACT, FORM_OPEN, FORM_ROUTE, HERO, META, PRICE, PROOF, QUESTIONS, QUOTE, STEPS, SYSTEM, TEAM_FREE_DIR, TEAM_FREE_PATH, TEAM_FREE_VARIANT,
} from '../shared/team-free-content.js';
import { teamFreeHead } from '../scripts/seo/data-team-free.mjs';
import { SPA_PAGE_PATHS } from '../scripts/seo/registry.mjs';
import { cleanSsr, loadPrerender } from '../scripts/prerender.mjs';
import { pickBoot } from '../src/lib/boot.js';
import { NO_TRANSFORM_PATHS } from '../worker/src/agent/no-transform.js';
import { handleBooking } from '../worker/src/booking/router.js';
import { renderTeamFree } from './helpers/route-render.js';
import { HTMLParser } from './helpers/html-text.js';
import { SHORT_ADDRESSES } from '../scripts/short-addresses.mjs';

// /team-first-month-free/: team plans with the first month free. The page is unlisted, says exactly what its content
// module says, and opens a form that looks and asks like the one on /team/. FORM_OPEN (content module) decides whether its
// main buttons open that form or call and text us, FORM_ROUTE which way it sends; these tests hold for all of it.

const read = (path) => readFileSync(path, 'utf8');
const textOf = (html) => new HTMLParser().textOf(html);
const wordsOf = (value) => {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object' ? Object.values(value).flatMap(wordsOf) : [];
};
const APP = 'src/team-free/TeamFreeApp.jsx';
const SECTIONS = 'src/team-free/TeamFreeSections.jsx';
const OWN_FORM = ['src/team-free/TeamFreeForm.jsx', 'src/team-free/request.js'];
const SHELL = `dist/${TEAM_FREE_DIR}/index.html`;

// The page as the build writes it into the shell: what a visitor or a robot gets without JavaScript.
const P = await loadPrerender({ env: { VITE_CAPI_URL: 'https://autolander.ai' } });
const LOGO_HEAD = '<link rel="preload" as="image" href="/autolander-logo-240.webp" imagesrcset="/autolander-logo-200.webp 200w, /autolander-logo-240.webp 240w, /autolander-logo.png 400w" />';
const page = cleanSsr(P.renderTeamFree({ restHtml: P.renderTeamFreeRest() }), {
  island: 'team-free-rest', h1Text: `${HERO.h1Lead} ${HERO.h1Accent}`, headHtml: LOGO_HEAD,
});
const main = page.slice(page.indexOf('<main id="main-content">'), page.indexOf('</main>'));

// The words of the form's buttons stand on the page only while the form is open; otherwise the two ways to reach us do.
const formButtons = [HERO.button, PRICE.button, CLOSE.button];
const copyOnPage = () => {
  const words = wordsOf([HERO, QUOTE, SYSTEM, STEPS, PROOF, PRICE, QUESTIONS, CLOSE]);
  return FORM_OPEN ? words : [...words.filter((word) => !formButtons.includes(word)), CONTACT.call, CONTACT.text];
};

test('the page carries every word of its copy, in order, before any JavaScript', () => {
  const pageText = textOf(main);
  for (const word of copyOnPage()) assert.ok(pageText.includes(word), word);
  let from = 0;
  for (const heading of [HERO.h1Lead, QUOTE.text, SYSTEM.headingAccent, STEPS.heading, PROOF.headingLead, PRICE.heading, QUESTIONS.items[0].q, CLOSE.headingLead]) {
    const at = pageText.indexOf(heading, from);
    assert.ok(at >= from, `${heading} follows the section before it`);
    from = at + heading.length;
  }
  // The bar at the bottom of a phone exists once the page is live.
  assert.ok(textOf(renderTeamFree()).includes(BAR.text));
});

test('the live page and the static page say the same thing', () => {
  const live = renderTeamFree();
  assert.equal(textOf(live.slice(live.indexOf('<main id="main-content">'), live.indexOf('</main>'))), textOf(main));
});

test('no long dashes, in the copy or in the page', () => {
  for (const word of wordsOf([META, HERO, QUOTE, SYSTEM, STEPS, PROOF, PRICE, QUESTIONS, CLOSE, BAR, CONTACT])) assert.doesNotMatch(word, /[\u2012-\u2015]/, word);
  for (const file of [APP, SECTIONS, ...OWN_FORM, 'src/team-free/team-free.css', 'shared/team-free-content.js', 'scripts/seo/data-team-free.mjs']) {
    assert.doesNotMatch(read(file), /[\u2012-\u2015]/, file);
  }
});

test('the conditions stand directly under the main button, and again under the last one', () => {
  const [mark, end] = FORM_OPEN ? ['data-demo-application-trigger="true"', '</button>'] : ['data-contact-action="true"', '</div>'];
  const afterButton = main.split(mark).slice(1).map((part) => textOf(part.slice(part.indexOf(end) + end.length)));
  assert.equal(afterButton.length, 3, 'top, price and end');
  assert.ok(afterButton[0].startsWith(HERO.conditions));
  assert.ok(afterButton[2].startsWith(CLOSE.conditions));
});

test('who signs up is said under the first button and in the questions, and a salesperson gets an answer of their own', () => {
  const signs = 'An owner or manager signs up for it.';
  assert.ok(HERO.conditions.includes(signs));
  assert.ok(QUESTIONS.items[0].a.includes(signs));
  const last = QUESTIONS.items.at(-1);
  assert.equal(last.q, "I'm a salesperson. Can I get it?");
  assert.match(last.a, /^Not on your own\./);
  assert.match(last.a, /your first 5 cars go up free, no card/);
});

test('while the form is closed nothing on the page opens it, and every way to reach us is one number', { skip: FORM_OPEN }, () => {
  const digits = CONTACT.call.replace(/\D/g, '');
  assert.match(digits, /^\d{10}$/);
  assert.equal(CONTACT.tel, `tel:+1${digits}`);
  assert.match(CONTACT.sms, new RegExp(`^sms:\\+1${digits}\\?&body=[A-Za-z0-9%]+$`));
  for (const html of [page, renderTeamFree(), ...(existsSync(SHELL) ? [read(SHELL)] : [])]) {
    const body = html.slice(html.indexOf('<nav'));
    assert.doesNotMatch(body, /data-demo-application-trigger=/); // an element, not the shell script that looks for one
    const targets = [...body.matchAll(/href="((?:tel|sms):[^"]+)"/g)].map((match) => match[1].replaceAll('&amp;', '&'));
    assert.deepEqual([...new Set(targets)].sort(), [CONTACT.sms, CONTACT.tel]);
    assert.doesNotMatch(textOf(body), /\bappl(?:y|ication)\b/i);
  }
});

test('one h1, no heading level skipped, and every picture is an existing one with alt text', () => {
  const levels = [...main.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
  assert.equal(levels[0], 1);
  assert.equal(levels.filter((level) => level === 1).length, 1);
  levels.slice(1).forEach((level, index) => assert.ok(level <= levels[index] + 1, `h${levels[index]} is followed by h${level}`));

  const pictures = main.match(/<img\b[^>]*>/g) || [];
  assert.equal(pictures.length, 3);
  for (const [index, image] of [TEAM_IMAGES.autopilot, TEAM_FREE_IMAGES.asleep, TEAM_FREE_IMAGES.performance].entries()) {
    assert.ok(pictures[index].includes(`alt="${image.alt}"`), image.alt);
    const src = pictures[index].match(/\bsrc="([^"]+)"/)[1];
    assert.ok(src.startsWith(`${image.base}-`), src);
    assert.ok(existsSync(join('public', src)), src);
  }
  // The dashboard picture shows a sample store, and the words beside it say so.
  assert.ok(textOf(main).includes(PROOF.dashboardLead) && textOf(main).includes(PROOF.dashboardCaption));
  assert.match(PROOF.dashboardCaption, /sample store/);
  const files = readdirSync(join('public', 'team-free')).sort();
  assert.deepEqual(files, [TEAM_FREE_IMAGES.asleep, TEAM_FREE_IMAGES.performance].flatMap(({ slug, widths }) => widths.flatMap((width) => ['avif', 'webp'].map((type) => `${slug}-${width}.${type}`))).sort());
});

test('unlisted: noindex and nofollow in the HTML itself, and a canonical that names this page only', () => {
  const head = teamFreeHead();
  assert.equal((head.match(/<meta name="robots"[^>]*>/g) || []).join(), '<meta name="robots" content="noindex, nofollow" />');
  assert.equal((head.match(/rel="canonical"[^>]*>/g) || []).join(), `rel="canonical" href="https://autolander.ai${TEAM_FREE_PATH}" />`);
  assert.doesNotMatch(head, /ld\+json/);
  assert.ok(read(APP).includes("robots.setAttribute('content', 'noindex, nofollow')"), 'the app keeps it on client navigation');
  assert.ok(!SPA_PAGE_PATHS.includes(TEAM_FREE_PATH), 'a link to it from another page would be reported as dead');
});

test('the built page: its own title, one robots tag, the words, hydrated by its own app', { skip: !existsSync(SHELL) }, () => {
  const html = read(SHELL);
  assert.ok(html.includes(`<title>${META.title}</title>`));
  assert.equal((html.match(/<meta name="robots"[^>]*>/g) || []).join(), '<meta name="robots" content="noindex, nofollow" />');
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(html.includes(`<link rel="canonical" href="https://autolander.ai${TEAM_FREE_PATH}" />`));
  assert.ok(html.includes(`<meta name="description" content="${META.description}" />`));
  assert.match(html, /<div id="root" data-al-hydrate="team-free">/);
  const text = textOf(html);
  for (const word of [HERO.conditions, PRICE.text, CLOSE.conditions]) assert.ok(text.includes(word), word);
});

test('it is in no sitemap, llms file, robots.txt, navigation or footer, and no page links to it', () => {
  const name = /\.(html?|xml|txt|md|json|webmanifest)$/i;
  const walk = (dir) => readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
  const own = join(SHELL);
  // The short address that forwards here (scripts/short-addresses.mjs) names it, and is unlisted itself.
  const forwards = SHORT_ADDRESSES.filter(({ target }) => target === TEAM_FREE_PATH).map(({ short }) => join('dist', short, 'index.html'));
  const files = [
    'index.html', 'src/App.jsx', 'src/components/SiteNav.jsx', 'src/components/SiteFooter.jsx', 'src/team/TeamApp.jsx',
    'src/team/TeamSections.jsx', 'src/team/static-mirror.js', 'shared/team-content.js', 'scripts/seo/registry.mjs',
    ...walk('public').filter((path) => name.test(path)),
    ...(existsSync('dist/index.html') ? walk('dist').filter((path) => name.test(path) && path !== own && !forwards.includes(path)) : []),
  ];
  for (const file of ['sitemap.xml', 'image-sitemap.xml', 'llms.txt', 'llms-full.txt', 'robots.txt', 'agents.md']) {
    assert.ok(files.includes(join('public', file)), `${file} is among the files read`);
  }
  assert.deepEqual(files.filter((file) => read(file).includes(TEAM_FREE_DIR)), []);
  for (const file of forwards.filter((path) => existsSync(path))) assert.match(read(file), /<meta name="robots" content="noindex, nofollow" \/>/);
});

test('the address is spelled the same everywhere it is written out', () => {
  assert.equal(TEAM_FREE_PATH, '/team-first-month-free/');
  assert.equal(pickBoot('team-free', TEAM_FREE_PATH), 'team-free');
  assert.ok(NO_TRANSFORM_PATHS.has(TEAM_FREE_PATH));
  for (const file of ['src/Root.jsx', 'src/lib/meta-pixel.js']) assert.ok(read(file).includes(`'${TEAM_FREE_PATH}'`), file);
});

test('it takes nothing from the /team/ page, so neither page can change the other', () => {
  for (const file of [APP, SECTIONS, ...OWN_FORM, 'shared/team-free-content.js']) {
    assert.doesNotMatch(read(file), /(?:from|import\()\s*['"][^'"]*(?:\/team\/|team-content)/, file);
  }
});

test('tracking: one ViewContent of its own, ApplicationOpened once per session, nothing else', () => {
  const app = read(APP);
  assert.deepEqual(app.match(/\btrack(?:Custom)?\([^)]*\)/g), [
    "track('ViewContent', { content_name: 'team_first_month_free_page', content_category: 'team', page_variant: TEAM_FREE_VARIANT })",
    "trackCustom('ApplicationOpened', { content_name: 'demo_application', content_category: 'demo' })",
  ]);
  assert.match(app, /getItem\('al_application_opened'\) === '1'\) return;/);
  assert.doesNotMatch(read(SECTIONS), /\btrack(?:Custom)?\(/);
});

test('FORM_ROUTE names one of the two forms, and its code is not loaded with the page', () => {
  const app = read(APP);
  assert.match(app, /webhook: \{ load: \(\) => import\('\.\/TeamFreeForm\.jsx'\), props: \{ contact: CONTACT \} \}/);
  assert.match(app, /worker: \{ load: \(\) => import\('\.\.\/components\/DemoApplication\.jsx'\), props: \{ formContext: 'team', pageVariant: TEAM_FREE_VARIANT \} \}/);
  assert.match(app, /<RequestForm waiting=\{<DemoApplicationFallback onClose=\{closeDemoApplication\} \/>\} onClose=\{closeDemoApplication\} \{\.\.\.FORM\.props\} \/>/);
  assert.ok(['webhook', 'worker'].includes(FORM_ROUTE), FORM_ROUTE);
  // Top, price and end; the nav and the bar at the bottom of a phone have no such mark in the static page.
  assert.equal((main.match(/data-demo-application-trigger="true"/g) || []).length, FORM_OPEN ? 3 : 0);
  for (const html of [page, ...(existsSync(SHELL) ? [read(SHELL)] : [])]) assert.doesNotMatch(html, /TeamFreeForm-|DemoApplication-|webhook-trigger/);
});

test('the shared form\'s applications from this page reach the Worker as team applications marked free30', async (t) => {
  assert.equal(TEAM_FREE_VARIANT, 'free30');

  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    const href = String(url);
    requests.push({ href, init });
    if (href.includes('graph.facebook.com')) return Response.json({ events_received: 1 });
    if (href.includes('/contacts/upsert')) return Response.json({ contact: { id: 'contact_free_123' } });
    return Response.json({ ok: true, note: { id: 'note_free_123' } });
  });
  const store = new Map();
  const env = {
    DISABLE_RATE_LIMITS: 'true',
    GHL_PRIVATE_INTEGRATION_TOKEN: 'test-ghl-token',
    GHL_LOCATION_ID: 'test-location',
    GHL_WORKFLOW_ID: 'test-workflow',
    META_CAPI_ACCESS_TOKEN: 'test-meta-token',
    META_PIXEL_ID: '123456789',
    TRACKING: {
      async get(key, type) {
        const value = store.get(key);
        if (value === undefined) return null;
        return type === 'json' ? JSON.parse(value) : value;
      },
      async put(key, value) { store.set(key, String(value)); },
      async delete(key) { store.delete(key); },
    },
  };
  const response = await handleBooking(new Request('https://autolander.ai/api/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://autolander.ai', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36' },
    body: JSON.stringify({
      fullName: 'Test Applicant',
      email: 'applicant@example.com',
      phone: '(212) 555-0123',
      role: 'Manager',
      inventoryUrl: 'https://example.com/inventory',
      vehicleCount: '51-150',
      consentTimestamp: '2026-12-23T12:00:00.000Z',
      submissionId: 'sub_team_first_month_free_1',
      form_context: 'team',
      page_variant: TEAM_FREE_VARIANT,
    }),
  }), env, {}, {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  const tag = requests.find(({ href }) => href.endsWith('/contacts/contact_free_123/tags'));
  assert.deepEqual(JSON.parse(tag.init.body), { tags: ['team-demo-request', 'team-free-month-request'] });
  const note = JSON.parse(requests.find(({ href }) => href.endsWith('/notes')).init.body).body;
  assert.match(note, /\nTeam page application \(v=free30\)\n/);
});
