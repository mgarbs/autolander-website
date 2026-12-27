// The request form of /team-first-month-free/ -> our CRM, through a webhook of its own.
//
// The page does not use /api/apply, so its requests stay apart from the demo applications of the other pages. The values
// follow the rules that route has (worker/src/booking/router.js: the name, the phone number, the website, which campaign
// and which page brought the visitor), so the CRM reads both the same way; test/team-free-request.test.js compares them.
//
// Local copies of the contact rules (lib/contact.js) on purpose, like src/ads/apply-request.js: importing that file here
// would split it out of the shared demo form's chunk and change it. The attribution helpers live in the main bundle.
import { getAttributionPayload } from '../lib/identity.js';
import { readOrganicAttribution } from '../lib/organic-attribution.js';

export const REQUEST_URL = 'https://services.leadconnectorhq.com/hooks/YAeikb6YLpWfwVorB11B/webhook-trigger/e6cfac46-d940-4057-9210-1707ec847508';
export const CONSENT_TEXT_VERSION = 'demo-sms-consent-v1-2026-06-29';

// The browser Pixel hears of a request once the CRM has taken it: an event of this page's own, never a demo application's.
// It says the role (owner, manager or salesperson), as a demo application does, and nothing else about the person. Empty in
// a preview build, which reports nothing.
const PIXEL_ID = (import.meta.env || {}).VITE_META_PIXEL_ID || '';
const REQUEST_EVENT = 'TeamFreeMonthRequested';
const REQUEST_NAME = 'team_free_month_requested';

// The goal "Request for the free team month" at Google Ads. A demo application needs no line like this, Google sees it by
// the address /thank-you; this form says thanks on its own page. The tag behind it = public/al-ads-v1.js.
const GOOGLE_GOAL = 'AW-18463696686/ZjuWCJztrdYdEK7OluRE';

// A form that comes back sooner than this after the page first opened it was not filled in by a person.
export const MIN_FILL_MS = 3000;
const TIMEOUT_MS = 10000;

// Same rules as lib/contact.js (US/Canada numbers, or an explicit +country number).
const NANP_RE = /^[2-9]\d{2}[2-9]\d{6}$/;
const EMAIL_RE = /^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

export function formatPhoneInput(raw) {
  const s = String(raw ?? '');
  if (s.trim().startsWith('+')) {
    const digits = s.replace(/[^\d]/g, '').slice(0, 15);
    return digits ? `+${digits}` : '+';
  }
  let d = s.replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length === 0) return '';
  if (d.length < 4) return `(${d}`;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

// The number as the CRM stores it ("+12125550123"), or '' when it is not a usable one.
export function phoneE164(raw) {
  const s = String(raw ?? '').trim();
  const digits = s.replace(/\D/g, '');
  let nat = digits;
  if (nat.length === 11 && nat.startsWith('1')) nat = nat.slice(1);
  if (NANP_RE.test(nat)) return `+1${nat}`;
  return s.startsWith('+') && !digits.startsWith('1') && /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : '';
}

export function isValidEmail(raw) {
  return EMAIL_RE.test(String(raw ?? '').trim());
}

export function hasFirstAndLastName(value) {
  return typeof value === 'string' && value.trim().split(/\s+/).length >= 2;
}

// Same rule as DemoApplication.jsx: a bare domain gets https://, the host must look like a domain.
export function normalizeWebsite(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./i, '');
    if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(host)) return '';
    return url.toString();
  } catch {
    return '';
  }
}

const clean = (value, max) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');

const CAMPAIGN_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'campaign_id', 'adset_id', 'ad_id', 'placement', 'site_source_name',
];

// Per value, the first source that has one: this visit's address, then the first visit, then what a search left behind.
function campaignOf(...sources) {
  const out = {};
  for (const key of CAMPAIGN_KEYS) {
    for (const source of sources) {
      const value = clean(source?.[key], 180) || (key === 'campaign_id' ? clean(source?.utm_id, 180) : '');
      if (value) {
        out[key] = value;
        break;
      }
    }
  }
  return { ...out, utm_source: out.utm_source || 'direct', utm_medium: out.utm_medium || 'none' };
}

/**
 * The request as the webhook gets it: flat, every value text, and only the values there are. Pure, so a test can hold it
 * against the Worker's own result for the same visitor.
 */
export function buildRequest(form, { attribution = {}, organic = null, page = '', referrer = '', userAgent = '', now = new Date() } = {}) {
  const [firstName = '', ...rest] = clean(form.fullName, 160).split(' ');
  const firstTouch = attribution.firstTouch || {};
  const landing = clean(firstTouch.landing_page, 500) || clean(page, 500);
  const time = now.toISOString();
  const values = {
    first_name: clean(firstName, 80),
    last_name: clean(rest.join(' '), 80),
    email: clean(form.email, 160),
    phone: phoneE164(form.phone),
    website: normalizeWebsite(form.inventoryUrl).slice(0, 240),
    role: clean(form.role, 40),
    inventory_size: clean(form.vehicleCount, 24),
    text_consent: form.smsConsent === true ? 'true' : 'false',
    consent_timestamp: time,
    consent_text_version: CONSENT_TEXT_VERSION,
    consent_source_url: landing,
    submission_timestamp: time,
    ...campaignOf(attribution.utms, firstTouch, organic),
    fbclid: attribution.fbclid || '',
    fbc: attribution.fbc || '',
    fbp: attribution.fbp || '',
    event_source_url: landing,
    landing_page: clean(organic?.landing_page, 500) || landing,
    referrer_url: clean(organic?.referrer_url, 1200) || clean(firstTouch.referrer, 1200) || clean(referrer, 1200),
    user_agent: clean(userAgent, 500),
  };
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value));
}

// The time the visitor first opened the form on this page view, for the check below.
let openedAt = 0;
export function noteFormOpened(now = Date.now()) {
  openedAt ||= now;
}

// Not a person: the hidden field is filled, or the answers came back at once.
export function looksAutomated(form, now = Date.now()) {
  return clean(form.company, 200) !== '' || !openedAt || now - openedAt < MIN_FILL_MS;
}

// The webhook answers 200 even while nothing listens behind it, and says so in its text. Only the other answer counts.
export function wasTaken(httpOk, answer) {
  return Boolean(httpOk) && !/test request/i.test(String(answer || ''));
}

const newEventId = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// One event per request the CRM took, at Meta and at Google. A blocked, missing or broken tag changes nothing for the visitor.
export function reportRequest(role, win = window, pixelId = PIXEL_ID) {
  try {
    if (pixelId) win.fbq?.('trackSingleCustom', pixelId, REQUEST_EVENT, { content_name: REQUEST_NAME, ...(role && { role }) }, { eventID: newEventId() });
  } catch { /* tracking must never break the page */ }
  try {
    // Only once the tag has started: its first call says in which countries nobody is asked for consent.
    if (win.alAds?.length) googleAds(win.alAds)('event', 'conversion', { send_to: GOOGLE_GOAL });
  } catch { /* the same here */ }
}

// gtag.js reads the arguments of a call. An array in its layer is passed over without a word.
const googleAds = (layer) => function gtag() { layer.push(arguments); };

// Where the visitor came from. A damaged cookie costs the campaign, never the request.
function visit() {
  try {
    return { attribution: getAttributionPayload(), organic: readOrganicAttribution() };
  } catch {
    return {};
  }
}

/** Sends the form. Resolves to whether the CRM took it; rejects when the network fails or nothing answers in time. */
export async function sendRequest(form) {
  if (looksAutomated(form)) return false;
  const response = await fetch(REQUEST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    mode: 'cors',
    credentials: 'omit',
    signal: AbortSignal.timeout?.(TIMEOUT_MS),
    body: JSON.stringify(buildRequest(form, {
      ...visit(),
      page: window.location.href,
      referrer: document.referrer || '',
      userAgent: navigator.userAgent || '',
    })),
  });
  if (!wasTaken(response.ok, await response.text().catch(() => ''))) return false;
  reportRequest(clean(form.role, 40));
  return true;
}
