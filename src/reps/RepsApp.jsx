import { StrictMode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { META } from '../../shared/car-salespeople-content.js';
import StaticIsland from '../components/StaticIsland.jsx';
import { HYDRATE_OPTIONS, islandHtml } from '../lib/boot.js';
import { keepDraft, readDraft, skipDemoPress } from '../lib/demo-form.js';
import { CloseAgain, lazyPart } from '../lib/load-part.js';
import { track, trackCustom } from '../lib/tags.js';
import { useLive } from '../lib/use-live.js';
import { RepsFooter, RepsHeader, RepsHero, RepsMobileCtaBar, RepsRest } from './RepsSections.jsx';
import './reps.css';

/**
 * /car-salespeople/: the page our ads for salespeople lead to. It goes on where the ad stopped and asks one easy question
 * first; the answer opens the homepage's own demo form (components/DemoApplication.jsx) with that answer in it, so an
 * application from here is the same application, with the same event, as one from the homepage.
 *
 * Unlisted: noindex, nofollow (in the shell from scripts/spa-fallback.mjs; this component re-asserts it on mount), in no
 * sitemap and linked from no page. Same tracking contract as the homepage: one PageView (main.jsx, or Root when it mounts
 * this app), one ViewContent for the page, ApplicationOpened when the form opens, the form's own events after that.
 */

// The same lazy module as in App.jsx and TeamApp.jsx, so it stays one chunk.
let formPromise = null;
const loadForm = () => {
  if (!formPromise) formPromise = import('../components/DemoApplication.jsx');
  return formPromise;
};
const DemoApplication = lazyPart(loadForm, { without: CloseAgain });

// The form's empty answers. It starts from the draft when there is one, so the number tapped on the page is chosen in it.
const NO_ANSWERS = { fullName: '', email: '', phone: '', role: '', inventoryUrl: '', vehicleCount: '', smsConsent: true, company: '' };

const DemoApplicationFallback = ({ onClose }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-md" onClick={onClose}>
    <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#0a0a0f]/95 p-8 text-center shadow-2xl shadow-black/60" onClick={(event) => event.stopPropagation()}>
      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-blue-500" />
      <p className="text-xs font-black uppercase italic tracking-widest text-slate-400">Opening demo form...</p>
    </div>
  </div>
);

/**
 * `prerendered` is the build-time/hydration mode (scripts/prerender.mjs, main.jsx): header, hero and footer are React's,
 * the sections between them are the static island (`restHtml`) until the page goes live after hydration. With no props
 * (dev, Root's lazy route) everything renders live at once.
 */
export default function RepsApp({ prerendered = false, restHtml = '' } = {}) {
  const [live, ensureLive] = useLive(prerendered);
  const [isApplicationOpen, setIsApplicationOpen] = useState(false);
  const applicationOpenedAtRef = useRef(0);
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);
  const openedByKeyRef = useRef(false);

  useEffect(() => {
    document.title = META.title;
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');
  }, []);

  // The page's one ViewContent. A task later, so its PageView always goes first (as in TeamApp.jsx).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      track('ViewContent', { content_name: 'car_salespeople_page', content_category: 'demo' });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const warmDemoApplication = useCallback(() => {
    loadForm().catch(() => {});
  }, []);

  // As in App.jsx and TeamApp.jsx: a mouse press or a tap opens, one ApplicationOpened per session. A button with a number
  // of cars on it (data-count) hands that number to the form.
  const openDemoBooking = useCallback((event) => {
    if (skipDemoPress(event)) return;
    const count = event?.currentTarget?.dataset?.count;
    if (count) keepDraft({ ...NO_ANSWERS, ...readDraft(), vehicleCount: count });
    applicationOpenedAtRef.current = Date.now();
    // The button to return focus to, and whether a key opened it (a key press fires click with detail 0).
    returnFocusRef.current = event?.currentTarget || document.activeElement;
    openedByKeyRef.current = event?.type === 'click' && event.detail === 0;
    warmDemoApplication();
    setIsApplicationOpen(true);
    try {
      if (window.sessionStorage.getItem('al_application_opened') === '1') return;
      window.sessionStorage.setItem('al_application_opened', '1');
    } catch { /* sessionStorage unavailable, so fall through and fire once */ }
    trackCustom('ApplicationOpened', { content_name: 'demo_application', content_category: 'demo' });
  }, [warmDemoApplication]);

  const closeDemoApplication = useCallback(() => {
    if (Date.now() - applicationOpenedAtRef.current < 450) return;
    setIsApplicationOpen(false);
  }, []);

  // The form as a modal dialog, exactly as on /team/: the page behind is inert, focus moves into the form (its
  // first field when a key opened it; the dialog itself for a tap or click, so no phone keyboard pops up), Escape closes
  // it, and focus goes back to the button that opened it.
  useEffect(() => {
    if (!isApplicationOpen) return undefined;
    const dialog = dialogRef.current;
    const firstField = () => dialog?.querySelector('input, select, textarea');
    let observer = null;
    if (openedByKeyRef.current && firstField()) firstField().focus();
    else {
      dialog?.focus({ preventScroll: true });
      if (openedByKeyRef.current && dialog && typeof MutationObserver !== 'undefined') {
        // the form's chunk may still be loading: move in as soon as its first field exists
        observer = new MutationObserver(() => {
          if (!firstField()) return;
          firstField().focus();
          observer.disconnect();
        });
        observer.observe(dialog, { childList: true, subtree: true });
      }
    }
    const onKey = (event) => {
      if (event.key === 'Escape') closeDemoApplication();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      observer?.disconnect();
      document.removeEventListener('keydown', onKey);
      const back = returnFocusRef.current;
      if (back?.isConnected) back.focus({ preventScroll: true });
    };
  }, [isApplicationOpen, closeDemoApplication]);

  // A tap that landed on a demo button before hydration (recorded by the shell's inline script) opens the form now.
  useEffect(() => {
    window.__alHydrated = true;
    if (!window.__alPendingDemo) return undefined;
    // Cleared when it fires, not before: a cancelled run (StrictMode, a re-render) leaves it for the next one.
    const id = window.setTimeout(() => {
      window.__alPendingDemo = false;
      openDemoBooking();
    }, 0);
    return () => window.clearTimeout(id);
  }, [openDemoBooking]);

  // The static island has demo buttons of its own. Between hydration and the idle swap they are plain markup without
  // handlers, so a tap on one is caught here: the page goes live first, and the live copy of that button is the one focus
  // returns to when the form closes.
  useEffect(() => {
    if (live) return undefined;
    const demoButtons = () => [...document.querySelectorAll('#main-content [data-demo-application-trigger]')];
    const onClick = (event) => {
      const tapped = event.target.closest?.('[data-al-island] [data-demo-application-trigger]');
      if (!tapped) return;
      const position = demoButtons().indexOf(tapped);
      ensureLive();
      openDemoBooking({ type: 'click', detail: event.detail, currentTarget: demoButtons()[position] });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [live, ensureLive, openDemoBooking]);

  return (
    <div className="min-h-dvh bg-[#050505] font-sans text-slate-50 selection:bg-blue-500/30 selection:text-blue-200 reps-page">
      {/* Everything but the form: inert while the form is open. */}
      <div inert={isApplicationOpen}>
        <RepsHeader />
        <main id="main-content">
          <RepsHero onBook={openDemoBooking} onWarm={warmDemoApplication} />
          {live
            ? <RepsRest onBook={openDemoBooking} onWarm={warmDemoApplication} />
            : <StaticIsland name="reps-rest" html={restHtml} />}
        </main>
        <RepsFooter />
        {live && <RepsMobileCtaBar onBook={openDemoBooking} onWarm={warmDemoApplication} />}
      </div>
      {isApplicationOpen && (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Get your free demo" tabIndex={-1} className="outline-none">
          <Suspense fallback={<DemoApplicationFallback onClose={closeDemoApplication} />}>
            <DemoApplication onClose={closeDemoApplication} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- boot helpers live with the page they boot
export const repsElement = (props) => (
  <StrictMode>
    <RepsApp {...props} />
  </StrictMode>
);

// main.jsx: adopt the page as the build prerendered it (header, hero, static island, footer).
// eslint-disable-next-line react-refresh/only-export-components
export function bootReps(container) {
  return hydrateRoot(container, repsElement({ prerendered: true, restHtml: islandHtml(container, 'reps-rest') }), HYDRATE_OPTIONS);
}
