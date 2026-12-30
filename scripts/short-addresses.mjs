// Short addresses people type by hand that used to answer "page not found", each with the page it leads to.
//
// scripts/spa-fallback.mjs writes one small forwarding page per entry into dist/ (never into public/): the same stub as
// for a retired address, so it keeps ?query and #hash, works without JavaScript, and counts no visit of its own.
// Not in the sitemap; the canonical names the real page. test/short-addresses.test.js keeps the rules.
import { legacyRedirectHtml } from './spa-shell.mjs';

export const SHORT_ADDRESSES = Object.freeze([
  {
    short: 'pricing',
    target: '/facebook-marketplace-auto-poster-pricing/',
    title: 'AutoLander pricing',
    label: 'AutoLander plans and prices',
  },
]);

export function shortAddressHtml({ target, title, label }) {
  return legacyRedirectHtml({ target, canonical: `https://autolander.ai${target}`, title, label });
}
