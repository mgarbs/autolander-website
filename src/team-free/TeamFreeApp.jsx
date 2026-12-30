import { StrictMode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { CONTACT, FORM_OPEN, FORM_ROUTE, META, TEAM_FREE_VARIANT } from '../../shared/team-free-content.js';
import SiteFooter from '../components/SiteFooter.jsx';
import SiteNav from '../components/SiteNav.jsx';
import StaticIsland from '../components/StaticIsland.jsx';
import { HYDRATE_OPTIONS, islandHtml } from '../lib/boot.js';
import { skipDemoPress } from '../lib/demo-form.js';
import { CloseAgain, lazyPart } from '../lib/load-part.js';
import { track, trackCustom } from '../lib/tags.js';
import { useLive } from '../lib/use-live.js';
import { TeamFreeHero, TeamFreeMobileCtaBar, TeamFreeRest } from './TeamFreeSections.jsx';
import './team-free.css';

/**
 * /team-first-month-free/: team plans with the first month free, for dealerships that start their first team plan.
 *
 * Unlisted: noindex, nofollow (in the shell from scripts/spa-fallback.mjs; this component re-asserts it on mount), in no
 * sitemap and linked from no page. Same tracking contract as /team/: one PageView (main.jsx, or Root when it mounts this
 * app), one ViewContent for the page, ApplicationOpened when the form opens, the form's own events after that. FORM_ROUTE
 * decides which form that is: the page's own, or the shared demo form with form_context 'team' and page_variant
 * TEAM_FREE_VARIANT. While FORM_OPEN is false there is no button that opens a form: its code is never loaded, and the page
 * sends its PageView and its ViewContent only.
 */

// The form of the chosen route, loaded when somebody is about to open it. The shared one is the same lazy module as in
// App.jsx and TeamApp.jsx, so it stays one chunk.
const FORMS = {
  webhook: { load: () => import('./TeamFreeForm.jsx'), props: { contact: CONTACT } },
  worker: { load: () => import('../components/DemoApplication.jsx'), props: { formContext: 'team', pageVariant: TEAM_FREE_VARIANT } },
};
const FORM = FORMS[FORM_ROUTE];
let formPromise = null;
const loadForm = () => {
  if (!formPromise) formPromise = FORM.load();
  return formPromise;
};
const RequestForm = lazyPart(loadForm, { without: CloseAgain });

// 'auto' follows index.css, which turns smooth scrolling off under prefers-reduced-motion.
const scrollBehavior = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

const DemoApplicationFallback = ({ onClose }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-md" onClick={onClose}>
    <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#0a0a0f]/95 p-8 text-center shadow-2xl shadow-black/60" onClick={(event) => event.stopPropagation()}>
      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-blue-500" />
      <p className="text-xs font-black uppercase italic tracking-widest text-slate-400">Opening demo form...</p>
    </div>
  </div>
);

/**
 * `prerendered` is the build-time/hydration mode (scripts/prerender.mjs, main.jsx): nav, hero and footer are React's, the
 * sections between them are the static island (`restHtml`) until the page goes live after hydration. With no props (dev,
 * Root's lazy route) everything renders live at once.
 */
export default function TeamFreeApp({ prerendered = false, restHtml = '' } = {}) {
  const [live, ensureLive] = useLive(prerendered);
  const [isApplicationOpen, setIsApplicationOpen] = useState(false);
  const [autopilotOn, setAutopilotOn] = useState(false);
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
      track('ViewContent', { content_name: 'team_first_month_free_page', content_category: 'team', page_variant: TEAM_FREE_VARIANT });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const warmDemoApplication = useCallback(() => {
    loadForm().catch(() => {});
  }, []);

  // As in App.jsx and TeamApp.jsx: a mouse press or a tap opens, one ApplicationOpened per session.
  const openDemoBooking = useCallback((event) => {
    if (skipDemoPress(event)) return;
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

  const playAutopilot = useCallback(() => setAutopilotOn(true), []);

  const watchAutopilot = useCallback(() => {
    document.getElementById('autopilot')?.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    window.setTimeout(playAutopilot, 500);
  }, [playAutopilot]);

  return (
    <div className="min-h-dvh bg-[#050505] font-sans text-slate-50 selection:bg-blue-500/30 selection:text-blue-200 tmf-page">
      {/* Everything but the form: inert while the form is open. */}
      <div inert={isApplicationOpen}>
        <SiteNav
          page="team-free"
          isMobileNavVisible
          primaryLink={FORM_OPEN ? undefined : { href: CONTACT.tel, label: CONTACT.nav }}
          onPrimaryAction={FORM_OPEN ? openDemoBooking : undefined}
          onPrimaryWarm={FORM_OPEN ? warmDemoApplication : undefined}
        />
        <main id="main-content">
          <TeamFreeHero
            playing={autopilotOn}
            onPlay={playAutopilot}
            onWatch={watchAutopilot}
            onBook={openDemoBooking}
            onWarm={warmDemoApplication}
          />
          {live
            ? <TeamFreeRest onBook={openDemoBooking} onWarm={warmDemoApplication} />
            : <StaticIsland name="team-free-rest" html={restHtml} />}
        </main>
        <SiteFooter mobileCtaPadding />
        {live && <TeamFreeMobileCtaBar onBook={openDemoBooking} onWarm={FORM_OPEN ? warmDemoApplication : undefined} />}
      </div>
      {isApplicationOpen && (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Book your free demo" tabIndex={-1} className="outline-none">
          <Suspense fallback={<DemoApplicationFallback onClose={closeDemoApplication} />}>
            <RequestForm onClose={closeDemoApplication} {...FORM.props} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- boot helpers live with the page they boot
export const teamFreeElement = (props) => (
  <StrictMode>
    <TeamFreeApp {...props} />
  </StrictMode>
);

// main.jsx: adopt the page as the build prerendered it (nav, hero, static island, footer).
// eslint-disable-next-line react-refresh/only-export-components
export function bootTeamFree(container) {
  return hydrateRoot(container, teamFreeElement({ prerendered: true, restHtml: islandHtml(container, 'team-free-rest') }), HYDRATE_OPTIONS);
}
