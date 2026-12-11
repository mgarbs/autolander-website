// Message match on the first paint for /team/?v=<variant>.
//
// /team/ is one static file, prerendered with the default headline (variant a), and its app loads only after the
// first paint (spa-shell.mjs deferEntryToPaint). An ad link with ?v=51 would therefore show the default headline
// until the app arrived and re-rendered the page. This module builds the inline <head> script that closes that gap:
// it holds React's own markup for the hero's three variant slots (headline, sub, watch button; marked with
// data-team-slot in src/team/TeamSections.jsx), hides the default copy the moment a known ?v= is seen, and swaps the
// slots as soon as the hero is parsed, before it is painted. The result is exactly the DOM a prerender of that
// variant would have produced, so the app hydrates it instead of replacing it (src/team/TeamApp.jsx bootTeam).
//
// teamVariantSwapData() proves that claim at build time: for every variant, the default markup with its slots
// swapped must equal React's render of that variant byte for byte. A variant that starts to differ anywhere else
// fails the build instead of shipping a hydration mismatch.
import { TEAM_VARIANTS } from '../src/team/variant.js';

const SLOT_TAGS = { headline: 'h1', sub: 'p', watch: 'button' };
const slotPattern = (name, flags = '') => new RegExp(
  `(<${SLOT_TAGS[name]}\\b[^>]*\\bdata-team-slot="${name}"[^>]*>)([\\s\\S]*?)(</${SLOT_TAGS[name]}>)`, flags,
);
const WRAPPER_VARIANT = /(<div class="min-h-dvh[^>]*\bdata-headline-variant=")a(")/;

/** The inner HTML of the hero's variant slots in React's markup for /team (each must occur exactly once). */
export function teamVariantSlots(html) {
  const slots = {};
  for (const name of Object.keys(SLOT_TAGS)) {
    const found = html.match(slotPattern(name, 'g')) || [];
    if (found.length !== 1) throw new Error(`team-variant-swap: expected exactly one ${name} slot, found ${found.length}`);
    slots[name] = html.match(slotPattern(name))[2];
  }
  return slots;
}

/** What the inline script does to the page, done to the markup string: the reference the script is tested against. */
export function applyTeamVariant(baseHtml, variant, { variants, watch }) {
  const [headline, sub, manager] = variants[variant];
  const swap = (html, name, inner) => html.replace(slotPattern(name), (match, open, old, close) => `${open}${inner}${close}`);
  let html = swap(swap(baseHtml, 'headline', headline), 'sub', sub);
  if (manager) html = swap(html, 'watch', watch);
  if (!WRAPPER_VARIANT.test(html)) throw new Error('team-variant-swap: the page wrapper no longer carries data-headline-variant="a"');
  return html.replace(WRAPPER_VARIANT, (match, open, close) => `${open}${variant}${close}`);
}

/**
 * `render(variant)` is React's markup for /team with that headline variant (scripts/prerender.mjs renderTeam).
 * Returns { variants: { [variant]: [headlineHtml, subHtml, 1 if the watch button is the manager-view one else 0] },
 * watch: the manager-view watch button's inner HTML }.
 */
export function teamVariantSwapData(render) {
  const base = render('a');
  const baseSlots = teamVariantSlots(base);
  const data = { variants: {}, watch: '' };
  for (const variant of TEAM_VARIANTS) {
    if (variant === 'a') continue;
    const html = render(variant);
    const slots = teamVariantSlots(html);
    const manager = slots.watch !== baseSlots.watch;
    if (manager) {
      if (data.watch && data.watch !== slots.watch) throw new Error(`team-variant-swap: variant ${variant} has a third watch button; the swap knows two`);
      data.watch = slots.watch;
    }
    data.variants[variant] = [slots.headline, slots.sub, manager ? 1 : 0];
    if (applyTeamVariant(base, variant, data) !== html) {
      throw new Error(`team-variant-swap: variant ${variant} differs from the default outside the hero slots; add a slot for it or the page cannot hydrate`);
    }
  }
  return data;
}

// No "<" may reach the inline script (a "</script" or "<!--" in the markup would end or derail it).
const inlineJson = (value) => JSON.stringify(value)
  .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

// The default copy is hidden only while a known ?v= is waiting for its swap (data-al-team-v on <html>): 'hs' hides
// the headline and sub, 'hsw' the watch button too. visibility, not display, so the hero's layout never moves.
const SWAP_STYLE = 'html[data-al-team-v] [data-team-slot="headline"],html[data-al-team-v] [data-team-slot="sub"],'
  + 'html[data-al-team-v="hsw"] [data-team-slot="watch"]{visibility:hidden}';

// Reads ?v= the way src/team/variant.js does (first `v`, lower-cased, own keys only). The hero is complete once the
// island after it exists; a MutationObserver sees that at the end of the parser task that inserted it, which is
// before the browser can paint it. DOMContentLoaded is the fallback trigger. The swap is all or nothing, so the
// app can trust data-headline-variant. After 3 s the default copy is shown rather than nothing (a stalled page);
// the swap still lands when the hero arrives.
const swapScript = (data) => `(function(){var V=${inlineJson(data.variants)},W=${inlineJson(data.watch)},d=document,e=d.documentElement,v,x,o,f=0;`
  + `try{v=(new URLSearchParams(location.search).get('v')||'').toLowerCase()}catch(_){return}`
  + `if(!Object.prototype.hasOwnProperty.call(V,v))return;x=V[v];`
  + `function show(){e.removeAttribute('data-al-team-v')}`
  + `function swap(){if(f)return;f=1;if(o)o.disconnect();`
  + `try{var r=d.getElementById('root'),p=r&&r.firstElementChild,q=function(n){return r&&r.querySelector('[data-team-slot="'+n+'"]')},h=q('headline'),s=q('sub'),b=q('watch');`
  + `if(p&&h&&s&&b){h.innerHTML=x[0];s.innerHTML=x[1];if(x[2])b.innerHTML=W;p.setAttribute('data-headline-variant',v)}}catch(_){}show()}`
  + `function check(){if(d.querySelector('[data-al-island]'))swap()}`
  + `e.setAttribute('data-al-team-v',x[2]?'hsw':'hs');`
  + `try{o=new MutationObserver(check);o.observe(e,{childList:true,subtree:true})}catch(_){}`
  + `d.addEventListener('DOMContentLoaded',swap);setTimeout(show,3000)})();`;

export function teamVariantSwapHtml(data) {
  return `<style data-al-team-variants>${SWAP_STYLE}</style><script data-al-team-variants>${swapScript(data)}</script>`;
}
