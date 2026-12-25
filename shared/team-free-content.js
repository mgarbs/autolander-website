/**
 * Every word of /team-first-month-free/ (src/team-free/): team plans with the first month free.
 *
 * The page is unlisted: noindex, in no sitemap, in no navigation and linked from no page. /team/ keeps its own copy
 * module (shared/team-content.js); the two share nothing, so a change to one page never touches the other.
 */
export const TEAM_FREE_DIR = 'team-first-month-free';
export const TEAM_FREE_PATH = `/${TEAM_FREE_DIR}/`;
// Goes along with this page's ViewContent, and with every application the shared demo form sends from this page.
export const TEAM_FREE_VARIANT = 'free30';

/**
 * With `true` every main button opens the form. With `false` the same places call or text us, and the page sends no
 * request at all.
 */
export const FORM_OPEN = true;

/**
 * How a request is sent. Both forms look the same and ask and say the same (test/team-free-request.test.js).
 * 'webhook': the page's own form (src/team-free/TeamFreeForm.jsx), straight to the CRM.
 * 'worker': the demo form of /team/ (src/components/DemoApplication.jsx), through /api/apply, with the page_variant above.
 */
export const FORM_ROUTE = 'webhook';

// The two ways to reach us while the form is closed, and beside the message when a request could not be sent.
export const CONTACT = {
  tel: 'tel:+16562323628',
  sms: 'sms:+16562323628?&body=First%20month%20free%20for%20my%20team',
  call: 'Call (656) 232-3628',
  text: 'Text us',
  nav: 'Call us',
  bar: 'Call',
};

export const META = {
  title: 'First month free for your whole team | AutoLander',
  description: 'Put your whole sales floor on Facebook Marketplace for 30 days, free. For new team plans with 3 or more salespeople. Then from $39 per salesperson a month, managers free.',
};

export const HERO = {
  // Set in capitals on purpose, so it is shown as written ("GMs" keeps its small s).
  eyebrow: 'FOR DEALER OWNERS, GMs AND SALES MANAGERS · 3 SALESPEOPLE OR MORE',
  h1Lead: 'First month free.',
  h1Accent: 'For your whole team.',
  sub: "Your salespeople stopped posting. AutoPilot does it for them. It puts your inventory on Facebook Marketplace through every salesperson's own profile and changes the price when you change it. Your Manager Dashboard shows you who posted. Put your whole floor on it for 30 days and pay nothing.",
  button: 'Get my free month',
  watch: 'Watch AutoPilot post',
  conditions: 'For dealerships starting their first team plan with 3 or more salespeople, also when one of them already uses AutoLander. Your card starts the free month. You pay $0 for 30 days and get a reminder by email 7 days before the first charge. Then from $39 per salesperson a month, month to month. Cancel before day 30 and you pay nothing.',
  points: ['30 days free', 'Every salesperson on your floor', 'Managers free', 'We set it up with you'],
};

// A customer's own words, word for word, directly under the first screen.
export const QUOTE = { lead: 'One salesperson told us:', text: 'I love it. Averaging about 2-3 deals a week from it.' };

export const SYSTEM = {
  headingLead: 'Thirty days.',
  headingAccent: 'The full system.',
  items: [
    {
      title: 'Everybody posts. Nobody has to.',
      body: "One switch. AutoPilot puts the cars from your inventory feed on Marketplace through each salesperson's own profile, 5, 10 or 15 cars a day for each of them.",
    },
    {
      title: 'Price drops and sold cars, handled.',
      body: 'Change a price in your inventory and AutoPilot changes it on the live listing. When a car sells, your salesperson gets asked about it, answers with one click, and the listing comes down. In one month that was 33,735 price changes and 15,345 sold listings.',
    },
    {
      title: 'You see who posted.',
      body: "We checked 29 teams that use AutoLander. On 24 of them somebody hadn't posted a car all month, while the typical salesperson with AutoPilot put up 56. Your Manager Dashboard shows you who posted, name by name. No more \"I posted.\"",
    },
    {
      title: 'The spot stays when they quit.',
      body: 'Somebody walks out? Give the spot to your next hire, and your cars go up from the new profile.',
    },
  ],
};

export const STEPS = {
  heading: 'How the free month works',
  items: [
    FORM_OPEN
      ? { when: 'Today:', title: 'Apply', body: 'Six quick questions. Pick your 15-minute time from the link we send you, or we call you and set it.' }
      : { when: 'Today:', title: 'Call or text us', body: 'Tell us your store and how many salespeople you have. We set your 15-minute demo with you right there.' },
    { when: 'The demo:', title: 'Watch your own cars go up', body: 'We post 5 of your own cars while you watch, and we price your team.' },
    { when: 'Day 1:', title: 'Start your team', body: 'Tell us how many salespeople, 3 or more. Your card opens the free month. $0 today. We set your salespeople up with you.' },
    { when: 'Day 30:', title: 'Keep it or leave it', body: 'A reminder by email comes 7 days earlier. Keep it from $39 per salesperson a month, or cancel before day 30 and pay nothing.' },
  ],
};

export const PROOF = {
  headingLead: 'What happens when',
  headingAccent: 'nobody has to remember',
  items: [
    { figure: '56 cars', body: 'What the typical salesperson with AutoPilot on our team plans put up in one month. The typical one without it put up none.' },
    { figure: '24 hours', body: 'Half of the salespeople added to a running team had a car on Marketplace inside a day.' },
    { figure: '200+', body: 'More than 200 dealerships are on AutoLander today.' },
  ],
  dashboardLead: 'One look, and you know who to talk to.',
  dashboardCaption: 'The Manager Dashboard shows you who put cars up today, this week and this month. Shown here with a sample store.',
};

export const PRICE = {
  heading: 'After the free month',
  tiers: [
    { name: 'Starter', price: '$39', posts: '5 cars a day' },
    { name: 'Growth', price: '$59', posts: '10 cars a day' },
    { name: 'Pro', price: '$79', posts: '15 cars a day' },
  ],
  unit: 'per salesperson a month',
  text: '3 salespeople or more, any mix. Managers free. Month to month, no contract. Three salespeople on Starter are $117 a month. The first charge comes when the 30 days are over, for the salespeople you have that day.',
  button: 'Get my free month',
};

export const QUESTIONS = {
  heading: 'Questions',
  items: [
    {
      q: 'Who gets the free month?',
      a: 'Dealerships that start their first team plan with 3 or more salespeople, also when one of them already uses AutoLander. One free month per dealership.',
    },
    {
      q: 'Why do you need a card?',
      a: 'It starts the free month. Before you confirm you see $0 today and your monthly price. You get a reminder by email 7 days before the first charge. Cancel before day 30 and nothing is charged.',
    },
    {
      q: 'How do I cancel?',
      a: 'In AutoLander under Configuration > Billing. Cancel before day 30 and you pay nothing. Your team keeps posting until the 30 days are over.',
    },
    {
      q: 'What do my salespeople have to do?',
      a: "They don't have to film anything or type anything. They install AutoLander on their computer, sign in, connect their own Facebook, switch AutoPilot on and leave the app open. The listings come from your inventory feed.",
    },
    {
      q: 'Does it work with our inventory?',
      a: 'CarGurus and Cars.com connect directly, and many dealer websites load directly too. Inventory systems such as vAuto, HomeNet or DealerCenter can send us a file: you approve it, your provider sets it up, usually within a few business days. We confirm yours before you start.',
    },
    {
      q: 'Do I pay for my managers?',
      a: 'No. You only pay for salespeople who post. Managers watch the dashboard free.',
    },
    {
      q: 'Who answers the buyers?',
      a: "Your salespeople, in Messenger. That's the part that sells cars.",
    },
  ],
};

export const CLOSE = {
  headingLead: 'Thirty days. Your whole floor.',
  headingAccent: '$0.',
  text: 'Your buyers are scrolling Marketplace tonight. Put your whole floor in front of them.',
  button: 'Get my free month',
  conditions: 'For dealerships starting their first team plan with 3 or more salespeople. Then from $39 per salesperson a month. Cancel before day 30 and you pay nothing.',
};

// The bar at the bottom of a phone.
export const BAR = { text: 'First month free for your team', button: 'Get it' };
