import { TEAM_IMAGES } from '../../shared/page-images.js';
import { META, REPS_PATH } from '../../shared/car-salespeople-content.js';

// Head of /car-salespeople/ (built by scripts/spa-fallback.mjs). The page is unlisted: noindex and nofollow in the
// HTML itself, a canonical that names the page itself, no structured data. It is also left out of the page lists in
// registry.mjs on purpose, so the link checks report any internal link to it.
export const REPS_CANONICAL = `https://autolander.ai${REPS_PATH}`;
// The share card /team/ already uses: a plain Sales Hub screenshot.
export const REPS_OG_IMAGE = 'https://autolander.ai/og/team.jpg';

const escAttr = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

export function repsHead({ preview = false } = {}) {
  return `    <meta name="description" content="${escAttr(META.description)}" />
${preview ? '' : '    <meta name="robots" content="noindex, nofollow" />\n'}    <link rel="canonical" href="${REPS_CANONICAL}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${REPS_CANONICAL}" />
    <meta property="og:site_name" content="AutoLander" />
    <meta property="og:title" content="${escAttr(META.title)}" />
    <meta property="og:description" content="${escAttr(META.description)}" />
    <meta property="og:image" content="${REPS_OG_IMAGE}" />
    <meta property="og:image:secure_url" content="${REPS_OG_IMAGE}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escAttr(TEAM_IMAGES.hero.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escAttr(META.title)}" />
    <meta name="twitter:description" content="${escAttr(META.description)}" />
    <meta name="twitter:image" content="${REPS_OG_IMAGE}" />
    <meta name="twitter:image:alt" content="${escAttr(TEAM_IMAGES.hero.alt)}" />`;
}
