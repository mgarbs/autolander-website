import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { HEADLINES, MANAGER_VIEW_VARIANTS, SUBS } from '../shared/team-content.js';
import { AI_VISIBILITY_DIR } from '../shared/ai-visibility-route.js';
import { PAID_ADS_DIR } from '../shared/paid-ads-route.js';
import { WEBSITE_DIR } from '../shared/dealer-websites-route.js';
import { TEAM_VARIANTS, teamBootMode } from '../src/team/variant.js';
import { loadPrerender } from '../scripts/prerender.mjs';
import {
  applyTeamVariant, teamVariantSlots, teamVariantSwapData, teamVariantSwapHtml,
} from '../scripts/team-variant-swap.mjs';
import { HTMLParser } from './helpers/html-text.js';

// /team/ ships one prerendered hero (variant a). An ad link with ?v=<variant> must show its own headline on the
// first paint, not after the app loads: the shell's inline script swaps the hero's three slots to React's own markup
// for that variant, and the app then hydrates it (src/team/TeamApp.jsx bootTeam).
const P = await loadPrerender({ env: { VITE_CAPI_URL: 'https://autolander.ai' } });
const render = (variant) => P.renderTeam({ restHtml: '<p>rest</p>', variant });
const DATA = teamVariantSwapData(render);
const OTHERS = TEAM_VARIANTS.filter((key) => key !== 'a');
const text = (html) => new HTMLParser().textOf(html);

test('the hero marks its three variant slots once each', () => {
  const slots = teamVariantSlots(render('a'));
  assert.equal(text(slots.headline), HEADLINES.a);
  assert.equal(text(slots.sub), SUBS.a);
  assert.match(text(slots.watch), /^Watch AutoPilot run/);
  assert.throws(() => teamVariantSlots('<h1 data-team-slot="headline">x</h1>'), /exactly one sub slot/);
});

test('swapping the slots turns the prerendered default into exactly what React renders for every ad variant', () => {
  const base = render('a');
  assert.deepEqual(Object.keys(DATA.variants).sort(), [...OTHERS].sort(), 'every variant but the default has swap data');
  for (const variant of OTHERS) {
    const [headline, sub, manager] = DATA.variants[variant];
    assert.equal(text(headline), HEADLINES[variant], variant);
    assert.equal(text(sub), SUBS[variant], `${variant}: sub`);
    assert.equal(Boolean(manager), MANAGER_VIEW_VARIANTS.includes(variant), `${variant}: watch button`);
    // Byte for byte: hydration adopts this markup, so nothing outside the slots may differ.
    assert.equal(applyTeamVariant(base, variant, DATA), render(variant), variant);
  }
  assert.match(text(DATA.watch), /^Watch the manager view/);
});

test('a variant that differs from the default outside the hero slots fails the build', () => {
  const drifted = (variant) => (variant === '51' ? render(variant).replace('Managers are free', 'Managers ride free') : render(variant));
  assert.throws(() => teamVariantSwapData(drifted), /variant 51 differs from the default outside the hero slots/);
});

// Runs the inline script exactly as the shell ships it, against a minimal fake DOM.
function runSwap({ search = '', island = false, slots = true, observer = true } = {}) {
  const html = teamVariantSwapHtml(DATA);
  const source = html.match(/<script data-al-team-variants>([\s\S]*?)<\/script>/)[1];
  const state = { island, slots };
  const htmlAttrs = {};
  const els = { headline: { innerHTML: 'A-HEADLINE' }, sub: { innerHTML: 'A-SUB' }, watch: { innerHTML: 'A-WATCH' } };
  const wrapper = { attrs: { 'data-headline-variant': 'a' }, setAttribute(key, value) { this.attrs[key] = value; } };
  const root = {
    firstElementChild: wrapper,
    querySelector: (selector) => (state.slots ? els[selector.match(/data-team-slot="(\w+)"/)?.[1]] || null : null),
  };
  const listeners = {};
  const timers = [];
  const observers = [];
  const document = {
    documentElement: { setAttribute(key, value) { htmlAttrs[key] = value; }, removeAttribute(key) { delete htmlAttrs[key]; } },
    getElementById: (id) => (id === 'root' ? root : null),
    querySelector: (selector) => (selector === '[data-al-island]' && state.island ? {} : null),
    addEventListener: (type, fn) => { listeners[type] = fn; },
  };
  class MutationObserver {
    constructor(callback) { this.callback = callback; this.observing = false; observers.push(this); }
    observe(target, options) { this.observing = true; this.options = JSON.stringify(options); }
    disconnect() { this.observing = false; }
  }
  const context = { document, location: { search }, URLSearchParams, setTimeout: (fn, ms) => timers.push({ fn, ms }) };
  if (observer) context.MutationObserver = MutationObserver;
  vm.runInNewContext(source, context);
  return { state, htmlAttrs, els, wrapper, listeners, timers, observers, parsed: () => observers[0].callback() };
}

test('the inline script leaves the default page alone: no variant, the default, an unknown one, an object key', () => {
  for (const search of ['', '?v=a', '?v=999', '?utm_source=fb', '?v=constructor', '?v=__proto__', '?v=toString']) {
    const run = runSwap({ search, island: true });
    assert.deepEqual(run.htmlAttrs, {}, search);
    assert.equal(run.observers.length, 0, search);
    assert.deepEqual(Object.keys(run.listeners), [], search);
    assert.equal(run.timers.length, 0, search);
    assert.equal(run.els.headline.innerHTML, 'A-HEADLINE', search);
  }
});

test('the inline script hides the default headline at once and swaps in the matched one as soon as the hero is parsed', () => {
  const run = runSwap({ search: '?utm_source=fb&v=51&utm_campaign=x' });
  // Before any of <body> exists: the default copy is hidden, so it can never paint, and nothing is swapped yet.
  assert.deepEqual(run.htmlAttrs, { 'data-al-team-v': 'hs' });
  assert.equal(run.observers[0].observing, true);
  assert.equal(run.observers[0].options, '{"childList":true,"subtree":true}');
  run.parsed();
  assert.equal(run.els.headline.innerHTML, 'A-HEADLINE', 'the hero is not finished until the island after it exists');
  assert.deepEqual(run.htmlAttrs, { 'data-al-team-v': 'hs' });
  run.state.island = true;
  run.parsed();
  assert.equal(run.els.headline.innerHTML, DATA.variants['51'][0]);
  assert.equal(run.els.sub.innerHTML, DATA.variants['51'][1]);
  assert.equal(run.els.watch.innerHTML, 'A-WATCH', 'an AutoPilot variant keeps the default watch button');
  assert.equal(run.wrapper.attrs['data-headline-variant'], '51', 'the app reads this to hydrate instead of re-rendering');
  assert.deepEqual(run.htmlAttrs, {}, 'shown again');
  assert.equal(run.observers[0].observing, false);
  // Later triggers are no-ops.
  run.els.headline.innerHTML = 'HYDRATED';
  run.listeners.DOMContentLoaded();
  run.parsed();
  assert.equal(run.els.headline.innerHTML, 'HYDRATED');
});

test('the inline script matches ?v= the way the app does and swaps the watch button for the manager-view hooks', () => {
  const upper = runSwap({ search: '?v=B', island: true });
  upper.parsed();
  assert.equal(upper.wrapper.attrs['data-headline-variant'], 'b');
  assert.equal(upper.els.headline.innerHTML, DATA.variants.b[0]);
  for (const variant of MANAGER_VIEW_VARIANTS) {
    const run = runSwap({ search: `?v=${variant}` });
    assert.deepEqual(run.htmlAttrs, { 'data-al-team-v': 'hsw' }, variant);
    run.state.island = true;
    run.parsed();
    assert.equal(run.els.watch.innerHTML, DATA.watch, variant);
    assert.deepEqual(run.htmlAttrs, {}, variant);
  }
});

test('the inline script never leaves the headline hidden: no observer, a stalled page, a hero without the slots', () => {
  const noObserver = runSwap({ search: '?v=22', observer: false });
  assert.deepEqual(noObserver.htmlAttrs, { 'data-al-team-v': 'hs' });
  noObserver.listeners.DOMContentLoaded();
  assert.equal(noObserver.els.headline.innerHTML, DATA.variants['22'][0], 'the parsed document is the fallback trigger');
  assert.deepEqual(noObserver.htmlAttrs, {});

  const stalled = runSwap({ search: '?v=22' });
  assert.deepEqual(stalled.timers.map((timer) => timer.ms), [3000]);
  stalled.timers[0].fn();
  assert.deepEqual(stalled.htmlAttrs, {}, 'after 3 s the default copy shows rather than nothing');
  assert.equal(stalled.els.headline.innerHTML, 'A-HEADLINE', 'a half-parsed hero is never rewritten');
  stalled.state.island = true;
  stalled.parsed();
  assert.equal(stalled.els.headline.innerHTML, DATA.variants['22'][0], 'and the swap still lands when the hero arrives');

  const noSlots = runSwap({ search: '?v=22', island: true, slots: false });
  noSlots.parsed();
  assert.deepEqual(noSlots.htmlAttrs, {});
  assert.equal(noSlots.wrapper.attrs['data-headline-variant'], 'a', 'no partial swap: the app falls back to rendering the variant itself');
});

test('the swap script is safe to inline: no tag can close it early and it carries no long dashes', () => {
  const html = teamVariantSwapHtml(DATA);
  assert.match(html, /^<style data-al-team-variants>[^<]+<\/style><script data-al-team-variants>[\s\S]+<\/script>$/);
  const source = html.match(/<script data-al-team-variants>([\s\S]*?)<\/script>/)[1];
  assert.doesNotMatch(source, /<|\u2028|\u2029/, 'every < in the markup is escaped inside the script');
  assert.doesNotMatch(html, /[\u2013\u2014]/);
  assert.match(html, /html\[data-al-team-v\] \[data-team-slot="headline"\]/);
});

test('the app hydrates the hero the page already shows and renders it itself only when the swap did not happen', () => {
  assert.equal(teamBootMode('a', 'a'), 'hydrate');
  assert.equal(teamBootMode('51', '51'), 'hydrate');
  assert.equal(teamBootMode('a', '51'), 'render', 'the swap did not run: never hydrate a variant over the default markup');
  assert.equal(teamBootMode(null, 'a'), 'render');
  assert.equal(teamBootMode(undefined, '51'), 'render');
});

test('the built /team/ page carries the swap script in its head, and only that page does', { skip: !existsSync('dist/team/index.html') }, () => {
  const html = readFileSync('dist/team/index.html', 'utf8');
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  assert.equal((html.match(/<script data-al-team-variants>/g) || []).length, 1);
  assert.equal((head.match(/<script data-al-team-variants>/g) || []).length, 1, 'in <head>, so it runs before the hero is parsed');
  assert.ok(html.includes(teamVariantSwapHtml(DATA)), 'the shipped script is the tested one');
  const root = html.match(/<!--AL_STATIC_PAGE_START-->([\s\S]*?)<!--AL_STATIC_PAGE_END-->/)[1];
  const slots = teamVariantSlots(root);
  assert.equal(text(slots.headline), HEADLINES.a, 'the prerendered default is unchanged');
  for (const dir of [AI_VISIBILITY_DIR, PAID_ADS_DIR, WEBSITE_DIR]) {
    assert.doesNotMatch(readFileSync(`dist/${dir}/index.html`, 'utf8'), /data-al-team-variants|data-al-team-v/, dir);
  }
  assert.doesNotMatch(readFileSync('dist/index.html', 'utf8'), /data-al-team-variants/);
});
