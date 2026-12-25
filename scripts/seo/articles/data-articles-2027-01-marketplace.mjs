// Marketplace silo, January 2027 batch. Five long-form articles one level above the listing
// mechanics the silo already covers: the rules (who may post vehicles, and under what terms), the
// account (what to do when a profile loses Marketplace access), and the individual salesperson.
//
// Pure data per the article-system.mjs contract: no imports, string literals only.
// House style for this batch: no em dashes or en dashes, no "not X. It is Y." cadence.
// Fact discipline (fact-checked against the live sources on December 14, 2026): every statement
// about Meta, the FTC or a state agency is on a page that was opened that day and is linked, or is
// already stated on a live AutoLander page. At most eight external sources per article, each
// linked inline once and listed under Sources. No forum threads are cited or paraphrased.
// Known traps, do not reintroduce:
//   - facebook.com/help/1968285150185577 is "Who can use Facebook Marketplace". It does NOT say
//     Marketplace is "intended for consumers" or that businesses may be blocked. The business
//     restriction in the Commerce Policies is scoped to the EEA, the Philippines and India.
//   - facebook.com/help/326913291370580 (and its business/help twin) is gone. The 2023 Page change
//     is sourced to KPRC's report of Meta's notice.
//   - facebook.com/help/811082570742714 (listing limits) tells US visitors it does not apply to
//     their region. No monthly number is presented as applying to US dealers.
// Verbatim Meta quotes are limited to two short sentences checked character for character: the
// "exploring" sentence (article 1) and the ProMode sentence (article 3).
// Product honesty: AutoLander has no inbox feature, cannot restore or guarantee Marketplace access,
// makes no listing-renewal claim here, and personal-profile posting by a dealer is a gray area.

export const ARTICLES = [

  // ---------------------------------------------------------------------------
  // 1. /guide/facebook-marketplace-rules-for-car-dealers/
  // ---------------------------------------------------------------------------
  {
    slug: 'facebook-marketplace-rules-for-car-dealers',
    silo: 'marketplace',
    anchor: 'Facebook Marketplace rules for car dealers: who can post vehicles in 2027',
    crumb: 'Dealer rules',
    primaryKeyword: 'can car dealers post on facebook marketplace',
    secondaryKeywords: [
      'facebook marketplace rules for car dealers',
      'can a dealership post on facebook marketplace',
      'facebook marketplace dealer rules 2027',
      'facebook marketplace vehicle listing rules',
    ],
    alsoRelated: ['facebook-seller-app-for-car-dealers'],
    augmentKeys: ['safety'],
    title: 'Can Car Dealers Post on Facebook Marketplace? 2027 Rules',
    description:
      'Can car dealers post on Facebook Marketplace? What Meta’s own pages say as of December '
      + '2026: profiles, Pages, paid ads, removals, the two-year rule and price rules.',
    eyebrow: 'Marketplace rules for dealers',
    h1: 'Can car dealers post on Facebook Marketplace? The rules going into 2027',
    tldr:
      'Yes, car dealers post on Facebook Marketplace, and as of December 2026 the free route is a '
      + 'real person’s own profile, because Meta stopped supporting vehicle listings from '
      + 'dealership Pages in January 2023. Meta’s Commerce Policies say Marketplace is intended for '
      + 'consumer-to-consumer sales and spell out business restrictions only for the European '
      + 'Economic Area, the Philippines and India. That leaves a US dealer posting from a personal '
      + 'profile in a gray area, and nobody can promise the access. The paid route is Automotive '
      + 'Inventory Ads. FTC staff price guidance covers social media ads, and state rules such as '
      + 'California’s CARS Act may reach a listing.',
    sections: [
      {
        type: 'prose',
        paras: [
          'Dealers argue about this constantly: are dealership cars on a personal Facebook profile '
          + 'allowed, banned, or something in between?',
          'This page sets out what Meta and regulators had published as of December 2026, with a '
          + 'link to each source, and lists the open questions at the end. The stakes are large: '
          + 'about 44 million vehicles are listed on Marketplace worldwide every month, according to '
          + 'a [July 2026 post by the head of '
          + 'Facebook](https://about.fb.com/news/2026/07/connecting-real-people-on-facebook/).',
        ],
      },
      {
        type: 'qa',
        q: 'Can car dealers post on Facebook Marketplace in 2027?',
        a: [
          'In practice, yes. Dealers and their salespeople list vehicles on Marketplace every day, '
          + 'and each listing is created from a real person’s Facebook profile: the owner, the '
          + 'internet manager or a salesperson. That has been the free route since January 30, '
          + '2023, when Meta stopped supporting vehicle listings created from business Pages. [KPRC '
          + 'Houston](https://www.click2houston.com/news/local/2022/12/28/facebook-marketplace-is-changing-meta-is-ending-vehicle-home-listings-from-facebook-business-pages/), '
          + 'relaying Meta’s notice in December 2022, listed the affected vehicle markets as the US, '
          + 'Canada, France, the UK, Mexico, Brazil, Indonesia, Germany and Australia. It reported '
          + 'Meta as saying free person-to-person listings would remain and could be created from a '
          + 'personal profile.',
          'On paper the answer is narrower. Meta’s [Commerce '
          + 'Policies](https://www.facebook.com/policies_center/commerce) say Marketplace is intended '
          + 'for consumer-to-consumer sales and give a US dealer neither a permission nor an '
          + 'explicit ban. That is the gray area: a practice in wide daily use that Meta’s published '
          + 'pages do not promise, and it had not changed as of December 2026. Our [Facebook '
          + 'Marketplace for car dealers](/facebook-marketplace-for-car-dealers/) page covers the '
          + 'dealer side of the channel.',
        ],
      },
      {
        type: 'qa',
        q: 'What does Meta’s Commerce Policies page say Marketplace is for?',
        a: [
          'The page states that Facebook Marketplace is intended for consumer-to-consumer sales. '
          + 'The next sentence says businesses, and individuals acting commercially, in the European '
          + 'Economic Area, the Philippines and India may face restrictions if they try to sell '
          + 'there, including suspension of Marketplace access and removal of their listings. It '
          + 'names no such restriction for the United States. It also says that breaking the '
          + 'policies can lead to removed listings and suspended access to commerce features.',
          'What the page leaves out matters to a dealer. As of December 2026 it had no '
          + 'vehicle-specific listing rules beyond a clause on certain parts and accessories. It '
          + 'bars misleading offers in general terms and does not mention price accuracy or '
          + 'duplicate listings by name.',
        ],
      },
      {
        type: 'qa',
        q: 'What happened to dealership Page listings and partner inventory feeds?',
        a: [
          'Both are closed as free routes. Page-created vehicle listings ended on January 30, 2023, '
          + 'and no reversal had been announced as of December 2026. Meta’s original notice has '
          + 'since been taken offline.',
          'The older arrangement, where an inventory vendor fed a store’s cars into Marketplace as '
          + 'partner listings, is gone as well. Its end date is among the open questions below.',
          'Search engines still show snippets from old Meta Business Help pages about listing '
          + 'dealership inventory on Marketplace. Those pages returned Page Not Found in December '
          + '2026, so treat the snippets as history. Our guide to [posting a car as a '
          + 'dealer](@post-a-car-on-facebook-marketplace-dealer) covers the profile-based flow.',
        ],
      },
      {
        type: 'table',
        h2: 'Which routes are open to a dealer today?',
        intro:
          'As of December 2026. Open means a store can use the route this week, which is different '
          + 'from a route Meta has promised to keep open.',
        head: ['Route', 'Status', 'Cost', 'What it allows', 'What to know'],
        rows: [
          [
            'A real person’s own main profile',
            'Open, and a gray area',
            'Free to list',
            'Vehicle listings created and managed by that person, with buyers messaging that '
            + 'profile',
            'Intended for consumer-to-consumer sales, per Meta, with no explicit permission for US '
            + 'business sellers. Limits and access belong to the account.',
          ],
          [
            'Automotive Inventory Ads',
            'Open',
            'Your ad budget',
            'Paid ads built from a vehicle catalog and run through Meta’s ads tools',
            'An advertising product with its own setup and rules.',
          ],
          [
            'Dealership Page vehicle listings',
            'Closed',
            'Not available',
            'Nothing today',
            'Ended January 30, 2023 in the US and eight other markets.',
          ],
          [
            'Partner inventory feed listings',
            'Closed',
            'Not available',
            'Nothing today',
            'Ended earlier. End date unconfirmed.',
          ],
        ],
        note: 'Meta changes Marketplace products without notice. Check what your own account shows.',
      },
      {
        type: 'qa',
        q: 'What do Automotive Inventory Ads allow that a free listing does not?',
        a: [
          'A free listing is a post a shopper finds while browsing Marketplace, and the '
          + 'conversation lands in that person’s Messenger. Automotive Inventory Ads are paid '
          + 'placements built from a vehicle catalog and bought in Meta’s ads tools. As of December '
          + '2026, Meta’s Business Help Center lists Facebook Marketplace among their placements '
          + 'and describes four setup steps: build a vehicle catalog, install the Meta Pixel or '
          + 'mobile SDK, connect the two, and create the ad in Ads Manager. Those setup pages name '
          + 'no minimum budget.',
          'Our service for [Meta ads and AI commercials for car '
          + 'dealers](/meta-ads-for-car-dealers/) is separate from the posting app, and the posting '
          + 'app’s inventory sync is not an ads catalog.',
        ],
      },
      {
        type: 'bullets',
        h2: 'Which listing rules get vehicle listings removed?',
        intro:
          'Meta does not publish a full list for vehicles. These are the causes our guides '
          + 'document. The fix for each, and how to request a review of a listing removed by '
          + 'mistake, is in our guide to [why Facebook Marketplace removes car '
          + 'listings](@facebook-marketplace-car-listing-removed). When the whole account loses '
          + 'access the steps are different, and our guide to a [restricted Marketplace '
          + 'account](@facebook-marketplace-account-restricted-dealers) covers them.',
        items: [
          'A placeholder or unreal price, such as $1 or $1,234. Post the real advertised price.',
          'Two live listings for one vehicle. Two salespeople posting the same stock number create '
          + 'a duplicate without meaning to.',
          'The wrong category or vehicle type, such as an RV posted as a car.',
          'Description language that reads as a scheme: guarantee claims, giveaway framing, contact '
          + 'details wedged into every line.',
          'Photos that look like spam: promo frames, heavy text overlays, one image reused across '
          + 'listings.',
          'Account-level signals, mostly a new or suddenly busy profile posting in bursts.',
        ],
      },
      {
        type: 'qa',
        q: 'How many vehicles can one profile list?',
        a: [
          'Meta publishes no number that a US dealer can plan around. Its Help Center has an '
          + 'article called [Facebook Marketplace listing '
          + 'limits](https://www.facebook.com/help/811082570742714), but opened from the US in '
          + 'December 2026 it says only that it does not apply to the visitor’s region. Figures '
          + 'quoted online, usually five new vehicle listings and 20 listings in total per calendar '
          + 'month, are attributed to that article and are not a published US rule. What an account '
          + 'can publish varies and changes without notice, so go by what your own account shows.',
          'No software changes whatever ceiling your account has. A posting tool still works inside '
          + 'what the account is allowed. Our guide to [Facebook Marketplace car listing '
          + 'limits](@facebook-marketplace-car-listing-limits) covers what hitting a limit looks '
          + 'like.',
        ],
      },
      {
        type: 'qa',
        q: 'Is Facebook deleting old Marketplace listings? The two-year rule and the August 30 date',
        a: [
          'The rule is confirmed and the date is not. Meta’s Help Center page on [how long '
          + 'Marketplace listings stay active](https://www.facebook.com/help/976748741431731) says '
          + 'that listings inactive for two years or more may be deleted, and that renewing a listing '
          + 'or editing any part of it resets the two-year clock. Deleted listing details cannot be '
          + 'recovered, and the page points sellers to Download Your Information if they want a copy '
          + 'first. It gives no start date and does not mention advance notice.',
          'The date came from somewhere else. A social media post in late July 2026 said deletions '
          + 'would begin on August 30, 2026, and vendor blogs repeated it. Meta’s Help Center does '
          + 'not give that date. Treat it as unverified.',
          'For a dealer the exposure is narrow: old listings on a long-serving profile. If that '
          + 'history matters, export it. If a very old listing is still a real car on the lot, '
          + '[renew it](@renew-facebook-marketplace-car-listings) or edit it.',
        ],
      },
      {
        type: 'qa',
        q: 'What changes for dealers in January 2027?',
        a: [
          'One dated change lands in January 2027. As of December 2026, Meta’s Help Center says '
          + '[additional Facebook '
          + 'profiles](https://www.facebook.com/help/967154637433480) can no longer be created and '
          + 'will be permanently deleted after January 15, 2027, and that the main profile is not '
          + 'affected. An additional profile is a second profile under the same login. Anyone '
          + 'posting inventory from one should move to their main profile before that date and '
          + 'should not count on its listings or conversations surviving.',
        ],
      },
      {
        type: 'qa',
        q: 'Is Meta going to let dealerships list on Marketplace again?',
        a: [
          'Meta has said one thing, and it is short. In the same July 24, 2026 post that gave the 44 '
          + 'million figure, the head of Facebook wrote: “we’re exploring the ability for small '
          + 'businesses to list on Marketplace.” That is the whole statement. The sentence gives no '
          + 'timeline and says nothing about whether vehicles or dealers would be included.',
          'As of December 2026 there is nothing in it to plan around: no date, no markets, no '
          + 'categories and no cost.',
        ],
      },
      {
        type: 'qa',
        q: 'Which rules outside Facebook apply to a dealer’s Marketplace listing?',
        a: [
          'Meta’s rules decide whether a listing stays up. Advertising law is separate. Two items '
          + 'were confirmed from agency pages as of December 2026. Neither summary is legal advice, '
          + 'so read the source and ask your own counsel.',
          'The first is federal. On September 15, 2026, FTC staff published [Automobile Industry '
          + 'Pricing Transparency FAQs](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs). '
          + 'They cover prices shown on dealership and third-party websites and social media, and in '
          + 'phone calls and text messages with a dealer’s staff. Marketplace is not named, and '
          + 'social media is. Staff say the advertised price must include any mandatory fee, '
          + 'including the full document fee any consumer would have to pay, and that only charges '
          + 'a government requires the consumer to pay may be left out. A price built around a '
          + 'rebate that only some buyers can get is out, advertising a car that is no longer '
          + 'available to draw shoppers in is prohibited, and for used cars staff say buyers '
          + 'reasonably expect the photo to show the exact car. The document gives the views of FTC '
          + 'staff and says it does not bind the public or the Commission.',
          'The second is California’s CARS Act (SB 766), in effect since October 1, 2026. The '
          + '[California DMV’s summary](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/) '
          + 'says it covers licensed dealers selling or leasing new and used light-duty vehicles, '
          + 'and that the total price must appear in any ad for a specific vehicle and in the first '
          + 'email, text, document or form that mentions the vehicle or financing. The summary does '
          + 'not mention Marketplace or Messenger. Ask your counsel whether a first Messenger reply '
          + 'about a specific car counts; the cautious practice is to put the total price in it.',
          'Other states have their own dealer advertising rules, so check with your state’s dealer '
          + 'board or motor vehicle commission. Price drift is the practical risk: in our [Facebook '
          + 'Marketplace Used-Car Report 2026](/facebook-marketplace-used-car-report-2026/), which '
          + 'covers dealer listings posted through AutoLander as of August 2026, 22.6% of listings '
          + 'changed price after going live.',
        ],
      },
      {
        type: 'callout',
        title: 'Where AutoLander fits',
        body:
          'AutoLander is a desktop app for Windows, macOS and Linux that posts a store’s or a '
          + 'salesperson’s inventory to Facebook Marketplace from that person’s own profile, on '
          + 'their own computer. It builds each listing from your inventory feed, so the price and '
          + 'mileage come from that feed, updates price changes and removes sold units. It changes '
          + 'none of the rules on this page. Meta’s Terms prohibit automated access without prior '
          + 'permission, as our [automation policy guide](/guide/facebook-marketplace-automation/) '
          + 'sets out, so automating a personal profile carries risk with any tool, ours included. '
          + 'AutoLander is not a Meta program, it cannot raise a listing limit or restore access, '
          + 'and no tool can promise an account stays in good standing. See what the [Facebook '
          + 'Marketplace auto poster](/facebook-marketplace-auto-poster/) does, what it '
          + '[costs](/facebook-marketplace-auto-poster-pricing/), and the [account safety '
          + 'page](/safest-facebook-marketplace-auto-poster/) before you decide.',
      },
      {
        type: 'bullets',
        h2: 'What is still unknown',
        intro: 'As of December 2026, none of these has a confirmed answer from Meta or a regulator.',
        items: [
          'Whether and when small businesses will be allowed to list on Marketplace, and whether '
          + 'vehicles would be included.',
          'Whether the August 30, 2026 start date for deleting two-year-old listings was real.',
          'Where Meta draws the line for a US salesperson posting an employer’s inventory from a '
          + 'personal profile.',
          'Which regions the listing limits article applies to, and whether Meta will publish a US '
          + 'number.',
          'When the partner inventory feed ended. We could not open a Meta page that gives the '
          + 'date.',
          'Whether the AI listing tools Meta announced during 2026 work in the vehicle listing '
          + 'flow. Our [Seller app guide](@facebook-seller-app-for-car-dealers) tracks that.',
          'Whether any state has a rule written specifically for a salesperson’s personal-profile '
          + 'listing. We found none, which is different from there being none.',
        ],
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[Meta Commerce Policies](https://www.facebook.com/policies_center/commerce)',
          '[Meta Help Center: Facebook Marketplace listing limits](https://www.facebook.com/help/811082570742714)',
          '[Meta Help Center: About additional Facebook profiles](https://www.facebook.com/help/967154637433480)',
          '[Meta Help Center: How long Facebook Marketplace listings stay active](https://www.facebook.com/help/976748741431731)',
          '[Meta Newsroom: Connecting Real People on Facebook (July 24, 2026)](https://about.fb.com/news/2026/07/connecting-real-people-on-facebook/)',
          '[FTC: Automobile Industry Pricing Transparency FAQs (September 15, 2026)](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs)',
          '[California DMV: California Combating Auto Retail Scams (CARS) Act](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/)',
          '[KPRC Click2Houston: Meta is ending vehicle and home listings from business Pages (December 28, 2022)](https://www.click2houston.com/news/local/2022/12/28/facebook-marketplace-is-changing-meta-is-ending-vehicle-home-listings-from-facebook-business-pages/)',
        ],
      },
    ],
    faq: [
      ['Can a dealership post on Facebook Marketplace from its business Page?',
        'Not as a free vehicle listing. Meta stopped supporting vehicle listings created from '
        + 'business Pages on January 30, 2023, in the US and eight other markets, and no reversal '
        + 'had been announced as of December 2026. A dealership’s cars reach Marketplace today '
        + 'through a real person’s profile or through paid Automotive Inventory Ads.'],
      ['Is it against Facebook’s rules for a dealer to post cars from a personal profile?',
        'Meta’s pages do not answer that in so many words. Its Commerce Policies say Marketplace is '
        + 'intended for consumer-to-consumer sales, and they spell out business restrictions only '
        + 'for the European Economic Area, the Philippines and India. For a US dealer it remains a '
        + 'gray area that no vendor can turn into an approval. The [safest auto '
        + 'poster](/safest-facebook-marketplace-auto-poster/) page explains what that means if you '
        + 'add software.'],
      ['Did the Facebook Marketplace dealer rules change for 2027?',
        'One dated change: Meta says additional profiles can no longer be created and will be '
        + 'permanently deleted after January 15, 2027, so listings belong on your main profile. '
        + 'No change to vehicle listing rules, Page posting, partner feeds or fees had been '
        + 'announced as of December 2026. Other 2026 items include the Seller app, Meta’s '
        + 'statement that it is exploring listings for small businesses, and the free Facebook '
        + 'Verified badge; our [guide for car '
        + 'salespeople](@facebook-marketplace-for-car-salespeople) covers who can get it.'],
      ['How many cars can a dealer list on Facebook Marketplace?',
        'There is no published number for a US dealer. As of December 2026, Meta’s Help Center '
        + 'article on listing limits tells US visitors it does not apply to their region, and what '
        + 'an account can publish varies. Go by what your own account shows.'],
      ['Do car dealers have to pay to list on Facebook Marketplace?',
        'As of December 2026, Meta does not publish a fee for creating an ordinary Marketplace '
        + 'listing from a profile. Ads, including Automotive Inventory Ads, are paid, and '
        + 'third-party tools have their own prices.'],
      ['Will Facebook delete my old vehicle listings?',
        'It may, if they have been inactive for two years or more. That rule is on Meta’s Help '
        + 'Center, along with the note that renewing or editing a listing resets the clock. The '
        + 'August 30, 2026 start date repeated online is not on that page and remained unverified '
        + 'as of December 2026.'],
    ],
    cta: {
      heading: 'Less typing. The rules stay the same.',
      sub:
        'AutoLander posts your inventory to Facebook Marketplace from your own profile and computer, '
        + 'with prices and sold status taken from your feed. It cannot change Meta’s rules and does '
        + 'not claim to.',
    },
  },

  // ---------------------------------------------------------------------------
  // 2. /guide/facebook-marketplace-account-restricted-dealers/
  // ---------------------------------------------------------------------------
  {
    slug: 'facebook-marketplace-account-restricted-dealers',
    silo: 'marketplace',
    anchor: 'Facebook Marketplace account restricted: what dealers and salespeople should do',
    crumb: 'Account restricted',
    primaryKeyword: 'facebook marketplace account restricted',
    secondaryKeywords: [
      'marketplace access removed',
      'facebook marketplace banned car dealer',
      'facebook marketplace restricted how to fix',
      'request review facebook marketplace',
    ],
    alsoRelated: ['facebook-marketplace-rules-for-car-dealers', 'facebook-marketplace-for-car-salespeople'],
    augmentKeys: ['safety'],
    title: 'Facebook Marketplace Account Restricted? A Dealer’s Guide',
    description:
      'Facebook Marketplace account restricted? For dealers and salespeople: check Profile '
      + 'status, request a review once, what not to do, and how to keep selling.',
    eyebrow: 'Account problems',
    h1: 'Facebook Marketplace account restricted: what a dealer or salesperson should do',
    tldr:
      'If your Facebook Marketplace account is restricted, stop posting, open Profile status on '
      + 'your profile to see what Meta has done, request a review once where one is offered, and '
      + 'wait without opening or borrowing another account. A restricted account is different from '
      + 'one rejected listing and from a disabled Facebook account, and each has its own path. As '
      + 'of December 2026 Meta publishes no timeline for these reviews, and no tool can get the '
      + 'access back or guarantee it. While you wait, the store keeps selling through its other '
      + 'salespeople, its website, its Google Business Profile and its other listing channels.',
    sections: [
      {
        type: 'prose',
        paras: [
          'You open Marketplace to post the morning’s trades and Facebook says you no longer have '
          + 'access. For a salesperson that profile may be most of the month’s leads. For a small '
          + 'store it may be the only free channel that works.',
          'This guide is for the account-level problem. If one listing came down and everything '
          + 'else works, start with our guide to [why Facebook Marketplace removes car '
          + 'listings](@facebook-marketplace-car-listing-removed). Statements here about Meta’s '
          + 'rules come from its own Help Center and policy pages as they read in December 2026, '
          + 'and each is linked.',
        ],
      },
      {
        type: 'qa',
        q: 'What does a Facebook Marketplace account restriction mean?',
        a: [
          'It means the problem is attached to the profile, so every listing that hangs off it is '
          + 'affected. Three different situations get described with the same words, and the first '
          + 'job is working out which one you are in.',
          'A rejected or removed listing is one vehicle taken down, and the profile can still post. '
          + 'Restricted Marketplace access is the account-level version: the profile still works '
          + 'as a Facebook profile, but its use of Marketplace has been limited or suspended. A '
          + 'disabled account is the whole Facebook account, where you cannot use the profile at '
          + 'all.',
          'Meta’s Help Center has an article for the middle case, [what to do if your Marketplace '
          + 'access is restricted](https://www.facebook.com/help/972392066266648). It says Meta may '
          + 'limit or suspend Marketplace access when a seller breaks its Commerce Policies, and '
          + 'that it warns sellers close to a suspension that their access is at risk. '
          + 'Meta’s [Commerce Policies](https://www.facebook.com/policies_center/commerce) add that '
          + 'repeated violations can bring further action on the account. Neither page gives '
          + 'thresholds, strike counts or durations.',
        ],
      },
      {
        type: 'table',
        h2: 'Removed listing, restricted access or disabled account: which one is it?',
        intro:
          'Match what you see on screen to a row. Menu names are Meta’s, as of December 2026.',
        head: ['Situation', 'What you see', 'What still works', 'Where the review starts', 'The mistake to avoid'],
        rows: [
          [
            'One listing rejected or removed',
            'A notice about one vehicle listing, shown under Needs attention',
            'The profile, Marketplace and your other listings',
            'Profile status, then Marketplace, then See what happened or See issue, then Request '
            + 'review',
            'Reposting the same listing while the review is open',
          ],
          [
            'Marketplace access at risk, limited or suspended',
            'A warning that access is at risk, or a notice that the account cannot use Marketplace',
            'The Facebook profile itself. Check Messenger and any Page or ad account it manages',
            'Profile status, then Marketplace. For a first warning the app may show Fix it now, '
            + 'then Request review',
            'Opening or borrowing another account to keep posting',
          ],
          [
            'Facebook account disabled',
            'You cannot use the profile at all',
            'Nothing on that account',
            'The instructions Meta shows when you try to log in',
            'Paying a stranger who promises to recover it',
          ],
        ],
        note: 'Menu labels change. Go by what your own account shows.',
      },
      {
        type: 'qa',
        q: 'Why do car dealer accounts get restricted or banned on Facebook Marketplace?',
        a: [
          'As of December 2026 Meta does not publish its enforcement formula. It does publish '
          + 'reasons. Its Help Center page on [who can use Facebook '
          + 'Marketplace](https://www.facebook.com/help/1968285150185577) lists why access may be '
          + 'restricted: the person is not an adult, the account is new or inactive, the person is '
          + 'using an additional profile instead of the main one, the account went against the '
          + 'Terms of Service, the Commerce Policies or other policies, or the person is not logged '
          + 'in. The Commerce Policies say Marketplace is intended for consumer-to-consumer sales. '
          + 'And Meta’s [Terms of Service](https://www.facebook.com/legal/terms) prohibit accessing '
          + 'or collecting data from its products by automated means without prior permission.',
          'Past that, the evidence is practical. Our [automation policy '
          + 'guide](/guide/facebook-marketplace-automation/) lists the risks: automation without '
          + 'permission, going past the limits shown for the account, duplicate, misleading or '
          + 'spam-like listings, and unusual security events such as shared credentials. Our '
          + '[listing limits guide](@facebook-marketplace-car-listing-limits) adds a sudden jump in '
          + 'volume from a new or quiet profile.',
        ],
      },
      {
        type: 'steps',
        h2: 'What to do when Marketplace access is removed, in order',
        intro:
          'The menu names below come from Meta’s Help Center as of December 2026 and can change.',
        steps: [
          {
            title: 'Stop posting, and stop any tool',
            body:
              'Do not try to publish again to see if it was a glitch, and turn off any posting '
              + 'software, ours included.',
          },
          {
            title: 'Open Profile status',
            body:
              'Meta’s help article says to go to your profile, open the options menu, choose '
              + 'Profile status and select Marketplace under Extra features. That is where Meta '
              + 'shows your Marketplace status. Match it to the table above, note the rule cited '
              + 'and whether a review option appears, and take a dated screenshot.',
          },
          {
            title: 'Check what else the profile controls',
            body:
              'The profile that posts the inventory is often the one that manages the dealership '
              + 'Page, Business Manager and ad accounts, and our policy guide calls that cascade the '
              + 'real worst case. If this profile is the only admin, have the store add a second '
              + 'trusted admin while it still can.',
          },
          {
            title: 'Request a review once',
            body:
              'For a rejected listing, Meta’s article on [what to do if your listing is '
              + 'rejected](https://www.facebook.com/help/2193854224216494) gives the path: Profile '
              + 'status, Marketplace, then See what happened or See issue, pick the listing and '
              + 'choose Request review. Meta says it restores the listing if it made a mistake. The '
              + 'option is missing, the article says, after 180 days, once you have requested a '
              + 'review, or when none is offered for the rule involved. So you get one request. If '
              + 'Profile status offers a review of the restriction itself, the same applies. If '
              + 'there is a text box, keep it short and factual: who you are, and that the vehicles '
              + 'were real and offered at the listed price.',
          },
          {
            title: 'Remove a first warning if Meta offers it',
            body:
              'If this is the first time you have broken a rule, Meta says you may be able to '
              + 'remove the at-risk warning, depending on the rule. In the Facebook app, open '
              + 'Profile status, select Marketplace, then Fix it now and Request review. The '
              + 'listings behind the warning are not restored.',
          },
          {
            title: 'Complete any identity or age check carefully',
            body:
              'Meta’s who-can-use page says an adult wrongly blocked on age grounds can confirm '
              + 'their age in the Facebook app to regain access. If you are asked for any identity '
              + 'or age check, do it once, carefully, following the on-screen instructions.',
          },
          {
            title: 'Wait, and leave the account alone',
            body:
              'While a review is open, do not repost, do not retry and do not start another '
              + 'account. Move the store’s selling to the channels below.',
          },
          {
            title: 'Act on the outcome',
            body:
              'If access comes back, fix the cause you identified before you post again, and '
              + 'restart below your old pace. If the review is denied or never answered, see the '
              + 'last section.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'How long does a Facebook Marketplace review take?',
        a: [
          'There is no published number. As of December 2026, neither of Meta’s help articles '
          + 'gives a timeline for a Marketplace review. The only deadline Meta states runs the '
          + 'other way: a rejected listing can be sent for review for 180 days. Our removal guide '
          + 'reports that listing decisions commonly come back in hours to a few days and that '
          + 'some requests are never answered. Plan the month as if the answer will be slow.',
        ],
      },
      {
        type: 'bullets',
        h2: 'What should you not do while the account is restricted?',
        intro: 'Each of these can turn a restriction on one profile into a bigger loss.',
        items: [
          'Do not open a new Facebook account or switch to an additional profile to keep posting. '
          + 'Meta’s who-can-use page lists a new or inactive account, and use of an additional '
          + 'profile instead of the main one, among the reasons Marketplace access is restricted. '
          + 'As of December 2026 its Help Center also says [additional '
          + 'profiles](https://www.facebook.com/help/967154637433480) can no longer be created '
          + 'and will be permanently deleted after January 15, 2027. Our listing limits guide '
          + 'calls a second account ban evasion, and posting the same inventory from it creates '
          + 'duplicate listings.',
          'Do not buy a profile, including one sold as “aged.” You would be running the store’s '
          + 'inventory, buyer conversations and reputation through an account built on someone '
          + 'else’s identity, with a history you cannot see and a seller who may still be able to '
          + 'get back in.',
          'Do not borrow a colleague’s login. Shared credentials are on our policy guide’s list of '
          + 'risks, and the risk then sits on your colleague’s personal account, along with any '
          + 'Page or ad account they manage.',
          'Do not pay for account recovery. Nobody outside Meta can reinstate a profile.',
          'Do not delete the evidence. Leave rejected listings and notices where they are until '
          + 'the review is finished.',
        ],
      },
      {
        type: 'bullets',
        h2: 'How does the store keep selling while a profile is restricted?',
        intro:
          'A restriction stops one profile. The store keeps selling through its other people and '
          + 'channels.',
        items: [
          'Work the leads you already have. Meta’s help pages do not say whether Marketplace '
          + 'conversations stay reachable during a restriction, so check Messenger now. If the '
          + 'threads are there, give active buyers the store’s phone number and carry on by phone '
          + 'or text. Our [follow-up templates](@car-sales-follow-up-templates) help with wording.',
          'Colleagues keep posting their own assigned units at their usual pace. Do not move the '
          + 'restricted profile’s listings onto them.',
          'Lean on what the store owns: the website, the [Google Business '
          + 'Profile](@google-business-profile-for-car-dealers) and the CRM.',
          'Use the other listing channels. Our guides to [free places to advertise used '
          + 'cars](@free-places-to-advertise-used-cars) and [Facebook Marketplace vs '
          + 'Craigslist](@facebook-marketplace-vs-craigslist-for-selling-cars) cover where else '
          + 'local buyers look, and our guide to [free car sales leads](@free-car-sales-leads) '
          + 'covers sources that cost nothing.',
          'Consider paid ads through the store’s own Page and ad account, if those are in good '
          + 'standing and someone other than the restricted profile manages them. Our service for '
          + '[Meta ads for car dealers](/meta-ads-for-car-dealers/) is one way to run them.',
          'Tell the desk this week, while the plan can still change. The wider playbook is in '
          + '[how to get more car sales leads](/guide/car-sales-leads/).',
        ],
      },
      {
        type: 'bullets',
        variant: 'win',
        h2: 'Which habits lower the odds of a repeat?',
        intro:
          'None of these is a promise. Meta decides. These are the patterns our guides describe.',
        items: [
          'Post at a steady daily pace and raise it slowly. A burst from a quiet profile is the '
          + 'pattern our guides describe most often.',
          'Keep one live listing per vehicle across the whole store, and agree who posts which '
          + 'units.',
          'Use the real advertised price, the right category, photos of the actual car and a '
          + 'factual description. Our guide to [Facebook Marketplace rules for car '
          + 'dealers](@facebook-marketplace-rules-for-car-dealers) lists what gets listings removed.',
          'Take sold units down the day they sell.',
          'Keep logins private: one person, one main profile, their own devices.',
          'Read notices the day they arrive, and open Profile status after any rejected listing.',
          'Consider [Facebook '
          + 'Verified](https://about.fb.com/news/2026/07/introducing-facebook-verified/) on the '
          + 'posting profile: a free badge Meta announced on July 24, 2026 for individual accounts '
          + 'in good standing, earned with a short video selfie. Nothing Meta has published says '
          + 'it shields an account from review.',
        ],
      },
      {
        type: 'callout',
        title: 'What software can and cannot do here',
        body:
          'No software can get Marketplace access back, speed up a review or move a restricted '
          + 'profile’s listings somewhere else, and no tool can guarantee that an account keeps its '
          + 'access. That includes AutoLander. Meta’s Terms prohibit automated access without prior '
          + 'permission, and posting a dealer’s inventory from a personal profile is a gray area '
          + 'with any tool or with none. What AutoLander does is narrower: it is a desktop app for '
          + 'Windows, macOS and Linux that posts from your own Facebook session on your own '
          + 'computer, works through a queue you control, builds each listing from your inventory '
          + 'feed so the listing price matches the feed, and removes sold units. None of that is '
          + 'protection. Read the [account safety page](/safest-facebook-marketplace-auto-poster/) '
          + 'and what the [Facebook Marketplace auto poster](/facebook-marketplace-auto-poster/) '
          + 'does before you connect any tool.',
      },
      {
        type: 'qa',
        q: 'What if the review is denied, or never answered?',
        a: [
          'Then the profile may not get Marketplace back. As of December 2026, Meta’s help pages '
          + 'describe one review per rejected listing and no further appeal. Open Profile status '
          + 'again for any remaining option. We know of no legitimate way to force a second look, '
          + 'and we would be wary of anyone who sells one.',
          'What is left is the legitimate path: the store’s other people and other channels. '
          + 'Salespeople who post from their own main profiles in good standing keep doing so, and '
          + 'the website, the Google Business Profile, other listing sites and paid ads carry more '
          + 'of the load. A fresh profile for the same person is the thing to rule out, for the '
          + 'reasons in the list above.',
          'If you are the salesperson, tell your manager plainly what happened. A rep with strong '
          + 'follow-up and no Marketplace is worth more to the store than a rep with a borrowed '
          + 'login and a second restriction on the way. Our guide to [Facebook Marketplace for car '
          + 'salespeople](@facebook-marketplace-for-car-salespeople) covers how to set the channel '
          + 'up so one profile is never the whole plan.',
        ],
      },
      {
        type: 'bullets',
        h2: 'Sources',
        items: [
          '[Meta Help Center: What to do if your Facebook Marketplace access is restricted](https://www.facebook.com/help/972392066266648)',
          '[Meta Help Center: What to do if your Facebook Marketplace listing is rejected](https://www.facebook.com/help/2193854224216494)',
          '[Meta Help Center: Who can use Facebook Marketplace](https://www.facebook.com/help/1968285150185577)',
          '[Meta Help Center: About additional Facebook profiles](https://www.facebook.com/help/967154637433480)',
          '[Meta Commerce Policies](https://www.facebook.com/policies_center/commerce)',
          '[Meta Terms of Service](https://www.facebook.com/legal/terms)',
          '[Meta Newsroom: Introducing Facebook Verified (July 24, 2026)](https://about.fb.com/news/2026/07/introducing-facebook-verified/)',
        ],
      },
    ],
    faq: [
      ['Why did Facebook take away my Marketplace access?',
        'Meta does not publish its enforcement formula. Its Help Center says access can be limited '
        + 'or suspended for breaking the Commerce Policies, and lists other reasons such as a new '
        + 'or inactive account or use of an additional profile instead of the main one. Our guides '
        + 'add posting bursts, duplicate listings, prices that are not real and repeated '
        + 'rejections.'],
      ['How do I request a review on Facebook Marketplace?',
        'Go to your profile, open Profile status and select Marketplace. For a rejected listing, '
        + 'choose See what happened or See issue, pick the listing and select Request review. For a '
        + 'first warning, the Facebook app may show Fix it now, then Request review. Meta says the '
        + 'option disappears after 180 days or once you have used it, so request it once, then '
        + 'wait.'],
      ['Can I make a new Facebook account if my Marketplace access was removed?',
        'We do not recommend it. Meta lists a new or inactive account, and use of an additional '
        + 'profile, among the reasons Marketplace access is restricted, and says additional '
        + 'profiles will be permanently deleted after January 15, 2027. The same goes for a bought '
        + 'profile or a colleague’s login. The legitimate path is the review, then the store’s '
        + 'other channels.'],
      ['Is a Facebook Marketplace restriction permanent?',
        'As of December 2026 Meta does not publish durations. Our listing limits guide describes '
        + 'temporary loss of access that escalates with repeat offenses. Go by what Profile status '
        + 'shows.'],
      ['Am I shadowbanned or restricted?',
        'Open Profile status, then Marketplace: that is where Meta shows a restriction or a '
        + 'warning. If nothing is shown and your listings are live but quiet, the cause is usually '
        + 'ordinary: a stale listing, a placeholder price, or a buyer’s distance and price '
        + 'filters. Our guide to a [Facebook Marketplace listing not showing '
        + 'up](@facebook-marketplace-listing-not-showing-up) walks through the checks.'],
      ['Can a posting tool fix a restricted Facebook Marketplace account?',
        'No. No tool, AutoLander included, can restore access, appeal for you or guarantee an '
        + 'account. Plans and what they include are on the [pricing '
        + 'page](/facebook-marketplace-auto-poster-pricing/), and how the dealer side of the '
        + 'channel works is on [Facebook Marketplace for car '
        + 'dealers](/facebook-marketplace-for-car-dealers/).'],
    ],
    cta: {
      heading: 'Posting software, with the limits stated',
      sub:
        'AutoLander posts your inventory from your own Facebook session on your own computer, '
        + 'through a queue you control. It cannot restore or guarantee Marketplace access.',
    },
  },

  // ---------------------------------------------------------------------------
  // 3. /guide/facebook-marketplace-for-car-salespeople/
  // ---------------------------------------------------------------------------
  {
    slug: 'facebook-marketplace-for-car-salespeople',
    silo: 'marketplace',
    anchor: 'Facebook Marketplace for car salespeople: selling from your own profile',
    crumb: 'For salespeople',
    primaryKeyword: 'facebook marketplace for car salesman',
    secondaryKeywords: [
      'car salesman facebook marketplace',
      'selling cars on facebook marketplace as a salesperson',
      'facebook marketplace car salesperson personal profile',
      'can a car salesman post on facebook marketplace',
    ],
    alsoRelated: ['car-leads-for-salespeople', 'meta-muse-for-car-salesmen'],
    augmentKeys: ['salesLeads', 'sellMore'],
    title: 'Facebook Marketplace for Car Salespeople: 2027 Guide',
    description:
      'Facebook Marketplace for car salespeople: store permission, the ad rules to assume on a '
      + 'personal profile, a daily routine, and what tools cost one rep.',
    eyebrow: 'For the salesperson',
    h1: 'Facebook Marketplace for car salespeople: your own profile is the storefront',
    tldr:
      'A car salesperson can use Facebook Marketplace by listing the store’s vehicles from their '
      + 'own main profile, with the store’s permission, and answering every buyer themselves. '
      + 'That profile is the storefront: dealership Pages lost vehicle listings in 2023, and '
      + 'Meta’s free verification badge is only for individual people. It is also a gray area, '
      + 'because Meta’s Commerce Policies say Marketplace is intended for consumer-to-consumer '
      + 'sales, so nobody can promise the access will last. Assume the store’s price and '
      + 'advertising rules apply to your listings, delete them the day you leave a store, and '
      + 'note that AutoLander’s plans for one rep start at $39 a month.',
    sections: [
      {
        type: 'prose',
        paras: [
          'Whether you searched “Facebook Marketplace for car salesman” or “can a car salesman '
          + 'post on Facebook Marketplace,” the short answer is the same. A salesperson can list '
          + 'the store’s cars from a personal profile if the store allows it, with no promise from '
          + 'Meta that the access lasts.',
          'The longer answer has conditions. The cars belong to the store, the listing is an '
          + 'advertisement, and the access belongs to Meta. Our guide to [car leads for '
          + 'salespeople](@car-leads-for-salespeople) covers where Marketplace sits among your '
          + 'other lead sources.',
        ],
      },
      {
        type: 'qa',
        q: 'Can a car salesman post on Facebook Marketplace?',
        a: [
          'Yes, from your own main profile, with caveats. Meta ended vehicle listings created from '
          + 'business Pages in January 2023, so the free vehicle listing runs through a real '
          + 'person’s account. Our guide to [Facebook Marketplace rules for car '
          + 'dealers](@facebook-marketplace-rules-for-car-dealers) has the dates and sources.',
          'The caveat is Meta’s stated purpose. Its [Commerce '
          + 'Policies](https://www.facebook.com/policies_center/commerce) say Marketplace is intended '
          + 'for consumer-to-consumer sales, and the business restrictions that page spells out are '
          + 'for the European Economic Area, the Philippines and India. A US salesperson posting an '
          + 'employer’s inventory sits in the gap: widely done, promised nowhere. The profile is '
          + 'yours and so is the risk, and no manager or software vendor can guarantee the account.',
          'Use your main profile. As of December 2026, Meta’s Help Center says [additional '
          + 'profiles](https://www.facebook.com/help/967154637433480) can no longer be created and '
          + 'will be permanently deleted after January 15, 2027. If you have been selling from a '
          + 'second profile under the same login, move before that date.',
        ],
      },
      {
        type: 'steps',
        h2: 'Get the store’s permission and read its policy first',
        intro:
          'You are advertising someone else’s inventory under your own name. Five questions, '
          + 'answered in writing, prevent most of the arguments that come later.',
        steps: [
          {
            title: 'May I post at all?',
            body:
              'Some stores encourage it, some limit it to certain people, and some keep Marketplace '
              + 'posting with one person such as the internet manager. Ask your manager and get the '
              + 'answer in an email.',
          },
          {
            title: 'Which units, at which price?',
            body:
              'The safe answer is the store’s current advertised price, the same one on the '
              + 'website.',
          },
          {
            title: 'Who gets the lead?',
            body:
              'If a buyer messages you about a car, is that your customer, or does it go to whoever '
              + 'is up next? Who logs it in the CRM? Settle it before the first deal.',
          },
          {
            title: 'What has to be in the listing?',
            body:
              'Store name, address, required disclosures, how fees are shown. If the store or your '
              + 'state requires specific wording, use it exactly.',
          },
          {
            title: 'Who else is posting what?',
            body:
              'Two salespeople listing the same stock number create duplicates, a common reason car '
              + 'listings get removed. Split by stock number so each unit has one owner, and write '
              + 'the split down.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'Which advertising rules follow you onto a personal profile?',
        a: [
          'Assume all of the ones that apply to the store’s ads do. As of December 2026, the agency '
          + 'pages cited here do not address a salesperson’s personal profile specifically, and '
          + 'none exempts it. None of this is legal advice, and your store’s counsel or compliance '
          + 'contact has the final word.',
          'Federal first. On September 15, 2026, FTC staff published [pricing transparency FAQs for '
          + 'the auto industry](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs) '
          + 'covering prices shown on social media and third-party websites and in phone calls and '
          + 'text messages with a dealer’s staff. Staff say the advertised price has to include any '
          + 'mandatory fee, the full document fee included, with only charges a government '
          + 'requires the consumer to pay left out. A price that depends on a rebate only some '
          + 'buyers get is out, advertising a car that is no longer available to draw people in is '
          + 'prohibited, and for used cars buyers reasonably expect the photo to show the exact '
          + 'car. The FAQs are staff views, say they are not binding, and do not name Facebook '
          + 'Marketplace or Messenger.',
          'Three state rules show the range. California’s CARS Act took effect October 1, 2026, '
          + 'and the [California DMV’s '
          + 'summary](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/) '
          + 'says that, for licensed dealers, the total price must appear in any ad for a specific '
          + 'vehicle and in the first email, text, document or form that mentions it. The summary '
          + 'does not mention Marketplace or Messenger, so ask your store’s counsel whether a first '
          + 'Messenger reply counts; the cautious practice is to put the total price in it. '
          + 'Virginia’s [Motor Vehicle Dealer Board](https://mvdb.virginia.gov/advertising/) counts '
          + 'internet ads as advertisements and requires a processing fee that is not in the '
          + 'advertised price to be clearly and conspicuously disclosed, though FTC staff say state '
          + 'document-fee rules do not change their position that the advertised price must '
          + 'include every dealer-required charge. '
          + '[Maryland’s dealer advertising '
          + 'regulation](https://regs.maryland.gov/us/md/exec/comar/11.12.01.14) requires ads for '
          + 'new and used vehicles to identify the dealership clearly by the corporate or trade '
          + 'name on its license application.',
          'None of these state pages mentions social media or a salesperson’s personal account. '
          + 'Name the store in every description, and for any other state check with the dealer '
          + 'board or motor vehicle commission.',
        ],
      },
      {
        type: 'table',
        h2: 'Whose rules apply to one Marketplace listing?',
        intro: 'Four sets of rules can sit on a car a salesperson posts.',
        head: ['Whose rules', 'What they decide', 'What it means for your listing'],
        rows: [
          [
            'Meta',
            'Whether the listing and the account stay up',
            'Real vehicle, real price, right category, one listing per unit, posted from your '
            + 'main profile. Access is never guaranteed.',
          ],
          [
            'FTC staff guidance (September 2026)',
            'How the price and the vehicle are represented, including on social media and in texts',
            'Price includes mandatory fees such as the doc fee. Take sold cars down; advertising '
            + 'an unavailable car to draw shoppers in is prohibited. Photos of the actual used car.',
          ],
          [
            'Your state',
            'Dealer advertising and licensing rules, which vary',
            'Check with your state dealer board. California: total price in the ad and, per the '
            + 'DMV summary, in the first written communication. Maryland: the licensed dealership '
            + 'name in the ad.',
          ],
          [
            'Your store',
            'Whether you may post, which units, which price, who gets the lead',
            'Get it in writing before the first post.',
          ],
        ],
        note: 'A summary of what each source had published as of December 2026. Not legal advice.',
      },
      {
        type: 'qa',
        q: 'What should a salesperson post, and how many?',
        a: [
          'Post the cars you can show and sell this week, at the store’s advertised price, one '
          + 'listing per vehicle. Start with a few and add a few a day. A profile that has never '
          + 'sold anything and suddenly lists thirty cars in an evening is the pattern our guides '
          + 'most often connect with holds and restrictions.',
          'There is no published number to aim for. Meta’s Help Center has an article called '
          + '[Facebook Marketplace listing limits](https://www.facebook.com/help/811082570742714), '
          + 'but opened from the US in December 2026 it says only that it does not apply to the '
          + 'visitor’s region. Figures quoted online, usually five new vehicle listings and 20 '
          + 'listings a month, are attributed to that article and are not a published US rule. Go '
          + 'by what your own account shows, and read our guide to [Facebook Marketplace car '
          + 'listing limits](@facebook-marketplace-car-listing-limits) before you set a pace.',
          'Use real photos of the actual unit; our guide on [how to take pictures of a car to '
          + 'sell](@how-to-take-pictures-of-a-car-to-sell) has the shot list. Our [Facebook '
          + 'Marketplace Used-Car Report 2026](/facebook-marketplace-used-car-report-2026/), which '
          + 'covers dealer listings posted through AutoLander, found a median asking price of '
          + '$28,295 as of August 2026.',
        ],
      },
      {
        type: 'steps',
        h2: 'A daily routine that fits around the floor',
        intro: 'Consistency matters more than volume.',
        steps: [
          {
            title: 'Before the first up: sold and price check',
            body:
              'Compare your live listings with the store’s inventory. Anything that sold yesterday '
              + 'comes down now ([how to mark a car as sold](@mark-car-sold-on-facebook-marketplace)), '
              + 'and any price the desk changed gets changed on the listing.',
          },
          {
            title: 'Morning: post the new units',
            body:
              'Add today’s few, spaced out, starting with fresh trades. Fill every field; our guide '
              + 'on [how to post a car as a dealer](@post-a-car-on-facebook-marketplace-dealer) '
              + 'walks through them.',
          },
          {
            title: 'All day: answer messages',
            body:
              'Give the answer first, then offer two appointment times. Minutes matter more than '
              + 'polish; see [why the first reply wins the '
              + 'appointment](/guide/marketplace-response-time-for-car-dealers/).',
          },
          {
            title: 'Afternoon: log and follow up',
            body:
              'Put every real conversation into the CRM the way your store wants it. Messages on a '
              + 'personal profile do not log themselves in a CRM, so this part is manual. Buyers who '
              + 'went quiet get one useful follow-up; our [follow-up '
              + 'templates](@car-sales-follow-up-templates) have wording.',
          },
          {
            title: 'Once a week: tidy',
            body:
              '[Renew listings](@renew-facebook-marketplace-car-listings) that have aged where '
              + 'Facebook offers it, check that nothing is duplicated with a colleague, and read any '
              + 'notice from Facebook the day it arrives.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'Why should you answer Marketplace messages yourself?',
        a: [
          'Because the conversation is the part of this channel that is yours. A buyer who messages '
          + 'a person and hears back from that person within minutes is the advantage a '
          + 'salesperson’s profile has over a dealership ad. Our guide on [how to respond to '
          + 'Marketplace messages](@respond-to-facebook-marketplace-messages-dealer) covers what '
          + 'to say.',
          'There is a rules reason as well. The FTC staff guidance above covers prices in texts '
          + 'with a dealer’s staff, and the California DMV summary says a licensed dealer’s first '
          + 'written communication about a specific vehicle has to carry the total price. A reply '
          + 'you type yourself, about a listing you checked this morning, is one you can stand '
          + 'behind. Meta announced its own AI availability reply for Marketplace sellers in March '
          + '2026 and, as of December 2026, had not said whether it covers vehicle listings; our '
          + '[auto-reply guide](@facebook-marketplace-auto-reply-for-car-dealers) explains it. '
          + 'AutoLander is no part of that: it has no inbox feature and does not read, answer or '
          + 'forward buyer messages, for the reasons on [why we do not answer your '
          + 'buyers](/why-we-dont-answer-your-buyers/).',
        ],
      },
      {
        type: 'qa',
        q: 'What happens to your listings and conversations when you change stores?',
        a: [
          'The profile goes with you, because it is yours. The cars stay, because they are the '
          + 'store’s. No Meta page or agency source cited here addresses that split, so this is '
          + 'the practical reading, and your employment agreement and store policy outrank it.',
          'Listings first. The day you leave, delete every listing for the old store’s inventory. '
          + 'Do not mark them sold unless they sold. You can no longer sell those cars, and buyers '
          + 'will be messaging someone who cannot help them.',
          'Conversations are harder. The threads sit in your personal Messenger, and whether those '
          + 'customers are yours, the store’s or both is a matter for your pay plan, your agreement '
          + 'and your state’s law. Ask before you start, and when you leave, hand open deals to '
          + 'whoever the store names.',
          'At the new store, start again from permission, and start slowly. If the profile gets '
          + 'restricted along the way, our guide to a [restricted Marketplace '
          + 'account](@facebook-marketplace-account-restricted-dealers) covers what to do.',
        ],
      },
      {
        type: 'qa',
        q: 'Should a car salesperson get Facebook Verified?',
        a: [
          'It is free and optional, and it means giving Meta a video selfie. Consider it if it is '
          + 'offered on your account. Meta [announced Facebook Verified on July 24, '
          + '2026](https://about.fb.com/news/2026/07/introducing-facebook-verified/): a one-time '
          + 'check where you record a short video selfie that Meta matches to your profile photos. '
          + 'You have to be 18 or older with an account in good standing. The badge shows on '
          + 'Marketplace, Dating, Groups and your profile to start, in a phased rollout.',
          'The catch for salespeople is one line of the announcement: “It is not available for Pages '
          + 'or ProMode accounts.” We read ProMode as professional mode. If you switched your '
          + 'personal profile to professional mode to build a following, the badge as announced is '
          + 'closed to that profile, and the dealership’s Page cannot get it either.',
          'Meta says the badge does not mean Facebook endorses you or guarantees you are '
          + 'trustworthy. Its announcement does not say verification is required to sell and does '
          + 'not mention ranking or search placement.',
        ],
      },
      {
        type: 'table',
        h2: 'What does a posting tool cost a single rep?',
        intro:
          'We can only vouch for our own prices. These are AutoLander’s individual plans as '
          + 'published in December 2026, billed month to month, with annual billing optional.',
        head: ['Plan', 'Price per month', 'Posts per day', 'Includes'],
        rows: [
          ['Starter', '$39', 'Up to 5', 'Inventory sync, auto queue, standard AI descriptions, 25 welcome AI Studio credits'],
          ['Growth', '$59', 'Up to 10', 'Pro AI descriptions, priority syncing, 50 welcome AI Studio credits'],
          ['Pro', '$79', 'Up to 15', 'Concierge setup, dedicated support, 150 welcome AI Studio credits'],
        ],
        note:
          'Every plan starts with 5 free posts and no credit card. Daily allowances describe what '
          + 'the app will queue, never permission to exceed the limits your Facebook account shows.',
      },
      {
        type: 'callout',
        title: 'Where AutoLander fits for one salesperson',
        body:
          'Posting by hand is free and carries the lowest automation risk, and at ten to fifteen '
          + 'minutes a unit it is workable for a handful of cars. AutoLander is a desktop app '
          + '(Windows, macOS and Linux) that posts the units you choose to Facebook Marketplace '
          + 'from your own profile, through your own logged-in session on your own computer. It '
          + 'builds each listing from the store’s inventory feed (CarGurus, Cars.com, or a custom '
          + 'feed or export), updates price changes and removes sold units. It has no inbox '
          + 'feature, so every buyer conversation stays with you. Meta’s Terms prohibit automated '
          + 'access without prior permission, and posting a store’s inventory from a personal '
          + 'profile is a gray area with any tool or with none, so no tool, ours included, can '
          + 'guarantee your account. See how the [Facebook Marketplace auto '
          + 'poster](/facebook-marketplace-auto-poster/) works, compare it with [other '
          + 'tools](/compare/), and read the [account safety '
          + 'page](/safest-facebook-marketplace-auto-poster/) first.',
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
          '[Meta Commerce Policies](https://www.facebook.com/policies_center/commerce)',
          '[Meta Help Center: About additional Facebook profiles](https://www.facebook.com/help/967154637433480)',
          '[Meta Help Center: Facebook Marketplace listing limits](https://www.facebook.com/help/811082570742714)',
          '[Meta Newsroom: Introducing Facebook Verified (July 24, 2026)](https://about.fb.com/news/2026/07/introducing-facebook-verified/)',
          '[FTC: Automobile Industry Pricing Transparency FAQs (September 15, 2026)](https://www.ftc.gov/business-guidance/resources/automobile-industry-pricing-transparency-faqs)',
          '[California DMV: California Combating Auto Retail Scams (CARS) Act](https://www.dmv.ca.gov/portal/vehicle-registration/new-registration/registering-a-vehicle-purchased-from-a-dealer/california-combating-auto-retail-scams-act/)',
          '[Virginia Motor Vehicle Dealer Board: advertising](https://mvdb.virginia.gov/advertising/)',
          '[Code of Maryland Regulations 11.12.01.14: dealers’ advertising and trade practices](https://regs.maryland.gov/us/md/exec/comar/11.12.01.14)',
        ],
      },
    ],
    faq: [
      ['Can a car salesman post dealership cars on a personal Facebook profile?',
        'Yes, if the store allows it, and since dealership Pages lost vehicle listings in 2023 it '
        + 'is the free route. It is also a gray area: Meta’s Commerce Policies say Marketplace is '
        + 'intended for consumer-to-consumer sales and give US business sellers no explicit '
        + 'permission. Get your store’s permission first.'],
      ['Do I have to name the dealership in my Marketplace listing?',
        'Do it regardless. Some states require dealer ads to carry the licensed dealership name; '
        + 'Maryland’s regulation is one. No rule written specifically for a salesperson’s personal '
        + 'profile turned up, which is different from there being none. Your store’s policy may '
        + 'require it, and your state’s dealer board can tell you what its advertising rules say. '
        + 'This is not legal advice.'],
      ['How many cars should a salesperson post on Facebook Marketplace?',
        'Fewer than you want at first: a few a day, every day, one listing per vehicle. Meta '
        + 'publishes no number for US sellers, so the limit your own account shows is the one that '
        + 'counts. Our guide to [Facebook Marketplace car listing '
        + 'limits](@facebook-marketplace-car-listing-limits) has the detail.'],
      ['Should I make a second Facebook account for selling cars?',
        'No. As of December 2026, Meta’s Help Center says additional profiles can no longer be '
        + 'created and will be permanently deleted after January 15, 2027. Our listing limits '
        + 'guide warns that posting the same inventory from more than one account creates '
        + 'duplicates and reads as ban evasion. Sell from your one main profile.'],
      ['What does a Facebook Marketplace posting tool cost one salesperson?',
        'AutoLander’s individual plans are Starter at $39 a month for up to 5 posts a day, Growth '
        + 'at $59 for up to 10, and Pro at $79 for up to 15, each starting with 5 free posts and no '
        + 'credit card. The [pricing page](/facebook-marketplace-auto-poster-pricing/) has the '
        + 'details.'],
    ],
    cta: {
      heading: 'Your profile, your buyers, less typing',
      sub:
        'AutoLander posts the units you choose from your store’s feed to Facebook Marketplace, from '
        + 'your own profile and computer, from $39 a month with 5 free posts. You answer every buyer.',
    },
  },

  // ---------------------------------------------------------------------------
  // 4. /guide/connect-dealer-website-to-facebook-marketplace/
  // The website link as a source. "Sync" stays with /facebook-marketplace-inventory-sync/.
  // Which website systems work and what the app needs: confirmed by support against the app code.
  // Write "many dealer websites", never "most" or "every", and promise no speed.
  // ---------------------------------------------------------------------------
  {
    slug: 'connect-dealer-website-to-facebook-marketplace',
    silo: 'marketplace',
    anchor: 'Connect your dealer website to Facebook Marketplace, no feed needed',
    crumb: 'Connect your website',
    primaryKeyword: 'connect dealer website to facebook marketplace',
    secondaryKeywords: [
      'dealer website to facebook marketplace',
      'facebook marketplace without inventory feed',
      'dealer.com facebook marketplace',
      'dealeron facebook marketplace',
    ],
    alsoRelated: ['facebook-marketplace-for-car-salespeople'],
    title: 'Connect Your Dealer Website to Facebook Marketplace, No Feed Needed',
    description:
      'Connect your dealer website to Facebook Marketplace without a feed: paste the link to '
      + 'your inventory page, check the cars, post. Which websites work today.',
    eyebrow: 'For car dealers & sales reps',
    h1: 'Connect your dealer website to Facebook Marketplace, no feed needed',
    tldr:
      'You can connect your dealer website to Facebook Marketplace without ordering a data '
      + 'feed. Copy the link to your inventory page and paste it into the AutoLander app. The app '
      + 'reads your cars with price and mileage from your own website. Then you choose what to '
      + 'post, or Auto-Pilot posts for you up to your plan’s daily number. It works with many '
      + 'dealer websites, Dealer.com and DealerOn among them. The app has to be open on a Windows '
      + 'or Mac computer with Google Chrome. The first 5 posts are free.',
    sections: [
      {
        type: 'prose',
        paras: [
          'A data feed is a file with your inventory that your website provider or your DMS '
          + 'sends out, often once a day. It works well once it runs. Setting it up takes days, '
          + 'sometimes weeks, because the provider has to agree, and that is hard to arrange for '
          + 'a single salesperson.',
          'Your cars are already public on your own website. AutoLander can read them there, so '
          + 'you do not need a file from anybody.',
        ],
      },
      {
        type: 'steps',
        h2: 'How to connect your website in five steps',
        steps: [
          {
            title: 'Install AutoLander and sign up',
            body:
              'Book a [free demo](/#pricing) and we set the app up with you. Or install it '
              + 'yourself: open autolander.ai/pay on your computer and create a free account, no '
              + 'payment needed. The app runs on Windows and Mac and needs Google Chrome on the '
              + 'same computer. Confirm your email address with the code we send you.',
          },
          {
            title: 'Copy the link to your inventory page',
            body:
              'Open your website and go to the page that lists the cars, for example Used '
              + 'Inventory. Copy the address at the top of the browser. Do not use the home page: '
              + 'the app needs the page with the car list.',
          },
          {
            title: 'Paste the link into the app',
            body:
              'In AutoLander open Configuration, then Inventory Feeds. In the box Website '
              + 'Scrape click Enter a URL, paste the link and press Connect Website. If you '
              + 'already have a car list in the app, click Add Feed first. The app calls every '
              + 'car list a feed, even one from a website.',
          },
          {
            title: 'Check the cars',
            body:
              'The card of your car list shows how many cars the app found. If it shows 0, '
              + 'press Sync Now once more. Does your list show only used cars, or only new ones? '
              + 'Press Add Feed and connect the other page too. Then open Post to Market and '
              + 'compare three cars you know with your website.',
          },
          {
            title: 'Connect Facebook and post',
            body:
              'Open Configuration, then Facebook, press Connect Facebook and sign in to '
              + 'Facebook in the window that opens. Pick the cars you want and post them, or turn '
              + 'on Auto-Pilot and let the app post by itself: up to 5 cars a day on Starter, 10 '
              + 'on Growth, 15 on Pro.',
          },
        ],
      },
      {
        type: 'table',
        h2: 'Which dealer websites can AutoLander read?',
        intro:
          'The app reads many dealer websites from a link. These are the systems we checked on '
          + 'December 23, 2026. The name of yours often stands at the very bottom of your website.',
        head: ['Website system', 'What we know'],
        rows: [
          ['Dealer.com', 'Tested'],
          [
            'DealerOn',
            'Tested. With a large lot, the app may have to read the website more than once '
            + 'until every car is in',
          ],
          [
            'Carsforsale.com',
            'Tested, for lots of up to about 360 cars. With a larger lot, connect your Cars.com '
            + 'or CarGurus page instead, or a daily inventory file',
          ],
          ['Overfuel', 'Tested'],
          ['Dealer Inspire', 'In use at more than 15 dealerships'],
          ['Dealer eProcess', 'In use at a dealership'],
          [
            'DealerCenter websites',
            'In use at a dealership. The site sometimes asks for a quick human check',
          ],
        ],
        note:
          'Tested means that the app found the cars on one store’s website that day and read a '
          + 'sample of them. In use means that a customer’s app read the cars from such a website '
          + 'that day. Two websites of the same system can be built differently, so check yours '
          + 'with a free account before you pay. AutoLander is not a partner of these companies. '
          + 'It reads the public page that every visitor sees.',
      },
      {
        type: 'bullets',
        h2: 'What you need for it to work',
        items: [
          'The app is open. It reads your website from your own computer, by itself about every '
          + '8 hours, or at once when you press Sync Now. With the app closed or the computer '
          + 'asleep, reading and posting stop. The app shows when your list was last updated.',
          'Somebody does the human check. Some websites ask now and then whether a person is '
          + 'there. The app then shows “Quick human check needed”. Click Solve and do the check '
          + 'yourself.',
          'The cars are complete. A car needs a price and at least one real photo, and a used '
          + 'car needs its mileage. A “coming soon” picture does not count. Without these the car '
          + 'is not posted.',
          'Your store agrees. If you are a salesperson, ask your manager before you post the '
          + 'store’s cars.',
        ],
      },
      {
        type: 'table',
        h2: 'Website link or data feed: which one is right for you?',
        head: ['What matters', 'Website link', 'Data feed'],
        rows: [
          [
            'What you need',
            'The link to your inventory page',
            'A file from your website provider or DMS',
          ],
          ['Who sets it up', 'You, in the app', 'You and your provider'],
          [
            'How long the setup takes',
            'No waiting for a provider',
            'Days, sometimes weeks, because the provider has to agree',
          ],
          [
            'How often the car list updates',
            'About every 8 hours while the app is open',
            'When the provider sends a new file, often once a day, even while the app is closed',
          ],
          [
            'Good for',
            'Salespeople, and stores that want to start without waiting',
            'Stores whose website cannot be read, and stores that want the data straight from '
            + 'their DMS',
          ],
        ],
        note: 'Either way, cars are posted and taken down only while the app is open.',
      },
      {
        type: 'callout',
        title: 'Prefer a data feed?',
        body:
          'That works too. [Inventory sync](/facebook-marketplace-inventory-sync/) explains how '
          + 'a feed keeps your listings up to date, and [integrations](/integrations/) goes '
          + 'through the systems one by one. Those pages describe the feed route. For the website '
          + 'systems in the table above, a link is enough.',
      },
      {
        type: 'qa',
        q: 'What if AutoLander cannot read your website?',
        a: [
          'Use your store’s page on Cars.com and paste that link the same way. CarGurus works '
          + 'too, but it is slower and asks for the human check more often. If that does not help '
          + 'either, [send us the link to your website](/contact/) before you pay for anything. '
          + 'We will tell you whether the app can read it or whether a data feed is the better '
          + 'way.',
        ],
      },
      {
        type: 'qa',
        q: 'What happens when a price changes or a car is sold?',
        a: [
          'While Auto-Pilot is on and the app is open, a new price goes to the listing by '
          + 'itself. A car that has left your website comes down by itself too. The app first '
          + 'checks several times that the car is really gone, so give it a day or two.',
          'Did you just sell one? Open Listing Updates, type the car in the search box and '
          + 'press Mark Sold. It comes off Facebook right away.',
          'With Auto-Pilot off, a change waits under Listing Updates until you click it. On '
          + 'team plans the listing of a sold car stays up until somebody answers whether the car '
          + 'was sold through AutoLander.',
        ],
      },
      {
        type: 'callout',
        title: 'How many cars can you post?',
        body:
          'Your plan sets the daily number: 5, 10 or 15 cars. What Facebook allows is a '
          + 'separate question. See our guides to [listing limits for '
          + 'dealers](@facebook-marketplace-car-listing-limits) and to [policy and '
          + 'safety](/guide/facebook-marketplace-automation/).',
      },
    ],
    faq: [
      [
        'Do I need a login for my dealer website?',
        'No. The app reads the public inventory page, the same one your buyers see. Nothing is '
        + 'installed on your website and nothing on it changes.',
      ],
      [
        'Do I have to ask my website provider?',
        'Not for a website link. The provider only has to do something if you want a data feed.',
      ],
      [
        'Do new and used cars need separate links?',
        'Often one link brings all cars. If your list shows only used cars, or only new ones, '
        + 'press Add Feed and connect the other page too.',
      ],
      [
        'Can one salesperson connect the store’s website?',
        'Yes. An account for one person connects a website the same way as an account for a '
        + 'store. On a team plan the owner, an admin or a manager connects the website once, and '
        + 'every salesperson sees the cars.',
      ],
      [
        'What does it cost to connect a website?',
        'Nothing extra. It is part of every plan: $39, $59 or $79 a month for one person, or '
        + 'from $117 a month for a team with three seats. The first 5 posts are free and need no '
        + 'card.',
      ],
    ],
    cta: {
      heading: 'Paste your link and post 5 cars for free',
      sub: 'No feed and no card needed. Plans start at $39 a month.',
    },
  },

  // ---------------------------------------------------------------------------
  // 5. /guide/get-salespeople-to-post-on-facebook-marketplace/ (written 2026-12-23)
  // The one guide in the library that speaks to the sales manager: how to get the floor posting.
  // It explains the management job and hands off to /team/, which sells the Dealer Plan. Dealer
  // Plan facts and prices are the ones on /team/ and the pricing page. No statistics.
  // ---------------------------------------------------------------------------
  {
    slug: 'get-salespeople-to-post-on-facebook-marketplace',
    silo: 'marketplace',
    anchor: 'How to get your salespeople posting on Facebook Marketplace',
    crumb: 'Get salespeople posting',
    primaryKeyword: 'how to get salespeople to post on facebook marketplace',
    secondaryKeywords: [
      'facebook marketplace for dealership sales team',
      'track salespeople facebook marketplace posts',
      'facebook marketplace policy for car salespeople',
      'manage salespeople marketplace listings',
    ],
    alsoRelated: ['facebook-marketplace-for-car-salespeople', 'facebook-marketplace-rules-for-car-dealers', 'respond-to-facebook-marketplace-messages-dealer'],
    augmentKeys: ['dealers', 'sellMore'],
    title: 'How to Get Salespeople Posting on Facebook Marketplace',
    description:
      'How to get salespeople posting on Facebook Marketplace: who posts which cars, the rules to '
      + 'write down, a weekly check, and what happens when a rep leaves.',
    eyebrow: 'For sales managers',
    h1: 'How to get your salespeople posting on Facebook Marketplace, and keep them posting',
    tldr:
      'To get salespeople posting on Facebook Marketplace, give every car one owner, put the price '
      + 'and lead rules in writing, take the typing off the salesperson, and look at the same three '
      + 'numbers every week: cars posted, cars live and sold cars still up. Reminders in the sales meeting fade '
      + 'because posting is slow, nobody can see who did it, and the work starts again whenever a price '
      + 'changes or a car sells. Fix those three things and posting stops depending on who had a quiet '
      + 'afternoon.',
    sections: [
      {
        type: 'qa',
        q: 'Why do salespeople stop posting on Facebook Marketplace?',
        a: [
          'Usually for one of three reasons, and none of them is attitude.',
          'It is slow. Every listing by hand means photos, specs, price and a description, one car at a '
          + 'time, and a customer on the lot always comes first. It is also never finished: a price '
          + 'change means editing the listing, and a sale means taking it down.',
          'Nobody can see it. If the only way to know who posted is to ask, the honest answer and the '
          + 'optimistic answer sound the same, and the person doing the work gets no credit for it.',
          'The rules are unclear. A salesperson who is unsure which price to use, or whether a '
          + 'colleague has already listed the car, will wait. Waiting looks like not caring.',
        ],
      },
      {
        type: 'table',
        h2: 'Should one person post for the store, or should every salesperson post?',
        intro: 'Both work. Pick one on purpose, because a store that half does each gets duplicates and gaps.',
        head: ['Setup', 'Works well when', 'Watch out for'],
        rows: [
          [
            'One dedicated poster',
            'The lot is small and one person reliably has the time',
            'Every buyer messages one profile, and posting stops on that person’s days off',
          ],
          [
            'Every salesperson posts',
            'You have three or more salespeople who each want their own buyers',
            'Two people listing the same car, and no view of who is doing it',
          ],
          [
            'Every salesperson posts from one inventory feed',
            'You want the whole lot covered without anyone typing',
            'Software has a monthly cost, and Meta’s rules and limits still apply to each account',
          ],
        ],
        note: 'Vehicle listings go up from a real person’s own profile, so each salesperson uses their own account in every setup.',
      },
      {
        type: 'steps',
        h2: 'What should you put in writing before anyone posts?',
        intro: 'One page is enough. Read it out in a sales meeting, then keep it where everyone can find it.',
        steps: [
          {
            title: 'Permission',
            body:
              'Say that the store allows it, which cars are included and which are not, such as units still '
              + 'in recon. If you want to require posting from personal profiles, ask your HR contact '
              + 'or attorney first, because a salesperson’s profile belongs to them, and any limit Meta puts on '
              + 'that account lands on them too.',
          },
          {
            title: 'Store name, price and fees',
            body:
              'Every listing names the store. Everyone uses the store’s advertised price, with fees shown the way your state and your '
              + 'compliance contact require. Our guide to the [Marketplace rules for '
              + 'dealers](@facebook-marketplace-rules-for-car-dealers) covers what Meta says.',
          },
          {
            title: 'One owner per stock number',
            body:
              'Two salespeople listing the same car creates duplicates, a common reason [car listings get '
              + 'removed](@facebook-marketplace-car-listing-removed). Split the lot by stock number and write the '
              + 'split down. Don’t count on software to do it: in AutoLander, a car one salesperson has posted '
              + 'stays available to the others, and each person sets their own posting order.',
          },
          {
            title: 'Who gets the lead',
            body:
              'The buyer messages the person who listed the car. Decide what happens on that person’s day '
              + 'off, and when the buyer walks in and asks for someone else.',
          },
          {
            title: 'Where the lead is logged',
            body:
              'Messages on a personal profile do not log themselves. Add Marketplace as a source in your '
              + 'CRM and make a logged lead the only kind that counts.',
          },
        ],
      },
      {
        type: 'steps',
        h2: 'What should a sales manager check every week?',
        intro: 'Ten minutes, same day each week, with the numbers in front of you before anyone starts explaining.',
        steps: [
          {
            title: 'Posted this week',
            body: 'Count by salesperson. You are looking for a zero, and for a drop from last week.',
          },
          {
            title: 'Live right now',
            body:
              'Compare what is live with what is on the lot. The gap is the number of cars a Marketplace '
              + 'shopper can’t find from your store.',
          },
          {
            title: 'Sold but still up',
            body:
              'Every one of these wastes a buyer’s message and a salesperson’s reply. See [how to mark a '
              + 'car as sold](@mark-car-sold-on-facebook-marketplace).',
          },
          {
            title: 'One conversation, about the task',
            body:
              'Ask the person with the zero what got in the way, then fix that. If the answer is time, take '
              + 'the typing away. If it is photos or price, that part is yours to fix.',
          },
        ],
      },
      {
        type: 'qa',
        q: 'What happens to the listings when a salesperson leaves?',
        a: [
          'They stay on that salesperson’s profile. Free Marketplace vehicle listings are posted from '
          + 'personal profiles, and no tool can move them to someone else’s, ours included. Ask for the '
          + 'old listings to be deleted on the last day, and have whoever takes over those cars post them '
          + 'again from their own profile.',
          'What the store keeps is the system behind the listings: the inventory feed, the split by stock '
          + 'number, the written rules and the posting seats. On AutoLander’s [Dealer Plan](/team/), you '
          + 'remove the person who left and their seat opens up for your next hire the same day.',
        ],
      },
      {
        type: 'table',
        h2: 'What does it cost to equip a sales team?',
        intro:
          'Posting by hand costs nothing but time. These are AutoLander’s own monthly prices as published in '
          + 'December 2026, with everyone on the same tier. You can mix tiers.',
        head: ['Salespeople posting', 'All Starter', 'All Growth', 'All Pro'],
        rows: [
          ['3', '$117/mo', '$177/mo', '$237/mo'],
          ['5', '$195/mo', '$295/mo', '$395/mo'],
          ['10', '$390/mo', '$590/mo', '$790/mo'],
        ],
        note:
          'Starter covers up to 5 posts a day per salesperson, Growth 10 and Pro 15. Three seats is the minimum, and '
          + 'managers who only watch the dashboard don’t take a paid seat.',
      },
      {
        type: 'callout',
        title: 'Where AutoLander fits, and where it does not',
        body:
          'On the Dealer Plan, each salesperson runs AutoLander on their own computer and signs in to their own '
          + 'Facebook profile. AutoPilot posts from your inventory feed, updates prices and pulls sold cars down, '
          + 'and a Manager Dashboard shows posts, live listings and sold units rep by rep. It does not read or '
          + 'answer buyer messages, so your salespeople still do the selling. Meta’s Terms prohibit automated '
          + 'access without prior permission, and Meta’s eligibility rules and listing limits apply to every '
          + 'account, so no tool can guarantee one. Read the [account safety '
          + 'page](/safest-facebook-marketplace-auto-poster/) first, then see [how team plans work](/team/).',
      },
    ],
    faq: [
      ['Can a manager see what each salesperson posted on Facebook Marketplace?',
        'Not in one place on Facebook, because the listings sit on each salesperson’s own profile. You can keep a shared '
        + 'sheet by stock number, or use software with a manager view. AutoLander’s [Dealer '
        + 'Plan](/team/) has a Manager Dashboard with every rep’s posts, live listings and sold units.'],
      ['Can I require my salespeople to post on their personal Facebook profiles?',
        'Ask your HR contact or attorney before you make it a requirement, because the profile belongs to the '
        + 'salesperson and the rules differ by state. Most of what you need comes from making it '
        + 'easy, clear and visible.'],
      ['How many cars should each salesperson post a day?',
        'A few a day, every day, is easier to keep up than a burst once a week. Meta publishes no number for US sellers, so go by '
        + 'what each account shows, and read our guide to [Marketplace car listing '
        + 'limits](@facebook-marketplace-car-listing-limits).'],
      ['Should the store have one shared Facebook account for posting?',
        'No. Listings belong on a real person’s own main profile, and a shared login puts every listing '
        + 'behind one account. Give each salesperson their own cars and their own login.'],
      ['How many salespeople do I need for a team plan?',
        'Three. AutoLander’s Dealer Plan starts at $117 a month for three Starter seats, in any mix of '
        + 'Starter, Growth and Pro. With one or two salespeople, the individual plans on the [pricing '
        + 'page](/facebook-marketplace-auto-poster-pricing/) are simpler.'],
    ],
    cta: {
      heading: 'See who posted without asking',
      sub:
        'AutoPilot posts your inventory through every salesperson’s own Facebook profile, and you watch it in '
        + 'one Manager Dashboard. Three seats start at $117 a month, and managers are free.',
      button: 'See team plans',
      href: '/team/',
      fine: 'From $117/mo for 3 seats • 5 free posts in your demo • no credit card • month to month',
    },
  },
];
