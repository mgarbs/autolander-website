// Short addresses people type by hand (scripts/short-addresses.mjs): each one forwards to a page that exists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SHORT_ADDRESSES, shortAddressHtml } from '../scripts/short-addresses.mjs';
import { buildRequest } from '../src/team-free/request.js';
import { MOVED_PAGES } from '../worker/src/agent/moved-pages.js';

const built = existsSync(new URL('../dist/index.html', import.meta.url));

// Where a browser ends up that opens the short address with this ?query and #hash.
function forwardedTo(html, search = '', hash = '') {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  let to = '';
  new Function('location', script)({ search, hash, replace: (address) => { to = address; } });
  return new URL(to, 'https://autolander.ai');
}

test('/pricing leads to the page with the prices', () => {
  assert.equal(SHORT_ADDRESSES.find((entry) => entry.short === 'pricing')?.target, '/facebook-marketplace-auto-poster-pricing/');
});

test('/linkedin leads to the free first month of a team and says where the visitor comes from', () => {
  const entry = SHORT_ADDRESSES.find(({ short }) => short === 'linkedin');
  const opened = forwardedTo(shortAddressHtml(entry));
  assert.equal(opened.pathname, '/team-first-month-free/');
  const came = { utm_source: 'outreach', utm_medium: 'linkedin', utm_campaign: 'messages' };
  assert.deepEqual(Object.fromEntries(opened.searchParams), came);
  // Values the click itself brings stay behind ours, and the form takes the first one of a name.
  const tagged = forwardedTo(shortAddressHtml(entry), '?utm_source=linkedin&li_fat_id=x');
  assert.equal(tagged.searchParams.get('utm_source'), 'outreach');
  assert.equal(tagged.searchParams.get('li_fat_id'), 'x');
  const request = buildRequest({ fullName: 'Ann Example', email: 'ann@example.com', phone: '(305) 555-0123', inventoryUrl: 'example.com', role: 'Owner' }, { attribution: { utms: came } });
  for (const [name, value] of Object.entries(came)) assert.equal(request[name], value);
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
    const opened = forwardedTo(html, '?from=x', '#part');
    assert.equal(opened.pathname, entry.target);
    assert.equal(opened.searchParams.get('from'), 'x');
    assert.equal(opened.hash, '#part');
    assert.ok(html.includes(`<link rel="canonical" href="https://autolander.ai${entry.target}" />`));
    const plain = entry.query ? `${entry.target}?${entry.query.replaceAll('&', '&amp;')}` : entry.target;
    assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0; url=${plain}" /></noscript>`));
    assert.equal(/<meta name="robots" content="noindex, nofollow" \/>/.test(html), Boolean(entry.unlisted));
    assert.doesNotMatch(html, /al-tags|data-al-cf-beacon-loader|zaraz|@autolander\.ai|fbq\(/i);
  }
});

test('the build writes them, their targets are built, and the sitemap names only the real page', { skip: !built }, () => {
  const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  for (const entry of SHORT_ADDRESSES) {
    assert.equal(readFileSync(new URL(`../dist/${entry.short}/index.html`, import.meta.url), 'utf8'), shortAddressHtml(entry));
    assert.ok(existsSync(new URL(`../dist${entry.target}index.html`, import.meta.url)), `${entry.target} is not built`);
    assert.equal(sitemap.includes(`https://autolander.ai${entry.target}<`), !entry.unlisted, `${entry.target} and the sitemap`);
    assert.ok(!sitemap.includes(`https://autolander.ai/${entry.short}/<`), `/${entry.short}/ must not be in the sitemap`);
  }
});
