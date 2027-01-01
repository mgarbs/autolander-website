// Short addresses people type by hand that used to answer "page not found", each with the page it leads to.
//
// scripts/spa-fallback.mjs writes one small forwarding page per entry into dist/ (never into public/): the same stub as
// for a retired address, so it keeps ?query and #hash, works without JavaScript, and counts no visit of its own.
// Not in the sitemap; the canonical names the real page. test/short-addresses.test.js keeps the rules.
//
// `query` = where the visitor comes from: the page's request form hands these campaign values on with the request.
// `unlisted` = the real page is not for search engines, so its short address is not either; it carries that page's share
// card, because a message shows the card of the address that was sent.
import { META as TEAM_FREE, TEAM_FREE_PATH } from '../shared/team-free-content.js';
import { TEAM_FREE_OG_IMAGE } from './seo/data-team-free.mjs';
import { legacyRedirectHtml } from './spa-shell.mjs';

export const SHORT_ADDRESSES = Object.freeze([
  {
    short: 'pricing',
    target: '/facebook-marketplace-auto-poster-pricing/',
    title: 'AutoLander pricing',
    label: 'AutoLander plans and prices',
  },
  {
    short: 'linkedin',
    target: TEAM_FREE_PATH,
    query: 'utm_source=outreach&utm_medium=linkedin&utm_campaign=messages',
    unlisted: true,
    title: TEAM_FREE.title,
    description: TEAM_FREE.description,
    image: TEAM_FREE_OG_IMAGE,
    label: 'First month free for your whole team',
  },
]);

const escAttr = (value) => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function unlistedHead({ target, title, description, image }) {
  return [
    '<meta name="robots" content="noindex, nofollow" />',
    `<meta name="description" content="${escAttr(description)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="AutoLander" />',
    `<meta property="og:url" content="https://autolander.ai${target}" />`,
    `<meta property="og:title" content="${escAttr(title)}" />`,
    `<meta property="og:description" content="${escAttr(description)}" />`,
    `<meta property="og:image" content="${escAttr(image)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ].map((line) => `  ${line}`).join('\n');
}

export function shortAddressHtml(entry) {
  const { target, title, label, query = '', unlisted = false } = entry;
  return legacyRedirectHtml({
    target, canonical: `https://autolander.ai${target}`, title, label, query, head: unlisted ? unlistedHead(entry) : '',
  });
}
