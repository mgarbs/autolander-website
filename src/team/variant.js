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
