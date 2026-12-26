import { useEffect, useRef, useState } from 'react';
import { ASK, BAR, CLOSE, COMPANY, DAY, HERO, LINKS, PRICE, QUESTIONS, QUOTES, STEPS, TRUST, WATCH } from '../../shared/car-salespeople-content.js';

/**
 * Presentational sections of /car-salespeople/. Every word comes from shared/car-salespeople-content.js; the demo form,
 * tracking and routing live in RepsApp.jsx.
 */

const ArrowRight = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
);
const Play = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
);
const Plane = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m21 3-7 18-4-8-8-4zM21 3 10 13" /></svg>
);
const Turn = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5" /></svg>
);

const Tick = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);

// The AutoLander demo video, chapter 02:19 to 03:20: AutoPilot at work.
const AUTOPILOT_EMBED = 'https://www.youtube-nocookie.com/embed/i5uUB5OxIhk?start=139&end=200&autoplay=1&mute=1&rel=0&playsinline=1';

const SectionHeading = ({ children, className = '' }) => (
  <h2 className={`font-display text-[clamp(2rem,9vw,2.25rem)] font-extrabold uppercase italic leading-[0.95] tracking-[-0.01em] text-balance text-white sm:text-5xl ${className}`}>
    {children}
  </h2>
);

const Grad = ({ children }) => (
  <span className="inline box-decoration-clone bg-gradient-to-b from-blue-300 to-blue-600 bg-clip-text pr-[0.14em] text-transparent">{children}</span>
);

// The demo buttons' contract, as on every page with the form: a mouse press or a tap opens it, focus and hover warm it.
const DemoButton = ({ onBook, onWarm, count, className, children }) => (
  <button
    type="button"
    data-demo-application-trigger="true"
    data-count={count}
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

const PRIMARY_CTA = 'group flex w-full items-center justify-center gap-3 whitespace-nowrap rounded-2xl bg-blue-600 px-6 py-4 font-display text-lg font-extrabold uppercase italic tracking-tight [word-spacing:0.12em] text-white shadow-lg shadow-blue-600/30 transition-colors hover:bg-blue-500 active:scale-95';
const COUNT = 'flex min-h-14 items-center justify-center rounded-xl border border-blue-400/40 bg-blue-500/10 text-lg font-extrabold tracking-tight text-white transition-colors hover:border-blue-300 hover:bg-blue-500/25 active:scale-95';

// The first question of the form, then the button for whoever does not want to answer it here.
function AskCard({ onBook, onWarm, id }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0b0d12] p-5 shadow-2xl shadow-blue-950/40 sm:p-6">
      <p id={id} className="text-center text-lg font-bold leading-snug text-white">{ASK.question}</p>
      <div role="group" aria-labelledby={id} className="mt-3 grid grid-cols-3 gap-2.5">
        {ASK.counts.map((count) => (
          <DemoButton key={count} count={count} onBook={onBook} onWarm={onWarm} className={COUNT}>{count}</DemoButton>
        ))}
      </div>
      <DemoButton onBook={onBook} onWarm={onWarm} className={`mt-3 ${PRIMARY_CTA}`}>
        {ASK.button}
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </DemoButton>
      <p className="mt-3 text-center text-[15px] font-semibold leading-snug text-slate-200">{ASK.note}</p>
    </div>
  );
}

// Our name, and nothing to leave the page by.
export function RepsHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-6">
        <img
          src="/autolander-logo-240.webp"
          srcSet="/autolander-logo-200.webp 200w, /autolander-logo-240.webp 240w, /autolander-logo.png 400w"
          sizes="(min-width: 640px) 187px, 107px"
          alt="AutoLander"
          width="400"
          height="120"
          decoding="async"
          className="h-8 w-auto sm:h-10"
        />
      </div>
    </header>
  );
}

export function RepsHero({ onBook, onWarm }) {
  return (
    <section className="relative overflow-hidden pb-8 pt-16 sm:pt-28 lg:pb-20 lg:pt-36">
      <div className="pointer-events-none absolute left-1/2 top-0 hidden h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[120px] md:block" aria-hidden="true" />
      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div className="min-w-0 max-w-2xl">
          <p className="flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.24em] text-blue-300/90">
            <span className="h-1.5 w-1.5 shrink-0 rounded-[2px] bg-blue-400 shadow-[0_0_12px_2px_rgba(96,165,250,0.65)]" />
            {HERO.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-[clamp(1.95rem,8.8vw,3rem)] font-extrabold uppercase italic leading-[0.96] tracking-[-0.01em] text-white sm:text-6xl">
            <span className="block text-balance">{HERO.h1Lead}</span>{' '}
            <span className="block text-balance"><Grad>{HERO.h1Accent}</Grad></span>
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-[17px] font-medium leading-relaxed text-slate-200 sm:text-lg">{HERO.sub}</p>
        </div>
        <AskCard id="ask-top" onBook={onBook} onWarm={onWarm} />
      </div>
    </section>
  );
}

function Quote({ quote, small = false }) {
  return (
    <figure className={`m-0 rounded-3xl border border-blue-400/20 bg-blue-600/[0.08] ${small ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}>
      <figcaption className="text-sm font-bold text-blue-300">{quote.lead}</figcaption>
      <blockquote className={`m-0 mt-2 font-display font-extrabold italic leading-tight text-white ${small ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'}`}>&ldquo;{quote.text}&rdquo;</blockquote>
    </figure>
  );
}

function ProofSection() {
  return (
    <section className="pb-12 lg:pb-20">
      <div className="mx-auto max-w-6xl px-6">
        <Quote quote={QUOTES[0]} />
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {QUOTES.slice(1).map((quote) => <Quote key={quote.lead} quote={quote} small />)}
        </div>
        <p className="mx-auto mt-5 max-w-xl text-center text-base font-semibold leading-relaxed text-slate-200">{TRUST}</p>
      </div>
    </section>
  );
}

// What the app does at that hour, drawn as the cards of our films, or the message it brings.
function DayCard({ item }) {
  if (item.kind === 'message') {
    return (
      <div className="max-w-md overflow-hidden rounded-2xl border border-emerald-400/30 bg-[#14161c] shadow-xl shadow-black/40">
        <p className="px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-wider text-emerald-300">{DAY.labels.message}</p>
        <img src="/reps/message.webp" alt={item.alt} width="800" height="780" loading="lazy" decoding="async" className="block h-auto w-full" />
      </div>
    );
  }
  const price = item.kind === 'price';
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#14161c] p-2.5 shadow-xl shadow-black/40">
      <img src={`/reps/${item.car}.webp`} alt="" width="320" height="240" loading="lazy" decoding="async" className="h-[4.5rem] w-24 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0">
        <p className={`flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wider ${price ? 'text-amber-300' : 'text-blue-300'}`}>
          {price ? <Turn className="h-3.5 w-3.5" /> : <Plane className="h-3.5 w-3.5" />}
          {DAY.labels[item.kind]}
        </p>
        <p className="truncate text-lg font-extrabold leading-tight text-white">{item.title}</p>
        <p className="mt-0.5 flex items-center gap-2 text-[15px] font-bold text-white">
          {price && <s className="font-semibold text-slate-400">{item.was}</s>}
          {item.price}
          {!price && <span className="rounded-md border border-blue-400/40 bg-blue-500/15 px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-blue-200">{DAY.labels.live}</span>}
        </p>
      </div>
    </div>
  );
}

function DaySection() {
  return (
    <section className="border-y border-white/5 bg-[#080808] py-12 lg:py-24">
      <div className="mx-auto max-w-3xl px-6">
        <SectionHeading>{DAY.headingLead} <Grad>{DAY.headingAccent}</Grad></SectionHeading>
        <p className="mt-5 text-lg font-semibold text-slate-300">{DAY.lead}</p>
        <ol className="m-0 mt-6 list-none border-l-2 border-blue-500/40 p-0">
          {DAY.items.map((item) => (
            <li key={item.time} className="relative pb-7 pl-6 last:pb-0">
              <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-blue-500 shadow-[0_0_12px_2px_rgba(59,130,246,0.6)]" aria-hidden="true" />
              <p className="text-[15px] leading-snug text-slate-300"><span className="font-extrabold text-white">{item.time}</span> {item.you}</p>
              <div className="mt-2.5"><DayCard item={item} /></div>
            </li>
          ))}
        </ol>
        <p className="mt-8 font-display text-2xl font-extrabold italic leading-tight text-white sm:text-3xl">{DAY.end}</p>
      </div>
    </section>
  );
}

function WatchSection() {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef(null);
  // After Play the button is gone: focus moves into the video instead of dropping to the page.
  useEffect(() => {
    if (playing) frameRef.current?.focus({ preventScroll: true });
  }, [playing]);
  return (
    <section className="py-12 lg:py-24">
      <div className="mx-auto max-w-2xl px-6">
        <SectionHeading>{WATCH.headingLead} <Grad>{WATCH.headingAccent}</Grad></SectionHeading>
        <p className="mt-5 text-lg leading-relaxed text-slate-300">{WATCH.text}</p>
        <div className="mt-6 rounded-3xl border border-white/10 bg-[#14161c] p-4 shadow-2xl shadow-black/60 sm:p-6">
          <div className="flex items-center gap-3.5">
            <img src="/reps/f150.webp" alt="" width="320" height="240" loading="lazy" decoding="async" className="h-[4.5rem] w-24 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="text-lg font-extrabold leading-tight text-white">{WATCH.title}</p>
              <p className="mt-1.5 inline-block rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[15px] font-extrabold text-emerald-200">{WATCH.clicks}</p>
            </div>
          </div>
          <ol className="reps-run m-0 mt-4 list-none space-y-2.5 p-0">
            {WATCH.steps.map((step) => (
              <li key={step} className="flex items-center gap-3 text-[17px] font-semibold leading-snug text-white">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-600"><Tick className="h-3.5 w-3.5 text-white" /></span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        {playing ? (
          <div className="relative mt-5 aspect-video w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0b0d12]">
            <iframe
              ref={frameRef}
              className="absolute inset-0 h-full w-full"
              src={AUTOPILOT_EMBED}
              title="AutoLander demo: AutoPilot"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border border-white/20 px-4 text-base font-bold text-white transition-colors hover:border-blue-400/60 hover:bg-white/5 active:scale-[0.99]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600"><Play className="ml-0.5 h-3.5 w-3.5 text-white" /></span>
            {WATCH.play}
          </button>
        )}
      </div>
    </section>
  );
}

function StepsSection() {
  return (
    <section className="border-y border-white/5 bg-[#080808] py-12 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading>{STEPS.heading}</SectionHeading>
        <ol className="m-0 mt-8 grid list-none gap-4 p-0 lg:grid-cols-3">
          {STEPS.items.map((step, index) => (
            <li key={step.title} className="flex gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 lg:block">
              <span className="font-display text-5xl font-extrabold italic leading-none text-blue-500" aria-hidden="true">{index + 1}</span>
              <div className="min-w-0 lg:mt-4">
                <h3 className="font-display text-xl font-extrabold uppercase italic leading-tight text-white">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-300">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function PriceSection() {
  return (
    <section className="py-12 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading className="max-w-3xl">{PRICE.headingLead} <Grad>{PRICE.headingAccent}</Grad></SectionHeading>
        <ul className="m-0 mt-8 grid list-none grid-cols-3 gap-2.5 p-0 sm:gap-4">
          {PRICE.tiers.map((tier) => (
            <li key={tier.price} className="rounded-2xl border border-white/10 bg-[#0b0d12] px-2 py-5 text-center sm:rounded-3xl sm:p-7">
              <p className="font-display text-4xl font-extrabold italic leading-none text-white sm:text-6xl">{tier.price}</p>
              <p className="mt-1.5 text-sm text-slate-300">{PRICE.unit}</p>
              <p className="mt-2.5 text-[15px] font-bold leading-tight text-white sm:text-lg">{tier.posts}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-300">{PRICE.text}</p>
      </div>
    </section>
  );
}

function QuestionsSection() {
  return (
    <section className="border-y border-white/5 bg-[#080808] py-12 lg:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <SectionHeading>{QUESTIONS.heading}</SectionHeading>
        <div className="mt-8 divide-y divide-white/10 rounded-3xl border border-white/10 bg-[#0b0d12]">
          {QUESTIONS.items.map((item, index) => (
            <details key={item.q} className="group p-5 sm:p-6" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-bold leading-snug text-white [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-2xl leading-none text-blue-400 transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-base leading-relaxed text-slate-300">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CloseSection({ onBook, onWarm }) {
  return (
    <section className="py-12 lg:py-28">
      <div className="mx-auto max-w-2xl px-6">
        <SectionHeading className="text-center">{CLOSE.headingLead} <Grad>{CLOSE.headingAccent}</Grad></SectionHeading>
        <p className="mb-7 mt-5 text-center text-lg leading-relaxed text-slate-300">{CLOSE.text}</p>
        <AskCard id="ask-end" onBook={onBook} onWarm={onWarm} />
      </div>
    </section>
  );
}

/**
 * Everything below the hero. The build renders it once more without handlers as the page's static island
 * (src/prerender.jsx), so the words exist in one place and the swap to the live sections moves nothing.
 */
export function RepsRest({ onBook, onWarm }) {
  return (
    <>
      <ProofSection />
      <DaySection />
      <WatchSection />
      <StepsSection />
      <PriceSection />
      <QuestionsSection />
      <CloseSection onBook={onBook} onWarm={onWarm} />
    </>
  );
}

// Who we are and the three pages somebody may look for before giving a phone number.
export function RepsFooter() {
  return (
    <footer className="border-t border-white/5 px-6 pb-32 pt-8 text-center text-sm text-slate-400 md:pb-10">
      <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        {LINKS.map(([href, label]) => <a key={href} href={href} className="py-2 font-semibold text-slate-300 underline-offset-4 hover:text-white hover:underline">{label}</a>)}
      </p>
      <p className="mt-2">{COMPANY}</p>
    </footer>
  );
}

// The bar at the bottom of a phone: same behaviour as the one on /team/, with this page's words.
export function RepsMobileCtaBar({ onBook, onWarm }) {
  const [show, setShow] = useState(false);
  const warmedRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 640);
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
        <DemoButton
          onBook={onBook}
          onWarm={onWarm}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-display text-base font-extrabold uppercase italic tracking-tight text-white shadow-lg shadow-blue-600/30 active:scale-[0.99]"
        >
          {BAR.button}
          <ArrowRight className="h-4 w-4" />
        </DemoButton>
      </div>
    </div>
  );
}
