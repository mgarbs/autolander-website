/**
 * Every word of /car-salespeople/ (src/reps/): the page our ads for salespeople lead to.
 *
 * The page is unlisted: noindex, in no sitemap, in no navigation and linked from no page. The homepage keeps its own
 * words; the two share the demo form and nothing else, so a change here never touches a page people search for.
 */
export const REPS_DIR = 'car-salespeople';
export const REPS_PATH = `/${REPS_DIR}/`;

export const META = {
  title: 'Stop waiting for the next up | AutoLander',
  description: "For car salespeople. AutoLander puts your store's cars on Facebook Marketplace from your own profile, so buyers message you. Free 15-minute demo on your own cars.",
};

export const HERO = {
  eyebrow: 'FOR CAR SALESPEOPLE',
  h1Lead: 'Stop waiting for the next up.',
  h1Accent: 'Let buyers message you.',
  sub: "Your store's cars go up on Facebook Marketplace by themselves, from your own profile, while you're with a customer. The buyer messages you and asks for you.",
};

/**
 * The first step of the demo form, asked on the page: one tap on a number opens the form with that answer in it.
 * The numbers are the form's own choices (src/components/DemoApplication.jsx).
 */
export const ASK = {
  question: 'How many cars are on your lot?',
  counts: ['1-50', '51-150', '151+'],
  button: 'Show me on my cars',
  note: 'Free 15-minute demo. No card, nothing to cancel. Your first 5 cars go up free and stay up.',
};

// Customers' own words, word for word. They stand right under the first screen.
export const QUOTES = [
  { lead: 'One salesperson told us:', text: 'I love it. Averaging about 2-3 deals a week from it.' },
  { lead: 'Another one texted us:', text: 'autolander just closed my 2nd deal within 20 days of using it.' },
  { lead: 'And from a Chevrolet store:', text: "I think this is the best listing software I've ever used." },
];

// Counted December 25, 2026: more than 350 dealerships; 215 of 236 salespeople on a plan of their own pay with a card in their name.
export const TRUST = 'Salespeople at more than 350 dealerships are on AutoLander. Most of them pay for it with their own card.';

export const DAY = {
  headingLead: 'You were with a customer until\u00a08.',
  headingAccent: 'Who posted your cars?',
  lead: 'A day with AutoPilot on:',
  items: [
    { time: '9:40 AM', you: "You're in the sales meeting.", kind: 'posted', car: 'f150', title: '2022 Ford F-150', price: '$41,900' },
    { time: '12:15 PM', you: "You're out on a test drive.", kind: 'posted', car: 'silverado', title: '2020 Silverado', price: '$34,500' },
    { time: '3:30 PM', you: 'Your customer is in the box.', kind: 'price', car: 'rav4', title: '2021 Toyota RAV4', was: '$28,900', price: '$27,900' },
    { time: '8:04 PM', you: "You're walking to your car.", kind: 'message', alt: 'Your phone with a buyer\'s messages about the 2022 Ford F-150: "Hi, is the F-150 still available? I can come by tomorrow after work." You: "Yes, it is. What time works for you?" The buyer: "5:30 works. Who do I ask for?"' },
  ],
  labels: { posted: 'Vehicle posted', price: 'Price update', live: 'Live on FB', message: 'New message to you' },
  end: 'You flipped one switch. The rest of your day you sold cars.',
};

// One car going up: the steps the app shows while it posts, in its order.
export const WATCH = {
  headingLead: 'Too good to be true?',
  headingAccent: 'Watch one car go up.',
  text: 'You do this by hand today, car after car. AutoPilot does it for you:',
  title: '2022 Ford F-150',
  steps: [
    'Takes the next car from your inventory',
    'Opens the Marketplace form',
    'Uploads the photos',
    'Fills in price, miles and details',
    'Writes the description',
    'Publishes it from your profile',
  ],
  clicks: 'Your clicks: 0',
  play: 'Watch the real app do it, 1 minute',
};

export const STEPS = {
  heading: 'What you have to do',
  items: [
    { title: 'Pick your 15 minutes', body: 'Leave your name and number and choose a time that fits your day. Be at a computer, Windows or Mac. Your own laptop is fine.' },
    { title: 'Watch your first car go live', body: 'We do it together, on your screen, with your cars. The first one goes up while you watch and four more follow. They stay up whether you buy or not.' },
    { title: 'Flip one switch', body: 'AutoPilot posts up to 5, 10 or 15 cars a day, depending on your plan, spread over the hours you choose. You answer the messages and shake the hands.' },
  ],
};

export const PRICE = {
  headingLead: 'One extra deal,',
  headingAccent: "and you're playing with house money.",
  tiers: [
    { price: '$39', posts: 'up to 5 cars a day' },
    { price: '$59', posts: 'up to 10 cars a day' },
    { price: '$79', posts: 'up to 15 cars a day' },
  ],
  unit: 'a month',
  text: 'AutoPilot is in every plan. Month to month, no contract. You cancel in the app, you never have to call anybody.',
};

export const QUESTIONS = {
  heading: 'What salespeople ask us',
  items: [
    {
      q: 'Does it really post by itself?',
      a: "Yes. You switch AutoPilot on, and it posts the next car from your store's inventory with the photos, the price and the description, all through your day. Your computer has to be on with AutoLander open.",
    },
    {
      q: 'Do the messages come to me?',
      a: "They come to you. The cars go up from your own Facebook profile, so the buyer writes to your Messenger, knows your name and asks for you when he walks in. We don't answer for you, because that conversation is where you sell the car.",
    },
    {
      q: 'What do I have to do every day?',
      a: 'Answer your buyers. When a price changes in your inventory, AutoPilot changes it on your listing. When a car is gone, it takes the listing down. We checked 49 stores that run it: of 3,395 cars that sold in 90 days, 3,378 were off Marketplace.',
    },
    {
      q: 'Does my store have to buy it?',
      a: "No. Most of our salespeople pay for it with their own card. Your cars come from your store's website or its CarGurus page.",
    },
    {
      q: 'Can I run it from my phone?',
      a: 'It posts from a computer, Windows or Mac, and your own laptop at home works too. Your buyers you answer on your phone.',
    },
  ],
};

export const CLOSE = {
  headingLead: 'Tomorrow you can wait at the door again.',
  headingAccent: 'Or your cars can be out there working.',
  text: 'Fifteen minutes on your own cars. Your first 5 go up free, and they stay up whether you buy or not.',
};

export const LINKS = [['/privacy.html', 'Privacy'], ['/terms.html', 'Terms'], ['/contact/', 'Contact']];
export const COMPANY = '\u00a9 2026 AutoLander';

// The bar at the bottom of a phone, once the first screen is scrolled away.
export const BAR = { text: 'Free 15-minute demo', button: 'Show me' };
