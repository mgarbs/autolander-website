// /guide/car-sales-leads/ rebuilt as the lead-generation pillar (written December 2026 for the
// January 2027 batch). Replaces the 976-word `salesLeads` object in data-growth.mjs once the
// orchestrator wires it in; this module only exports the page object.
//
// Why: Search Console shows this one URL taking 28,377 impressions a quarter at position 19.4
// across about 160 phrasings of the same question (car sales leads, how to get car leads, car leads
// for salesmen, free car sales leads, buy car leads, lead generation for car dealers). The page is
// organised by what the reader needs, not one section per phrasing, and hands off to the deeper
// spoke articles with publish-aware [anchor](@slug) tokens. Every token sentence reads correctly
// as plain text, because four of the spokes are not published yet.
//
// Fact rules followed here (research_notes/WRITER-BRIEF.md):
//   - Statistics come only from /facebook-marketplace-used-car-report-2026/ (22.6% repriced, $28,295
//     median) and prices only from the pricing page ($39 a month, 5 free posts, no card).
//   - One external source, fetched on 2026-12-14 and linked inline: Meta Commerce Policies. The
//     Cars.com free tier in the sources table is attributed to NIADA in plain text, because table
//     cells cannot carry links; the two spokes that cite it link the NIADA report.
//   - Intent ratings in the sources table are labelled as our judgment and match the free spoke's
//     table. Listing limits are stated without a number: the reader checks what the account shows.
//   - Post-to-sale attribution is described as a Dealer Plan feature (scripts/seo/data-pricing.mjs).
//   - In-body [anchor](@slug) tokens need gatePageLinks (build-seo-pages already runs it on every
//     page), and links sit only in fields the shell renders with fmt(), never in table cells,
//     headings or section intros.
//   - AutoLander never opens, answers or forwards a buyer message, and no tool is described as
//     keeping an account unrestricted.
//   - No em dashes or en dashes. Typographic apostrophes inside single-quoted strings.

import { SITE } from '../compare-data.mjs';
import { NAV } from './registry.mjs';
import { repTeamBridge } from './team-bridge.mjs';

export const SALES_LEADS_PAGE = {
  key: 'salesLeads',
  title: 'How to Get Car Sales Leads in 2027: Dealers & Salespeople',
  description:
    'How to get car sales leads in 2027: lead sources ranked by buyer intent, the free ones first, '
    + 'when buying leads pays, reply speed, CRM logging and a 30-day plan.',
  eyebrow: 'Dealer growth guide',
  h1: 'How to get car sales leads: free sources first, paid last',
  bylineUpdated: true,
  // The page's own modified date (byline, JSON-LD dateModified, Markdown twin). Keep it in step with
  // the sitemap lastmod for NAV.salesLeads in build-seo-pages.mjs when this content changes.
  updated: '2026-12-25',
  tldr:
    'To get car sales leads, put every retail-ready vehicle where local buyers already search, with '
    + 'real photos and a visible price, then answer each inquiry within minutes and log it in your CRM. '
    + 'Free sources come first: Facebook Marketplace listings, your Google Business Profile, your '
    + 'website, past customers and referrals. Add paid portals, ads or purchased leads once those '
    + 'inquiries are answered fast and followed up. A salesperson can do most of this alone. The '
    + 'inventory feed, the CRM and the budget belong to the dealership.',
  breadcrumbs: [
    { name: 'Home', url: SITE.origin + '/' },
    { name: 'Car dealership marketing', url: SITE.origin + NAV.mktgHub.path },
    { name: 'Car sales leads', url: SITE.origin + NAV.salesLeads.path },
  ],
  sections: [
    // ------------------------------------------------------------------ 1. definition
    {
      type: 'qa',
      q: 'What is a car sales lead?',
      a: [
        'A car sales lead is a person who has shown interest in buying a vehicle and left a way to reach '
        + 'them: a Facebook Marketplace message about one of your units, a website form, a phone call, a '
        + 'walk-in who leaves a number, or a record bought from a lead vendor. Auto sales '
        + 'leads and car buyer leads mean the same thing. A view or a saved listing does not count, '
        + 'because you cannot follow up with a view.',
        'Leads differ far more in quality than in number. A buyer who filtered Marketplace to trucks '
        + 'under a set price and asked whether your Silverado is still there has picked a vehicle, a price '
        + 'and a store. A name from a list of people who once asked about SUVs online has picked none of '
        + 'the three. Both count as one lead on a report.',
      ],
    },
    // ------------------------------------------------------------------ 2. how to judge one
    {
      type: 'features',
      h2: 'How do you judge a car lead? Four tests',
      intro: 'Run any lead, and any lead source, through these four.',
      cards: [
        {
          title: 'Did the buyer pick a specific vehicle?',
          body: 'A lead tied to one stock number is the strongest kind, because the buyer has already done the shopping.',
        },
        {
          title: 'How old is it?',
          body: 'Interest fades in hours. A message from four minutes ago is a conversation. A record '
            + 'delivered the next morning is a callback.',
        },
        {
          title: 'Is it yours alone?',
          body: 'A buyer who messaged your listing was not sold to anyone else, though they are probably '
            + 'messaging other sellers. A purchased lead is often sold to more than one dealer unless '
            + 'the contract says exclusive.',
        },
        {
          title: 'Can you count the result?',
          body: 'The source has to be recorded in your CRM, so you can count its appointments, shows and '
            + 'sold units at month end.',
        },
      ],
    },
    // ------------------------------------------------------------------ 3. sources ranked by intent
    {
      type: 'table',
      h2: 'Which car sales lead sources have the highest buyer intent?',
      intro: 'Highest intent first, in our judgment. Costs describe the usual case for a US used-car store as of December 2026.',
      head: ['Lead source', 'Buyer intent', 'Cost', 'Exclusive to you?', 'How fast it reaches you', 'Who it suits'],
      rows: [
        ['Message on your Facebook Marketplace listing', 'Very high. Buyer filtered by vehicle, price and distance', 'Free to list. The cost is labor', 'Nobody resold it, but the buyer is usually messaging other sellers too', 'Immediate, in Messenger', 'Independent lots and individual salespeople'],
        ['Walk-in or phone call about a unit', 'Very high', 'Free', 'Yes', 'Immediate', 'Every store. Often missing from the CRM'],
        ['Your website: form, text, credit application', 'High. Buyer is checking the car and the store', 'Low. Hosting and upkeep', 'Yes', 'Minutes, if watched', 'Stores with price and photos on every vehicle page'],
        ['Listing portals (CarGurus, Cars.com, AutoTrader)', 'High. Buyers compare price across stores', 'Usually a paid monthly package. NIADA reported a free Cars.com starter tier for independents in November 2026', 'Yours, but the buyer is comparing stores', 'Minutes', 'Stores that need reach past their own area'],
        ['Your own customers: repeat, referral, service drive', 'Mixed. High when a referral or a repair bill brings one in. Most are not shopping today', 'Near zero', 'Yes', 'Slow to build, quick to close', 'Salespeople with a customer book'],
        ['Google Business Profile: calls, website visits, direction requests', 'Medium. The buyer chose a store before a car', 'Free', 'Yes', 'Immediate', 'Every store. Reviews do the work'],
        ['Paid search and social ads', 'Medium. Many viewers were not searching', 'Paid per click or impression', 'Yes', 'Minutes', 'Stores with a specific job for the money'],
        ['Purchased third-party leads', 'Low to medium. Often no specific vehicle', 'Paid per lead or per month', 'Often shared with other dealers', 'Minutes to hours old', 'Stores with idle sales capacity'],
      ],
      note:
        'The intent ratings are our judgment, not measured conversion rates. They reflect how each '
        + 'source is used: on Marketplace and the portals buyers search inventory themselves, while ads '
        + 'and purchased lists reach people who may not be shopping this week. Costs are described and '
        + 'not quoted because vendor prices change. Ask each vendor for a current rate card.',
    },
    // ------------------------------------------------------------------ 4. free sources
    {
      type: 'bullets',
      variant: 'win',
      h2: 'How do you get free car sales leads?',
      intro: 'Free means no invoice. Each of these costs hours instead. Craigslist is left off because '
        + 'dealers pay for each vehicle listing there.',
      items: [
        'Facebook Marketplace listings. Listing costs nothing and the buyers are local people searching '
        + 'by price and distance. For many independent lots it is the largest free source, covered below '
        + 'and in [Facebook Marketplace for car dealers](/facebook-marketplace-for-car-dealers/).',
        'Google Business Profile. Fill in every field, add real lot photos and ask for a review at each '
        + 'delivery. [A complete Google Business Profile](@google-business-profile-for-car-dealers) is also '
        + 'what many buyers check before driving over.',
        'Your own website. Every vehicle page needs the price, the photos and one obvious way to text the store.',
        'Past customers and referrals. A text at a trade-in or anniversary moment costs nothing and '
        + 'reaches people who already bought from you. Contact only those who agreed to hear from you.',
        'The service drive. A customer facing a large repair bill on an older vehicle is a buyer with a trade.',
        'More sources to add once these are running. Orphan owners, community groups and the rare '
        + 'free listing site are slower [free car sales leads](@free-car-sales-leads), and each needs '
        + 'its own weekly routine.',
      ],
    },
    // ------------------------------------------------------------------ 5. salesperson vs dealership
    {
      type: 'qa',
      q: 'How do you generate leads as a car salesman?',
      a: [
        'Start with what you control: a phone, a personal Facebook profile, a customer book and the '
        + 'speed of your reply. The inventory feed, the website, the CRM setup and the ad budget belong to '
        + 'the store. Good [car leads for salespeople](@car-leads-for-salespeople) come from working the '
        + 'first list hard and asking the store for what only it can supply.',
        'For most reps the fastest start is Marketplace: list the store’s vehicles from your own profile, '
        + 'with the store’s permission and its real prices, and answer every message yourself. '
        + '[Facebook Marketplace for car salespeople](@facebook-marketplace-for-car-salespeople) raises its '
        + 'own questions, such as who keeps the conversations if you leave and what a restriction on your '
        + 'personal account would cost you. Settle them with your manager first.',
      ],
    },
    {
      type: 'twocol',
      left: {
        h2: 'What one salesperson can do',
        items: [
          'List the units you are cleared to sell, at the store’s price and at a pace your account’s limits allow',
          'Answer your own messages within minutes and book the appointment',
          'Get a name and number, then log the lead in the CRM yourself',
          'Ask every delivered customer for a review and a referral',
          'Keep your own count: messages, appointments, shows, sold',
        ],
      },
      right: {
        h2: 'What the dealership has to do',
        items: [
          'Supply the inventory feed, so price and sold status are right on every listing',
          'Decide who posts which units, and who gets the lead when two reps list the same car',
          'Name an inbox owner for every shift and for days off',
          'Add Marketplace as a CRM lead source and make logging mandatory',
          'Pay for portals, ads or purchased leads, and judge them by sold units',
        ],
      },
    },
    repTeamBridge(),
    // ------------------------------------------------------------------ 6. paid and third-party leads
    {
      type: 'qa',
      q: 'Should you buy car leads?',
      a: [
        'Sometimes. Leads are bought in two ways: from listing sites, where a package or a posting fee '
        + 'brings inquiries on your own vehicles, and from lead vendors, who sell records of people who '
        + 'filled in a form somewhere else. The first puts your inventory in front of more buyers. The '
        + 'second hands you a name. Those two split further into four kinds (listing-site leads, '
        + 'third-party aggregator leads, credit-application leads and pay-per-listing classifieds), and the question '
        + 'of [whether dealers should buy car leads](@should-dealers-buy-car-leads) starts with knowing '
        + 'which kind is on the invoice. Paid ads are a different purchase: you pay to send shoppers to '
        + 'your own listings and forms.',
        'Buying makes sense when three things are true: your free sources are covered, every inquiry you '
        + 'get today is answered within minutes and followed up, and you can trace a sale back to its '
        + 'source. If one is missing, fix it first.',
        'Before you sign, ask how many dealers receive each lead, how old it is on delivery, what share '
        + 'name a specific vehicle, and whether the contract is month to month. Then judge the source by '
        + 'appointments that showed and cost per sold unit.',
      ],
    },
    // ------------------------------------------------------------------ 7. Marketplace as a lead source
    {
      type: 'steps',
      h2: 'How do you turn Facebook Marketplace listings into a steady lead source?',
      intro: 'Marketplace leads follow listings: accurate ones produce messages, missing or stale ones produce none.',
      steps: [
        {
          title: 'Start from one inventory source',
          body: 'Every listing should trace back to the record your website uses: a CarGurus or Cars.com '
            + 'feed, or an export from your DMS (dealer management system). A price changed once at the source should change '
            + 'everywhere. [Dealer inventory management](/dealer-inventory-management/) covers the feed side.',
        },
        {
          title: 'Cover the lot, within the account’s limits',
          body: 'The goal is every retail-ready unit live. Meta limits how many listings an account can '
            + 'create, and the [listing limits](@facebook-marketplace-car-listing-limits) an account shows '
            + 'can differ and change. Check what your own account shows, then post at a steady pace inside '
            + 'it, never the whole lot in one evening. A '
            + '[Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) such as AutoLander '
            + 'works through the lot from your own computer at a pace you set. It does not raise or get '
            + 'around any limit.',
        },
        {
          title: 'Make the first photo earn the click',
          body: 'Lead with a front three-quarter shot in daylight with nothing else in the frame, and use '
            + 'the same set for every unit. An [AI car photo editor](/ai-car-photo-editor/) can swap a '
            + 'cluttered lot background for a clean one. It should never change the car.',
        },
        {
          title: 'Show the real price',
          body: 'Buyers search with a price cap, so a hidden or placeholder price drops the car out of '
            + 'their results. In the [Facebook Marketplace Used-Car Report 2026](/facebook-marketplace-used-car-report-2026/), '
            + '22.6% of dealer listings posted through AutoLander changed price after going live, so a '
            + 'posted price needs something keeping it current.',
        },
        {
          title: 'Keep every listing true',
          body: 'A message about a car that sold on Tuesday is a wasted lead. '
            + '[Inventory sync](/facebook-marketplace-inventory-sync/) updates prices and takes sold units '
            + 'down when the feed marks the change, while the desktop app is running.',
        },
      ],
    },
    {
      type: 'callout',
      title: 'Where AutoLander fits, and where it stops',
      body: 'AutoLander is a desktop app for Windows, macOS and Linux that posts your inventory to Facebook '
        + 'Marketplace from your own Facebook profile. It works from a CarGurus or Cars.com feed, or a '
        + 'custom feed or export from another system, edits listing photos with AI and removes sold units. '
        + 'On the Dealer Plan it also shows which posted units sold. It never opens your inbox. Posting '
        + 'dealer inventory from a personal profile is a policy gray area: Meta’s '
        + '[Commerce Policies](https://www.facebook.com/policies_center/commerce) describe Marketplace as '
        + 'intended for consumer-to-consumer sales. Automating it goes further, because Meta’s Terms '
        + 'prohibit automated access without prior permission. No tool, ours included, has Meta’s '
        + 'approval or can promise an account will stay unrestricted. Read the '
        + '[policy and safety guide](/guide/facebook-marketplace-automation/) first. '
        + '[Plans start at $39 a month](/facebook-marketplace-auto-poster-pricing/), with 5 free posts '
        + 'and no card.',
    },
    // ------------------------------------------------------------------ 8. speed and the inbox
    {
      type: 'qa',
      q: 'How fast should you reply to a car lead, and who should answer?',
      a: [
        'Within minutes during floor hours, and a person should do it. A Marketplace buyer usually '
        + 'messages several listings in one sitting and visits the first seller who gives a straight '
        + 'answer. Speed only helps if the answer is right. '
        + '[Marketplace response time](/guide/marketplace-response-time-for-car-dealers/) explains why.',
        'People answer leads. AutoLander takes no part in the conversation: it does not open, answer or '
        + 'forward a message, and [the reasons have their own page](/why-we-dont-answer-your-buyers/). What '
        + 'software can do is keep the listing right, so the first answer is one sentence. If your store is '
        + 'weighing a chat product anyway, read the [guide to AI chat for car dealers](/ai-chat-for-car-dealers/) '
        + 'before connecting anything to an inbox.',
      ],
    },
    {
      type: 'bullets',
      h2: 'Who owns the inbox? Four rules for the first reply',
      intro: 'Fast replies come from a schedule, and these rules are the schedule.',
      items: [
        'One named owner per shift, with Messenger notifications on, evenings and weekends included. '
        + '"Whoever posted it" means nobody on that rep’s day off.',
        'A reply target in minutes for floor hours and a stated window outside them. Put the window in '
        + 'the listing description.',
        'A three-line first reply: availability, two times to choose from, and your first name. '
        + '[How to respond to Facebook Marketplace messages](@respond-to-facebook-marketplace-messages-dealer) '
        + 'is a skill of its own, starting with "Is this still available?"',
        'A hand-off rule. The floor answers availability. Trade values, financing and title questions go '
        + 'to the desk at once.',
      ],
    },
    // ------------------------------------------------------------------ 9. Messenger to CRM by hand
    {
      type: 'steps',
      h2: 'How do you get a Messenger lead into the CRM by hand?',
      intro:
        'A message about a listing posted from a personal profile arrives in that person’s Messenger. '
        + 'Unless your store has bought an inbox product that delivers leads to the CRM, the lead sits on '
        + 'one phone until somebody types it in. AutoLander does not do this step.',
      steps: [
        {
          title: 'Get a name and a mobile number',
          body: 'Give your first name, ask for theirs, and ask for a number once a visit is forming.',
        },
        {
          title: 'Create the lead before the conversation ends',
          body: 'Add the customer in the CRM while you are still talking. Set the source to Facebook '
            + 'Marketplace and enter the stock number. Leads '
            + 'saved for the end of the day are the ones that go missing.',
        },
        {
          title: 'Paste what matters into the notes',
          body: 'What they asked, what you answered, any trade and when they want to come in. The next '
            + 'person to open the record should not have to ask again.',
        },
        {
          title: 'Set the next task with a date',
          body: 'An appointment, a call or a day-two text, sent from a number the store controls where '
            + 'you can. A lead with no next step is closed in practice.',
        },
        {
          title: 'Check the count every day',
          body: 'Each rep reports their Marketplace conversations, and a manager compares that with the '
            + 'leads created. The gap is the leak. Making sure every conversation is logged is a job, so '
            + 'give it to a named person.',
        },
      ],
    },
    // ------------------------------------------------------------------ 10. follow-up
    {
      type: 'qa',
      q: 'How do you follow up with car leads?',
      a: [
        'A buyer who asks today may not be ready until next week. A cadence that works: an answer '
        + 'within minutes, a check-in on day two, a message on day five that adds something new such as '
        + 'the history report, a note the day the price drops, then every couple of weeks until the buyer '
        + 'says yes, says stop or goes quiet.',
        'Keep each message short, with one question, and log every touch in the CRM. Text only people '
        + 'who gave you their number for that purpose and honor a request to stop; federal and state rules '
        + 'apply to marketing texts and calls, and nothing here is legal advice. The wording is in our '
        + '[car sales follow-up templates](@car-sales-follow-up-templates).',
      ],
    },
    // ------------------------------------------------------------------ 11. tracking source and listing
    {
      type: 'bullets',
      h2: 'How do you track which source and which listing produced a sale?',
      intro: 'Habits first, then a weekly count.',
      items: [
        'One source value per channel. "Facebook Marketplace" is a different source from "Facebook ad" '
        + 'and from "Internet". Agree on the list and stop free-typing.',
        'The stock number on every lead. The source tells you which channel worked. The stock number '
        + 'tells you which listing, photos and price worked.',
        'A question at the desk. "What did you see first?" catches the buyer who saw the truck on '
        + 'Marketplace, then walked in unannounced.',
        'A weekly count by source: leads, appointments set, appointments shown, sold. Rank sources by '
        + 'cost per sold unit and total sold, never by lead count.',
        'Listing data where you have it. AutoLander’s post-to-sale attribution, part of its Dealer Plan, '
        + 'connects each Marketplace post with what happened to that vehicle, so you can see which posted '
        + 'units sold. It never sees a conversation, so which buyer closed the car comes from your CRM notes.',
        'Expect the first count to be rough. If the conversations on phones outnumber the leads in the '
        + 'CRM, that gap is the first thing to close.',
      ],
    },
    // ------------------------------------------------------------------ 12. 30-day plan
    {
      type: 'steps',
      h2: 'A 30-day plan to get more car sales leads',
      intro: 'One month, in order.',
      steps: [
        {
          title: 'Days 1 to 3: count what you have',
          body: 'Pull the last 30 days from the CRM by source: leads, appointments, shows, sold. Then '
            + 'count the Marketplace conversations that never reached the CRM. That is your baseline.',
        },
        {
          title: 'Days 4 to 7: fix the inbox and the CRM',
          body: 'Name the inbox owner for every shift, set the reply target and add one Marketplace '
            + 'source value to the CRM.',
        },
        {
          title: 'Days 8 to 14: start covering the lot',
          body: 'Start getting every retail-ready unit onto Marketplace with a real price, at a steady pace '
            + 'inside the limits your account shows. A full lot can take longer than a week. Replace the '
            + 'weakest first photos and take down anything sold. If posting by hand cannot keep up, '
            + 'AutoLander’s first 5 posts are free and [plans](/#pricing) are month to month.',
        },
        {
          title: 'Days 15 to 21: switch on the other free sources',
          body: 'Complete the Google Business Profile, ask for a review at every delivery, and put a '
            + 'visible price and a text option on every vehicle page.',
        },
        {
          title: 'Days 22 to 26: build the follow-up habit',
          body: 'Give every open lead a next task with a date, and review five leads with each salesperson.',
        },
        {
          title: 'Days 27 to 30: read the numbers',
          body: 'Run the day-one count again and compare reply time, appointments and sold units by '
            + 'source. Only now consider a portal upgrade, ads or purchased leads, and only for the gap the '
            + 'free sources left. The store-wide version is the '
            + '[car dealership marketing playbook](/guide/car-dealership-marketing/).',
        },
      ],
    },
    // ------------------------------------------------------------------ 13. do and don't
    {
      type: 'twocol',
      left: {
        h2: 'Do',
        items: [
          'Rank lead sources by sold units and cost per sold unit',
          'Answer in minutes, with a person, and offer two appointment times',
          'Log every Marketplace conversation in the CRM the same day',
          'Show the real price and remove sold cars the day they deliver',
          'Follow up for two weeks before you call a lead dead',
        ],
      },
      right: {
        h2: 'Don’t',
        items: [
          'Buy leads while your own messages wait for hours',
          'Hide the price to start a conversation',
          'Post the whole lot in one evening, or open extra accounts to post more',
          'Let a lead live only on one salesperson’s phone',
          'Hand the inbox to software and stop reading it',
        ],
      },
    },
  ],
  faq: [
    ['How do I get car sales leads?',
      'List every retail-ready vehicle where local buyers already search, starting with Facebook '
      + 'Marketplace, your Google Business Profile and your own website. Show real photos and a visible '
      + 'price, answer each inquiry within minutes, log it in your CRM and follow up for two weeks. '
      + 'Add paid sources after that.'],
    ['What are car sales leads?',
      'Car sales leads, also called auto sales leads or car buyer leads, are people who have shown '
      + 'interest in buying a vehicle and left a way to contact them: a Marketplace message, a website '
      + 'form, a phone call, a walk-in or a purchased record.'],
    ['How can I get free car sales leads?',
      'Use the sources that cost time instead of money: Facebook Marketplace listings, a complete Google '
      + 'Business Profile, vehicle pages with a visible price, past customers, referrals and the '
      + 'service drive. For many used-car lots Marketplace is the largest of them.'],
    ['How do car salesmen get their own leads?',
      'Car leads for salesmen come from a few habits: listing the store’s vehicles on Facebook '
      + 'Marketplace from your own profile with the store’s permission, answering those messages '
      + 'yourself, and asking every delivered customer for a review and a referral.'],
    ['Is it worth it to buy car leads?',
      'It can be, once your free sources are covered, every inquiry is answered within minutes and you '
      + 'can trace a sale to its source. Ask how many dealers receive each lead, then judge the source '
      + 'by cost per sold unit.'],
    ['What is the best lead generation for car dealers?',
      'For used inventory, the best lead generation for car dealers is complete, accurate listings where '
      + 'buyers search by vehicle, with a person answering fast. '
      + '[How to sell more cars](/guide/how-to-sell-more-cars/) puts the levers in order.'],
    ['Are Facebook Marketplace leads any good for car dealers?',
      'They are high intent: a local shopper chose a specific vehicle at your price and started a '
      + 'conversation. Dealers list mainstream retail inventory there, well beyond cheap cars: in the '
      + '[Facebook Marketplace Used-Car Report 2026](/facebook-marketplace-used-car-report-2026/), the '
      + 'median asking price of dealer units posted to Marketplace through AutoLander was $28,295.'],
    ['Is there an app for car sales leads?',
      'Lead management belongs in your CRM. AutoLander is a desktop app for the listing side of '
      + 'Marketplace leads: it posts inventory from your feed, keeps prices in step with that feed and '
      + 'removes sold units, and on the Dealer Plan it shows which posted units sold. It has no inbox '
      + 'feature, so conversations stay with your people.'],
  ],
  cta: {
    heading: 'Start with the leads your own inventory can bring in',
    sub: 'AutoLander posts your inventory to Facebook Marketplace and keeps prices and sold status in '
      + 'step with your feed. Your team answers the buyers. Plans from $39 a month, 5 free posts, no card.',
  },
};
