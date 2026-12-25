import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { FAQ, PRICING, TEAM_META, TIERS, HEADLINES, SUBS } from '../shared/team-content.js';
import { NAV, SPA_PAGE_PATHS } from '../scripts/seo/registry.mjs';
import { TEAM_CANONICAL, TEAM_FROM_USD, TEAM_LASTMOD, teamGraph, teamHead } from '../scripts/seo/data-team.mjs';
import { managerTeamBridge, repTeamBridge, teamCostRows } from '../scripts/seo/team-bridge.mjs';
import { DRIP_ARTICLES } from '../scripts/seo/articles/drip-articles.mjs';

// The team plan page sat at noindex from September 29 to December 23, 2026: it began as an ad landing page and kept
// the tag after the menu linked it. These tests keep it findable and keep the $117 / seat facts in one voice.
const ROOT = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(ROOT, path), 'utf8');

test('/team/ is indexable in the head, and nothing in the browser turns that off', () => {
  assert.match(teamHead(), /<meta name="robots" content="index, follow/);
  assert.doesNotMatch(teamHead(), /noindex/);
  const app = read('src/team/TeamApp.jsx');
  assert.doesNotMatch(app, /noindex/);
  assert.doesNotMatch(app, /name="robots"/);
});

test('/team/ is in the sitemap, the link registry, the homepage directory and the agent files', () => {
  assert.equal(NAV.team.path, '/team/');
  assert.ok(SPA_PAGE_PATHS.includes('/team/'), 'the static generator must never write over the SPA shell');
  const sitemap = read('public/sitemap.xml');
  const entry = sitemap.match(new RegExp(`<loc>${TEAM_CANONICAL}</loc>\\s*<lastmod>([^<]+)</lastmod>`));
  assert.equal(entry?.[1], TEAM_LASTMOD);
  for (const file of ['index.html', 'src/generated/home-directory.json']) assert.ok(read(file).includes('/team/'), file);
  for (const file of ['public/llms.txt', 'public/agents.md', 'public/index.md']) assert.ok(read(file).includes(TEAM_CANONICAL), file);
});

test('the search title and description fit, and name the product and the buyer', () => {
  assert.ok(TEAM_META.title.length <= 60, `title ${TEAM_META.title.length}`);
  assert.ok(TEAM_META.description.length >= 120 && TEAM_META.description.length <= 160, `description ${TEAM_META.description.length}`);
  for (const text of [TEAM_META.title, TEAM_META.description]) assert.match(text, /Facebook Marketplace/);
  assert.match(teamHead(), /property="og:title" content="AutoLander for Dealerships/);
});

test('the price is the same everywhere: three Starter seats', () => {
  assert.equal(TEAM_FROM_USD, TIERS[0].price * 3);
  assert.equal(PRICING.monthly, `$${TEAM_FROM_USD}`);
  const service = teamGraph()['@graph'].find((node) => node['@type'] === 'Service');
  assert.equal(service.offers.price, String(TEAM_FROM_USD));
  for (const text of [TEAM_META.description, repTeamBridge().body, managerTeamBridge().body]) assert.ok(text.includes(`$${TEAM_FROM_USD}`), text);
  const cost = FAQ.find(({ q }) => q.includes('5 or 10 salespeople')).a;
  for (const seats of [5, 10]) for (const tier of TIERS) assert.ok(cost.includes(`$${tier.price * seats}`), `${seats} x ${tier.name}`);
  assert.deepEqual(teamCostRows([3]), [['3', '$117/mo', '$177/mo', '$237/mo']]);
});

test('the FAQ in the structured data is the FAQ on the page', () => {
  const faq = teamGraph()['@graph'].find((node) => node['@type'] === 'FAQPage');
  assert.deepEqual(faq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]), FAQ.map(({ q, a }) => [q, a]));
});

test('the headlines live ads link to did not change', () => {
  assert.equal(HEADLINES.a, 'Your salespeople won’t post. Fine. Now they don’t have to.');
  assert.equal(HEADLINES.b, 'You stopped asking who posted. Put it on AutoPilot.');
  for (const key of ['b', 'c', 'd', '6', '23', '31', '49', '51', '81']) assert.ok(SUBS[key].endsWith('$39 per sales rep.') || key === '31', key);
});

test('every hand-off to the team plan says the same thing', () => {
  const rep = repTeamBridge();
  const inArticles = DRIP_ARTICLES.flatMap((article) => article.sections
    .filter((section) => section.type === 'callout' && section.title === rep.title)
    .map((section) => ({ slug: article.slug, section })));
  assert.equal(inArticles.length, 5);
  for (const { slug, section } of inArticles) assert.equal(section.body, rep.body, slug);
  assert.ok(read('public/guide/how-to-sell-cars-on-facebook-marketplace/index.html').includes(rep.body.split('[')[0].trim()));
});

test('no page sells a multi-rooftop plan at the three-seat price', () => {
  for (const file of ['index.html', 'src/sections/HomeDetails.jsx', 'public/index.md']) {
    assert.doesNotMatch(read(file), /multi-rooftop(?: dealer groups)?[^.]{0,40}\$117/, file);
    assert.doesNotMatch(read(file), /\$117[^.]{0,40}multi-rooftop/, file);
  }
});
