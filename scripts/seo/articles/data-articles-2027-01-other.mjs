// January 2027 batch, "other" module: two articles that sit outside the Marketplace-rules and
// leads clusters of the same batch.
//
//   1. /guide/tax-refund-season-used-car-dealers/      (growth)  a February to April 2027 playbook,
//      written to be published in January.
//   2. /compare/autolander-reviews-pricing-alternatives/ (compare) the brand's own fact sheet for
//      "autolander reviews / pricing / alternatives / is autolander legit".
//
// Pure data per the article-system.mjs contract: no imports, string literals only.
// House style: no em dashes or en dashes, no "that is not X. It is Y." cadence.
//
// Fact discipline (research_notes/WRITER-BRIEF.md):
//   - Market and regulatory statements come from research_notes/AutoLander SEO content gaps/
//     03_2026_changes_timeline.md (read 2026-12-14). CONFIRMED items are stated with the source;
//     REPORTED items are attributed to the outlet that reported them; nothing UNVERIFIED is stated.
//     Agency text is paraphrased, never quoted: the pages were read through a summariser, so
//     re-read the FTC and California DMV pages before adding any verbatim quote.
//   - Fact-check pass 2026-12-14: the Fed decision is cited to federalreserve.gov (statements of
//     2026-09-16 and 2026-12-09). The IRS had announced no 2027 opening date (irs.gov newsroom);
//     RE-CHECK ON PUBLISH DAY and state the date with the IRS release if one exists. A secondhand
//     2027 refund estimate was removed because no Cox original could be found. The Meta sentence
//     cites the Commerce Policies page, whose business restriction names the EEA, the Philippines
//     and India only.
//   - AutoLander facts and prices: scripts/compare-data.mjs (AUTOLANDER), scripts/seo/data-pricing.mjs
//     and the live pages in public/*.md. Competitor facts: scripts/compare-data.mjs (COMPETITORS)
//     only, as of SITE.updated (2026-09-03). Competitor dollar figures are left off this page on
//     purpose; the alternatives table states the pricing model only.
//   - Review profiles: the G2, Capterra and Trustpilot URLs in PROFILES (scripts/seo/shell.mjs).
//     The reviews article links them and never quotes, counts, rates or summarises a review.
//   - Messaging honesty: AutoLander has no inbox feature and never guarantees account safety.

export const ARTICLES = [

  // ---------------------------------------------------------------------------
  // 1. /guide/tax-refund-season-used-car-dealers/
  // ---------------------------------------------------------------------------
  {
    slug: 'tax-refund-season-used-car-dealers',
    silo: 'growth',
    anchor: 'Tax refund season for used-car dealers: the February to April playbook',
    crumb: 'Tax refund season',
    primaryKeyword: 'tax season car sales',
    secondaryKeywords: [
      'tax refund car sales',
      'tax time used car sales',
      'dealership tax season marketing',
      'tax refund down payment car',
    ],
    alsoRelated: [
      'buy-here-pay-here-marketing',
      'how-to-price-used-cars-competitively',
      'respond-to-facebook-marketplace-messages-dealer',
      'facebook-marketplace-rules-for-car-dealers',
    ],
    augmentKeys: ['sellMore'],
    title: 'Tax Season Car Sales: A 2027 Playbook for Used-Car Dealers',
    description:
      'A tax season car sales playbook for independent used-car dealers: January prep, honest '
      + 'down-payment wording, Marketplace tactics and a week-by-week plan.',
    eyebrow: 'Dealer growth guide',
    h1: 'Tax season car sales: a February to April playbook for used-car dealers',
    tldr:
      'Tax season car sales are won in January. Stores that do well from February through April have '
      + 'the right price bands in stock, every unit live with real photos and the full price, and a '
      + 'named person answering messages before refund money arrives. Heading into 2027, Cox '
      + 'Automotive’s Manheim index for November 2026 showed wholesale values holding, and the '
      + 'Federal Reserve raised rates again on December 9, 2026, so plan for payment-sensitive '
      + 'buyers, keep down-payment wording plain and measure what sold. AutoLander keeps listings '
      + 'posted and current; your people answer every buyer.',
    sections: [
      {
        type: 'prose',
        paras: [
          'Refund season is when a buyer who has wanted a car for months has a '
          + 'down payment in hand. It is short and crowded, and a unit bought in February sits in '
          + 'recon while a competitor’s is already listed.',
          'This playbook is for an independent used-car dealer with roughly 20 to 150 units, written '
          + 'to be read in January.',
        ],
      },
      {
        type: 'qa',
        q: 'Why does tax season matter for used car sales?',
        a: [
          'It changes who can buy. For much of the year a buyer with thin savings is stuck at the down '
          + 'payment, and a refund turns that buyer into a shopper for a few weeks. Cox Automotive’s '
          + 'Jonathan Gregory calls tax season the strongest stretch for used-vehicle demand in the '
          + '[Manheim Used Vehicle Value Index report for November 2026](https://www.coxautoinc.com/insights/manheim-used-vehicle-value-index-november-2026-trends/).',
          'These buyers shop to a price ceiling or a payment and move quickly once the money lands. '
          + 'Meta does not publish how Marketplace buyer activity moves by month, so your best seasonal '
          + 'data is last year’s February to April deals in your own DMS.',
        ],
      },
      {
        type: 'qa',
        q: 'What do we know about tax refund season 2027?',
        a: [
          '[Cox Automotive reported on December 7, 2026](https://www.coxautoinc.com/insights/manheim-used-vehicle-value-index-november-2026-trends/) '
          + 'that the Manheim Used Vehicle Value Index stood at 207.0 in November, up 0.8% from a year '
          + 'earlier, with wholesale days’ supply at 30.4 and compact cars the strongest segment. The '
          + 'same report notes that financed buyers face higher borrowing costs heading into tax '
          + 'season.',
          'On December 9, 2026 the Federal Reserve [raised the target range for the federal funds '
          + 'rate](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm) by a '
          + 'quarter point to 4% to 4.25%, its second increase of 2026 after one on September 16. '
          + '[CBT News reported on December 10, 2026](https://www.cbtnews.com/feds-second-rate-hike-of-2026/) '
          + 'that Cox Automotive chief economist Jeremy Robb put the average 72-month used-vehicle '
          + 'loan rate at 11.61% before that increase. CDG News [reported on November 17, '
          + '2026](https://news.dealershipguy.com/p/used-car-week-behind-the-2027-sales-forecast-and-a-change-or-die-dealer-warning) '
          + 'that Cox’s Jonathan Smoke told Used Car Week he expects used retail sales up 2% in 2027, '
          + 'with affordability tight at the start of the year.',
          'As of December 14, 2026 the IRS had not announced the opening date of the 2027 filing '
          + 'season. It announced the 2026 date on January 8, 2026, so check the IRS newsroom in early '
          + 'January.',
        ],
      },
      {
        type: 'bullets',
        h2: 'How to read those numbers on your own lot',
        items: [
          'Plan for payment-sensitive buyers. With borrowing costs higher, the same monthly payment '
          + 'buys less car.',
          'Look below $20,000. Of the 10,823 priced dealer listings in AutoLander’s [Facebook '
          + 'Marketplace Used-Car Report 2026](/facebook-marketplace-used-car-report-2026/), 27.7% were '
          + 'under $20,000 and 45.4% were $30,000 and up. Those shares describe dealers posting '
          + 'through AutoLander (196 US dealerships, computed August 21, 2026). They measure supply, '
          + 'which is thinner below $20,000, and say nothing about buyer demand.',
        ],
      },
      {
        type: 'steps',
        h2: 'The January prep checklist for tax season',
        intro: 'Finish these before the first refund message arrives.',
        steps: [
          {
            title: 'Set the inventory mix from last year’s deals',
            body:
              'Sort last February to April’s sold units by price band, decide how many units you want '
              + 'in each band by February 1, and buy and recondition toward that now.',
          },
          {
            title: 'Price to a filter line, fees included',
            body:
              'Marketplace buyers filter at round numbers such as $10,000, $15,000 and $20,000, so a '
              + 'unit at $10,400 misses a search capped at $10,000. Set each price against live comps '
              + 'with our [price-to-market playbook](@how-to-price-used-cars-competitively), and make '
              + 'the advertised number the full price a buyer can pay.',
          },
          {
            title: 'Reshoot the weak photos',
            body:
              'Replace any lead photo that is dark, cropped or crowded by other inventory. An [AI car '
              + 'photo editor](/ai-car-photo-editor/) cleans up a background but cannot rescue a dark '
              + 'frame.',
          },
          {
            title: 'Get every front-line unit live and accurate',
            body:
              'First coverage of a lot takes days at a steady pace, and the limits Meta shows your '
              + 'account set the ceiling, as our [listing limits guide](@facebook-marketplace-car-listing-limits) '
              + 'explains. Start in early January, then check five live listings against the DMS every '
              + 'week for price, mileage and sold status.',
          },
          {
            title: 'Write the season wording once',
            body:
              'Agree one financing line, one reply about down payments and one answer about holds and '
              + 'deposits. Have whoever handles compliance read them.',
          },
          {
            title: 'Name the inbox owner for every shift',
            body:
              'Put a name against every evening and weekend from February 1, and test Messenger '
              + 'notifications on that person’s phone.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'How should a dealer word down-payment and financing offers?',
        a: [
          'Plainly, with the full price in the price field. In refund season the temptation is to lead '
          + 'with the down payment, the number the buyer has in hand.',
          'On September 15, 2026, FTC staff published the [Automobile Industry Pricing Transparency '
          + 'FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs). '
          + 'They cover prices shown on dealership and third-party websites, on social media, in print '
          + 'and on signs, and prices given in calls and text messages with a dealer’s staff. Facebook '
          + 'Marketplace is not named, so the cautious reading is that a listing and a written reply '
          + 'both fall within that description. Staff say an advertised price must include every '
          + 'mandatory fee, including the full document fee, with only government-required charges '
          + 'left out, and that a price cannot be built around a discount only some buyers qualify '
          + 'for. Cars that are already sold may not be advertised to draw shoppers in. The FAQs give '
          + 'staff views and do not bind the public or the Commission.',
          'On March 13, 2026, the FTC [sent warning letters to 97 auto dealership '
          + 'groups](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-warns-97-auto-dealership-groups-about-deceptive-pricing). '
          + 'The practices it listed included advertising a price that does not account for an '
          + 'additional required down payment, and making the advertised price conditional on dealer '
          + 'financing.',
          'Credit terms are a separate question. As our [buy here pay here marketing '
          + 'guide](@buy-here-pay-here-marketing) explains, ads that state a payment, a down payment '
          + 'or a rate generally trigger federal truth-in-lending disclosure requirements. Use one '
          + 'plain line in the listing and keep real numbers in the conversation. This section '
          + 'summarizes what the agency published and is not legal advice.',
        ],
      },
      {
        type: 'table',
        h2: 'Tax-season listing wording: what to avoid and what to write',
        intro:
          'Dollar figures are examples. The middle column is our reading of the FTC’s March 2026 '
          + 'letters and September 2026 staff FAQs for the price rows, of federal truth-in-lending '
          + 'rules for the payment row, and our own judgment for the approval row. None of it is '
          + 'legal advice.',
        head: ['Tempting wording', 'Why it causes trouble', 'Plainer version'],
        rows: [
          ['“$1,500 down” typed into the price field', 'Shows a down payment where the price belongs. The FTC’s March 2026 letters flagged advertised prices that do not account for a required down payment, and a stated down payment generally triggers truth-in-lending disclosures', 'The full price any buyer can pay, in the price field'],
          ['“Tax refund special” for financed buyers only', 'Makes the price depend on dealer financing', 'The price any buyer can pay, shown first, with any financing discount stated separately'],
          ['“Guaranteed approval”', 'Untrue for the first applicant who is declined', '“Financing available. Approval based on income and down payment.”'],
          ['“$199 a month” with nothing else', 'A stated payment generally triggers truth-in-lending disclosures', 'No payment figure unless compliance has approved the disclosure'],
          ['“Plus fees”', 'Leaves mandatory fees out of the advertised price', 'The full price, with only government charges left out'],
        ],
      },
      {
        type: 'qa',
        q: 'What does California’s CARS Act add?',
        a: [
          'The California Combating Auto Retail Scams Act (SB 766) took effect on October 1, 2026. '
          + 'According to the [California DMV’s '
          + 'summary](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/), '
          + 'it covers licensed dealers selling or leasing new and used light-duty vehicles under '
          + '10,000 pounds, and the total price has to appear in any advertisement and in the first '
          + 'written communication that mentions a specific vehicle or financing terms, which the DMV '
          + 'describes as the first email, text, document or form.',
          'The cautious practice is to show the total price in the listing and again in the first '
          + 'written reply about that vehicle. Whether a Messenger reply counts under the Act is a question for your '
          + 'attorney. This paragraph summarizes the DMV’s page and is not legal advice, and the '
          + 'statute has definitions and exclusions a summary does not cover.',
        ],
      },
      {
        type: 'bullets',
        h2: 'Facebook Marketplace tactics for tax season',
        items: [
          'Post new arrivals the day they are ready, at a steady daily pace. A burst in the first week '
          + 'of February invites pending reviews at the worst time.',
          'Answer refund-season questions in the description. Start from the [Facebook Marketplace car '
          + 'description template](@facebook-marketplace-car-description-template), use its short '
          + 'version for budget units, and add your financing line and what a buyer should bring.',
          'Show the whole car: fifteen to twenty-five photos with the odometer and tire tread, as in '
          + '[how many photos a car listing should have](@how-many-photos-should-a-car-listing-have).',
          'Run the renewal pass weekly. Renew listings that draw saves and messages and rework the '
          + 'cold ones first, as in [how to renew Marketplace listings](@renew-facebook-marketplace-car-listings).',
          'Treat posting day as a small edge and never hold a ready car for it. In AutoLander’s 2026 '
          + 'report, Thursday carried 17.5% of new dealer listings and Sunday 5.4% (17,778 posts in '
          + 'the 90 days ending August 21, 2026). That describes dealer supply, as [the best time to '
          + 'post, by the data](@best-time-to-post-cars-on-facebook-marketplace) explains.',
          'Take sold units down the same day ([how to mark a car sold](@mark-car-sold-on-facebook-marketplace)), '
          + 'and keep one price on the windshield, the website and the listing. With [inventory '
          + 'sync](/facebook-marketplace-inventory-sync/), a feed price change reaches the matching '
          + 'listing on the next sync.',
          'Before you add volume, re-read the [Facebook Marketplace rules for car '
          + 'dealers](@facebook-marketplace-rules-for-car-dealers) and the limits your account shows.',
        ],
      },
      {
        type: 'qa',
        q: 'Who answers the surge of buyer messages?',
        a: [
          'People on your team. AutoLander does not message buyers and has no inbox feature, as [why '
          + 'we do not answer your buyers](/why-we-dont-answer-your-buyers/) explains. Refund-season '
          + 'questions such as “Can I put my refund down?” and “Will you hold it until my refund '
          + 'comes?” commit the store to something, and a wrong answer about price, approval or a '
          + 'deposit is a promise the desk has to honor or walk back.',
          'Our [Marketplace response time '
          + 'guide](/guide/marketplace-response-time-for-car-dealers/) explains why the first reply '
          + 'wins the appointment. Give each inbox owner three prepared answers: availability with a '
          + 'next step, the down-payment answer (approval depends on income and down payment, numbers '
          + 'at the desk), and your hold policy. The templates in [how to respond to Marketplace '
          + 'messages](@respond-to-facebook-marketplace-messages-dealer) and the [car sales follow-up '
          + 'templates](@car-sales-follow-up-templates) are written for a person to send. Hand '
          + 'finance, trade and title questions to the desk within one message.',
        ],
      },
      {
        type: 'steps',
        h2: 'Tax season week by week: January through April 2027',
        intro:
          'Four prep weeks that should end before February 1. Starting late, compress them in this '
          + 'order. From February, your own inbox sets the pace.',
        steps: [
          {
            title: 'Week 1: pull the numbers',
            body: 'Pull last year’s February to April deals and set the mix by price band.',
          },
          {
            title: 'Week 2: buy and price',
            body: 'Buy toward the mix and settle each unit’s full advertised price.',
          },
          {
            title: 'Week 3: photos and listings',
            body: 'Reshoot weak lead photos and get every front-line unit live at a steady pace.',
          },
          {
            title: 'Week 4: wording and staffing',
            body: 'Agree the prepared replies, publish the inbox schedule and test notifications.',
          },
          {
            title: 'February 1 to 14: watch for the turn',
            body:
              'When down-payment questions start to climb, the season has started for your store. '
              + 'Post new arrivals daily and hold the reply standard on evenings and weekends.',
          },
          {
            title: 'February 15 to 28: restock what is selling',
            body:
              'Compare what sold with the mix you planned and buy to the gap. Count messages about '
              + 'units already sold.',
          },
          {
            title: 'March: rework and follow up',
            body:
              'Any unit live three weeks without a message gets a new lead photo and a price check '
              + 'that crosses a filter line. Text buyers who asked and did not come in.',
          },
          {
            title: 'April: clear the leftovers and measure',
            body:
              'Keep the inbox schedule for late shoppers, run 30, 45 and 60 day decisions on unsold '
              + 'season units with the [aged inventory playbook](@aged-inventory-used-car-dealers), '
              + 'then run the review below.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'What changes for buy here pay here dealers?',
        a: 'Refund season is when down payments cluster for a '
          + 'buy here pay here store. The compliance line matters most: no guaranteed approval, no “no '
          + 'credit check” if you check anything, and no payment figure in a listing without the full '
          + 'disclosure. Our [buy here pay here marketing guide](@buy-here-pay-here-marketing) covers '
          + 'the advertising rules. Write down your deposit and hold policy before February, and '
          + 'treat a customer in good standing who arrives with a refund as a trade-up conversation.',
      },
      {
        type: 'callout',
        title: 'Where AutoLander fits, and where it stops',
        body:
          'AutoLander is a desktop app that posts your inventory to Facebook Marketplace from your own '
          + 'Facebook profile, keeps prices in step with your feed and removes units the feed marks '
          + 'sold. It does not arrange financing, quote payments or message buyers, it cannot override '
          + 'Meta’s listing limits, and it works only while the computer running it is on. Each seat '
          + 'has a daily posting allowance, so first coverage takes days: start in January. See the '
          + '[Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) page and '
          + '[pricing](/facebook-marketplace-auto-poster-pricing/).',
      },
      {
        type: 'bullets',
        h2: 'What should you measure after tax season?',
        intro: 'Run this in the last week of April. It becomes next January’s stocking plan.',
        items: [
          'Units sold by price band, against the mix you planned.',
          'Days in stock for season units, and how many were left on April 30.',
          'The down payment on each deal and how it was funded, from the deal jackets.',
          'Time to first reply on evenings and weekends.',
          'Appointments set and shown, by salesperson.',
          'Messages about units that were already sold.',
          'Which listings led to sales. On the Dealer Plan, AutoLander’s attribution analytics tie '
          + 'Marketplace posts to sold units. For the wider plan, see our [car dealership marketing '
          + 'guide](/guide/car-dealership-marketing/).',
        ],
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[Cox Automotive: Manheim index, November 2026](https://www.coxautoinc.com/insights/manheim-used-vehicle-value-index-november-2026-trends/)',
          '[Federal Reserve: December 9, 2026 statement](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm)',
          '[CBT News: the Fed’s second rate hike of 2026](https://www.cbtnews.com/feds-second-rate-hike-of-2026/)',
          '[CDG News: the 2027 sales forecast](https://news.dealershipguy.com/p/used-car-week-behind-the-2027-sales-forecast-and-a-change-or-die-dealer-warning)',
          '[FTC staff: pricing transparency FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs)',
          '[FTC: warning letters to 97 dealership groups](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-warns-97-auto-dealership-groups-about-deceptive-pricing)',
          '[California DMV: CARS Act summary](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/)',
        ],
      },
    ],
    faq: [
      ['When does tax season start for car sales in 2027?',
        'Most stores plan for February through April. As of December 14, 2026 the IRS had not '
        + 'announced the opening date of the 2027 filing season. It announced the 2026 date on January '
        + '8, 2026, so check the IRS newsroom in early January. Treat your own inbox as the signal: '
        + 'when down-payment questions climb, the season has started for your store.'],
      ['Can I put the down payment in the price field on Facebook Marketplace?',
        'Do not. The price field should show the full price any buyer can pay. FTC staff FAQs '
        + 'published on September 15, 2026 say an advertised price must include mandatory fees, the '
        + 'FTC’s March 2026 warning letters flagged advertised prices that do not account for a '
        + 'required down payment, and a stated down payment generally triggers truth-in-lending '
        + 'disclosures. This is not legal advice. Ask your attorney about your own listings.'],
      ['How big will tax refunds be in 2027?',
        'Nobody has published a figure we could verify. As of December 14, 2026 we found no 2027 '
        + 'refund estimate on the IRS or Cox Automotive websites. Plan from your own February to April '
        + 'deals last year, not from a forecast.'],
      ['Should a small dealership run tax season ads or just post on Marketplace?',
        'Get free coverage right first: every front-line unit live with the full price, complete '
        + 'photos and fast replies. Then give paid money a narrow job such as specific aged units, '
        + 'after you have worked the [free car sales leads](@free-car-sales-leads) you already have. '
        + 'See [used car advertising on a budget](@used-car-dealer-advertising-on-a-budget) and our '
        + '[marketing ideas list](/guide/car-dealership-marketing-ideas/).'],
      ['Does AutoLander answer tax-season buyer messages?',
        'No. AutoLander does not message buyers and has no inbox feature. A person at your store '
        + 'answers every conversation.'],
    ],
    cta: {
      heading: 'Have every unit live before the refunds arrive',
      sub:
        'AutoLander posts your inventory to Facebook Marketplace from your own profile, keeps prices '
        + 'matched to your feed and removes sold units. Your team answers the buyers.',
    },
  },

  // ---------------------------------------------------------------------------
  // 2. /compare/autolander-reviews-pricing-alternatives/
  // ---------------------------------------------------------------------------
  {
    slug: 'autolander-reviews-pricing-alternatives',
    silo: 'compare',
    anchor: 'AutoLander reviews, pricing and alternatives: the fact sheet',
    crumb: 'AutoLander reviews and pricing',
    primaryKeyword: 'autolander reviews',
    secondaryKeywords: [
      'autolander alternatives',
      'autolander pricing',
      'is autolander legit',
      'autolander facebook marketplace',
    ],
    alsoRelated: [
      'facebook-marketplace-rules-for-car-dealers',
      'facebook-marketplace-account-restricted-dealers',
      'facebook-marketplace-for-car-salespeople',
    ],
    alsoOnCompetitors: ['autobook', 'autolisterpro', 'carvid', 'drift', 'glo3d', 'relayauto', 'shiftly'],
    augmentKeys: ['pricing', 'safety'],
    title: 'AutoLander Reviews, Pricing & Alternatives for Car Dealers',
    description:
      'AutoLander reviews, pricing and alternatives in one fact sheet for car dealers: what it does '
      + 'and does not do, published plans, trade-offs and seven other tools.',
    eyebrow: 'Comparisons & alternatives',
    h1: 'AutoLander reviews, pricing and alternatives: a fact sheet for car dealers',
    tldr:
      'Read AutoLander reviews where we cannot edit them: on its G2, Capterra and Trustpilot '
      + 'profiles, linked below. AutoLander is a desktop app for '
      + 'Windows, macOS and Linux that posts a dealer’s or salesperson’s inventory to Facebook Marketplace '
      + 'from their own Facebook profile. Published plans are $39, $59 and $79 a month per seat, with a Dealer Plan '
      + 'from $117 and 5 free posts with no card. It posts to Marketplace only, never messages buyers, '
      + 'needs a running computer, and cannot guarantee how Meta treats an account. Seven '
      + 'alternatives are listed alphabetically.',
    sections: [
      {
        type: 'prose',
        paras: [
          'This page is written by AutoLander about AutoLander, so read it the way you would read any '
          + 'vendor on its own product. It gives you facts you can check: what the software '
          + 'does, what it costs, where it falls short and which other tools do things it does not. '
          + 'For opinions, go to the review sites linked below.',
          'Product facts and prices match our published pages as of December 2026. Facts about other '
          + 'tools come from our comparison data, last reviewed on September 3, 2026 from each '
          + 'vendor’s public information, so confirm anything that matters on the vendor’s own site.',
        ],
      },
      {
        type: 'qa',
        q: 'What is AutoLander?',
        a: [
          'AutoLander is a desktop app for Windows, macOS and Linux '
          + 'that posts a dealer’s or a salesperson’s vehicle inventory to Facebook Marketplace from '
          + 'that person’s own Facebook profile. It runs on your computer and drives your own '
          + 'logged-in Facebook session there, and session data stays on your machine instead of on '
          + 'our servers. It is built by AutoLander LLC, a United States company whose address and '
          + 'phone number are on the [contact page](/contact/).',
          'Inventory comes in from a feed. CarGurus and Cars.com are the two named feed sources. Other '
          + 'systems, such as a DMS or a dealer website, connect through a custom feed or export, '
          + 'which takes setup and should not be read as a native integration (see the [integrations '
          + 'page](/integrations/)). From the feed, AutoLander builds a posting queue, writes each '
          + 'description, orders photos with the front view first, and posts at the pace your plan and '
          + 'your account allow, as the [Facebook Marketplace auto '
          + 'poster](/facebook-marketplace-auto-poster/) page describes.',
          'After posting, price changes in the feed reach the matching listing and units the feed '
          + 'marks sold are removed. It also includes an AI photo studio that replaces the lot '
          + 'background and is built to leave the vehicle itself unchanged, and AI walkaround video. '
          + 'Check edited photos against the car before they go live. The Dealer Plan adds a manager '
          + 'dashboard and post-to-sale attribution.',
        ],
      },
      {
        type: 'bullets',
        h2: 'What AutoLander is not',
        intro:
          'Each is a scope choice or a limit of how the product is built. If you need one of them, '
          + 'another tool is the better choice.',
        items: [
          'A multi-channel poster. It posts to Facebook Marketplace and nowhere else: no Craigslist, '
          + 'OfferUp, eBay Motors or Autotrader. See [why we post to Marketplace '
          + 'only](/why-facebook-marketplace-only/).',
          'An inbox tool. It does not read, answer or forward buyer messages, and it has no AI chat. '
          + 'See [why we do not answer your buyers](/why-we-dont-answer-your-buyers/).',
          'A cloud-run poster. AutoLander pairs the desktop app with a cloud service that stores '
          + 'inventory and handles billing, but posting happens on your computer, so the computer has '
          + 'to be on, awake, online and running the app.',
          'A browser extension or a pure web app.',
          'A DMS or a CRM. It does not manage deals or deliver leads to a CRM.',
          'A Meta product. AutoLander is not affiliated with or endorsed by Meta, and '
          + 'cannot override Meta’s eligibility rules or listing limits.',
        ],
      },
      {
        type: 'table',
        h2: 'AutoLander pricing: how much does it cost?',
        intro:
          'Published monthly prices as of December 2026. Each individual plan is one seat with a daily '
          + 'posting allowance.',
        head: ['Plan', 'Monthly price', 'Posts per day', 'What the pricing page lists'],
        rows: [
          ['Starter', '$39', 'Up to 5', 'Inventory sync, auto queue, standard AI descriptions, 25 welcome AI Studio credits'],
          ['Growth', '$59', 'Up to 10', 'Pro AI descriptions, priority syncing, 50 welcome AI Studio credits'],
          ['Pro', '$79', 'Up to 15', 'Concierge setup, dedicated support, 150 welcome AI Studio credits'],
          ['Dealer Plan', 'From $117', 'The sum of its seats', 'At least three seats in any mix of tiers. Adds a live manager dashboard, real-time team presence, attribution and team analytics'],
        ],
        note:
          'Every plan starts with 5 free posts and no credit card. Billing is month to month, annual '
          + 'billing is optional at a lower monthly equivalent, and there is no per-listing fee. The '
          + 'limits Meta shows your account still apply.',
      },
      {
        type: 'qa',
        q: 'What does that pricing mean for a whole lot?',
        a: [
          'Plan around the daily allowance: time to cover a lot once is your unit count divided by the '
          + 'daily total of your seats. A 60-unit lot takes about 12 working days on one Starter seat, '
          + '6 on Growth and 4 on Pro. Those figures assume every unit is eligible and the account’s '
          + 'own Marketplace limits allow the pace, so the real pace can be slower and is never '
          + 'faster.',
          'After first coverage, the same allowance goes to new arrivals, price changes and re-posts. '
          + 'A store that expects the whole lot live on day one will be disappointed, as the [pricing '
          + 'page](/facebook-marketplace-auto-poster-pricing/) says.',
        ],
      },
      {
        type: 'qa',
        q: 'Where can I read AutoLander reviews we do not control?',
        a: [
          'On the review sites themselves. AutoLander manages its own profiles on '
          + '[G2](https://www.g2.com/products/autolander/reviews), '
          + '[Capterra](https://www.capterra.com/p/10048212/AutoLander/) and '
          + '[Trustpilot](https://www.trustpilot.com/review/autolander.ai). We can reply there, and G2 '
          + 'marks which reviews came from a seller invite, but we cannot edit or remove what a '
          + 'customer writes. Read whatever customers have posted, in full, including anything '
          + 'unhappy. We do not quote, count or average reviews on this page, because a vendor’s own '
          + 'selection of its reviews is advertising, and the totals change.',
          'Check the date and who wrote each one: a salesperson posting ten cars and a manager running '
          + 'a 150-unit lot use the product differently. The customer quotes on our own product pages '
          + 'are real, and they are also ones we chose.',
        ],
      },
      {
        type: 'bullets',
        h2: 'What are the real trade-offs with AutoLander?',
        items: [
          'Marketplace only. For Craigslist, OfferUp or other channels, this is the wrong tool.',
          'No buyer auto-reply, by design. The app sends nothing to a buyer at 9pm. If after-hours '
          + 'coverage by software is what you are shopping for, look at the tools that sell it, and '
          + 'read our [questions to ask an AI chat vendor](/guide/questions-to-ask-an-ai-chat-vendor/) '
          + 'first.',
          'A desktop app that has to be running. If the computer sleeps, restarts or loses its '
          + 'connection, posting and sync stop until it is back.',
          'Personal-profile posting is a gray area. AutoLander posts through a personal Facebook '
          + 'profile, yours or a salesperson’s. Meta’s terms prohibit automated access without prior '
          + 'permission, and Meta’s [Commerce '
          + 'Policies](https://www.facebook.com/policies_center/commerce) say Marketplace is intended '
          + 'for consumer-to-consumer sales. The business restrictions that page spells out, '
          + 'suspension of Marketplace access or removal of listings, name the European Economic '
          + 'Area, the Philippines and India. It gives US dealers no explicit permission either. '
          + 'Running on your own computer through your own session is a choice about where session '
          + 'data lives. It is not Meta permission and it is not evidence of lower restriction risk. '
          + 'Our [policy and safety guide](/guide/facebook-marketplace-automation/) sets out what is '
          + 'known, alongside the [Facebook Marketplace rules for car '
          + 'dealers](@facebook-marketplace-rules-for-car-dealers).',
          'A daily allowance per seat. A large lot takes days or weeks to cover the first time.',
          'Feeds beyond CarGurus and Cars.com need setup. Ask in the demo how your system would '
          + 'connect and how long it takes.',
        ],
      },
      {
        type: 'twocol',
        left: {
          h2: 'AutoLander suits',
          items: [
            'A dealership whose local buyers message through Facebook Marketplace and that wants every unit listed and kept accurate',
            'An individual [salesperson posting from a personal profile](@facebook-marketplace-for-car-salespeople)',
            'A store where stale listings are a real cost: old prices, sold cars still live',
            'A buyer who wants a published monthly price and 5 free posts with no card',
            'A team that is content to answer its own buyers in Messenger',
          ],
        },
        right: {
          h2: 'AutoLander does not suit',
          items: [
            'A dealer who needs one tool for Marketplace plus Craigslist, OfferUp or eBay Motors',
            'A store that wants software to answer buyers or book appointments',
            'Anyone who wants a browser extension, or posting that continues with no computer on',
            'A dealer outside the United States, Canada and Spanish-speaking Latin America',
            'Anyone who needs a promise that an account will never be restricted. No tool can honestly give one',
          ],
        },
      },
      {
        type: 'table',
        h2: 'AutoLander alternatives: seven other tools, alphabetically',
        intro:
          'The seven tools in our comparison set, in alphabetical order with no ranking. Each one is '
          + 'the better choice for some dealers.',
        head: ['Tool', 'How it runs', 'Pricing model', 'Who it fits'],
        rows: [
          ['AutoBook.io', 'Chrome browser extension', 'Pay-as-you-go credits; free open beta when last reviewed', 'An individual rep posting a handful of cars who wants no subscription'],
          ['AutoLister Pro', 'Chrome browser extension', 'Published monthly plans', 'A rep or a mixed lot with cars plus RVs, boats or ATVs'],
          ['CARVID', 'Chrome extension in the dealer’s own browser session; a desktop app is also offered', 'Published monthly pricing, no contract', 'A dealer who wants syndication to about nine platforms and CRM lead delivery'],
          ['Glo3D', 'Cloud software with human posting support', 'Not shown on its autopost page', 'A dealer whose first priority is 360° spin photography'],
          ['RelayAuto', 'Cloud platform running from its own servers', 'Per user plus a platform fee, by quote', 'A dealer who wants a done-for-you cloud service with AI lead replies and appointment booking'],
          ['Sell With Drift', 'Cloud platform', 'Published monthly plans', 'A dealer who wants a cloud tool with AI photo backgrounds and deep DMS sync'],
          ['Shiftly', 'Chrome extension plus a dealer dashboard', 'By quote, not published', 'A dealer group that wants per-salesperson tracking dashboards'],
        ],
        note:
          'From AutoLander’s comparison data, last reviewed September 3, 2026 from each vendor’s public '
          + 'information. Other tools’ prices are left out on purpose because they change. Each '
          + 'head-to-head page linked below and the vendor’s own site carry them.',
      },
      {
        type: 'bullets',
        h2: 'Where each alternative is stronger',
        intro: 'Same order. Each link goes to a head-to-head page that lists the other tool’s strengths.',
        items: [
          '[AutoLander vs AutoBook.io](/compare/autobook/): pay-as-you-go with no subscription and a '
          + 'shared team lead inbox.',
          '[AutoLander vs AutoLister Pro](/compare/autolisterpro/): lists cars, RVs, boats and ATVs, '
          + 'renews listings automatically and pulls from AutoTrader, CarGurus, Cars.com and a dealer '
          + 'site.',
          '[AutoLander vs CARVID](/compare/carvid/): posts to about nine platforms, delivers leads to a '
          + 'CRM by ADF and offers a Messenger auto-reply bot.',
          '[AutoLander vs Glo3D](/compare/glo3d/): 360° spin photography, video tours and human '
          + 'posting support.',
          '[AutoLander vs RelayAuto](/compare/relayauto/): AI lead replies, appointment booking into '
          + 'your scheduling system and multi-city listing rotation.',
          '[AutoLander vs Sell With Drift](/compare/drift/): 20 or more AI studio backgrounds and '
          + 'sync with vAuto, CDK and Tekion every one to four hours.',
          '[AutoLander vs Shiftly](/compare/shiftly/): per-salesperson tracking dashboards built for '
          + 'dealer groups.',
          'The [comparison hub](/compare/) puts all of them in one table and names other tools we have '
          + 'not reviewed.',
        ],
      },
      {
        type: 'steps',
        h2: 'How to evaluate any Facebook Marketplace posting tool',
        intro:
          'Ask every vendor the same questions, including us, and get the answers in writing. Our '
          + 'own answer follows each one.',
        steps: [
          {
            title: 'Where does my Facebook session live?',
            body:
              'On your computer, inside a browser extension, or on the vendor’s servers. Ask where '
              + 'cookies and credentials are stored and how you revoke access. Do not give a vendor '
              + 'your Facebook password. Our answer: on your own computer, never on our servers.',
          },
          {
            title: 'What Meta permission does the posting rely on?',
            body:
              'Ask the vendor to name the exact Meta product and permission. A desktop app, an '
              + 'extension and a cloud service are different architectures, and none of them amounts '
              + 'to Meta approval. Our [account safety page](/safest-facebook-marketplace-auto-poster/) '
              + 'lists the claims to distrust. Our answer: none. AutoLander is not affiliated with or '
              + 'endorsed by Meta.',
          },
          {
            title: 'Which profile does it post from?',
            body:
              'If that profile also administers your ad accounts, a restriction can reach further '
              + 'than Marketplace. Know [what to do when a Marketplace account is '
              + 'restricted](@facebook-marketplace-account-restricted-dealers) before you need to. '
              + 'Our answer: your own personal Facebook profile, or a salesperson’s.',
          },
          {
            title: 'How does my inventory get in?',
            body:
              'A named feed, a custom export, a read of your website, or typing. Ask how often it '
              + 'syncs and what happens to a listing when the price changes or the car sells. Our '
              + 'answer: a CarGurus or Cars.com feed, or a custom export that takes setup. Price '
              + 'changes and sold units follow the feed.',
          },
          {
            title: 'What does it do with buyer messages?',
            body:
              'Nothing, a shared inbox, or automated replies. If it replies, ask where the '
              + 'availability and price answers come from and how fast a person gets the conversation. '
              + 'Our answer: nothing. Your team answers every buyer in Messenger.',
          },
          {
            title: 'What is the real pace and the total cost?',
            body:
              'Posts per day per seat, what happens when the account reaches a limit, setup and '
              + 'per-user fees, contract length, and what happens to your listings if you cancel. Our '
              + 'answer: 5, 10 or 15 posts a day per seat, billed month to month with no per-listing '
              + 'fee. Ask us before you subscribe what happens to your live listings if you cancel.',
          },
          {
            title: 'Can I test it on my own cars before paying?',
            body:
              'A trial on real inventory tells you more than a demo on a sample lot. Post five units '
              + 'and check each listing against the car. Our answer: yes, with 5 free posts and no '
              + 'card.',
          },
        ],
      },
      {
        type: 'callout',
        title: 'The honest part',
        body:
          'AutoLander does one job: it gets a dealer’s inventory onto Facebook Marketplace from the '
          + 'dealer’s own profile and keeps those listings matched to the lot. It will not answer your '
          + 'buyers, post anywhere else or promise anything about how Meta treats an account. Review '
          + 'it yourself with the trial: 5 free posts with no card, on your own inventory. '
          + 'Start from the [Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) page '
          + 'or go straight to [plans](/#pricing).',
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[G2: AutoLander profile](https://www.g2.com/products/autolander/reviews)',
          '[Capterra: AutoLander profile](https://www.capterra.com/p/10048212/AutoLander/)',
          '[Trustpilot: autolander.ai profile](https://www.trustpilot.com/review/autolander.ai)',
          '[Meta: Commerce Policies](https://www.facebook.com/policies_center/commerce)',
        ],
      },
    ],
    faq: [
      ['Is AutoLander legit?',
        'AutoLander is a real product you can test before you pay: billing is month to month, pricing '
        + 'is published, and every plan starts with 5 free posts and no card. It is built by AutoLander '
        + 'LLC, a United States company with a postal address in Tampa, Florida, a phone line and a '
        + 'named co-founder on the [about](/about/) and [contact](/contact/) pages. Its G2, Capterra '
        + 'and Trustpilot profiles are public, and we cannot edit what customers post there. Two '
        + 'caveats: AutoLander is not affiliated with or endorsed by Meta, and it cannot guarantee how '
        + 'Facebook treats any account.'],
      ['How much does AutoLander cost?',
        'As of December 2026, Starter is $39 a month for up to 5 posts a day, Growth is $59 for up to '
        + '10 and Pro is $79 for up to 15. The Dealer Plan starts at $117 a month for three Starter seats and can mix tiers. '
        + 'Every plan starts with 5 free posts and no credit card, and billing is month to month. The '
        + '[pricing page](/facebook-marketplace-auto-poster-pricing/) has the full detail.'],
      ['Does AutoLander work on Mac?',
        'Yes. AutoLander is a desktop app with builds for Windows, macOS and Linux. Whichever '
        + 'computer runs it has to stay on, awake and online while it posts.'],
      ['Can a posting tool get my Facebook account restricted?',
        'Yes, and that includes AutoLander. Meta’s terms prohibit automated access without '
        + 'prior permission, Meta decides how it enforces them, and no vendor can guarantee an account '
        + 'will stay in good standing. Where the session runs and how posts are paced are architecture '
        + 'choices, and they do not amount to Meta approval. Keep listings accurate, stay inside the '
        + 'limits your account shows, and read our [policy and safety '
        + 'guide](/guide/facebook-marketplace-automation/) before you scale any tool.'],
      ['What are the alternatives to AutoLander?',
        'The seven tools in our comparison set are AutoBook.io for pay-as-you-go, AutoLister '
        + 'Pro for mixed vehicle types, CARVID for many platforms and CRM lead delivery, Glo3D for 360° '
        + 'photography, RelayAuto for AI lead replies from a cloud service, Sell With Drift for a cloud '
        + 'tool with deep DMS sync, and Shiftly for dealer-group dashboards. The [comparison '
        + 'hub](/compare/) has the side-by-side table.'],
      ['Does AutoLander post to Craigslist or OfferUp?',
        'No. AutoLander posts to Facebook Marketplace only, and there is no plan to add other '
        + 'channels. Dealers who need several channels from one screen should look at a syndication '
        + 'tool. Some run one for other portals and use AutoLander for the Marketplace side.'],
      ['Does AutoLander reply to buyers on Facebook Marketplace?',
        'No. It has no inbox feature and no AI chat, and it does not read or forward messages. Your '
        + 'team answers every buyer in Messenger. If automated replies are what you need, our '
        + 'comparison of [Marketplace auto-reply options](@facebook-marketplace-auto-reply-for-car-dealers) '
        + 'covers the tools that offer them.'],
    ],
    cta: {
      heading: 'Check it on five of your own cars',
      sub:
        'AutoLander posts your inventory to Facebook Marketplace from your own profile and keeps price '
        + 'and sold status matched to your feed. 5 free posts, no card.',
    },
  },
];
