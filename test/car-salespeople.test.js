import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  ASK, BAR, CLOSE, COMPANY, DAY, HERO, LINKS, META, PRICE, QUESTIONS, QUOTES, REPS_DIR, REPS_PATH, STEPS, TRUST, WATCH,
} from '../shared/car-salespeople-content.js';
import { repsHead } from '../scripts/seo/data-reps.mjs';
import { SPA_PAGE_PATHS } from '../scripts/seo/registry.mjs';
import { cleanSsr, loadPrerender } from '../scripts/prerender.mjs';
import { pickBoot } from '../src/lib/boot.js';
import { NO_TRANSFORM_PATHS } from '../worker/src/agent/no-transform.js';
import { renderReps } from './helpers/route-render.js';
import { HTMLParser } from './helpers/html-text.js';

// /car-salespeople/: the page our ads for salespeople lead to. It is unlisted, says exactly what its content module says,
// and opens the homepage's own demo form, with the number of cars somebody tapped on the page already chosen in it.

const read = (path) => readFileSync(path, 'utf8');
const textOf = (html) => new HTMLParser().textOf(html);
const wordsOf = (value) => {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object' ? Object.values(value).flatMap(wordsOf) : [];
};
const APP = 'src/reps/RepsApp.jsx';
const SECTIONS = 'src/reps/RepsSections.jsx';
const SHELL = `dist/${REPS_DIR}/index.html`;

// The page as the build writes it into the shell: what a visitor or a robot gets without JavaScript.
const P = await loadPrerender({ env: { VITE_CAPI_URL: 'https://autolander.ai' } });
const LOGO_HEAD = '<link rel="preload" as="image" href="/autolander-logo-240.webp" imagesrcset="/autolander-logo-200.webp 200w, /autolander-logo-240.webp 240w, /autolander-logo.png 400w" />';
const page = cleanSsr(P.renderReps({ restHtml: P.renderRepsRest() }), {
  island: 'reps-rest', h1Text: `${HERO.h1Lead} ${HERO.h1Accent}`, headHtml: LOGO_HEAD,
});
const main = page.slice(page.indexOf('<main id="main-content">'), page.indexOf('</main>'));
const plain = (text) => text.replace(/\s+/g, ' ');

test('the page carries every word of its copy, in order, before any JavaScript', () => {
  const pageText = plain(textOf(main));
  const { items, ...day } = DAY;
  const dayWords = [...wordsOf(day), ...items.flatMap(({ kind, car, alt: _alt, ...said }) => (assert.ok(DAY.labels[kind]), assert.ok(!car || existsSync(`public/reps/${car}.webp`), car), wordsOf(said)))];
  for (const word of [...wordsOf([HERO, ASK, QUOTES, TRUST, WATCH, STEPS, PRICE, QUESTIONS, CLOSE]), ...dayWords]) assert.ok(pageText.includes(plain(word)), word);
  let from = 0;
  for (const heading of [HERO.h1Lead, ASK.question, QUOTES[0].text, TRUST, DAY.headingAccent, WATCH.headingLead, STEPS.heading, PRICE.headingLead, QUESTIONS.items[0].q, CLOSE.headingLead]) {
    const at = pageText.indexOf(plain(heading), from);
    assert.ok(at >= from, `${heading} follows the section before it`);
    from = at + heading.length;
  }
  for (const word of [COMPANY, ...LINKS.map(([, label]) => label)]) assert.ok(textOf(page).includes(word), word);
  // The bar at the bottom of a phone exists once the page is live.
  assert.ok(textOf(renderReps()).includes(BAR.text));
});

test('the live page and the static page say the same thing', () => {
  const live = renderReps();
  assert.equal(textOf(live.slice(live.indexOf('<main id="main-content">'), live.indexOf('</main>'))), textOf(main));
});

test('no long dashes, in the copy or in the page', () => {
  for (const file of [APP, SECTIONS, 'src/reps/reps.css', 'shared/car-salespeople-content.js', 'scripts/seo/data-reps.mjs']) assert.doesNotMatch(read(file), /[\u2012-\u2015]/, file);
});

test('the first question is the form\'s own: same numbers, and a tap hands the number over', () => {
  const form = read('src/components/DemoApplication.jsx');
  assert.deepEqual(ASK.counts, JSON.parse(form.match(/const VEHICLE_COUNTS = (\[[^\]]+\]);/)[1].replaceAll("'", '"')));
  // Every answer the form starts with is in the page's empty draft too, so no field of it is ever undefined.
  const answers = (source, name) => source.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\};`))[1].replace(/\s+/g, ' ').replace(/,\s*$/, '').trim().split(', ').sort();
  assert.deepEqual(answers(read(APP), 'NO_ANSWERS'), answers(form, 'initialForm'));
  assert.match(read(APP), /if \(count\) keepDraft\(\{ \.\.\.NO_ANSWERS, \.\.\.readDraft\(\), vehicleCount: count \}\);/);
  // Twice on the page: the three numbers and the button.
  assert.deepEqual([...main.matchAll(/data-count="([^"]+)"/g)].map(([, count]) => count), [...ASK.counts, ...ASK.counts]);
  assert.equal((main.match(/data-demo-application-trigger="true"/g) || []).length, 8);
});

test('the form is the homepage\'s, untouched: no team context, no variant, not loaded with the page', () => {
  const app = read(APP);
  assert.match(app, /loadForm = once\(\(\) => import\('\.\.\/components\/DemoApplication\.jsx'\)\)/);
  assert.match(app, /<DemoApplication waiting=\{<DemoApplicationFallback onClose=\{closeDemoApplication\} \/>\} onClose=\{closeDemoApplication\} \/>/);
  for (const html of [page, ...(existsSync(SHELL) ? [read(SHELL)] : [])]) assert.doesNotMatch(html, /DemoApplication-/);
});

test('one h1, no heading level skipped, and nothing heavy on the first screen', () => {
  const levels = [...main.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
  assert.equal(levels[0], 1);
  assert.equal(levels.filter((level) => level === 1).length, 1);
  levels.slice(1).forEach((level, index) => assert.ok(level <= levels[index] + 1, `h${levels[index]} is followed by h${level}`));
  assert.doesNotMatch(main.slice(0, main.indexOf('data-al-island')), /<img|<video|<iframe/);
  const pictures = main.match(/<img\b[^>]*>/g) || [];
  assert.equal(pictures.length, 5);
  // The cars stand beside their names; only the phone with the buyer's messages has words of its own to say.
  for (const tag of pictures) assert.ok(tag.includes('loading="lazy"') && (tag.includes('/reps/message.webp') ? /alt="[^"]{60,}"/.test(tag) : tag.includes('alt=""')), tag);
  for (const file of readdirSync('public/reps')) assert.ok(statSync(join('public/reps', file)).size < (file === 'message.webp' ? 60_000 : 25_000), file);
  assert.doesNotMatch(main, /<iframe/, 'the video loads only when somebody asks for it');
});

test('unlisted: noindex and nofollow in the HTML itself, and a canonical that names this page only', () => {
  const head = repsHead();
  assert.equal((head.match(/<meta name="robots"[^>]*>/g) || []).join(), '<meta name="robots" content="noindex, nofollow" />');
  assert.equal((head.match(/rel="canonical"[^>]*>/g) || []).join(), `rel="canonical" href="https://autolander.ai${REPS_PATH}" />`);
  assert.doesNotMatch(head, /ld\+json/);
  assert.ok(read(APP).includes("robots.setAttribute('content', 'noindex, nofollow')"), 'the app keeps it on client navigation');
  assert.ok(!SPA_PAGE_PATHS.includes(REPS_PATH), 'a link to it from another page would be reported as dead');
});

test('the built page: its own title, one robots tag, the words, hydrated by its own app', { skip: !existsSync(SHELL) }, () => {
  const html = read(SHELL);
  assert.ok(html.includes(`<title>${META.title}</title>`));
  assert.equal((html.match(/<meta name="robots"[^>]*>/g) || []).join(), '<meta name="robots" content="noindex, nofollow" />');
  assert.ok(html.includes(`<link rel="canonical" href="https://autolander.ai${REPS_PATH}" />`));
  assert.match(html, /<div id="root" data-al-hydrate="reps">/);
  for (const word of [HERO.sub, ASK.note, TRUST, CLOSE.text]) assert.ok(textOf(html).includes(word), word);
});

test('it is in no sitemap, llms file, robots.txt, navigation or footer, and no page links to it', () => {
  const name = /\.(html?|xml|txt|md|json|webmanifest)$/i;
  const walk = (dir) => readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
  const own = join(SHELL);
  const files = [
    'index.html', 'src/App.jsx', 'src/components/SiteNav.jsx', 'src/components/SiteFooter.jsx', 'src/team/TeamApp.jsx', 'src/team/TeamSections.jsx',
    'src/team/static-mirror.js', 'scripts/seo/registry.mjs', ...walk('public').filter((path) => name.test(path)),
    ...(existsSync('dist/index.html') ? walk('dist').filter((path) => name.test(path) && path !== own) : []),
  ];
  for (const file of ['sitemap.xml', 'image-sitemap.xml', 'llms.txt', 'llms-full.txt', 'robots.txt', 'agents.md']) assert.ok(files.includes(join('public', file)), `${file} is among the files read`);
  assert.deepEqual(files.filter((file) => read(file).includes(REPS_PATH)), []);
});

test('the address is spelled the same everywhere it is written out', () => {
  assert.equal(REPS_PATH, '/car-salespeople/');
  assert.equal(pickBoot('reps', REPS_PATH), 'reps');
  assert.ok(NO_TRANSFORM_PATHS.has(REPS_PATH));
  for (const file of ['src/Root.jsx', 'src/lib/meta-pixel.js']) assert.ok(read(file).includes(`'${REPS_PATH}'`), file);
});

test('tracking: one ViewContent of its own, ApplicationOpened once per session, nothing else', () => {
  const app = read(APP);
  assert.deepEqual(app.match(/\btrack(?:Custom)?\([^)]*\)/g), [
    "track('ViewContent', { content_name: 'car_salespeople_page', content_category: 'demo' })",
    "trackCustom('ApplicationOpened', { content_name: 'demo_application', content_category: 'demo' })",
  ]);
  assert.match(app, /getItem\('al_application_opened'\) === '1'\) return;/);
  assert.doesNotMatch(read(SECTIONS), /\btrack(?:Custom)?\(/);
});

test('the pages in its footer exist', () => {
  for (const [href] of LINKS) assert.ok(existsSync(join('public', href.endsWith('/') ? `${href}index.html` : href)), href);
});
