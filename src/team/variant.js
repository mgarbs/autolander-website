// Headline variant for /team, one per ad angle: ?v=a (default) | b | c | d | a hook number from the team-plan
// hook list (?v=51). Shared by the component and the boot code, so the variant React hydrates with is exactly
// the one the component would pick on its own. The keys are spelled out here, not imported, so the boot code
// never pulls the page copy in; test/prerender-hydration.test.js keeps them in step with HEADLINE_SEGMENTS.
export const TEAM_VARIANTS = [
  'a', 'b', 'c', 'd',
  '1', '6', '8', '11', '13', '16', '22', '23', '31', '41', '49', '50', '51', '61', '63', '71', '81', '87', '92',
];

export function teamVariantFromSearch(search = '') {
  const v = (new URLSearchParams(search).get('v') || '').toLowerCase();
  return TEAM_VARIANTS.includes(v) ? v : 'a';
}

// How the boot adopts the page (TeamApp.jsx bootTeam). `painted` is the variant the prerendered hero shows when the
// app starts: 'a' as built, or the ad variant the shell's inline script swapped in before the first paint
// (scripts/team-variant-swap.mjs). The same variant hydrates, so the first paint is never replaced. Anything else
// (the swap did not run, a page with no prerendered hero) is rendered by the client, as every ad variant used to be.
export function teamBootMode(painted, variant) {
  return painted === variant ? 'hydrate' : 'render';
}
