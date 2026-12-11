// The Meta ads page with ?v=b (the free ad review ad set) on the first paint: the hero's headline, its sub and the
// apply button, marked with data-ads-slot in src/ads/PaidAdsSections.jsx. How it works: variant-swap.mjs.
import { FORM, HEADLINE_SEGMENTS } from '../shared/paid-ads-content.js';
import { createVariantSwap } from './variant-swap.mjs';

// The apply form's title follows the variant as well (ApplyForm in src/ads/PaidAdsApp.jsx). Until the page goes live
// the form is the static mirror's (src/ads/static-mirror.js), so its title is reworded there, by its id.
export const PAID_ADS_FORM_TITLE_ID = 'apply-form-title';

const swap = createVariantSwap({
  page: 'ads',
  alt: { name: 'cta', tag: 'a' },
  variants: Object.keys(HEADLINE_SEGMENTS),
  late: { id: PAID_ADS_FORM_TITLE_ID, text: { b: FORM.titleB } },
});

export const paidAdsVariantSlots = swap.slots;
export const applyPaidAdsVariant = swap.apply;
export const paidAdsVariantSwapData = swap.data;
export const paidAdsVariantSwapHtml = swap.html;
