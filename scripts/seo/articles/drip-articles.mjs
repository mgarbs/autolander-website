// Every drip-published (Avalanche) article module, in one list. The single aggregator the
// builders, the publisher, the Blog Studio context/validator and the tests import, so a new
// content module is registered in exactly one place instead of nine.
//
// Blog Studio posts are NOT here: they are JSON files loaded at runtime by blog-loader.mjs.

import { ARTICLES as MARKETPLACE_A } from './data-articles-marketplace-a.mjs';
import { ARTICLES as MARKETPLACE_B } from './data-articles-marketplace-b.mjs';
import { ARTICLES as PHOTOS } from './data-articles-photos.mjs';
import { ARTICLES as GROWTH } from './data-articles-growth.mjs';
import { ARTICLES as META_TOOLS } from './data-articles-meta-tools.mjs';
import { ARTICLES as COMPARE } from './data-articles-compare.mjs';
import { ARTICLES as AEO_GEO } from './data-articles-aeo-geo.mjs';
// 2027-01 batch (the first set chosen from Search Console demand): leads spokes, Marketplace
// rules and account problems for dealers and salespeople, the tax-season playbook, the brand page.
import { ARTICLES as LEADS_2027_01 } from './data-articles-2027-01-leads.mjs';
import { ARTICLES as MARKETPLACE_2027_01 } from './data-articles-2027-01-marketplace.mjs';
import { ARTICLES as OTHER_2027_01 } from './data-articles-2027-01-other.mjs';

export {
  MARKETPLACE_A, MARKETPLACE_B, PHOTOS, GROWTH, META_TOOLS, COMPARE, AEO_GEO,
  LEADS_2027_01, MARKETPLACE_2027_01, OTHER_2027_01,
};

export const DRIP_ARTICLES = [
  ...MARKETPLACE_A, ...MARKETPLACE_B, ...PHOTOS, ...GROWTH, ...META_TOOLS, ...COMPARE, ...AEO_GEO,
  ...LEADS_2027_01, ...MARKETPLACE_2027_01, ...OTHER_2027_01,
];
