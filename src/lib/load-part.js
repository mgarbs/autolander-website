import { Suspense, createElement, lazy, useEffect, useState } from 'react';
import { CURRENT_VERSION_KEY as KEY, CURRENT_VERSION_PAUSE_MS as PAUSE_MS } from './current-version.js';
import { readDraft } from './demo-form.js';

/**
 * Parts of a page that load later (the demo form, the lower half of the homepage, the chat) can be missing: the connection
 * dropped, or a release went live while the page was open and the files of the version on the screen are gone. React then
 * takes the whole page off the screen. Instead the file is asked for again as soon as our server can be reached, and if it is
 * gone, the visitor gets the current version of the page. Until then, and if nothing helps, the page stays as it is.
 */
const NOT_TYPED = new Set(['hidden', 'checkbox', 'radio', 'button', 'submit']);
const typedInto = (doc) => [...doc.querySelectorAll('form input, form textarea')].some((field) => !NOT_TYPED.has(field.type) && field.value.trim());

// On the pages with parts that load later, a form (the demo form, the chat) is only there while it is open.
const formInUse = (doc) => Boolean(doc.querySelector('form') || readDraft());

const wait = (win, ms) => new Promise((done) => { win.setTimeout(done, ms); });

/**
 * Loads the current version of the page (or of `url`). Returns true when it is on its way. At most once a minute (`pause`),
 * never while somebody has typed into a form, never offline, and never without sessionStorage: nothing would stop an endless
 * loop then.
 */
export function loadCurrentVersion(url = '', win = window, pause = PAUSE_MS) {
  try {
    if (win.navigator.onLine === false || typedInto(win.document)) return false;
    const now = Date.now();
    if (now - Number(win.sessionStorage.getItem(KEY) || 0) < pause) return false;
    win.sessionStorage.setItem(KEY, String(now));
    if (win.sessionStorage.getItem(KEY) !== String(now)) return false;
  } catch {
    return false;
  }
  if (url) win.location.replace(url);
  else win.location.reload();
  return true;
}

/**
 * Can our files be had right now? Without a connection a page load would take away a page that can still be read. They are
 * asked for by name (Vite leaves a link for every file of a part), because Safari keeps a preloaded file that failed, also
 * for the next page: only a request of another kind makes it forget that.
 */
async function reachable(win) {
  const files = [...win.document.querySelectorAll('link[rel="modulepreload"]')].map((link) => link.href);
  const ask = async (file) => {
    const answer = await win.fetch(file);
    await answer.text();
    return answer.status < 500;
  };
  try {
    const good = await Promise.race([Promise.all((files.length ? files : [win.location.pathname]).map(ask)), wait(win, 6000)]);
    return Boolean(good) && good.every(Boolean);
  } catch {
    return false;
  }
}

/**
 * Gets a part whose file did not come; null when it cannot be had within `seconds`. After a short gap in the connection the
 * part simply comes, except in Safari: there an import that failed fails until the page is loaded anew. So if it does not
 * come, or the file is gone, the current version of the page is loaded, from `url()` if there is one, and not while the
 * visitor is `busy` and would lose something. `over()`: nobody waits for the part any more.
 */
export async function bring(load, { seconds, url, busy = typedInto, over = () => false, pause }, win = window) {
  const end = win.Date.now() + seconds * 1000;
  for (let next = 1000; !over(); next = Math.min(next * 2, 10_000)) {
    if (await reachable(win)) {
      try {
        return await load();
      } catch { /* the file is gone, or this is Safari */ }
      if (over()) return null;
      if (!busy(win.document) && win.Date.now() < end) {
        // The page load can fail to come (stopped, no reception): nobody waits for it longer than this.
        if (loadCurrentVersion(url?.() || '', win, pause)) await wait(win, 10_000);
        return null;
      }
    }
    if (win.Date.now() + next > end) return null;
    await wait(win, next);
  }
  return null;
}

/** import() once. A failed one is forgotten, so the next call asks for the file again. */
export function once(load) {
  let part = null;
  return () => {
    part ||= load().catch((error) => { part = null; throw error; });
    return part;
  };
}

/** This page's own address with the demo form open on arrival. */
export function addressWithDemoForm(win = window) {
  const address = new URL(win.location.href);
  address.searchParams.set('demo', '1');
  return address.href;
}

/** True when the address asks for the open form. Once: ?demo=1 is taken out, so a reload or a shared link does not open it again. */
export function opensOnArrival(win = window) {
  try {
    const address = new URL(win.location.href);
    if (address.searchParams.get('demo') !== '1') return false;
    address.searchParams.delete('demo');
    win.history.replaceState(null, '', `${address.pathname}${address.search}${address.hash}`);
    return true;
  } catch {
    return false; // no URL API: the demo buttons still work
  }
}

const NothingHere = () => null;

/**
 * In place of a form that cannot be loaded now: its window closes again, or the button behind it would stay dead. A page
 * ignores a close within 450 ms of a tap on the button, so it is repeated until this is gone.
 */
export function CloseAgain({ onClose }) {
  useEffect(() => {
    onClose?.();
    const timer = window.setInterval(() => onClose?.(), 500);
    return () => window.clearInterval(timer);
  }, [onClose]);
  return null;
}

// Where the page is loaded anew while somebody waits for the form they tapped on, whichever part needs the page load first.
let asked = null;

/**
 * React.lazy and Suspense for a part the page can do without; its prop `waiting` is shown until it is there. With `url` (a
 * function) it is a form somebody tapped on: it has ten seconds, then `without` stands in its place, and a tap may load the
 * page anew after ten seconds already. Any other part comes by itself: it has three minutes, and an open form goes first.
 */
export function lazyPart(load, { url, without = NothingHere } = {}) {
  const how = url ? { seconds: 10, url, pause: 10_000 } : { seconds: 180, url: () => asked?.(), busy: formInUse };
  const begin = () => {
    const turn = { there: false, over: false };
    turn.Shown = lazy(async () => {
      if (url) asked = url;
      try {
        const part = await load().catch(() => bring(load, { ...how, over: () => turn.over }));
        turn.there = Boolean(part);
        return part || { default: without };
      } finally {
        if (url) asked = null;
      }
    });
    return turn;
  };
  let current = begin();

  return function Part({ waiting = null, ...props }) {
    const [turn] = useState(() => current);
    // Closed before the part was there: nobody waits for it any more, and the next opening is a new attempt.
    useEffect(() => {
      turn.over = false;
      return () => {
        if (turn.there) return;
        turn.over = true;
        if (current === turn) current = begin();
      };
    }, [turn]);
    return createElement(Suspense, { fallback: waiting }, createElement(turn.Shown, props));
  };
}
