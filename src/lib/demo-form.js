// Two small rules for the demo form (DemoApplication) and the buttons that open it.

// A mouse press opens the form at once. A finger or a pen waits for the click: a scroll that only starts on a demo
// button (the bar at the bottom of the phone screen) sends a pointerdown and no click, and must not open the form.
export function skipDemoPress(event) {
  if (event?.type !== 'pointerdown') return false;
  if (event.button !== undefined && event.button !== 0) return true;
  if (event.pointerType && event.pointerType !== 'mouse') return true;
  event.preventDefault?.();
  return false;
}

const TYPED_FIELDS = ['fullName', 'email', 'phone', 'role', 'vehicleCount', 'inventoryUrl'];

export function hasTyped(form) {
  return TYPED_FIELDS.some((key) => String(form?.[key] || '').trim() !== '');
}

const FIELD_NAMES = { fullName: 'name', email: 'email', phone: 'phone', role: 'role', vehicleCount: 'vehicles', inventoryUrl: 'website' };

// How far a visitor came: the name of the last filled field, in the order of the form. The name only, never what was typed.
export function lastField(form) {
  const filled = TYPED_FIELDS.filter((key) => String(form?.[key] || '').trim() !== '');
  return filled.length ? FIELD_NAMES[filled[filled.length - 1]] : 'none';
}

const SITE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

function address(text) {
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return SITE.test(url.hostname.replace(/^www\./i, '')) ? url.toString() : '';
  } catch {
    return '';
  }
}

// The last question: which store? The address of its website, by the same rule as in the Worker (worker/src/booking/
// router.js). Not everybody knows that address by heart, and whoever did not was turned away here. So a small slip is
// mended, and the store's name is enough: it goes out as a Google search for it, one click for the rep who gets the
// request. '' = nothing to go by, the form asks again.
export function storeSite(value) {
  const typed = String(value || '').replace(/\s+/g, ' ').trim();
  const found = address(typed)
    || address(typed.replace(/^https?[:/]+/i, '').replace(/,(?=(?:com|net|org)\b)/i, '.').replace(/[.,]+$/, ''));
  if (found) return found;
  if (!/\p{L}{3}/u.test(typed) || /^(?:none|nope|nothing|unknown|website)\W*$/i.test(typed)) return '';
  const search = new URL('https://www.google.com/search');
  search.searchParams.set('q', typed.slice(0, 60).trim());
  return search.toString();
}

// Which question an error message of the two forms belongs to, for the count in form-left.js: a name, never the text.
// 'server' = everything was filled in right and the request could not be sent.
const ERROR_WORDS = [['website', /website/i], ['email', /email/i], ['phone', /number/i], ['role', /role/i], ['vehicles', /vehicles/i], ['name', /name/i]];

export function errorField(message) {
  const text = String(message || '');
  if (!text) return '';
  if (/not connected|went wrong|hiccup/i.test(text)) return 'server';
  return ERROR_WORDS.find(([, words]) => words.test(text))?.[0] || 'server';
}

// What a visitor typed before closing the form, so opening it again does not start from empty. Kept in this page's
// memory only: nothing is stored, and a sent application clears it.
let draft = null;

export function readDraft() {
  return draft;
}

export function keepDraft(form) {
  draft = hasTyped(form) ? { ...form } : null;
}

export function clearDraft() {
  draft = null;
}
