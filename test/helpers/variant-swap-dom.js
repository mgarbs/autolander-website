import vm from 'node:vm';

/**
 * Runs a page's inline variant-swap script (scripts/variant-swap.mjs) exactly as the shell ships it, against a
 * minimal fake DOM. `html` is the swap's <style> + <script>, `page` its attribute key ('team', 'ads') and `alt` the
 * name of its third slot. Options: the URL's `search`, whether the `island` after the hero is parsed yet, whether the
 * hero has its `slots`, whether the browser has a MutationObserver (`observer`), and other elements by id (`ids`).
 */
export function runVariantSwap({ html, page, alt }, { search = '', island = false, slots = true, observer = true, ids = {} } = {}) {
  const source = html.match(new RegExp(`<script data-al-${page}-variants>([\\s\\S]*?)</script>`))[1];
  const slotName = new RegExp(`data-${page}-slot="(\\w+)"`);
  const state = { island, slots };
  const htmlAttrs = {};
  const els = {
    headline: { innerHTML: 'A-HEADLINE' },
    sub: { innerHTML: 'A-SUB' },
    [alt]: { innerHTML: `A-${alt.toUpperCase()}` },
  };
  const wrapper = { attrs: { 'data-headline-variant': 'a' }, setAttribute(key, value) { this.attrs[key] = value; } };
  const root = {
    firstElementChild: wrapper,
    querySelector: (selector) => (state.slots ? els[selector.match(slotName)?.[1]] || null : null),
  };
  const listeners = {}; // listeners.DOMContentLoaded() fires every handler registered for it
  const handlers = {};
  const timers = [];
  const observers = [];
  const document = {
    documentElement: { setAttribute(key, value) { htmlAttrs[key] = value; }, removeAttribute(key) { delete htmlAttrs[key]; } },
    getElementById: (id) => (id === 'root' ? root : ids[id] || null),
    querySelector: (selector) => (selector === '[data-al-island]' && state.island ? {} : null),
    addEventListener: (type, fn) => {
      handlers[type] = [...(handlers[type] || []), fn];
      listeners[type] = () => handlers[type].forEach((handler) => handler());
    },
  };
  class MutationObserver {
    constructor(callback) { this.callback = callback; this.observing = false; observers.push(this); }
    observe(target, options) { this.observing = true; this.options = JSON.stringify(options); }
    disconnect() { this.observing = false; }
  }
  const context = { document, location: { search }, URLSearchParams, setTimeout: (fn, ms) => timers.push({ fn, ms }) };
  if (observer) context.MutationObserver = MutationObserver;
  vm.runInNewContext(source, context);
  return { state, htmlAttrs, els, wrapper, listeners, timers, observers, parsed: () => observers[0].callback() };
}
