// The Meta ads page with ?v=b (the free ad review ad set) on the first paint: the hero's headline, its sub and the
// apply button, marked with data-ads-slot in src/ads/PaidAdsSections.jsx. How it works: variant-swap.mjs.
import { HEADLINE_SEGMENTS } from '../shared/paid-ads-content.js';
import { createVariantSwap } from './variant-swap.mjs';

const swap = createVariantSwap({ page: 'ads', alt: { name: 'cta', tag: 'a' }, variants: Object.keys(HEADLINE_SEGMENTS) });

export const paidAdsVariantSlots = swap.slots;
export const applyPaidAdsVariant = swap.apply;
export const paidAdsVariantSwapData = swap.data;
export const paidAdsVariantSwapHtml = swap.html;
