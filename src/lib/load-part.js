import { lazy, useEffect } from 'react';
import { CURRENT_VERSION_KEY as KEY, CURRENT_VERSION_PAUSE_MS as PAUSE_MS } from './current-version.js';

/**
 * Parts of a page that load later (the demo form, the lower half of the homepage, the chat) can be missing: a release went
 * live while the page was open, so the files of the version on the screen are gone, or the connection dropped. React then
 * takes the whole page off the screen. Instead the visitor gets the current version once, and if that does not help either,
 * the page stays as it is, without that part.
 */
const NOT_TYPED = new Set(['hidden', 'checkbox', 'radio', 'button', 'submit']);
const typedInto = (doc) => [...doc.querySelectorAll('form input, form textarea')].some((field) => !NOT_TYPED.has(field.type) && field.value.trim());

/**
 * Loads the current version of the page (or of `url`). Returns true when it is on its way. At most once a minute, never while
 * somebody has typed into a form, never offline, and never without sessionStorage: nothing would stop an endless loop then.
 */
export function loadCurrentVersion(url = '', win = window) {
  try {
    if (win.navigator.onLine === false || typedInto(win.document)) return false;
    const now = Date.now();
    if (now - Number(win.sessionStorage.getItem(KEY) || 0) < PAUSE_MS) return false;
    win.sessionStorage.setItem(KEY, String(now));
    if (win.sessionStorage.getItem(KEY) !== String(now)) return false;
  } catch {
    return false;
  }
  if (url) win.location.replace(url);
  else win.location.reload();
  return true;
}

/** This page's own address with the demo form open on arrival (App.jsx reads ?demo=1 and takes it out again). */
export function addressWithDemoForm(win = window) {
  const address = new URL(win.location.href);
  address.searchParams.set('demo', '1');
  return address.href;
}

const NothingHere = () => null;

/** In place of a form that cannot be loaded at all: its window closes again (a page ignores a close within 450 ms of the opening). */
export function CloseAgain({ onClose }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onClose?.(), 600);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  return null;
}

const onItsWay = new Promise(() => {});

/** React.lazy for a part the page can do without. `url` (a function) = where to go instead of a plain reload. */
export const lazyPart = (load, { url, without = NothingHere } = {}) => lazy(() => load().catch(() => (loadCurrentVersion(url?.()) ? onItsWay : { default: without })));
