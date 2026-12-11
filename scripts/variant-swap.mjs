// Message match on the first paint for a prerendered page whose hero follows ?v=<variant>: /team/ and the Meta ads
// page (team-variant-swap.mjs, paid-ads-variant-swap.mjs).
//
// Such a page is one static file, prerendered with the default headline (variant a), and its app loads only after
// the first paint (spa-shell.mjs deferEntryToPaint). An ad link with ?v=51 would therefore show the default headline
// until the app arrived and re-rendered the page. createVariantSwap() builds the inline <head> script that closes
// that gap: it holds React's own markup for the hero's three variant slots (the headline, the sub and one more;
// marked with data-<page>-slot in the hero component), hides the default copy the moment a known ?v= is seen, and
// swaps the slots as soon as the hero is parsed, before it is painted. The result is exactly the DOM a prerender of
// that variant would have produced, so the app hydrates it instead of replacing it (bootTeam, bootPaidAds).
//
// data() proves that claim at build time: for every variant, the default markup with its slots swapped must equal
// React's render of that variant byte for byte. A variant that starts to differ anywhere else fails the build
// instead of shipping a hydration mismatch.

const WRAPPER_VARIANT = /(<div class="min-h-dvh[^>]*\bdata-headline-variant=")a(")/;

// No "<" may reach the inline script (a "</script" or "<!--" in the markup would end or derail it).
const inlineJson = (value) => JSON.stringify(value)
  .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/**
 * `page` names the attributes: data-<page>-slot on the slots, data-al-<page>-v on <html> while a swap is pending,
 * data-al-<page>-variants on the inline tags. `alt` is the third slot, { name, tag }. Unlike the headline and sub,
 * which every variant writes, it has two states only: the default's and one alternate, shared by every variant
 * that changes it. `variants` lists every variant key, the prerendered default 'a' included.
 *
 * `late`, optional, is one element below the hero, inside the static island, that a variant rewords too:
 * { id, text: { [variant]: its text } }. It is below the first screen, so it is not hidden; its text is set once
 * the document is parsed. The app hydrates the island as it finds it and never rewrites it (StaticIsland.jsx), so
 * the reworded text stays until the page goes live and the app renders that element itself.
 */
export function createVariantSwap({ page, alt, variants, late = null }) {
  const label = `${page}-variant-swap`;
  const slotAttr = `data-${page}-slot`;
  const guardAttr = `data-al-${page}-v`;
  const marker = `data-al-${page}-variants`;
  const slotTags = { headline: 'h1', sub: 'p', [alt.name]: alt.tag };
  const slotPattern = (name, flags = '') => new RegExp(
    `(<${slotTags[name]}\\b[^>]*\\b${slotAttr}="${name}"[^>]*>)([\\s\\S]*?)(</${slotTags[name]}>)`, flags,
  );

  /** The inner HTML of the hero's variant slots in React's markup for the page (each must occur exactly once). */
  function slots(html) {
    const found = {};
    for (const name of Object.keys(slotTags)) {
      const matches = html.match(slotPattern(name, 'g')) || [];
      if (matches.length !== 1) throw new Error(`${label}: expected exactly one ${name} slot, found ${matches.length}`);
      found[name] = html.match(slotPattern(name))[2];
    }
    return found;
  }

  /** What the inline script does to the page, done to the markup string: the reference the script is tested against. */
  function apply(baseHtml, variant, data) {
    const [headline, sub, changesAlt] = data.variants[variant];
    const swap = (html, name, inner) => html.replace(slotPattern(name), (match, open, old, close) => `${open}${inner}${close}`);
    let html = swap(swap(baseHtml, 'headline', headline), 'sub', sub);
    if (changesAlt) html = swap(html, alt.name, data[alt.name]);
    if (!WRAPPER_VARIANT.test(html)) throw new Error(`${label}: the page wrapper no longer carries data-headline-variant="a"`);
    return html.replace(WRAPPER_VARIANT, (match, open, close) => `${open}${variant}${close}`);
  }

  /**
   * `render(variant)` is React's markup for the page with that headline variant (scripts/prerender.mjs).
   * Returns { variants: { [variant]: [headlineHtml, subHtml, 1 if it changes the alt slot else 0] },
   * [alt.name]: the alt slot's alternate inner HTML }.
   */
  function data(render) {
    const base = render('a');
    const baseSlots = slots(base);
    const result = { variants: {}, [alt.name]: '' };
    for (const variant of variants) {
      if (variant === 'a') continue;
      const html = render(variant);
      const found = slots(html);
      const changesAlt = found[alt.name] !== baseSlots[alt.name];
      if (changesAlt) {
        if (result[alt.name] && result[alt.name] !== found[alt.name]) {
          throw new Error(`${label}: variant ${variant} has a third ${alt.name} state; the swap knows two`);
        }
        result[alt.name] = found[alt.name];
      }
      result.variants[variant] = [found.headline, found.sub, changesAlt ? 1 : 0];
      if (apply(base, variant, result) !== html) {
        throw new Error(`${label}: variant ${variant} differs from the default outside the hero slots; add a slot for it or the page cannot hydrate`);
      }
    }
    return result;
  }

  // The default copy is hidden only while a known ?v= is waiting for its swap (the guard attribute on <html>): 'hs'
  // hides the headline and sub, 'hsw' the alt slot too. visibility, not display, so the hero's layout never moves.
  const style = `html[${guardAttr}] [${slotAttr}="headline"],html[${guardAttr}] [${slotAttr}="sub"],`
    + `html[${guardAttr}="hsw"] [${slotAttr}="${alt.name}"]{visibility:hidden}`;

  // By now `v` is a known variant. A variant with no text of its own leaves the element as built, and an element
  // that is no longer the island's (the page went live before the document finished) is the app's: never touched.
  const lateScript = late
    ? `d.addEventListener('DOMContentLoaded',function(){var L=${inlineJson(late.text)},t=d.getElementById(${inlineJson(late.id)});`
      + `if(t&&t.closest('[data-al-island]')&&Object.prototype.hasOwnProperty.call(L,v))t.textContent=L[v]});`
    : '';

  // Reads ?v= the way the page's own variant.js does (first `v`, lower-cased, own keys only). The hero is complete
  // once the island after it exists; a MutationObserver sees that at the end of the parser task that inserted it,
  // which is before the browser can paint it. DOMContentLoaded is the fallback trigger. The swap is all or nothing,
  // so the app can trust data-headline-variant. After 3 s the default copy is shown rather than nothing (a stalled
  // page); the swap still lands when the hero arrives.
  const script = (swapData) => `(function(){var V=${inlineJson(swapData.variants)},W=${inlineJson(swapData[alt.name])},d=document,e=d.documentElement,v,x,o,f=0;`
    + `try{v=(new URLSearchParams(location.search).get('v')||'').toLowerCase()}catch(_){return}`
    + `if(!Object.prototype.hasOwnProperty.call(V,v))return;x=V[v];`
    + `function show(){e.removeAttribute('${guardAttr}')}`
    + `function swap(){if(f)return;f=1;if(o)o.disconnect();`
    + `try{var r=d.getElementById('root'),p=r&&r.firstElementChild,q=function(n){return r&&r.querySelector('[${slotAttr}="'+n+'"]')},h=q('headline'),s=q('sub'),b=q('${alt.name}');`
    + `if(p&&h&&s&&b){h.innerHTML=x[0];s.innerHTML=x[1];if(x[2])b.innerHTML=W;p.setAttribute('data-headline-variant',v)}}catch(_){}show()}`
    + `function check(){if(d.querySelector('[data-al-island]'))swap()}`
    + `e.setAttribute('${guardAttr}',x[2]?'hsw':'hs');`
    + `try{o=new MutationObserver(check);o.observe(e,{childList:true,subtree:true})}catch(_){}`
    + `d.addEventListener('DOMContentLoaded',swap);${lateScript}setTimeout(show,3000)})();`;

  /** The <style> and <script> for the page's <head>. */
  const html = (swapData) => `<style ${marker}>${style}</style><script ${marker}>${script(swapData)}</script>`;

  return { slots, apply, data, html };
}
