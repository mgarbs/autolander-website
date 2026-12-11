import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { FORM, HEADLINES, HEADLINE_SEGMENTS, HERO, SUBS } from '../shared/paid-ads-content.js';
import { AI_VISIBILITY_DIR } from '../shared/ai-visibility-route.js';
import { PAID_ADS_DIR } from '../shared/paid-ads-route.js';
import { WEBSITE_DIR } from '../shared/dealer-websites-route.js';
import { paidAdsVariantFromSearch } from '../src/ads/variant.js';
import { variantBootMode } from '../src/lib/boot.js';
import { loadPrerender } from '../scripts/prerender.mjs';
import {
  PAID_ADS_FORM_TITLE_ID, applyPaidAdsVariant, paidAdsVariantSlots, paidAdsVariantSwapData, paidAdsVariantSwapHtml,
} from '../scripts/paid-ads-variant-swap.mjs';
import { createVariantSwap } from '../scripts/variant-swap.mjs';
import { HTMLParser } from './helpers/html-text.js';
import { runVariantSwap } from './helpers/variant-swap-dom.js';

// The Meta ads page ships one prerendered hero (variant a, the free commercial). The ad set that sells the free ad
// review links to ?v=b and must show its own headline, sub and button on the first paint, not after the app loads:
// the shell's inline script swaps the hero's three slots to React's own markup for b, and the app then hydrates it
// (src/ads/PaidAdsApp.jsx bootPaidAds). The script itself is the one /team/ uses (test/team-variant-swap.test.js).
const P = await loadPrerender({ env: { VITE_CAPI_URL: 'https://autolander.ai' } });
const render = (variant) => P.renderPaidAds({ restHtml: '<p>rest</p>', variant });
const DATA = paidAdsVariantSwapData(render);
const SWAP_HTML = paidAdsVariantSwapHtml(DATA);
const runSwap = (options) => runVariantSwap({ html: SWAP_HTML, page: 'ads', alt: 'cta' }, options);
const text = (html) => new HTMLParser().textOf(html);

test('the ads hero marks its three variant slots once each', () => {
  const slots = paidAdsVariantSlots(render('a'));
  assert.equal(text(slots.headline), HEADLINES.a);
  assert.equal(text(slots.sub), SUBS.a);
  assert.equal(text(slots.cta), HERO.cta);
  assert.throws(() => paidAdsVariantSlots('<h1 data-ads-slot="headline">x</h1>'), /exactly one sub slot/);
});

test('swapping the slots turns the prerendered default into exactly what React renders for the ad review variant', () => {
  assert.deepEqual(Object.keys(DATA.variants), ['b'], 'every variant but the default has swap data');
  const [headline, sub, changesCta] = DATA.variants.b;
  assert.equal(text(headline), HEADLINES.b);
  assert.equal(text(sub), SUBS.b);
  assert.equal(changesCta, 1, 'the ad review variant has its own button');
  assert.equal(text(DATA.cta), HERO.ctaB);
  // Byte for byte: hydration adopts this markup, so nothing outside the slots may differ.
  assert.equal(applyPaidAdsVariant(render('a'), 'b', DATA), render('b'));
});

test('a variant that differs from the default outside the hero slots fails the build', () => {
  const drifted = (variant) => (variant === 'b' ? render(variant).replace('About two minutes', 'About three minutes') : render(variant));
  assert.notEqual(drifted('b'), render('b'), 'the drift is really there');
  assert.throws(() => paidAdsVariantSwapData(drifted), /variant b differs from the default outside the hero slots/);
});

test('the inline script picks the variant the app picks, for every ?v= an ad link could carry', () => {
  for (const key of Object.keys(HEADLINE_SEGMENTS)) assert.equal(paidAdsVariantFromSearch(`?v=${key}`), key, 'the app knows every headline');
  const searches = [
    '', '?v=a', '?v=b', '?v=B', '?v=bb', '?v=%20b', '?v=c', '?v=a&v=b', '?v=b&v=a', '?utm_source=fb&v=b&fbclid=x',
    '?v=constructor', '?v=__proto__', '?v=toString', '?sent=1', '?error=invalid_email&v=b',
  ];
  for (const search of searches) {
    const run = runSwap({ search, island: true });
    if (run.observers.length) run.parsed();
    assert.equal(run.wrapper.attrs['data-headline-variant'], paidAdsVariantFromSearch(search), search || '(no query)');
    if (paidAdsVariantFromSearch(search) === 'a') {
      assert.deepEqual(run.htmlAttrs, {}, `${search}: the default page is never hidden`);
      assert.equal(run.observers.length + run.timers.length + Object.keys(run.listeners).length, 0, `${search}: and nothing is left running`);
      assert.equal(run.els.headline.innerHTML, 'A-HEADLINE', search);
    }
  }
});

test('the inline script hides the default hero copy at once and swaps in the ad review copy as soon as the hero is parsed', () => {
  const run = runSwap({ search: '?utm_source=fb&v=b' });
  // Before any of <body> exists: the default headline, sub and button are hidden, so they can never paint.
  assert.deepEqual(run.htmlAttrs, { 'data-al-ads-v': 'hsw' });
  run.parsed();
  assert.equal(run.els.headline.innerHTML, 'A-HEADLINE', 'the hero is not finished until the island after it exists');
  run.state.island = true;
  run.parsed();
  assert.equal(run.els.headline.innerHTML, DATA.variants.b[0]);
  assert.equal(run.els.sub.innerHTML, DATA.variants.b[1]);
  assert.equal(run.els.cta.innerHTML, DATA.cta);
  assert.equal(run.wrapper.attrs['data-headline-variant'], 'b', 'the app reads this to hydrate instead of re-rendering');
  assert.deepEqual(run.htmlAttrs, {}, 'shown again');
  assert.equal(run.observers[0].observing, false);
});

test('the inline script never leaves the ads hero hidden: no observer, a stalled page, a hero without the slots', () => {
  const noObserver = runSwap({ search: '?v=b', observer: false });
  assert.deepEqual(noObserver.htmlAttrs, { 'data-al-ads-v': 'hsw' });
  noObserver.listeners.DOMContentLoaded();
  assert.equal(noObserver.els.cta.innerHTML, DATA.cta, 'the parsed document is the fallback trigger');
  assert.deepEqual(noObserver.htmlAttrs, {});

  const stalled = runSwap({ search: '?v=b' });
  assert.deepEqual(stalled.timers.map((timer) => timer.ms), [3000]);
  stalled.timers[0].fn();
  assert.deepEqual(stalled.htmlAttrs, {}, 'after 3 s the default copy shows rather than nothing');
  assert.equal(stalled.els.headline.innerHTML, 'A-HEADLINE', 'a half-parsed hero is never rewritten');

  const noSlots = runSwap({ search: '?v=b', island: true, slots: false });
  noSlots.parsed();
  assert.deepEqual(noSlots.htmlAttrs, {});
  assert.equal(noSlots.wrapper.attrs['data-headline-variant'], 'a', 'no partial swap: the app falls back to rendering the variant itself');
});

test('the apply form below the hero gets the ad review title once the document is parsed, before the app adopts it', () => {
  const formTitle = ({ inIsland = true } = {}) => ({
    [PAID_ADS_FORM_TITLE_ID]: { textContent: FORM.title, closest: (selector) => (inIsland && selector === '[data-al-island]' ? {} : null) },
  });
  const ids = formTitle();
  const run = runSwap({ search: '?v=b', island: true, ids });
  assert.equal(ids[PAID_ADS_FORM_TITLE_ID].textContent, FORM.title, 'the form is not parsed yet when the script runs');
  run.listeners.DOMContentLoaded();
  assert.equal(ids[PAID_ADS_FORM_TITLE_ID].textContent, FORM.titleB);
  assert.equal(run.wrapper.attrs['data-headline-variant'], 'b');

  const defaults = formTitle();
  runSwap({ search: '', island: true, ids: defaults }).listeners.DOMContentLoaded?.();
  assert.equal(defaults[PAID_ADS_FORM_TITLE_ID].textContent, FORM.title, 'the default page keeps its title');

  const missing = runSwap({ search: '?v=b', island: true });
  assert.doesNotThrow(() => missing.listeners.DOMContentLoaded(), 'a page without the form');

  // The page went live before the document finished: the title is the app's own element now, never rewritten.
  const live = formTitle({ inIsland: false });
  runSwap({ search: '?v=b', island: true, ids: live }).listeners.DOMContentLoaded();
  assert.equal(live[PAID_ADS_FORM_TITLE_ID].textContent, FORM.title);

  // A variant with no title of its own leaves the form's title as built.
  const untitled = createVariantSwap({ page: 'ads', alt: { name: 'cta', tag: 'a' }, variants: ['a', 'b'], late: { id: PAID_ADS_FORM_TITLE_ID, text: {} } });
  const kept = formTitle();
  runVariantSwap({ html: untitled.html(DATA), page: 'ads', alt: 'cta' }, { search: '?v=b', island: true, ids: kept }).listeners.DOMContentLoaded();
  assert.equal(kept[PAID_ADS_FORM_TITLE_ID].textContent, FORM.title);
});

test('the ads swap script is safe to inline: no tag can close it early and it carries no long dashes', () => {
  assert.match(SWAP_HTML, /^<style data-al-ads-variants>[^<]+<\/style><script data-al-ads-variants>[\s\S]+<\/script>$/);
  const source = SWAP_HTML.match(/<script data-al-ads-variants>([\s\S]*?)<\/script>/)[1];
  assert.doesNotMatch(source, /<|\u2028|\u2029/, 'every < in the markup is escaped inside the script');
  assert.doesNotMatch(SWAP_HTML, /[\u2013\u2014]/);
  assert.match(SWAP_HTML, /html\[data-al-ads-v\] \[data-ads-slot="headline"\]/);
  assert.match(SWAP_HTML, /html\[data-al-ads-v="hsw"\] \[data-ads-slot="cta"\]/);
});

test('the app hydrates the hero the page already shows and renders it itself only when the swap did not happen', () => {
  assert.equal(variantBootMode('a', 'a'), 'hydrate');
  assert.equal(variantBootMode('b', 'b'), 'hydrate');
  assert.equal(variantBootMode('a', 'b'), 'render', 'the swap did not run: never hydrate a variant over the default markup');
  assert.equal(variantBootMode(null, 'a'), 'render');
  assert.equal(variantBootMode(undefined, 'b'), 'render');
});

const BUILT = `dist/${PAID_ADS_DIR}/index.html`;
test('the built ads page carries the swap script in its head, and only that page does', { skip: !existsSync(BUILT) }, () => {
  const html = readFileSync(BUILT, 'utf8');
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  assert.equal((html.match(/<script data-al-ads-variants>/g) || []).length, 1);
  assert.equal((head.match(/<script data-al-ads-variants>/g) || []).length, 1, 'in <head>, so it runs before the hero is parsed');
  assert.ok(html.includes(SWAP_HTML), 'the shipped script is the tested one');
  const root = html.match(/<!--AL_STATIC_PAGE_START-->([\s\S]*?)<!--AL_STATIC_PAGE_END-->/)[1];
  const slots = paidAdsVariantSlots(root);
  assert.equal(text(slots.headline), HEADLINES.a, 'the prerendered default is unchanged');
  assert.equal(text(slots.cta), HERO.cta);
  const titles = [...root.matchAll(new RegExp(`<h2 id="${PAID_ADS_FORM_TITLE_ID}"[^>]*>([\\s\\S]*?)</h2>`, 'g'))];
  assert.equal(titles.length, 1, 'the static form has the title the script rewords, once');
  assert.equal(text(titles[0][1]), FORM.title);
  assert.ok(root.indexOf(titles[0][0]) > root.indexOf('data-al-island'), 'and it is inside the island');
  for (const dir of ['team', AI_VISIBILITY_DIR, WEBSITE_DIR]) {
    assert.doesNotMatch(readFileSync(`dist/${dir}/index.html`, 'utf8'), /data-al-ads-variants|data-al-ads-v/, dir);
  }
  assert.doesNotMatch(readFileSync('dist/index.html', 'utf8'), /data-al-ads-variants/);
});
