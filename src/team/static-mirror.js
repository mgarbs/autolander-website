import { TEAM_IMAGES } from '../../shared/page-images.js';
import { responsiveImageHtml, IMAGE_SIZES } from '../../shared/responsive-images.js';
import {
  CHIPS,
  EYEBROW,
  FAQ,
  FINAL_CTA,
  HEADLINES,
  PLAN_LINES,
  PRICING,
  SUBS,
  TIERS,
} from '../../shared/team-content.js';

const esc = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

export function renderTeamMirror() {
  return `<!--AL_STATIC_PAGE_START--><div id="al-static-page" class="min-h-dvh bg-[#050505] font-sans text-slate-50">
    <main id="main-content">
      ${heroSection()}

      ${renderTeamMirrorRest()}
    </main>
  </div><!--AL_STATIC_PAGE_END-->`;
}

function heroSection() {
  return `<section class="py-14 lg:py-24"><div class="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-[1.05fr_0.95fr]"><div><p class="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-blue-300">${esc(EYEBROW)}</p><h1 class="mt-5 font-display text-4xl font-extrabold uppercase italic leading-[0.92] text-white sm:text-6xl">${esc(HEADLINES.a)}</h1><p class="mt-5 text-lg leading-relaxed text-slate-300">${esc(SUBS.a)}</p><a href="#team-pricing" class="mt-7 inline-flex rounded-2xl bg-blue-600 px-7 py-4 font-display text-base font-extrabold uppercase italic text-white shadow-lg shadow-blue-600/30">${esc(FINAL_CTA.button)}</a><ul class="mt-5 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-wider text-slate-400">${CHIPS.map((chip) => `<li>${esc(chip)}</li>`).join('')}</ul></div>${responsiveImageHtml(TEAM_IMAGES.hero, { sizes: IMAGE_SIZES.teamHero, eager: true })}</div></section>`;
}

/**
 * Everything the static mirror carries below its hero (pricing, AutoPilot, dashboard, access, FAQ, closing
 * copy). The production shell ships it inside React's prerendered page as an inert island right after the
 * hydrated hero (src/components/StaticIsland.jsx); React swaps in the live sections after the first paint.
 */
export function renderTeamMirrorRest() {
  return `<section id="team-pricing" class="border-y border-white/5 bg-[#080808] py-20"><div class="mx-auto max-w-7xl px-6"><p class="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-blue-300">${esc(PRICING.eyebrow)}</p><h2 class="mt-5 font-display text-4xl font-extrabold uppercase italic text-white sm:text-5xl">${esc(PRICING.headingLead)} <span class="text-blue-400">${esc(PRICING.headingAccent)}</span></h2><p class="mt-5 max-w-3xl text-lg leading-relaxed text-slate-300">${esc(PRICING.lead)}</p><div class="mt-10 grid items-start gap-5 sm:grid-cols-3">${TIERS.map((tier) => `<article class="rounded-3xl border border-white/10 bg-[#0b0d12] p-6"><h3 class="font-display text-2xl font-extrabold uppercase italic text-white">${esc(tier.name)}</h3><p class="mt-4 font-display text-4xl font-extrabold italic text-blue-300">$${tier.price}</p><p class="mt-2 text-sm text-slate-400">${tier.posts} posts a day</p></article>`).join('')}</div><article class="mt-6 rounded-3xl border border-blue-400/20 bg-blue-500/[0.06] p-6"><p class="font-mono text-[10px] font-bold uppercase tracking-widest text-blue-300">${esc(PRICING.badge)}</p><h3 class="mt-3 font-display text-3xl font-extrabold uppercase italic text-white">${esc(PRICING.planName)}</h3><p class="mt-3 text-slate-300">${esc(PRICING.from)} ${esc(PRICING.monthly)} ${esc(PRICING.perMonth)}</p><p class="mt-2 font-bold text-white">${esc(PRICING.builder)}</p><p class="mt-2 text-sm text-slate-400">${esc(PRICING.summary)}</p><ul class="mt-5 grid items-start gap-3 sm:grid-cols-2">${PLAN_LINES.map((item) => `<li class="text-sm text-slate-300">${esc(item)}</li>`).join('')}</ul></article></div></section>

      <section class="py-20"><div class="mx-auto max-w-7xl px-6"><h2 class="font-display text-4xl font-extrabold uppercase italic text-white">Your reps have one job now: don’t turn the computer off.</h2><div class="mx-auto mt-6 max-w-4xl">${responsiveImageHtml(TEAM_IMAGES.autopilot, { sizes: IMAGE_SIZES.teamAutopilot, className: 'block h-auto w-full object-contain' })}</div></div></section>
      <section class="border-y border-white/5 bg-[#080808] py-20"><div class="mx-auto max-w-7xl px-6"><h2 class="font-display text-4xl font-extrabold uppercase italic text-white">The Manager Dashboard: stop asking, start seeing.</h2><div class="mt-10 grid items-start gap-6 lg:grid-cols-[1.35fr_0.65fr]">${responsiveImageHtml(TEAM_IMAGES.dashboard, { sizes: IMAGE_SIZES.teamDashboard, className: 'block h-auto w-full object-contain' })}<p class="text-slate-300">Posts, live listings, sold units and who’s online, rep by rep, in the Manager Dashboard. Sold units show up as alerts, so nothing slips.</p></div></div></section>

      <section class="py-20"><div class="mx-auto max-w-7xl px-6"><div class="grid items-start gap-6 rounded-3xl border border-emerald-400/15 bg-[#0b0d12] p-5 sm:p-7 lg:grid-cols-[0.64fr_0.36fr]">${responsiveImageHtml(TEAM_IMAGES.access, { sizes: IMAGE_SIZES.teamAccess })}<div><h2 class="font-display text-4xl font-extrabold uppercase italic text-white">${esc(PRICING.planName)}</h2><ul class="mt-6 space-y-3">${PLAN_LINES.slice(3).map((item) => `<li class="text-sm text-slate-300">${esc(item)}</li>`).join('')}</ul></div></div></div></section>

      <section class="border-y border-white/5 bg-[#080808] py-20"><div class="mx-auto max-w-4xl px-6"><h2 class="font-display text-4xl font-extrabold uppercase italic text-white">FAQ</h2><div class="mt-8 space-y-3">${FAQ.map(({ q, a }) => `<details class="rounded-2xl border border-white/10 bg-[#0b0d12] p-5"><summary class="cursor-pointer font-bold text-white">${esc(q)}</summary><p class="mt-3 text-sm leading-relaxed text-slate-300">${esc(a)}</p></details>`).join('')}</div></div></section>

      <section class="py-20 text-center"><div class="mx-auto max-w-4xl px-6"><h2 class="font-display text-4xl font-extrabold uppercase italic text-white sm:text-5xl">${esc(FINAL_CTA.headingLead)} <span class="text-blue-400">${esc(FINAL_CTA.headingAccent)}</span></h2><p class="mt-5 text-lg leading-relaxed text-slate-300">${esc(FINAL_CTA.body)}</p><p class="mt-4 text-sm text-slate-400">${esc(FINAL_CTA.formNote)}</p><p class="mt-3 font-mono text-xs uppercase tracking-wider text-slate-400">${esc(FINAL_CTA.chips)}</p></div></section>`;
}
