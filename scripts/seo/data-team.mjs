import { TEAM_IMAGES } from '../../shared/page-images.js';
import { imagePreloadHtml, IMAGE_SIZES } from '../../shared/responsive-images.js';
import { FAQ, TEAM_META, TEAM_UPDATED, TIERS } from '../../shared/team-content.js';

export const TEAM_CANONICAL = 'https://autolander.ai/team/';
export const TEAM_OG_IMAGE = 'https://autolander.ai/og/team.jpg';
export const TEAM_LASTMOD = TEAM_UPDATED;
// The Dealer Plan's published floor: three Starter seats (PRICING.monthly and the title say the same $117).
export const TEAM_MIN_SEATS = 3;
export const TEAM_FROM_USD = TIERS[0].price * TEAM_MIN_SEATS;

const escAttr = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

export function teamGraph() {
  const service = `${TEAM_CANONICAL}#service`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${TEAM_CANONICAL}#webpage`,
        url: TEAM_CANONICAL,
        name: TEAM_META.title,
        description: TEAM_META.description,
        inLanguage: 'en-US',
        dateModified: TEAM_UPDATED,
        isPartOf: { '@id': 'https://autolander.ai/#website' },
        about: { '@id': service },
        publisher: { '@id': 'https://autolander.ai/#organization' },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: TEAM_OG_IMAGE,
          width: 1200,
          height: 630,
        },
      },
      // A Service, not SoftwareApplication: the site holds that type back until it has genuine review data (shell.mjs).
      {
        '@type': 'Service',
        '@id': service,
        name: 'AutoLander Dealer Plan',
        alternateName: 'AutoLander team plan',
        serviceType: 'Facebook Marketplace posting software for dealership sales teams',
        description: TEAM_META.description,
        provider: { '@id': 'https://autolander.ai/#organization' },
        audience: { '@type': 'BusinessAudience', audienceType: 'Car dealership owners, general managers and sales managers' },
        url: TEAM_CANONICAL,
        offers: {
          '@type': 'Offer',
          name: 'Dealer Plan, three Starter seats',
          url: `${TEAM_CANONICAL}#team-pricing`,
          price: String(TEAM_FROM_USD),
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: String(TEAM_FROM_USD),
            priceCurrency: 'USD',
            unitText: 'month',
            billingDuration: 1,
            billingIncrement: 1,
            unitCode: 'MON',
          },
          description: `At least ${TEAM_MIN_SEATS} posting seats in any mix: ${TIERS.map((tier) => `${tier.name} $${tier.price}`).join(', ')} per seat per month. Managers who only watch the dashboard do not take a paid seat. Month to month.`,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${TEAM_CANONICAL}#faq`,
        mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${TEAM_CANONICAL}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'AutoLander', item: 'https://autolander.ai/' },
          { '@type': 'ListItem', position: 2, name: TEAM_META.breadcrumb, item: TEAM_CANONICAL },
        ],
      },
    ],
  };
}

export function teamHead({ preview = false } = {}) {
  const json = JSON.stringify(teamGraph()).replaceAll('<', '\\u003c');
  return `    ${imagePreloadHtml(TEAM_IMAGES.hero, IMAGE_SIZES.teamHero)}
    <meta name="description" content="${escAttr(TEAM_META.description)}" />
${preview ? '' : '    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />\n'}    <link rel="canonical" href="${TEAM_CANONICAL}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${TEAM_CANONICAL}" />
    <meta property="og:site_name" content="AutoLander" />
    <meta property="og:title" content="${escAttr(TEAM_META.ogTitle)}" />
    <meta property="og:description" content="${escAttr(TEAM_META.ogDescription)}" />
    <meta property="og:image" content="${TEAM_OG_IMAGE}" />
    <meta property="og:image:secure_url" content="${TEAM_OG_IMAGE}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escAttr(TEAM_META.ogCardTitle)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escAttr(TEAM_META.ogTitle)}" />
    <meta name="twitter:description" content="${escAttr(TEAM_META.ogDescription)}" />
    <meta name="twitter:image" content="${TEAM_OG_IMAGE}" />
    <meta name="twitter:image:alt" content="${escAttr(TEAM_META.ogCardTitle)}" />
    <script type="application/ld+json">${json}</script>`;
}
