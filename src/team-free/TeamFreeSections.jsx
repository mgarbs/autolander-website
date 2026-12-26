import { useEffect, useRef, useState } from 'react';
import ResponsiveImage from '../components/ResponsiveImage.jsx';
import { TEAM_FREE_IMAGES, TEAM_IMAGES } from '../../shared/page-images.js';
import { IMAGE_CLASS, IMAGE_SIZES } from '../../shared/responsive-images.js';
import { ASLEEP, BAR, CLOSE, CONTACT, FORM_OPEN, HERO, PRICE, PROOF, QUESTIONS, QUOTE, STEPS, SYSTEM } from '../../shared/team-free-content.js';

/**
 * Presentational sections of /team-first-month-free/. Every word comes from shared/team-free-content.js; the demo form,
 * tracking and routing live in TeamFreeApp.jsx. Same look as /team/, from local copies of its small building blocks: this
 * page imports nothing from src/team, so /team/ keeps its own chunk, its own stylesheet and its own preload list.
 */

const ArrowRight = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
);
const Play = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
);
const Tick = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);

// The AutoLander demo video, chapter 02:19 to 03:20: AutoPilot at work. The poster is a frame of that chapter.
const AUTOPILOT_EMBED = 'https://www.youtube-nocookie.com/embed/i5uUB5OxIhk?start=139&end=200&autoplay=1&mute=1&rel=0&playsinline=1';

const SectionHeading = ({ children, className = '' }) => (
  <h2 className={`font-display text-[clamp(2rem,9vw,2.25rem)] font-extrabold uppercase italic leading-[0.92] tracking-[-0.01em] text-balance text-white sm:text-5xl lg:text-6xl ${className}`}>
    {children}
  </h2>
);

const Grad = ({ children }) => (
  <span className="inline box-decoration-clone bg-gradient-to-b from-blue-300 to-blue-600 bg-clip-text pr-[0.14em] text-transparent">{children}</span>
);

// The demo buttons' contract, as on every page with the form: a mouse press or a tap opens it, focus and hover warm it.
const DemoButton = ({ onBook, onWarm, className, children }) => (
  <button
    type="button"
    data-demo-application-trigger="true"
    onPointerEnter={onWarm}
    onPointerDown={onBook}
    onFocus={onWarm}
    onTouchStart={onWarm}
    onClick={onBook}
    className={className}
  >
    {children}
  </button>
);

const PRIMARY_CTA = 'group flex w-full items-center justify-center gap-3 whitespace-nowrap rounded-2xl bg-blue-600 px-6 py-5 font-display text-base font-extrabold uppercase italic tracking-tight [word-spacing:0.12em] text-white shadow-lg shadow-blue-600/30 transition-colors hover:bg-blue-500 active:scale-95 sm:w-auto sm:px-8 sm:text-lg';
const CTA_ARROW = 'h-5 w-5 transition-transform group-hover:translate-x-1';
const SECOND_CTA = 'flex w-full items-center justify-center whitespace-nowrap rounded-2xl border border-white/20 px-6 py-5 font-display text-base font-extrabold uppercase italic tracking-tight text-white transition-colors hover:border-blue-400/60 hover:bg-white/5 active:scale-95 sm:w-auto sm:px-8 sm:text-lg';

// The page's main action, in every place it stands: the demo form, or the two ways to reach us while the form is closed.
const MainAction = ({ label, onBook, onWarm, className = '' }) => (FORM_OPEN ? (
  <DemoButton onBook={onBook} onWarm={onWarm} className={`${PRIMARY_CTA} ${className}`.trim()}>
    {label}
    <ArrowRight className={CTA_ARROW} />
  </DemoButton>
) : (
  <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row" data-contact-action="true">
    <a href={CONTACT.tel} className={PRIMARY_CTA}>
      {CONTACT.call}
      <ArrowRight className={CTA_ARROW} />
    </a>
    <a href={CONTACT.sms} className={SECOND_CTA}>{CONTACT.text}</a>
  </div>
));

// The offer's conditions, under the main button and again at the end: body size and near-white, never small print.
const CONDITIONS = 'text-[15px] leading-relaxed text-slate-200 sm:text-base';

function AutopilotClip({ playing, onPlay }) {
  const frameRef = useRef(null);
  // After Play the button is gone: focus moves into the video instead of dropping to the page.
  useEffect(() => {
    if (playing) frameRef.current?.focus({ preventScroll: true });
  }, [playing]);
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0b0d12] shadow-2xl shadow-black/60">
      <div className="relative aspect-video w-full">
        {playing ? (
          <iframe
            ref={frameRef}
            className="absolute inset-0 h-full w-full"
            src={AUTOPILOT_EMBED}
            title="AutoLander demo: AutoPilot"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={onPlay} aria-label={HERO.watch} className="group absolute inset-0 h-full w-full">
            <ResponsiveImage image={TEAM_IMAGES.autopilot} sizes={IMAGE_SIZES.teamHero} eager className="block h-full w-full object-cover object-top opacity-80 transition group-hover:opacity-100" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 shadow-2xl shadow-blue-600/40 transition group-hover:scale-105">
              <Play className="ml-1 h-8 w-8 text-white" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export function TeamFreeHero({ playing, onPlay, onWatch, onBook, onWarm }) {
  return (
    <section className="relative overflow-hidden pb-14 pt-24 sm:pt-32 lg:pb-20 lg:pt-36">
      <div className="pointer-events-none absolute left-1/2 top-0 hidden h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[120px] md:block" aria-hidden="true" />
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="min-w-0 max-w-2xl">
          <p className="flex max-w-full items-start gap-2.5 font-mono text-[11px] font-semibold leading-relaxed tracking-[0.2em] text-blue-300/90 sm:tracking-[0.28em]">
            <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-blue-400 shadow-[0_0_12px_2px_rgba(96,165,250,0.65)]" />
            <span className="min-w-0">{HERO.eyebrow}</span>
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,11.4vw,3.2rem)] font-extrabold uppercase italic leading-[0.92] tracking-[-0.01em] text-white sm:text-6xl lg:text-[3.5rem]">
            <span className="block">{HERO.h1Lead}</span>{' '}
            <span className="block text-balance"><Grad>{HERO.h1Accent}</Grad></span>
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-base font-medium text-slate-300 sm:mt-5 sm:text-lg sm:leading-relaxed">{HERO.sub}</p>
          {/* Phone: button, conditions, clip button. From 640 px the two buttons share a row with the conditions under both. */}
          <div className={FORM_OPEN ? 'mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-[auto_1fr] sm:items-center' : 'mt-6 grid gap-y-4'}>
            <MainAction label={HERO.button} onBook={onBook} onWarm={onWarm} className="sm:col-start-1 sm:row-start-1" />
            <p className={`max-w-xl ${FORM_OPEN ? 'sm:col-span-2 sm:row-start-2 ' : ''}${CONDITIONS}`}>{HERO.conditions}</p>
            <button
              type="button"
              onClick={onWatch}
              className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-white/10 px-5 py-3.5 text-sm font-bold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/5 sm:justify-self-start ${FORM_OPEN ? 'sm:col-start-2 sm:row-start-1' : ''}`.trim()}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
                <Play className="ml-0.5 h-3 w-3" />
              </span>
              {HERO.watch}
            </button>
          </div>
        </div>

        <div id="autopilot" className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-blue-600/20 blur-[80px]" aria-hidden="true" />
          <AutopilotClip playing={playing} onPlay={onPlay} />
        </div>
      </div>

      <ul className="relative z-10 mx-auto mt-10 grid max-w-7xl list-none grid-cols-2 gap-x-4 gap-y-4 px-6 lg:mt-16 lg:grid-cols-4">
        {HERO.points.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-[15px] font-bold leading-snug text-white sm:text-base">
            <Tick className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}

function QuoteSection() {
  return (
    <section className="pb-14 lg:pb-20">
      <div className="mx-auto grid max-w-7xl gap-5 px-6 lg:grid-cols-2 lg:items-stretch">
        <figure className="m-0">
          <ResponsiveImage image={TEAM_FREE_IMAGES.asleep} sizes={IMAGE_SIZES.teamFreeAsleep} className={IMAGE_CLASS} />
          <figcaption className="mt-4 font-display text-2xl font-extrabold italic leading-tight text-white sm:text-3xl">{ASLEEP}</figcaption>
        </figure>
        <figure className="m-0 mt-3 flex flex-col justify-center rounded-3xl border border-blue-400/20 bg-blue-600/[0.08] p-7 lg:mt-0 lg:p-9">
          <figcaption className="text-sm font-bold text-blue-300">{QUOTE.lead}</figcaption>
          <blockquote className="m-0 mt-2 font-display text-2xl font-extrabold italic leading-tight text-white sm:text-3xl lg:text-4xl">&ldquo;{QUOTE.text}&rdquo;</blockquote>
          <p className="mt-4 text-lg font-bold leading-snug text-slate-100 sm:text-xl">{QUOTE.ask}</p>
        </figure>
      </div>
    </section>
  );
}

function SystemSection() {
  return (
    <section className="border-y border-white/5 bg-[#080808] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading className="max-w-5xl">{SYSTEM.headingLead} <Grad>{SYSTEM.headingAccent}</Grad></SectionHeading>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {SYSTEM.items.map((item, index) => (
            <div key={item.title} className="rounded-3xl border border-white/10 bg-[#0b0d12] p-7">
              <p className="font-display text-5xl font-extrabold italic text-blue-500/80" aria-hidden="true">{`0${index + 1}`}</p>
              <h3 className="mt-4 font-display text-2xl font-extrabold uppercase italic leading-tight text-white">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-300">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StepsSection() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading className="max-w-5xl">{STEPS.heading}</SectionHeading>
        <ol className="m-0 mt-12 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.items.map((step) => (
            <li key={step.title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="font-display text-xl font-extrabold uppercase italic leading-tight text-white">
                <span className="mb-2 block text-3xl leading-none text-blue-400">{step.when}</span>{' '}
                {step.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ProofSection() {
  return (
    <section className="border-y border-white/5 bg-[#080808] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading className="max-w-5xl">{PROOF.headingLead} <Grad>{PROOF.headingAccent}</Grad></SectionHeading>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {PROOF.items.map((item) => (
            <div key={item.figure} className="rounded-3xl border border-white/10 bg-[#0b0d12] p-7">
              <p className="font-display text-5xl font-extrabold uppercase italic leading-none text-white lg:text-6xl">{item.figure}</p>
              <p className="mt-4 leading-relaxed text-slate-300">{item.body}</p>
            </div>
          ))}
        </div>
        <figure className="m-0 mt-10 grid items-center gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <ResponsiveImage image={TEAM_FREE_IMAGES.performance} sizes={IMAGE_SIZES.teamFreePerformance} className={IMAGE_CLASS} />
          <figcaption>
            <p className="font-display text-3xl font-extrabold uppercase italic leading-[0.95] text-white sm:text-4xl lg:text-5xl">{PROOF.dashboardLead}</p>
            <p className="mt-5 text-base leading-relaxed text-slate-300 lg:text-lg">{PROOF.dashboardCaption}</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function PriceSection({ onBook, onWarm }) {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading className="max-w-5xl">{PRICE.heading}</SectionHeading>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {PRICE.tiers.map((tier) => (
            <div key={tier.name} className="rounded-3xl border border-white/10 bg-[#0b0d12] p-6 lg:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 md:flex-col md:items-start lg:flex-row lg:items-baseline">
                <h3 className="font-display text-2xl font-extrabold uppercase italic text-white">{tier.name}</h3>
                <p className="font-bold text-slate-200">{tier.posts}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5 lg:mt-5">
                <p className="font-display text-5xl font-extrabold italic leading-none text-white lg:text-6xl">{tier.price}</p>
                <p className="whitespace-nowrap text-sm text-slate-300">{PRICE.unit}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-slate-300">{PRICE.text}</p>
        <div className="mt-8 flex">
          <MainAction label={PRICE.button} onBook={onBook} onWarm={onWarm} />
        </div>
      </div>
    </section>
  );
}

function QuestionsSection() {
  return (
    <section className="border-y border-white/5 bg-[#080808] py-20 lg:py-28">
      <div className="mx-auto max-w-4xl px-6">
        <SectionHeading>{QUESTIONS.heading}</SectionHeading>
        <div className="mt-10 divide-y divide-white/10 rounded-3xl border border-white/10 bg-[#0b0d12]">
          {QUESTIONS.items.map((item, index) => (
            <details key={item.q} className="group p-6" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold text-white [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="mt-1 text-xl leading-none text-blue-400 transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-slate-300">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CloseSection({ onBook, onWarm }) {
  return (
    <section className="relative overflow-hidden py-20 text-center lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/15 blur-[120px] md:block" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl px-6">
        <SectionHeading>{CLOSE.headingLead} <Grad>{CLOSE.headingAccent}</Grad></SectionHeading>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{CLOSE.text}</p>
        <div className="mt-9 flex justify-center">
          <MainAction label={CLOSE.button} onBook={onBook} onWarm={onWarm} />
        </div>
        <p className={`mx-auto mt-5 max-w-xl ${CONDITIONS}`}>{CLOSE.conditions}</p>
      </div>
    </section>
  );
}

/**
 * Everything below the hero. The build renders it once more without handlers as the page's static island
 * (src/prerender.jsx), so the words exist in one place and the swap to the live sections moves nothing.
 */
export function TeamFreeRest({ onBook, onWarm }) {
  return (
    <>
      <QuoteSection />
      <SystemSection />
      <StepsSection />
      <ProofSection />
      <PriceSection onBook={onBook} onWarm={onWarm} />
      <QuestionsSection />
      <CloseSection onBook={onBook} onWarm={onWarm} />
    </>
  );
}

const BAR_CTA = 'flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-display text-base font-extrabold uppercase italic tracking-tight text-white shadow-lg shadow-blue-600/30 active:scale-[0.99]';

// The bar at the bottom of a phone: same behaviour as the one on /team/, with this page's words.
export function TeamFreeMobileCtaBar({ onBook, onWarm }) {
  const [show, setShow] = useState(false);
  const warmedRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 560);
    const first = window.requestAnimationFrame(onScroll); // first read a frame later: no forced reflow on mount
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(first);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!show || warmedRef.current) return;
    warmedRef.current = true;
    onWarm?.();
  }, [onWarm, show]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/90 px-4 pt-3 backdrop-blur-xl transition-transform duration-300 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
      style={{ paddingBottom: 'max(0.7rem, env(safe-area-inset-bottom))' }}
      inert={!show}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="min-w-0 text-[15px] font-bold leading-snug text-white">{BAR.text}</p>
        {FORM_OPEN ? (
          <DemoButton onBook={onBook} onWarm={onWarm} className={BAR_CTA}>
            {BAR.button}
            <ArrowRight className="h-4 w-4" />
          </DemoButton>
        ) : (
          <a href={CONTACT.tel} className={BAR_CTA}>
            {CONTACT.bar}
            <ArrowRight className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}
