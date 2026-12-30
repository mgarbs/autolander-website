// Short addresses people type by hand (scripts/short-addresses.mjs): each one forwards to a page that exists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SHORT_ADDRESSES, shortAddressHtml } from '../scripts/short-addresses.mjs';
import { MOVED_PAGES } from '../worker/src/agent/moved-pages.js';

const built = existsSync(new URL('../dist/index.html', import.meta.url));

test('/pricing leads to the page with the prices', () => {
  assert.equal(SHORT_ADDRESSES.find((entry) => entry.short === 'pricing')?.target, '/facebook-marketplace-auto-poster-pricing/');
});

test('every short address is one plain word, is no page of its own and forwards in one hop', () => {
  const shorts = SHORT_ADDRESSES.map((entry) => `/${entry.short}/`);
  assert.equal(new Set(shorts).size, shorts.length);
  for (const { short, target } of SHORT_ADDRESSES) {
    assert.match(short, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(!shorts.includes(target), `/${short}/ would forward to another short address`);
    assert.ok(!(`/${short}/` in MOVED_PAGES), `/${short}/ is already forwarded by the Worker`);
    assert.ok(!existsSync(new URL(`../public/${short}/index.html`, import.meta.url)), `/${short}/ is a page in public/`);
  }
});

test('the forwarding page keeps ?query and #hash, names the real address and counts no visit of its own', () => {
  for (const entry of SHORT_ADDRESSES) {
    const html = shortAddressHtml(entry);
    assert.ok(html.includes(`var d='${entry.target}'+(location.search||'')+(location.hash||'')`));
    assert.ok(html.includes(`<link rel="canonical" href="https://autolander.ai${entry.target}" />`));
    assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0; url=${entry.target}" /></noscript>`));
    assert.doesNotMatch(html, /al-tags|data-al-cf-beacon-loader|zaraz|@autolander\.ai|fbq\(/i);
  }
});

test('the build writes them, their targets are built, and the sitemap names only the real page', { skip: !built }, () => {
  const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  for (const entry of SHORT_ADDRESSES) {
    assert.equal(readFileSync(new URL(`../dist/${entry.short}/index.html`, import.meta.url), 'utf8'), shortAddressHtml(entry));
    assert.ok(existsSync(new URL(`../dist${entry.target}index.html`, import.meta.url)), `${entry.target} is not built`);
    assert.ok(sitemap.includes(`https://autolander.ai${entry.target}<`), `${entry.target} is not in the sitemap`);
    assert.ok(!sitemap.includes(`https://autolander.ai/${entry.short}/<`), `/${entry.short}/ must not be in the sitemap`);
  }
});
