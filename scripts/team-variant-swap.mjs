// /team/?v=<variant> on the first paint: the hero's headline, its sub and the watch button (the manager-view hooks
// have their own), marked with data-team-slot in src/team/TeamSections.jsx. How it works: variant-swap.mjs.
import { TEAM_VARIANTS } from '../src/team/variant.js';
import { createVariantSwap } from './variant-swap.mjs';

const swap = createVariantSwap({ page: 'team', alt: { name: 'watch', tag: 'button' }, variants: TEAM_VARIANTS });

export const teamVariantSlots = swap.slots;
export const applyTeamVariant = swap.apply;
export const teamVariantSwapData = swap.data;
export const teamVariantSwapHtml = swap.html;
