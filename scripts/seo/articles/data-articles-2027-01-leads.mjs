// Dealer-growth silo, January 2027 batch: the three "car sales leads" spokes under the
// /guide/car-sales-leads/ pillar (NAV.salesLeads). Each answers one question the pillar only
// touches: which leads cost time instead of money, how one salesperson builds a pipeline, and
// whether a dealer should pay for leads at all.
//
// Pure data per the article-system.mjs contract: no imports, string literals only.
// House style: no em dashes or en dashes, no "not X. It is Y." cadence, typographic apostrophes.
// Facts: every outside claim is CONFIRMED in research_notes (linked inline and in Sources) or is
// attributed as reported (Cars.com Marketplace Starter via NIADA; the CarGurus December
// announcement via CDG News, which does not say the change is live).
// No market benchmarks are quoted. The cost-per-sale example is labelled hypothetical.
// Messaging honesty: AutoLander has no inbox feature and never guarantees account safety.
// Fact-check pass 2026-12-14: personal-profile posting is the gray area and Meta's Terms prohibit
// automated access without prior permission; listing limits carry no number (the reader checks the
// account); post-to-sale attribution is a Dealer Plan feature and never the cars-sold count; every
// [anchor](@slug) sentence reads correctly as plain text while its target is a draft.

export const ARTICLES = [

  // ---------------------------------------------------------------------------
  // 1. /guide/free-car-sales-leads/
  // ---------------------------------------------------------------------------
  {
    slug: 'free-car-sales-leads',
    silo: 'growth',
    anchor: 'Free car sales leads: eight sources that cost time instead of money',
    crumb: 'Free car sales leads',
    primaryKeyword: 'free car sales leads',
    secondaryKeywords: [
      'car sales leads free',
      'free auto sales leads',
      'free car leads for salesman',
      'best free car leads for salesman',
      'lead generation for car salesman free',
    ],
    alsoRelated: ['car-leads-for-salespeople', 'should-dealers-buy-car-leads', 'facebook-marketplace-for-car-salespeople'],
    augmentKeys: ['salesLeads'],
    title: 'Free Car Sales Leads: 8 Sources for Dealers and Salespeople',
    description:
      'Free car sales leads for dealers and salespeople: eight sources ranked by time, exclusivity '
      + 'and buyer readiness, with a first step for each this week.',
    eyebrow: 'Dealer growth guide',
    h1: 'Free car sales leads: eight sources that cost time instead of money',
    tldr:
      'Free car sales leads come from eight places that cost hours instead of dollars: your own '
      + 'inventory on Facebook Marketplace, past customers, referrals, service customers, orphan '
      + 'owners, your Google Business Profile, free listing sites and local community groups. The '
      + 'best ones are people who already picked one of your cars or already know you. Free does '
      + 'not mean effortless: each source takes steady weekly time, and none is guaranteed to '
      + 'produce a sale. Start with the listings, because a buyer who messages about a specific '
      + 'vehicle is the most ready buyer you can reach without paying for the introduction.',
    sections: [
      {
        type: 'qa',
        q: 'Where do free car sales leads come from?',
        a: [
          'Free car sales leads come from two groups of people: shoppers who find one of your '
          + 'vehicles on a channel that costs nothing to list on, and people who already know you or '
          + 'your store. Facebook Marketplace is the main example of the first group. Past customers, '
          + 'service customers, referrals and orphan owners make up the second.',
          'This guide ranks eight sources for a US independent dealer or an individual salesperson. '
          + 'The ranking is our judgment, based on three things you can check for yourself: how '
          + 'exclusive the lead is (did anyone else get the same name), how ready the person is to buy '
          + '(did they pick a specific car, or only raise a hand), and how many hours a week the '
          + 'source takes. Nothing here is a promise of results. A free source that nobody works '
          + 'produces nothing, and a well-worked one can still have a slow month.',
          'Your own website is a free source too. It is left out of the ranking because few buyers '
          + 'find it cold: the other sources send them there to check the car, the price and the '
          + 'store.',
          'The broad playbook is in our guide on '
          + '[how to get car sales leads](/guide/car-sales-leads/). This page stays on one '
          + 'question: which leads cost time instead of money, and where the first hour should go.',
        ],
      },
      {
        type: 'table',
        h2: 'Free car sales leads compared: time, exclusivity and readiness',
        intro:
          'Ranked from the source we would work first to the one we would work last. “Exclusive” '
          + 'means nobody sold the same name to another store. Time figures are working estimates.',
        head: ['Rank and source', 'Weekly time', 'How exclusive', 'How ready to buy'],
        rows: [
          ['1. Your inventory on Facebook Marketplace', 'Daily: posting, price changes, sold removal and replies', 'Nobody resold the lead, but the buyer usually messages several sellers', 'High. They picked a specific vehicle at a stated price'],
          ['2. Past customers', 'One to two hours of calls and texts', 'Yours, once the store agrees you may contact them', 'Mixed. Most are not shopping today'],
          ['3. Referrals', 'Minutes per delivery, plus follow-up', 'Yours', 'High when one arrives. Someone they trust sent them'],
          ['4. Service customers', 'Two or three short visits to the service lane', 'Shared with any salesperson who does the same', 'Mixed. A large repair estimate changes the math'],
          ['5. Orphan owners', 'About an hour until the list is worked', 'Yours once the manager assigns them', 'Low to mixed. Often nobody has called since the sale'],
          ['6. Google Business Profile', 'An afternoon to build, then 30 minutes', 'The store’s. Calls go to the store line', 'Medium. They chose a store before a car'],
          ['7. Free listing sites', 'Setup per site, then daily upkeep', 'Depends on the site. Shoppers compare every store nearby', 'High on the vehicle, low on loyalty'],
          ['8. Community groups', '15 minutes a day of being useful', 'Yours, and slow', 'Low most days'],
        ],
        note:
          'Ratings are our judgment, not measured rates. Your market, inventory and follow-up will '
          + 'move every row.',
      },
      {
        type: 'steps',
        h2: 'The eight free lead sources, ranked',
        intro:
          'For each one: what it is, what it takes, what kind of lead you get, and the first step to '
          + 'take this week.',
        steps: [
          {
            title: 'Your own inventory on Facebook Marketplace',
            body:
              'Vehicle listings posted from a personal profile are free, and the people who reply '
              + 'have already filtered by price and distance and opened one specific car. That '
              + 'makes these the most buyer-ready leads on this list. No vendor resold the name, '
              + 'although the same shopper is usually messaging other sellers too. The time cost is '
              + 'daily: a unit takes ten to fifteen minutes to post well by hand, and prices and '
              + 'sold cars need upkeep. Meta also limits how many listings an account can create, '
              + 'and the limits an account shows can differ and change, as our guide to '
              + '[Marketplace listing limits](@facebook-marketplace-car-listing-limits) explains. '
              + 'First step this week: check the limit your own account shows, list your freshest '
              + 'units inside it with real prices and full photos, then answer every message the '
              + 'same day.',
          },
          {
            title: 'Past customers',
            body:
              'Everyone who bought from you is a lead nobody else can buy. Most are not shopping '
              + 'today, and the call keeps you the first name they think of when they are. Plan one '
              + 'to two hours a week. A salesperson should confirm with the manager which sold '
              + 'customers they may contact and how to log it. Check the store’s do-not-contact '
              + 'list first, and text only customers who agreed to texts. First step this week: '
              + 'pull your last 25 deliveries and send each a short check-in that asks how the '
              + 'vehicle is doing. The delivery-anniversary text in our '
              + '[follow-up templates](@car-sales-follow-up-templates) is a starting point. Change '
              + 'the opening line for recent buyers.',
          },
          {
            title: 'Referrals',
            body:
              'A referral comes to you alone, with trust already attached, which makes it the '
              + 'easiest first conversation on this list. It is also the least predictable, because '
              + 'nobody can schedule one. The work takes minutes per delivery: ask, and thank '
              + 'people when a name comes in. If your store pays a referral thank-you, offer it '
              + 'only where your state allows it. First step this week: ask for a referral at your '
              + 'next delivery and write down the answer.',
          },
          {
            title: 'Service customers',
            body:
              'If your store has a service department, people who already trust it with their car '
              + 'walk in every day. A customer looking at a large repair estimate on an older '
              + 'vehicle has a reason to hear what it is worth in trade. These leads are shared '
              + 'with any other salesperson who makes the same effort, and readiness swings from '
              + 'none to today. Plan two or three short visits to the service lane a week. First '
              + 'step this week: introduce yourself to each service advisor, so they know who to '
              + 'send a customer to.',
          },
          {
            title: 'Orphan owners',
            body:
              'Orphan owners are customers whose salesperson has left the store. They are in the '
              + 'system, and often nobody has contacted them since. The store owns those records, '
              + 'so this source starts with the manager: ask for a list and for permission to work '
              + 'it. Once assigned, the names are yours. Expect about an hour a week and low '
              + 'readiness. Check the store’s do-not-contact list first, and text only customers '
              + 'who agreed to texts. First step this week: ask for 30 orphan owners from two to '
              + 'four years back.',
          },
          {
            title: 'Google Business Profile',
            body:
              'A Google Business Profile is the free listing that appears when someone searches '
              + 'your store’s name or looks for a dealer nearby. It produces calls and direction '
              + 'requests from people who chose a store before they chose a car, and those leads '
              + 'belong to the store. Building it takes an afternoon, and reviews and photos take '
              + 'about 30 minutes a week after that. A salesperson cannot own the profile, but '
              + 'reviews that mention you by name send people to you. First step this week: follow '
              + 'the build in our '
              + '[Google Business Profile guide](@google-business-profile-for-car-dealers), then '
              + 'ask every delivery for a review.',
          },
          {
            title: 'Free listing sites',
            body:
              'Free listing sites for dealers are scarce. Craigslist is not one of them: its '
              + '[posting fee page](https://www.craigslist.org/about/help/posting_fees) '
              + 'lists $5 per dealer vehicle post in the US as of December 2026. NIADA '
              + '[reported in November 2026](https://niada.com/dashboard/cars-com-launches-free-self-service-listing-package-for-independent-dealers/) '
              + 'that Cars.com launched Marketplace Starter, a free self-service plan for '
              + 'independent dealers that lists the whole inventory and includes up to 10 leads a '
              + 'month, with an option to upgrade for more leads. We have not confirmed those '
              + 'terms on Cars.com’s own pages, so check eligibility and limits with Cars.com. '
              + 'Leads from listing sites are about a specific car, from shoppers comparing every '
              + 'store nearby, and each site adds setup and daily upkeep. First step this week: '
              + 'read our rundown of '
              + '[free places to advertise used cars](@free-places-to-advertise-used-cars), which '
              + 'predates the Cars.com plan, and add one channel.',
          },
          {
            title: 'Community groups',
            body:
              'Local Facebook groups, neighborhood apps and hobby groups for trucks or off-road '
              + 'vehicles are full of people who will need a car eventually. This is the slowest '
              + 'source here: the leads are yours, and few are ready today. Each group sets its own '
              + 'rules, and some do not allow dealer or commercial posts at all, so read the pinned '
              + 'rules and ask an admin before you post a vehicle. The work that pays is about 15 '
              + 'minutes a day of answering questions about prices, inspections and trades. First '
              + 'step this week: join two local groups under your real name, show where you work on '
              + 'your profile, and answer three questions without mentioning a car for sale.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'Why does Facebook Marketplace come first?',
        a: [
          'Three things put it at the top. Listing is free. The shopper selects a specific '
          + 'vehicle before contacting you, so the first message is about a car you can sell today. '
          + 'And the leads grow with coverage, because every listed unit can start its own '
          + 'conversations. The case for the channel is laid out in '
          + '[Facebook Marketplace for car dealers](/facebook-marketplace-for-car-dealers/).',
          'The work is what stops most stores. Every unit has to be posted, prices move after '
          + 'listings go live (22.6% of dealer listings posted through AutoLander changed price '
          + 'after going live, according to our '
          + '[Facebook Marketplace Used-Car Report 2026](/facebook-marketplace-used-car-report-2026/)), '
          + 'and a sold car left live brings messages about a vehicle you no '
          + 'longer have. Every message then needs a fast, correct answer from a person, which our '
          + 'guides on [replying to Marketplace messages](@respond-to-facebook-marketplace-messages-dealer) '
          + 'and [response time](/guide/marketplace-response-time-for-car-dealers/) cover.',
          'One caution. The free vehicle listing flow belongs to personal profiles, so a dealer’s '
          + 'listings sit on a real person’s account, and that account has limits and can be '
          + 'restricted by Meta. A salesperson posting store inventory from a personal profile '
          + 'needs the store’s permission first, and '
          + '[Facebook Marketplace for car salespeople](@facebook-marketplace-for-car-salespeople) '
          + 'carries risks of its own.',
        ],
      },
      {
        type: 'qa',
        q: 'What does “free” really cost?',
        a: [
          'Every source on this list bills you in hours, so the honest way to compare them is to '
          + 'price your own time. Write down the hours you spent on a source in a month, multiply by '
          + 'what an hour of your selling time is worth to you, add any tools you paid for, and '
          + 'divide by the cars that source sold. The result is a cost per sale for a free channel, '
          + 'and it is rarely zero.',
          'Free sources also cost attention. A listing answered three hours late was free to post '
          + 'and still lost the buyer. A referral nobody thanked does not send a second one.',
          'The last cost is patience. Give a source about a month of steady work to see whether it '
          + 'is producing conversations, and a full quarter before you judge it by sales. The slow '
          + 'sources, such as a sold-customer list, a review habit and a place in community groups, '
          + 'need all of that time. Note where each sold customer came from so the verdict rests on '
          + 'your own numbers.',
        ],
      },
      {
        type: 'twocol',
        left: {
          h2: 'Do',
          items: [
            'Put the real price and real mileage on every listing',
            'Ask the store before you contact its sold or service customers',
            'Log every lead and its source',
            'Answer messages within minutes during floor hours',
            'Thank every referral, whether or not it buys',
          ],
        },
        right: {
          h2: 'Don’t',
          items: [
            'Buy or scrape a list of names and call it free prospecting',
            'Post dealer cars as a private seller on any site',
            'Open extra Facebook accounts to get around a limit or a restriction',
            'Drop vehicle ads into groups that do not allow them',
            'Text people who never agreed to hear from you',
          ],
        },
      },
      {
        type: 'callout',
        title: 'Where AutoLander fits, and where it does not',
        body:
          'AutoLander works on the first source only. It is a desktop app for Windows, macOS and Linux '
          + 'that posts a dealer’s or salesperson’s inventory to Facebook Marketplace from your own '
          + 'Facebook profile, keeps prices matched to your feed, and removes sold units. It does '
          + 'not open, answer or forward buyer messages, so the leads land in your own inbox and a '
          + 'person at your store replies. No tool can raise the listing limits on your account, '
          + 'has Meta’s approval, or can promise that Meta will never restrict a profile. Posting '
          + 'dealer inventory from a personal profile is a policy gray area, and Meta’s Terms '
          + 'prohibit automated access without prior permission, as our '
          + '[automation policy guide](/guide/facebook-marketplace-automation/) explains. The '
          + '[Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) page shows how '
          + 'it works. [Plans start at $39 a month](/facebook-marketplace-auto-poster-pricing/) '
          + 'with 5 free posts and no credit card, which also means this source stops being '
          + 'strictly free once you automate it.',
      },
      {
        type: 'qa',
        q: 'What are the best free car leads for a salesperson?',
        a: [
          'For an individual salesperson, the best free car leads are the ones that follow the '
          + 'person: people who know you by name. In order, that means your own sold customers, the '
          + 'referrals they send, and reviews that mention you. A personal presence on Marketplace '
          + 'comes next, if your store allows it, because those messages come straight to you.',
          'Searches for free lead generation for a car salesman often hope for a list or an app. '
          + 'We have not seen a free list of ready buyers worth calling, and a site that offers one '
          + 'usually wants something in return. What does work is a routine: '
          + '[car leads for salespeople](@car-leads-for-salespeople) come from fixed daily time '
          + 'blocks, kept up for at least a month.',
        ],
      },
      {
        type: 'qa',
        q: 'When are free leads not enough?',
        a: [
          'Free sources have a ceiling, and hours set it. A store with four salespeople and sixty '
          + 'units may find the free sources fully worked and the floor still quiet on weekday '
          + 'afternoons. That is the point where paying for leads or advertising becomes a fair '
          + 'question.',
          'Before spending, check three things: every unit is listed and current, messages get '
          + 'answered within minutes, and you know which source sold last month’s cars. If any of '
          + 'the three is missing, money buys more of the same gaps. If all three are in place, '
          + 'the next question is '
          + '[whether dealers should buy car leads](@should-dealers-buy-car-leads): what kinds '
          + 'exist and what each sale costs. Our piece on '
          + '[advertising on a budget](@used-car-dealer-advertising-on-a-budget) covers where the '
          + 'first paid dollars usually go.',
        ],
      },
      {
        // The rep hand-off to the team plan. Same words as repTeamBridge() in ../team-bridge.mjs (a test keeps them equal).
        type: 'callout',
        title: 'Three or more of you posting?',
        body: 'Show your manager the team plan. The store pays for the seats, everyone keeps their own login and '
          + 'Facebook profile, and your manager sees who posted and what sold. Three seats start at $117 a month. '
          + '[See how team plans work](/team/).',
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[Craigslist: posting fees](https://www.craigslist.org/about/help/posting_fees)',
          '[NIADA: report on the Cars.com free plan for independent dealers](https://niada.com/dashboard/cars-com-launches-free-self-service-listing-package-for-independent-dealers/)',
        ],
      },
    ],
    faq: [
      ['Are free car sales leads really free?',
        'They cost no media dollars, and they do cost hours. Price your hours, add any tools, and '
        + 'divide by the cars each source sold to see what a free channel costs you per sale.'],
      ['What is the best source of free auto sales leads?',
        'For many used car lots it is their own inventory on Facebook Marketplace, because vehicle '
        + 'listings are free and the buyer contacts you about a specific car. Past customers and '
        + 'referrals come next. The method is in our guide to '
        + '[selling cars on Facebook Marketplace](/guide/how-to-sell-cars-on-facebook-marketplace/).'],
      ['What are the best free car leads for a salesman?',
        'Your own sold customers, referrals and reviews that name you, followed by a personal '
        + 'Marketplace presence if your store permits it. They pay off through a routine: '
        + '[car leads for salespeople](@car-leads-for-salespeople) come from fixed daily time '
        + 'blocks, kept up for at least a month.'],
      ['Is there free lead generation software for a car salesman?',
        'Most of the free work needs a phone and the store’s CRM, and Facebook Marketplace is '
        + 'free to list on. Most posting tools are paid: AutoLander, for one, starts at $39 a month '
        + 'after 5 free posts, as its [pricing page](/facebook-marketplace-auto-poster-pricing/) '
        + 'shows.'],
      ['Can a dealer get free leads from Cars.com?',
        'NIADA reported in November 2026 that Cars.com launched Marketplace Starter, a free '
        + 'self-service plan for independent dealers with up to 10 leads a month and an option to '
        + 'upgrade for more. We have not verified the terms on Cars.com’s own site, so ask Cars.com '
        + 'about eligibility and limits.'],
      ['How long do free leads take to turn into sales?',
        'It varies by source, and nobody can promise a number. Listing-based leads can start '
        + 'conversations within days of posting. Past customers, referrals, reviews and community '
        + 'groups build over months. Allow about a month to see conversations, and a full quarter '
        + 'before you judge a source by sales.'],
    ],
    cta: {
      heading: 'Work the biggest free lead source without the hand-posting',
      sub:
        'AutoLander posts your inventory to Facebook Marketplace from your own profile, keeps prices '
        + 'matched to your feed and removes sold units. Your team answers the buyers.',
    },
  },

  // ---------------------------------------------------------------------------
  // 2. /guide/car-leads-for-salespeople/
  // ---------------------------------------------------------------------------
  {
    slug: 'car-leads-for-salespeople',
    silo: 'growth',
    anchor: 'Car leads for salespeople: how to build your own pipeline',
    crumb: 'Leads for salespeople',
    primaryKeyword: 'car leads for salesmen',
    secondaryKeywords: [
      'leads for car salesman',
      'how to generate leads as a car salesman',
      'how to get leads as a car salesman',
      'auto sales leads for salesmen',
      'car salesman leads',
    ],
    alsoRelated: ['free-car-sales-leads', 'facebook-marketplace-for-car-salespeople', 'should-dealers-buy-car-leads', 'meta-muse-for-car-salesmen'],
    augmentKeys: ['salesLeads'],
    title: 'Car Leads for Salesmen: How Salespeople Build a Pipeline',
    description:
      'Car leads for salesmen and saleswomen: how one salesperson builds a pipeline with '
      + 'Marketplace, a customer list, referrals, service and a daily routine.',
    eyebrow: 'Salesperson playbook',
    h1: 'Car leads for salesmen: how a salesperson builds their own pipeline',
    tldr:
      'The most dependable car leads for salesmen and saleswomen are the ones a salesperson '
      + 'creates: a few store vehicles listed on Facebook Marketplace from a personal profile (with '
      + 'the store’s permission), a personal customer list, referrals, the service drive, orphan '
      + 'owners and short video. Agree three things with your manager first: who owns the leads, '
      + 'who pays for tools, and what the store’s policy allows. Then run a daily routine of about '
      + '90 minutes in fixed blocks. Nothing here is guaranteed. Allow about a month to see '
      + 'conversations, and a full quarter before judging a source by sales.',
    sections: [
      {
        type: 'qa',
        q: 'How do you get car leads as a salesperson without waiting on the store?',
        a: [
          'Car leads for salesmen and saleswomen come from two places: the store hands them out, '
          + 'or the salesperson creates them. Store leads depend on the ad budget, the rotation and '
          + 'who is standing closest to the door. The ones you create depend on a routine, and they '
          + 'keep coming when the floor is slow. This guide covers the second kind.',
          'Six sources are within one person’s control: a personal presence on Facebook '
          + 'Marketplace, a customer list you maintain yourself, referrals, the service drive, orphan '
          + 'owners, and short video. None of them needs a budget. All of them need the store’s '
          + 'agreement, because the cars and the customer records belong to the dealership and its '
          + 'name is on every ad.',
          'The store-wide view of lead sources is in our guide on '
          + '[how to get car sales leads](/guide/car-sales-leads/), and '
          + '[free car sales leads](@free-car-sales-leads) can be ranked by the time each one '
          + 'takes. This page is the individual version.',
        ],
      },
      {
        type: 'bullets',
        h2: 'What should you agree with your manager first?',
        intro:
          'Ten minutes at the desk now prevents the argument later. Get the answers in writing if you '
          + 'can, even as a text.',
        items: [
          'Who owns the leads. Ask whether a buyer who messages your personal profile is your '
          + 'customer, goes into the rotation, or is split.',
          'Who owns the customer records. Assume the sold-customer data belongs to the store unless '
          + 'you are told otherwise. Ask which customers you may contact and whether every contact '
          + 'has to be logged in the CRM.',
          'What the store’s policy says about posting inventory on personal social accounts. Some '
          + 'stores encourage it, some limit it to certain people, and some forbid it. Ask before the '
          + 'first post.',
          'Whose prices and photos you use. The price on your listing should match the store’s '
          + 'advertised price for that unit, including any fee the store requires a buyer to pay. Ask '
          + 'where the current number lives and who tells you when it changes.',
          'Who pays for tools. If you want a posting tool, a video app or a texting line, ask whether '
          + 'the store pays, splits the cost, or leaves it to you.',
          'Who covers your messages. A buyer who writes at 7pm on your day off still needs an answer. '
          + 'Agree on a backup and on how the deal is credited.',
          'What happens if you leave. Listings of store cars come down the day you go. Ask what the '
          + 'store expects for customer contacts and open deals.',
        ],
      },
      {
        type: 'qa',
        q: 'What advertising rules apply when a salesperson posts a car?',
        a: [
          'A listing on your personal profile is still an ad for a dealership’s vehicle. FTC '
          + 'staff published '
          + '[pricing transparency FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs) '
          + 'for the auto industry on September 15, 2026. The FAQs cover prices shown on social '
          + 'media and third-party websites, and prices given in phone calls and text messages with '
          + 'a dealer’s staff. They say an advertised price must include any mandatory fee, '
          + 'including the full document fee if the dealer requires any buyer to pay it, and may '
          + 'leave out charges the government requires. The FAQs do not '
          + 'name Facebook Marketplace, and they state that they are staff views and are not '
          + 'binding.',
          'States add their own rules, and they differ. California is one confirmed example: the '
          + 'California DMV’s '
          + '[summary of the state’s CARS Act](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/), '
          + 'in effect since October 1, 2026, says the total price has to appear in an ad and in the '
          + 'first written message that mentions a specific vehicle. We have not reviewed the other '
          + 'states for this article. Ask your manager what your state requires, including whether a '
          + 'personal listing has to name the dealership, and read your state dealer regulator’s '
          + 'advertising guidance before your first post. This is general information, not legal '
          + 'advice.',
        ],
      },
      {
        type: 'qa',
        q: 'How do you build a personal Marketplace presence the right way?',
        a: [
          'Start with the profile. Buyers look at who is selling before they message, so use your '
          + 'real name, a clear photo and your workplace. Meta announced in '
          + '[March 2026](https://about.fb.com/news/2026/03/facebook-marketplace-new-meta-ai-tools-make-selling-faster-and-easier/) '
          + 'AI-written summaries of seller profiles on Marketplace, drawing on details such as time '
          + 'on Facebook, listing history and ratings. In '
          + '[July 2026](https://about.fb.com/news/2026/07/introducing-facebook-verified/) it '
          + 'introduced Facebook Verified, a free badge earned with a video selfie that can appear on '
          + 'Marketplace. Meta said it would roll out in phases, starting in select markets it did '
          + 'not name, so it may not be offered on your account yet. Meta says the badge is not '
          + 'available to Pages or professional-mode profiles and does not mean Facebook endorses '
          + 'the person. Its post does not say the badge is required to sell.',
          'Then list a small number of store vehicles well: three to five units you know cold, with '
          + 'the store’s current price, real mileage, every photo and a description that names the '
          + 'dealership. Meta limits how many listings an account can create, the limits an account '
          + 'shows can differ and change, and a sudden burst of posts from a quiet profile draws '
          + 'friction, as our guide to [listing limits](@facebook-marketplace-car-listing-limits) '
          + 'describes. Check the limit your own account shows before you set a pace. Pull each '
          + 'listing the day the car sells.',
          'Two honest warnings. Posting dealer inventory from a personal profile is a gray area: '
          + 'the free vehicle listing flow belongs to personal profiles, yet Meta’s '
          + '[Commerce Policies](https://www.facebook.com/policies_center/commerce) describe '
          + 'Marketplace as intended for consumer-to-consumer sales, and the account that carries '
          + 'your listings is the same one you use for everything else. Meta’s Terms also prohibit '
          + 'automated access without prior permission, which matters if you add a posting tool '
          + 'later. If the account is restricted, do not open or buy a second account to keep '
          + 'posting. That is evasion and it puts both accounts at risk. The legitimate path is to '
          + 'request a review through Facebook and fix what caused it, which is '
          + '[what to do when a Marketplace account is restricted](@facebook-marketplace-account-restricted-dealers).',
          '[Facebook Marketplace for car salespeople](@facebook-marketplace-for-car-salespeople) '
          + 'has its own posting steps, photo order and reply habits, and '
          + '[Facebook Marketplace rules for car dealers](@facebook-marketplace-rules-for-car-dealers) '
          + 'are the policy background to all of it.',
        ],
      },
      {
        type: 'features',
        h2: 'Five more lead sources a salesperson controls',
        intro:
          'Marketplace brings strangers. These five bring people who already have a reason to talk to '
          + 'you.',
        cards: [
          {
            title: 'Your personal customer list',
            body:
              'Build the list inside the store’s CRM if it lets you tag your own customers and set '
              + 'your own tasks. If you keep notes of your own, ask what the store’s privacy policy '
              + 'allows and keep them to a name, a vehicle and a next step. Five contacts a day is '
              + 'enough: a delivery anniversary, a service reminder, a note that a similar vehicle '
              + 'just arrived. The wording is in our '
              + '[car sales follow-up templates](@car-sales-follow-up-templates).',
          },
          {
            title: 'Referrals',
            body:
              'Ask at delivery, when goodwill is highest, and ask a specific question: who do you '
              + 'know that will be shopping in the next few months. Then make it easy with a card or '
              + 'a text they can forward. Thank every referral whether or not it buys. If your store '
              + 'pays a referral thank-you, use the store’s program, and only where your state '
              + 'allows it.',
          },
          {
            title: 'The service drive',
            body:
              'Customers waiting on a repair already trust the store. Walk the lane at the same '
              + 'times each week, learn the advisors’ names, and ask them to point you to anyone '
              + 'weighing a large repair on an older vehicle. Offer a trade value before you offer a '
              + 'car. In a store without a service department, put this time into orphan owners.',
          },
          {
            title: 'Orphan owners',
            body:
              'When a salesperson leaves, their customers stay in the system with nobody assigned. '
              + 'Ask your manager for a batch and for permission to introduce yourself as their '
              + 'contact. Check the batch against the store’s do-not-contact list before you call, '
              + 'and text only customers who agreed to texts. Expect wrong numbers and a few warm '
              + 'conversations. Finish one batch before you ask for the next, and log every call so '
              + 'the store sees the list being used.',
          },
          {
            title: 'Short video',
            body:
              'A 30 to 60 second walkaround of one vehicle, filmed on your phone and posted where '
              + 'your store permits, shows your face and your product knowledge to people who are not '
              + 'shopping yet. One a day is plenty. Leave the price out of the video: the listing '
              + 'carries it, and prices change faster than videos get reshot. The shot order is in our '
              + '[walkaround video guide](@car-walkaround-video-for-dealers), and the wider plan for '
              + 'pages and Reels is in '
              + '[social media for car dealers](/guide/social-media-for-car-dealers/).',
          },
        ],
      },
      {
        type: 'table',
        h2: 'What does a daily lead routine look like?',
        intro:
          'About 90 minutes in five blocks, built around floor time. Move the blocks to fit your '
          + 'shift, and keep the order.',
        head: ['Block', 'Time', 'What you do', 'What it feeds'],
        rows: [
          ['Before the floor opens', '25 minutes', 'Answer overnight messages first. Check that your listings match the store’s current prices and pull anything sold. Post new units, inside the limit your account shows.', 'Marketplace conversations'],
          ['Mid-morning', '20 minutes', 'Five customer-list touches: one anniversary, one service reminder, three check-ins.', 'Repeat buyers and referrals'],
          ['After lunch', '15 minutes', 'Walk the service drive and talk to the advisors. In a store without service, call three orphan owners.', 'Trades and reactivated customers'],
          ['Mid-afternoon', '15 minutes', 'Film and post one short walkaround of a fresh unit.', 'People who are not shopping yet'],
          ['Before you leave', '15 minutes', 'Log every conversation in the CRM, set tomorrow’s follow-ups and confirm tomorrow’s appointments.', 'Every source above'],
        ],
        note:
          'Buyer messages do not wait for a block. Answer them as they arrive, between customers.',
      },
      {
        type: 'steps',
        h2: 'Your first 30 days',
        intro: 'Four weeks, one new habit at a time. The aim is a routine you still run in month three.',
        steps: [
          {
            title: 'Days 1 to 3: get the agreement',
            body:
              'Have the manager conversation above and write down the answers. Ask for the store’s '
              + 'advertising rules, where the current prices live, and a named backup for your '
              + 'messages.',
          },
          {
            title: 'Days 4 to 7: clean up your profile and your list',
            body:
              'Fix your Facebook profile: real name, clear photo, workplace shown. Tag your sold '
              + 'customers in the CRM and set a next-contact date for each. Start the five touches a '
              + 'day.',
          },
          {
            title: 'Week 2: list three to five vehicles',
            body:
              'Post units you know well, with the store’s price, real mileage and full photos. Answer '
              + 'every message within minutes during your shift, using the reply patterns in '
              + '[how to respond to Marketplace messages](@respond-to-facebook-marketplace-messages-dealer). '
              + 'Add listings at a steady pace inside the limit your account shows, while everything '
              + 'publishes cleanly.',
          },
          {
            title: 'Week 3: add referrals, service and orphan owners',
            body:
              'Ask for a referral at every delivery. Walk the service drive three times. Request your '
              + 'first batch of orphan owners, check it against the store’s do-not-contact list, and '
              + 'call the rest.',
          },
          {
            title: 'Week 4: add video and read your numbers',
            body:
              'Post one short walkaround a day. Then count, by source: conversations, appointments '
              + 'set, appointments kept and cars sold. A month shows which sources are producing '
              + 'conversations. Give each one a full quarter before you judge it by sales.',
          },
          {
            title: 'Day 30: decide on tools and scale',
            body:
              'If Marketplace is producing and hand-posting is eating your mornings, price a posting '
              + 'tool and ask the store about paying for it. If nothing produced conversations, check '
              + 'your reply speed and listing quality before you blame the source.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'How do you keep the leads you create from going cold?',
        a: [
          'Speed first. A Marketplace buyer usually writes to several sellers in one sitting and '
          + 'visits the one who answers first with a straight answer, which is the argument of our '
          + 'guide to [Marketplace response time](/guide/marketplace-response-time-for-car-dealers/). '
          + 'Keep notifications on, answer between customers, and give your name in the first reply.',
          'Then persistence without pestering. A short series of touches over two weeks, each with '
          + 'something new to say, keeps a lead alive without wearing it out. Our '
          + '[follow-up templates](@car-sales-follow-up-templates) give you the wording for the '
          + 'first touch, day 2, day 5 and a price-drop message.',
          'Last, the record. A lead that lives only in your Messenger thread is invisible to the '
          + 'store, and to you three weeks from now. Log the name, the vehicle and the next step in '
          + 'the CRM the same day. That protects your claim to the deal.',
        ],
      },
      {
        type: 'callout',
        title: 'Where a posting tool fits',
        body:
          'Hand-posting three to five cars is manageable, and keeping thirty current is a second '
          + 'job. AutoLander is a desktop app for Windows, macOS and Linux that posts inventory to '
          + 'Facebook Marketplace from your own Facebook profile, on your own computer. With '
          + 'Auto-Pilot on and the app open, it posts for you, follows price changes and removes a '
          + 'listing after the car has left your store’s inventory. It reads the cars from many '
          + 'dealer websites by a link, from your store’s CarGurus or Cars.com page, or from a feed '
          + 'file, so ask your manager which one you may use. Single-seat plans start at $39 a month with 5 free posts and no credit card, '
          + 'and the tiers are on the [pricing page](/facebook-marketplace-auto-poster-pricing/). '
          + 'It does not open or answer buyer messages, so every conversation stays with you. It '
          + 'works inside your account’s listing limits. Meta’s Terms prohibit automated access '
          + 'without prior permission, and no tool has Meta’s approval or can promise that Meta '
          + 'will not restrict a profile. Read how the '
          + '[Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) works before '
          + 'you decide.',
      },
      {
        type: 'qa',
        q: 'What numbers should a salesperson track?',
        a: [
          'Four numbers by source, written down weekly: conversations started, appointments set, '
          + 'appointments kept and cars sold. The ratios between them show where the pipeline leaks. '
          + 'Plenty of conversations and few appointments points at your replies. Appointments set '
          + 'and then missed points at confirmation and follow-up. Kept appointments without sales '
          + 'points at the vehicle, the price or the desk.',
          'Your own trend is the benchmark: the same four numbers, the same sources, month over '
          + 'month. When a source goes a full quarter without a sale, change how you work it or give '
          + 'its time to one that is producing. The store-level version of this scorecard is in '
          + '[how to sell more cars](/guide/how-to-sell-more-cars/).',
        ],
      },
      {
        // The rep hand-off to the team plan. Same words as repTeamBridge() in ../team-bridge.mjs (a test keeps them equal).
        type: 'callout',
        title: 'Three or more of you posting?',
        body: 'Show your manager the team plan. The store pays for the seats, everyone keeps their own login and '
          + 'Facebook profile, and your manager sees who posted and what sold. Three seats start at $117 a month. '
          + '[See how team plans work](/team/).',
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[FTC: Automobile Industry Pricing Transparency FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs)',
          '[California DMV: California Combating Auto Retail Scams (CARS) Act](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/)',
          '[Meta Newsroom: Meta AI tools for Facebook Marketplace sellers](https://about.fb.com/news/2026/03/facebook-marketplace-new-meta-ai-tools-make-selling-faster-and-easier/)',
          '[Meta Newsroom: Introducing Facebook Verified](https://about.fb.com/news/2026/07/introducing-facebook-verified/)',
          '[Meta: Commerce Policies](https://www.facebook.com/policies_center/commerce)',
        ],
      },
    ],
    faq: [
      ['How do I get leads as a car salesman?',
        'Create them on a schedule. List a few store vehicles on Facebook Marketplace from your own '
        + 'profile if the store allows it, contact five past customers a day, ask every delivery '
        + 'for a referral, walk the service drive, work orphan owners and post short videos. About '
        + '90 minutes a day in fixed blocks covers all six.'],
      ['How do you generate leads as a car salesman with no budget?',
        'Every source in this guide costs time instead of money. Marketplace vehicle listings are '
        + 'free, a customer list needs only the CRM, and a referral costs one question. '
        + '[Free car sales leads](@free-car-sales-leads) can be ranked by the time each one takes.'],
      ['Should a car salesperson buy their own leads?',
        'Rarely, and never before the free sources are fully worked. Purchased leads are often '
        + 'shared with other stores, and one salesperson has little leverage on price or terms. If '
        + 'you are considering it, work out your cost per sale first, the test behind '
        + '[whether dealers should buy car leads](@should-dealers-buy-car-leads), and ask whether '
        + 'the store permits outside lead purchases.'],
      ['Who owns the leads a salesperson generates?',
        'That depends on your store’s policy and your pay plan, which is why it is the first thing '
        + 'to settle with your manager. Assume the customer records belong to the dealership, and '
        + 'use the questions in the manager section above.'],
      ['Do I need permission to post dealership cars on my personal Facebook?',
        'Yes, ask first. The vehicles and the advertised prices are the store’s, and you should '
        + 'treat the listing as dealer advertising: the FTC staff FAQs cover social media and '
        + 'messages from a dealer’s staff, and your state may add its own rules. On Meta’s side, '
        + 'posting dealer inventory from a personal profile is a gray area, and our '
        + '[automation policy guide](/guide/facebook-marketplace-automation/) explains what its '
        + 'Terms say about automation. Get the store’s answer in writing.'],
      ['How many leads does a car salesperson need?',
        'No number fits every store, and we will not quote one. Work backward from your own '
        + 'history: how many conversations it takes you to set an appointment, how many appointments '
        + 'show, and how many of those buy.'],
      ['Will AutoLander answer my Marketplace buyers?',
        'No. AutoLander posts and maintains listings and has no inbox feature. You answer every '
        + 'buyer yourself, which is a deliberate choice explained in '
        + '[why we do not answer your buyers](/why-we-dont-answer-your-buyers/).'],
    ],
    cta: {
      heading: 'Spend your mornings on customers instead of retyping listings',
      sub:
        'AutoLander posts your store’s inventory to Facebook Marketplace from your own profile and '
        + 'keeps it current. You keep every conversation.',
    },
  },

  // ---------------------------------------------------------------------------
  // 3. /guide/should-dealers-buy-car-leads/
  // ---------------------------------------------------------------------------
  {
    slug: 'should-dealers-buy-car-leads',
    silo: 'growth',
    anchor: 'Should dealers buy car leads? Lead types, vendor questions and cost per sale',
    crumb: 'Buying car leads',
    primaryKeyword: 'buy car leads',
    secondaryKeywords: [
      'car buyer leads',
      'selling car leads',
      'best car sales leads',
      'internet car sales leads',
      'third party car leads',
    ],
    alsoRelated: ['free-car-sales-leads', 'car-leads-for-salespeople', 'used-car-dealer-advertising-on-a-budget'],
    augmentKeys: ['salesLeads'],
    title: 'Should a Dealer Buy Car Leads? A Cost-Per-Sale Worksheet',
    description:
      'Should a dealer buy car leads? The kinds of paid leads, shared versus exclusive, questions '
      + 'to ask a vendor, and a cost-per-sale worksheet for your own numbers.',
    eyebrow: 'Dealer growth guide',
    h1: 'Should a dealer buy car leads? A straight evaluation',
    tldr:
      'A dealer should buy car leads only when three things are already true: every unit is listed '
      + 'and current on the free channels, messages are answered within minutes, and each sale can '
      + 'be traced to its source. If those hold and the floor still has capacity, paid leads can '
      + 'make sense. Judge them by cost per sale with your own numbers instead of cost per lead. '
      + 'Know which of four kinds you are buying (listing-site leads, third-party aggregator '
      + 'leads, credit-application leads or pay-per-listing classifieds, shared or exclusive), ask '
      + 'the vendor hard questions, and start month to month.',
    sections: [
      {
        type: 'qa',
        q: 'Should a dealer buy car leads?',
        a: [
          'Sometimes. Buying car leads works for a store that answers fast, has salespeople with '
          + 'open time, and measures what each source sells. It fails for a store that still leaves '
          + 'free messages unanswered, because a purchased lead needs the same fast reply and costs '
          + 'money on top.',
          'The decision comes down to one figure, cost per sale: everything you spend to buy and '
          + 'work a lead source in a month, divided by the cars it sold. A cheap lead that never '
          + 'picks up the phone is expensive. A costly lead that buys, for example, one time in '
          + 'eight can be a bargain. The worksheet further down gives you the formula and a '
          + 'labelled example.',
          'This page evaluates paid leads only. '
          + '[Free car sales leads](@free-car-sales-leads) cost time instead of money and are a '
          + 'separate subject, and the full picture of where leads come from is in our guide on '
          + '[how to get car sales leads](/guide/car-sales-leads/).',
        ],
      },
      {
        type: 'table',
        h2: 'What kinds of car buyer leads can a dealer pay for?',
        intro:
          'Paid car leads come in four kinds, whether a vendor calls them internet car sales '
          + 'leads or third party car leads. They behave differently, so price them separately.',
        head: ['Type', 'What you are buying', 'Shared or exclusive', 'What to watch'],
        rows: [
          ['Listing-site leads', 'A shopper on a site such as CarGurus, Cars.com or AutoTrader contacts you about one of your listed vehicles. You usually pay for a listing package, and the contacts come with it.', 'The contact comes to you, about your car. The shopper is comparing your price with every similar unit nearby.', 'Your price position, your photos and your fee disclosure decide whether the contact happens at all.'],
          ['Third-party aggregator leads', 'A lead company collects shopper inquiries on its own websites and ads, then sells the contact details to dealers.', 'Often shared. The same contact can go to more than one store unless the contract says otherwise.', 'How old the lead is when it reaches you, and how many other stores received it.'],
          ['Credit-application leads', 'A shopper filled in a finance or pre-qualification form on a third-party site, and the application is sold to dealers who can finance that customer.', 'Either. Ask.', 'Whether you have a lender or in-house program for that credit profile, and how the shopper agreed to be contacted.'],
          ['Pay-per-listing classifieds', 'You pay a small fee per vehicle ad, and any reply is yours.', 'Yours, about your car.', 'Fees add up across a full lot, and reply quality varies by market.'],
        ],
        note:
          'Vendors package and price these differently. Get the definition of a lead, and of a '
          + 'billable lead, in writing.',
      },
      {
        type: 'qa',
        q: 'Shared versus exclusive leads: what is the difference?',
        a: [
          'A shared lead is one contact sold to several dealers. Each store usually pays less, '
          + 'and each store races the others to reach the same person. An exclusive lead is sold to '
          + 'one dealer, usually at a higher price. The label matters less than the terms: ask how '
          + 'many buyers a shared lead can have, whether that cap is in the contract, and whether '
          + 'exclusive means exclusive for good or for a set number of days.',
          'Exclusive does not mean the shopper is loyal. Someone who filled in one form may have '
          + 'filled in three. With any purchased lead, how fresh it is and how fast you call count '
          + 'for more than the word on the invoice.',
          'For comparison, a buyer who messages one of your Facebook Marketplace listings was never '
          + 'sold to anyone. That buyer is usually messaging other sellers too, so the race to reply '
          + 'is the same. The listing itself cost you nothing.',
        ],
      },
      {
        type: 'qa',
        q: 'What changed on the paid listing channels in 2026?',
        a: [
          'Two listing channels changed what a dealer gets for the money, and federal regulators '
          + 'pressed on price advertising. Dates below are in 2026, with details as of December '
          + '2026.',
          'CarGurus told dealers in June that, starting July 14, used listings without disclosed '
          + 'dealer fees would be marked “No Rating” and would move lower in search results. Its '
          + '[fee transparency update](https://dealers.cargurus.com/blog/fee-transparency-update) '
          + 'also said its IMV (Instant Market Value) and Deal Rating calculations would use the '
          + 'price including dealer fees, with the IMV update applying on December 9. CDG News '
          + '[reported on December 10](https://news.dealershipguy.com/p/cargurus-updates-imv-deal-rating-with-all-in-pricing) '
          + 'that CarGurus had announced the change the day before. For a dealer buying visibility '
          + 'there, the doc fee is part of how the price is judged.',
          'Cars.com moved the other way on cost for small stores. NIADA '
          + '[reported in November](https://niada.com/dashboard/cars-com-launches-free-self-service-listing-package-for-independent-dealers/) '
          + 'that Cars.com launched Marketplace Starter, a free self-service plan for independent '
          + 'dealers that lists the whole inventory and includes up to 10 leads a month, with an '
          + 'option to upgrade for more leads. We have not confirmed the terms on Cars.com’s own pages. If your '
          + 'store qualifies, it is a way to test listing-site leads before paying for them. We '
          + 'found no 2026 change at Craigslist: its '
          + '[posting fee page](https://www.craigslist.org/about/help/posting_fees) lists $5 per '
          + 'dealer vehicle post in the US.',
          'CarGurus tied its change to the Federal Trade Commission’s push on fee disclosure. The '
          + 'FTC said on March 13 that it had '
          + '[warned 97 auto dealership groups](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-warns-97-auto-dealership-groups-about-deceptive-pricing) '
          + 'that advertised prices must be the total price including mandatory fees. FTC staff '
          + 'then published '
          + '[pricing transparency FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs) '
          + 'on September 15 that cover prices shown on third-party websites as well as a dealer’s '
          + 'own, and say third-party advertisers should make sure the accurate price is the most '
          + 'prominent one. The FAQs are staff views and not binding, and none of this is legal '
          + 'advice. It is safest to treat the price a listing site or lead vendor shows for your '
          + 'car as your own ad.',
        ],
      },
      {
        type: 'bullets',
        h2: 'What should you ask a lead vendor before you sign?',
        intro:
          'Send these in an email so the answers are in writing. A vendor who will not answer has '
          + 'answered.',
        items: [
          'What exactly counts as a lead: a form fill, a phone call, a chat, a credit application? '
          + 'Which of those do I pay for?',
          'Where does the shopper come from: your own site, your ads, or a partner network? Can I see '
          + 'the page where they submitted their details?',
          'Is each lead shared or exclusive? If shared, with how many dealers, and is that cap in the '
          + 'contract?',
          'How many minutes pass between the shopper submitting the form and the lead reaching my '
          + 'CRM?',
          'How did the shopper agree to be contacted, and by whom? Does that consent cover calls and '
          + 'texts from my store?',
          'What happens with duplicates, wrong numbers and people who say they never asked? Is there '
          + 'a credit, and how do I claim it?',
          'Can I set a territory, a monthly cap and filters for vehicle type or credit tier?',
          'What price does the shopper see for my vehicle, and does it include my dealer fees?',
          'What is the term? Is it month to month, and how much notice ends it?',
          'Can I talk to two dealers my size who have used you for more than six months?',
          'What report will you send, and can I match it line by line to my own sold log?',
        ],
      },
      {
        type: 'steps',
        h2: 'The cost-per-sale worksheet',
        intro:
          'Run it for one lead source at a time, over one full month. Use your own records for every '
          + 'line.',
        steps: [
          {
            title: 'Add up what the source cost',
            body:
              'Total spend = what you paid the vendor for the month, plus the hours your people spent '
              + 'working those leads multiplied by what an hour costs you, plus any tool bought only '
              + 'for this source.',
          },
          {
            title: 'Count the leads you could work',
            body:
              'Take the leads delivered and subtract duplicates, wrong numbers and people already in '
              + 'your CRM. Total spend divided by that number is your real cost per lead.',
          },
          {
            title: 'Count contacts, appointments and shows',
            body:
              'Write down how many leads you reached in a two-way conversation, how many of those set '
              + 'an appointment, and how many appointments showed.',
          },
          {
            title: 'Count the cars sold',
            body:
              'Count only deliveries you can tie to a lead from this source, by name or phone number, '
              + 'in your sold log.',
          },
          {
            title: 'Divide',
            body:
              'Cost per sale = total spend divided by cars sold. A source that sold nothing has still '
              + 'given you an answer.',
          },
          {
            title: 'Compare with what a sale is worth',
            body:
              'Set cost per sale against your average gross profit per unit from that source, front '
              + 'and back, after commission. Then set it against the same figure for your other '
              + 'sources. A paid source earns its place when it leaves a margin you would accept and '
              + 'beats the next thing you could do with the money.',
          },
        ],
      },
      {
        type: 'table',
        h2: 'A hypothetical example (made-up numbers)',
        intro:
          'Every figure below is invented to show the arithmetic. None is a benchmark, and your '
          + 'numbers will differ.',
        head: ['Line', 'Hypothetical store', 'Your store'],
        rows: [
          ['Vendor invoice for the month', '$1,500', 'Fill in'],
          ['Hours spent working the leads (20 hours at $20)', '$400', 'Fill in'],
          ['Total spend', '$1,900', 'Fill in'],
          ['Leads delivered', '60', 'Fill in'],
          ['Workable leads after duplicates and bad numbers', '50', 'Fill in'],
          ['Real cost per lead ($1,900 divided by 50)', '$38', 'Fill in'],
          ['Reached in a two-way conversation', '30', 'Fill in'],
          ['Appointments set', '12', 'Fill in'],
          ['Appointments shown', '8', 'Fill in'],
          ['Cars sold', '4', 'Fill in'],
          ['Cost per sale ($1,900 divided by 4)', '$475', 'Fill in'],
        ],
        note:
          'Hypothetical figures only. The invoice price per lead in this example is $25 ($1,500 '
          + 'divided by 60), and the cost per sale is $475.',
      },
      {
        type: 'prose',
        paras: [
          'In the made-up store, a lead that looked like $25 on the invoice cost $38 once the bad '
          + 'records came out, and each sale cost $475. Whether $475 is good depends on that store’s '
          + 'gross per unit and on what its other sources cost per sale. Run the same worksheet on '
          + 'your free channels, with hours as the spend, and a paid source and a time-cost source '
          + 'can be compared on the same line.',
        ],
      },
      {
        type: 'twocol',
        left: {
          h2: 'Buying leads makes sense when',
          items: [
            'Every unit is already listed and current on the free channels',
            'Messages and calls get a reply within minutes during floor hours',
            'Salespeople have open time the free sources are not filling',
            'You can trace each sale back to its source',
            'The contract is month to month, with a cap you set',
            'You have a lender or in-house program for the credit tier the leads come from',
          ],
        },
        right: {
          h2: 'It does not make sense when',
          items: [
            'Free messages already sit unanswered for hours',
            'Nobody can say which source sold last month’s cars',
            'The vendor will not define a lead or put the sharing cap in writing',
            'The term is a year and the proof is a slide deck',
            'Your price sits above the market on the site that sends the lead',
          ],
        },
      },
      {
        type: 'steps',
        h2: 'What should you fix before you buy car leads?',
        intro:
          'These cost little or nothing, and each one raises what a paid lead is worth later.',
        steps: [
          {
            title: 'Coverage',
            body:
              'List every retail-ready unit where local buyers already search, starting with Facebook '
              + 'Marketplace, where vehicle listings are free. Coverage is the first lever in '
              + '[how to sell more cars](/guide/how-to-sell-more-cars/).',
          },
          {
            title: 'Accuracy',
            body:
              'Match every listing to the lot: current price, real mileage, sold units gone. A paid '
              + 'lead who finds a stale price on your other listings does not come in. '
              + '[Inventory sync](/facebook-marketplace-inventory-sync/) is the part of this that '
              + 'software does well.',
          },
          {
            title: 'Photos',
            body:
              'Shoppers on a listing site see your car beside every competitor’s. Clean, complete '
              + 'photos are the cheapest way to win that comparison, whether you reshoot or use an '
              + '[AI car photo editor](/ai-car-photo-editor/).',
          },
          {
            title: 'Price and fees',
            body:
              'Check your price against the live comparables a shopper sees, with your dealer fees '
              + 'included, since that is the price CarGurus said its deal ratings would use. The '
              + 'method is in '
              + '[how to price used cars](@how-to-price-used-cars-competitively).',
          },
          {
            title: 'Reply speed',
            body:
              'Name one owner per shift for every inbox and measure minutes to first reply. The '
              + 'standard is in our '
              + '[response time guide](/guide/marketplace-response-time-for-car-dealers/), and the '
              + 'follow-up sequence is in '
              + '[car sales follow-up templates](@car-sales-follow-up-templates).',
          },
          {
            title: 'Tracking',
            body:
              'Add a source field to every sold record and fill it in at delivery. Without it, the '
              + 'worksheet above is guesswork, and so is every renewal decision.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'Are paid ads a better buy than paid leads?',
        a: [
          'They are a different purchase. With ads, you pay to bring shoppers to your own listings '
          + 'and forms, so the contact that results was never sold to another store. With leads, you '
          + 'pay someone else for a contact they captured. Our page on '
          + '[Meta ads for car dealers](/meta-ads-for-car-dealers/) covers that route, and '
          + '[when to boost a Marketplace listing](@boost-facebook-marketplace-car-listing) covers '
          + 'the smallest version of it. The same worksheet applies either way: total spend divided '
          + 'by cars sold.',
        ],
      },
      {
        type: 'callout',
        title: 'Where AutoLander stands on this',
        body:
          'AutoLander does not sell leads and has no part in buyer messages. It is a desktop app for '
          + 'Windows, macOS and Linux that posts your inventory to Facebook Marketplace from your own '
          + 'Facebook profile on Auto-Pilot, keeps prices in step with your inventory, and removes sold units. The '
          + 'conversations that follow arrive in your own inbox, and your team answers them. Nobody '
          + 'resells those contacts, though the buyer is usually talking to other sellers as well, '
          + 'and no listing tool can promise a number of leads or that Meta will never restrict an '
          + 'account. On the Dealer Plan, its post-to-sale attribution shows which posted units '
          + 'sold, which is a starting list to check against your sold log. It cannot tell you '
          + 'which buyer came from Marketplace, so the cars-sold line still comes from your own '
          + 'records. [Plans start at $39 a month](/facebook-marketplace-auto-poster-pricing/), '
          + 'so put the [Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) '
          + 'through the same cost-per-sale math as any vendor.',
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[CarGurus dealer blog: fee transparency update](https://dealers.cargurus.com/blog/fee-transparency-update)',
          '[CDG News: report on CarGurus all-in pricing for deal ratings](https://news.dealershipguy.com/p/cargurus-updates-imv-deal-rating-with-all-in-pricing)',
          '[NIADA: report on the Cars.com free plan for independent dealers](https://niada.com/dashboard/cars-com-launches-free-self-service-listing-package-for-independent-dealers/)',
          '[Craigslist: posting fees](https://www.craigslist.org/about/help/posting_fees)',
          '[FTC press release: warning letters to 97 auto dealership groups](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-warns-97-auto-dealership-groups-about-deceptive-pricing)',
          '[FTC: Automobile Industry Pricing Transparency FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs)',
        ],
      },
    ],
    faq: [
      ['Is it worth it to buy car leads?',
        'It can be, for a store that already answers fast, has open selling capacity and tracks '
        + 'sales by source. Judge it by cost per sale over a full month with your own numbers. If '
        + 'you cannot yet say what your free channels cost per sale, fix that first.'],
      ['What are the best car sales leads to buy?',
        'The best car sales leads, paid or free, come from shoppers who chose a specific vehicle of '
        + 'yours, such as a contact from a listing site about a car in your inventory. Leads where '
        + 'a vendor chose the dealer for the shopper are a step colder. Whatever the type, a fresh '
        + 'lead sold to one store is worth more than an old one sold to several.'],
      ['What is a third-party car lead?',
        'A third-party car lead is a shopper’s contact details collected by a company other than '
        + 'your dealership, on its own website or ads, and then sold or delivered to you. Listing '
        + 'sites, lead aggregators and credit-application sites are the usual sources.'],
      ['How much do car buyer leads cost?',
        'Prices vary by vendor, lead type, exclusivity and market, and we have no verified market '
        + 'average to quote. Get the per-lead or package price in writing, then work out your cost '
        + 'per sale. One published figure for context: Craigslist lists $5 per dealer vehicle post '
        + 'in the US as of December 2026, and that buys an ad, with no lead promised.'],
      ['Who is selling car leads to dealers?',
        'Four kinds of companies, one for each kind of paid lead: vehicle listing sites, where the '
        + 'lead is a shopper contacting you about your own listing; lead aggregators, which collect '
        + 'inquiries on their own sites and resell them; finance lead providers, which sell credit '
        + 'applications; and pay-per-listing classifieds, where you pay for the ad and any reply is '
        + 'yours. Before you buy from any company selling car leads, send the vendor questions above.'],
      ['Should an individual salesperson buy leads?',
        'Usually not. One salesperson has little leverage on price or terms and may not be allowed '
        + 'to buy leads under store policy. A customer list, referrals and a Marketplace presence '
        + 'are where [car leads for salespeople](@car-leads-for-salespeople) usually start.'],
    ],
    cta: {
      heading: 'Before you buy a lead, fill the free channel',
      sub:
        'AutoLander posts your inventory to Facebook Marketplace from your own profile, keeps prices '
        + 'current and removes sold units. Your team answers every buyer.',
    },
  },
];
